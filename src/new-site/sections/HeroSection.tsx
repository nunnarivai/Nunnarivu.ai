import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import styles from './HeroSection.module.css';

const CINEMA_STUDIO_URLS = [
  'https://nunnarivucinemas.com',
  'https://nunnarivuthirai.com',
] as const;
const CINEMA_STUDIO_INDEX_KEY = 'nunnarivu_cinema_url_idx';

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [cinemaUrlIdx, setCinemaUrlIdx] = useState<number>(() => {
    try {
      const stored = window.localStorage.getItem(CINEMA_STUDIO_INDEX_KEY);
      if (stored === '0' || stored === '1') {
        const next = (Number(stored) + 1) % CINEMA_STUDIO_URLS.length;
        window.localStorage.setItem(CINEMA_STUDIO_INDEX_KEY, String(next));
        return Number(stored);
      }
      const initial = Math.floor(Math.random() * CINEMA_STUDIO_URLS.length);
      const next = (initial + 1) % CINEMA_STUDIO_URLS.length;
      window.localStorage.setItem(CINEMA_STUDIO_INDEX_KEY, String(next));
      return initial;
    } catch {
      return 0;
    }
  });

  const handleCinemaStudioClick = () => {
    setCinemaUrlIdx((prev) => {
      const next = (prev + 1) % CINEMA_STUDIO_URLS.length;
      try {
        window.localStorage.setItem(CINEMA_STUDIO_INDEX_KEY, String(next));
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
      return next;
    });
  };

  useEffect(() => {
    const heroEl = heroRef.current;
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;

    if (reducedMotion) {
      if (!video.paused) video.pause();
      return;
    }

    let inView = true;
    let tabVisible = typeof document !== 'undefined' ? document.visibilityState === 'visible' : true;

    const syncPlayback = () => {
      if (inView && tabVisible && !reducedMotion) {
        if (video.paused) {
          video.defaultMuted = true;
          video.muted = true;
          const p = video.play();
          if (p !== undefined) {
            p.catch(() => {
              // Silently respect browser autoplay restrictions
            });
          }
        }
      } else if (!video.paused) {
        video.pause();
      }
    };

    const onCanPlay = () => syncPlayback();
    if (video.readyState >= 2) {
      syncPlayback();
    } else {
      video.addEventListener('canplay', onCanPlay, { once: true });
    }

    let io: IntersectionObserver | null = null;
    if (heroEl && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting && entry.intersectionRatio >= 0.1;
          syncPlayback();
        },
        { threshold: [0, 0.1, 0.35] }
      );
      io.observe(heroEl);
    }

    const onVis = () => {
      tabVisible = document.visibilityState === 'visible';
      syncPlayback();
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVis);
    }

    return () => {
      video.removeEventListener('canplay', onCanPlay);
      io?.disconnect();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVis);
      }
    };
  }, [reducedMotion]);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hero-item]',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: 'power3.out',
        }
      );
    }, el);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="hero" ref={heroRef} className={styles.hero}>
      <video
        ref={videoRef}
        className={styles.heroVideo}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src="/assets/videos/hero-film-720-v1.mp4" type="video/mp4" media="(max-width: 767px)" />
        <source src="/assets/videos/hero-film-1080-v1.mp4" type="video/mp4" />
      </video>

      <div className={styles.heroOverlay} aria-hidden="true" />

      <div className={`hf-container ${styles.heroContainer}`}>
        {/* One row at the bottom: headline, subtitle & CTAs on the left, cinema logo on the right */}
        <div className={styles.contentStack}>
          <div className={styles.copy}>
            <h1 className={`hf-heading-xl ${styles.title}`} data-hero-item>
              <span className={styles.titlePrimary}>AI CREATIVE PRODUCTION</span>
              <span className={styles.titleSecondary}>BUILT FOR THE ENTERPRISE</span>
            </h1>

            <p className={styles.subtitle} data-hero-item>
              Every leading AI model in one secure workspace, so your teams deliver
              campaign-ready video and imagery, on brand and under budget.
            </p>

            <div className={styles.ctaWrap} data-hero-item>
              <a href="#enterprise-contact" className={styles.ctaButton}>
                Contact Sales
              </a>
              <Link to="/blogs" className={styles.blogsButton} data-testid="hero-blogs-cta">
                Blogs
              </Link>
              <Link to="/careers" className={styles.blogsButton} data-testid="hero-careers-cta">
                Careers
              </Link>
            </div>
          </div>

          <div className={styles.cinemaStudioWrap} data-hero-item>
            <a
              href={CINEMA_STUDIO_URLS[cinemaUrlIdx]}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.cinemaStudioLink}
              data-testid="hero-cinema-studio-cta"
              aria-label="Explore our Cinema Studio — Nunnarivu Thirai (Nunnarivu Cinemas)"
              onClick={handleCinemaStudioClick}
            >
              <span className={styles.cinemaStudioLabel}>
                <span>Explore our Cinema Studio</span>
                <ArrowRight size={14} className={styles.cinemaStudioArrow} aria-hidden="true" />
              </span>
              <span className={styles.cinemaLogoStage}>
                <img
                  src="/assets/new-site/enterprise/brand/nunnarivu-thirai-logo-dark-v2.webp"
                  alt="Nunnarivu Thirai (Nunnarivu Cinemas)"
                  className={styles.cinemaStudioLogo}
                  loading="eager"
                  fetchPriority="high"
                />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
