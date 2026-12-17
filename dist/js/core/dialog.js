'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.core = Keij.core || {};

  /**
   * Shared accessible controller for native <dialog> modals:
   * handles backdrop click-outside dismissal, body scroll locking,
   * focus restoration, and notifying listeners (e.g. custom cursor).
   */
  function createDialogController(dialog, { bodyOpenClass = '', onClose } = {}) {
    if (!dialog) return null;

    let previousFocus = null;
    let pointerStartedOutside = false;

    const isOutsideDialog = event => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    dialog.addEventListener('pointerdown', event => {
      pointerStartedOutside = event.target === dialog && isOutsideDialog(event);
    });

    dialog.addEventListener('click', event => {
      if (pointerStartedOutside && event.target === dialog && isOutsideDialog(event)) {
        dialog.close();
      }
      pointerStartedOutside = false;
    });

    dialog.addEventListener('close', () => {
      if (bodyOpenClass) document.body.classList.remove(bodyOpenClass);
      document.dispatchEvent(new CustomEvent('keij:dialogchange', { detail: { open: false, dialog } }));
      if (typeof onClose === 'function') onClose();
      if (previousFocus?.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
      previousFocus = null;
    });

    function open(trigger = null) {
      previousFocus = trigger;
      dialog.showModal();
      if (bodyOpenClass) document.body.classList.add(bodyOpenClass);
      dialog.scrollTop = 0;
      document.dispatchEvent(new CustomEvent('keij:dialogchange', { detail: { open: true, dialog } }));
    }

    function close() {
      if (dialog.open) dialog.close();
    }

    return { open, close, dialog };
  }

  Keij.core.dialog = {
    createDialogController,
  };
})();
