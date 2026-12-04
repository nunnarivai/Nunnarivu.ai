/**
 * Shared site-wide Media Playback & Single-Active-Audio Coordinator for Nunnarivu.ai.
 *
 * Guarantees:
 * - Strictly ONE audible video or audio track plays at a time across the entire app.
 * - Remembers the user's explicit sound preference (audible vs muted) in sessionStorage.
 * - Gracefully handles browser autoplay policies: attempts audible playback when permitted
 *   and preferred, and automatically falls back to muted playback with an accessible Unmute
 *   cue when blocked — never throwing unhandled promise rejections or overriding explicit mute.
 * - Preserves per-media playback timestamps across viewport exit/re-entry.
 */

export type SoundPreference = 'audible' | 'muted';

interface RegisteredController {
  id: string;
  kind: 'video' | 'audio';
  onRelinquishAudio: () => void;
}

const SOUND_PREF_KEY = 'nunnarivu_media_sound_pref_v1';

const controllers = new Map<string, RegisteredController>();
const savedPositions = new Map<string, number>();
const soundListeners = new Set<(pref: SoundPreference | null) => void>();

let activeAudibleId: string | null = null;
let userHasInteracted = false;
let interactionListenersAttached = false;

function ensureInteractionListeners() {
  if (interactionListenersAttached || typeof window === 'undefined') return;
  interactionListenersAttached = true;
  const markInteracted = () => {
    userHasInteracted = true;
  };
  window.addEventListener('pointerdown', markInteracted, { passive: true, capture: true });
  window.addEventListener('keydown', markInteracted, { passive: true, capture: true });
  window.addEventListener('touchstart', markInteracted, { passive: true, capture: true });
}

export function hasUserInteracted(): boolean {
  ensureInteractionListeners();
  return userHasInteracted;
}

export function getSoundPreference(): SoundPreference | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SOUND_PREF_KEY);
    if (raw === 'audible' || raw === 'muted') return raw;
  } catch {
    // Ignore storage privacy restrictions
  }
  return null;
}

export function setSoundPreference(pref: SoundPreference): void {
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(SOUND_PREF_KEY, pref);
    } catch {
      // Ignore storage privacy restrictions
    }
  }
  soundListeners.forEach((cb) => cb(pref));
}

export function subscribeSoundPreference(cb: (pref: SoundPreference | null) => void): () => void {
  soundListeners.add(cb);
  return () => {
    soundListeners.delete(cb);
  };
}

export function registerMediaController(controller: RegisteredController): () => void {
  ensureInteractionListeners();
  controllers.set(controller.id, controller);
  return () => {
    controllers.delete(controller.id);
    if (activeAudibleId === controller.id) {
      activeAudibleId = null;
    }
  };
}

/**
 * Claim exclusive audible playback for `id`. Every other registered media
 * controller is immediately muted or paused so two soundtracks never overlap.
 */
export function claimAudiblePlayback(id: string): void {
  activeAudibleId = id;
  controllers.forEach((ctrl, ctrlId) => {
    if (ctrlId !== id) {
      try {
        ctrl.onRelinquishAudio();
      } catch {
        // Ignore teardown races
      }
    }
  });
}

export function releaseAudiblePlayback(id: string): void {
  if (activeAudibleId === id) {
    activeAudibleId = null;
  }
}

export function getActiveAudibleId(): string | null {
  return activeAudibleId;
}

export function saveMediaPosition(id: string, seconds: number): void {
  if (Number.isFinite(seconds) && seconds > 0) {
    savedPositions.set(id, seconds);
  }
}

export function getSavedMediaPosition(id: string): number {
  return savedPositions.get(id) ?? 0;
}

export interface SmartPlayResult {
  started: boolean;
  muted: boolean;
  blocked: boolean;
}

/**
 * Attempts viewport-aware automatic playback under Nunnarivu.ai's global media policy:
 *
 * - All videos autoplay MUTED by default (`muted = true`, `defaultMuted = true`, `playsInline = true`)
 *   until the user explicitly enables audio via a mute/unmute control.
 * - Preserves per-media timestamps across viewport exit and re-entry.
 * - Never throws unhandled promise rejections when browser autoplay restrictions intervene,
 *   returning `{ started: false, blocked: true }` so the component exposes a manual-play fallback.
 */
export async function attemptSmartVideoPlay(
  video: HTMLVideoElement,
  options: {
    id: string;
    preferAudible?: boolean;
    restoreSavedTime?: boolean;
  }
): Promise<SmartPlayResult> {
  ensureInteractionListeners();
  const { id, preferAudible = false, restoreSavedTime = true } = options;

  video.playsInline = true;

  if (restoreSavedTime) {
    const saved = getSavedMediaPosition(id);
    if (
      saved > 0 &&
      Math.abs(video.currentTime - saved) > 0.25 &&
      (!Number.isFinite(video.duration) || saved < video.duration - 0.25)
    ) {
      try {
        video.currentTime = saved;
      } catch {
        // Ignore seek race before buffer ready
      }
    }
  }

  const shouldTryAudible = preferAudible && getSoundPreference() === 'audible';

  if (shouldTryAudible) {
    try {
      video.muted = false;
      video.volume = 1;
      claimAudiblePlayback(id);
      await video.play();
      return { started: true, muted: false, blocked: false };
    } catch {
      releaseAudiblePlayback(id);
      // Fall through cleanly to muted autoplay per browser autoplay policy
    }
  }

  try {
    video.defaultMuted = true;
    video.muted = true;
    await video.play();
    return { started: true, muted: true, blocked: false };
  } catch {
    return { started: false, muted: video.muted, blocked: true };
  }
}
