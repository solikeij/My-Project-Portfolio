'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  const PAGE_SIZE = 18;

  function buildToolTile(tool, monochromeIcons, createEl) {
    const tile = createEl('li', 'tech-tile');
    tile.dataset.group = tool.group;

    const iconWrap = createEl('span', 'tech-icon');
    iconWrap.setAttribute('aria-hidden', 'true');

    const fallback = createEl('span', '', tool.fallback);
    const img = createEl('img');
    img.alt = '';
    img.width = 32;
    img.height = 32;
    img.loading = 'lazy';
    if (monochromeIcons.has(tool.icon)) img.className = 'monochrome';

    img.addEventListener('load', () => iconWrap.classList.add('has-icon'));
    img.addEventListener('error', () => {
      img.remove();
      iconWrap.classList.remove('has-icon');
    });
    img.src = `assets/icons/${tool.icon}.svg`;

    iconWrap.append(fallback, img);

    const nameEl = createEl('span', 'tech-name', tool.name);
    const typeEl = createEl('span', 'tech-type', tool.type);

    tile.append(iconWrap, nameEl, typeEl);
    return tile;
  }

  function init() {
    const { dom, motion, pager } = Keij.core;
    const { items: tools, monochromeIcons } = Keij.data.tools;

    const gallery = dom.qs('#tech-grid');
    if (!gallery) return;

    const filters = dom.qsa('[data-tool-filter]');
    const toolPager = dom.qs('#tool-pager');
    const stackSection = dom.qs('#stack');
    const toolCount = dom.qs('#tool-count');

    let activeFilter = 'all';
    let currentPage = 1;
    let showAll = false;

    dom.qsa('[data-tool-total]').forEach(el => {
      el.textContent = String(tools.length);
    });

    const groupCounts = tools.reduce(
      (acc, tool) => {
        acc[tool.group] = (acc[tool.group] || 0) + 1;
        return acc;
      },
      { all: tools.length }
    );

    filters.forEach(button => {
      const key = button.dataset.toolFilter;
      let badge = button.querySelector('span');
      if (!badge) {
        badge = dom.createEl('span');
        button.append(badge);
      }
      badge.textContent = String(groupCounts[key] || 0);
    });

    const tiles = tools.map(tool => buildToolTile(tool, monochromeIcons, dom.createEl));
    gallery.replaceChildren(...tiles);

    function animateTile(tile, index) {
      motion.animate(
        tile,
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 400, delay: Math.min(index, 8) * 28, replace: true }
      );
    }

    function render(animateItems = false) {
      const matching = tiles.filter(
        tile => activeFilter === 'all' || tile.dataset.group === activeFilter
      );
      const pages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
      if (currentPage > pages) currentPage = pages;

      const start = showAll ? 0 : (currentPage - 1) * PAGE_SIZE;
      const end = showAll ? matching.length : start + PAGE_SIZE;
      const visibleSet = new Set(matching.slice(start, end));

      let shownIndex = 0;
      tiles.forEach(tile => {
        motion.stop(tile);
        const show = visibleSet.has(tile);
        tile.hidden = !show;
        if (show && animateItems) animateTile(tile, shownIndex++);
      });

      if (toolCount) {
        const total = matching.length;
        const pageSuffix = !showAll && pages > 1 ? ` · page ${currentPage}/${pages}` : '';
        toolCount.textContent = `${total} ${total === 1 ? 'tool' : 'tools'}${pageSuffix}`;
      }

      pager.renderPager(toolPager, {
        total: matching.length,
        page: currentPage,
        pageSize: PAGE_SIZE,
        showAll,
        label: 'TOOLS',
        onPage: nextPage => {
          currentPage = nextPage;
          render(true);
          dom.keepSectionInView(stackSection, motion.canAnimate());
        },
        onToggleAll: () => {
          showAll = !showAll;
          currentPage = 1;
          render(true);
          if (!showAll) dom.keepSectionInView(stackSection, motion.canAnimate());
        },
      });
    }

    filters.forEach(button => {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
        activeFilter = button.dataset.toolFilter;
        currentPage = 1;
        showAll = false;
        render(true);
      });
    });

    render(false);
  }

  Keij.features.toolkit = { init };
})();
