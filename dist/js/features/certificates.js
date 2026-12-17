'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  const PAGE_SIZE = 4;

  function buildCertificateCard(cert, index, { dom, url, onOpen }) {
    const title = dom.cleanText(cert.title, `Certificate ${index + 1}`);
    const issuer = dom.cleanText(cert.issuer);
    const credentialType = dom.cleanText(cert.credentialType, 'Certificate');
    const date = dom.cleanText(cert.date);
    const imageSrc = url.safeMediaUrl(cert.image);

    const card = dom.createEl('article', 'certificate-card');
    const visual = dom.createEl('div', 'certificate-visual');
    visual.setAttribute('aria-hidden', 'true');
    visual.append(
      dom.createEl('span', 'certificate-serial', `CERT / ${String(index + 1).padStart(2, '0')}`),
      dom.createEl('span', 'certificate-zoom', 'INSPECT ↗')
    );

    if (imageSrc) {
      const img = dom.createEl('img', 'certificate-image');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => img.remove(), { once: true });
      img.src = imageSrc;
      visual.append(img);
    }

    const body = dom.createEl('div', 'certificate-body');
    const topline = dom.createEl('div', 'certificate-topline');
    topline.append(dom.createEl('span', 'certificate-type', credentialType));
    if (date) topline.append(dom.createEl('span', 'certificate-date', date));

    const heading = dom.createEl('h3', '', title);
    const issuerEl = dom.createEl('p', 'certificate-issuer', issuer);

    const openBtn = dom.createEl('button', 'certificate-open');
    openBtn.type = 'button';
    openBtn.setAttribute('aria-label', `View full certificate: ${title}`);
    openBtn.setAttribute('aria-haspopup', 'dialog');
    openBtn.append(dom.createEl('span', '', 'VIEW CERTIFICATE'));

    const arrow = dom.createEl('span', '', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    openBtn.append(arrow);

    openBtn.addEventListener('click', () => onOpen(cert, index, openBtn));
    visual.addEventListener('click', () => onOpen(cert, index, openBtn));

    body.append(topline, heading, issuerEl, openBtn);
    card.append(visual, body);
    return card;
  }

  function init() {
    const { dom, url, motion, dialog: dialogCore, pager } = Keij.core;
    const certGrid = dom.qs('#certificate-grid');
    const certDialog = dom.qs('.certificate-dialog');
    if (!certGrid || !certDialog) return;

    const certPager = dom.qs('#certificate-pager');
    const certSection = dom.qs('#certificates');
    const certEmpty = dom.qs('.certificates-empty');
    const certCount = dom.qs('#certificate-count');

    const certificates = Array.isArray(Keij.data.content?.certificates)
      ? Keij.data.content.certificates.filter(cert => cert && typeof cert === 'object')
      : [];

    let currentPage = 1;
    let showAll = false;

    dom.qsa('[data-certificate-total]').forEach(el => {
      el.textContent = String(certificates.length);
    });
    if (certCount) {
      certCount.textContent = `${certificates.length} ${certificates.length === 1 ? 'certificate' : 'certificates'}`;
    }
    if (certEmpty) certEmpty.hidden = certificates.length > 0;

    const modal = dialogCore.createDialogController(certDialog, {
      bodyOpenClass: 'certificate-dialog-open',
    });

    function openCertificate(cert, index, trigger) {
      const title = dom.cleanText(cert.title, `Certificate ${index + 1}`);
      const issuer = dom.cleanText(cert.issuer, 'Issuing organization');
      const credentialType = dom.cleanText(cert.credentialType, 'Certificate');
      const date = dom.cleanText(cert.date);
      const description = dom.cleanText(cert.description);
      const imageSrc = url.safeMediaUrl(cert.image);

      dom.qs('[data-cert-serial]', certDialog).textContent = `CREDENTIAL / ${String(index + 1).padStart(2, '0')}`;
      dom.qs('[data-cert-type]', certDialog).textContent = credentialType;

      const dateEl = dom.qs('[data-cert-date]', certDialog);
      dateEl.textContent = date;
      dateEl.hidden = !date;

      dom.qs('#certificate-dialog-title', certDialog).textContent = title;
      dom.qs('[data-cert-issuer]', certDialog).textContent = issuer;

      const descEl = dom.qs('[data-cert-description]', certDialog);
      descEl.textContent = description;
      descEl.hidden = !description;

      const stage = dom.qs('[data-cert-stage]', certDialog);
      const imageEl = dom.qs('[data-cert-image]', certDialog);
      imageEl.removeAttribute('src');
      stage.hidden = !imageSrc;
      if (imageSrc) {
        imageEl.src = imageSrc;
        imageEl.alt = `${title} — ${credentialType} issued by ${issuer}${date ? ` (${date})` : ''}`;
      }

      modal.open(trigger);
      motion.animate(
        dom.qs('.certificate-dialog-body', certDialog),
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 360, replace: true, allowFocused: true }
      );
    }

    const cards = certificates.map((cert, index) =>
      buildCertificateCard(cert, index, { dom, url, onOpen: openCertificate })
    );
    certGrid.replaceChildren(...cards);

    function animateCard(card, index) {
      motion.animate(
        card,
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 400, delay: Math.min(index, 8) * 28, replace: true }
      );
    }

    function render(animateItems = false) {
      const start = showAll ? 0 : (currentPage - 1) * PAGE_SIZE;
      const end = showAll ? cards.length : start + PAGE_SIZE;
      let shownIndex = 0;

      cards.forEach((card, index) => {
        motion.stop(card);
        const show = index >= start && index < end;
        card.hidden = !show;
        if (show && animateItems) animateCard(card, shownIndex++);
      });

      pager.renderPager(certPager, {
        total: cards.length,
        page: currentPage,
        pageSize: PAGE_SIZE,
        showAll,
        label: 'CERTIFICATES',
        onPage: nextPage => {
          currentPage = nextPage;
          render(true);
          dom.keepSectionInView(certSection, motion.canAnimate());
        },
        onToggleAll: () => {
          showAll = !showAll;
          currentPage = 1;
          render(true);
          if (!showAll) dom.keepSectionInView(certSection, motion.canAnimate());
        },
      });
    }

    render(false);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        entries => {
          if (!entries.some(entry => entry.isIntersecting)) return;
          observer.disconnect();
          cards.filter(card => !card.hidden).forEach(animateCard);
        },
        { threshold: 0.12 }
      );
      observer.observe(certGrid);
    }
  }

  Keij.features.certificates = { init };
})();
