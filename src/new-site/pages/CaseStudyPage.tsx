import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getCaseStudyBySlug,
  PORTFOLIO_CASE_STUDIES,
} from '../data/portfolioData';
import type { ContactServiceOption } from '../data/enterpriseData';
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
import { BrandLogo } from '../../components/common/BrandLogo';
import styles from './CaseStudyPage.module.css';

interface CaseStudyPageProps {
  onSelectService?: (service: ContactServiceOption) => void;
}

export const CaseStudyPage: React.FC<CaseStudyPageProps> = ({ onSelectService }) => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const study = getCaseStudyBySlug(slug);
  const heroFrameRef = useRef<HTMLDivElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const galleryVideoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const scrollBeforeFsRef = useRef<number | null>(null);
  const userPausedHeroRef = useRef<boolean>(false);
  const programmaticPauseRef = useRef<boolean>(false);
  const reducedMotion = useReducedMotion();
  const [isHeroFullscreen, setIsHeroFullscreen] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    () => (typeof document !== 'undefined' ? document.visibilityState === 'visible' : true)
  );
  const [heroMuted, setHeroMuted] = useState(true);
  const [heroPlaying, setHeroPlaying] = useState(false);
  const [visibleGalleryVideos, setVisibleGalleryVideos] = useState<Record<number, boolean>>({});
  const galleryCardRefs = useRef<Record<number, HTMLElement | null>>({});
  const userPausedGalleryRef = useRef<Record<number, boolean>>({});
  const programmaticGalleryPauseRef = useRef<Record<number, boolean>>({});

  const heroControllerId = `case-study-hero:${study?.slug ?? 'none'}`;

  // Reset manual pause flag & muted-by-default state when switching case studies
  useEffect(() => {
    userPausedHeroRef.current = false;
    userPausedGalleryRef.current = {};
    setVisibleGalleryVideos({});
    setHeroPlaying(false);
    setHeroMuted(true);
  }, [slug]);

  // Register hero & gallery video controllers with the global single-active-audio coordinator
  useEffect(() => {
    if (!study) return;
    const unregisters: Array<() => void> = [];
    unregisters.push(
      registerMediaController({
        id: heroControllerId,
        kind: 'video',
        onRelinquishAudio: () => {
          const v = heroVideoRef.current;
          if (v) {
            v.muted = true;
          }
          setHeroMuted(true);
        },
      })
    );
    study.gallery.forEach((item, idx) => {
      if (item.type !== 'video') return;
      unregisters.push(
        registerMediaController({
          id: `case-study-gallery:${study.slug}:${idx}`,
          kind: 'video',
          onRelinquishAudio: () => {
            const gv = galleryVideoRefs.current[idx];
            if (gv) {
              gv.muted = true;
            }
          },
        })
      );
    });
    return () => {
      unregisters.forEach((fn) => fn());
      releaseAudiblePlayback(heroControllerId);
    };
  }, [study, heroControllerId]);

  // Track hero video viewport visibility (pauses when scrolled out, resumes when returning)
  useEffect(() => {
    const el = heroFrameRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setHeroInView(entry.isIntersecting && entry.intersectionRatio >= 0.2);
      },
      { threshold: [0, 0.2, 0.45] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);

  // Track browser tab visibility
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Automatic viewport-based muted playback for project detail hero video:
  // - Starts automatically MUTED when page opens and video is visible
  // - Unmute button / native volume control enables audio on explicit user action
  // - Pauses & saves timestamp when leaving viewport or tab hidden; resumes from saved position
  // - Respects explicit manual user pause
  useEffect(() => {
    const vid = heroVideoRef.current;
    if (!vid || !study?.heroVideo) return;
    if (isHeroFullscreen) return;

    const shouldPlay = heroInView && tabVisible && !reducedMotion && !userPausedHeroRef.current;
    if (shouldPlay) {
      let cancelled = false;
      const runPlay = () => {
        if (cancelled) return;
        attemptSmartVideoPlay(vid, {
          id: heroControllerId,
          preferAudible: false,
          restoreSavedTime: true,
        }).then((res) => {
          if (cancelled) return;
          setHeroMuted(res.muted);
          setHeroPlaying(res.started);
        });
      };

      if (vid.readyState >= 1) {
        runPlay();
      } else {
        vid.addEventListener('loadedmetadata', runPlay, { once: true });
      }
      return () => {
        cancelled = true;
        vid.removeEventListener('loadedmetadata', runPlay);
      };
    }

    if (!heroInView || !tabVisible) {
      if (vid.currentTime > 0) saveMediaPosition(heroControllerId, vid.currentTime);
      if (!vid.paused) {
        programmaticPauseRef.current = true;
        vid.pause();
      }
      releaseAudiblePlayback(heroControllerId);
      setHeroPlaying(false);
    }
  }, [heroInView, tabVisible, reducedMotion, isHeroFullscreen, study?.heroVideo, heroControllerId]);

  // Viewport IntersectionObserver for gallery videos (muted autoplay when visible, pause offscreen)
  useEffect(() => {
    if (!study || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setVisibleGalleryVideos((prev) => {
          const next = { ...prev };
          let changed = false;
          entries.forEach((entry) => {
            const idxStr = (entry.target as HTMLElement).dataset.galleryVideoIdx;
            if (idxStr === undefined) return;
            const idx = Number(idxStr);
            const vis = entry.isIntersecting && entry.intersectionRatio >= 0.3;
            if (Boolean(next[idx]) !== vis) {
              next[idx] = vis;
              changed = true;
            }
          });
          return changed ? next : prev;
        });
      },
      { threshold: [0, 0.3, 0.6] }
    );
    study.gallery.forEach((item, idx) => {
      if (item.type === 'video' && galleryCardRefs.current[idx]) {
        io.observe(galleryCardRefs.current[idx]!);
      }
    });
    return () => io.disconnect();
  }, [study]);

  useEffect(() => {
    if (!study) return;
    study.gallery.forEach((item, idx) => {
      if (item.type !== 'video') return;
      const gv = galleryVideoRefs.current[idx];
      if (!gv) return;
      const ctrlId = `case-study-gallery:${study.slug}:${idx}`;
      const isVis = Boolean(visibleGalleryVideos[idx]);
      const shouldPlay = isVis && tabVisible && !reducedMotion && !userPausedGalleryRef.current[idx];
      if (shouldPlay) {
        if (gv.paused) {
          attemptSmartVideoPlay(gv, {
            id: ctrlId,
            preferAudible: false,
            restoreSavedTime: true,
          });
        }
      } else if (!isVis || !tabVisible) {
        if (gv.currentTime > 0) saveMediaPosition(ctrlId, gv.currentTime);
        if (!gv.paused) {
          programmaticGalleryPauseRef.current[idx] = true;
          gv.pause();
        }
        releaseAudiblePlayback(ctrlId);
      }
    });
  }, [study, visibleGalleryVideos, tabVisible, reducedMotion]);

  const handleToggleHeroMute = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    const nextMuted = !vid.muted;
    vid.muted = nextMuted;
    vid.volume = 1;
    setHeroMuted(nextMuted);
    setSoundPreference(nextMuted ? 'muted' : 'audible');
    if (!nextMuted) {
      claimAudiblePlayback(heroControllerId);
      if (vid.paused) {
        userPausedHeroRef.current = false;
        vid.play().then(() => setHeroPlaying(true)).catch(() => {});
      }
    } else {
      releaseAudiblePlayback(heroControllerId);
    }
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleFsState = (activeNow: boolean) => {
      setIsHeroFullscreen((prev) => {
        if (prev && !activeNow && scrollBeforeFsRef.current !== null && typeof window !== 'undefined') {
          const savedY = scrollBeforeFsRef.current;
          scrollBeforeFsRef.current = null;
          window.requestAnimationFrame(() => {
            if (Math.abs(window.scrollY - savedY) > 64) {
              window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior });
            }
          });
        }
        return activeNow;
      });
    };
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const fsEl = document.fullscreenElement || doc.webkitFullscreenElement || null;
      handleFsState(
        Boolean(
          fsEl &&
            (fsEl === heroFrameRef.current ||
              fsEl === heroVideoRef.current ||
              heroFrameRef.current?.contains(fsEl))
        )
      );
    };
    const vid = heroVideoRef.current;
    const onWebkitBegin = () => handleFsState(true);
    const onWebkitEnd = () => handleFsState(false);
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange as EventListener);
    vid?.addEventListener('webkitbeginfullscreen', onWebkitBegin as EventListener);
    vid?.addEventListener('webkitendfullscreen', onWebkitEnd as EventListener);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange as EventListener);
      vid?.removeEventListener('webkitbeginfullscreen', onWebkitBegin as EventListener);
      vid?.removeEventListener('webkitendfullscreen', onWebkitEnd as EventListener);
    };
  }, [slug]);

  const handleToggleHeroFullscreen = async () => {
    if (typeof document === 'undefined') return;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const frame = heroFrameRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    const vid = heroVideoRef.current as
      | (HTMLVideoElement & {
          webkitEnterFullscreen?: () => void;
          webkitRequestFullscreen?: () => Promise<void> | void;
        })
      | null;
    if (!frame || !vid) return;

    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      try {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      } catch {
        setIsHeroFullscreen(false);
      }
      return;
    }

    scrollBeforeFsRef.current = typeof window !== 'undefined' ? window.scrollY : null;

    try {
      if (frame.requestFullscreen) {
        await frame.requestFullscreen();
        return;
      }
      if (frame.webkitRequestFullscreen) {
        await frame.webkitRequestFullscreen();
        return;
      }
    } catch {
      // Fall through to native video fullscreen (iOS Safari)
    }
    try {
      if (typeof vid.webkitEnterFullscreen === 'function') {
        vid.webkitEnterFullscreen();
      } else if (vid.requestFullscreen) {
        await vid.requestFullscreen();
      }
    } catch {
      // Gracefully ignore restricted fullscreen environments
    }
  };

  usePageMeta({
    title: study ? study.seoTitle : 'Case Study Not Found · Nunnarivu.ai',
    description: study
      ? study.seoDescription
      : 'Explore verified Nunnarivu.ai AI creative production and enterprise case studies.',
    ogImage: study
      ? `https://www.nunnarivu.ai${study.heroImage}`
      : 'https://www.nunnarivu.ai/assets/images/og-cover.jpg',
    canonical: study
      ? `https://www.nunnarivu.ai/case-studies/${study.slug}`
      : 'https://www.nunnarivu.ai/',
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [slug]);

  if (!study) {
    return (
      <div className={styles.page}>
        <main className={`hf-container ${styles.notFoundBox}`}>
          <span className={styles.eyebrow}>Case Study</span>
          <h1 className="hf-heading-lg">Project not found</h1>
          <p className={styles.overviewText}>
            The case study you requested does not exist or has been moved.
          </p>
          <Link to="/#our-work" className={styles.primaryBtn}>
            <ArrowLeft size={15} />
            <span>Back to Our Work</span>
          </Link>
        </main>
        <MegaFooter />
      </div>
    );
  }

  const relatedStudies = study.relatedSlugs
    .map((s) => PORTFOLIO_CASE_STUDIES.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleStartProject = () => {
    onSelectService?.(study.serviceType);
    navigate('/#enterprise-contact');
  };

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <div className={`hf-container ${styles.topBarInner}`}>
          <Link to="/#our-work" className={styles.backLink}>
            <ArrowLeft size={15} />
            <span>Back to Our Work</span>
          </Link>

          <Link to="/" className={styles.brandMini} aria-label="Nunnarivu.ai home">
            <BrandLogo variant="header" loading="eager" />
          </Link>

          <button type="button" className={styles.topCta} onClick={handleStartProject}>
            <span>Start Your Project</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </header>

      <main id="main" className={styles.main}>
        {/* A. PROJECT HERO (Section 1 — Dark Violet) */}
        <section className={`section--violet ${styles.heroSection}`}>
          <div className={`hf-container ${styles.heroInner}`}>
            <div className={styles.metaStrip}>
              <span className={styles.categoryPill}>
                <Sparkles size={12} />
                <span>{study.category}</span>
              </span>
              <span className={styles.metaText}>{study.clientLabel}</span>
              <span className={styles.metaDivider} aria-hidden="true">·</span>
              <span className={styles.metaText}>{study.year}</span>
            </div>

            <h1 className={`hf-heading-xl ${styles.heroTitle}`}>{study.title}</h1>
            <p className={styles.overviewText}>{study.overview}</p>

            <div
              ref={heroFrameRef}
              className={`${styles.heroMediaFrame} ${
                study.heroAspect === 'portrait' ? styles.heroMediaFramePortrait : ''
              } ${isHeroFullscreen ? styles.heroMediaFrameFullscreen : ''}`}
              data-hero-aspect={study.heroAspect ?? 'landscape'}
            >
              {study.heroVideo ? (
                <>
                  <video
                    key={study.heroVideo}
                    ref={heroVideoRef}
                    className={`${styles.heroMedia} ${
                      study.heroAspect === 'portrait' || isHeroFullscreen
                        ? styles.heroMediaContain
                        : ''
                    }`}
                    poster={study.heroImage}
                    controls
                    muted={heroMuted}
                    playsInline
                    preload="metadata"
                    data-testid="case-study-hero-video"
                    onTimeUpdate={(e) => {
                      if (e.currentTarget.currentTime > 0) {
                        saveMediaPosition(heroControllerId, e.currentTarget.currentTime);
                      }
                    }}
                    onPlay={(e) => {
                      userPausedHeroRef.current = false;
                      setHeroPlaying(true);
                      if (!e.currentTarget.muted) {
                        claimAudiblePlayback(heroControllerId);
                      }
                    }}
                    onPause={() => {
                      if (programmaticPauseRef.current) {
                        programmaticPauseRef.current = false;
                      } else {
                        userPausedHeroRef.current = true;
                      }
                      setHeroPlaying(false);
                      releaseAudiblePlayback(heroControllerId);
                    }}
                    onVolumeChange={(e) => {
                      const isMutedNow = e.currentTarget.muted || e.currentTarget.volume === 0;
                      setHeroMuted(isMutedNow);
                      if (!isMutedNow && !e.currentTarget.paused) {
                        claimAudiblePlayback(heroControllerId);
                        setSoundPreference('audible');
                      }
                    }}
                  >
                    <source src={study.heroVideo} type="video/mp4" />
                  </video>
                  <div className={styles.heroOverlayActions}>
                    <button
                      type="button"
                      className={`${styles.heroAudioBtn} ${heroMuted && heroPlaying ? styles.heroAudioBtnPulse : ''}`}
                      onClick={handleToggleHeroMute}
                      aria-label={heroMuted ? 'Unmute project video audio' : 'Mute project video audio'}
                      data-testid="case-study-audio-toggle"
                    >
                      {heroMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                      <span>{heroMuted ? 'Unmute Audio' : 'Audio On'}</span>
                    </button>
                    <button
                      type="button"
                      className={styles.heroFullscreenBtn}
                      onClick={handleToggleHeroFullscreen}
                      aria-label={isHeroFullscreen ? 'Exit fullscreen' : 'Open case study video fullscreen'}
                      title={isHeroFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                      data-testid="case-study-fullscreen-btn"
                    >
                      {isHeroFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                      <span>{isHeroFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
                    </button>
                  </div>
                </>
              ) : (
                <img
                  src={study.heroImage}
                  alt={study.title}
                  className={styles.heroMedia}
                />
              )}
            </div>
          </div>
        </section>

        {/* B. ABOUT THE PROJECT (Section 2 — White) */}
        <section className={`section--light ${styles.contentSection}`}>
          <div className={`hf-container ${styles.twoColGrid}`}>
            <div className={styles.infoCard}>
              <span className={styles.sectionLabel}>01 · About the Project</span>
              <h2 className={styles.cardHeading}>Problem &amp; Requirement</h2>
              <p className={styles.bodyText}>{study.problem}</p>
            </div>

            <div className={styles.infoCard}>
              <span className={styles.sectionLabel}>02 · Objective</span>
              <h2 className={styles.cardHeading}>Project Goal</h2>
              <p className={styles.bodyText}>{study.objective}</p>
            </div>
          </div>
        </section>

        {/* C. OUR APPROACH (Section 3 — Dark Violet) */}
        <section className={`section--violet ${styles.contentSection}`}>
          <div className={`hf-container ${styles.approachCard}`}>
            <div className={styles.approachLeft}>
              <span className={styles.sectionLabel}>03 · Our Approach</span>
              <h2 className="hf-heading-md">Creative Strategy &amp; Production Workflow</h2>
              <p className={styles.bodyText}>{study.creativeStrategy}</p>
            </div>

            <div className={styles.approachRight}>
              <h3 className={styles.subListHeading}>Technology, Tools &amp; Workflow</h3>
              <ul className={styles.checkList}>
                {study.toolsAndWorkflow.map((item) => (
                  <li key={item} className={styles.checkRow}>
                    <CheckCircle2 size={15} className={styles.checkIcon} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* D. PROJECT GALLERY (Section 4 — White) */}
        <section className={`section--light ${styles.contentSection}`}>
          <div className="hf-container">
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>04 · Project Gallery</span>
              <h2 className="hf-heading-md">Production Visuals &amp; Media</h2>
            </div>

            <div className={styles.galleryGrid}>
              {study.gallery.map((item, idx) => (
                <figure
                  key={`${item.src}-${idx}`}
                  ref={(el) => {
                    if (item.type === 'video') galleryCardRefs.current[idx] = el;
                  }}
                  data-gallery-video-idx={item.type === 'video' ? idx : undefined}
                  className={styles.galleryCard}
                >
                  <div className={styles.galleryMediaWrap}>
                    {item.type === 'video' ? (
                      <video
                        ref={(el) => {
                          galleryVideoRefs.current[idx] = el;
                        }}
                        className={styles.galleryMedia}
                        poster={item.poster}
                        controls
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onTimeUpdate={(e) => {
                          if (e.currentTarget.currentTime > 0) {
                            saveMediaPosition(`case-study-gallery:${study.slug}:${idx}`, e.currentTarget.currentTime);
                          }
                        }}
                        onPlay={(e) => {
                          userPausedGalleryRef.current[idx] = false;
                          if (!e.currentTarget.muted) {
                            claimAudiblePlayback(`case-study-gallery:${study.slug}:${idx}`);
                          }
                        }}
                        onPause={() => {
                          if (programmaticGalleryPauseRef.current[idx]) {
                            programmaticGalleryPauseRef.current[idx] = false;
                          } else {
                            userPausedGalleryRef.current[idx] = true;
                          }
                          releaseAudiblePlayback(`case-study-gallery:${study.slug}:${idx}`);
                        }}
                        onVolumeChange={(e) => {
                          const mutedNow = e.currentTarget.muted || e.currentTarget.volume === 0;
                          if (!mutedNow && !e.currentTarget.paused) {
                            claimAudiblePlayback(`case-study-gallery:${study.slug}:${idx}`);
                          } else if (mutedNow) {
                            releaseAudiblePlayback(`case-study-gallery:${study.slug}:${idx}`);
                          }
                        }}
                      >
                        <source src={item.src} type="video/mp4" />
                      </video>
                    ) : (
                      <img
                        src={item.src}
                        alt={item.alt}
                        className={styles.galleryMedia}
                        loading="lazy"
                      />
                    )}
                  </div>
                  <figcaption className={styles.galleryCaption}>{item.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* E. VERIFIED DELIVERABLES & OUTCOMES (Section 5 — Dark Violet) */}
        <section className={`section--violet ${styles.contentSection}`}>
          <div className={`hf-container ${styles.resultsBox}`}>
            <span className={styles.sectionLabel}>05 · Verified Deliverables &amp; Outcomes</span>
            <h2 className="hf-heading-md">What Was Delivered</h2>
            <ul className={styles.deliverablesGrid}>
              {study.deliverables.map((del) => (
                <li key={del} className={styles.deliverableItem}>
                  <CheckCircle2 size={16} className={styles.checkIcon} />
                  <span>{del}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* F. RELATED WORK (Section 6 — White) */}
        {relatedStudies.length > 0 && (
          <section className={`section--light ${styles.contentSection}`}>
            <div className="hf-container">
              <div className={styles.sectionHeader}>
                <span className={styles.sectionLabel}>06 · Related Work</span>
                <h2 className="hf-heading-md">More from Nunnarivu.ai</h2>
              </div>

              <div className={styles.relatedGrid}>
                {relatedStudies.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={`/case-studies/${rel.slug}`}
                    className={styles.relatedCard}
                  >
                    <div className={styles.relatedThumbWrap}>
                      <img
                        src={rel.thumbnail}
                        alt={rel.title}
                        className={styles.relatedThumb}
                        loading="lazy"
                      />
                    </div>
                    <div className={styles.relatedBody}>
                      <span className={styles.relatedCategory}>{rel.category}</span>
                      <h3 className={styles.relatedTitle}>{rel.title}</h3>
                      <p className={styles.relatedSummary}>{rel.summary}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* G. CONTACT CTA (Section 7 — Dark Violet before Light Footer) */}
        <section className={`section--violet ${styles.ctaSection}`}>
          <div className={`hf-container ${styles.ctaCard}`}>
            <div>
              <span className={styles.sectionLabel}>Start Your Project</span>
              <h2 className="hf-heading-md">Ready to build something similar with Nunnarivu.ai?</h2>
              <p className={styles.bodyText}>
                Share your goals with our creative directors and AI engineers to scope a tailored production or enterprise rollout.
              </p>
            </div>
            <button type="button" className={styles.primaryBtn} onClick={handleStartProject}>
              <span>Start Your Project</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      </main>

      <MegaFooter />
    </div>
  );
};
