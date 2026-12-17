'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.core = Keij.core || {};

  function qs(selector, root = document) {
    return root.querySelector(selector);
  }

  function qsa(selector, root = document) {
    return [...root.querySelectorAll(selector)];
  }

  function cleanText(value, fallback = '') {
    return typeof value === 'string' && value.trim() ? value.trim() : fallback;
  }

  function slugify(value) {
    return cleanText(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function createEl(tag, className = '', textContent) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (textContent !== undefined) element.textContent = textContent;
    return element;
  }

  function applyImageOrientation(container, img) {
    if (!container || !img?.naturalWidth || !img?.naturalHeight) return;
    const isPortrait = img.naturalHeight > img.naturalWidth * 1.05;
    container.classList.toggle('is-portrait', isPortrait);
    container.classList.toggle('is-landscape', !isPortrait);
  }

  function keepSectionInView(section, smooth = true) {
    if (!section) return;
    if (section.getBoundingClientRect().top < 0) {
      section.scrollIntoView({
        behavior: smooth ? 'smooth' : 'auto',
        block: 'start',
      });
    }
  }

  /**
   * Coalesces mouse pointer coordinates into a single animation frame per tick
   * and returns a reset callback to clear CSS variables on scroll/resize/blur.
   */
  function bindPointerMotion(element, { canAnimate, finePointer, onMove, onClear }) {
    if (!element) return () => {};

    let bounds = null;
    let point = null;
    let frame = 0;

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      bounds = null;
      point = null;
      onClear();
    };

    element.addEventListener('pointerenter', event => {
      if (canAnimate() && finePointer.matches && event.pointerType === 'mouse') {
        bounds = element.getBoundingClientRect();
      }
    });

    element.addEventListener('pointermove', event => {
      if (!canAnimate() || !finePointer.matches || event.pointerType !== 'mouse') return;
      if (!bounds) bounds = element.getBoundingClientRect();
      point = { x: event.clientX, y: event.clientY };
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!point || !bounds || !canAnimate()) return;
        const normX = (point.x - bounds.left) / bounds.width - 0.5;
        const normY = (point.y - bounds.top) / bounds.height - 0.5;
        onMove(normX, normY);
      });
    });

    element.addEventListener('pointerleave', reset);
    element.addEventListener('pointercancel', reset);

    return reset;
  }

  Keij.core.dom = {
    qs,
    qsa,
    cleanText,
    slugify,
    createEl,
    applyImageOrientation,
    keepSectionInView,
    bindPointerMotion,
  };
})();
