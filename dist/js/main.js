'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  const { dom, motion } = Keij.core;
  const {
    opening,
    cursor,
    navigation,
    hero,
    reveals,
    identityCards,
    pixelCamera,
    videoShowcase,
    toolkit,
    projects,
    certificates,
  } = Keij.features;

  // 1. Initialize global motion state first so all features respect user/OS preferences.
  motion.init();

  // 2. Sync dynamic copyright years.
  const currentYear = String(new Date().getFullYear());
  dom.qsa('[data-year]').forEach(el => {
    el.textContent = currentYear;
  });

  // 3. Initialize interactive portfolio modules.
  navigation.init();
  const heroController = hero.init();
  identityCards.init();
  pixelCamera.init();
  videoShowcase.init();
  toolkit.init();
  projects.init();
  certificates.init();
  cursor.init();

  // 4. Play opening title sequence, then reveal homepage hero & scroll reveals.
  const startHomepage = () => {
    heroController?.playIntro();
    reveals.start();
  };

  if (opening) {
    opening.play({
      enabled: motion.isEnabled(),
      onComplete: startHomepage,
    });
  } else {
    startHomepage();
  }
})();
