'use strict';

(() => {
  const content = window.keijContent || { videos: [], certificates: [] };
  const active = new Set();
  const motionAllowed = () => document.documentElement.classList.contains('motion-enabled') && !document.documentElement.classList.contains('motion-paused') && !document.hidden;
  const stopAnimations = () => { active.forEach(animation => animation.cancel()); active.clear(); };
  document.addEventListener('keij:motionchange', event => { if (!event.detail.enabled) stopAnimations(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAnimations(); });

  function enter(element, index = 0) {
    if (!motionAllowed() || !element?.animate || element.contains(document.activeElement)) return;
    const animation = element.animate([
      { opacity: 0, transform: 'translateY(13px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 450, delay: Math.min(index, 8) * 35, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
    active.add(animation);
    animation.finished.then(() => { active.delete(animation); animation.cancel(); }, () => active.delete(animation));
  }

  const tools = [
    ['Java', 'java', 'development', 'Language', 'Ja'],
    ['HTML', 'html', 'development', 'Markup', '</>'],
    ['CSS', 'css', 'development', 'Styling', '#'],
    ['JavaScript', 'javascript', 'development', 'Language', 'JS'],
    ['React', 'react', 'development', 'UI library', 'Re'],
    ['PHP', 'php', 'development', 'Language', 'php'],
    ['Laravel', 'laravel', 'development', 'PHP framework', 'Lv'],
    ['Bootstrap', 'bootstrap', 'development', 'CSS framework', 'B'],
    ['Tailwind', 'tailwind', 'development', 'CSS framework', 'Tw'],
    ['Vite', 'vite', 'development', 'Build tool', 'Vi'],
    ['MySQL', 'mysql', 'development', 'Database', 'SQL'],
    ['C++', 'cpp', 'development', 'Language', 'C++'],
    ['Kotlin', 'kotlin', 'development', 'Language', 'Kt'],
    ['Flutter', 'flutter', 'development', 'UI toolkit', 'Fl'],
    ['C#', 'csharp', 'development', 'Language', 'C#'],
    ['Git', 'git', 'development', 'Version control', 'Git'],
    ['GitHub', 'github', 'development', 'Code hosting', 'GH'],
    ['Replit', 'replit', 'development', 'Cloud IDE', 'Re'],
    ['Docker', 'docker', 'development', 'Containers', 'Do'],
    ['Roblox Studio', 'robloxstudio', 'development', 'Game creation', 'RS'],
    ['AWS', 'aws', 'development', 'Cloud services', 'AWS'],
    ['Figma', 'figma', 'creative', 'Interface design', 'Fi'],
    ['CapCut', 'capcut', 'creative', 'Video editing', 'Cc'],
    ['Canva', 'canva', 'creative', 'Visual design', 'Ca'],
    ['Aseprite', 'aseprite', 'creative', 'Pixel art', 'As'],
    ['Notion', 'notion', 'creative', 'Workspace & notes', 'No'],
    ['Claude', 'claude', 'ai', 'AI assistant', 'Cl'],
    ['ChatGPT', 'chatgpt', 'ai', 'AI assistant', 'AI'],
    ['OpenAI', 'openai', 'ai', 'AI platform', 'OA'],
    ['Gemini', 'gemini', 'ai', 'AI assistant', 'Ge'],
    ['Codex', 'chatgpt', 'ai', 'AI coding', 'Cx'],
    ['Claude Code', 'claude', 'ai', 'AI coding', 'CC'],
    ['Antigravity', 'antigravity', 'ai', 'AI coding', 'Ag'],
  ];
  const monochromeIcons = new Set(['capcut', 'aseprite', 'claude', 'chatgpt', 'openai', 'notion', 'robloxstudio', 'github']);
  const gallery = document.querySelector('#tech-grid');
  const filters = [...document.querySelectorAll('[data-tool-filter]')];
  if (gallery) {
    document.querySelectorAll('[data-tool-total]').forEach(total => { total.textContent = tools.length; });
    const toolCount = document.querySelector('#tool-count');
    if (toolCount) toolCount.textContent = `${tools.length} tools`;
    tools.forEach(([name, file, group, type, fallback]) => {
      const tile = document.createElement('li');
      tile.className = 'tech-tile';
      tile.dataset.group = group;
      const icon = document.createElement('span');
      icon.className = 'tech-icon';
      icon.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.textContent = fallback;
      const image = document.createElement('img');
      image.alt = '';
      image.width = 36;
      image.height = 36;
      image.loading = 'lazy';
      if (monochromeIcons.has(file)) image.className = 'monochrome';
      image.addEventListener('load', () => icon.classList.add('has-icon'));
      image.addEventListener('error', () => { image.remove(); icon.classList.remove('has-icon'); });
      image.src = `assets/icons/${file}.svg`;
      icon.append(text, image);
      const label = document.createElement('span');
      label.className = 'tech-name';
      label.textContent = name;
      const meta = document.createElement('span');
      meta.className = 'tech-type';
      meta.textContent = type;
      tile.append(icon, label, meta);
      gallery.append(tile);
    });
    filters.forEach(button => button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      stopAnimations();
      filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
      let count = 0;
      [...gallery.children].forEach(tile => {
        tile.hidden = button.dataset.toolFilter !== 'all' && tile.dataset.group !== button.dataset.toolFilter;
        if (!tile.hidden) enter(tile, count++);
      });
      if (toolCount) toolCount.textContent = `${count} ${count === 1 ? 'tool' : 'tools'}`;
    }));
  }

  function mediaUrl(value) {
    if (!value || typeof value !== 'string') return '';
    try {
      const url = new URL(value, document.baseURI);
      return ['http:', 'https:', 'file:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  }

  const player = document.querySelector('#portfolio-video');
  if (player) {
    const screen = document.querySelector('#video-screen');
    const empty = document.querySelector('#video-empty');
    const message = document.querySelector('#video-message');
    const videos = Array.isArray(content.videos) ? content.videos : [];

    function showVideo(entry) {
      player.pause();
      player.removeAttribute('src');
      player.removeAttribute('poster');
      player.load();
      message.hidden = true;
      message.textContent = '';
      screen.removeAttribute('aria-busy');
      document.querySelector('#video-title').textContent = entry.title || 'Untitled video';
      document.querySelector('#video-category').textContent = entry.category || 'VIDEO EDITING';
      document.querySelector('#video-description').textContent = entry.description || '';
      const src = mediaUrl(entry.src);
      player.hidden = !src;
      empty.hidden = !!src;
      document.querySelector('#video-status').textContent = src ? 'PRESS PLAY' : 'COMING SOON';
      if (src) {
        const poster = mediaUrl(entry.poster);
        if (poster) player.poster = poster;
        player.setAttribute('aria-label', entry.title || 'Portfolio video');
        screen.setAttribute('aria-busy', 'true');
        player.src = src;
        player.load();
      } else if (entry.src) {
        message.textContent = 'This video link is not supported.';
        message.hidden = false;
      }
    }
    player.addEventListener('loadedmetadata', () => screen.removeAttribute('aria-busy'));
    player.addEventListener('play', () => { document.querySelector('#video-status').textContent = 'NOW PLAYING'; });
    player.addEventListener('pause', () => {
      if (player.hasAttribute('src') && !player.error) document.querySelector('#video-status').textContent = player.ended ? 'PLAY AGAIN' : 'PRESS PLAY';
    });
    player.addEventListener('error', () => {
      if (!player.hasAttribute('src')) return;
      screen.removeAttribute('aria-busy');
      document.querySelector('#video-status').textContent = 'UNAVAILABLE';
      message.textContent = 'This video couldn’t be loaded. Please try again later.';
      message.hidden = false;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) player.pause(); });
    if (videos.length) showVideo(videos[0]);
  }

  // Certifications gallery and accessible lightbox modal.
  const certGrid = document.querySelector('#certificate-grid');
  const certDialog = document.querySelector('.certificate-dialog');
  if (certGrid && certDialog) {
    const certificates = Array.isArray(content.certificates) ? content.certificates.filter(cert => cert && typeof cert === 'object') : [];
    const certEmpty = document.querySelector('.certificates-empty');
    const certCount = document.querySelector('#certificate-count');
    document.querySelectorAll('[data-certificate-total]').forEach(el => { el.textContent = certificates.length; });
    if (certCount) certCount.textContent = `${certificates.length} ${certificates.length === 1 ? 'certificate' : 'certificates'}`;
    if (certEmpty) certEmpty.hidden = certificates.length > 0;

    let previousFocus = null;
    const text = (value, fallback = '') => typeof value === 'string' && value.trim() ? value.trim() : fallback;
    const create = (tag, className, value) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (value !== undefined) element.textContent = value;
      return element;
    };

    function openCertificate(cert, index, trigger) {
      previousFocus = trigger;
      const title = text(cert.title, `Certificate ${index + 1}`);
      const issuer = text(cert.issuer, 'Issuing organization');
      const credentialType = text(cert.credentialType, 'Certificate');
      const date = text(cert.date);
      const description = text(cert.description);
      const imageSrc = mediaUrl(cert.image);

      certDialog.querySelector('[data-cert-serial]').textContent = `CREDENTIAL / ${String(index + 1).padStart(2, '0')}`;
      const typeEl = certDialog.querySelector('[data-cert-type]');
      typeEl.textContent = credentialType;
      const dateEl = certDialog.querySelector('[data-cert-date]');
      dateEl.textContent = date;
      dateEl.hidden = !date;
      certDialog.querySelector('#certificate-dialog-title').textContent = title;
      certDialog.querySelector('[data-cert-issuer]').textContent = issuer;
      const descEl = certDialog.querySelector('[data-cert-description]');
      descEl.textContent = description;
      descEl.hidden = !description;

      const stage = certDialog.querySelector('[data-cert-stage]');
      const imageEl = certDialog.querySelector('[data-cert-image]');
      imageEl.removeAttribute('src');
      stage.hidden = !imageSrc;
      if (imageSrc) {
        imageEl.src = imageSrc;
        imageEl.alt = `${title} — ${credentialType} issued by ${issuer}${date ? ` (${date})` : ''}`;
      }

      certDialog.showModal();
      document.body.classList.add('certificate-dialog-open');
      certDialog.scrollTop = 0;
      enter(certDialog.querySelector('.certificate-dialog-body'), 0);
    }

    const cards = certificates.map((cert, index) => {
      const title = text(cert.title, `Certificate ${index + 1}`);
      const issuer = text(cert.issuer);
      const credentialType = text(cert.credentialType, 'Certificate');
      const date = text(cert.date);
      const imageSrc = mediaUrl(cert.image);

      const card = create('article', 'certificate-card');
      const visual = create('div', 'certificate-visual');
      visual.setAttribute('aria-hidden', 'true');
      visual.append(create('span', 'certificate-serial', `CERT / ${String(index + 1).padStart(2, '0')}`));
      visual.append(create('span', 'certificate-zoom', 'INSPECT ↗'));
      if (imageSrc) {
        const img = create('img', 'certificate-image');
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', () => img.remove(), { once: true });
        img.src = imageSrc;
        visual.append(img);
      }

      const body = create('div', 'certificate-body');
      const topline = create('div', 'certificate-topline');
      topline.append(create('span', 'certificate-type', credentialType));
      if (date) topline.append(create('span', 'certificate-date', date));

      const heading = create('h3', '', title);
      const issuerEl = create('p', 'certificate-issuer', issuer);

      const button = create('button', 'certificate-open');
      button.type = 'button';
      button.setAttribute('aria-label', `View full certificate: ${title}`);
      button.setAttribute('aria-haspopup', 'dialog');
      button.append(create('span', '', 'VIEW CERTIFICATE'));
      const arrow = create('span', '', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      button.append(arrow);

      button.addEventListener('click', () => openCertificate(cert, index, button));
      visual.addEventListener('click', () => openCertificate(cert, index, button));

      body.append(topline, heading, issuerEl, button);
      card.append(visual, body);
      return card;
    });
    certGrid.replaceChildren(...cards);

    certDialog.addEventListener('close', () => {
      document.body.classList.remove('certificate-dialog-open');
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      previousFocus = null;
    });

    let pointerStartedOutside = false;
    const isOutsideDialog = event => {
      const rect = certDialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    certDialog.addEventListener('pointerdown', event => { pointerStartedOutside = event.target === certDialog && isOutsideDialog(event); });
    certDialog.addEventListener('click', event => {
      if (pointerStartedOutside && event.target === certDialog && isOutsideDialog(event)) certDialog.close();
      pointerStartedOutside = false;
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        cards.forEach((card, idx) => enter(card, idx));
      }, { threshold: .12 });
      observer.observe(certGrid);
    }
  }
})();
