'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.core = Keij.core || {};

  function renderPager(container, { total, page, pageSize, showAll, label, onPage, onToggleAll }) {
    if (!container) return;

    const { createEl } = Keij.core.dom;
    const pages = Math.max(1, Math.ceil(total / pageSize));

    if (total <= pageSize) {
      container.hidden = true;
      container.replaceChildren();
      return;
    }

    container.hidden = false;
    const start = showAll ? 1 : (page - 1) * pageSize + 1;
    const end = showAll ? total : Math.min(page * pageSize, total);

    const status = createEl(
      'span',
      'pager-status',
      showAll ? `SHOWING ALL ${total} ${label}` : `SHOWING ${start}–${end} OF ${total} ${label}`
    );

    const controls = createEl('div', 'pager-controls');

    if (!showAll) {
      const prev = createEl('button', 'pager-btn', '‹ PREV');
      prev.type = 'button';
      prev.disabled = page <= 1;
      prev.setAttribute('aria-label', `Previous page of ${label.toLowerCase()}`);
      prev.addEventListener('click', () => onPage(page - 1));
      controls.append(prev);

      for (let index = 1; index <= pages; index += 1) {
        const pageButton = createEl('button', 'pager-btn pager-num', String(index).padStart(2, '0'));
        pageButton.type = 'button';
        pageButton.setAttribute('aria-label', `Page ${index} of ${pages}`);
        if (index === page) pageButton.setAttribute('aria-current', 'page');
        pageButton.addEventListener('click', () => {
          if (index !== page) onPage(index);
        });
        controls.append(pageButton);
      }

      const next = createEl('button', 'pager-btn', 'NEXT ›');
      next.type = 'button';
      next.disabled = page >= pages;
      next.setAttribute('aria-label', `Next page of ${label.toLowerCase()}`);
      next.addEventListener('click', () => onPage(page + 1));
      controls.append(next);
    }

    const toggle = createEl(
      'button',
      'pager-btn pager-toggle',
      showAll ? 'PAGINATE' : `VIEW ALL (${total})`
    );
    toggle.type = 'button';
    toggle.addEventListener('click', onToggleAll);
    controls.append(toggle);

    container.replaceChildren(status, controls);
  }

  Keij.core.pager = {
    renderPager,
  };
})();
