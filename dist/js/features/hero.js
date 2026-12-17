'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  function createTextDecoder(element, motion) {
    if (!element) return null;

    const { createEl } = Keij.core.dom;
    const original = element.textContent;
    const visual = createEl('span', 'decode-visual', original);
    visual.setAttribute('aria-hidden', 'true');

    const accessible = createEl('span', 'sr-only', original);
    element.replaceChildren(visual, accessible);

    let frame = 0;
    let lastTick = -Infinity;
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      visual.textContent = original;
    };

    const play = (delay = 0) => {
      if (!motion.canAnimate() || frame) return;
      const startTime = performance.now() + delay;

      const tick = now => {
        if (!motion.canAnimate()) {
          stop();
          return;
        }
        if (now < startTime) {
          frame = requestAnimationFrame(tick);
          return;
        }

        const progress = Math.min(1, (now - startTime) / 660);
        if (now - lastTick > 34) {
          visual.textContent = [...original]
            .map((char, index) =>
              char === ' ' || index < progress * original.length
                ? char
                : charset[Math.floor(Math.random() * charset.length)]
            )
            .join('');
          lastTick = now;
        }

        if (progress < 1) frame = requestAnimationFrame(tick);
        else stop();
      };

      frame = requestAnimationFrame(tick);
    };

    element.addEventListener('pointerenter', () => play());
    motion.registerSettle(stop);

    return { play, stop };
  }

  function init() {
    const { dom, motion } = Keij.core;
    const hero = dom.qs('.hero');
    const nameDecoder = createTextDecoder(dom.qs('[data-decode]'), motion);

    if (hero) {
      const resetHeroPointer = dom.bindPointerMotion(hero, {
        canAnimate: motion.canAnimate,
        finePointer: motion.finePointer,
        onMove: (x, y) => {
          hero.style.setProperty('--photo-x', `${x * 12}px`);
          hero.style.setProperty('--photo-y', `${y * 8}px`);
        },
        onClear: () => {
          hero.style.removeProperty('--photo-x');
          hero.style.removeProperty('--photo-y');
        },
      });
      motion.registerPointerReset(resetHeroPointer);
    }

    function playIntro() {
      if (!hero || !motion.canAnimate() || scrollY > 100) return;

      motion.animate(
        dom.qs('.hero-eyebrow'),
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 650, delay: 60 }
      );

      dom.qsa('.letter-slot').forEach((letter, index) => {
        motion.animate(
          letter,
          [
            { opacity: 0, transform: 'translateY(65%) rotate(9deg) scaleY(.65)' },
            { opacity: 1, transform: 'translateY(-5%) rotate(-2deg) scaleY(1.06)', offset: 0.72 },
            { opacity: 1, transform: 'translateY(0) rotate(0) scaleY(1)' },
          ],
          { duration: 1100, delay: 130 + index * 85 }
        );
      });

      motion.animate(
        dom.qs('.hero-period'),
        [
          { opacity: 0, transform: 'translateY(-45px) scale(.35)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { delay: 620, duration: 850 }
      );

      motion.animate(dom.qs('.nameplate'), [{ opacity: 0 }, { opacity: 1 }], { delay: 540 });
      nameDecoder?.play(660);

      dom.qsa('.line-rise').forEach((line, index) => {
        motion.animate(
          line,
          [{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }],
          { delay: 760 + index * 130 }
        );
      });

      motion.animate(
        dom.qs('.hero-content .button'),
        [
          { opacity: 0, transform: 'translateY(16px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { delay: 1030, duration: 650 }
      );

      motion.animate(
        dom.qs('.hero-sticker'),
        [
          { opacity: 0, transform: 'translate(35px, -25px) rotate(24deg) scale(1.14)' },
          { opacity: 1, transform: 'translate(0, 0) rotate(8deg) scale(1)' },
        ],
        { delay: 630, duration: 1100 }
      );
    }

    return { playIntro };
  }

  Keij.features.hero = { init };
})();
