'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.features = Keij.features || {};

  const PAGE_SIZE = 6;

  function buildProjectCard(project, index, { dom, url, onOpen }) {
    const title = dom.cleanText(project.title, `Project ${index + 1}`);
    const category = dom.cleanText(project.category, 'Project');
    const card = dom.createEl('article', 'project-card');
    card.dataset.category = category;

    const visual = dom.createEl('div', 'project-visual');
    visual.setAttribute('aria-hidden', 'true');
    visual.append(
      dom.createEl('span', 'project-art'),
      dom.createEl('span', 'project-visual-number', String(index + 1).padStart(2, '0'))
    );

    const imageUrl = url.safeMediaUrl(project.image);
    if (imageUrl) {
      visual.classList.add('has-project-image');
      const image = dom.createEl('img', 'project-image');
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('load', () => dom.applyImageOrientation(visual, image));
      image.addEventListener(
        'error',
        () => {
          image.remove();
          visual.classList.remove('has-project-image', 'is-portrait', 'is-landscape');
        },
        { once: true }
      );
      image.src = imageUrl;
      visual.append(image);
    }

    const screenCount = Array.isArray(project.screenshots)
      ? project.screenshots.filter(Boolean).length
      : imageUrl
        ? 1
        : 0;

    visual.append(
      dom.createEl(
        'span',
        'project-visual-label',
        project.placeholder === true
          ? 'PROJECT SLOT / CONTENT TO COME'
          : `${category.toUpperCase()} / ${String(index + 1).padStart(2, '0')}`
      )
    );

    if (screenCount > 1) {
      visual.append(dom.createEl('span', 'project-screen-count', `${screenCount} SCREENS`));
    }

    const body = dom.createEl('div', 'project-card-content');
    const topline = dom.createEl('div', 'project-card-topline');
    topline.append(dom.createEl('span', '', category.toUpperCase()));

    if (project.placeholder === true) {
      topline.append(dom.createEl('span', 'project-placeholder', 'Placeholder'));
    } else if (project.status) {
      const badge = dom.createEl('span', 'project-status', dom.cleanText(project.status));
      const slug = dom.slugify(project.status);
      if (slug) badge.dataset.status = slug;
      topline.append(badge);
    }

    const heading = dom.createEl('h3', '', title);
    const summary = dom.createEl(
      'p',
      'project-card-summary',
      dom.cleanText(project.summary, 'Project details are being added.')
    );

    const stackPreview = Array.isArray(project.stack)
      ? project.stack.map(value => dom.cleanText(value)).filter(Boolean).slice(0, 3)
      : [];

    const stackRow = stackPreview.length ? dom.createEl('ul', 'project-card-tags') : null;
    if (stackRow) {
      stackRow.setAttribute('aria-label', 'Key technologies');
      stackPreview.forEach(item => stackRow.append(dom.createEl('li', '', item)));
    }

    const openBtn = dom.createEl('button', 'project-open');
    openBtn.type = 'button';
    openBtn.setAttribute('aria-label', `View details for ${title}`);
    openBtn.setAttribute('aria-haspopup', 'dialog');
    openBtn.append(dom.createEl('span', '', 'VIEW DETAILS'));

    const arrow = dom.createEl('span', '', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    openBtn.append(arrow);

    openBtn.addEventListener('click', () => onOpen(project, openBtn));
    visual.addEventListener('click', () => onOpen(project, openBtn));

    if (stackRow) body.append(topline, heading, summary, stackRow, openBtn);
    else body.append(topline, heading, summary, openBtn);

    card.append(visual, body);
    return card;
  }

  function init() {
    const { dom, url, motion, dialog: dialogCore, pager } = Keij.core;
    const grid = dom.qs('#project-grid');
    const dialogEl = dom.qs('.project-dialog');
    if (!grid || !dialogEl) return;

    const projects = Array.isArray(Keij.data.content?.projects)
      ? Keij.data.content.projects.filter(project => project && typeof project === 'object')
      : [];

    const filters = dom.qsa('.project-filter');
    const countEl = dom.qs('.project-count');
    const emptyEl = dom.qs('.projects-empty');
    const placeholderNote = dom.qs('[data-placeholder-note]');
    const projectPager = dom.qs('#project-pager');
    const projectsSection = dom.qs('#projects');

    const gallery = dom.qs('[data-project-gallery]', dialogEl);
    const galleryStage = gallery ? dom.qs('.project-gallery-stage', gallery) : null;
    const galleryImage = gallery ? dom.qs('[data-gallery-image]', gallery) : null;
    const caption = gallery ? dom.qs('[data-gallery-caption]', gallery) : null;
    const captionHint = gallery ? dom.qs('[data-gallery-hint]', gallery) : null;
    const thumbnails = gallery ? dom.qs('[data-gallery-thumbnails]', gallery) : null;
    const prevButton = gallery ? dom.qs('[data-gallery-prev]', gallery) : null;
    const nextButton = gallery ? dom.qs('[data-gallery-next]', gallery) : null;

    let currentGallery = null;
    let activeCategory = 'All';
    let currentPage = 1;
    let showAll = false;

    const modal = dialogCore.createDialogController(dialogEl, {
      bodyOpenClass: 'project-dialog-open',
      onClose: () => {
        if (galleryImage) motion.stop(galleryImage);
        motion.stop(dom.qs('.project-dialog-body', dialogEl));
        currentGallery = null;
      },
    });

    if (galleryImage && galleryStage) {
      galleryImage.addEventListener('load', () => dom.applyImageOrientation(galleryStage, galleryImage));
    }

    function stepGallery(delta) {
      if (!currentGallery || currentGallery.count <= 1) return;
      const next = (currentGallery.index + delta + currentGallery.count) % currentGallery.count;
      currentGallery.select(next);
    }

    prevButton?.addEventListener('click', () => stepGallery(-1));
    nextButton?.addEventListener('click', () => stepGallery(1));

    dialogEl.addEventListener('keydown', event => {
      if (!dialogEl.open || !currentGallery || currentGallery.count <= 1) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepGallery(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepGallery(1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        currentGallery.select(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        currentGallery.select(currentGallery.count - 1);
      }
    });

    function openProject(project, trigger) {
      const title = dom.cleanText(project.title, 'Untitled project');
      const category = dom.cleanText(project.category, 'Project');
      const isPlaceholder = project.placeholder === true;
      const statusText = isPlaceholder
        ? 'Placeholder — details to be added'
        : dom.cleanText(project.status);

      dom.qs('[data-dialog-category]', dialogEl).textContent = `${category.toUpperCase()} / PROJECT FILE`;
      dom.qs('#project-dialog-title', dialogEl).textContent = title;
      dom.qs('[data-dialog-summary]', dialogEl).textContent = dom.cleanText(
        project.summary,
        'Project details are being added.'
      );
      dom.qs('[data-dialog-description]', dialogEl).textContent = dom.cleanText(
        project.description,
        isPlaceholder
          ? 'This is an editable project placeholder. An overview of the project, its purpose, and the process will be added here.'
          : 'The project overview will be added here.'
      );
      dom.qs('[data-dialog-role]', dialogEl).textContent = dom.cleanText(
        project.role,
        'Role to be added.'
      );

      const statusEl = dom.qs('[data-dialog-status]', dialogEl);
      statusEl.hidden = !isPlaceholder && !statusText;
      statusEl.textContent = statusText;
      const slug = isPlaceholder ? 'placeholder' : dom.slugify(statusText);
      if (slug) statusEl.dataset.status = slug;
      else statusEl.removeAttribute('data-status');

      const stackEl = dom.qs('[data-dialog-stack]', dialogEl);
      const tools = Array.isArray(project.stack)
        ? project.stack.map(value => dom.cleanText(value)).filter(Boolean)
        : [];
      stackEl.parentElement.hidden = !tools.length && !isPlaceholder;
      stackEl.replaceChildren(
        ...(tools.length
          ? tools.map(tool => dom.createEl('li', '', tool))
          : [dom.createEl('li', 'is-pending', 'Tools to be added.')])
      );

      const linksEl = dom.qs('[data-dialog-links]', dialogEl);
      linksEl.replaceChildren();
      [
        [project.liveUrl, 'Live project'],
        [project.repoUrl, 'Source code'],
      ].forEach(([rawUrl, label]) => {
        const href = url.safeWebUrl(rawUrl);
        if (!href) return;
        const link = dom.createEl('a', '', label);
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const arrow = dom.createEl('span', '', '↗');
        arrow.setAttribute('aria-hidden', 'true');
        link.append(arrow);
        linksEl.append(link);
      });
      linksEl.hidden = !linksEl.childElementCount;
      dom.qs('[data-dialog-pending]', dialogEl).hidden = Boolean(linksEl.childElementCount);

      const screenshots = (Array.isArray(project.screenshots) ? project.screenshots : [project.image])
        .map(url.safeMediaUrl)
        .filter(Boolean);
      const hasMultiple = screenshots.length > 1;

      thumbnails.replaceChildren();
      thumbnails.hidden = !hasMultiple;
      if (prevButton) prevButton.hidden = !hasMultiple;
      if (nextButton) nextButton.hidden = !hasMultiple;
      if (captionHint) captionHint.hidden = !hasMultiple;
      gallery.hidden = !screenshots.length;
      galleryImage.removeAttribute('src');
      galleryStage?.classList.remove('is-portrait', 'is-landscape');
      currentGallery = null;

      function selectScreenshot(index, scrollThumb = true) {
        if (!screenshots[index]) return;
        motion.stop(galleryImage);
        galleryImage.src = screenshots[index];
        galleryImage.alt = `${title} — screenshot ${index + 1} of ${screenshots.length}`;
        if (galleryImage.complete && galleryImage.naturalWidth) {
          dom.applyImageOrientation(galleryStage, galleryImage);
        }
        caption.textContent = `SCREEN ${String(index + 1).padStart(2, '0')} / ${String(screenshots.length).padStart(2, '0')}`;

        [...thumbnails.children].forEach((button, idx) => {
          const isActive = idx === index;
          button.setAttribute('aria-pressed', String(isActive));
          if (isActive && scrollThumb) {
            button.scrollIntoView({
              behavior: motion.canAnimate() ? 'smooth' : 'auto',
              inline: 'center',
              block: 'nearest',
            });
          }
        });

        if (currentGallery) currentGallery.index = index;
        motion.animate(galleryImage, [{ opacity: 0.45 }, { opacity: 1 }], {
          duration: 220,
          replace: true,
          allowFocused: true,
        });
      }

      screenshots.forEach((src, index) => {
        const thumbBtn = dom.createEl('button', 'project-thumbnail');
        thumbBtn.type = 'button';
        thumbBtn.setAttribute(
          'aria-label',
          `Show screenshot ${index + 1} of ${screenshots.length} for ${title}`
        );
        const img = dom.createEl('img');
        img.src = src;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        thumbBtn.append(img);
        thumbBtn.addEventListener('click', () => selectScreenshot(index));
        thumbnails.append(thumbBtn);
      });

      if (screenshots.length) {
        currentGallery = { index: 0, count: screenshots.length, select: selectScreenshot };
        selectScreenshot(0, false);
        thumbnails.scrollLeft = 0;
      }

      modal.open(trigger);
      motion.animate(
        dom.qs('.project-dialog-body', dialogEl),
        [
          { opacity: 0.5, transform: 'translateY(10px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 340, replace: true, allowFocused: true }
      );
    }

    const categoryCounts = projects.reduce(
      (acc, project) => {
        const category = dom.cleanText(project.category, 'Project');
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      },
      { All: projects.length }
    );

    filters.forEach(button => {
      const key = button.dataset.filter;
      let badge = button.querySelector('.filter-count');
      if (!badge) {
        badge = dom.createEl('span', 'filter-count');
        button.append(badge);
      }
      badge.textContent = String(categoryCounts[key] || 0);
    });

    const cards = projects.map((project, index) => {
      const card = buildProjectCard(project, index, { dom, url, onOpen: openProject });
      card.addEventListener('focusin', () => motion.stop(card));
      return card;
    });
    grid.replaceChildren(...cards);

    function animateCard(card, index) {
      motion.animate(
        card,
        [
          { opacity: 0.45, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 420, delay: Math.min(index, 5) * 48, replace: true }
      );
    }

    function render(animateChange = false) {
      const matching = [];
      let visiblePlaceholders = 0;

      cards.forEach((card, index) => {
        motion.stop(card);
        if (activeCategory === 'All' || card.dataset.category === activeCategory) {
          matching.push(card);
          if (projects[index].placeholder === true) visiblePlaceholders += 1;
        }
      });

      const pages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
      if (currentPage > pages) currentPage = pages;

      const start = showAll ? 0 : (currentPage - 1) * PAGE_SIZE;
      const end = showAll ? matching.length : start + PAGE_SIZE;
      const visibleSet = new Set(matching.slice(start, end));

      let shownIndex = 0;
      cards.forEach(card => {
        const show = visibleSet.has(card);
        card.hidden = !show;
        if (show && animateChange) animateCard(card, shownIndex++);
      });

      filters.forEach(button => {
        const selected = button.dataset.filter === activeCategory;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });

      const total = matching.length;
      const pageSuffix = !showAll && pages > 1 ? ` · page ${currentPage}/${pages}` : '';
      const placeholderSuffix = visiblePlaceholders
        ? ` / ${visiblePlaceholders} ${visiblePlaceholders === 1 ? 'placeholder' : 'placeholders'}`
        : '';

      if (countEl) {
        countEl.textContent = `${total} ${total === 1 ? 'item' : 'items'}${pageSuffix}${placeholderSuffix}`;
      }
      if (emptyEl) emptyEl.hidden = total > 0;
      if (placeholderNote) placeholderNote.hidden = visiblePlaceholders === 0;

      pager.renderPager(projectPager, {
        total,
        page: currentPage,
        pageSize: PAGE_SIZE,
        showAll,
        label: 'PROJECTS',
        onPage: nextPage => {
          currentPage = nextPage;
          render(true);
          dom.keepSectionInView(projectsSection, motion.canAnimate());
        },
        onToggleAll: () => {
          showAll = !showAll;
          currentPage = 1;
          render(true);
          if (!showAll) dom.keepSectionInView(projectsSection, motion.canAnimate());
        },
      });
    }

    filters.forEach(button => {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        activeCategory = button.dataset.filter;
        currentPage = 1;
        showAll = false;
        render(true);
        motion.animate(button, [{ transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], {
          duration: 220,
          replace: true,
          allowFocused: true,
        });
      });
    });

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
      observer.observe(grid);
    }
  }

  Keij.features.projects = { init };
})();
