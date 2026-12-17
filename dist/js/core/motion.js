'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.core = Keij.core || {};

  const STORAGE_KEY = 'keij-motion';

  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  const activeByElement = new Map();
  const unnamedAnimations = new Set();
  const settleCallbacks = new Set();
  const pointerResets = new Set();

  let preference = null;
  let enabled = false;
  let initialized = false;

  const canAnimate = () => enabled && !document.hidden;
  const isEnabled = () => enabled;

  function stop(element) {
    const animation = activeByElement.get(element);
    if (!animation) return;
    activeByElement.delete(element);
    animation.cancel();
  }

  function stopAll() {
    activeByElement.forEach(animation => animation.cancel());
    activeByElement.clear();
    unnamedAnimations.forEach(animation => animation.cancel());
    unnamedAnimations.clear();
    settleCallbacks.forEach(fn => fn());
    pointerResets.forEach(reset => reset());
  }

  function animate(element, keyframes, options = {}) {
    if (!element?.animate) return null;
    if (options.replace) stop(element);
    if (!canAnimate()) return null;
    if (!options.allowFocused && element.contains(document.activeElement)) return null;

    const { replace, allowFocused, ...waapiOptions } = options;
    const animation = element.animate(keyframes, {
      duration: 850,
      easing: 'cubic-bezier(.16, 1, .3, 1)',
      fill: 'both',
      ...waapiOptions,
    });

    if (replace) activeByElement.set(element, animation);
    else unnamedAnimations.add(animation);

    const release = () => {
      if (replace) {
        if (activeByElement.get(element) === animation) activeByElement.delete(element);
      } else {
        unnamedAnimations.delete(animation);
      }
      element.removeEventListener('focusin', release);
      animation.cancel();
    };

    if (!allowFocused) {
      element.addEventListener('focusin', release, { once: true });
    }
    animation.finished.then(release, () => {
      if (replace) {
        if (activeByElement.get(element) === animation) activeByElement.delete(element);
      } else {
        unnamedAnimations.delete(animation);
      }
      element.removeEventListener('focusin', release);
    });

    return animation;
  }

  function registerSettle(callback) {
    settleCallbacks.add(callback);
    return () => settleCallbacks.delete(callback);
  }

  function registerPointerReset(callback) {
    pointerResets.add(callback);
    return () => pointerResets.delete(callback);
  }

  function resetPointers() {
    pointerResets.forEach(reset => reset());
  }

  function onChange(listener) {
    const handler = event => listener(event.detail.enabled);
    document.addEventListener('keij:motionchange', handler);
    return () => document.removeEventListener('keij:motionchange', handler);
  }

  function init() {
    if (initialized) return;
    initialized = true;

    const storage = Keij.core.storage;
    const saved = storage.getString(STORAGE_KEY);
    if (saved === 'playing' || saved === 'paused') {
      preference = saved;
    }

    const motionButton = document.querySelector('.motion-control');
    const motionLabel = document.querySelector('.motion-label');

    function syncMotion() {
      enabled = preference === null ? !reducedMotion.matches : preference === 'playing';
      root.classList.toggle('motion-enabled', enabled);
      root.classList.toggle('motion-paused', !enabled);

      if (motionButton) {
        motionButton.setAttribute('aria-pressed', String(enabled));
        motionButton.title = enabled ? 'Pause animations' : 'Enable animations';
      }
      if (motionLabel) {
        motionLabel.textContent = enabled ? 'MOTION ON' : 'MOTION OFF';
      }

      document.dispatchEvent(new CustomEvent('keij:motionchange', { detail: { enabled } }));

      if (!enabled) {
        stopAll();
        Keij.features?.opening?.finish();
      }
    }

    motionButton?.addEventListener('click', () => {
      preference = enabled ? 'paused' : 'playing';
      syncMotion();
      storage.setString(STORAGE_KEY, preference);
    });

    reducedMotion.addEventListener('change', syncMotion);
    finePointer.addEventListener('change', resetPointers);

    document.addEventListener('visibilitychange', () => {
      root.classList.toggle('page-hidden', document.hidden);
      if (document.hidden) {
        stopAll();
        Keij.features?.opening?.finish();
      }
    });

    root.classList.toggle('page-hidden', document.hidden);
    syncMotion();
  }

  Keij.core.motion = {
    init,
    isEnabled,
    canAnimate,
    finePointer,
    animate,
    stop,
    stopAll,
    registerSettle,
    registerPointerReset,
    resetPointers,
    onChange,
  };
})();
