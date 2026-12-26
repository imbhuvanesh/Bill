/* ==========================================================================
   Bill — Mobile-First Freelance Quotation Maker
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_DRAFT_KEY = 'qb_draft_v1';
  const STORAGE_HISTORY_KEY = 'qb_quotations_v1';

  const CATEGORY_TEMPLATES = {
    website: {
      label: 'Website Development',
      badgeClass: 'website',
      defaultTimeline: '2–3 Weeks',
      services: [
        { title: 'Website Design & Development', amount: 15000 },
        { title: 'Responsive Design', amount: 4000 },
        { title: 'Domain & Hosting', amount: 3500 },
        { title: 'Deployment & Setup', amount: 2500 },
        { title: 'Maintenance & Support', amount: 3000 }
      ],
      terms: [
        '50% advance payment is required to initiate website design and development.',
        'Remaining 50% balance is payable upon final approval prior to live domain deployment.',
        'Includes up to 2 rounds of design revisions; additional major changes are billed separately.',
        'Client is responsible for providing logo, brand guidelines, text content, and media assets.',
        'Third-party domain, hosting, SSL, or premium plugin renewals are billed as applicable.',
        'Post-launch bug-fix support is covered for 30 days after deployment.'
      ]
    },
    app: {
      label: 'App Development',
      badgeClass: 'app',
      defaultTimeline: '4–6 Weeks',
      platforms: ['Android', 'iOS'],
      services: [
        { title: 'UI/UX Design', amount: 12000 },
        { title: 'App Development', amount: 30000 },
        { title: 'Backend & Database Integration', amount: 14000 },
        { title: 'API Integration', amount: 8000 },
        { title: 'Testing & Bug Fixes', amount: 6000 },
        { title: 'Deployment & Publishing', amount: 5000 }
      ],
      terms: [
        '50% advance payment is required before project kickoff and sprint planning.',
        'Remaining balance is due upon completion of UAT and before App Store / Play Store submission.',
        'App Store / Google Play developer account fees and third-party API/cloud hosting costs are borne by the client.',
        'Source code and repository access will be handed over upon full and final settlement.',
        'Any new features requested outside the agreed scope will be quoted separately.',
        'Includes 30 days of post-launch critical bug-fix support.'
      ]
    },
    video: {
      label: 'Video Editing',
      badgeClass: 'video',
      defaultTimeline: '5–7 Business Days',
      specs: {
        videoType: 'Reels / Social Promo',
        videoCount: 4,
        videoDuration: '60 sec',
        videoResolution: '1080p Full HD',
        videoRevisions: 2
      },
      services: [
        { title: 'Video Editing', amount: 4000 },
        { title: 'Colour Correction & Grading', amount: 1500 },
        { title: 'Motion Graphics & Transitions', amount: 2000 },
        { title: 'Audio Editing & Sound Effects', amount: 1200 },
        { title: 'Subtitles & Text Animations', amount: 1500 },
        { title: 'Thumbnail Design', amount: 800 }
      ],
      terms: [
        '50% advance payment is required prior to starting video post-production.',
        'Raw footage and brand assets must be shared via Google Drive or cloud link in usable format.',
        'Includes the specified revision count; extra revision rounds incur additional charges.',
        'Final watermark-free high-resolution exports are delivered after remaining payment clears.',
        'Project raw editing files (Premiere/After Effects/Resolve) are not included unless agreed separately.',
        'Turnaround time begins once all raw footage and creative brief details are received.'
      ]
    }
  };

  /* -------------------- State -------------------- */
  let state = createDefaultQuotation('website');
  let historyList = loadHistory();
  let currentHistoryFilter = 'all';
  let currentSearchQuery = '';
  let toastTimer = null;
  let autosaveTimer = null;

  /* -------------------- DOM Helpers -------------------- */
  const $ = (id) => document.getElementById(id);

  const els = {
    viewCreate: $('viewCreate'),
    viewPreview: $('viewPreview'),
    viewHistory: $('viewHistory'),
    navItems: document.querySelectorAll('.nav-item'),
    navHistoryCount: $('navHistoryCount'),

    autosaveBadge: $('autosaveBadge'),
    headerResetBtn: $('headerResetBtn'),

    heroCard: document.querySelector('.bento-card--hero'),
    heroCategoryBadge: $('heroCategoryBadge'),
    heroQuoteNumber: $('heroQuoteNumber'),
    heroTotalAmount: $('heroTotalAmount'),
    heroAdvanceAmount: $('heroAdvanceAmount'),

    categoryCards: document.querySelectorAll('.category-card'),
    servicesCategoryPill: $('servicesCategoryPill'),

    quoteNumber: $('quoteNumber'),
    regenQuoteNumBtn: $('regenQuoteNumBtn'),
    quoteDate: $('quoteDate'),
    preparedBy: $('preparedBy'),
    clientName: $('clientName'),
    clientPhone: $('clientPhone'),
    clientEmail: $('clientEmail'),
    projectName: $('projectName'),

    appSpecsSection: $('appSpecsSection'),
    platformChips: document.querySelectorAll('[data-platform]'),
    videoSpecsSection: $('videoSpecsSection'),
    videoType: $('videoType'),
    videoCount: $('videoCount'),
    videoDuration: $('videoDuration'),
    videoResolution: $('videoResolution'),
    videoRevisions: $('videoRevisions'),

    servicesList: $('servicesList'),
    newServiceTitle: $('newServiceTitle'),
    newServiceAmount: $('newServiceAmount'),
    addServiceBtn: $('addServiceBtn'),
    resetTemplateServicesBtn: $('resetTemplateServicesBtn'),

    subtotalDisplay: $('subtotalDisplay'),
    discountValue: $('discountValue'),
    discountTypeBtns: document.querySelectorAll('[data-discount-type]'),
    discountAmountDisplay: $('discountAmountDisplay'),
    taxValue: $('taxValue'),
    taxTypeBtns: document.querySelectorAll('[data-tax-type]'),
    taxAmountDisplay: $('taxAmountDisplay'),
    grandTotalDisplay: $('grandTotalDisplay'),
    advancePercentLabel: $('advancePercentLabel'),
    remainingPercentLabel: $('remainingPercentLabel'),
    advanceAmountDisplay: $('advanceAmountDisplay'),
    remainingAmountDisplay: $('remainingAmountDisplay'),

    deliveryTimeline: $('deliveryTimeline'),
    quotationValidity: $('quotationValidity'),
    advancePercent: $('advancePercent'),
    remainingPercent: $('remainingPercent'),
    additionalNotes: $('additionalNotes'),

    termsList: $('termsList'),
    newTermInput: $('newTermInput'),
    addTermBtn: $('addTermBtn'),
    resetTermsBtn: $('resetTermsBtn'),

    providerSignName: $('providerSignName'),
    providerSignPreview: $('providerSignPreview'),
    providerSignUpload: $('providerSignUpload'),
    clearProviderSignBtn: $('clearProviderSignBtn'),
    clientSignName: $('clientSignName'),
    clientSignPreview: $('clientSignPreview'),
    clientSignUpload: $('clientSignUpload'),
    clearClientSignBtn: $('clearClientSignBtn'),

    generateQuoteBtn: $('generateQuoteBtn'),
    backToEditBtn: $('backToEditBtn'),
    downloadPdfBtn: $('downloadPdfBtn'),
    shareWhatsappBtn: $('shareWhatsappBtn'),
    nativeShareBtn: $('nativeShareBtn'),
    printQuoteBtn: $('printQuoteBtn'),

    a4PreviewViewport: document.querySelector('.a4-preview-viewport'),
    a4PreviewScaleBox: $('a4PreviewScaleBox'),
    a4PrintRoot: $('a4PrintRoot'),

    historyCountLabel: $('historyCountLabel'),
    historySearchInput: $('historySearchInput'),
    filterPills: document.querySelectorAll('.filter-pill'),
    historyList: $('historyList'),
    newQuoteFromHistoryBtn: $('newQuoteFromHistoryBtn'),

    toastBanner: $('toastBanner')
  };

  /* -------------------- Utilities -------------------- */
  function uid() {
    return 'q_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function todayISO() {
    const d = new Date();
    const tzOffset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - tzOffset).toISOString().slice(0, 10);
  }

  function generateQuoteNumber() {
    const year = new Date().getFullYear();
    const existing = loadHistory();
    let maxSeq = 0;
    const pattern = new RegExp(`QT-${year}-(\\d+)`);
    existing.forEach((item) => {
      const match = String(item.quoteNumber || '').match(pattern);
      if (match) {
        maxSeq = Math.max(maxSeq, parseInt(match[1], 10));
      }
    });
    const nextNum = String(maxSeq + 1).padStart(3, '0');
    return `QT-${year}-${nextNum}`;
  }

  function formatINR(value) {
    const num = Number(value) || 0;
    const isWhole = Math.abs(num - Math.round(num)) < 0.005;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: 2
    }).format(num);
  }

  function formatDisplayDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    els.toastBanner.textContent = message;
    els.toastBanner.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toastBanner.classList.remove('is-visible');
    }, 2600);
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function createDefaultQuotation(category = 'website') {
    const tpl = CATEGORY_TEMPLATES[category] || CATEGORY_TEMPLATES.website;
    return {
      id: uid(),
      category,
      quoteNumber: generateQuoteNumber(),
      quoteDate: todayISO(),
      preparedBy: '',
      clientName: '',
      clientPhone: '',
      clientEmail: '',
      projectName: '',
      appPlatforms: [...(CATEGORY_TEMPLATES.app.platforms || ['Android', 'iOS'])],
      videoSpecs: { ...CATEGORY_TEMPLATES.video.specs },
      services: tpl.services.map((s) => ({ id: uid(), title: s.title, amount: s.amount })),
      discountType: 'percent',
      discountValue: 0,
      taxType: 'percent',
      taxValue: 0,
      advancePercent: 50,
      deliveryTimeline: tpl.defaultTimeline,
      quotationValidity: 15,
      additionalNotes: '',
      terms: [...tpl.terms],
      providerSignName: '',
      providerSignDataUrl: '',
      clientSignName: '',
      clientSignDataUrl: '',
      updatedAt: new Date().toISOString()
    };
  }

  /* -------------------- Calculations -------------------- */
  function calculateTotals(q = state) {
    const subtotal = (q.services || []).reduce((sum, item) => sum + Math.max(0, Number(item.amount) || 0), 0);

    const rawDiscount = Math.max(0, Number(q.discountValue) || 0);
    const discountAmount = q.discountType === 'percent'
      ? Math.min(subtotal, (subtotal * Math.min(100, rawDiscount)) / 100)
      : Math.min(subtotal, rawDiscount);

    const taxableAmount = Math.max(0, subtotal - discountAmount);

    const rawTax = Math.max(0, Number(q.taxValue) || 0);
    const taxAmount = q.taxType === 'percent'
      ? (taxableAmount * rawTax) / 100
      : rawTax;

    const grandTotal = Math.max(0, taxableAmount + taxAmount);

    const advPct = Math.min(100, Math.max(0, Number(q.advancePercent ?? 50)));
    const remPct = Math.max(0, 100 - advPct);

    const advanceAmount = (grandTotal * advPct) / 100;
    const remainingAmount = Math.max(0, grandTotal - advanceAmount);

    return {
      subtotal,
      discountAmount,
      taxAmount,
      grandTotal,
      advPct,
      remPct,
      advanceAmount,
      remainingAmount
    };
  }

  /* -------------------- Storage -------------------- */
  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistHistory() {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(historyList));
      updateHistoryBadge();
    } catch {
      showToast('Storage full. Consider deleting old quotations or large signature images.');
    }
  }

  function saveDraft() {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(state));
      setAutosaveStatus('Saved');
    } catch {
      setAutosaveStatus('Draft too large');
    }
  }

  function scheduleAutosave() {
    setAutosaveStatus('Saving...');
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(saveDraft, 220);
  }

  function setAutosaveStatus(label) {
    const span = els.autosaveBadge.querySelector('span');
    if (span) span.textContent = label;
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.category) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  /* -------------------- UI Sync & Rendering -------------------- */
  function applyCategoryTheme() {
    const tpl = CATEGORY_TEMPLATES[state.category] || CATEGORY_TEMPLATES.website;

    // Hero card theme
    els.heroCard.classList.remove('theme-app', 'theme-video');
    if (state.category === 'app') els.heroCard.classList.add('theme-app');
    if (state.category === 'video') els.heroCard.classList.add('theme-video');
    els.heroCategoryBadge.textContent = tpl.label.toUpperCase();

    // Category cards selection
    els.categoryCards.forEach((card) => {
      const isSelected = card.dataset.category === state.category;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-checked', String(isSelected));
    });

    // Services card badge
    els.servicesCategoryPill.className = `pill-tag pill-tag--${tpl.badgeClass}`;
    els.servicesCategoryPill.textContent = tpl.label.toUpperCase();

    // Show/hide category-specific spec blocks
    els.appSpecsSection.classList.toggle('is-hidden', state.category !== 'app');
    els.videoSpecsSection.classList.toggle('is-hidden', state.category !== 'video');
  }

  function syncFormFromState() {
    applyCategoryTheme();

    els.quoteNumber.value = state.quoteNumber || '';
    els.heroQuoteNumber.textContent = state.quoteNumber || 'DRAFT';
    els.quoteDate.value = state.quoteDate || todayISO();
    els.preparedBy.value = state.preparedBy || '';
    els.clientName.value = state.clientName || '';
    els.clientPhone.value = state.clientPhone || '';
    els.clientEmail.value = state.clientEmail || '';
    els.projectName.value = state.projectName || '';

    // App platforms
    els.platformChips.forEach((chip) => {
      const active = (state.appPlatforms || []).includes(chip.dataset.platform);
      chip.classList.toggle('is-selected', active);
    });

    // Video specs
    const vs = state.videoSpecs || CATEGORY_TEMPLATES.video.specs;
    els.videoType.value = vs.videoType || '';
    els.videoCount.value = vs.videoCount ?? '';
    els.videoDuration.value = vs.videoDuration || '';
    els.videoResolution.value = vs.videoResolution || '1080p Full HD';
    els.videoRevisions.value = vs.videoRevisions ?? '';

    // Pricing controls
    els.discountValue.value = state.discountValue || '';
    els.taxValue.value = state.taxValue || '';
    els.discountTypeBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.discountType === state.discountType);
    });
    els.taxTypeBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.taxType === state.taxType);
    });

    // Project details
    els.deliveryTimeline.value = state.deliveryTimeline || '';
    els.quotationValidity.value = state.quotationValidity ?? 15;
    els.advancePercent.value = state.advancePercent ?? 50;
    els.additionalNotes.value = state.additionalNotes || '';

    // Signatures
    els.providerSignName.value = state.providerSignName || '';
    els.clientSignName.value = state.clientSignName || '';
    renderSignaturePreview('provider');
    renderSignaturePreview('client');

    renderServicesList();
    renderTermsList();
    updatePricingUI();
  }

  function renderServicesList() {
    if (!state.services.length) {
      els.servicesList.innerHTML = `<p class="card-hint">No services added yet. Add one below or tap Defaults.</p>`;
      return;
    }

    els.servicesList.innerHTML = state.services
      .map(
        (srv, idx) => `
      <div class="service-item" data-service-id="${escapeHTML(srv.id)}">
        <div class="service-item-fields">
          <input
            type="text"
            class="service-title-input"
            value="${escapeHTML(srv.title)}"
            data-action="edit-service-title"
            data-index="${idx}"
            aria-label="Service name ${idx + 1}"
            placeholder="Service description"
          />
          <div class="currency-input-wrap">
            <span class="currency-prefix">₹</span>
            <input
              type="number"
              class="pill-input pill-input--currency"
              inputmode="decimal"
              min="0"
              step="any"
              value="${srv.amount}"
              data-action="edit-service-amount"
              data-index="${idx}"
              aria-label="Service amount ${idx + 1}"
            />
          </div>
        </div>
        <button
          type="button"
          class="icon-btn icon-btn--danger"
          data-action="remove-service"
          data-index="${idx}"
          title="Remove service"
          aria-label="Remove ${escapeHTML(srv.title)}"
        >
          <i data-lucide="trash-2"></i>
        </button>
      </div>`
      )
      .join('');

    refreshIcons();
  }

  function renderTermsList() {
    if (!state.terms.length) {
      els.termsList.innerHTML = `<p class="card-hint">No terms added. Add custom terms below or tap Defaults.</p>`;
      return;
    }

    els.termsList.innerHTML = state.terms
      .map(
        (term, idx) => `
      <div class="term-row">
        <span class="term-index">${idx + 1}</span>
        <input
          type="text"
          class="pill-input term-input"
          value="${escapeHTML(term)}"
          data-action="edit-term"
          data-index="${idx}"
          aria-label="Term ${idx + 1}"
        />
        <button
          type="button"
          class="icon-btn icon-btn--danger"
          data-action="remove-term"
          data-index="${idx}"
          title="Delete term"
          aria-label="Delete term ${idx + 1}"
        >
          <i data-lucide="x"></i>
        </button>
      </div>`
      )
      .join('');

    refreshIcons();
  }

  function renderSignaturePreview(role) {
    const isProvider = role === 'provider';
    const dataUrl = isProvider ? state.providerSignDataUrl : state.clientSignDataUrl;
    const previewEl = isProvider ? els.providerSignPreview : els.clientSignPreview;
    const clearBtn = isProvider ? els.clearProviderSignBtn : els.clearClientSignBtn;

    if (dataUrl) {
      previewEl.classList.remove('is-empty');
      previewEl.innerHTML = `<img src="${dataUrl}" alt="${isProvider ? 'Service provider' : 'Client'} signature" />`;
      clearBtn.classList.remove('is-hidden');
    } else {
      previewEl.classList.add('is-empty');
      previewEl.innerHTML = `<span>${isProvider ? 'No digital signature uploaded' : 'Client approval block on PDF'}</span>`;
      clearBtn.classList.add('is-hidden');
    }
  }

  function updatePricingUI() {
    const calc = calculateTotals();
    els.subtotalDisplay.textContent = formatINR(calc.subtotal);
    els.discountAmountDisplay.textContent = `- ${formatINR(calc.discountAmount)}`;
    els.taxAmountDisplay.textContent = `+ ${formatINR(calc.taxAmount)}`;
    els.grandTotalDisplay.textContent = formatINR(calc.grandTotal);
    els.advancePercentLabel.textContent = String(calc.advPct);
    els.remainingPercentLabel.textContent = String(calc.remPct);
    els.remainingPercent.value = String(calc.remPct);
    els.advanceAmountDisplay.textContent = formatINR(calc.advanceAmount);
    els.remainingAmountDisplay.textContent = formatINR(calc.remainingAmount);

    els.heroTotalAmount.textContent = formatINR(calc.grandTotal);
    els.heroAdvanceAmount.textContent = formatINR(calc.advanceAmount);
  }

  /* -------------------- Category Switching -------------------- */
  function selectCategory(newCat) {
    if (!CATEGORY_TEMPLATES[newCat] || state.category === newCat) return;
    const tpl = CATEGORY_TEMPLATES[newCat];

    state.category = newCat;
    state.services = tpl.services.map((s) => ({ id: uid(), title: s.title, amount: s.amount }));
    state.terms = [...tpl.terms];
    state.deliveryTimeline = tpl.defaultTimeline;

    if (newCat === 'app' && (!state.appPlatforms || !state.appPlatforms.length)) {
      state.appPlatforms = [...CATEGORY_TEMPLATES.app.platforms];
    }
    if (newCat === 'video' && !state.videoSpecs) {
      state.videoSpecs = { ...CATEGORY_TEMPLATES.video.specs };
    }

    syncFormFromState();
    saveDraft();
    showToast(`Loaded ${tpl.label} template`);
  }

  /* -------------------- Signature Image Compression -------------------- */
  function handleSignatureFile(file, role) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 480;
        const maxH = 200;
        const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/png');

        if (role === 'provider') {
          state.providerSignDataUrl = compressed;
        } else {
          state.clientSignDataUrl = compressed;
        }
        renderSignaturePreview(role);
        scheduleAutosave();
        showToast('Digital signature uploaded');
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* -------------------- Validation -------------------- */
  function clearValidationErrors() {
    document.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  }

  function validateQuotation() {
    clearValidationErrors();
    const checks = [
      { el: els.quoteNumber, value: state.quoteNumber.trim(), msg: 'Quotation number is required.' },
      { el: els.quoteDate, value: state.quoteDate, msg: 'Quotation date is required.' },
      { el: els.preparedBy, value: state.preparedBy.trim(), msg: 'Please enter Prepared By name.' },
      { el: els.clientName, value: state.clientName.trim(), msg: 'Client name is required.' },
      { el: els.clientPhone, value: state.clientPhone.trim(), msg: 'Client phone number is required.' },
      { el: els.projectName, value: state.projectName.trim(), msg: 'Project name is required.' }
    ];

    for (const check of checks) {
      if (!check.value) {
        check.el.classList.add('is-invalid');
        check.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        check.el.focus({ preventScroll: true });
        showToast(check.msg);
        return false;
      }
    }

    if (state.category === 'app' && (!state.appPlatforms || state.appPlatforms.length === 0)) {
      els.appSpecsSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('Select at least one platform for App Development.');
      return false;
    }

    if (!state.services.length) {
      els.newServiceTitle.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('Add at least one service line item.');
      return false;
    }

    return true;
  }

  /* -------------------- A4 Sheet Builder -------------------- */
  function buildA4Markup(q) {
    const tpl = CATEGORY_TEMPLATES[q.category] || CATEGORY_TEMPLATES.website;
    const calc = calculateTotals(q);

    let specsHtml = '';
    if (q.category === 'app' && q.appPlatforms && q.appPlatforms.length) {
      specsHtml = `
        <div class="a4-specs-strip">
          <strong>Target Platforms:</strong>
          ${q.appPlatforms.map((p) => `<span class="a4-spec-chip">${escapeHTML(p)}</span>`).join('')}
        </div>`;
    } else if (q.category === 'video' && q.videoSpecs) {
      const vs = q.videoSpecs;
      specsHtml = `
        <div class="a4-specs-strip">
          <span class="a4-spec-chip">Type: ${escapeHTML(vs.videoType || 'Custom')}</span>
          <span class="a4-spec-chip">Videos: ${escapeHTML(vs.videoCount ?? 1)}</span>
          <span class="a4-spec-chip">Duration: ${escapeHTML(vs.videoDuration || '—')}</span>
          <span class="a4-spec-chip">Resolution: ${escapeHTML(vs.videoResolution || '1080p')}</span>
          <span class="a4-spec-chip">Revisions: ${escapeHTML(vs.videoRevisions ?? 2)}</span>
        </div>`;
    }

    const servicesRows = (q.services || [])
      .map(
        (srv, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHTML(srv.title || 'Service')}</strong></td>
        <td>${formatINR(srv.amount)}</td>
      </tr>`
      )
      .join('');

    const termsItems = (q.terms || [])
      .filter((t) => t.trim())
      .map((t) => `<li>${escapeHTML(t)}</li>`)
      .join('');

    const providerName = q.providerSignName?.trim() || q.preparedBy?.trim() || 'Service Provider';
    const clientSignLabel = q.clientSignName?.trim() || q.clientName?.trim() || 'Client';

    return `
      <div class="a4-sheet">
        <header class="a4-header">
          <div>
            <span class="a4-badge a4-badge--${tpl.badgeClass}">${escapeHTML(tpl.label)}</span>
            <h1 class="a4-doc-title">QUOTATION</h1>
            <p class="a4-project-name">Project: ${escapeHTML(q.projectName || 'Untitled Project')}</p>
          </div>
          <div class="a4-meta-box">
            <div><strong>Quotation No:</strong> ${escapeHTML(q.quoteNumber)}</div>
            <div><strong>Date:</strong> ${escapeHTML(formatDisplayDate(q.quoteDate))}</div>
            <div><strong>Validity:</strong> ${escapeHTML(q.quotationValidity || 15)} Days</div>
            <div><strong>Delivery:</strong> ${escapeHTML(q.deliveryTimeline || 'As discussed')}</div>
          </div>
        </header>

        <section class="a4-parties">
          <div class="a4-info-card">
            <h4>Prepared By</h4>
            <p><strong>${escapeHTML(q.preparedBy || 'Freelancer / Studio')}</strong></p>
            <p>Category: ${escapeHTML(tpl.label)}</p>
          </div>
          <div class="a4-info-card">
            <h4>Quotation For</h4>
            <p><strong>${escapeHTML(q.clientName || 'Client')}</strong></p>
            <p>Phone: ${escapeHTML(q.clientPhone || '—')}</p>
            ${q.clientEmail ? `<p>Email: ${escapeHTML(q.clientEmail)}</p>` : ''}
          </div>
        </section>

        ${specsHtml}

        <table class="a4-table">
          <thead>
            <tr>
              <th style="width: 48px;">#</th>
              <th>Service Description</th>
              <th style="width: 160px;">Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            ${servicesRows}
          </tbody>
        </table>

        <section class="a4-summary-grid">
          <div class="a4-notes-box">
            <h4>Project Notes</h4>
            <p style="margin: 0; white-space: pre-wrap;">${escapeHTML(q.additionalNotes?.trim() || 'Thank you for the opportunity to submit this proposal. Please review the scope and payment schedule.')}</p>
          </div>

          <div class="a4-totals-box">
            <div class="a4-total-row">
              <span>Subtotal</span>
              <strong>${formatINR(calc.subtotal)}</strong>
            </div>
            ${
              calc.discountAmount > 0
                ? `<div class="a4-total-row">
                    <span>Discount ${q.discountType === 'percent' ? `(${q.discountValue}%)` : ''}</span>
                    <strong>- ${formatINR(calc.discountAmount)}</strong>
                  </div>`
                : ''
            }
            ${
              calc.taxAmount > 0
                ? `<div class="a4-total-row">
                    <span>Tax / GST ${q.taxType === 'percent' ? `(${q.taxValue}%)` : ''}</span>
                    <strong>+ ${formatINR(calc.taxAmount)}</strong>
                  </div>`
                : ''
            }
            <div class="a4-grand-row">
              <span>Total</span>
              <span>${formatINR(calc.grandTotal)}</span>
            </div>
            <div class="a4-split-row">
              <span>Advance (${calc.advPct}%): <strong>${formatINR(calc.advanceAmount)}</strong></span>
              <span>Balance (${calc.remPct}%): <strong>${formatINR(calc.remainingAmount)}</strong></span>
            </div>
          </div>
        </section>

        ${
          termsItems
            ? `<section class="a4-terms-box">
                <h4>Terms &amp; Conditions</h4>
                <ol>${termsItems}</ol>
              </section>`
            : ''
        }

        <footer class="a4-signatures">
          <div class="a4-sign-block">
            <div class="a4-sign-img-wrap">
              ${q.providerSignDataUrl ? `<img src="${q.providerSignDataUrl}" alt="Provider signature" />` : ''}
            </div>
            <strong>${escapeHTML(providerName)}</strong>
            <div>Service Provider Signature</div>
          </div>
          <div class="a4-sign-block">
            <div class="a4-sign-img-wrap">
              ${q.clientSignDataUrl ? `<img src="${q.clientSignDataUrl}" alt="Client signature" />` : ''}
            </div>
            <strong>${escapeHTML(clientSignLabel)}</strong>
            <div>Client Acceptance Signature</div>
          </div>
        </footer>
      </div>
    `;
  }

  function renderPreview(q = state) {
    const markup = buildA4Markup(q);
    els.a4PreviewScaleBox.innerHTML = markup;
    els.a4PrintRoot.innerHTML = markup;
    scaleA4Preview();
  }

  function scaleA4Preview() {
    const viewport = els.a4PreviewViewport;
    const scaleBox = els.a4PreviewScaleBox;
    const sheet = scaleBox.querySelector('.a4-sheet');
    if (!viewport || !sheet) return;

    const availableWidth = viewport.clientWidth;
    if (!availableWidth) return;

    const scale = Math.min(1, availableWidth / 794);
    scaleBox.style.width = '794px';
    scaleBox.style.transform = `scale(${scale})`;
    const scaledHeight = sheet.offsetHeight * scale;
    viewport.style.height = `${Math.ceil(scaledHeight)}px`;
  }

  /* -------------------- Navigation & Views -------------------- */
  function switchView(viewName) {
    els.viewCreate.classList.toggle('is-active', viewName === 'create');
    els.viewPreview.classList.toggle('is-active', viewName === 'preview');
    els.viewHistory.classList.toggle('is-active', viewName === 'history');

    els.navItems.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.view === viewName);
    });

    if (viewName === 'preview') {
      renderPreview(state);
      requestAnimationFrame(scaleA4Preview);
    } else if (viewName === 'history') {
      renderHistory();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* -------------------- Save to History -------------------- */
  function saveCurrentToHistory() {
    const snapshot = JSON.parse(JSON.stringify(state));
    snapshot.updatedAt = new Date().toISOString();

    const idx = historyList.findIndex((item) => item.id === snapshot.id);
    if (idx >= 0) {
      historyList[idx] = snapshot;
    } else {
      historyList.unshift(snapshot);
    }
    persistHistory();
  }

  /* -------------------- PDF Generation & Sharing -------------------- */
  async function generateA4PdfBlob(q = state) {
    els.a4PrintRoot.innerHTML = buildA4Markup(q);
    const sheetEl = els.a4PrintRoot.querySelector('.a4-sheet');

    if (!window.html2canvas || !window.jspdf) {
      throw new Error('PDF libraries unavailable');
    }

    const canvas = await window.html2canvas(sheetEl, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FFFFFF',
      width: 794,
      windowWidth: 794
    });

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const imgHeight = (canvas.height * pageWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 2) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    const safeClient = (q.clientName || 'Client').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
    const filename = `${q.quoteNumber || 'Quotation'}-${safeClient}.pdf`;
    const blob = pdf.output('blob');
    return { pdf, blob, filename };
  }

  async function handleDownloadPdf(q = state) {
    try {
      showToast('Generating A4 PDF...');
      const { pdf, filename } = await generateA4PdfBlob(q);
      pdf.save(filename);
      showToast(`Downloaded ${filename}`);
    } catch (err) {
      console.error(err);
      showToast('Could not build PDF. Opening print dialog as fallback...');
      els.a4PrintRoot.innerHTML = buildA4Markup(q);
      window.print();
    }
  }

  function buildShareSummaryText(q = state) {
    const tpl = CATEGORY_TEMPLATES[q.category] || CATEGORY_TEMPLATES.website;
    const calc = calculateTotals(q);
    const lines = [
      `*QUOTATION: ${q.quoteNumber}*`,
      `Category: ${tpl.label}`,
      `Project: ${q.projectName || 'Project Proposal'}`,
      `Client: ${q.clientName || 'Client'}`,
      `Prepared By: ${q.preparedBy || 'Freelancer'}`,
      '',
      '*Services:*',
      ...(q.services || []).map((s, i) => `${i + 1}. ${s.title} — ${formatINR(s.amount)}`),
      '',
      `Subtotal: ${formatINR(calc.subtotal)}`,
      ...(calc.discountAmount > 0 ? [`Discount: -${formatINR(calc.discountAmount)}`] : []),
      ...(calc.taxAmount > 0 ? [`Tax: +${formatINR(calc.taxAmount)}`] : []),
      `*Grand Total: ${formatINR(calc.grandTotal)}*`,
      `Advance (${calc.advPct}%): ${formatINR(calc.advanceAmount)}`,
      `Remaining (${calc.remPct}%): ${formatINR(calc.remainingAmount)}`,
      `Delivery: ${q.deliveryTimeline || 'As agreed'} | Valid: ${q.quotationValidity || 15} days`
    ];
    return lines.join('\n');
  }

  function handleShareWhatsApp(q = state) {
    const text = encodeURIComponent(buildShareSummaryText(q));
    const digits = String(q.clientPhone || '').replace(/\D/g, '');
    let waUrl = `https://wa.me/?text=${text}`;
    if (digits.length === 10) {
      waUrl = `https://wa.me/91${digits}?text=${text}`;
    } else if (digits.length > 10) {
      waUrl = `https://wa.me/${digits}?text=${text}`;
    }
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  async function handleNativeShare(q = state) {
    const summaryText = buildShareSummaryText(q);
    const title = `Quotation ${q.quoteNumber} — ${q.projectName || 'Proposal'}`;

    if (navigator.share) {
      try {
        const { blob, filename } = await generateA4PdfBlob(q);
        const file = new File([blob], filename, { type: 'application/pdf' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title, text: summaryText, files: [file] });
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }

      try {
        await navigator.share({ title, text: summaryText });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(summaryText);
      showToast('Share summary copied to clipboard!');
    } else {
      showToast('Native sharing is unavailable on this browser.');
    }
  }

  /* -------------------- History View -------------------- */
  function updateHistoryBadge() {
    const count = historyList.length;
    els.navHistoryCount.textContent = String(count);
    els.navHistoryCount.classList.toggle('is-hidden', count === 0);
  }

  function renderHistory() {
    updateHistoryBadge();
    const query = currentSearchQuery.trim().toLowerCase();

    const filtered = historyList.filter((item) => {
      if (currentHistoryFilter !== 'all' && item.category !== currentHistoryFilter) return false;
      if (!query) return true;
      const tpl = CATEGORY_TEMPLATES[item.category];
      const haystack = [
        item.quoteNumber,
        item.clientName,
        item.clientPhone,
        item.projectName,
        item.preparedBy,
        tpl ? tpl.label : ''
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    els.historyCountLabel.textContent = `${historyList.length} quotation${historyList.length === 1 ? '' : 's'} stored offline`;

    if (!filtered.length) {
      els.historyList.innerHTML = `
        <div class="empty-state">
          <h3 class="card-title">No quotations found</h3>
          <p class="card-hint">${historyList.length ? 'Try another search term or category filter.' : 'Create and generate a quotation to see it saved here.'}</p>
        </div>`;
      return;
    }

    els.historyList.innerHTML = filtered
      .map((item) => {
        const tpl = CATEGORY_TEMPLATES[item.category] || CATEGORY_TEMPLATES.website;
        const calc = calculateTotals(item);
        return `
        <article class="history-card" data-history-id="${escapeHTML(item.id)}">
          <div class="history-card-top">
            <div>
              <span class="pill-tag pill-tag--${tpl.badgeClass}">${escapeHTML(tpl.label)}</span>
              <h3 class="card-title mt-xs">${escapeHTML(item.projectName || 'Untitled Project')}</h3>
            </div>
            <div class="history-total">${formatINR(calc.grandTotal)}</div>
          </div>

          <div class="history-meta">
            <span><strong>${escapeHTML(item.quoteNumber)}</strong></span>
            <span>Client: ${escapeHTML(item.clientName || '—')}</span>
            <span>Date: ${escapeHTML(formatDisplayDate(item.quoteDate))}</span>
          </div>

          <div class="history-actions">
            <button type="button" class="pill-btn pill-btn--dark pill-btn--sm" data-haction="preview" data-id="${escapeHTML(item.id)}">
              <i data-lucide="eye"></i><span>Preview</span>
            </button>
            <button type="button" class="pill-btn pill-btn--outline pill-btn--sm" data-haction="edit" data-id="${escapeHTML(item.id)}">
              <i data-lucide="pencil"></i><span>Edit</span>
            </button>
            <button type="button" class="pill-btn pill-btn--outline pill-btn--sm" data-haction="duplicate" data-id="${escapeHTML(item.id)}">
              <i data-lucide="copy"></i><span>Duplicate</span>
            </button>
            <button type="button" class="pill-btn pill-btn--outline pill-btn--sm" data-haction="pdf" data-id="${escapeHTML(item.id)}">
              <i data-lucide="download"></i><span>PDF</span>
            </button>
            <button type="button" class="icon-btn icon-btn--danger" data-haction="delete" data-id="${escapeHTML(item.id)}" title="Delete quotation" aria-label="Delete quotation">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </article>`;
      })
      .join('');

    refreshIcons();
  }

  /* -------------------- Reset Form -------------------- */
  function resetToFreshQuotation(skipConfirm = false) {
    if (!skipConfirm && !window.confirm('Reset the form and start a fresh quotation?')) {
      return;
    }
    const preservedPreparedBy = state.preparedBy || '';
    const preservedSignName = state.providerSignName || '';
    const preservedSignImg = state.providerSignDataUrl || '';

    state = createDefaultQuotation(state.category);
    state.preparedBy = preservedPreparedBy;
    state.providerSignName = preservedSignName;
    state.providerSignDataUrl = preservedSignImg;

    clearValidationErrors();
    syncFormFromState();
    saveDraft();
    switchView('create');
    showToast('Started a fresh quotation');
  }

  /* -------------------- Event Binding -------------------- */
  function bindEvents() {
    // Bottom Navigation
    els.navItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.dataset.view);
      });
    });

    // Category selection
    els.categoryCards.forEach((card) => {
      card.addEventListener('click', () => selectCategory(card.dataset.category));
    });

    // Basic info inputs
    const bindInput = (el, key, isNumber = false) => {
      el.addEventListener('input', () => {
        el.classList.remove('is-invalid');
        state[key] = isNumber ? Number(el.value) || 0 : el.value;
        if (key === 'quoteNumber') {
          els.heroQuoteNumber.textContent = state.quoteNumber || 'DRAFT';
        }
        scheduleAutosave();
      });
    };

    bindInput(els.quoteNumber, 'quoteNumber');
    bindInput(els.quoteDate, 'quoteDate');
    bindInput(els.preparedBy, 'preparedBy');
    bindInput(els.clientName, 'clientName');
    bindInput(els.clientPhone, 'clientPhone');
    bindInput(els.clientEmail, 'clientEmail');
    bindInput(els.projectName, 'projectName');
    bindInput(els.deliveryTimeline, 'deliveryTimeline');
    bindInput(els.quotationValidity, 'quotationValidity', true);
    bindInput(els.additionalNotes, 'additionalNotes');
    bindInput(els.providerSignName, 'providerSignName');
    bindInput(els.clientSignName, 'clientSignName');

    els.regenQuoteNumBtn.addEventListener('click', () => {
      state.quoteNumber = generateQuoteNumber();
      els.quoteNumber.value = state.quoteNumber;
      els.heroQuoteNumber.textContent = state.quoteNumber;
      scheduleAutosave();
      showToast(`Generated ${state.quoteNumber}`);
    });

    // App platforms
    els.platformChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const platform = chip.dataset.platform;
        const list = state.appPlatforms || [];
        if (list.includes(platform)) {
          state.appPlatforms = list.filter((p) => p !== platform);
        } else {
          state.appPlatforms = [...list, platform];
        }
        chip.classList.toggle('is-selected', state.appPlatforms.includes(platform));
        scheduleAutosave();
      });
    });

    // Video specs
    const bindVideoSpec = (el, key, isNum = false) => {
      el.addEventListener('input', () => {
        if (!state.videoSpecs) state.videoSpecs = { ...CATEGORY_TEMPLATES.video.specs };
        state.videoSpecs[key] = isNum ? Math.max(0, Number(el.value) || 0) : el.value;
        scheduleAutosave();
      });
    };
    bindVideoSpec(els.videoType, 'videoType');
    bindVideoSpec(els.videoCount, 'videoCount', true);
    bindVideoSpec(els.videoDuration, 'videoDuration');
    bindVideoSpec(els.videoResolution, 'videoResolution');
    bindVideoSpec(els.videoRevisions, 'videoRevisions', true);

    // Services list delegation
    els.servicesList.addEventListener('input', (e) => {
      const target = e.target;
      const idx = Number(target.dataset.index);
      if (Number.isNaN(idx) || !state.services[idx]) return;

      if (target.dataset.action === 'edit-service-title') {
        state.services[idx].title = target.value;
      } else if (target.dataset.action === 'edit-service-amount') {
        state.services[idx].amount = Math.max(0, Number(target.value) || 0);
        updatePricingUI();
      }
      scheduleAutosave();
    });

    els.servicesList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="remove-service"]');
      if (!btn) return;
      const idx = Number(btn.dataset.index);
      state.services.splice(idx, 1);
      renderServicesList();
      updatePricingUI();
      scheduleAutosave();
    });

    // Add custom service
    const addCustomService = () => {
      const title = els.newServiceTitle.value.trim();
      const amount = Math.max(0, Number(els.newServiceAmount.value) || 0);
      if (!title) {
        els.newServiceTitle.focus();
        showToast('Enter a service name first.');
        return;
      }
      state.services.push({ id: uid(), title, amount });
      els.newServiceTitle.value = '';
      els.newServiceAmount.value = '';
      renderServicesList();
      updatePricingUI();
      scheduleAutosave();
    };

    els.addServiceBtn.addEventListener('click', addCustomService);
    els.newServiceAmount.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustomService();
      }
    });

    els.resetTemplateServicesBtn.addEventListener('click', () => {
      const tpl = CATEGORY_TEMPLATES[state.category];
      state.services = tpl.services.map((s) => ({ id: uid(), title: s.title, amount: s.amount }));
      renderServicesList();
      updatePricingUI();
      scheduleAutosave();
      showToast('Restored default services');
    });

    // Pricing controls (discount, tax, advance %)
    els.discountValue.addEventListener('input', () => {
      state.discountValue = Math.max(0, Number(els.discountValue.value) || 0);
      updatePricingUI();
      scheduleAutosave();
    });

    els.taxValue.addEventListener('input', () => {
      state.taxValue = Math.max(0, Number(els.taxValue.value) || 0);
      updatePricingUI();
      scheduleAutosave();
    });

    els.discountTypeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.discountType = btn.dataset.discountType;
        els.discountTypeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        updatePricingUI();
        scheduleAutosave();
      });
    });

    els.taxTypeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.taxType = btn.dataset.taxType;
        els.taxTypeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        updatePricingUI();
        scheduleAutosave();
      });
    });

    els.advancePercent.addEventListener('input', () => {
      let val = Number(els.advancePercent.value);
      if (Number.isNaN(val)) val = 0;
      val = Math.min(100, Math.max(0, val));
      state.advancePercent = val;
      updatePricingUI();
      scheduleAutosave();
    });

    // Terms & Conditions delegation
    els.termsList.addEventListener('input', (e) => {
      const target = e.target;
      if (target.dataset.action !== 'edit-term') return;
      const idx = Number(target.dataset.index);
      if (!Number.isNaN(idx)) {
        state.terms[idx] = target.value;
        scheduleAutosave();
      }
    });

    els.termsList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action="remove-term"]');
      if (!btn) return;
      const idx = Number(btn.dataset.index);
      state.terms.splice(idx, 1);
      renderTermsList();
      scheduleAutosave();
    });

    const addCustomTerm = () => {
      const term = els.newTermInput.value.trim();
      if (!term) {
        els.newTermInput.focus();
        return;
      }
      state.terms.push(term);
      els.newTermInput.value = '';
      renderTermsList();
      scheduleAutosave();
    };

    els.addTermBtn.addEventListener('click', addCustomTerm);
    els.newTermInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustomTerm();
      }
    });

    els.resetTermsBtn.addEventListener('click', () => {
      state.terms = [...CATEGORY_TEMPLATES[state.category].terms];
      renderTermsList();
      scheduleAutosave();
      showToast('Restored default terms');
    });

    // Signatures
    els.providerSignUpload.addEventListener('change', (e) => {
      handleSignatureFile(e.target.files[0], 'provider');
      e.target.value = '';
    });

    els.clientSignUpload.addEventListener('change', (e) => {
      handleSignatureFile(e.target.files[0], 'client');
      e.target.value = '';
    });

    els.clearProviderSignBtn.addEventListener('click', () => {
      state.providerSignDataUrl = '';
      renderSignaturePreview('provider');
      scheduleAutosave();
    });

    els.clearClientSignBtn.addEventListener('click', () => {
      state.clientSignDataUrl = '';
      renderSignaturePreview('client');
      scheduleAutosave();
    });

    // Generate & Preview
    els.generateQuoteBtn.addEventListener('click', () => {
      if (!validateQuotation()) return;
      saveDraft();
      saveCurrentToHistory();
      switchView('preview');
      showToast('Quotation generated & saved!');
    });

    els.backToEditBtn.addEventListener('click', () => switchView('create'));
    els.downloadPdfBtn.addEventListener('click', () => handleDownloadPdf(state));
    els.shareWhatsappBtn.addEventListener('click', () => handleShareWhatsApp(state));
    els.nativeShareBtn.addEventListener('click', () => handleNativeShare(state));
    els.printQuoteBtn.addEventListener('click', () => {
      els.a4PrintRoot.innerHTML = buildA4Markup(state);
      window.print();
    });

    window.addEventListener('beforeprint', () => {
      els.a4PrintRoot.innerHTML = buildA4Markup(state);
    });

    // Reset
    els.headerResetBtn.addEventListener('click', () => resetToFreshQuotation(false));
    els.newQuoteFromHistoryBtn.addEventListener('click', () => resetToFreshQuotation(true));

    // History Search & Filters
    els.historySearchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      renderHistory();
    });

    els.filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        currentHistoryFilter = pill.dataset.filter;
        els.filterPills.forEach((p) => p.classList.toggle('is-active', p === pill));
        renderHistory();
      });
    });

    els.historyList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-haction]');
      if (!btn) return;
      const action = btn.dataset.haction;
      const id = btn.dataset.id;
      const target = historyList.find((item) => item.id === id);
      if (!target) return;

      if (action === 'preview') {
        state = JSON.parse(JSON.stringify(target));
        syncFormFromState();
        saveDraft();
        switchView('preview');
      } else if (action === 'edit') {
        state = JSON.parse(JSON.stringify(target));
        syncFormFromState();
        saveDraft();
        switchView('create');
        showToast(`Editing ${target.quoteNumber}`);
      } else if (action === 'duplicate') {
        const copy = JSON.parse(JSON.stringify(target));
        copy.id = uid();
        copy.quoteNumber = generateQuoteNumber();
        copy.quoteDate = todayISO();
        copy.projectName = `${copy.projectName || 'Project'} (Copy)`;
        copy.updatedAt = new Date().toISOString();
        historyList.unshift(copy);
        persistHistory();
        state = JSON.parse(JSON.stringify(copy));
        syncFormFromState();
        saveDraft();
        renderHistory();
        showToast(`Duplicated as ${copy.quoteNumber}`);
      } else if (action === 'pdf') {
        handleDownloadPdf(target);
      } else if (action === 'delete') {
        if (!window.confirm(`Delete quotation ${target.quoteNumber}?`)) return;
        historyList = historyList.filter((item) => item.id !== id);
        persistHistory();
        renderHistory();
        showToast('Quotation deleted');
      }
    });

    window.addEventListener('resize', scaleA4Preview);
  }

  /* -------------------- Bootstrap -------------------- */
  function init() {
    const draft = loadDraft();
    if (draft) {
      state = draft;
    }
    bindEvents();
    syncFormFromState();
    updateHistoryBadge();
    refreshIcons();

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})();
