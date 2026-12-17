'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  function init() {
    const { dom, motion } = Keij.core;
    const cards = dom.qsa('.identity-card');

    cards.forEach((card, index) => {
      const front = dom.qs('.card-front', card);
      const back = dom.qs('.card-back', card);
      const titleEl = front ? dom.qs('strong', front) : null;
      const title = titleEl ? titleEl.textContent : `Card ${index + 1}`;

      if (!front || !back) return;

      back.id = `card-details-${index + 1}`;
      card.setAttribute('aria-controls', back.id);

      card.addEventListener('click', () => {
        const flipped = card.classList.toggle('is-flipped');
        card.setAttribute('aria-expanded', String(flipped));
        card.setAttribute('aria-label', flipped ? `Flip ${title} card back` : `Flip ${title} card`);
        front.setAttribute('aria-hidden', String(flipped));
        back.setAttribute('aria-hidden', String(!flipped));

        if (flipped) card.setAttribute('aria-describedby', back.id);
        else card.removeAttribute('aria-describedby');
      });

      card.addEventListener('keydown', event => {
        if (event.key === 'Escape' && card.classList.contains('is-flipped')) {
          card.click();
        }
      });

      const resetTilt = dom.bindPointerMotion(card, {
        canAnimate: motion.canAnimate,
        finePointer: motion.finePointer,
        onMove: (x, y) => {
          card.style.setProperty('--card-x', `${-y * 5}deg`);
          card.style.setProperty('--card-y', `${x * 5}deg`);
        },
        onClear: () => {
          card.style.removeProperty('--card-x');
          card.style.removeProperty('--card-y');
        },
      });

      motion.registerPointerReset(resetTilt);
    });
  }

  Keij.features.identityCards = { init };
})();
