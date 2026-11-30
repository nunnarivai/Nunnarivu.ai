import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import styles from './ColorGradingSlider.module.css';

export interface ColorGradingSliderProps {
  /** Genuine ungraded original colour frame URL */
  originalSrc: string;
  /** Optional dedicated graded frame URL; defaults to originalSrc with gradedFilterCss */
  gradedSrc?: string;
  /** CSS filter applied strictly to the graded right layer when derived from same source */
  gradedFilterCss?: string;
  /** Label shown on the left (original) side */
  originalLabel?: string;
  /** Label shown on the right (graded) side */
  gradedLabel: string;
  /** Accessible description of the scene */
  alt: string;
  /** Reset key (e.g. preset ID) — keeps position smooth without losing alignment */
  presetId: string;
  /** Optional stage badge text */
  stageTag?: string;
  /** Optional right-corner badge text */
  aspectTag?: string;
  /** Optional bottom headline & caption */
  headline?: string;
  caption?: string;
}

export const ColorGradingSlider: React.FC<ColorGradingSliderProps> = ({
  originalSrc,
  gradedSrc,
  gradedFilterCss,
  originalLabel = 'Original Colour',
  gradedLabel,
  alt,
  presetId,
  stageTag,
  aspectTag,
  headline,
  caption,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const clampPct = (val: number) => Math.max(0, Math.min(100, Math.round(val * 10) / 10));

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clampPct(pct));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow left mouse button or touch/pen drag anywhere on the comparison canvas
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    setIsDragging(true);
    updateFromClientX(e.clientX);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors in synthetic test environments
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => clampPct(p - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => clampPct(p + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(100);
    }
  };

  // Expose a clean custom event hook for smooth programmatic reset if needed, while keeping user drag intact
  useEffect(() => {
    setIsDragging(false);
  }, [presetId]);

  const roundedPct = Math.round(position);

  return (
    <div
      ref={containerRef}
      className={`${styles.sliderStage} ${isDragging ? styles.sliderStageDragging : ''}`}
      data-testid="colour-grading-slider"
      data-grading-preset={presetId}
      data-slider-position={roundedPct}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* LAYER 1 (LEFT / FULL BASE): Genuine Original Colour Source Frame */}
      <img
        src={originalSrc}
        alt={`${alt} — ${originalLabel}`}
        className={styles.baseImg}
        data-testid="grading-img-original"
        draggable={false}
        loading="eager"
      />

      {/* LAYER 2 (RIGHT REVEAL): Pixel-Aligned Graded Version clipped cleanly via GPU clip-path */}
      <img
        src={gradedSrc || originalSrc}
        alt={`${alt} — ${gradedLabel}`}
        className={styles.gradedImg}
        data-testid="grading-img-graded"
        style={{
          clipPath: `inset(0 0 0 ${position}%)`,
          WebkitClipPath: `inset(0 0 0 ${position}%)`,
          filter: gradedFilterCss || undefined,
        }}
        draggable={false}
        loading="eager"
      />

      {/* Top Labels Row */}
      <div className={styles.topOverlayRow}>
        <div className={styles.topLeftGroup}>
          <span
            className={`${styles.sideBadge} ${styles.sideBadgeOriginal} ${
              position < 12 ? styles.sideBadgeDim : ''
            }`}
            data-testid="grading-label-original"
          >
            {originalLabel}
          </span>
          {stageTag && (
            <span className={styles.stageChip}>
              <SlidersHorizontal size={11} aria-hidden="true" />
              <span>{stageTag}</span>
            </span>
          )}
        </div>

        <div className={styles.topRightGroup}>
          {aspectTag && <span className={styles.aspectChip}>{aspectTag}</span>}
          <span
            className={`${styles.sideBadge} ${styles.sideBadgeGraded} ${
              position > 88 ? styles.sideBadgeDim : ''
            }`}
            data-testid="grading-label-graded"
          >
            {gradedLabel}
          </span>
        </div>
      </div>

      {/* Draggable Vertical Divider & Center Circular Handle */}
      <div
        className={styles.dividerTrack}
        style={{ left: `${position}%` }}
        role="slider"
        tabIndex={0}
        aria-label={`Colour grading comparison divider between ${originalLabel} and ${gradedLabel}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={roundedPct}
        aria-valuetext={`${roundedPct}% ${originalLabel}, ${100 - roundedPct}% ${gradedLabel}`}
        data-testid="colour-grading-handle"
        onKeyDown={handleKeyDown}
      >
        <span className={styles.dividerLine} aria-hidden="true" />
        <span className={styles.handleKnob} aria-hidden="true">
          <ChevronLeft size={14} strokeWidth={2.4} />
          <ChevronRight size={14} strokeWidth={2.4} />
        </span>
      </div>

      {/* Subtle Bottom Caption & Drag Cue */}
      {(headline || caption) && (
        <div className={styles.bottomCaptionBar}>
          <div className={styles.captionCopy}>
            {headline && <h4>{headline}</h4>}
            {caption && <p>{caption}</p>}
          </div>
          <span className={styles.dragHintPill} aria-hidden="true">
            Drag to compare · {roundedPct}%
          </span>
        </div>
      )}
    </div>
  );
};
