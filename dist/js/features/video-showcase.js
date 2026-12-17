'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  function init() {
    const { dom, url } = Keij.core;
    const player = dom.qs('#portfolio-video');
    if (!player) return;

    const screen = dom.qs('#video-screen');
    const empty = dom.qs('#video-empty');
    const message = dom.qs('#video-message');
    const titleEl = dom.qs('#video-title');
    const categoryEl = dom.qs('#video-category');
    const descriptionEl = dom.qs('#video-description');
    const statusEl = dom.qs('#video-status');

    const videos = Array.isArray(Keij.data.content?.videos) ? Keij.data.content.videos : [];

    function showVideo(entry) {
      player.pause();
      player.removeAttribute('src');
      player.removeAttribute('poster');
      player.load();

      message.hidden = true;
      message.textContent = '';
      screen.removeAttribute('aria-busy');

      titleEl.textContent = entry.title || 'Untitled video';
      categoryEl.textContent = entry.category || 'VIDEO EDITING';
      descriptionEl.textContent = entry.description || '';

      const src = url.safeMediaUrl(entry.src);
      player.hidden = !src;
      empty.hidden = Boolean(src);
      statusEl.textContent = src ? 'PRESS PLAY' : 'COMING SOON';

      if (src) {
        const poster = url.safeMediaUrl(entry.poster);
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
    player.addEventListener('play', () => {
      statusEl.textContent = 'NOW PLAYING';
    });
    player.addEventListener('pause', () => {
      if (player.hasAttribute('src') && !player.error) {
        statusEl.textContent = player.ended ? 'PLAY AGAIN' : 'PRESS PLAY';
      }
    });
    player.addEventListener('error', () => {
      if (!player.hasAttribute('src')) return;
      screen.removeAttribute('aria-busy');
      statusEl.textContent = 'UNAVAILABLE';
      message.textContent = 'This video couldn’t be loaded. Please try again later.';
      message.hidden = false;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) player.pause();
    });

    if (videos.length) showVideo(videos[0]);
  }

  Keij.features.videoShowcase = { init };
})();
