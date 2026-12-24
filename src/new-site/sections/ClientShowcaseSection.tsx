import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { PORTFOLIO_CASE_STUDIES } from '../data/portfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useReducedMotion } from '../hooks/useReducedMotion';
import styles from './ClientShowcaseSection.module.css';

const FILMS = PORTFOLIO_CASE_STUDIES;
const COUNT = FILMS.length;
const STEP = 360 / COUNT;
const AUTO_MS = 5200;

const wrap = (n: number) => ((n % COUNT) + COUNT) % COUNT;
/** Shortest signed distance, in cards, from position `pos` to card `i`. */
const offsetTo = (i: number, pos: number) => {
  const d = wrap(i - pos);
  return d > COUNT / 2 ? d - COUNT : d;
};

function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  return Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
}

/**
 * Glow behind the ring: the front film's colours, averaged down to a few pixels and
 * cross-faded. Scaling that up looks like a heavy blur without the cost of one.
 */
function createGlow(canvas: HTMLCanvasElement | null) {
  const out = canvas?.getContext('2d');
  const mixCanvas = document.createElement('canvas');
  mixCanvas.width = 12;
  mixCanvas.height = 7;
  const mix = mixCanvas.getContext('2d');
  if (!canvas || !out || !mix) return () => undefined;

  const { width: w, height: h } = canvas;
  const small = new Map<HTMLImageElement, HTMLCanvasElement>();
  const fade = out.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  fade.addColorStop(0, 'rgba(0,0,0,1)');
  fade.addColorStop(0.45, 'rgba(0,0,0,0.62)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  let current: HTMLImageElement | null = null;
  let left = 0;

  return (img: HTMLImageElement | null | undefined, amount: number) => {
    if (!img || !img.complete || !img.naturalWidth) return;
    if (img !== current) {
      current = img;
      left = 1;
    }
    if (left < 0.01) return;
    left *= 1 - amount;
    let tiny = small.get(img);
    if (!tiny) {
      tiny = document.createElement('canvas');
      tiny.width = 12;
      tiny.height = 7;
      const ctx = tiny.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, 12, 7);
      }
      small.set(img, tiny);
    }
    mix.globalAlpha = amount;
    mix.drawImage(tiny, 0, 0);
    out.globalCompositeOperation = 'copy';
    out.imageSmoothingQuality = 'high';
    out.drawImage(mixCanvas, 0, 0, w, h);
    out.globalCompositeOperation = 'destination-in';
    out.save();
    out.scale(1, h / w);
    out.fillStyle = fade;
    out.fillRect(0, 0, w, w);
    out.restore();
  };
}

/**
 * Portfolio as a 3D ring of cinema screens.
 * Position is measured in cards (1 = one screen). Each frame only turns
 * and dims the screens; React re-renders only when the front film changes.
 */
