/**
 * Haptics: the one place the semantic taxonomy maps to the web.
 * (docs/platforms/design-system.md: `selection` accompanies every page or
 * segment change; `error` accompanies a surfaced error banner.)
 *
 * The web's only haptic is navigator.vibrate, which Android browsers honor
 * and iOS Safari ignores. Touch screens only, and only after a tap.
 */
const Haptics = (() => {
  'use strict';
  const PATTERNS = { selection: 8, light: 10, medium: 15, heavy: 25, success: [10, 40, 10], warning: [20, 60, 20], error: [30, 50, 30] };
  const touch = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  function play(kind) {
    if (!touch || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(PATTERNS[kind] || 0); } catch (e) { /* blocked: no haptic */ }
  }
  return Object.freeze({ play, selection: () => play('selection'), PATTERNS });
})();

if (typeof module !== 'undefined') module.exports = Haptics;
