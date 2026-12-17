'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.core = Keij.core || {};

  function safeWebUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value);
      const isHttp = url.protocol === 'https:' || url.protocol === 'http:';
      return isHttp && !url.username && !url.password ? url.href : null;
    } catch {
      return null;
    }
  }

  function safeMediaUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value, document.baseURI);
      const allowed =
        url.protocol === 'http:' ||
        url.protocol === 'https:' ||
        url.protocol === 'file:';
      return allowed && !url.username && !url.password ? url.href : '';
    } catch {
      return '';
    }
  }

  Keij.core.url = {
    safeWebUrl,
    safeMediaUrl,
  };
})();