export const ClientShowcaseSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLCanvasElement | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useScrollReveal(sectionRef);
  const reducedMotion = useReducedMotion();

  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [autoOn, setAutoOn] = useState(true);
  const [playing, setPlaying] = useState(-1);
  const [previews, setPreviews] = useState(false);

  // Mutable motion state (never triggers a render)
  const m = useRef({
    pos: 0,
    target: 0,
    velocity: 0,
    dragging: false,
    didDrag: false,
    startX: 0,
    startY: 0,
    startPos: 0,
    lastX: 0,
    lastT: 0,
    hover: false,
    focus: false,
    lastInput: 0,
    tiltX: 0,
    tiltY: 0,
    aimX: 0,
    aimY: 0,
    scroll: 0,
    active: 0,
  }).current;

  useEffect(() => {
    setPreviews(!reducedMotion && !isSaveDataEnabled());
  }, [reducedMotion]);

  const goTo = useCallback(
    (index: number) => {
      const from = Math.round(m.target);
      m.target = from + offsetTo(index, from);
      m.velocity = 0;
      m.lastInput = performance.now();
    },
    [m]
  );

  const step = useCallback(
    (dir: -1 | 1) => {
      m.target = Math.round(m.target) + dir;
      m.velocity = 0;
      m.lastInput = performance.now();
    },
    [m]
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.02,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Animation loop: runs only while the section is on screen
  useEffect(() => {
    if (!inView) return undefined;
    let raf = 0;
    let last = performance.now();
    m.lastInput = last;
    const glow = createGlow(glowRef.current);
    let slowFrames = 0;

    const frame = (now: number) => {
      const elapsed = now - last;
      const dt = Math.min(0.12, elapsed / 1000);
      last = now;

      // Devices that cannot keep up lose the floor reflection, not the motion
      slowFrames = Math.max(0, slowFrames + (elapsed > 30 ? 1 : -1));
      if (slowFrames > 45) sectionRef.current?.setAttribute('data-lite', '');

      if (!m.dragging) {
        if (Math.abs(m.velocity) > 0.02) {
          // Coast after a flick, then settle on the nearest film
          m.target += m.velocity * dt;
          m.velocity *= Math.exp(-3.4 * dt);
          if (Math.abs(m.velocity) < 0.55) {
            m.velocity = 0;
            m.target = Math.round(m.target);
          }
        } else if (
          autoOn &&
          !reducedMotion &&
          !m.hover &&
          !m.focus &&
          !document.hidden &&
          now - m.lastInput > AUTO_MS
        ) {
          m.target = Math.round(m.target) + 1;
          m.lastInput = now;
        }
      }
      const ease = reducedMotion ? 1 : 1 - Math.exp(-(m.dragging ? 22 : 5.2) * dt);
      m.pos += (m.target - m.pos) * ease;

      // Page scroll spins the ring in as it arrives and out as it leaves
      const stage = stageRef.current;
      if (stage && !reducedMotion) {
        const r = stage.getBoundingClientRect();
        const away = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const beyond = Math.sign(away) * Math.max(0, Math.abs(away) - 0.22);
        m.scroll += (beyond * 3.2 - m.scroll) * (1 - Math.exp(-9 * dt));
        m.tiltX += (m.aimX - m.tiltX) * (1 - Math.exp(-5 * dt));
        m.tiltY += (m.aimY - m.tiltY) * (1 - Math.exp(-5 * dt));
      }

      const shown = m.pos - m.scroll;
      if (cameraRef.current) {
        const pitch = -8 + m.tiltX - Math.abs(m.scroll) * 5;
        cameraRef.current.style.transform = `rotateX(${pitch.toFixed(2)}deg) rotateY(${m.tiltY.toFixed(2)}deg)`;
      }
      for (let i = 0; i < COUNT; i++) {
        const offset = offsetTo(i, shown);
        const d = Math.abs(offset);
        const card = cardRefs.current[i];
        if (card) {
          // Each screen is turned on its own: rotating a shared parent makes browsers
          // drop clicks whenever that parent is edge-on to the viewer
          card.style.setProperty('--angle', `${(offset * STEP).toFixed(3)}deg`);
          card.style.setProperty('--shade', Math.min(0.86, d * 0.36).toFixed(3));
          // Titles show on side screens, not on the front one or on the far side
          const label = Math.min(1, d * 1.6) * Math.max(0, Math.min(1, 3 - d));
          card.style.setProperty('--label', label.toFixed(3));
        }
      }

      const next = wrap(Math.round(m.pos));
      if (next !== m.active) {
        m.active = next;
        setActive(next);
      }
      glow(cardRefs.current[next]?.querySelector('img'), reducedMotion ? 1 : 1 - Math.exp(-3 * dt));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, autoOn, reducedMotion, m]);

  // Only the front film plays
  useEffect(() => {
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (i === active && inView && previews) {
        video.muted = true;
        video.play().catch(() => undefined);
      } else if (!video.paused) {
        video.pause();
      }
    });
  }, [active, inView, previews]);

  // Horizontal trackpad / shift-wheel turns the ring; vertical scrolling is left alone
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    let settle = 0;
    const onWheel = (e: WheelEvent) => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault();
      m.velocity = 0;
      m.target += dx / 420;
      m.lastInput = performance.now();
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        m.target = Math.round(m.target);
      }, 140);
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.clearTimeout(settle);
      stage.removeEventListener('wheel', onWheel);
    };
  }, [m]);

  const cardsPerPixel = () => 1 / Math.max(220, (cardRefs.current[0]?.offsetWidth ?? 480) * 0.86);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    m.dragging = true;
    m.didDrag = false;
    m.velocity = 0;
    m.startX = m.lastX = e.clientX;
    m.startY = e.clientY;
    m.startPos = m.pos;
    m.lastT = performance.now();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && stageRef.current) {
      const r = stageRef.current.getBoundingClientRect();
      m.aimY = ((e.clientX - r.left) / r.width - 0.5) * 9;
      m.aimX = -((e.clientY - r.top) / r.height - 0.5) * 6;
    }
    if (!m.dragging) return;
    const dx = e.clientX - m.startX;
    if (!m.didDrag) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - m.startY)) return;
      m.didDrag = true;
      stageRef.current?.setPointerCapture(e.pointerId);
    }
    const now = performance.now();
    const k = cardsPerPixel();
    m.target = m.startPos - dx * k;
    const v = (-(e.clientX - m.lastX) * k) / Math.max(0.008, (now - m.lastT) / 1000);
    m.velocity = m.velocity * 0.6 + v * 0.4;
    m.lastX = e.clientX;
    m.lastT = now;
    m.lastInput = now;
  };

  const endDrag = () => {
    if (!m.dragging) return;
    m.dragging = false;
    if (m.didDrag) {
      const stale = performance.now() - m.lastT > 90;
      m.velocity = stale || reducedMotion ? 0 : Math.max(-9, Math.min(9, m.velocity));
      if (Math.abs(m.velocity) < 0.55) {
        m.velocity = 0;
        m.target = Math.round(m.target);
      }
      window.setTimeout(() => {
        m.didDrag = false;
      }, 60);
    }
    m.lastInput = performance.now();
  };

  const near = (i: number) => Math.abs(offsetTo(i, active)) <= 1;

  return (
    <section id="our-work" ref={sectionRef} className={`section--violet ${styles.section}`}>
      <canvas ref={glowRef} className={styles.ambient} width={128} height={72} aria-hidden="true" />

      <div className={`hf-container ${styles.headerBlock}`} data-reveal>
        <h2 className={`hf-heading-lg ${styles.heading}`}>CREATIVE WORK. REAL IMPACT.</h2>
        <p className={styles.subhead}>
          Explore verified Nunnarivu.ai productions, generative film workflows, and enterprise AI
          systems.
        </p>
      </div>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Nunnarivu.ai Portfolio Case Studies"
        onMouseEnter={() => {
          m.hover = true;
        }}
        onMouseLeave={() => {
          m.hover = false;
          m.aimX = 0;
          m.aimY = 0;
          m.lastInput = performance.now();
        }}
        onFocus={(e) => {
          m.focus = e.target.matches(':focus-visible');
        }}
        onBlur={() => {
          m.focus = false;
        }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          step(dir);
          // Keep keyboard focus on the front screen
          if (cardRefs.current.includes(document.activeElement as HTMLAnchorElement)) {
            cardRefs.current[wrap(Math.round(m.target))]?.focus({ preventScroll: true });
          }
        }}
      >
        <div
          ref={stageRef}
          className={styles.stage}
          data-testid="work-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onPointerLeave={() => {
            if (!m.didDrag) endDrag();
          }}
          onClickCapture={(e) => {
            if (m.didDrag) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          <div ref={cameraRef} className={styles.camera}>
              {FILMS.map((film, i) => (
                <Link
                  key={film.slug}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  to={`/case-studies/${film.slug}`}
                  className={styles.card}
                  style={
                    {
                      '--angle': `${i * STEP}deg`,
                      '--shade': Math.min(0.86, Math.abs(offsetTo(i, 0)) * 0.36),
                      '--label': i === 0 || Math.abs(offsetTo(i, 0)) >= 3 ? 0 : 1,
                    } as React.CSSProperties
                  }
                  draggable={false}
                  data-card-slug={film.slug}
                  data-near={near(i)}
                  aria-label={`View case study: ${film.title}`}
                  onFocus={(e) => {
                    if (e.target.matches(':focus-visible')) goTo(i);
                  }}
                  onClick={(e) => {
                    // A side screen first comes to the front; the front screen opens
                    if (i === active || e.detail === 0 || e.metaKey || e.ctrlKey) return;
                    e.preventDefault();
                    goTo(i);
                  }}
                >
                  <img
                    src={film.thumbnail}
                    alt=""
                    className={styles.media}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  {previews && film.cardPreviewVideo && (
                    <video
                      ref={(el) => {
                        videoRefs.current[i] = el;
                      }}
                      src={inView && near(i) ? film.cardPreviewVideo : undefined}
                      className={`${styles.media} ${styles.video} ${playing === i && active === i ? styles.videoOn : ''}`}
                      muted
                      loop
                      playsInline
                      preload={near(i) ? 'auto' : 'none'}
                      aria-hidden="true"
                      tabIndex={-1}
                      onPlaying={() => setPlaying(i)}
                      onCanPlay={(e) => {
                        if (i === m.active && e.currentTarget.paused) {
                          e.currentTarget.play().catch(() => undefined);
                        }
                      }}
                    />
                  )}
                  <span className={styles.shade} aria-hidden="true" />
                  <span className={styles.label} aria-hidden="true">
                    {film.shortTitle}
                  </span>
                </Link>
              ))}
          </div>
        </div>

        <div className={`hf-container ${styles.info}`}>
          <div className={styles.captions}>
            {FILMS.map((film, i) => (
              <div
                key={film.slug}
                className={`${styles.caption} ${i === active ? styles.captionOn : ''}`}
                aria-hidden={i !== active}
              >
                <p className={styles.category}>{film.category}</p>
                <h3 className={styles.title}>{film.title}</h3>
                <p className={styles.summary}>{film.summary}</p>
              </div>
            ))}
          </div>

          <Link to={`/case-studies/${FILMS[active].slug}`} className={styles.open}>
            <span>View project</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>

          <div className={styles.controls}>
            <button
              type="button"
              className={styles.control}
              aria-label="Previous project"
              data-testid="carousel-prev"
              onClick={() => step(-1)}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <div className={styles.ticks}>
              {FILMS.map((film, i) => (
                <button
                  key={film.slug}
                  type="button"
                  className={`${styles.tick} ${i === active ? styles.tickOn : ''}`}
                  aria-label={`Show ${film.title}`}
                  aria-current={i === active ? 'true' : undefined}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
            <button
              type="button"
              className={styles.control}
              aria-label="Next project"
              data-testid="carousel-next"
              onClick={() => step(1)}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            {!reducedMotion && (
              <button
                type="button"
                className={styles.control}
                aria-label={autoOn ? 'Pause automatic rotation' : 'Start automatic rotation'}
                onClick={() => setAutoOn((v) => !v)}
              >
                {autoOn ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
