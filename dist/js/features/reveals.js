'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  function start() {
    if (!('IntersectionObserver' in window)) return;

    const { dom, motion } = Keij.core;
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);

          const words = dom.qsa('.heading-word', entry.target);
          if (words.length) {
            words.forEach((word, index) => {
              motion.animate(
                word,
                [
                  { opacity: 0, transform: 'translateY(90%) rotateX(-65deg)' },
                  { opacity: 1, transform: 'translateY(0) rotateX(0)' },
                ],
                { delay: index * 85 }
              );
            });
          } else if (entry.target.matches('.about-socials, .about-badges')) {
            [...entry.target.children].forEach((item, index) => {
              motion.animate(
                item,
                [
                  { opacity: 0, transform: 'translateY(15px) scale(.92)' },
                  { opacity: 1, transform: 'translateY(0) scale(1)' },
                ],
                { duration: 550, delay: index * 65 }
              );
            });
          } else if (entry.target.matches('.identity-card')) {
            // Animate the front face without flattening the card's 3D root.
            motion.animate(
              dom.qs('.card-front', entry.target),
              [
                { transform: 'translateY(36px) rotateZ(-2deg) scale(.97)' },
                { transform: 'translateY(0) rotateZ(0) scale(1)' },
              ],
              { delay: entry.target.matches('.type-card') ? 120 : 0 }
            );
          } else {
            motion.animate(entry.target, [
              { opacity: 0, transform: 'translateY(23px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ]);
          }
        });
      },
      { threshold: 0.18 }
    );

    dom.qsa('.reveal').forEach(element => observer.observe(element));
  }

  Keij.features.reveals = { start };
})();
