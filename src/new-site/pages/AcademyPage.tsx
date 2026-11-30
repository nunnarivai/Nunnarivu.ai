import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import type { ContactServiceOption } from '../data/enterpriseData';
import { ACADEMY_TRACKS } from '../data/academyData';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  attemptSmartVideoPlay,
  claimAudiblePlayback,
  getSoundPreference,
  registerMediaController,
  releaseAudiblePlayback,
  saveMediaPosition,
  setSoundPreference,
} from '../utils/mediaCoordinator';
import { MegaFooter } from '../sections/MegaFooter';
import styles from './AcademyPage.module.css';

interface AcademyPageProps {
  onSelectService?: (service: ContactServiceOption) => void;
}

export const AcademyPage: React.FC<AcademyPageProps> = ({ onSelectService }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const [highlightedTrackId, setHighlightedTrackId] = useState<string | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [visibleTrackNums, setVisibleTrackNums] = useState<Record<string, boolean>>({});
  const [mutedVideos, setMutedVideos] = useState<Record<string, boolean>>({});
  const [tabVisible, setTabVisible] = useState(
    () => (typeof document !== 'undefined' ? document.visibilityState === 'visible' : true)
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackCardRefs = useRef<Record<string, HTMLElement | null>>({});
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const userPausedVideosRef = useRef<Record<string, boolean>>({});
  const programmaticPauseRef = useRef<Record<string, boolean>>({});

  usePageMeta({
    title: 'Nunnarivu.ai Academy — Practical AI Learning & Creative Workflows',
    description:
      'Explore practical AI learning, creative workflows, and real-world enterprise projects with Nunnarivu.ai Academy.',
    ogImage: 'https://www.nunnarivu.ai/assets/new-site/enterprise/academy/academy-banner.webp',
    canonical: 'https://www.nunnarivu.ai/academy',
  });

  useEffect(() => {
    const hashId = location.hash ? location.hash.slice(1) : '';
    if (!hashId) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      setHighlightedTrackId(null);
      return;
    }

    let clearHighlightTimer: number | undefined;
    const scrollTimer = window.setTimeout(() => {
      const targetEl = document.getElementById(hashId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedTrackId(hashId);
        clearHighlightTimer = window.setTimeout(() => {
          setHighlightedTrackId((prev) => (prev === hashId ? null : prev));
        }, 2600);
      }
    }, 90);

    return () => {
      window.clearTimeout(scrollTimer);
      if (clearHighlightTimer) window.clearTimeout(clearHighlightTimer);
    };
  }, [location.hash]);

  const handleGoBack = () => {
    navigate('/#academy');
  };

  const handleEnquire = () => {
    onSelectService?.('Training / Academy');
    navigate('/#enterprise-contact');
  };

  // Register Academy sample reels & audio track with the global single-active-audio coordinator
  useEffect(() => {
    const unsubs: Array<() => void> = [];
    ACADEMY_TRACKS.forEach((t) => {
      if (!t.videoSrc) return;
      unsubs.push(
        registerMediaController({
          id: `academy-video:${t.num}`,
          kind: 'video',
          onRelinquishAudio: () => {
            const v = videoRefs.current[t.num];
            if (v) v.muted = true;
            setMutedVideos((prev) => ({ ...prev, [t.num]: true }));
          },
        })
      );
    });
    unsubs.push(
      registerMediaController({
        id: 'academy-audio',
        kind: 'audio',
        onRelinquishAudio: () => {
          const a = audioRef.current;
          if (a && !a.paused) a.pause();
          setAudioPlaying(false);
        },
      })
    );
    return () => unsubs.forEach((u) => u());
  }, []);

  // Viewport IntersectionObserver for Academy sample reels
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setVisibleTrackNums((prev) => {
          const next = { ...prev };
          let changed = false;
          entries.forEach((entry) => {
            const num = (entry.target as HTMLElement).dataset.trackNum;
            if (!num) return;
            const vis = entry.isIntersecting && entry.intersectionRatio >= 0.35;
            if (Boolean(next[num]) !== vis) {
              next[num] = vis;
              changed = true;
            }
          });
          return changed ? next : prev;
        });
      },
      { threshold: [0, 0.35, 0.6] }
    );
    ACADEMY_TRACKS.forEach((t) => {
      if (t.videoSrc && trackCardRefs.current[t.num]) {
        io.observe(trackCardRefs.current[t.num]!);
      }
    });
    return () => io.disconnect();
  }, []);

  // Browser tab visibility coordination
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Autoplay visible Academy sample reels (muted by default for multi-card grid; audible on explicit unmute)
  useEffect(() => {
    ACADEMY_TRACKS.forEach((t) => {
      if (!t.videoSrc) return;
      const vid = videoRefs.current[t.num];
      if (!vid) return;
      const ctrlId = `academy-video:${t.num}`;
      const isVis = Boolean(visibleTrackNums[t.num]);
      const shouldPlay = isVis && tabVisible && !reducedMotion && !userPausedVideosRef.current[t.num];

      if (shouldPlay) {
        if (vid.paused) {
          attemptSmartVideoPlay(vid, {
            id: ctrlId,
            preferAudible: false, // Multi-card grid starts muted; Unmute button enables single-active audio
            restoreSavedTime: true,
          }).then((res) => {
            setMutedVideos((prev) => ({ ...prev, [t.num]: res.muted }));
          });
        }
      } else if (!isVis || !tabVisible) {
        if (vid.currentTime > 0) saveMediaPosition(ctrlId, vid.currentTime);
        if (!vid.paused) {
          programmaticPauseRef.current[t.num] = true;
          vid.pause();
        }
        releaseAudiblePlayback(ctrlId);
      }
    });
  }, [visibleTrackNums, tabVisible, reducedMotion]);

  const toggleTrackAudio = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      claimAudiblePlayback('academy-audio');
      a.play()
        .then(() => setAudioPlaying(true))
        .catch(() => {
          releaseAudiblePlayback('academy-audio');
          setAudioPlaying(false);
        });
    } else {
      a.pause();
      releaseAudiblePlayback('academy-audio');
      setAudioPlaying(false);
    }
  };

  const toggleTrackMute = () => {
    const a = audioRef.current;
    if (!a) return;
    a.muted = !a.muted;
    setAudioMuted(a.muted);
  };

  const toggleTrackVideoMute = (num: string) => {
    const vid = videoRefs.current[num];
    if (!vid) return;
    const ctrlId = `academy-video:${num}`;
    const nextMuted = !vid.muted;
    vid.muted = nextMuted;
    setMutedVideos((prev) => ({ ...prev, [num]: nextMuted }));
    setSoundPreference(nextMuted ? 'muted' : 'audible');
    if (!nextMuted) {
      claimAudiblePlayback(ctrlId);
      if (vid.paused) {
        userPausedVideosRef.current[num] = false;
        vid.play().catch(() => {});
      }
    } else {
      releaseAudiblePlayback(ctrlId);
    }
  };

  return (
    <div className={styles.page}>
      <main id="main" className={styles.main}>
        <section className={`section--light ${styles.tracksSection}`}>
          <div className="hf-container">
            <div className={styles.topBackRow}>
              <button
                type="button"
                className={styles.backBtn}
                onClick={handleGoBack}
                data-testid="academy-go-back"
                aria-label="Go back to Nunnarivu.ai Academy section on homepage"
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Go Back</span>
              </button>
            </div>

            <div className={styles.tracksHeader}>
              <span className={styles.monoEyebrow}>Curriculum Tracks</span>
              <h1 className="hf-heading-lg">HANDS-ON TRAINING BUILT ON REAL WORKFLOWS</h1>
            </div>

            <div className={styles.tracksGrid}>
              {ACADEMY_TRACKS.map((track) => {
                const isHighlighted = highlightedTrackId === track.id;
                const isVidMuted = mutedVideos[track.num] ?? getSoundPreference() !== 'audible';
                return (
                  <article
                    key={track.num}
                    id={track.id}
                    ref={(el) => {
                      trackCardRefs.current[track.num] = el;
                    }}
                    data-track-id={track.id}
                    data-track-num={track.num}
                    className={`${styles.trackCard} ${isHighlighted ? styles.trackCardFocused : ''}`}
                  >
                    <div className={styles.trackMediaWrap}>
                      {track.videoSrc ? (
                        <>
                          <video
                            ref={(el) => {
                              videoRefs.current[track.num] = el;
                            }}
                            className={styles.trackImg}
                            poster={track.image}
                            controls
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            data-testid={`academy-track-video-${track.num}`}
                            onTimeUpdate={(e) => {
                              if (e.currentTarget.currentTime > 0) {
                                saveMediaPosition(`academy-video:${track.num}`, e.currentTarget.currentTime);
                              }
                            }}
                            onPlay={(e) => {
                              userPausedVideosRef.current[track.num] = false;
                              if (!e.currentTarget.muted) {
                                claimAudiblePlayback(`academy-video:${track.num}`);
                              }
                            }}
                            onPause={() => {
                              if (programmaticPauseRef.current[track.num]) {
                                programmaticPauseRef.current[track.num] = false;
                              } else {
                                userPausedVideosRef.current[track.num] = true;
                              }
                              releaseAudiblePlayback(`academy-video:${track.num}`);
                            }}
                            onVolumeChange={(e) => {
                              const mutedNow = e.currentTarget.muted || e.currentTarget.volume === 0;
                              setMutedVideos((prev) => ({ ...prev, [track.num]: mutedNow }));
                              if (!mutedNow && !e.currentTarget.paused) {
                                claimAudiblePlayback(`academy-video:${track.num}`);
                                setSoundPreference('audible');
                              }
                            }}
                          >
                            <source src={track.videoSrc} type="video/mp4" />
                          </video>
                          <button
                            type="button"
                            className={styles.mediaPlayBtn}
                            aria-label={
                              isVidMuted
                                ? `Unmute sample reel for ${track.title}`
                                : `Mute sample reel for ${track.title}`
                            }
                            onClick={() => toggleTrackVideoMute(track.num)}
                          >
                            {isVidMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                            <span>{isVidMuted ? 'Unmute Reel' : 'Audio On'}</span>
                          </button>
                        </>
                      ) : (
                        <img
                          src={track.image}
                          alt={track.imageAlt}
                          className={styles.trackImg}
                          loading="lazy"
                        />
                      )}
                      <span className={styles.trackNum}>{track.num}</span>
                    </div>

                    <div className={styles.trackBody}>
                      <h2 className={styles.trackTitle}>{track.title}</h2>
                      <p className={styles.trackSummary}>{track.summary}</p>

                      {track.audioSrc && (
                        <div className={styles.audioBar}>
                          <audio
                            ref={audioRef}
                            src={track.audioSrc}
                            preload="metadata"
                            onEnded={() => setAudioPlaying(false)}
                          />
                          <button
                            type="button"
                            className={styles.audioPlayChip}
                            onClick={toggleTrackAudio}
                            aria-label={audioPlaying ? 'Pause audio sample' : 'Play audio sample'}
                          >
                            {audioPlaying ? <Pause size={13} /> : <Play size={13} />}
                            <span>{audioPlaying ? 'Pause Sample' : 'Play Audio Sample'}</span>
                          </button>
                          <span className={styles.audioMeta}>{track.audioHint}</span>
                          <button
                            type="button"
                            className={styles.audioMuteBtn}
                            onClick={toggleTrackMute}
                            aria-label={audioMuted ? 'Unmute audio' : 'Mute audio'}
                          >
                            {audioMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                          </button>
                        </div>
                      )}

                      <ul className={styles.topicList}>
                        {track.topics.map((t) => (
                          <li key={t} className={styles.topicItem}>
                            <CheckCircle2 size={14} className={styles.checkIcon} />
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>

                      <div className={styles.trackFooter}>
                        <button
                          type="button"
                          className={styles.trackEnquireBtn}
                          onClick={handleEnquire}
                        >
                          <span>Enquire About This Track</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className={`section--violet ${styles.ctaBand}`}>
          <div className={`hf-container ${styles.ctaBox}`}>
            <div>
              <span className={styles.monoEyebrow}>Custom Enterprise Enablement</span>
              <h2 className="hf-heading-md">Train your creative and engineering teams on real projects</h2>
              <p className={styles.ctaText}>
                Tell us about your team size, tools, and goals. We will design a practical workshop tailored to your workflows.
              </p>
            </div>
            <button type="button" className={styles.limeBtn} onClick={handleEnquire}>
              <span>Schedule Training Scoping</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      </main>

      <MegaFooter />
    </div>
  );
};
