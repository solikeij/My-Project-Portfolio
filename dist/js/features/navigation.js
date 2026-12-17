'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  function setupRollingLabels(links) {
    const { createEl } = Keij.core.dom;

    links.forEach(link => {
      const labelNode = link.firstChild;
      if (!labelNode || labelNode.nodeType !== Node.TEXT_NODE) return;

      const roll = createEl('span', 'nav-roll');
      const track = createEl('span', 'nav-roll-track');
      const primary = createEl('span', '', labelNode.textContent);
      const duplicate = primary.cloneNode(true);
      duplicate.setAttribute('aria-hidden', 'true');

      track.append(primary, duplicate);
      roll.append(track);
      labelNode.replaceWith(roll);
    });
  }

  function init() {
    const { dom, motion } = Keij.core;
    const links = dom.qsa('.nav a');
    setupRollingLabels(links);

    const sectionLinks = links.filter(link => {
      const href = link.getAttribute('href');
      return href?.startsWith('#') && href.length > 1 && document.getElementById(href.slice(1));
    });
    const sections = sectionLinks.map(link => document.getElementById(link.getAttribute('href').slice(1)));

    let scrollFrame = 0;

    function updateActiveSection() {
      scrollFrame = 0;
      if (!sections.length) return;

      let currentIndex = 0;
      sections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= innerHeight * 0.35) {
          currentIndex = index;
        }
      });

      const atBottom =
        scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) currentIndex = sectionLinks.length - 1;

      sectionLinks.forEach((link, index) => {
        const isCurrent = index === currentIndex;
        link.classList.toggle('is-active', isCurrent);
        if (isCurrent) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }

    addEventListener(
      'scroll',
      () => {
        if (!scrollFrame) scrollFrame = requestAnimationFrame(updateActiveSection);
        motion.resetPointers();
      },
      { passive: true }
    );

    addEventListener(
      'resize',
      () => {
        motion.resetPointers();
        updateActiveSection();
      },
      { passive: true }
    );

    updateActiveSection();
  }

  Keij.features.navigation = { init };
})();
