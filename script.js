/* ==========================================================================
   張淑婷博士個人學術網站 — Interactive Controls
   ========================================================================== */

(() => {
  'use strict';

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  /**
   * Show temporary toast feedback message.
   * @param {string} message
   */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  /**
   * Copy text to clipboard with execCommand fallback for file:// contexts.
   * @param {string} text
   * @param {string} successMessage
   */
  async function copyToClipboard(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      showToast(successMessage);
    } catch {
      showToast('無法自動複製，請手動選取複製');
    }
  }

  /* ------------------------------------------------------------------------
     1. Sticky Header, Mobile Drawer & Scroll Spy
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const desktopNavLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-drawer .nav-link'));

  function handleHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  function setDrawerOpen(open) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        navToggle.focus();
      }
    });
  }

  // Active section scroll spy
  const observedSections = Array.from(document.querySelectorAll('main section[id], footer[id]'));
  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          desktopNavLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: 0
      }
    );

    observedSections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     2. Publications Filter, Search & APA Copy
     ------------------------------------------------------------------------ */
  const pubTypeBtns = Array.from(document.querySelectorAll('[data-pub-type]'));
  const pubIndexBtns = Array.from(document.querySelectorAll('[data-pub-index]'));
  const pubIndexFilterWrap = document.getElementById('pub-index-filters');
  const pubSearchInput = document.getElementById('pub-search');
  const pubSearchClear = document.getElementById('pub-search-clear');
  const pubCards = Array.from(document.querySelectorAll('#pub-list .pub-card'));
  const pubResultsMeta = document.getElementById('pub-results-meta');
  const pubEmptyState = document.getElementById('pub-empty-state');

  let activePubType = 'journal';
  let activePubIndex = 'all';
  let pubSearchQuery = '';

  function updatePublications() {
    const showIndexFilters = activePubType !== 'conference';
    if (pubIndexFilterWrap) {
      pubIndexFilterWrap.style.visibility = showIndexFilters ? 'visible' : 'hidden';
      pubIndexFilterWrap.style.pointerEvents = showIndexFilters ? 'auto' : 'none';
    }

    const q = pubSearchQuery.trim().toLowerCase();
    let visibleCount = 0;

    pubCards.forEach((card) => {
      const cardType = card.dataset.type || '';
      const cardIndex = card.dataset.index || '';
      const text = card.textContent.toLowerCase();

      const matchesType = activePubType === 'all' || cardType === activePubType;
      const matchesIndex =
        !showIndexFilters ||
        activePubIndex === 'all' ||
        cardIndex === activePubIndex;
      const matchesQuery = q === '' || text.includes(q);

      const isVisible = matchesType && matchesIndex && matchesQuery;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (pubResultsMeta) {
      pubResultsMeta.textContent = `目前顯示 ${visibleCount} 筆著作`;
    }
    if (pubEmptyState) {
      pubEmptyState.hidden = visibleCount > 0;
    }
    if (pubSearchClear) {
      pubSearchClear.classList.toggle('is-visible', pubSearchQuery.length > 0);
    }
  }

  pubTypeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePubType = btn.dataset.pubType || 'journal';
      pubTypeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (activePubType === 'conference') {
        activePubIndex = 'all';
        pubIndexBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.pubIndex === 'all'));
      }
      updatePublications();
    });
  });

  pubIndexBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePubIndex = btn.dataset.pubIndex || 'all';
      pubIndexBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      updatePublications();
    });
  });

  if (pubSearchInput) {
    pubSearchInput.addEventListener('input', () => {
      pubSearchQuery = pubSearchInput.value;
      updatePublications();
    });
  }

  if (pubSearchClear && pubSearchInput) {
    pubSearchClear.addEventListener('click', () => {
      pubSearchInput.value = '';
      pubSearchQuery = '';
      updatePublications();
      pubSearchInput.focus();
    });
  }

  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const citation = btn.getAttribute('data-copy') || '';
      copyToClipboard(citation, '已複製 APA 引用格式至剪貼簿');
    });
  });

  updatePublications();

  /* ------------------------------------------------------------------------
     3. Grants Category Filter
     ------------------------------------------------------------------------ */
  const grantFilterBtns = Array.from(document.querySelectorAll('[data-grant-filter]'));
  const grantCards = Array.from(document.querySelectorAll('#grants-grid .grant-card'));
  const grantResultsMeta = document.getElementById('grant-results-meta');

  function updateGrants(category) {
    let count = 0;
    grantCards.forEach((card) => {
      const visible = category === 'all' || card.dataset.category === category;
      card.hidden = !visible;
      if (visible) count += 1;
    });
    if (grantResultsMeta) {
      grantResultsMeta.textContent = `目前顯示 ${count} 項計畫`;
    }
  }

  grantFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.grantFilter || 'all';
      grantFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      updateGrants(category);
    });
  });

  /* ------------------------------------------------------------------------
     4. Student Competition Awards Filter & Expand/Collapse
     ------------------------------------------------------------------------ */
  const awardYearBtns = Array.from(document.querySelectorAll('[data-award-year]'));
  const topAwardsToggle = document.getElementById('top-awards-toggle');
  const awardItems = Array.from(document.querySelectorAll('#awards-list .award-item'));
  const awardsExpandWrap = document.getElementById('awards-expand-wrap');
  const awardsExpandBtn = document.getElementById('awards-expand-btn');

  const INITIAL_VISIBLE_AWARDS = 10;
  let activeAwardYear = 'all';
  let topAwardsOnly = false;
  let awardsExpanded = false;

  function updateAwards() {
    const matchedItems = [];

    awardItems.forEach((item) => {
      const matchesYear = activeAwardYear === 'all' || item.dataset.year === activeAwardYear;
      const matchesTier = !topAwardsOnly || item.dataset.tier === 'top';
      const matches = matchesYear && matchesTier;
      item.hidden = !matches;
      item.classList.remove('is-collapsed');
      if (matches) matchedItems.push(item);
    });

    const shouldAllowCollapse =
      activeAwardYear === 'all' &&
      !topAwardsOnly &&
      matchedItems.length > INITIAL_VISIBLE_AWARDS;

    if (shouldAllowCollapse && !awardsExpanded) {
      matchedItems.forEach((item, index) => {
        if (index >= INITIAL_VISIBLE_AWARDS) {
          item.classList.add('is-collapsed');
        }
      });
    }

    if (awardsExpandWrap && awardsExpandBtn) {
      awardsExpandWrap.hidden = !shouldAllowCollapse;
      awardsExpandBtn.setAttribute('aria-expanded', String(awardsExpanded));
      awardsExpandBtn.textContent = awardsExpanded
        ? '收合獲獎紀錄'
        : `展開全部 ${matchedItems.length} 項獲獎紀錄`;
    }
  }

  awardYearBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeAwardYear = btn.dataset.awardYear || 'all';
      awardYearBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      updateAwards();
    });
  });

  if (topAwardsToggle) {
    topAwardsToggle.addEventListener('click', () => {
      topAwardsOnly = !topAwardsOnly;
      topAwardsToggle.classList.toggle('is-active', topAwardsOnly);
      topAwardsToggle.setAttribute('aria-pressed', String(topAwardsOnly));
      updateAwards();
    });
  }

  if (awardsExpandBtn) {
    awardsExpandBtn.addEventListener('click', () => {
      awardsExpanded = !awardsExpanded;
      updateAwards();
    });
  }

  updateAwards();

  /* ------------------------------------------------------------------------
     5. Email Copy & Print CV
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'stchang@nutc.edu.tw';
      copyToClipboard(email, `已複製 Email：${email}`);
    });
  }

  const printCvBtn = document.getElementById('print-cv-btn');
  if (printCvBtn) {
    printCvBtn.addEventListener('click', () => {
      window.print();
    });
  }

  /* ------------------------------------------------------------------------
     6. Scroll Reveal Animation
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }
})();
