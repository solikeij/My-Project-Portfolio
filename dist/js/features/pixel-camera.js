'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  const SETTINGS_KEY = 'keij-pixelcam-settings';
  const SHOTS_KEY = 'keij-pixelcam-shots';
  const MAX_SAVED_SHOTS = 6;
  const EXPORT_WIDTH = 960;
  const EXPORT_HEIGHT = 600;

  function clampByte(value) {
    return value < 0 ? 0 : value > 255 ? 255 : value;
  }

  /**
   * Maps an ImageData buffer onto the active pixel-art color palette using
   * 4x4 Bayer ordered dithering for authentic retro pixel-art shading.
   */
  function applyPixelPalette(imageData, palette, bayer) {
    const { data, width, height } = imageData;
    const strength = palette.ditherStrength || 34;

    if (palette.mode === 'quantize') {
      const levels = Math.max(2, (palette.levels || 5) - 1);
      const step = 255 / levels;

      for (let y = 0; y < height; y += 1) {
        const bayerRow = bayer[y & 3];
        for (let x = 0; x < width; x += 1) {
          const offset = (y * width + x) * 4;
          const bias = bayerRow[x & 3] * strength;
          const r = clampByte(data[offset] + bias);
          const g = clampByte(data[offset + 1] + bias);
          const b = clampByte(data[offset + 2] + bias);

          data[offset] = Math.round(r / step) * step;
          data[offset + 1] = Math.round(g / step) * step;
          data[offset + 2] = Math.round(b / step) * step;
          data[offset + 3] = 255;
        }
      }
      return;
    }

    const ramp = palette.colors;
    const maxIndex = ramp.length - 1;

    for (let y = 0; y < height; y += 1) {
      const bayerRow = bayer[y & 3];
      for (let x = 0; x < width; x += 1) {
        const offset = (y * width + x) * 4;
        const luma =
          0.299 * data[offset] +
          0.587 * data[offset + 1] +
          0.114 * data[offset + 2];
        const dithered = clampByte(luma + bayerRow[x & 3] * strength);
        const colorIndex = Math.min(maxIndex, Math.max(0, Math.round((dithered / 255) * maxIndex)));
        const color = ramp[colorIndex];

        data[offset] = color[0];
        data[offset + 1] = color[1];
        data[offset + 2] = color[2];
        data[offset + 3] = 255;
      }
    }
  }

  /**
   * Draws a cover-cropped frame from any video or image source onto the low-res
   * pixel buffer canvas, optionally mirrored horizontally.
   */
  function drawSourceCover(ctx, source, sourceWidth, sourceHeight, targetWidth, targetHeight, mirror) {
    if (!sourceWidth || !sourceHeight) return;

    const targetRatio = targetWidth / targetHeight;
    const sourceRatio = sourceWidth / sourceHeight;

    let sx = 0;
    let sy = 0;
    let sw = sourceWidth;
    let sh = sourceHeight;

    if (sourceRatio > targetRatio) {
      sw = sourceHeight * targetRatio;
      sx = (sourceWidth - sw) * 0.5;
    } else {
      sh = sourceWidth / targetRatio;
      sy = (sourceHeight - sh) * 0.5;
    }

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if (mirror) {
      ctx.translate(targetWidth, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
    ctx.restore();
  }

  /**
   * Generates a subtle retro pixel-art signal pattern when the camera is idle
   * so tone & pixel-size changes preview immediately before enabling webcam access.
   */
  function drawStandbySignal(ctx, width, height, phase) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#181d26');
    gradient.addColorStop(0.5, '#586274');
    gradient.addColorStop(1, '#12161e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const pulse = Math.sin(phase) * 0.14 + 0.86;

    const radial = ctx.createRadialGradient(
      cx + Math.cos(phase * 0.7) * width * 0.14,
      cy + Math.sin(phase * 0.5) * height * 0.12,
      width * 0.04,
      cx,
      cy,
      width * 0.52
    );
    radial.addColorStop(0, `rgba(255, 255, 255, ${(0.88 * pulse).toFixed(2)})`);
    radial.addColorStop(0.45, 'rgba(170, 178, 194, 0.42)');
    radial.addColorStop(1, 'rgba(14, 16, 22, 0.92)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);

    // Subtle geometric horizon grid for crisp pixel-art texture preview.
    ctx.strokeStyle = 'rgba(240, 245, 255, 0.24)';
    ctx.lineWidth = 1;
    const step = Math.max(8, Math.floor(width / 10));
    const drift = Math.floor((phase * 6) % step);
    for (let x = drift; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  function formatShotTime(timestamp) {
    try {
      return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  function exportUpscaledPng(dataUrl, filename) {
    const image = new Image();
    image.onload = () => {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = EXPORT_WIDTH;
      exportCanvas.height = EXPORT_HEIGHT;
      const ctx = exportCanvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(image, 0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);

      const link = document.createElement('a');
      link.download = filename;
      link.href = exportCanvas.toDataURL('image/png');
      document.body.append(link);
      link.click();
      link.remove();
    };
    image.src = dataUrl;
  }

  async function requestCameraStream() {
    const attempts = [
      {
        video: {
          facingMode: { ideal: 'user' },
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      },
      { video: true, audio: false },
    ];

    let lastError = null;
    for (const constraints of attempts) {
      try {
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch (error) {
        lastError = error;
        const shouldRetry =
          error?.name === 'OverconstrainedError' ||
          error?.name === 'ConstraintNotSatisfiedError' ||
          error?.name === 'NotFoundError' ||
          error?.name === 'AbortError';
        if (!shouldRetry) throw error;
      }
    }

    throw lastError || new Error('Camera unavailable');
  }

  function waitForVideoReady(video, timeoutMs = 4000) {
    return new Promise((resolve, reject) => {
      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        resolve();
        return;
      }

      let settled = false;
      let pollId = 0;

      const cleanup = () => {
        clearTimeout(timer);
        cancelAnimationFrame(pollId);
        video.removeEventListener('loadedmetadata', check);
        video.removeEventListener('loadeddata', check);
        video.removeEventListener('playing', check);
        video.removeEventListener('resize', check);
        video.removeEventListener('error', fail);
      };

      const done = () => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve();
      };

      const fail = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Video stream failed to decode'));
      };

      const check = () => {
        if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
          done();
          return true;
        }
        return false;
      };

      const poll = () => {
        if (settled || check()) return;
        pollId = requestAnimationFrame(poll);
      };

      const timer = setTimeout(() => {
        if (video.videoWidth > 0 && video.videoHeight > 0) done();
        else fail();
      }, timeoutMs);

      video.addEventListener('loadedmetadata', check);
      video.addEventListener('loadeddata', check);
      video.addEventListener('playing', check);
      video.addEventListener('resize', check);
      video.addEventListener('error', fail);
      pollId = requestAnimationFrame(poll);
    });
  }

  function describeCameraError(error) {
    const name = error?.name || '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return 'Camera permission was blocked. Allow camera access in your browser address bar, or click LOAD PHOTO.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'No webcam was detected on this device. Click LOAD PHOTO to pixelate an image instead.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return 'Your camera is busy in another app or tab. Close the other camera app and try again.';
    }
    if (name === 'SecurityError') {
      return 'Camera access is blocked by browser security or iframe permissions. Open the site directly over HTTPS or localhost.';
    }
    return `Unable to start the camera${name ? ` (${name})` : ''}. You can also click LOAD PHOTO.`;
  }

  function init() {
    const { dom, storage, motion } = Keij.core;
    const { palettes, pixelResolutions, bayer4x4 } = Keij.data.cameraPalettes;

    const moduleRoot = dom.qs('[data-pixel-camera]');
    if (!moduleRoot) return;

    const canvas = dom.qs('#pixel-cam-canvas', moduleRoot);
    const video = dom.qs('#pixel-cam-video', moduleRoot);
    const standbyOverlay = dom.qs('[data-cam-standby]', moduleRoot);
    const previewOverlay = dom.qs('[data-cam-preview-bar]', moduleRoot);
    const previewMeta = dom.qs('[data-cam-preview-meta]', moduleRoot);
    const flashEl = dom.qs('[data-cam-flash]', moduleRoot);
    const statusBadge = dom.qs('[data-cam-status]', moduleRoot);
    const statusLed = dom.qs('[data-cam-led]', moduleRoot);
    const messageEl = dom.qs('[data-cam-message]', moduleRoot);
    const toneList = dom.qs('[data-cam-tones]', moduleRoot);

    const startBtn = dom.qs('[data-cam-start]', moduleRoot);
    const powerBtn = dom.qs('[data-cam-power]', moduleRoot);
    const captureBtn = dom.qs('[data-cam-capture]', moduleRoot);
    const mirrorBtn = dom.qs('[data-cam-mirror]', moduleRoot);
    const resolutionBtn = dom.qs('[data-cam-resolution]', moduleRoot);
    const uploadBtn = dom.qs('[data-cam-upload]', moduleRoot);
    const uploadInput = dom.qs('#pixel-cam-file', moduleRoot);
    const closePreviewBtn = dom.qs('[data-cam-close-preview]', moduleRoot);
    const downloadPreviewBtn = dom.qs('[data-cam-download-preview]', moduleRoot);

    const galleryRoot = dom.qs('[data-pixel-gallery]');
    const galleryGrid = galleryRoot ? dom.qs('[data-cam-gallery-grid]', galleryRoot) : null;
    const galleryCount = galleryRoot ? dom.qs('[data-cam-gallery-count]', galleryRoot) : null;
    const clearGalleryBtn = galleryRoot ? dom.qs('[data-cam-clear-gallery]', galleryRoot) : null;

    if (!canvas || !video) return;

    const displayCtx = canvas.getContext('2d');
    const bufferCanvas = document.createElement('canvas');
    const bufferCtx = bufferCanvas.getContext('2d', { willReadFrequently: true });
    if (!displayCtx || !bufferCtx) return;

    // Load persisted user preferences from localStorage.
    const savedSettings = storage.getJSON(SETTINGS_KEY, {}) || {};
    let activeToneId = palettes.some(p => p.id === savedSettings.tone)
      ? savedSettings.tone
      : palettes[0].id;
    let resolutionIndex = Math.max(
      0,
      pixelResolutions.findIndex(r => r.id === savedSettings.resolution)
    );
    let mirrored = savedSettings.mirror !== false;

    // Load persisted saved snapshots from localStorage.
    let savedShots = storage.getJSON(SHOTS_KEY, []);
    if (!Array.isArray(savedShots)) savedShots = [];
    savedShots = savedShots
      .filter(shot => shot && typeof shot.dataUrl === 'string' && shot.dataUrl.startsWith('data:image/'))
      .slice(0, MAX_SAVED_SHOTS);

    // Runtime state: 'standby' | 'connecting' | 'live' | 'photo' | 'preview'
    let mode = 'standby';
    let mediaStream = null;
    let uploadedImage = null;
    let previewShot = null;
    let previewImage = null;
    let renderFrameId = 0;
    let standbyPhase = 0;
    let lastStandbyTick = 0;
    let isStarting = false;

    const getActivePalette = () => palettes.find(p => p.id === activeToneId) || palettes[0];
    const getActiveResolution = () => pixelResolutions[resolutionIndex] || pixelResolutions[0];

    function persistSettings() {
      storage.setJSON(SETTINGS_KEY, {
        tone: activeToneId,
        resolution: getActiveResolution().id,
        mirror: mirrored,
      });
    }

    function persistShots() {
      const ok = storage.setJSON(SHOTS_KEY, savedShots);
      if (!ok) {
        setMessage('Browser storage is full or unavailable. Try clearing an older snapshot.', true);
      }
      return ok;
    }

    function setMessage(text = '', isError = false) {
      if (!messageEl) return;
      messageEl.textContent = text;
      messageEl.hidden = !text;
      messageEl.classList.toggle('is-error', isError);
    }

    function syncBufferDimensions() {
      const res = getActiveResolution();
      bufferCanvas.width = res.width;
      bufferCanvas.height = res.height;
      canvas.width = res.width;
      canvas.height = res.height;
    }

    function updateStatusUI() {
      const palette = getActivePalette();
      const res = getActiveResolution();
      const isConnecting = mode === 'connecting';
      const isLive = mode === 'live';
      const isPhoto = mode === 'photo';
      const isPreview = mode === 'preview';

      moduleRoot.dataset.mode = mode;

      if (standbyOverlay) standbyOverlay.hidden = isLive || isPhoto || isPreview;
      if (previewOverlay) previewOverlay.hidden = !isPreview;

      if (statusBadge) {
        if (isConnecting) statusBadge.textContent = 'CONNECTING...';
        else if (isLive) statusBadge.textContent = `LIVE // ${palette.label}`;
        else if (isPhoto) statusBadge.textContent = `PHOTO // ${palette.label}`;
        else if (isPreview) statusBadge.textContent = `SAVED // ${previewShot?.toneLabel || 'SHOT'}`;
        else statusBadge.textContent = `STANDBY // ${palette.label}`;
      }

      if (statusLed) {
        statusLed.classList.toggle('is-live', isLive);
        statusLed.classList.toggle('is-connecting', isConnecting);
        statusLed.classList.toggle('is-photo', isPhoto || isPreview);
      }

      if (startBtn) {
        startBtn.disabled = isConnecting;
        const startLabel = startBtn.querySelector('span:first-child');
        if (startLabel) startLabel.textContent = isConnecting ? 'CONNECTING...' : 'ENABLE CAMERA';
      }

      if (powerBtn) {
        powerBtn.disabled = isConnecting;
        powerBtn.textContent = isConnecting ? 'STARTING...' : isLive ? 'STOP CAM' : 'START CAM';
        powerBtn.setAttribute('aria-pressed', String(isLive));
      }

      if (captureBtn) {
        captureBtn.disabled = isPreview || isConnecting;
        captureBtn.title = isLive || isPhoto
          ? 'Capture pixel-art snapshot to local storage'
          : 'Capture preview snapshot to local storage';
      }

      if (mirrorBtn) {
        mirrorBtn.textContent = mirrored ? 'MIRROR ON' : 'MIRROR OFF';
        mirrorBtn.setAttribute('aria-pressed', String(mirrored));
      }

      if (resolutionBtn) {
        resolutionBtn.textContent = `PX: ${res.label}`;
        resolutionBtn.title = `Pixel grid ${res.width}×${res.height} — click to cycle`;
      }

      if (isPreview && previewMeta && previewShot) {
        const timeStr = formatShotTime(previewShot.createdAt);
        previewMeta.textContent = `${previewShot.toneLabel} · ${previewShot.resolutionLabel}${timeStr ? ` · ${timeStr}` : ''}`;
      }
    }

    function processAndPresentBuffer() {
      const { width, height } = bufferCanvas;
      const frame = bufferCtx.getImageData(0, 0, width, height);
      applyPixelPalette(frame, getActivePalette(), bayer4x4);
      bufferCtx.putImageData(frame, 0, 0);
      displayCtx.imageSmoothingEnabled = false;
      displayCtx.drawImage(bufferCanvas, 0, 0, canvas.width, canvas.height);
    }

    function renderSingleFrame(now = performance.now()) {
      const { width, height } = bufferCanvas;

      if (mode === 'preview' && previewImage?.complete) {
        displayCtx.imageSmoothingEnabled = false;
        displayCtx.clearRect(0, 0, canvas.width, canvas.height);
        displayCtx.drawImage(previewImage, 0, 0, canvas.width, canvas.height);
        return;
      }

      if (mode === 'live') {
        if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
          try {
            drawSourceCover(
              bufferCtx,
              video,
              video.videoWidth,
              video.videoHeight,
              width,
              height,
              mirrored
            );
            processAndPresentBuffer();
          } catch {
            /* Skip transient frame decode errors without halting live playback. */
          }
        }
        return;
      }

      if (mode === 'photo' && uploadedImage?.complete) {
        drawSourceCover(
          bufferCtx,
          uploadedImage,
          uploadedImage.naturalWidth,
          uploadedImage.naturalHeight,
          width,
          height,
          mirrored
        );
        processAndPresentBuffer();
        return;
      }

      if (motion.canAnimate()) {
        if (!lastStandbyTick || now - lastStandbyTick > 90) {
          standbyPhase += 0.14;
          lastStandbyTick = now;
        }
      }
      drawStandbySignal(bufferCtx, width, height, standbyPhase);
      processAndPresentBuffer();
    }

    function stopLoop() {
      cancelAnimationFrame(renderFrameId);
      renderFrameId = 0;
    }

    function startLoop() {
      stopLoop();
      const tick = now => {
        renderFrameId = 0;
        if (document.hidden) return;
        renderSingleFrame(now);

        const shouldContinue =
          mode === 'live' || (mode === 'standby' && motion.canAnimate());
        if (shouldContinue) {
          renderFrameId = requestAnimationFrame(tick);
        }
      };
      renderFrameId = requestAnimationFrame(tick);
    }

    function stopCameraStream() {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
      }
      video.pause();
      video.srcObject = null;
    }

    async function startCamera() {
      if (isStarting) return;
      setMessage('');

      if (!navigator.mediaDevices?.getUserMedia) {
        setMessage('Live camera access requires a secure browser context (localhost or HTTPS). You can still use LOAD PHOTO.', true);
        return;
      }

      isStarting = true;
      mode = 'connecting';
      updateStatusUI();

      try {
        stopCameraStream();
        previewShot = null;
        previewImage = null;
        uploadedImage = null;

        const stream = await requestCameraStream();
        mediaStream = stream;

        const [videoTrack] = stream.getVideoTracks();
        videoTrack?.addEventListener('ended', () => {
          if (mediaStream === stream) {
            stopCamera();
            setMessage('Camera stream ended. Click START CAM to reconnect.');
          }
        });

        video.muted = true;
        video.playsInline = true;
        video.autoplay = true;
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.srcObject = stream;

        const readyPromise = waitForVideoReady(video);
        const playResult = video.play();
        if (playResult && typeof playResult.then === 'function') {
          await playResult;
        }
        await readyPromise;

        mode = 'live';
        isStarting = false;
        updateStatusUI();
        startLoop();
      } catch (error) {
        stopCameraStream();
        isStarting = false;
        setMessage(describeCameraError(error), true);
        mode = 'standby';
        updateStatusUI();
        startLoop();
      }
    }

    function stopCamera() {
      stopCameraStream();
      uploadedImage = null;
      previewShot = null;
      previewImage = null;
      mode = 'standby';
      setMessage('');
      updateStatusUI();
      startLoop();
    }

    function triggerShutterFlash() {
      if (!flashEl || !motion.canAnimate()) return;
      flashEl.classList.remove('is-flashing');
      void flashEl.offsetWidth;
      flashEl.classList.add('is-flashing');
    }

    function captureSnapshot() {
      if (mode === 'preview') return;
      renderSingleFrame();
      triggerShutterFlash();

      const palette = getActivePalette();
      const res = getActiveResolution();
      const dataUrl = canvas.toDataURL('image/png');

      const shot = {
        id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        toneId: palette.id,
        toneLabel: palette.label,
        resolutionLabel: res.label,
        createdAt: Date.now(),
        dataUrl,
      };

      savedShots = [shot, ...savedShots].slice(0, MAX_SAVED_SHOTS);
      if (persistShots()) {
        setMessage(`Saved ${palette.label} snapshot to local storage (${savedShots.length}/${MAX_SAVED_SHOTS}).`);
      }
      renderGallery();
    }

    function openShotPreview(shot) {
      if (!shot) return;
      previewShot = shot;
      previewImage = new Image();
      previewImage.onload = () => {
        mode = 'preview';
        updateStatusUI();
        stopLoop();
        renderSingleFrame();
      };
      previewImage.src = shot.dataUrl;
    }

    function closeShotPreview() {
      previewShot = null;
      previewImage = null;
      if (mediaStream) mode = 'live';
      else if (uploadedImage) mode = 'photo';
      else mode = 'standby';
      updateStatusUI();
      startLoop();
    }

    function deleteShot(shotId) {
      savedShots = savedShots.filter(shot => shot.id !== shotId);
      persistShots();
      if (previewShot?.id === shotId) {
        closeShotPreview();
      }
      renderGallery();
    }

    function renderToneButtons() {
      if (!toneList) return;
      const buttons = palettes.map(palette => {
        const button = dom.createEl('button', 'cam-tone-btn');
        button.type = 'button';
        button.dataset.tone = palette.id;
        button.setAttribute('aria-pressed', String(palette.id === activeToneId));

        const dot = dom.createEl('span', 'cam-tone-dot');
        dot.style.backgroundColor = palette.swatch;
        dot.setAttribute('aria-hidden', 'true');

        const label = dom.createEl('span', '', palette.label);
        button.append(dot, label);

        button.addEventListener('click', () => {
          activeToneId = palette.id;
          persistSettings();
          buttons.forEach(btn => {
            btn.setAttribute('aria-pressed', String(btn.dataset.tone === activeToneId));
          });
          if (mode === 'preview') {
            closeShotPreview();
          } else {
            updateStatusUI();
            renderSingleFrame();
          }
        });

        return button;
      });

      toneList.replaceChildren(...buttons);
    }

    function renderGallery() {
      if (!galleryGrid) return;

      if (galleryCount) {
        galleryCount.textContent = `${savedShots.length} / ${MAX_SAVED_SHOTS} SAVED`;
      }
      if (clearGalleryBtn) {
        clearGalleryBtn.hidden = savedShots.length === 0;
      }

      const fragment = document.createDocumentFragment();

      for (let slotIndex = 0; slotIndex < MAX_SAVED_SHOTS; slotIndex += 1) {
        const shot = savedShots[slotIndex];
        if (shot) {
          const slot = dom.createEl('div', 'camera-slot is-filled');
          const thumbBtn = dom.createEl('button', 'camera-slot-thumb');
          thumbBtn.type = 'button';
          thumbBtn.setAttribute('aria-label', `Preview ${shot.toneLabel} pixel snapshot ${slotIndex + 1}`);
          thumbBtn.dataset.cursorLabel = 'PREVIEW';

          const img = dom.createEl('img');
          img.src = shot.dataUrl;
          img.alt = `${shot.toneLabel} pixel-art snapshot`;

          const badge = dom.createEl('span', 'camera-slot-tone', shot.toneLabel);
          thumbBtn.append(img, badge);
          thumbBtn.addEventListener('click', () => openShotPreview(shot));

          const actions = dom.createEl('div', 'camera-slot-actions');

          const dlBtn = dom.createEl('button', 'camera-slot-action', '↓');
          dlBtn.type = 'button';
          dlBtn.title = 'Download pixel-art PNG';
          dlBtn.setAttribute('aria-label', `Download ${shot.toneLabel} snapshot`);
          dlBtn.addEventListener('click', event => {
            event.stopPropagation();
            const safeTone = shot.toneId || 'pixel';
            exportUpscaledPng(shot.dataUrl, `keij-pixelcam-${safeTone}-${slotIndex + 1}.png`);
          });

          const delBtn = dom.createEl('button', 'camera-slot-action is-danger', '×');
          delBtn.type = 'button';
          delBtn.title = 'Delete snapshot';
          delBtn.setAttribute('aria-label', `Delete ${shot.toneLabel} snapshot`);
          delBtn.addEventListener('click', event => {
            event.stopPropagation();
            deleteShot(shot.id);
          });

          actions.append(dlBtn, delBtn);
          slot.append(thumbBtn, actions);
          fragment.append(slot);
        } else {
          const emptySlot = dom.createEl('div', 'camera-slot is-empty');
          emptySlot.setAttribute('aria-hidden', 'true');
          emptySlot.append(
            dom.createEl('span', 'camera-slot-num', `SLOT 0${slotIndex + 1}`)
          );
          fragment.append(emptySlot);
        }
      }

      galleryGrid.replaceChildren(fragment);
    }

    // Bind controls.
    startBtn?.addEventListener('click', startCamera);
    powerBtn?.addEventListener('click', () => {
      if (mode === 'live') stopCamera();
      else startCamera();
    });

    captureBtn?.addEventListener('click', captureSnapshot);

    mirrorBtn?.addEventListener('click', () => {
      mirrored = !mirrored;
      persistSettings();
      updateStatusUI();
      renderSingleFrame();
    });

    resolutionBtn?.addEventListener('click', () => {
      resolutionIndex = (resolutionIndex + 1) % pixelResolutions.length;
      persistSettings();
      syncBufferDimensions();
      updateStatusUI();
      renderSingleFrame();
    });

    uploadBtn?.addEventListener('click', () => uploadInput?.click());
    uploadInput?.addEventListener('change', () => {
      const file = uploadInput.files?.[0];
      uploadInput.value = '';
      if (!file || !file.type.startsWith('image/')) {
        setMessage('Please choose an image file (PNG, JPG, WebP, etc.).', true);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          stopCameraStream();
          previewShot = null;
          previewImage = null;
          uploadedImage = img;
          mode = 'photo';
          setMessage('Image loaded. Pick a color tone and hit SNAP to save to local storage.');
          updateStatusUI();
          stopLoop();
          renderSingleFrame();
        };
        img.onerror = () => {
          setMessage('Could not read that image file.', true);
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });

    closePreviewBtn?.addEventListener('click', closeShotPreview);
    downloadPreviewBtn?.addEventListener('click', () => {
      if (!previewShot) return;
      exportUpscaledPng(previewShot.dataUrl, `keij-pixelcam-${previewShot.toneId || 'shot'}.png`);
    });

    clearGalleryBtn?.addEventListener('click', () => {
      savedShots = [];
      storage.remove(SHOTS_KEY);
      if (mode === 'preview') closeShotPreview();
      setMessage('Cleared saved snapshots from local storage.');
      renderGallery();
    });

    motion.onChange(() => {
      if (mode === 'standby') {
        if (motion.canAnimate()) startLoop();
        else {
          stopLoop();
          renderSingleFrame();
        }
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    });

    window.addEventListener('pagehide', stopCameraStream);

    // Initial setup.
    syncBufferDimensions();
    renderToneButtons();
    renderGallery();
    updateStatusUI();
    startLoop();
  }

  Keij.features.pixelCamera = { init };
})();
