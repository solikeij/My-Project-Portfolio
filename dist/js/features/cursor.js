'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  const INTERACTIVE_SELECTOR = [
    'a[href]',
    'button:not(:disabled)',
    '[role="button"]',
    'label[for]',
    '.project-visual',
    '.certificate-visual',
    '.camera-slot-thumb',
    'video',
  ].join(', ');

  const TEXT_INPUT_SELECTOR = 'input:not([type="button"]):not([type="submit"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]), textarea';

  function resolveCursorContext(target) {
    if (!(target instanceof Element)) {
      return { state: 'default', label: '' };
    }

    if (target.closest(TEXT_INPUT_SELECTOR)) {
      return { state: 'text', label: '' };
    }

    const customNode = target.closest('[data-cursor-label]');
    if (customNode) {
      return {
        state: customNode.dataset.cursorState || 'interactive',
        label: customNode.dataset.cursorLabel || '',
      };
    }

    const card = target.closest('.identity-card');
    if (card) {
      const flipped = card.classList.contains('is-flipped');
      return { state: 'card', label: flipped ? 'FLIP BACK' : 'FLIP ↶' };
    }

    if (target.closest('.certificate-visual, .certificate-open')) {
      return { state: 'card', label: 'INSPECT ↗' };
    }

    if (target.closest('.project-visual, .project-open')) {
      return { state: 'card', label: 'VIEW FILE ↗' };
    }

    if (target.closest('.video-screen')) {
      return { state: 'media', label: 'PLAY' };
    }

    const interactive = target.closest(INTERACTIVE_SELECTOR);
    if (interactive) {
      if (interactive.matches('a[target="_blank"]')) {
        return { state: 'interactive', label: 'OPEN ↗' };
      }
      return { state: 'interactive', label: '' };
    }

    return { state: 'default', label: '' };
  }

  function init() {
    const { motion, dom } = Keij.core;
    const root = document.documentElement;
    const finePointer = motion.finePointer;

    if (!finePointer) return;

    const layer = dom.createEl('div', 'keij-cursor');
    layer.setAttribute('aria-hidden', 'true');

    const supportsPopover = typeof layer.showPopover === 'function';
    if (supportsPopover) {
      layer.setAttribute('popover', 'manual');
    }

    const reticle = dom.createEl('div', 'cursor-reticle');
    reticle.innerHTML =
      '<span class="cursor-corner tl"></span>' +
      '<span class="cursor-corner tr"></span>' +
      '<span class="cursor-corner bl"></span>' +
      '<span class="cursor-corner br"></span>' +
      '<span class="cursor-axis-x"></span>' +
      '<span class="cursor-axis-y"></span>';

    const core = dom.createEl('div', 'cursor-core');
    const tag = dom.createEl('span', 'cursor-tag');
    const pulseHost = dom.createEl('div', 'cursor-pulses');

    layer.append(pulseHost, reticle, core, tag);
    document.body.append(layer);

    let active = false;
    let visible = false;
    let frame = 0;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let lastX = -100;
    let lastY = -100;
    let pressed = false;
    let currentState = 'default';
    let currentLabel = '';

    function promoteTopLayer() {
      if (!supportsPopover || !active) return;
      try {
        if (layer.matches(':popover-open')) {
          layer.hidePopover();
        }
        layer.showPopover();
      } catch {
        /* Fallback to normal fixed stacking if popover cannot be promoted. */
      }
    }

    function hidePopoverSafe() {
      if (!supportsPopover) return;
      try {
        if (layer.matches(':popover-open')) layer.hidePopover();
      } catch {
        /* Ignore */
      }
    }

    function applyState(state, label) {
      if (state !== currentState) {
        currentState = state;
        layer.dataset.state = state;
      }
      if (label !== currentLabel) {
        currentLabel = label;
        tag.textContent = label;
        tag.classList.toggle('has-label', Boolean(label));
      }
    }

    function setVisible(nextVisible) {
      if (visible === nextVisible) return;
      visible = nextVisible;
      layer.classList.toggle('is-visible', visible);
    }

    function renderFrame() {
      frame = 0;
      if (!active || !visible) return;

      const dx = targetX - ringX;
      const dy = targetY - ringY;
      ringX += dx * 0.2;
      ringY += dy * 0.2;

      const vx = targetX - lastX;
      const vy = targetY - lastY;
      const speed = Math.min(18, Math.hypot(vx, vy));
      const tilt = Math.max(-14, Math.min(14, vx * 0.55));
      lastX = targetX;
      lastY = targetY;

      core.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      reticle.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) rotate(${tilt.toFixed(1)}deg)`;
      tag.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      reticle.style.setProperty('--cursor-velocity', (speed / 18).toFixed(3));

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15 || speed > 0.2) {
        frame = requestAnimationFrame(renderFrame);
      }
    }

    function scheduleFrame() {
      if (!frame && active && visible) {
        frame = requestAnimationFrame(renderFrame);
      }
    }

    function spawnPulse(x, y) {
      if (!active || !motion.canAnimate()) return;
      const pulse = dom.createEl('span', 'cursor-pulse');
      pulse.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      pulseHost.append(pulse);
      pulse.addEventListener('animationend', () => pulse.remove(), { once: true });
      setTimeout(() => pulse.remove(), 550);
    }

    function syncActivation() {
      const hasOpenDialog = Boolean(document.querySelector('dialog[open]'));
      const canUseOverlay =
        finePointer.matches &&
        motion.isEnabled() &&
        !document.hidden &&
        (supportsPopover || !hasOpenDialog);

      active = canUseOverlay;
      root.classList.toggle('custom-cursor-active', active);
      root.classList.toggle('custom-cursor-static', finePointer.matches && !active);

      if (active) {
        promoteTopLayer();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        setVisible(false);
        hidePopoverSafe();
      }
    }

    document.addEventListener(
      'pointermove',
      event => {
        if (!active || event.pointerType !== 'mouse') return;
        targetX = event.clientX;
        targetY = event.clientY;
        if (!visible) {
          ringX = targetX;
          ringY = targetY;
          lastX = targetX;
          lastY = targetY;
          setVisible(true);
        }
        const ctx = resolveCursorContext(event.target);
        applyState(ctx.state, ctx.label);
        scheduleFrame();
      },
      { passive: true }
    );

    document.addEventListener('pointerdown', event => {
      if (!active || event.pointerType !== 'mouse') return;
      pressed = true;
      layer.classList.add('is-pressed');
      targetX = event.clientX;
      targetY = event.clientY;
      spawnPulse(targetX, targetY);
      scheduleFrame();
    });

    document.addEventListener('pointerup', () => {
      if (!pressed) return;
      pressed = false;
      layer.classList.remove('is-pressed');
    });

    document.addEventListener('pointerleave', () => setVisible(false));
    window.addEventListener('blur', () => {
      pressed = false;
      layer.classList.remove('is-pressed');
      setVisible(false);
    });

    document.addEventListener('keij:dialogchange', event => {
      if (!finePointer.matches) return;
      if (event.detail?.open) {
        if (supportsPopover && active) {
          // Re-promote popover after dialog.showModal() so cursor stays above dialog top layer.
          requestAnimationFrame(promoteTopLayer);
        } else {
          syncActivation();
        }
      } else {
        syncActivation();
      }
    });

    motion.onChange(syncActivation);
    finePointer.addEventListener('change', syncActivation);
    document.addEventListener('visibilitychange', syncActivation);

    syncActivation();
  }

  Keij.features.cursor = { init };
})();
