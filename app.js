/* ==========================================================================
   MoMo · Hoàn Tiền Mua Sắm — Hardened Deal-Safe MVP v6 (Post-QA Edition)
   - Fixes all 5 Critical + 5 Medium + 6 Minor + UI/UX QA findings:
     1) Accurate 5-step timeline (relative timestamps, COD delivery rule, 48H advance vs 60–120d final)
     2) 3-state verdict (Đủ điều kiện / Đủ điều kiện nếu… / Không đủ điều kiện), no URL price guessing
     3) Live voucher recalculation in simulated checkout + honest "Mô phỏng" labels
     4) Zero-noise initial test data (opt-in sync, Control isolation, single-submit dispute, clean Reset)
     5) Real brand/MoMo SVGs, VN comma decimals, chronological history, 44px touch targets & mobile test menu
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'momo_htms_native_v7';
  const SPLASH_SEEN_KEY = 'momo_htms_splash_seen_v7';
  const DEFAULT_SYNC_CHANNEL = 'momo-htms-thong26';
  const RATE_MIN = 0.025;
  const RATE_MAX = 0.066;
  const RATE_CAP = 10400;
  const MONTHLY_FAST48H_CAP = 100000;
  const RATE_TEXT = '2,5% – 6,6% giá thực trả (tối đa 10.400đ/đơn · số thực tế có thể khác ước tính)';

  const vnd = (n) => Math.round(n || 0).toLocaleString('vi-VN') + 'đ';
  const formatRangeText = (minAmt, maxAmt) => {
    if (!maxAmt || maxAmt <= 0) return '0đ';
    if (minAmt >= maxAmt) return `Tối đa ${vnd(maxAmt)}`;
    return `${vnd(minAmt)} – ${vnd(maxAmt)}`;
  };
  const cbBucket = (n) => (n <= 0 ? '0' : n < 5000 ? '<5k' : n < 20000 ? '5k-20k' : '20k+');
  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  function calcCashbackRange(netAmount) {
    if (!netAmount || netAmount <= 0) return { estMin: 0, estMax: 0, estMid: 0 };
    const estMin = Math.min(RATE_CAP, Math.round(netAmount * RATE_MIN));
    const estMax = Math.min(RATE_CAP, Math.round(netAmount * RATE_MAX));
    const estMid = Math.round((estMin + estMax) / 2);
    return { estMin, estMax, estMid };
  }

  function pad2(x) {
    return String(x).padStart(2, '0');
  }
  function formatDateTime(ms) {
    const d = new Date(ms);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())} - ${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
  }
  function formatShortTime(ms) {
    const d = new Date(ms);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())} · ${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
  }
  function timeHHMM(ms = Date.now()) {
    const d = new Date(ms);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function destLabel() {
    return S.autoTui ? 'Túi Thần Tài (Ví MoMo)' : 'Ví MoMo';
  }

  let swRegistration = null;
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          swRegistration = reg;
        })
        .catch(() => {});
    });
    navigator.serviceWorker.addEventListener('message', (event) => {
      const msg = event.data || {};
      if (msg.type === 'OPEN_ORDER' && msg.orderId && window.App) {
        window.App.openOrderDetail(msg.orderId);
      }
    });
  }

  /* ================= REAL OS NOTIFICATION ENGINE ================= */
  function getNativeNotifPermission() {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission;
  }

  function fireNativeOSNotification(title, body, orderId = null, tag = 'momo-htms-push') {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;
    try {
      if (swRegistration && swRegistration.active) {
        swRegistration.active.postMessage({ type: 'SHOW_NOTIFICATION', title, body, orderId, tag });
        return true;
      }
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'SHOW_NOTIFICATION', title, body, orderId, tag });
        return true;
      }
      const n = new Notification(title, { body, icon: './icon-512.png', tag });
      n.onclick = () => {
        window.focus();
        if (orderId && window.App) window.App.openOrderDetail(orderId);
      };
      return true;
    } catch (_) {
      return false;
    }
  }

  /* ================= REAL BRAND VECTOR LOGOS ================= */
  const BRAND_SVG = {
    shopee: (size = 46) => `
      <svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="#EE4D2D"/>
        <path d="M18.5 16.5C18.5 13.46 20.96 11 24 11C27.04 11 29.5 13.46 29.5 16.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M13 17.5C13 16.67 13.67 16 14.5 16H33.5C34.33 16 35 16.67 35 17.5L33.8 34.8C33.7 36.05 32.66 37 31.4 37H16.6C15.34 37 14.3 36.05 14.2 34.8L13 17.5Z" fill="#fff"/>
        <path d="M27.3 23.1C27.1 21.8 25.8 21.1 24.1 21.1C22.4 21.1 21.2 21.9 21.2 23.1C21.2 24.2 22.1 24.8 24.2 25.3L25.2 25.5C27.6 26.1 28.9 27.2 28.9 29.2C28.9 31.6 26.9 33.1 24 33.1C21.1 33.1 19.2 31.7 19 29.4H21.2C21.4 30.6 22.5 31.3 24.1 31.3C25.7 31.3 26.8 30.5 26.8 29.4C26.8 28.3 26 27.7 23.9 27.2L22.8 26.9C20.6 26.4 19.2 25.3 19.2 23.3C19.2 21 21.2 19.4 24.1 19.4C26.9 19.4 28.7 20.8 29 23.1H27.3Z" fill="#EE4D2D"/>
      </svg>`,
    tiktok: (size = 46) => `
      <svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="#111111"/>
        <path d="M26.8 14.2C28 16.4 30.1 17.8 32.5 18V21.7C30.4 21.6 28.5 20.9 26.9 19.7V28.3C26.9 32.8 23.2 36.2 18.7 35.8C15.1 35.5 12.4 32.4 12.5 28.8C12.6 24.9 15.8 21.9 19.7 22.1V25.9C17.9 25.7 16.3 27.1 16.3 28.9C16.3 30.6 17.7 32 19.4 32C21.2 32 22.7 30.6 22.7 28.7V13H26.8V14.2Z" fill="#25F4EE" transform="translate(-1.2 -1)"/>
        <path d="M26.8 14.2C28 16.4 30.1 17.8 32.5 18V21.7C30.4 21.6 28.5 20.9 26.9 19.7V28.3C26.9 32.8 23.2 36.2 18.7 35.8C15.1 35.5 12.4 32.4 12.5 28.8C12.6 24.9 15.8 21.9 19.7 22.1V25.9C17.9 25.7 16.3 27.1 16.3 28.9C16.3 30.6 17.7 32 19.4 32C21.2 32 22.7 30.6 22.7 28.7V13H26.8V14.2Z" fill="#FE2C55" transform="translate(1.2 1)"/>
        <path d="M26.8 14.2C28 16.4 30.1 17.8 32.5 18V21.7C30.4 21.6 28.5 20.9 26.9 19.7V28.3C26.9 32.8 23.2 36.2 18.7 35.8C15.1 35.5 12.4 32.4 12.5 28.8C12.6 24.9 15.8 21.9 19.7 22.1V25.9C17.9 25.7 16.3 27.1 16.3 28.9C16.3 30.6 17.7 32 19.4 32C21.2 32 22.7 30.6 22.7 28.7V13H26.8V14.2Z" fill="#FFFFFF"/>
      </svg>`,
    lazada: (size = 46) => `
      <svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id="lazBg" x1="0" y1="0" x2="48" y2="48"><stop stop-color="#0F146D"/><stop offset="1" stop-color="#1E1B8F"/></linearGradient>
          <linearGradient id="lazH1" x1="10" y1="14" x2="38" y2="36"><stop stop-color="#FF6B00"/><stop offset="0.5" stop-color="#FF1E7E"/><stop offset="1" stop-color="#9B1BFF"/></linearGradient>
        </defs>
        <rect width="48" height="48" rx="12" fill="url(#lazBg)"/>
        <path d="M24 36.5L11.5 29.2V18.8L17.5 15.2L24 19L30.5 15.2L36.5 18.8V29.2L24 36.5Z" fill="url(#lazH1)"/>
        <path d="M24 26.5L11.5 18.8L17.5 15.2L24 19L30.5 15.2L36.5 18.8L24 26.5Z" fill="rgba(255,255,255,0.22)"/>
      </svg>`,
    tiki: (size = 46) => `
      <svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="#1A94FF"/>
        <text x="24" y="27" text-anchor="middle" fill="#fff" font-size="14" font-weight="900" font-family="-apple-system, sans-serif" letter-spacing="0.5">TIKI</text>
        <path d="M16 32.5C19.5 35.5 28.5 35.5 32 32.5" stroke="#FFE818" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`,
    beauty: (size = 46) => `
      <svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="#18181B"/>
        <rect x="7" y="7" width="34" height="34" rx="7" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
        <text x="24" y="23" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800" font-family="-apple-system, sans-serif" letter-spacing="1.2">BEAUTY</text>
        <text x="24" y="34" text-anchor="middle" fill="#F472B6" font-size="9.5" font-weight="800" font-family="-apple-system, sans-serif" letter-spacing="1.8">BOX</text>
      </svg>`,
    vascara: (size = 46) => `
      <svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="#D81B60"/>
        <path d="M14 15L24 34L34 15H29.4L24 25.8L18.6 15H14Z" fill="#fff"/>
      </svg>`,
    gift: (size = 38) => `
      <svg width="${size}" height="${size}" viewBox="0 0 40 40" fill="none">
        <rect width="40" height="40" rx="10" fill="#FDF2F8"/>
        <rect x="9" y="17" width="22" height="14" rx="2.5" fill="#F9A8D4" stroke="#D82D8B" stroke-width="1.6"/>
        <rect x="7.5" y="13" width="25" height="5" rx="2" fill="#F472B6" stroke="#D82D8B" stroke-width="1.6"/>
        <path d="M20 13V31" stroke="#D82D8B" stroke-width="2"/>
        <path d="M20 13C17.5 13 15 11.5 15 9.5C15 8.1 16.3 7.5 17.6 8.3L20 10.5L22.4 8.3C23.7 7.5 25 8.1 25 9.5C25 11.5 22.5 13 20 13Z" stroke="#D82D8B" stroke-width="1.6" fill="#FCE7F3"/>
      </svg>`,
    genericLink: (size = 38) => `
      <svg width="${size}" height="${size}" viewBox="0 0 40 40" fill="none">
        <rect width="40" height="40" rx="10" fill="#F1F5F9"/>
        <path d="M17.5 22.5a4.5 4.5 0 006.36.45l2.5-2.5a4.5 4.5 0 00-6.36-6.36l-1.4 1.4" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M22.5 17.5a4.5 4.5 0 00-6.36-.45l-2.5 2.5a4.5 4.5 0 006.36 6.36l1.4-1.4" stroke="#64748B" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`,
  };

  /* ================= REAL MOMO UI STROKE/DUOTONE ICONS ================= */
  const ICO = {
    tabHome: (active) => `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="${active ? '#d82d8b' : '#64748b'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 001 1h4.5v-6h3v6H18a1 1 0 001-1V9.5"/></svg>`,
    tabSearch: (active) => `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="${active ? '#d82d8b' : '#64748b'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>`,
    tabBook: (active) => `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="${active ? '#d82d8b' : '#64748b'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 014.5 3H12v17H4.5A2.5 2.5 0 012 17.5v-12z"/><path d="M22 5.5A2.5 2.5 0 0019.5 3H12v17h7.5a2.5 2.5 0 002.5-2.5v-12z"/><path d="M16 9h.01M16 12v4"/></svg>`,
    tabHistory: (active) => `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="${active ? '#d82d8b' : '#64748b'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 103-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>`,
    tabUtils: (active) => `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="${active ? '#d82d8b' : '#64748b'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>`,
    eye: (hidden) => hidden
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0112 20c-7 0-11-8-11-8a21.77 21.77 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a21.8 21.8 0 01-2.16 3.19"/><path d="M1 1l22 22"/></svg>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    syncIcon: () => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 01-9 9 9.75 9.75 0 01-6.74-2.74L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 019-9 9.75 9.75 0 016.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`,
    headset: () => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-1a8 8 0 0116 0v1"/><rect x="2" y="13" width="4" height="6" rx="2"/><rect x="18" y="13" width="4" height="6" rx="2"/><path d="M20 19a3 3 0 01-3 3h-3"/></svg>`,
    homeOutline: () => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 001 1h12a1 1 0 001-1V9.5"/></svg>`,
    bell: () => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>`,
    searchSm: () => `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>`,
    linkSm: () => `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d82d8b" stroke-width="2.1" stroke-linecap="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>`,
    copyPink: () => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d82d8b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>`,
    fast48h: () => `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 11-2.6-6.3"/><path d="M21 3v5h-5"/><text x="12" y="15.5" text-anchor="middle" fill="#15803d" stroke="none" font-size="10.5" font-weight="800" font-family="-apple-system, sans-serif">₫</text></svg>`,
    tuiPouch: () => `<span class="tui-ico-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M8 7l2-3h4l2 3" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/><path d="M6 15c0-4 2.5-7 6-7s6 3 6 7a5 5 0 01-5 5h-2a5 5 0 01-5-5z" fill="#FDE047"/><circle cx="12" cy="14" r="2.2" fill="#DC2626"/></svg></span>`,
    qr: () => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h6"/></svg>`,
    transfer: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d82d8b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10l5-5 5 5"/><path d="M12 5v14"/><path d="M17 14l-5 5-5-5"/></svg>`,
    bank: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M2 20h20M12 3l9 5H3l9-5z"/></svg>`,
    bill: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/></svg>`,
    phone: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/></svg>`,
    data: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2" stroke-linecap="round"><path d="M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01"/></svg>`,
    wallet: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9333ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M16 12h5"/></svg>`,
    ticket: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v3a2 2 0 100 4v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 100-4V7z"/></svg>`,
    htmsBag: (size = 24) => `
      <svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none">
        <path d="M11 12V9.5C11 6.46 13.46 4 16.5 4H19.5C22.54 4 25 6.46 25 9.5V12" stroke="#15803D" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="6" y="11" width="24" height="20" rx="5.5" fill="#DCFCE7" stroke="#15803D" stroke-width="2.4"/>
        <circle cx="24" cy="24" r="7.5" fill="#15803D" stroke="#fff" stroke-width="1.8"/>
        <text x="24" y="27.3" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800" font-family="-apple-system, sans-serif">₫</text>
      </svg>`,
    splashHero: () => `
      <svg width="158" height="136" viewBox="0 0 210 180" fill="none">
        <defs>
          <linearGradient id="gBagDS" x1="30" y1="25" x2="175" y2="160" gradientUnits="userSpaceOnUse">
            <stop stop-color="#D82D8B"/><stop offset="1" stop-color="#A50064"/>
          </linearGradient>
        </defs>
        <circle cx="105" cy="94" r="64" fill="rgba(255,255,255,0.68)"/>
        <path d="M74 62C74 44 87 30 105 30C123 30 136 44 136 62" stroke="#A50064" stroke-width="7.5" stroke-linecap="round"/>
        <rect x="52" y="58" width="106" height="90" rx="20" fill="url(#gBagDS)"/>
        <rect x="60" y="66" width="90" height="74" rx="14" fill="rgba(255,255,255,0.12)"/>
        <text x="105" y="96" text-anchor="middle" fill="#fff" font-size="13.5" font-weight="800" font-family="-apple-system, sans-serif">HOÀN TIỀN</text>
        <text x="105" y="116" text-anchor="middle" fill="#FDE047" font-size="13" font-weight="800" font-family="-apple-system, sans-serif">BIẾT CHẮC</text>
        <circle cx="160" cy="139" r="20" fill="#15803D" stroke="#fff" stroke-width="3.5"/>
        <path d="M152 139L158 145L169 133" stroke="#fff" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
    emptyBox: () => `
      <svg width="86" height="86" viewBox="0 0 100 100" fill="none">
        <rect x="18" y="42" width="64" height="44" rx="5" fill="#FDF2F8" stroke="#D82D8B" stroke-width="2.2"/>
        <path d="M18 42L27 28H73L82 42" fill="#FCE7F3" stroke="#D82D8B" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="42" y="51" width="16" height="5" rx="2.5" fill="#F472B6" stroke="#D82D8B" stroke-width="1.4"/>
        <path d="M35 42C36 22 50 18 53 32C55 42 66 36 74 20" stroke="#9333EA" stroke-width="2.2" stroke-dasharray="3.5 4.5" stroke-linecap="round"/>
      </svg>`,
  };

  /* ================= DEMO SCENARIOS (UNIFIED 2,5%–6,6% · 30 PHÚT · NO UNVERIFIED CLAIMS) ================= */
  const valid300Calc = calcCashbackRange(270000);
  const SCENARIOS = {
    valid_300k: {
      key: 'valid_300k',
      isRealUrl: false,
      verdict: 'warn', // Conditional until user keeps the 3 rules ("Đủ điều kiện nếu…")
      verdictTitle: 'ĐỦ ĐIỀU KIỆN NẾU GIỮ 3 LƯU Ý',
      verdictDesc: 'Link sản phẩm Shopee hợp lệ · Tạm ứng 48H sau giao hàng, chốt sau 60–120 ngày.',
      platform: 'Shopee',
      title: 'Áo Khoác Cardigan Len Form Rộng · Mall',
      price: 300000,
      voucherDiscount: 30000,
      netPrice: 270000,
      estMin: valid300Calc.estMin,
      estMax: valid300Calc.estMax,
      estMid: valid300Calc.estMid,
      rateMin: RATE_MIN,
      rateMax: RATE_MAX,
      rateLabel: RATE_TEXT,
      url: 'https://shopee.vn/Ao-Khoac-Cardigan-Len-Mall-i.123.001',
      fast48h: true,
      rules: [
        { state: 'pass', text: 'Tài khoản MoMo đã định danh (eKYC)' },
        { state: 'pass', text: 'Link sản phẩm Shopee hợp lệ · Giữ được voucher shop -30.000đ' },
        { state: 'info', text: 'Cần giữ: Giỏ trống trước khi mở · Thanh toán trong 30 phút · Không qua Live/Video' },
      ],
    },
    cart_1m: {
      key: 'cart_1m',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'KHÔNG ĐỦ ĐIỀU KIỆN · HÀNG ĐÃ THÊM SẴN VÀO GIỎ',
      verdictDesc: 'Sản phẩm đã thêm sẵn vào giỏ Shopee trước khi mở từ MoMo không gắn được phiên hoàn tiền (0đ).',
      platform: 'Shopee',
      title: 'Giỏ có sẵn 4 món từ trước (1tr · Mã -25%)',
      price: 1000000,
      voucherDiscount: 250000,
      netPrice: 750000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ · Phải để giỏ trống trước khi mở Shopee từ MoMo',
      url: 'https://shopee.vn/cart',
      fast48h: false,
      fixGuideTitle: 'Cách để đơn này được hoàn tiền',
      fixGuideSteps: [
        'Xóa các món khỏi giỏ cũ (để giỏ trống hoàn toàn), sau đó mở lại Shopee từ MoMo.',
        'Thêm lại sản phẩm vào giỏ trong cùng phiên và thanh toán trong 30 phút (mua nhiều shop sẽ tách thành từng đơn theo shop, mỗi đơn tối đa 10.400đ).',
        'Lưu ý: Nếu bỏ ra thêm lại làm mất mã -25% (-250.000đ), bạn nên ưu tiên giữ mã giảm Shopee vì lớn hơn nhiều so với trần hoàn 10.400đ/đơn.',
      ],
      rules: [
        { state: 'fail', text: 'Chưa đạt: Các sản phẩm này đã nằm sẵn trong giỏ trước khi mở từ MoMo' },
        { state: 'info', text: 'Nhiều shop trong cùng phiên: Nếu để giỏ trống rồi mở mới từ MoMo và thêm lại, Shopee tách từng đơn theo shop (tối đa 10.400đ/đơn)' },
        { state: 'info', text: 'So sánh nhanh: Mã -25% (-250.000đ) lớn hơn nhiều so với trần hoàn 10.400đ/đơn' },
      ],
    },
    flash_live: {
      key: 'flash_live',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'KHÔNG ĐỦ ĐIỀU KIỆN · NGUỒN LIVE / VIDEO / FLASH SALE',
      verdictDesc: 'Kênh Shopee Live, Shopee Video và Flash Sale không nằm trong danh mục hoàn tiền.',
      platform: 'Shopee',
      title: '[LIVE / VIDEO] Tai Nghe Bluetooth Chống Ồn',
      price: 199000,
      voucherDiscount: 80000,
      netPrice: 119000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ · Kênh loại trừ theo chính sách đối tác Shopee',
      url: 'https://shopee.vn/live/tai-nghe-i.555.003',
      fast48h: false,
      fixGuideTitle: 'Cách mua sản phẩm này để được hoàn tiền',
      fixGuideSteps: [
        'Thoát khỏi màn hình Shopee Live / Shopee Video.',
        'Tìm trực tiếp tên sản phẩm trên thanh tìm kiếm Shopee (trang sản phẩm thường) rồi sao chép link dán lại vào MoMo.',
        'Lưu ý: Nếu giá ưu đãi chỉ có trong Live/Video, bạn có thể cân nhắc mua trực tiếp trên kênh đó.',
      ],
      rules: [
        { state: 'fail', text: 'Chưa đạt: Đơn xuất phát từ Shopee Live / Video / Flash Sale (0đ)' },
        { state: 'info', text: 'Cách đổi sang hợp lệ: Mở từ trang sản phẩm thường thay vì Live/Video' },
      ],
    },
  };

  /* ================= REAL SHOPEE URL VERIFIER (NO FAKE PRICE GUESSING!) ================= */
  function extractExplicitPriceFromNonUrlText(textWithoutUrl) {
    if (!textWithoutUrl) return null;
    const mFull = textWithoutUrl.match(/(?:₫|vnđ|vnd|giá)\s*(\d{1,3}(?:[.,]\d{3})+)\s*(?:đ|₫|vnđ|vnd)?/i)
      || textWithoutUrl.match(/(\d{1,3}(?:[.,]\d{3})+)\s*(?:đ|₫|vnđ|vnd)/i);
    if (mFull) {
      const num = parseInt(mFull[1].replace(/[.,]/g, ''), 10);
      if (num >= 1000 && num <= 200000000) return num;
    }
    return null;
  }

  function decodeShopeeSlugTitle(pathname) {
    const cleaned = pathname.replace(/^\/+|\/+$/g, '');
    const m = cleaned.match(/^(.+)-i\.(\d+)\.(\d+)$/i);
    if (m) {
      let rawSlug = m[1];
      try { rawSlug = decodeURIComponent(rawSlug); } catch (_) {}
      return { title: rawSlug.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80), shopId: m[2], itemId: m[3] };
    }
    const mProd = cleaned.match(/^product\/(\d+)\/(\d+)/i);
    if (mProd) return { title: null, shopId: mProd[1], itemId: mProd[2] };
    return { title: null, shopId: null, itemId: null };
  }

  function verifyRealShopeeInput(rawInput, overridePrice = null, viaShareSource = null) {
    const raw = (rawInput || '').trim();
    const urlMatch = raw.match(/https?:\/\/[^\s<>"']+/i);
    let cleanUrl = urlMatch ? urlMatch[0].replace(/[.,!?;)\]]+$/, '') : '';
    if (!cleanUrl && /(shopee\.vn|shp\.ee|shope\.ee|tiktok\.com)/i.test(raw)) {
      const mNoProto = raw.match(/([a-z0-9.-]*(?:shopee\.vn|shp\.ee|shope\.ee|tiktok\.com)[^\s<>"']*)/i);
      if (mNoProto) cleanUrl = 'https://' + mNoProto[1];
    }

    let parsedUrl = null;
    try { if (cleanUrl) parsedUrl = new URL(cleanUrl); } catch (_) {}

    const host = parsedUrl ? parsedUrl.hostname.toLowerCase() : '';
    const fullLower = (raw + ' ' + cleanUrl).toLowerCase();

    if (/(^|\.)tiktok\.com$/i.test(host) || /vt\.tiktok\.com/i.test(fullLower)) {
      return {
        key: 'real_tiktok',
        isRealUrl: true,
        viaShareSource,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: 'CHƯA HỖ TRỢ · TIKTOK SHOP',
        verdictDesc: 'Hiện tại bản thử nghiệm chỉ kiểm tra điều kiện cho link Shopee Việt Nam.',
        platform: 'TikTok Shop',
        brandKey: 'tiktok',
        title: 'Liên kết TikTok Shop',
        price: null,
        netPrice: null,
        estMin: 0, estMax: 0, estMid: 0,
        rateLabel: 'Chưa hỗ trợ kiểm tra tự động',
        url: cleanUrl,
        fast48h: false,
        rules: [{ state: 'info', text: 'Hãy thử dán 1 link sản phẩm Shopee (shopee.vn hoặc vn.shp.ee)' }],
      };
    }

    const isShopeeHost = /(^|\.)shopee\.vn$/i.test(host) || /(^|\.)shp\.ee$/i.test(host) || /(^|\.)shope\.ee$/i.test(host);
    if (!parsedUrl || !isShopeeHost) {
      return {
        key: 'real_invalid',
        isRealUrl: false,
        isInvalidLink: true,
        viaShareSource,
        realUrl: '',
        verdict: 'no',
        verdictTitle: 'KHÔNG ĐỌC ĐƯỢC LINK SHOPEE',
        verdictDesc: 'Đường dẫn này không thuộc Shopee Việt Nam. Hãy bấm Chia sẻ → Sao chép liên kết trong app Shopee.',
        platform: 'Link không hợp lệ',
        brandKey: 'genericLink',
        title: raw ? raw.slice(0, 56) : 'Chưa có đường dẫn hợp lệ',
        price: null,
        netPrice: null,
        estMin: 0, estMax: 0, estMid: 0,
        rateLabel: 'Vui lòng dán link có dạng shopee.vn/... hoặc vn.shp.ee/...',
        url: '',
        fast48h: false,
        rules: [
          { state: 'fail', text: 'Không nhận diện được tên miền shopee.vn / vn.shp.ee' },
          { state: 'info', text: 'Mẹo: Bấm nút "Đơn 300k" ở màn hình chính để xem mẫu kiểm tra nhanh' },
        ],
      };
    }

    const isShortlink = /(^|\.)shp\.ee$/i.test(host) || host === 's.shopee.vn' || /(^|\.)shope\.ee$/i.test(host);
    const slugInfo = decodeShopeeSlugTitle(parsedUrl.pathname);
    const nonUrlText = raw.replace(cleanUrl, '').trim();
    let textTitle = nonUrlText
      .replace(/Mua ngay|Xem ngay|trên Shopee!?|tại Shopee!?|chỉ với giá[^!.\n]*/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (textTitle.length < 4) textTitle = '';
    const productTitle = textTitle || slugInfo.title || `Sản phẩm Shopee (${host})`;

    const isLiveOrVideo =
      /^(live|sv)\./i.test(host) ||
      /(share[-_]?video|shopee[-_]?video|\/(live|video|sv|reel|clip)(\/|$|\?))/i.test(parsedUrl.pathname + parsedUrl.search) ||
      /(share_channel|utm_medium|source|scene)=(live|video|shopee_video|sv)/i.test(parsedUrl.search) ||
      /\b(shopee\s*live|shopee\s*video|livestream|xem\s*video|video\s*này|phát\s*trực\s*tiếp|đang\s*live)\b/i.test(fullLower);

    const isFlashSale = /flash[_-]?sale/i.test(parsedUrl.pathname + parsedUrl.search) || /\bflash\s*sale\b/i.test(fullLower);
    const isCartOrMultiOrder = /^\/cart(\/|$|\?)/i.test(parsedUrl.pathname) || /\b(gộp\s*đơn|gộp\s*giỏ|gop\s*don|gop\s*gio)\b/i.test(fullLower);
    const isExcludedCat =
      /digital-product|the-cao|nap-dien-thoai|e-?voucher|nap-game|hoa-don|sim-so|vang-mieng|sua-cho-be-duoi-24|sua-cong-thuc-so-1|thẻ cào|thẻ nạp|nạp điện thoại|vàng miếng|sữa dưới 24 tháng/i.test(fullLower);

    const detectedPrice = extractExplicitPriceFromNonUrlText(nonUrlText);
    const price = overridePrice != null ? Math.max(1000, Number(overridePrice)) : detectedPrice;

    if (isCartOrMultiOrder) {
      return {
        key: 'real_cart_violation',
        isRealUrl: true,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: 'KHÔNG ĐỦ ĐIỀU KIỆN · KHÔNG HOÀN KHI GỘP ĐƠN',
        verdictDesc: 'Link giỏ hàng không đủ điều kiện do yêu cầu giỏ trống & 1 đơn riêng biệt.',
        platform: 'Shopee',
        brandKey: 'shopee',
        title: productTitle,
        price,
        netPrice: price,
        estMin: 0, estMax: 0, estMid: 0,
        rateLabel: '0đ · Vi phạm quy định giỏ hàng trống',
        url: cleanUrl,
        fast48h: false,
        fixGuideTitle: 'Cách tách đơn để được hoàn tiền',
        fixGuideSteps: [
          'Mở trực tiếp trang sản phẩm của 1 món cần mua thay vì copy link Giỏ hàng.',
          'Đảm bảo giỏ hàng trống và thanh toán riêng 1 đơn trong 30 phút.',
        ],
        rules: [
          { state: 'fail', text: 'Chưa đạt: Link trỏ vào Giỏ hàng / gộp nhiều đơn (0đ)' },
          { state: 'info', text: 'Cách khắc phục: Dán link từng sản phẩm riêng lẻ' },
        ],
      };
    }

    if (isLiveOrVideo || isFlashSale) {
      return {
        key: 'real_live_flash',
        isRealUrl: true,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: isLiveOrVideo ? 'KHÔNG ĐỦ ĐIỀU KIỆN · LINK SHOPEE VIDEO / LIVE' : 'KHÔNG ĐỦ ĐIỀU KIỆN · LINK FLASH SALE',
        verdictDesc: 'Đơn phát sinh từ Shopee Video, Live hoặc Flash Sale không được hoàn tiền.',
        platform: 'Shopee',
        brandKey: 'shopee',
        title: productTitle,
        price,
        netPrice: price,
        estMin: 0, estMax: 0, estMid: 0,
        rateLabel: '0đ · Kênh bị loại trừ theo chính sách đối tác',
        url: cleanUrl,
        fast48h: false,
        fixGuideTitle: 'Cách mua sản phẩm này để được hoàn tiền',
        fixGuideSteps: [
          'Tìm lại đúng sản phẩm này từ ô tìm kiếm Shopee (không mở qua Video/Live).',
          'Sao chép link trang sản phẩm thường rồi dán lại vào MoMo.',
        ],
        rules: [
          { state: 'fail', text: 'Chưa đạt: Đường dẫn thuộc kênh Shopee Video / Live / Flash Sale (0đ)' },
          { state: 'info', text: 'Cách khắc phục: Mở từ trang sản phẩm thường trên Shopee' },
        ],
      };
    }

    if (isExcludedCat) {
      return {
        key: 'real_excluded_cat',
        isRealUrl: true,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: 'KHÔNG ĐỦ ĐIỀU KIỆN · DANH MỤC LOẠI TRỪ',
        verdictDesc: 'Thẻ nạp, e-voucher, dịch vụ số, vàng và sữa < 24 tháng không áp dụng hoàn tiền.',
        platform: 'Shopee',
        brandKey: 'shopee',
        title: productTitle,
        price,
        netPrice: price,
        estMin: 0, estMax: 0, estMid: 0,
        rateLabel: '0đ · Danh mục loại trừ',
        url: cleanUrl,
        fast48h: false,
        rules: [{ state: 'fail', text: 'Chưa đạt: Sản phẩm nằm trong danh mục loại trừ (Quy định 03)' }],
      };
    }

    const calc = calcCashbackRange(price);

    if (isShortlink && !slugInfo.itemId) {
      return {
        key: 'real_shortlink_check',
        isRealUrl: true,
        isShortlink: true,
        needsSourceConfirm: true,
        realUrl: cleanUrl,
        verdict: 'warn',
        verdictTitle: 'ĐỦ ĐIỀU KIỆN NẾU… (CẦN XÁC NHẬN NGUỒN LINK)',
        verdictDesc: `Link rút gọn ${host} không hiện kênh gốc — hãy chọn đúng nơi bạn copy link:`,
        platform: 'Shopee',
        brandKey: 'shopee',
        title: productTitle,
        price,
        netPrice: price,
        estMin: calc.estMin, estMax: calc.estMax, estMid: calc.estMid,
        rateMin: RATE_MIN, rateMax: RATE_MAX,
        rateLabel: RATE_TEXT,
        url: cleanUrl,
        fast48h: true,
        rules: [
          { state: 'pass', text: 'Tài khoản MoMo đã định danh (eKYC)' },
          { state: 'info', text: 'Đang chờ xác nhận: Link copy từ trang sản phẩm thường hay Video/Live?' },
        ],
      };
    }

    // Real Shopee URL -> HONEST "ĐỦ ĐIỀU KIỆN NẾU..." (3-state system, never blindly green!)
    return {
      key: 'real_conditional',
      isRealUrl: true,
      realUrl: cleanUrl,
      verdict: 'warn',
      verdictTitle: 'ĐỦ ĐIỀU KIỆN NẾU GIỮ 3 ĐIỀU KIỆN SAU',
      verdictDesc: 'Đường dẫn Shopee hợp lệ (không phải Video/Live/Giỏ). Hoàn tiền có hiệu lực khi bạn giữ đủ 3 điều kiện khi thanh toán:',
      platform: 'Shopee',
      brandKey: 'shopee',
      title: productTitle,
      price,
      netPrice: price,
      estMin: calc.estMin, estMax: calc.estMax, estMid: calc.estMid,
      rateMin: RATE_MIN, rateMax: RATE_MAX,
      rateLabel: RATE_TEXT,
      url: cleanUrl,
      fast48h: true,
      rules: [
        { state: 'pass', text: 'Đã kiểm: Tên miền Shopee hợp lệ, không thuộc Video / Live / Giỏ hàng' },
        { state: 'pass', text: 'Đã kiểm: Tài khoản MoMo đã định danh (eKYC)' },
        { state: 'info', text: 'Cần giữ: Giỏ hàng trống trước khi mở Shopee từ MoMo' },
        { state: 'info', text: 'Cần giữ: Thanh toán liền mạch trong 30 phút, không bấm link khác' },
      ],
    };
  }

  /* ================= COMPLETE 13 OFFICIAL RULES (8 COMPACT CARDS) ================= */
  const MOMO_RULES_HANDBOOK = [
    { num: '01', title: 'Không mua qua Shopee Live, Video, Flash Sale', detail: 'Đơn từ Video/Live/Flash Sale bị ghi đè nguồn đối tác → 0đ hoàn tiền.' },
    { num: '02', title: 'Để giỏ hàng trống trước khi mở Shopee từ MoMo', detail: 'Không thanh toán món đã bỏ sẵn trong giỏ từ trước. Nếu mở mới từ MoMo rồi thêm nhiều shop trong cùng phiên, Shopee tách thành từng đơn riêng theo shop (mỗi đơn tối đa 10.400đ).' },
    { num: '03', title: 'Danh mục không áp dụng hoàn tiền', detail: 'Không hoàn: thẻ nạp, e-voucher, dịch vụ số, vàng miếng, sữa công thức dưới 24 tháng.' },
    { num: '04', title: 'Thanh toán liền mạch trong 30 phút', detail: 'Đóng app Shopee chạy nền trước khi mở từ MoMo, tắt AdBlock và không bấm link khác giữa chừng.' },
    { num: '05', title: 'Mức hoàn 2,5% – 6,6% · Trần tối đa 10.400đ/đơn', detail: 'Tính theo giá trị đơn sau voucher & Shopee Xu; số thực tế có thể khác ước tính ban đầu. Hỗ trợ COD, SPayLater, Ngân hàng.' },
    { num: '06', title: 'Hoàn Nhanh 48H: tối đa 100.000đ/tháng · Chốt 60–120 ngày', detail: 'Tạm ứng 48H tối đa 100.000đ/tháng/ví (vượt 100k tự chuyển về hoàn bình thường). Kết quả đối soát chốt trong 60 ngày (Unilever, du lịch, vé máy bay tối đa 120 ngày).' },
    { num: '07', title: 'Định danh eKYC · Liên kết ngân hàng · Mở Túi trong 45 ngày', detail: 'Tài khoản cần định danh eKYC, liên kết ngân hàng và mở Túi Thần Tài trong 45 ngày để nhận thưởng.' },
    { num: '08', title: 'Trả hàng / Hủy đơn → Thu hồi trong 7 ngày · Tra soát 5–10 ngày', detail: 'Khi đơn phát sinh hủy hoặc trả hàng/hoàn tiền 1 phần, MoMo thu hồi toàn bộ tiền tạm ứng trong 7 ngày. Đơn chưa ghi nhận hỗ trợ khiếu nại trong 5–10 ngày.' },
  ];

  const BRANDS_48H = [
    { name: 'Shopee', code: 'shopee', rate: '2,5% – 6,6%', active: true },
    { name: 'TikTok Shop', code: 'tiktok', rate: 'Đến 16,66%', active: false },
    { name: 'Lazada', code: 'lazada', rate: 'Đến 12,0%', active: false },
    { name: 'Beauty Box', code: 'beauty', rate: 'Đến 12,6%', active: false },
    { name: 'Tiki', code: 'tiki', rate: 'Đến 9,0%', active: false },
    { name: 'Vascara', code: 'vascara', rate: 'Đến 7,2%', active: false },
  ];

  /* ================= CLEAN CHRONOLOGICAL INITIAL ORDERS (SORTED NEWEST -> OLDEST) ================= */
  function createDefaultOrders() {
    return [
      {
        id: '#2612071REJ02',
        title: 'Mã đơn: #2612071REJ02',
        productName: 'Kem Chống Nắng 50ml (220.000đ)',
        sub: 'Shopee',
        cb: 0,
        estLabel: '0đ',
        status: 'rejected',
        step: 2,
        fast48h: false,
        payMethod: 'SPayLater',
        buyTs: Date.parse('2026-12-07T21:05:00+07:00'),
        buyTime: '21:05 - 07/12/2026',
        reasonTitle: 'Đơn xuất phát từ Shopee Live / Video',
        reasonDetail: 'Phiên Shopee Live đã ghi đè nguồn theo dõi từ MoMo trước khi thanh toán nên đơn không được tính hoa hồng.',
        reasonRule: 'Quy định 01 · Không mua qua Shopee Live, Video, Flash Sale.',
        ruleNum: '01',
        disputed: false,
        timeline: [
          { step: 1, title: 'Đã mở link Shopee từ MoMo', time: '21:02 · 07/12', sub: 'Đã ghi nhận phiên mua sắm', done: true },
          { step: 2, title: 'Không được hoàn (Nguồn Shopee Live)', time: '09:00 · 08/12', sub: 'Shopee trả kết quả từ chối · Bạn có thể gửi tra soát nếu nhầm lẫn', push: 'Đã gửi thông báo lý do', fail: true },
        ],
      },
      {
        id: '#2612089REV01',
        title: 'Mã đơn: #2612089REV01',
        productName: 'Giày Thể Thao Chạy Bộ (250.000đ)',
        sub: 'Shopee',
        cb: 10400,
        estLabel: '10.400đ (trần/đơn)',
        status: 'revoked',
        step: 5,
        fast48h: false,
        payMethod: 'Ngân hàng',
        buyTs: Date.parse('2026-12-06T20:15:00+07:00'),
        buyTime: '20:15 - 06/12/2026',
        reasonTitle: 'Đơn có trả hàng / hoàn tiền 1 phần trên Shopee',
        reasonDetail: 'Theo điều khoản HTMS, khi đơn phát sinh trả hàng hoặc hoàn tiền 1 phần, toàn bộ hoa hồng đơn đó bị hủy nên MoMo thu hồi toàn bộ 10.400đ tiền tạm ứng 48H trong vòng 7 ngày.',
        reasonRule: 'Quy định 08 · Trả hàng / Hủy đơn → Thu hồi tạm ứng trong 7 ngày.',
        ruleNum: '08',
        disputed: false,
        timeline: [
          { step: 1, title: 'Đã mở link & đặt đơn Shopee', time: '20:15 · 06/12', sub: 'Đã ghi nhận phiên mua sắm', done: true },
          { step: 2, title: 'Shopee đã ghi nhận đơn', time: '00:30 · 07/12', sub: 'Sau 4 giờ · Đủ điều kiện theo dõi', done: true },
          { step: 3, title: 'Giao hàng thành công', time: '14:00 · 08/12', sub: 'Đơn đã giao · Bắt đầu thời hạn đổi trả', done: true },
          { step: 4, title: 'Tạm ứng 48H (+10.400đ · Tiền tạm ứng)', time: '10:00 · 09/12', sub: 'Chạm trần 10.400đ/đơn · Vẫn kiểm tra đổi trả với Shopee', done: true },
          { step: 5, title: 'Không được hoàn · Thu hồi tạm ứng (-10.400đ)', time: '14:20 · 11/12', sub: 'Phát sinh trả hàng / hoàn tiền 1 phần · Thu hồi trong 7 ngày', push: 'Đã báo lý do thu hồi', fail: true },
        ],
      },
      {
        id: '#2612054CS2CHFK',
        title: 'Mã đơn: #2612054CS2CHFK',
        productName: 'Phonegrip Mini 4cm (36.000đ)',
        sub: 'Shopee',
        cb: 594,
        estLabel: '594đ (2,5%)',
        status: 'done',
        finalized: false,
        step: 4,
        fast48h: true,
        payMethod: 'SPayLater',
        buyTs: Date.parse('2026-12-05T13:26:00+07:00'),
        buyTime: '13:26 - 05/12/2026',
        timeline: [
          { step: 1, title: 'Đã mở link & đặt đơn Shopee', time: '13:26 · 05/12', sub: 'Đã ghi nhận phiên mua sắm', done: true },
          { step: 2, title: 'Shopee đã ghi nhận đơn', time: '17:40 · 05/12', sub: 'Sau 4 giờ · Không cần làm gì thêm', done: true },
          { step: 3, title: 'Giao hàng xong & hết hạn đổi trả', time: '10:15 · 07/12', sub: 'Đơn hoàn tất giao nhận', done: true },
          { step: 4, title: 'Tiền tạm ứng 48H (+594đ) đã về Túi Thần Tài', time: '15:15 · 07/12', sub: 'Dùng được ngay · MoMo tiếp tục chốt với Shopee sau 60–120 ngày', push: 'Đã báo tạm ứng 48H', done: true },
          { step: 5, title: 'Chờ MoMo kiểm tra chốt với Shopee (60–120 ngày)', time: 'Dự kiến 02–04/2027', sub: 'Không cần làm gì thêm · Tự động chốt nếu không phát sinh khiếu nại', active: true },
        ],
      },
      {
        id: '#2612054AUJX16S',
        title: 'Mã đơn: #2612054AUJX16S',
        productName: 'Sticker Cục Sạc 20W (29.500đ)',
        sub: 'Shopee',
        cb: 1947,
        estLabel: '1.947đ (6,6%)',
        status: 'done',
        finalized: true,
        step: 5,
        fast48h: true,
        payMethod: 'SPayLater',
        buyTs: Date.parse('2026-12-05T12:51:00+07:00'),
        buyTime: '12:51 - 05/12/2026',
        timeline: [
          { step: 1, title: 'Đã mở link & đặt đơn Shopee', time: '12:51 · 05/12', sub: 'Đã ghi nhận phiên mua sắm', done: true },
          { step: 2, title: 'Shopee đã ghi nhận đơn', time: '16:55 · 05/12', sub: 'Sau 4 giờ', done: true },
          { step: 3, title: 'Giao hàng xong & hết hạn đổi trả', time: '09:30 · 07/12', sub: 'Đơn hoàn tất giao nhận', done: true },
          { step: 4, title: 'Tạm ứng 48H (+1.947đ) về Túi Thần Tài', time: '14:10 · 07/12', sub: 'Tiền tạm ứng dùng được ngay', done: true },
          { step: 5, title: 'Đã chốt vĩnh viễn (+1.947đ)', time: 'Đã xác nhận với Shopee', sub: 'Hoàn tất kiểm tra đơn · Không thể bị thu hồi', push: 'Đã chốt tiền hoàn', done: true },
        ],
      },
      {
        id: '#MOMO10KNEW',
        title: 'Mua đơn đầu tiên - MoMo tặng 10k',
        productName: 'Ưu đãi bạn mới Hoàn Tiền Mua Sắm',
        sub: 'Ưu đãi bạn mới',
        cb: 10000,
        estLabel: '10.000đ',
        status: 'done',
        finalized: true,
        step: 5,
        fast48h: false,
        isGift: true,
        buyTs: Date.parse('2026-11-24T11:50:00+07:00'),
        buyTime: '11:50 - 24/11/2026',
        timeline: [
          { step: 1, title: 'Đặt thành công đơn đầu tiên', time: '11:50 · 24/11', sub: 'Đủ điều kiện ưu đãi bạn mới', done: true },
          { step: 5, title: 'Đã chốt vĩnh viễn (+10.000đ) vào Túi Thần Tài', time: '11:52 · 24/11', sub: 'Đã cộng thưởng hoàn tất', done: true },
        ],
      },
      {
        id: '#2611233Q3DK99A',
        title: 'Mã đơn: #2611233Q3DK99A',
        productName: 'Bộ Dụng Cụ Học Tập & Ốp Lưng (143.000đ)',
        sub: 'Shopee',
        cb: 9439,
        estLabel: '9.439đ (6,6%)',
        status: 'done',
        finalized: true,
        step: 5,
        fast48h: true,
        payMethod: 'Ngân hàng',
        buyTs: Date.parse('2026-11-23T17:11:00+07:00'),
        buyTime: '17:11 - 23/11/2026',
        timeline: [
          { step: 1, title: 'Đã mở link & đặt đơn Shopee', time: '17:11 · 23/11', sub: 'Đã ghi nhận phiên mua sắm', done: true },
          { step: 2, title: 'Shopee đã ghi nhận đơn', time: '21:20 · 23/11', sub: 'Sau 4 giờ', done: true },
          { step: 3, title: 'Giao hàng xong & hết hạn đổi trả', time: '10:00 · 25/11', sub: 'Đơn hoàn tất giao nhận', done: true },
          { step: 4, title: 'Tạm ứng 48H (+9.439đ) về Túi Thần Tài', time: '14:00 · 25/11', sub: 'Tiền tạm ứng dùng được ngay', done: true },
          { step: 5, title: 'Đã chốt vĩnh viễn (+9.439đ)', time: 'Đã xác nhận với Shopee', sub: 'Hoàn tất kiểm tra đơn · Không thể bị thu hồi', done: true },
        ],
      },
    ];
  }

  function createControlOrders() {
    // Isolated baseline Control history (only older completed items, no Deal-Safe tracking orders!)
    return createDefaultOrders().filter((o) => o.status === 'done');
  }

  function createDefaultNotifs() {
    return [
      { id: 'n3', orderId: '#2612089REV01', type: 'fail', unread: true, time: '11/12 · 14:20', title: 'Đơn #2612089REV01 không được hoàn (-10.400đ)', body: 'Lý do: Đơn có trả hàng / hoàn tiền 1 phần trên Shopee (thu hồi trong 7 ngày).' },
      { id: 'n1', orderId: '#2612054CS2CHFK', type: 'ok', unread: true, time: '07/12 · 15:15', title: 'Tạm ứng 48H +594đ về Túi Thần Tài', body: 'Đơn Shopee #2612054CS2CHFK · Chờ chốt cuối với Shopee sau 60–120 ngày.' },
      { id: 'n2', orderId: '#2612054AUJX16S', type: 'ok', unread: false, time: '07/12 · 14:10', title: 'Đã chốt +1.947đ về Túi Thần Tài', body: 'Đơn Shopee #2612054AUJX16S hoàn tất kiểm tra đơn.' },
    ];
  }

  const INITIAL_STATE = (showSplash = true) => ({
    demoMode: 'mvp',
    root: showSplash ? 'splash' : 'htms',
    htmsTab: 'home',
    selectedOrderId: null,
    highlightRuleNum: null,
    histFilter: 'all',
    histQuery: '',
    hideBalance: true,
    autoTui: true,
    cartConfirmed: false,
    activeScenario: null,
    ecomVoucherApplied: true,
    ecomPayMethod: 'SPayLater',
    syncEnabled: false, // OPT-IN ONLY: zero phantom orders on first load!
    syncChannel: DEFAULT_SYNC_CHANNEL,
    syncedMsgIds: [],
    lastSyncAt: null,
    pushPrefs: { onLinkOpen: true, onShopeeRecorded: true, onPayoutDone: true, onRejectedReason: true },
    notifications: createDefaultNotifs(),
    orders: createDefaultOrders(),
    controlOrders: createControlOrders(),
    logs: [],
  });

  function loadState() {
    const splashSeen = (() => { try { return sessionStorage.getItem(SPLASH_SEEN_KEY) === '1'; } catch (_) { return false; } })();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged = { ...INITIAL_STATE(!splashSeen), ...parsed };
        if (splashSeen && merged.root === 'splash') merged.root = 'htms';
        if (!Array.isArray(merged.controlOrders)) merged.controlOrders = createControlOrders();
        return merged;
      }
    } catch (_) {}
    return INITIAL_STATE(!splashSeen);
  }

  let S = loadState();
  const seenSyncIds = new Set(Array.isArray(S.syncedMsgIds) ? S.syncedMsgIds : []);
  window.__htmsEvents = S.logs;

  function activeOrdersList() {
    return S.demoMode === 'control' ? S.controlOrders : S.orders;
  }

  function saveState() {
    try {
      S.syncedMsgIds = Array.from(seenSyncIds).slice(-100);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
    } catch (_) {}
  }

  function track(eventName, props = {}) {
    const entry = { ts: new Date().toISOString(), event: eventName, mode: S.demoMode, ...props };
    S.logs.unshift(entry);
    if (S.logs.length > 80) S.logs.pop();
    window.__htmsEvents = S.logs;
    saveState();
    renderPresenterLogs();
  }

  function renderPresenterLogs() {
    const box = document.getElementById('ppLogBox');
    if (!box) return;
    box.innerHTML = S.logs
      .map((l) => {
        const meta = Object.entries(l)
          .filter(([k]) => !['ts', 'event'].includes(k))
          .map(([k, v]) => `${k}=${v}`)
          .join(' · ');
        return `<div class="log-row">[${l.ts.slice(11, 16)}] <span class="ev-name">${esc(l.event)}</span>${meta ? ` (${esc(meta)})` : ''}</div>`;
      })
      .join('');
  }

  function syncPresenterModeUI() {
    const cBtn = document.getElementById('modeControlBtn');
    const mBtn = document.getElementById('modeMvpBtn');
    const hint = document.getElementById('modeHint');
    if (!cBtn || !mBtn) return;
    cBtn.classList.toggle('active', S.demoMode === 'control');
    mBtn.classList.toggle('active', S.demoMode === 'mvp');
    if (hint) {
      hint.innerHTML =
        S.demoMode === 'control'
          ? 'Đang bật <b>Màn MoMo hiện tại (Control)</b> — dữ liệu tách riêng, không có thẻ kiểm tra 3 trạng thái và sau đặt hàng hiện trống 48h.'
          : 'Đang bật <b>Bản đề xuất Deal-Safe</b> — kiểm tra 3 trạng thái trước khi mua, lộ trình 5 mốc (tạm ứng 48H vs chốt 60–120 ngày) & Push có lý do.';
    }
  }

  function calcTotals() {
    const orders = activeOrdersList();
    let done = 0;
    let fast48 = 0;
    let fast48Month = 0;
    let pending = 0;
    let activeTrackingCount = 0;
    const decStart = Date.parse('2026-12-01T00:00:00+07:00');
    orders.forEach((o) => {
      if (o.status === 'done') {
        done += o.cb;
        if (o.fast48h) {
          fast48 += o.cb;
          if (!o.buyTs || o.buyTs >= decStart) fast48Month += o.cb;
        }
      } else if (o.status === 'tracking') {
        pending += o.cb;
        activeTrackingCount += 1;
      }
    });
    const fast48Remaining = Math.max(0, MONTHLY_FAST48H_CAP - fast48Month);
    const fast48Pct = Math.min(100, Math.round((fast48Month / MONTHLY_FAST48H_CAP) * 100));
    const unreadNotifs = S.demoMode === 'control' ? 0 : S.notifications.filter((n) => n.unread).length;
    return { done, fast48, fast48Month, fast48Remaining, fast48Pct, pending, activeTrackingCount, unreadNotifs };
  }

  let toastTimer = null;
  function pushMoMoNotification(title, body, orderId = null, type = 'info', durationMs = 4800, alsoNative = false, saveToInbox = true) {
    if (saveToInbox) {
      S.notifications.unshift({
        id: 'n' + Date.now() + Math.random().toString(36).slice(2, 5),
        orderId,
        type,
        unread: true,
        time: 'Vừa xong · ' + timeHHMM(),
        title,
        body,
      });
      if (S.notifications.length > 25) S.notifications.pop();
      saveState();
    }
    if (alsoNative && getNativeNotifPermission() === 'granted') {
      fireNativeOSNotification(title, body, orderId, 'momo-' + (orderId || Date.now()));
    }
    const el = document.getElementById('osToast');
    if (!el) return;
    el.innerHTML = `
      <div style="display:flex;gap:9px;align-items:flex-start;">
        <div style="width:32px;height:32px;border-radius:8px;background:#a50064;color:#fff;font-weight:800;font-size:9px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;flex:none;cursor:pointer;" onclick="${orderId ? `App.openOrderDetail('${esc(orderId)}')` : `App.hideOsToast()`}">mo<br/>mo</div>
        <div style="flex:1;min-width:0;cursor:pointer;" onclick="${orderId ? `App.openOrderDetail('${esc(orderId)}')` : `App.hideOsToast()`}">
          <b style="font-size:11.5px;color:#fff;display:block;">${esc(title)}</b>
          <div style="font-size:11px;line-height:1.34;color:rgba(255,255,255,0.92);margin-top:1px;">${esc(body)}</div>
        </div>
        <button onclick="App.hideOsToast()" aria-label="Đóng thông báo" style="border:0;background:rgba(255,255,255,0.16);color:#fff;width:24px;height:24px;border-radius:50%;font-size:11px;cursor:pointer;flex:none;">✕</button>
      </div>`;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    if (durationMs > 0) toastTimer = setTimeout(() => el.classList.remove('show'), durationMs);
  }
  function hideOsToast() { const el = document.getElementById('osToast'); if (el) el.classList.remove('show'); }

  function openSheet(html) {
    document.getElementById('bottomSheet').innerHTML = `<div class="sheet-handle"></div>${html}`;
    document.getElementById('sheetBackdrop').classList.add('open');
    document.getElementById('bottomSheet').classList.add('open');
  }
  function closeSheet() {
    document.getElementById('sheetBackdrop').classList.remove('open');
    document.getElementById('bottomSheet').classList.remove('open');
  }

  let titleTapCount = 0;
  let titleTapTimer = null;
  function handleSecretTitleTap() {
    titleTapCount += 1;
    clearTimeout(titleTapTimer);
    titleTapTimer = setTimeout(() => { titleTapCount = 0; }, 900);
    if (titleTapCount >= 3) {
      titleTapCount = 0;
      openMobileTesterMenu();
    }
  }

  function openMobileTesterMenu() {
    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 style="font-size:14.5px;font-weight:800;color:#111827;">Bảng điều khiển Test (Mobile)</h3>
        <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;min-width:40px;min-height:40px;cursor:pointer;">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        <button class="btn-secondary" style="padding:10px;${S.demoMode === 'control' ? 'background:#a50064;color:#fff;border-color:#a50064;' : ''}" onclick="App.setDemoMode('control')">Màn MoMo hiện tại</button>
        <button class="btn-secondary" style="padding:10px;${S.demoMode === 'mvp' ? 'background:#a50064;color:#fff;border-color:#a50064;' : ''}" onclick="App.setDemoMode('mvp')">Bản đề xuất</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:10px;">
        <button class="btn-secondary" style="padding:9px;font-size:11.5px;" onclick="App.openScenario('valid_300k')">1. Đơn 300k</button>
        <button class="btn-secondary" style="padding:9px;font-size:11.5px;" onclick="App.openScenario('cart_1m')">2. Giỏ sẵn 1tr</button>
        <button class="btn-secondary" style="padding:9px;font-size:11.5px;" onclick="App.demoOpenTrackedOrder()">3. Theo dõi đơn</button>
        <button class="btn-secondary" style="padding:9px;font-size:11.5px;" onclick="App.openOrderDetail('#2612089REV01')">4. Đơn thu hồi</button>
      </div>
      <button class="btn-primary" style="background:#b91c1c;padding:11px;font-size:12.5px;" onclick="App.resetDemo()">Reset dữ liệu cho người test mới</button>
    `);
  }

  function renderTopTools(totals) {
    return `
      <div class="momo-pill-tools">
        <button onclick="App.openNotifCenter()" title="Thông báo" aria-label="Thông báo">${ICO.bell()}${totals.unreadNotifs ? `<span class="mini-dot">${totals.unreadNotifs}</span>` : ''}</button>
        <span class="tool-sep"></span>
        <button onclick="App.goRoot('momo-home')" title="Trang chủ MoMo" aria-label="Trang chủ MoMo">${ICO.homeOutline()}</button>
      </div>`;
  }

  /* ================= SCREEN 0: ULTRA-CLEAN SPLASH (SHOWN ONCE PER SESSION) ================= */
  function renderSplash() {
    return `
      <div class="splash-screen">
        <div class="splash-top-bar">
          <div class="splash-season-pill">HOÀN TIỀN MUA SẮM</div>
          <button class="splash-skip" onclick="App.dismissSplash()">Bỏ qua ✕</button>
        </div>

        <div class="splash-center">
          <div class="splash-hero-art">${ICO.splashHero()}</div>
          <div class="splash-kicker">TIỀN THẬT VỀ VÍ MOMO</div>
          <h1 class="splash-title">Biết Chắc Trước Khi Mua<br/><span>Tiền Về Ví, Dùng Mọi Nơi!</span></h1>
          <p class="splash-sub">Kiểm tra điều kiện hoàn tiền trong 1 giây · Theo dõi rõ từng mốc đến khi chốt đơn.</p>

          <div class="splash-partners">
            ${BRAND_SVG.shopee(22)}
            <span style="font-size:12px;font-weight:700;color:#2b1024;">Shopee · Hoàn 2,5% – 6,6% · Tạm ứng 48H</span>
          </div>

          <button class="splash-cta" onclick="App.enterFromSplash()">Mở Hoàn Tiền Mua Sắm →</button>
        </div>

        <div class="splash-footer-brand">
          <div class="momo-square-logo">mo<br/>mo</div>
          <div style="text-align:left;">
            <div style="font-size:12.5px;font-weight:800;color:#2b1024;line-height:1.2;">Hoàn Tiền Mua Sắm</div>
            <div style="font-size:11px;font-weight:700;color:#a50064;">Tiền thật về Ví MoMo · Dùng mọi nơi</div>
          </div>
        </div>
      </div>
    `;
  }

  /* ================= SCREEN 1: AUTHENTIC MOMO HOME ================= */
  function renderMomoHome() {
    const totals = calcTotals();
    const bal = (txt) => (S.hideBalance ? '••••••••' : txt);

    const services = [
      { ico: ICO.transfer(), bg: '#fce7f3', label: 'Chuyển tiền' },
      { ico: ICO.bank(), bg: '#e0f2fe', label: 'Chuyển NH' },
      { ico: ICO.bill(), bg: '#ccfbf1', label: 'Hóa đơn' },
      { ico: ICO.htmsBag(24), bg: '#dcfce7', label: 'Hoàn Tiền Mua Sắm', highlight: true, hot: '48H', action: "App.goHTMS('home')" },
      { ico: ICO.phone(), bg: '#dbeafe', label: 'Nạp ĐT' },
      { ico: ICO.data(), bg: '#e0e7ff', label: 'Data 4G/5G' },
      { ico: ICO.wallet(), bg: '#f3e8ff', label: 'Ví Trả Sau' },
      { ico: ICO.ticket(), bg: '#ffedd5', label: 'Vé xem phim' },
    ];

    return `
      <div class="momo-home-wrap">
        <div class="momo-scroll">
          <div class="momo-lime-header">
            <div class="momo-search-row">
              <form class="momo-search-pill" onsubmit="event.preventDefault(); App.handleHomeSearch();" style="padding:5px 12px;">
                ${ICO.searchSm()}
                <input id="homeSearchInput" type="text" placeholder="Tìm dịch vụ hoặc dán link Shopee..." style="border:0;background:transparent;outline:none;font-size:12px;width:100%;font-family:inherit;" />
              </form>
              <div class="momo-hdr-icon" onclick="App.openNotifCenter()" style="cursor:pointer;">${ICO.bell()}${totals.unreadNotifs ? `<span class="hdr-badge">${totals.unreadNotifs}</span>` : ''}</div>
            </div>

            <div class="momo-quick-4">
              <button class="q4-item"><div class="q4-box">${ICO.transfer()}</div><span>Nạp/Rút</span></button>
              <button class="q4-item"><div class="q4-box">${ICO.wallet()}</div><span>Nhận tiền</span></button>
              <button class="q4-item"><div class="q4-box">${ICO.qr()}</div><span>Mã QR</span></button>
              <button class="q4-item" onclick="App.goHTMS('home')"><div class="q4-box">${ICO.htmsBag(22)}</div><span>Hoàn tiền</span></button>
            </div>

            <div class="wallet-card">
              <div class="wallet-strip">
                <button class="eye-btn" onclick="App.toggleBalance()" title="Ẩn/hiện số dư">${ICO.eye(S.hideBalance)}</button>
                <div class="w-col w-col-htms" onclick="App.goHTMS('history')">
                  <span class="w-new-pill">48H</span>
                  <div class="w-title">Tiền đã hoàn</div>
                  <div class="w-val">${vnd(totals.done)} ›</div>
                </div>
                <div class="w-col">
                  <div class="w-title">Ví MoMo</div>
                  <div class="w-val">${bal('2.450.000đ')}</div>
                </div>
                <div class="w-col">
                  <div class="w-title">Túi Thần Tài</div>
                  <div class="w-val">${bal('5.120.000đ')}</div>
                </div>
              </div>
              <div class="finance-center-bar" onclick="App.goHTMS('history')" style="cursor:pointer;">
                <span style="display:inline-flex;align-items:center;gap:6px;">${ICO.tuiPouch()} ${S.autoTui ? 'Tự động hoàn về Túi Thần Tài (Ví MoMo)' : 'Hoàn tiền về Ví MoMo'}</span>
                <span>›</span>
              </div>
            </div>
          </div>

          <div class="home-mini-promo" onclick="App.goHTMS('home')">
            <div style="flex:none;">${BRAND_SVG.shopee(40)}</div>
            <div class="hmp-text">
              <span class="hmp-tag">HOÀN TIỀN MUA SẮM · 2,5% – 6,6%</span>
              <h4>Biết chắc đơn Shopee được hoàn trước khi mua</h4>
            </div>
            <span class="hmp-go">Mở</span>
          </div>

          <div class="momo-service-grid" style="grid-template-columns:repeat(4,1fr);">
            ${services.map((s) => `
              <button class="svc-item ${s.highlight ? 'highlight' : ''}" onclick="${s.action || ''}">
                <div class="svc-ico" style="background:${s.bg};">${s.hot ? `<span class="svc-hot">${s.hot}</span>` : ''}${s.ico}</div>
                <span>${s.label}</span>
              </button>`).join('')}
          </div>
        </div>

        <nav class="momo-bottom-nav">
          <button class="mbn-btn active">
            <span style="background:#d82d8b;color:#fff;font-size:8px;font-weight:800;padding:3px 4px;border-radius:6px;line-height:1;">mo<br/>mo</span>
            <span>MoMo</span>
          </button>
          <button class="mbn-btn mbn-htms-btn" onclick="App.goHTMS('home')">
            ${ICO.htmsBag(22)}
            <span>Hoàn Tiền</span>
          </button>
          <button class="mbn-btn">
            <div class="mbn-qr-fab">${ICO.qr()}</div>
            <span>Quét QR</span>
          </button>
          <button class="mbn-btn" onclick="App.goHTMS('history')">
            ${ICO.tabHistory(false)}
            <span>Giao dịch</span>
          </button>
          <button class="mbn-btn" onclick="App.goHTMS('utils')">
            ${ICO.tabUtils(false)}
            <span>Tiện ích</span>
          </button>
        </nav>
      </div>
    `;
  }

  /* ================= SCREEN 2: EXACT 5-TAB MOMO HTMS SHELL ================= */
  function renderHTMS() {
    const totals = calcTotals();
    let body = '';
    if (S.htmsTab === 'home') body = renderHTMSHomeTab();
    if (S.htmsTab === 'brands') body = renderHTMSBrandsTab();
    if (S.htmsTab === 'handbook') body = renderHTMSHandbookTab();
    if (S.htmsTab === 'history') body = renderHTMSHistoryTab();
    if (S.htmsTab === 'utils') body = renderHTMSUtilsTab();

    return `
      <div class="htms-wrap">
        <div class="htms-scroll">${body}</div>
        <nav class="htms-bottom-nav">
          <button class="hbn-btn ${S.htmsTab === 'home' ? 'active' : ''}" onclick="App.goHTMS('home')">
            ${ICO.tabHome(S.htmsTab === 'home')}<span>Trang chủ</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'brands' ? 'active' : ''}" onclick="App.goHTMS('brands')">
            ${ICO.tabSearch(S.htmsTab === 'brands')}<span>Thương hiệu</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'handbook' ? 'active' : ''}" onclick="App.goHTMS('handbook')">
            ${ICO.tabBook(S.htmsTab === 'handbook')}<span>Sổ tay hoàn</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'history' ? 'active' : ''}" onclick="App.goHTMS('history')">
            ${totals.activeTrackingCount ? `<span class="hbn-badge">${totals.activeTrackingCount}</span>` : ''}
            ${ICO.tabHistory(S.htmsTab === 'history')}<span>Lịch sử hoàn</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'utils' ? 'active' : ''}" onclick="App.goHTMS('utils')">
            ${totals.unreadNotifs ? `<span class="hbn-badge">${totals.unreadNotifs}</span>` : ''}
            ${ICO.tabUtils(S.htmsTab === 'utils')}<span>Tiện ích</span>
          </button>
        </nav>
      </div>
    `;
  }

  /* ================= TAB 1: TRANG CHỦ HTMS (HONEST RATES, NO "HOÀN ĐẾN 30%/35%") ================= */
  function renderHTMSHomeTab() {
    const totals = calcTotals();
    const isMvp = S.demoMode === 'mvp';

    return `
      <div class="htms-mint-top">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goRoot('momo-home')">
            <span class="htms-back-circle">←</span>
            <span onclick="event.stopPropagation(); App.tapHeaderTitle();">Hoàn tiền mua sắm</span>
          </button>
          ${renderTopTools(totals)}
        </div>

        <div class="htms-hero-row" style="padding-bottom:6px;">
          <div class="htms-hero-copy">
            <h2>${isMvp ? `Biết chắc <span class="htms-rate-chip">trước khi mua</span>` : `Hoàn tiền <span class="htms-rate-chip">mua sắm</span>`}</h2>
          </div>
          ${ICO.htmsBag(32)}
        </div>

        <div class="htms-paste-card">
          <div class="paste-input-row">
            ${ICO.linkSm()}
            <input id="htmsLinkInput" type="text" placeholder="Dán link sản phẩm Shopee..." onkeydown="if(event.key==='Enter') App.handlePasteInput(false)" />
            <button class="btn-paste-pink" onclick="App.handlePasteInput(true)">Kiểm tra</button>
          </div>
          <div id="pasteHelperMsg" style="display:none;margin-top:6px;font-size:11px;color:#b91c1c;font-weight:600;"></div>
          <div class="scenario-chips" style="margin-top:8px;">
            <button class="sc-chip" onclick="App.openScenario('valid_300k')">Đơn 300k</button>
            <button class="sc-chip bad" onclick="App.openScenario('cart_1m')">Giỏ sẵn 1tr</button>
            <button class="sc-chip bad" onclick="App.openScenario('flash_live')">Live / Video</button>
          </div>
        </div>
      </div>

      <!-- AUTHENTIC MOMO PINK SUMMARY CARD -->
      <div class="cb-summary-card">
        <div class="cb-sum-top" onclick="App.goHTMS('history')" style="cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-size:13px;font-weight:700;color:#111827;">Tiền đã hoàn</span>
            <b style="font-size:15.5px;color:#111827;">${vnd(totals.done)} ›</b>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#15803d;font-weight:700;">
            <span style="display:inline-flex;align-items:center;gap:4px;">${ICO.fast48h()} Tạm ứng 48H &amp; Đã chốt</span>
            <span>${vnd(totals.fast48)}</span>
          </div>
          ${
            isMvp
              ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed #f3e8ff;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#475569;">
                  <span>Hạn mức Hoàn nhanh 48H tháng này</span>
                  <b style="color:#a50064;">${vnd(totals.fast48Month)} / 100.000đ</b>
                </div>`
              : ''
          }
        </div>
        <div class="cb-tui-bar" onclick="App.toggleAutoTui()">
          <span style="display:inline-flex;align-items:center;gap:7px;">${ICO.tuiPouch()} ${S.autoTui ? 'Tự động hoàn về Túi Thần Tài (Ví MoMo)' : 'Hoàn tiền về Ví MoMo'}</span>
          <span class="try-link">Cài đặt</span>
        </div>
      </div>

      <!-- REAL BRAND LOGOS 3x2 GRID (HIGH-CONTRAST GREEN TEXT + HONEST RATES) -->
      <div style="padding:10px 14px 4px;display:flex;justify-content:space-between;align-items:center;">
        <div style="font-size:14px;font-weight:800;color:#111827;">Mua sắm hoàn tiền</div>
        <span style="font-size:11.5px;color:#a50064;font-weight:700;cursor:pointer;" onclick="App.goHTMS('brands')">Tất cả ›</span>
      </div>

      <div class="brand-grid-3x3">
        ${BRANDS_48H.map((b) => `
          <div class="brand-tile" onclick="${b.active ? `App.openShopeeSessionPrecheck()` : `App.openOtherBrand('${b.name}')`}">
            <span class="brand-48h" style="${b.active ? '' : 'background:#f1f5f9;color:#475569;'}">${b.active ? '48H' : 'Sắp mở'}</span>
            <div class="brand-svg-box">${BRAND_SVG[b.code](46)}</div>
            <b>${b.name}</b>
            <small style="color:${b.active ? '#15803d' : '#475569'};">${b.rate}</small>
          </div>`).join('')}
      </div>
    `;
  }

  /* ================= TAB 2: THƯƠNG HIỆU ================= */
  function renderHTMSBrandsTab() {
    return `
      <div class="htms-mint-top" style="padding-bottom:10px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Thương hiệu</span>
          </button>
          ${renderTopTools(calcTotals())}
        </div>
      </div>
      <div style="padding:10px 14px 4px;font-size:13px;font-weight:800;color:#111827;">Sàn hỗ trợ hoàn tiền</div>
      <div class="brand-grid-3x3">
        ${BRANDS_48H.map((b) => `
          <div class="brand-tile" onclick="${b.active ? `App.openShopeeSessionPrecheck()` : `App.openOtherBrand('${b.name}')`}">
            <span class="brand-48h" style="${b.active ? '' : 'background:#f1f5f9;color:#475569;'}">${b.active ? '48H' : 'Sắp mở'}</span>
            <div class="brand-svg-box">${BRAND_SVG[b.code](46)}</div>
            <b>${b.name}</b>
            <small style="color:${b.active ? '#15803d' : '#475569'};">${b.rate}</small>
          </div>`).join('')}
      </div>
    `;
  }

  /* ================= TAB 3: SỔ TAY HOÀN (ALL 13 OFFICIAL RULES, HIGHLIGHTABLE) ================= */
  function renderHTMSHandbookTab() {
    return `
      <div class="history-pink-top" style="padding-bottom:10px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Sổ tay hoàn tiền</span>
          </button>
          ${renderTopTools(calcTotals())}
        </div>
      </div>

      <div style="padding:10px 14px 4px;font-size:12px;color:#475569;">
        Tóm tắt đầy đủ quy định Hoàn Tiền Mua Sắm Shopee trên MoMo:
      </div>

      ${MOMO_RULES_HANDBOOK.map((r) => {
        const hl = S.highlightRuleNum === r.num;
        return `
          <div class="hb-card-min" id="ruleCard_${r.num}" style="${hl ? 'border:2px solid #d82d8b;background:#fff5fa;' : ''}">
            <span class="hb-num-dot">${r.num}</span>
            <div>
              <b>${esc(r.title)}</b>
              <p>${esc(r.detail)}</p>
            </div>
          </div>`;
      }).join('')}
    `;
  }

  /* ================= TAB 4: LỊCH SỬ HOÀN (CHRONOLOGICAL SORT · CONTROL ISOLATED) ================= */
  function renderHTMSHistoryTab() {
    const totals = calcTotals();
    const isControl = S.demoMode === 'control';
    const filters = [
      { id: 'all', label: 'Tất cả' },
      { id: 'done', label: 'Đã hoàn' },
      { id: 'tracking', label: 'Chờ xác nhận' },
      { id: 'failed', label: 'Không được hoàn' },
    ];

    const list = activeOrdersList()
      .filter((o) => {
        if (isControl && S.histFilter === 'tracking') return false; // Real Control 48h void!
        if (S.histFilter === 'done' && o.status !== 'done') return false;
        if (S.histFilter === 'tracking' && o.status !== 'tracking') return false;
        if (S.histFilter === 'failed' && o.status !== 'revoked' && o.status !== 'rejected') return false;
        if (S.histQuery.trim()) {
          const q = S.histQuery.toLowerCase();
          return o.id.toLowerCase().includes(q) || o.productName.toLowerCase().includes(q);
        }
        return true;
      })
      .sort((a, b) => (b.buyTs || 0) - (a.buyTs || 0));

    return `
      <div class="history-pink-top">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Lịch sử hoàn tiền</span>
          </button>
          <div class="momo-pill-tools">
            <button onclick="App.goHTMS('utils')" title="Hỗ trợ">${ICO.headset()}</button>
            <span class="tool-sep"></span>
            <button onclick="App.goRoot('momo-home')" title="MoMo">${ICO.homeOutline()}</button>
          </div>
        </div>

        <div class="cb-summary-card" style="margin:6px 0 0;">
          <div class="cb-sum-top">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
              <span style="font-size:13px;font-weight:700;color:#111827;">Tiền đã hoàn</span>
              <b style="font-size:15.5px;color:#111827;">${vnd(totals.done)}</b>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#15803d;font-weight:700;">
              <span style="display:inline-flex;align-items:center;gap:4px;">${ICO.fast48h()} Tạm ứng 48H &amp; Đã chốt</span>
              <span>${vnd(totals.fast48)}</span>
            </div>
            ${
              !isControl
                ? `<div style="margin-top:7px;padding-top:7px;border-top:1px dashed #fbcfe8;">
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#374151;font-weight:700;">
                      <span>Hạn mức Hoàn nhanh 48H tháng này</span>
                      <span style="color:#a50064;">${vnd(totals.fast48Month)} / 100.000đ</span>
                    </div>
                    <div style="height:6px;border-radius:99px;background:#fce7f3;overflow:hidden;margin:4px 0 3px;">
                      <div style="height:100%;width:${Math.max(4, totals.fast48Pct)}%;background:linear-gradient(90deg,#a50064,#d82d8b);border-radius:99px;"></div>
                    </div>
                    <div style="font-size:10px;color:#475569;line-height:1.3;">Còn <b>${vnd(totals.fast48Remaining)}</b> hoàn nhanh 48H · Vượt 100.000đ/tháng tự chuyển hoàn thường (60 ngày)</div>
                  </div>`
                : ''
            }
            ${
              totals.pending > 0
                ? `<div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:#a50064;font-weight:700;margin-top:5px;padding-top:5px;border-top:1px dashed #f9a8d4;">
                    <span>Đang theo dõi (ước tính)</span>
                    <span>~${vnd(totals.pending)}</span>
                  </div>`
                : ''
            }
          </div>
          <div class="cb-tui-bar" onclick="App.toggleAutoTui()">
            <span style="display:inline-flex;align-items:center;gap:7px;">${ICO.tuiPouch()} ${S.autoTui ? 'Tự động hoàn về Túi Thần Tài (Ví MoMo)' : 'Hoàn tiền về Ví MoMo'}</span>
            <span class="try-link">Cài đặt</span>
          </div>
        </div>
      </div>

      <div style="padding:10px 14px 2px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:14px;font-weight:800;color:#111827;">Lịch sử hoàn tiền</span>
        ${
          !isControl && S.syncEnabled
            ? `<button onclick="App.syncNow(true)" style="border:0;background:#fdf2f8;color:#a50064;border-radius:99px;padding:5px 10px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:4px;cursor:pointer;font-family:inherit;">
                ${ICO.syncIcon()} Đồng bộ
              </button>`
            : ''
        }
      </div>

      <div class="hist-search-box">
        ${ICO.searchSm()}
        <input id="histSearchInput" type="text" value="${esc(S.histQuery)}" placeholder="Nhập mã đơn hàng để tìm kiếm" oninput="App.setHistQuery(this.value)" />
      </div>

      <div class="hist-filter-row">
        ${filters.map((f) => `<button class="hist-pill ${S.histFilter === f.id ? 'active' : ''}" onclick="App.setHistFilter('${f.id}')">${f.label}</button>`).join('')}
      </div>

      ${
        list.length
          ? list.map((o) => {
              const stMeta =
                o.status === 'done'
                  ? o.finalized
                    ? { color: '#15803d', text: 'ĐÃ CHỐT', sign: '+' }
                    : { color: '#047857', text: 'TẠM ỨNG 48H', sign: '+' }
                  : o.status === 'revoked'
                  ? { color: '#b91c1c', text: 'THU HỒI', sign: '-' }
                  : o.status === 'rejected'
                  ? { color: '#b91c1c', text: 'KHÔNG HOÀN', sign: '' }
                  : o.step === 1
                  ? { color: '#a50064', text: 'CHỜ SÀN NHẬN', sign: '~' }
                  : o.step === 2
                  ? { color: '#b45309', text: 'CHỜ GIAO HÀNG', sign: '~' }
                  : { color: '#0369a1', text: 'ĐANG KIỂM TRA', sign: '~' };

              return `
                <div class="hist-order-row" onclick="App.openOrderDetail('${esc(o.id)}')">
                  <div class="brand-svg-box sm">${o.isGift ? BRAND_SVG.gift(38) : BRAND_SVG.shopee(38)}</div>
                  <div class="hist-order-mid">
                    <b>${esc(isControl ? o.title : (o.productName || o.title))}</b>
                    <small>${isControl ? `${esc(o.sub)} | ${esc(o.buyTime)}` : `${esc(o.id)} · ${esc(o.sub)} | ${esc(o.buyTime)}`}</small>
                    ${
                      o.status === 'revoked' || o.status === 'rejected'
                        ? `<span class="hist-48h-tag fail">Xem lý do ›</span>`
                        : o.status === 'tracking'
                        ? `<span class="hist-48h-tag warn">Bước ${o.step}/5 · Xem tiến độ ›</span>`
                        : o.finalized
                        ? `<span class="hist-48h-tag">${ICO.fast48h()} Đã chốt vĩnh viễn</span>`
                        : `<span class="hist-48h-tag" style="background:#fef3c7;color:#92400e;">Tiền tạm ứng 48H · Chờ chốt</span>`
                    }
                  </div>
                  <div class="hist-order-right">
                    <button class="copy-id-btn" onclick="event.stopPropagation(); App.copyText('${esc(o.id)}')" title="Sao chép mã">${ICO.copyPink()}</button>
                    <b style="${o.status === 'revoked' ? 'color:#b91c1c;' : ''}">${stMeta.sign}${vnd(o.cb)}</b>
                    <span class="hist-status-txt" style="color:${stMeta.color};">${stMeta.text}</span>
                  </div>
                </div>`;
            }).join('')
          : `<div class="hist-empty">
              ${ICO.emptyBox()}
              <div style="font-size:13.5px;font-weight:700;color:#1f2937;margin-top:8px;">${S.histQuery.trim() ? 'Không tìm thấy đơn phù hợp' : 'Bạn chưa có giao dịch'}</div>
              <div style="font-size:11.5px;color:#475569;margin-top:3px;">${S.histQuery.trim() ? 'Kiểm tra lại mã đơn hoặc xóa từ khóa tìm kiếm.' : isControl && S.histFilter === 'tracking' ? 'Đơn mới đặt chưa hiện ngay (chờ 24–48h).' : 'Dán link sản phẩm Shopee ở Trang chủ để bắt đầu.'}</div>
            </div>`
      }
    `;
  }

  /* ================= TAB 5: TIỆN ÍCH (OPT-IN SYNC + PUSH SETTINGS + MOBILE TEST MENU) ================= */
  function renderHTMSUtilsTab() {
    const perm = getNativeNotifPermission();
    const totals = calcTotals();

    return `
      <div class="history-pink-top" style="padding-bottom:10px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Tiện ích</span>
          </button>
          ${renderTopTools(totals)}
        </div>
      </div>

      <div class="htms-card" style="margin-top:8px;">
        <div class="htms-card-head">
          <h3>Thông báo theo mốc đơn</h3>
          <span style="font-size:10.5px;font-weight:800;color:${perm === 'granted' ? '#15803d' : '#a50064'};">${perm === 'granted' ? 'Đã bật' : 'Chưa bật'}</span>
        </div>

        ${
          perm !== 'granted'
            ? `<button class="btn-primary" style="padding:10px;font-size:12px;margin-bottom:8px;min-height:42px;" onclick="App.requestNativeNotifications()">Bật thông báo trên thiết bị</button>`
            : `<button class="btn-secondary" style="padding:9px;font-size:11.5px;margin-bottom:8px;color:#15803d;border-color:#86efac;background:#f0fdf4;min-height:42px;" onclick="App.testNativeNotification()">Gửi thử thông báo ngay</button>`
        }

        <div class="notif-toggle-row"><div><b>Đã mở phiên Shopee</b></div><button class="switch-pill ${S.pushPrefs.onLinkOpen ? 'on' : ''}" onclick="App.togglePushPref('onLinkOpen')"></button></div>
        <div class="notif-toggle-row"><div><b>Shopee đã ghi nhận đơn</b></div><button class="switch-pill ${S.pushPrefs.onShopeeRecorded ? 'on' : ''}" onclick="App.togglePushPref('onShopeeRecorded')"></button></div>
        <div class="notif-toggle-row"><div><b>Tiền tạm ứng / Đã chốt về Ví</b></div><button class="switch-pill ${S.pushPrefs.onPayoutDone ? 'on' : ''}" onclick="App.togglePushPref('onPayoutDone')"></button></div>
        <div class="notif-toggle-row"><div><b>Đơn không được hoàn / thu hồi</b></div><button class="switch-pill ${S.pushPrefs.onRejectedReason ? 'on' : ''}" onclick="App.togglePushPref('onRejectedReason')"></button></div>
      </div>

      <div class="htms-card">
        <div class="notif-toggle-row" style="border:0;padding:2px 0;">
          <div style="display:inline-flex;align-items:center;gap:8px;">${ICO.tuiPouch()} <b>Tự động hoàn về Túi Thần Tài</b></div>
          <button class="switch-pill ${S.autoTui ? 'on' : ''}" onclick="App.toggleAutoTui()"></button>
        </div>
      </div>

      <div class="htms-card">
        <div class="notif-toggle-row" style="border:0;padding:2px 0;">
          <div>
            <b>Đồng bộ Share từ iPhone (Tùy chọn)</b>
            <div style="font-size:11px;color:#475569;margin-top:2px;">Bật khi demo Phím tắt iOS không thoát Shopee</div>
          </div>
          <button class="switch-pill ${S.syncEnabled ? 'on' : ''}" onclick="App.toggleSyncEnabled()"></button>
        </div>
        ${
          S.syncEnabled
            ? `<div class="sync-code-box" style="margin-top:8px;">https://ntfy.sh/${esc(S.syncChannel || DEFAULT_SYNC_CHANNEL)}</div>
               <div style="display:flex;gap:6px;">
                 <button class="btn-secondary" style="flex:1;padding:8px;font-size:11.5px;" onclick="App.copyText('https://ntfy.sh/${esc(S.syncChannel || DEFAULT_SYNC_CHANNEL)}')">Sao chép URL</button>
                 <button class="btn-primary" style="flex:1;padding:8px;font-size:11.5px;" onclick="App.syncNow(true)">Đồng bộ ngay</button>
               </div>`
            : ''
        }
      </div>

      <div class="htms-card" onclick="App.openNotifCenter()" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;min-height:44px;">
        <b style="font-size:12.5px;color:#111827;">Hộp thư thông báo (${S.notifications.length})</b>
        <span style="color:#a50064;font-weight:800;">›</span>
      </div>

      <div class="htms-card" onclick="App.openMobileTesterMenu()" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;min-height:44px;background:#f8fafc;">
        <span style="font-size:12px;color:#475569;font-weight:600;">Công cụ chuyển chế độ &amp; Reset (Dành cho người test)</span>
        <span style="color:#475569;font-weight:800;">›</span>
      </div>
    `;
  }

  /* ================= NOTIFICATION INBOX ================= */
  function renderNotifsScreen() {
    return `
      <div class="htms-wrap">
        <div class="htms-scroll" style="padding-bottom:24px;">
          <div class="history-pink-top" style="padding-bottom:10px;">
            <div class="htms-nav-bar">
              <button class="htms-back" onclick="App.goHTMS('home')">
                <span class="htms-back-circle">←</span>
                <span>Thông báo</span>
              </button>
              <button class="htms-tool-pill" onclick="App.markAllNotifsRead()">Đã đọc</button>
            </div>
          </div>
          <div style="padding:10px 14px;">
            ${
              S.notifications.length
                ? S.notifications.map((n) => `
                    <div class="notif-feed-item ${n.unread ? 'unread' : ''} ${esc(n.type)}" onclick="${n.orderId ? `App.openOrderDetail('${esc(n.orderId)}')` : ''}">
                      <b>${esc(n.title)}</b>
                      <p>${esc(n.body)}</p>
                      <small>${esc(n.time)}</small>
                    </div>`).join('')
                : `<div class="hist-empty">${ICO.emptyBox()}<div style="font-size:13px;font-weight:700;margin-top:6px;">Chưa có thông báo mới</div></div>`
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ================= ORDER DETAIL (FULL 5-STEP RECONCILIATION · COD SAFE · PLAIN LANGUAGE) ================= */
  function renderOrderDetail() {
    const o = activeOrdersList().find((x) => x.id === S.selectedOrderId) || activeOrdersList()[0];
    if (!o) return renderHTMS();

    const isFail = o.status === 'revoked' || o.status === 'rejected';
    const isFinalDone = o.status === 'done' && o.finalized;
    const isAdvancePaid = o.status === 'done' && !o.finalized;

    const stPillBg = isFinalDone
      ? '#dcfce7;color:#15803d'
      : isAdvancePaid
      ? '#fef3c7;color:#92400e'
      : isFail
      ? '#fee2e2;color:#b91c1c'
      : '#fce7f3;color:#a50064';

    const stLabel = isFinalDone
      ? 'Đã chốt'
      : isAdvancePaid
      ? 'Tiền tạm ứng 48H'
      : o.status === 'revoked'
      ? 'Thu hồi tạm ứng'
      : o.status === 'rejected'
      ? 'Không được hoàn'
      : `Bước ${o.step}/5`;

    const stepLabels = ['Mở link', 'Sàn nhận', 'Giao xong', 'Tạm ứng', isFail ? 'Không hoàn' : 'Đã chốt'];

    const totals = calcTotals();
    return `
      <div class="htms-wrap">
        <div class="htms-scroll" style="padding-bottom:30px;">
          <div class="history-pink-top">
            <div class="htms-nav-bar">
              <button class="htms-back" onclick="App.goHTMS('history')">
                <span class="htms-back-circle">←</span>
                <span>Chi tiết hoàn tiền</span>
              </button>
              ${renderTopTools(totals)}
            </div>
          </div>

          <div class="htms-card" style="margin-top:4px;">
            <div style="display:flex;align-items:center;gap:11px;padding-bottom:10px;border-bottom:1px solid #f1f5f9;">
              <div class="brand-svg-box sm">${o.isGift ? BRAND_SVG.gift(38) : BRAND_SVG.shopee(38)}</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:11.5px;color:#475569;font-weight:600;">${esc(o.productName)}</div>
                <div style="font-size:19px;font-weight:800;color:${o.status === 'revoked' ? '#b91c1c' : '#111827'};margin-top:1px;">
                  ${o.status === 'revoked' ? '-' : o.status === 'done' ? '+' : '~'}${vnd(o.cb)}
                </div>
              </div>
              <span style="padding:4px 9px;border-radius:99px;font-size:10.5px;font-weight:800;white-space:nowrap;background:${stPillBg};">${stLabel}</span>
            </div>

            ${
              isAdvancePaid
                ? `<div style="margin-top:8px;padding:7px 9px;border-radius:9px;background:#fffbeb;border:1px solid #fde68a;font-size:11px;color:#92400e;line-height:1.38;">
                    <b>Lưu ý về Tiền tạm ứng 48H:</b> Bạn dùng được ngay số tiền này (hạn mức Hoàn nhanh 48H: <b>${vnd(totals.fast48Month)} / 100.000đ</b> tháng này). MoMo vẫn đang kiểm tra đơn với Shopee (60–120 ngày); nếu đơn bị trả hàng/hoàn tiền, khoản tạm ứng sẽ bị thu hồi trong 7 ngày.
                  </div>`
                : isFinalDone
                ? `<div style="margin-top:8px;padding:7px 9px;border-radius:9px;background:#f0fdf4;border:1px solid #86efac;font-size:11px;color:#15803d;line-height:1.38;">
                    <b>Đã chốt vĩnh viễn:</b> MoMo và Shopee đã kiểm tra xong đơn này. Số tiền hoàn đã thuộc về bạn và không thể bị thu hồi.
                  </div>`
                : !isFail
                ? `<div style="margin-top:8px;padding:7px 9px;border-radius:9px;background:#fdf2f8;border:1px solid #fbcfe8;font-size:11px;color:#831843;line-height:1.38;">
                    <b>Hạn mức Hoàn nhanh 48H tháng này:</b> Đã dùng <b>${vnd(totals.fast48Month)} / 100.000đ</b> (còn ${vnd(totals.fast48Remaining)}). Vượt 100.000đ/tháng đơn vẫn được hoàn theo kỳ đối soát thường (60 ngày).
                  </div>`
                : ''
            }

            <div class="detail-row"><span class="lbl">Mã đơn</span><b style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;" onclick="App.copyText('${esc(o.id)}')">${esc(o.id)} ${ICO.copyPink()}</b></div>
            <div class="detail-row"><span class="lbl">Thời gian đặt</span><b>${esc(o.buyTime)}</b></div>
            ${o.payMethod ? `<div class="detail-row"><span class="lbl">Thanh toán</span><b>${esc(o.payMethod)}${o.payMethod === 'COD' ? ' (tính hoàn sau khi giao)' : ''}</b></div>` : ''}
            <div class="detail-row"><span class="lbl">Đích nhận</span><b>${destLabel()}</b></div>
            ${o.sourceUrl ? `<div class="detail-row"><span class="lbl">Shopee</span><a href="${esc(o.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="color:#a50064;font-weight:700;font-size:11.5px;text-decoration:none;">Mở lại link ↗</a></div>` : ''}
          </div>

          <div class="htms-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <span style="font-size:13px;font-weight:800;color:#111827;">Tiến trình đơn hàng</span>
              ${o.isSimulated ? `<span class="sim-pill">Mô phỏng</span>` : ''}
            </div>

            <div class="h-stepper-5">
              ${stepLabels.map((lbl, idx) => {
                const n = idx + 1;
                let cls = '';
                if (isFail && n === o.step) cls = 'fail';
                else if (isFinalDone || n < o.step || (isAdvancePaid && n <= 4)) cls = 'done';
                else if ((isAdvancePaid && n === 5) || (!isFail && o.status === 'tracking' && n === o.step)) cls = 'active';
                return `<div class="h-step-5 ${cls}"><div class="h-step-num">${cls === 'done' ? '✓' : cls === 'fail' ? '!' : n}</div><small>${lbl}</small></div>`;
              }).join('')}
            </div>

            <div class="v-timeline">
              ${(o.timeline || []).map((t) => {
                const stateCls = t.fail ? 'fail' : t.done ? 'done' : t.active ? 'active' : 'pending';
                const dotTxt = t.fail ? '!' : t.done ? '✓' : t.active ? '•' : '';
                return `
                  <div class="v-tl-item ${stateCls}">
                    <div class="v-tl-dot">${dotTxt}</div>
                    <div class="v-tl-body">
                      <b>${esc(t.title)}</b>
                      <small>${esc(t.time)}</small>
                      ${t.sub ? `<div style="font-size:11px;color:#475569;margin-top:2px;line-height:1.34;">${esc(t.sub)}</div>` : ''}
                      ${t.push ? `<div><span class="v-push-tag">${esc(t.push)}</span></div>` : ''}
                    </div>
                  </div>`;
              }).join('')}
            </div>

            ${
              isFail
                ? `<div class="reason-alert-box">
                    <h4>Lý do: ${esc(o.reasonTitle)}</h4>
                    <p>${esc(o.reasonDetail)}</p>
                    <div class="reason-rule-cite">${esc(o.reasonRule)}</div>
                    <div style="display:flex;gap:8px;margin-top:10px;">
                      <button class="btn-primary" style="flex:1;padding:10px;min-height:44px;font-size:11.5px;background:${o.disputed ? '#15803d' : '#b91c1c'};${o.disputed ? 'opacity:0.9;cursor:default;' : ''}" ${o.disputed ? 'disabled' : ''} onclick="App.openDisputeSheet('${esc(o.id)}')">
                        ${o.disputed ? '✓ Đã gửi tra soát (chờ ≤24h)' : 'Gửi tra soát'}
                      </button>
                      <button class="btn-secondary" style="padding:10px 14px;min-height:44px;font-size:11.5px;width:auto;white-space:nowrap;" onclick="App.openRuleInHandbook('${esc(o.ruleNum || '08')}')">Xem quy định</button>
                    </div>
                  </div>`
                : ''
            }

            ${
              o.status === 'tracking' || isAdvancePaid
                ? `<div style="margin-top:10px;padding-top:10px;border-top:1px dashed #e2e8f0;display:flex;flex-direction:column;gap:7px;">
                    <div style="font-size:10.5px;color:#64748b;font-weight:700;">Nút mô phỏng tiến trình (dùng cho demo / test):</div>
                    <button class="btn-primary" style="padding:10px;min-height:44px;font-size:12px;" onclick="App.advanceOrderStep('${esc(o.id)}')">
                      ${
                        o.step === 1
                          ? 'Tua bước 2: Shopee ghi nhận (+4 giờ)'
                          : o.step === 2
                          ? (o.payMethod === 'COD' ? 'Tua bước 3: Giao xong & đã trả COD (+3 ngày)' : 'Tua bước 3: Giao xong & hết đổi trả (+3 ngày)')
                          : o.step === 3
                          ? 'Tua bước 4: Nhận tiền tạm ứng 48H (+5 ngày)'
                          : 'Tua bước 5: Chốt vĩnh viễn với Shopee (+60 ngày)'
                      }
                    </button>
                    <button class="btn-secondary" style="padding:9px;min-height:42px;font-size:11.5px;background:#fef2f2;border-color:#fca5a5;color:#991b1b;" onclick="App.simulateRevokeOrder('${esc(o.id)}')">
                      Mô phỏng tình huống bị thu hồi tạm ứng
                    </button>
                  </div>`
                : ''
            }

            ${
              isFinalDone
                ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid #f1f5f9;display:flex;flex-direction:column;gap:7px;">
                    <button class="btn-primary" style="padding:10px;min-height:44px;font-size:12px;" onclick="App.goHTMS('home')">Kiểm tra đơn Shopee tiếp theo →</button>
                    <button class="btn-secondary" style="padding:9px;min-height:42px;font-size:11.5px;" onclick="App.openRuleInHandbook('06')">Xem quy định giúp đơn này được chốt</button>
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ================= SHOPEE CHECKOUT SIMULATOR (LIVE VOUCHER RECALC + HONEST SIM TAG) ================= */
  function renderEcomSim() {
    const sc = S.activeScenario || SCENARIOS.valid_300k;
    const discount = S.ecomVoucherApplied ? (sc.voucherDiscount || 0) : 0;
    const finalPrice = Math.max(0, (sc.price || 300000) - discount);
    const liveCalc = sc.verdict === 'no' ? { estMin: 0, estMax: 0, estMid: 0 } : calcCashbackRange(finalPrice);

    return `
      <div class="ecom-wrap">
        <div class="ecom-top-bar shopee">
          <button style="background:rgba(255,255,255,0.22);border:0;color:#fff;border-radius:99px;padding:5px 11px;font-size:11px;font-weight:700;cursor:pointer;min-height:32px;" onclick="App.goHTMS('home')">← MoMo</button>
          <span style="font-size:13px;font-weight:800;color:#fff;">Shopee · Thanh toán</span>
          <span style="background:rgba(0,0,0,0.28);color:#fff;font-size:9.5px;font-weight:700;padding:3px 7px;border-radius:99px;">Mô phỏng</span>
        </div>

        <div class="ecom-body">
          <div style="background:#fff;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #f1f5f9;display:flex;gap:10px;align-items:center;">
            <div class="brand-svg-box">${BRAND_SVG.shopee(46)}</div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:12.5px;font-weight:700;color:#111827;">${esc(sc.title)}</div>
              <div style="font-size:14px;font-weight:800;color:#ee4d2d;margin-top:3px;">${vnd(sc.price)}</div>
            </div>
          </div>

          <div style="background:#fff;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #f1f5f9;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <b style="font-size:12.5px;">Voucher của Shop</b>
                <div style="font-size:11px;color:#475569;">${S.ecomVoucherApplied ? 'Đang áp dụng · Hoàn tính trên giá sau giảm' : 'Đã bỏ mã · Hoàn tính trên giá gốc'}</div>
              </div>
              <button class="pill-btn ${S.ecomVoucherApplied ? 'active' : ''}" style="min-height:36px;${S.ecomVoucherApplied ? 'background:#ee4d2d;border-color:#ee4d2d;' : ''}" onclick="App.toggleEcomVoucher()">
                ${S.ecomVoucherApplied ? `-${vnd(sc.voucherDiscount)}` : 'Áp mã'}
              </button>
            </div>
          </div>

          <div style="background:#fff;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #f1f5f9;">
            <div style="font-size:12.5px;font-weight:800;margin-bottom:8px;">Phương thức thanh toán</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${['SPayLater', 'Ngân hàng', 'COD'].map((m) => `<button class="pill-btn ${S.ecomPayMethod === m ? 'active' : ''}" style="min-height:36px;${S.ecomPayMethod === m ? 'background:#ee4d2d;border-color:#ee4d2d;' : ''}" onclick="App.setEcomPay('${m}')">${m}</button>`).join('')}
            </div>
            ${
              S.ecomPayMethod === 'COD'
                ? `<div style="margin-top:7px;font-size:11px;color:#92400e;background:#fffbeb;padding:6px 8px;border-radius:8px;">Đơn COD vẫn được hoàn tiền — MoMo chỉ tạm ứng 48H <b>sau khi giao hàng &amp; thanh toán thành công</b>.</div>`
                : ''
            }
          </div>

          ${
            S.demoMode === 'mvp'
              ? `<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <div style="font-size:11.5px;font-weight:800;color:#15803d;">MoMo ước tính hoàn (2,5% – 6,6%)</div>
                    <div style="font-size:10.5px;color:#475569;">Tính trên giá thực trả ${vnd(finalPrice)} · Trần 10.400đ/đơn</div>
                  </div>
                  <b style="font-size:13.5px;color:#15803d;">${formatRangeText(liveCalc.estMin, liveCalc.estMax)}</b>
                </div>`
              : ''
          }
        </div>

        <div class="ecom-footer" style="flex-direction:column;gap:6px;">
          <div style="width:100%;display:flex;justify-content:space-between;font-size:12px;">
            <span style="color:#475569;">Tổng thanh toán</span>
            <b style="font-size:15px;color:#ee4d2d;">${vnd(finalPrice)}</b>
          </div>
          <button class="btn-primary" style="background:#ee4d2d;padding:12px;min-height:46px;font-size:13.5px;" onclick="App.completeShopeeOrder(${finalPrice}, ${liveCalc.estMin}, ${liveCalc.estMax}, ${liveCalc.estMid})">Đặt hàng (Mô phỏng)</button>
        </div>
      </div>
    `;
  }

  /* ================= F2 LAYER 2: SESSION PRE-CHECK (NEUTRAL INFO ICONS · UNIFIED RATE/TIME) ================= */
  function openShopeeSessionPrecheckSheet() {
    track('f2_session_precheck_opened', { mode: S.demoMode });

    if (S.demoMode === 'control') {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:15px;font-weight:800;">Hoàn tiền Shopee</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;min-width:40px;min-height:40px;cursor:pointer;">✕</button>
        </div>
        <p style="font-size:12px;color:#475569;line-height:1.5;margin-bottom:12px;">• Giỏ hàng trống · 1 đơn riêng biệt · Không mua qua Live/Video.</p>
        <button class="btn-primary" style="min-height:44px;" onclick="App.launchShopeeSession(true)">Mua sắm ngay</button>
      `);
      return;
    }

    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="brand-svg-box sm">${BRAND_SVG.shopee(38)}</div>
          <div>
            <div style="font-size:14px;font-weight:800;color:#111827;">Mua sắm trên Shopee</div>
            <div style="font-size:11.5px;color:#15803d;font-weight:700;">Hoàn 2,5% – 6,6% · Tối đa 10.400đ/đơn</div>
          </div>
        </div>
        <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;min-width:40px;min-height:40px;cursor:pointer;">✕</button>
      </div>

      <div class="rule-compact-list">
        <div class="rule-compact-row"><span class="f2-rule-dot info">i</span> Để giỏ hàng trống trước khi mở Shopee từ MoMo</div>
        <div class="rule-compact-row"><span class="f2-rule-dot info">i</span> Không mở qua Shopee Live, Video hoặc Flash Sale</div>
        <div class="rule-compact-row"><span class="f2-rule-dot info">i</span> Thanh toán liền mạch trong 30 phút (Hoàn nhanh 48H tối đa 100k/tháng)</div>
      </div>

      <button class="btn-primary" style="padding:12px;min-height:44px;font-size:13px;" onclick="App.launchShopeeSession(true)">Mở Shopee &amp; Bật theo dõi ↗</button>
      <button class="btn-secondary" style="margin-top:7px;padding:10px;min-height:42px;font-size:11.5px;" onclick="App.closeSheet(); document.getElementById('htmsLinkInput')?.focus();">Dán link sản phẩm để kiểm tra kỹ hơn</button>
    `);
  }

  /* ================= F2 LAYER 1: 3-STATE VERIFIER (VERDICT + AMOUNT FIRST, NO DUPLICATE TRACK) ================= */
  function openF2CheckSheet(sc, opts = {}) {
    S.activeScenario = sc;
    S.cartConfirmed = false;

    if (!opts.skipTrack) {
      track('f2_precheck_opened', {
        scenario: sc.key,
        is_real_url: !!sc.isRealUrl,
        verdict: S.demoMode === 'control' ? 'control_none' : sc.verdict,
        mode: S.demoMode,
      });
    }

    if (S.demoMode === 'control') {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:14.5px;font-weight:800;">Dán link sản phẩm</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;min-width:40px;min-height:40px;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
          <div class="brand-svg-box">${BRAND_SVG.shopee(46)}</div>
          <div>
            <div style="font-size:13px;font-weight:800;">${esc(sc.title)}</div>
            <div style="margin-top:3px;font-size:12.5px;"><b style="color:#d82d8b;">${sc.price ? vnd(sc.price) : 'Shopee'}</b> · Dự kiến hoàn <b style="color:#15803d;">${vnd(sc.estMid || 1914)}</b></div>
          </div>
        </div>
        <div class="tips-accordion">
          <div class="tips-acc-body">• Không thêm sẵn vào giỏ · Không mua qua Live/Video · Mẹo: tách thành nhiều đơn để tối ưu hoàn.</div>
        </div>
        <button class="btn-primary" style="padding:12px;min-height:44px;font-size:14px;" onclick="App.proceedToShopee()">Mua ngay</button>
      `);
      return;
    }

    const vIcon = sc.verdict === 'ok' ? '✓' : sc.verdict === 'warn' ? '!' : '✕';
    const hasPrice = sc.price != null && sc.price > 0;
    const estRangeText =
      sc.verdict === 'no'
        ? (sc.isInvalidLink ? '—' : '0đ')
        : hasPrice
        ? formatRangeText(sc.estMin, sc.estMax)
        : '2,5% – 6,6% (tối đa 10.400đ)';

    const shortlinkConfirmHtml = sc.needsSourceConfirm
      ? `<div style="display:flex;flex-direction:column;gap:7px;margin-bottom:10px;">
          <button class="btn-primary" style="padding:10px;min-height:44px;font-size:12px;" onclick="App.confirmShortlinkSource('product')">Link từ trang sản phẩm thường</button>
          <button class="btn-secondary" style="padding:10px;min-height:44px;font-size:12px;background:#fef2f2;border-color:#fca5a5;color:#b91c1c;" onclick="App.confirmShortlinkSource('video')">Link từ Shopee Video / Live / Flash Sale</button>
        </div>`
      : '';

    const priceBarHtml =
      sc.isRealUrl && sc.verdict !== 'no' && !sc.needsSourceConfirm
        ? `<div style="margin-top:7px;">
            <div style="font-size:10.5px;color:#475569;font-weight:600;margin-bottom:4px;">${hasPrice ? 'Đổi mức giá thực trả để ước tính:' : 'Link không chứa giá · Chọn giá dự kiến để tính tiền hoàn:'}</div>
            <div class="price-quick-bar" style="margin-top:0;">
              ${[100000, 300000, 500000, 1000000].map((p) => `<button class="price-chip ${sc.price === p ? 'active' : ''}" onclick="App.updateRealPrice(${p})">${p >= 1000000 ? '1tr' : p / 1000 + 'k'}</button>`).join('')}
            </div>
          </div>`
        : '';

    const iconSvg =
      sc.brandKey && BRAND_SVG[sc.brandKey]
        ? BRAND_SVG[sc.brandKey](38)
        : sc.isInvalidLink
        ? BRAND_SVG.genericLink(38)
        : BRAND_SVG.shopee(38);

    // Build bottom CTAs: actionable fix buttons for violations, "Mở Shopee & Bật theo dõi" for valid/conditional!
    let ctaHtml = '';
    if (sc.needsSourceConfirm) {
      ctaHtml = `<button class="btn-secondary" style="padding:10px;min-height:42px;font-size:11.5px;" onclick="App.closeSheet()">Đóng</button>`;
    } else if (sc.isInvalidLink) {
      ctaHtml = `<button class="btn-primary" style="padding:11px;min-height:44px;font-size:12.5px;" onclick="App.closeSheet(); document.getElementById('htmsLinkInput')?.focus();">Dán lại link Shopee hợp lệ</button>`;
    } else if (sc.verdict === 'no') {
      ctaHtml = `
        ${sc.fixGuideTitle ? `<button class="btn-primary" style="padding:11.5px;min-height:44px;font-size:12.5px;" onclick="App.openFixGuideSheet()">${esc(sc.fixGuideTitle)} →</button>` : ''}
        <button class="btn-secondary" style="margin-top:7px;padding:10px;min-height:42px;font-size:11.5px;" onclick="${sc.realUrl ? 'App.openDirectExternalShopee()' : 'App.chooseDirectShopee()'}">Bỏ qua hoàn tiền · Mua thẳng Shopee</button>`;
    } else if (sc.isRealUrl) {
      ctaHtml = `
        <button class="btn-primary" style="padding:12px;min-height:44px;font-size:13px;" onclick="App.openRealShopeeAndTrack()">Mở Shopee &amp; Bật theo dõi ↗</button>
        <button class="btn-secondary" style="margin-top:7px;padding:9px;min-height:42px;font-size:11.5px;" onclick="App.openDirectExternalShopee()">Chỉ mở Shopee (không theo dõi)</button>`;
    } else {
      ctaHtml = `
        <button class="btn-primary" style="padding:12px;min-height:44px;font-size:13px;" onclick="App.proceedToShopee()">Mở Shopee &amp; Bật theo dõi →</button>
        <button class="btn-secondary" style="margin-top:7px;padding:9px;min-height:42px;font-size:11.5px;" onclick="App.chooseDirectShopee()">Vào thẳng Shopee (không qua MoMo)</button>`;
    }

    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div style="display:flex;gap:10px;align-items:center;min-width:0;">
          <div class="brand-svg-box sm">${iconSvg}</div>
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(sc.title)}</div>
            <div style="font-size:11.5px;color:#475569;">${hasPrice ? vnd(sc.price) : esc(sc.platform)}${sc.voucherDiscount ? ` → <b style="color:#ee4d2d;">${vnd(sc.netPrice)}</b>` : ''}</div>
          </div>
        </div>
        <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;min-width:40px;min-height:40px;cursor:pointer;flex:none;">✕</button>
      </div>

      <!-- 2-SECOND HEADLINE: VERDICT + ESTIMATE + RATE IN ONE COMPACT CARD -->
      <div class="f2-verdict ${sc.verdict}" style="margin-bottom:8px;">
        <span class="f2-rule-dot ${sc.verdict === 'ok' ? 'pass' : sc.verdict === 'warn' ? 'warn' : 'fail'}" style="width:24px;height:24px;font-size:12px;">${vIcon}</span>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap;">
            <b>${esc(sc.verdictTitle)}</b>
            ${!sc.isInvalidLink ? `<span style="font-size:14.5px;font-weight:800;color:${sc.verdict === 'no' ? '#b91c1c' : '#15803d'};">${estRangeText}</span>` : ''}
          </div>
          <p style="margin-top:2px;">${esc(sc.verdictDesc)}</p>
          ${!sc.isInvalidLink ? `<div style="margin-top:4px;font-size:10.5px;color:#475569;font-weight:600;">${esc(sc.rateLabel)}</div>` : ''}
          ${priceBarHtml}
        </div>
      </div>

      ${shortlinkConfirmHtml}

      <div class="rule-compact-list">
        ${sc.rules.map((r) => `<div class="rule-compact-row"><span class="f2-rule-dot ${r.state}">${r.state === 'pass' ? '✓' : r.state === 'info' ? 'i' : r.state === 'warn' ? '!' : '✕'}</span><span>${esc(r.text)}</span></div>`).join('')}
      </div>

      ${ctaHtml}
    `);
  }

  /* ================= SILENT INCOMING SHARE HANDLER ================= */
  function handleIncomingSharePayload(rawShareText, sourceLabel = 'share') {
    const sc = verifyRealShopeeInput(rawShareText, null, sourceLabel);
    S.root = 'htms';
    S.htmsTab = 'home';
    track('share_received', { source: sourceLabel, verdict: sc.verdict, is_real: !!sc.isRealUrl });
    render();
    openF2CheckSheet(sc);
    pushMoMoNotification(
      sc.verdict === 'no' ? 'Link không đủ điều kiện (0đ)' : 'Đã kiểm tra link Shopee',
      sc.verdict === 'no' ? sc.verdictTitle : `${sc.title.slice(0, 44)} · ${sc.price ? vnd(sc.estMin) + ' – ' + vnd(sc.estMax) : '2,5% – 6,6%'}.`,
      null,
      sc.verdict === 'no' ? 'fail' : 'ok',
      5000,
      true
    );
  }

  function render() {
    const rootEl = document.getElementById('screenRoot');
    const sb = document.getElementById('iosStatusBar');
    if (sb) sb.className = 'ios-statusbar' + (S.root === 'ecom-sim' ? ' light' : '');
    const sbTime = document.getElementById('sbTime');
    if (sbTime) sbTime.innerHTML = `${timeHHMM()} <span class="sb-loc">➤</span>`;

    if (S.root === 'splash') rootEl.innerHTML = `${renderMomoHome()}<div class="splash-overlay" id="splashOverlay">${renderSplash()}</div>`;
    else if (S.root === 'momo-home') rootEl.innerHTML = renderMomoHome();
    else if (S.root === 'htms') rootEl.innerHTML = renderHTMS();
    else if (S.root === 'order-detail') rootEl.innerHTML = renderOrderDetail();
    else if (S.root === 'ecom-sim') rootEl.innerHTML = renderEcomSim();
    else if (S.root === 'notifs') rootEl.innerHTML = renderNotifsScreen();

    syncPresenterModeUI();
    renderPresenterLogs();
  }

  function markSplashSeen() {
    try { sessionStorage.setItem(SPLASH_SEEN_KEY, '1'); } catch (_) {}
  }

  window.App = {
    setDemoMode(mode) {
      S.demoMode = mode;
      S.histFilter = 'all';
      saveState();
      track('test_mode_switched', { mode });
      closeSheet();
      render();
    },
    tapHeaderTitle: handleSecretTitleTap,
    openMobileTesterMenu,
    openSplash() { closeSheet(); hideOsToast(); S.root = 'splash'; track('splash_viewed'); render(); },
    dismissSplash() {
      markSplashSeen();
      const overlay = document.getElementById('splashOverlay');
      if (overlay) { overlay.classList.add('closing'); setTimeout(() => { S.root = 'momo-home'; render(); }, 180); }
      else { S.root = 'momo-home'; render(); }
    },
    enterFromSplash() { markSplashSeen(); track('splash_cta_clicked'); this.goHTMS('home'); },
    goRoot(screen) { closeSheet(); hideOsToast(); S.root = screen; render(); },
    goHTMS(tab) { closeSheet(); hideOsToast(); S.root = 'htms'; S.htmsTab = tab; if (tab !== 'handbook') S.highlightRuleNum = null; track('tab_viewed', { tab }); render(); },
    openRuleInHandbook(num) {
      closeSheet();
      hideOsToast();
      S.root = 'htms';
      S.htmsTab = 'handbook';
      S.highlightRuleNum = num || null;
      track('tab_viewed', { tab: 'handbook', rule: num || 'all' });
      render();
      setTimeout(() => {
        const el = document.getElementById('ruleCard_' + num);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    },
    openNotifCenter() {
      closeSheet();
      hideOsToast();
      S.root = 'notifs';
      S.notifications.forEach((n) => (n.unread = false));
      saveState();
      render();
    },
    openShopeeSessionPrecheck() { if (S.root !== 'htms') { S.root = 'htms'; S.htmsTab = 'home'; render(); } openShopeeSessionPrecheckSheet(); },

    openFixGuideSheet() {
      const sc = S.activeScenario;
      if (!sc || !sc.fixGuideSteps) return;
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:14.5px;font-weight:800;color:#111827;">${esc(sc.fixGuideTitle)}</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;min-width:40px;min-height:40px;cursor:pointer;">✕</button>
        </div>
        <div class="rule-compact-list" style="gap:9px;">
          ${sc.fixGuideSteps.map((st, idx) => `<div class="rule-compact-row" style="align-items:flex-start;"><span class="hb-num-dot" style="width:20px;height:20px;font-size:10px;">${idx + 1}</span><span>${esc(st)}</span></div>`).join('')}
        </div>
        <button class="btn-primary" style="padding:11px;min-height:44px;font-size:12.5px;" onclick="App.closeSheet(); document.getElementById('htmsLinkInput')?.focus();">Quay lại dán link 1 sản phẩm riêng</button>
      `);
    },

    launchShopeeSession(openExternal = true) {
      closeSheet();
      track('choice_via_momo_clicked', { scenario: 'shopee_session_direct' });
      const nowMs = Date.now();
      const newId = '#261215' + Math.random().toString(36).slice(2, 7).toUpperCase();
      if (S.demoMode !== 'control') {
        S.orders.unshift({
          id: newId,
          title: `Mã phiên: ${newId}`,
          productName: 'Phiên mua sắm Shopee (chưa dán link SKU)',
          sub: 'Shopee',
          sourceUrl: 'https://shopee.vn/',
          cb: 12000,
          estLabel: '2,5% – 6,6%',
          status: 'tracking',
          step: 1,
          fast48h: true,
          isSimulated: true,
          payMethod: 'SPayLater',
          buyTs: nowMs,
          buyTime: formatDateTime(nowMs),
          timeline: [
            { step: 1, title: 'Đã mở phiên Shopee từ MoMo', time: formatShortTime(nowMs), sub: 'Đã ghi nhận phiên · Hãy hoàn tất 1 đơn riêng trong 30 phút', push: S.pushPrefs.onLinkOpen ? 'Đã báo bật phiên' : null, done: true },
            { step: 2, title: 'Chờ Shopee ghi nhận đơn', time: 'Dự kiến 4 – 48 giờ', sub: 'Đang chờ bạn thanh toán trên Shopee · Không cần dán lại link', active: true },
          ],
        });
        S.selectedOrderId = newId;
        S.root = 'order-detail';
        saveState();
        render();
        if (S.pushPrefs.onLinkOpen) {
          pushMoMoNotification('Đã bật theo dõi phiên Shopee', `Phiên ${newId} · Hoàn tất 1 đơn riêng trong 30 phút.`, newId, 'ok', 5000, true);
        }
      }
      if (openExternal) window.open('https://shopee.vn/', '_blank', 'noopener,noreferrer');
    },

    async requestNativeNotifications() {
      if (typeof Notification === 'undefined') {
        pushMoMoNotification('Chưa hỗ trợ trên trình duyệt này', 'Trên iPhone, thêm trang ra Màn hình chính rồi mở lại để bật thông báo.', null, 'warn', 5000, false, false);
        return;
      }
      try {
        const res = await Notification.requestPermission();
        track('f3_native_notif_permission', { result: res });
        render();
        if (res === 'granted') pushMoMoNotification('Đã bật thông báo hoàn tiền', 'MoMo sẽ gửi thông báo khi đơn đổi trạng thái.', null, 'ok', 4500, true, false);
      } catch (_) {}
    },

    testNativeNotification() {
      pushMoMoNotification('Đã chốt +1.947đ về Túi Thần Tài', 'Đơn Shopee #2612054AUJX16S hoàn tất kiểm tra đơn.', '#2612054AUJX16S', 'ok', 4500, true, false);
    },

    toggleBalance() { S.hideBalance = !S.hideBalance; saveState(); render(); },
    toggleAutoTui() { S.autoTui = !S.autoTui; saveState(); render(); },
    toggleCartConfirm() { S.cartConfirmed = !S.cartConfirmed; track('f2_cart_rule_confirmed', { checked: S.cartConfirmed }); },
    toggleSyncEnabled() {
      S.syncEnabled = !S.syncEnabled;
      saveState();
      if (S.syncEnabled) startLiveSyncListener();
      else stopLiveSyncListener();
      render();
    },

    confirmShortlinkSource(kind) {
      const sc = S.activeScenario;
      if (!sc) return;
      if (kind === 'video') {
        openF2CheckSheet({
          ...sc,
          key: 'real_shortlink_video',
          needsSourceConfirm: false,
          verdict: 'no',
          verdictTitle: 'KHÔNG ĐỦ ĐIỀU KIỆN · SHOPEE VIDEO / LIVE',
          verdictDesc: 'Đơn từ Video/Live/Flash Sale bị loại trừ theo chính sách đối tác Shopee.',
          estMin: 0, estMax: 0, estMid: 0,
          rateLabel: '0đ · Kênh loại trừ',
          fast48h: false,
          fixGuideTitle: 'Cách mua sản phẩm này để được hoàn tiền',
          fixGuideSteps: [
            'Tìm lại đúng sản phẩm này từ ô tìm kiếm Shopee (không mở từ Video/Live).',
            'Sao chép link trang sản phẩm thường và dán lại vào MoMo.',
          ],
          rules: [
            { state: 'fail', text: 'Chưa đạt: Link từ Shopee Video / Live / Flash Sale (0đ)' },
            { state: 'info', text: 'Cách khắc phục: Mở trực tiếp từ trang sản phẩm thường' },
          ],
        }, { skipTrack: true });
      } else {
        openF2CheckSheet({
          ...sc,
          key: 'real_shortlink_product',
          needsSourceConfirm: false,
          verdict: 'warn',
          verdictTitle: 'ĐỦ ĐIỀU KIỆN NẾU GIỮ 3 ĐIỀU KIỆN SAU',
          verdictDesc: 'Link sản phẩm Shopee hợp lệ · Giữ đủ 3 điều kiện khi thanh toán để nhận hoàn.',
          rules: [
            { state: 'pass', text: 'Đã kiểm: Link sản phẩm thường & Tài khoản đã eKYC' },
            { state: 'info', text: 'Cần giữ: Giỏ trống & thanh toán 1 đơn riêng biệt' },
            { state: 'info', text: 'Cần giữ: Thanh toán liền mạch trong 30 phút' },
          ],
        }, { skipTrack: true });
      }
    },

    updateRealPrice(val) {
      const p = parseInt(val, 10);
      if (!S.activeScenario || isNaN(p) || p < 1000) return;
      const sc = S.activeScenario;
      const calc = calcCashbackRange(p);
      sc.price = p;
      sc.netPrice = p;
      sc.estMin = calc.estMin;
      sc.estMax = calc.estMax;
      sc.estMid = calc.estMid;
      // Re-render in place WITHOUT re-firing f2_precheck_opened!
      openF2CheckSheet(sc, { skipTrack: true });
    },

    handleHomeSearch() {
      const val = (document.getElementById('homeSearchInput')?.value || '').trim();
      this.goHTMS('home');
      if (val) setTimeout(() => this.parseAndVerifyUrl(val), 80);
    },

    async handlePasteInput(fromBtn) {
      const inp = document.getElementById('htmsLinkInput');
      const helper = document.getElementById('pasteHelperMsg');
      if (helper) { helper.style.display = 'none'; helper.textContent = ''; }
      let val = inp ? inp.value.trim() : '';
      if (fromBtn && !val && navigator.clipboard && navigator.clipboard.readText) {
        try {
          const clip = (await navigator.clipboard.readText()).trim();
          if (clip) { val = clip; if (inp) inp.value = clip; }
        } catch (_) {}
      }
      if (!val) {
        if (helper) {
          helper.textContent = 'Hãy dán đường dẫn sản phẩm Shopee vào ô trên hoặc chọn 1 mẫu bên dưới.';
          helper.style.display = 'block';
        }
        if (inp) inp.focus();
        return;
      }
      this.parseAndVerifyUrl(val);
    },

    parseAndVerifyUrl(raw) { openF2CheckSheet(verifyRealShopeeInput(raw)); },
    openScenario(key) { const sc = SCENARIOS[key]; if (!sc) return; if (S.root !== 'htms') { S.root = 'htms'; S.htmsTab = 'home'; render(); } openF2CheckSheet({ ...sc }); },
    demoScenario(key) { this.openScenario(key); },
    openDirectExternalShopee() { const sc = S.activeScenario; closeSheet(); track('choice_direct_shopee', { scenario: sc ? sc.key : 'unknown' }); if (sc && sc.realUrl) window.open(sc.realUrl, '_blank', 'noopener,noreferrer'); },
    chooseDirectShopee() { const sc = S.activeScenario; closeSheet(); track('choice_direct_shopee', { scenario: sc ? sc.key : 'unknown' }); pushMoMoNotification('Đã ghi nhận lựa chọn', 'Bạn chọn mua thẳng trên Shopee (không qua MoMo).', null, 'info', 3500, false, false); },

    openRealShopeeAndTrack() {
      const sc = S.activeScenario;
      if (!sc || !sc.realUrl) { this.proceedToShopee(); return; }
      closeSheet();
      const nowMs = Date.now();
      const estCb = sc.estMid || 10000;
      track('choice_via_momo_clicked', { scenario: sc.key, is_real_url: true, cb_bucket: cbBucket(estCb) });
      const newId = '#261215' + Math.random().toString(36).slice(2, 7).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã phiên: ${newId}`,
        productName: sc.price ? `${sc.title} (${vnd(sc.netPrice)})` : sc.title,
        sub: 'Shopee',
        sourceUrl: sc.realUrl,
        cb: estCb,
        estLabel: sc.price ? `${vnd(sc.estMin)} – ${vnd(sc.estMax)}` : '2,5% – 6,6%',
        status: 'tracking',
        step: 1,
        fast48h: true,
        isSimulated: true,
        payMethod: 'SPayLater',
        buyTs: nowMs,
        buyTime: formatDateTime(nowMs),
        timeline: [
          { step: 1, title: 'Đã mở link Shopee từ MoMo', time: formatShortTime(nowMs), sub: 'Đã ghi nhận phiên · Hoàn tất 1 đơn riêng trong 30 phút', push: S.pushPrefs.onLinkOpen ? 'Đã báo bật phiên' : null, done: true },
          { step: 2, title: 'Chờ Shopee ghi nhận đơn', time: 'Dự kiến 4 – 48 giờ', sub: 'Bạn không cần làm gì thêm sau khi đặt hàng', active: true },
        ],
      });
      S.selectedOrderId = newId;
      S.root = 'order-detail';
      saveState();
      render();
      if (S.pushPrefs.onLinkOpen) {
        pushMoMoNotification('Đã bật theo dõi đơn Shopee', `Phiên ${newId} · Hoàn tất thanh toán trong 30 phút.`, newId, 'ok', 5000, true);
      }
      window.open(sc.realUrl, '_blank', 'noopener,noreferrer');
    },

    proceedToShopee() {
      const sc = S.activeScenario || SCENARIOS.valid_300k;
      closeSheet();
      track('choice_via_momo_clicked', { scenario: sc.key, cb_bucket: cbBucket(sc.estMid) });
      S.ecomVoucherApplied = true;
      S.ecomPayMethod = 'SPayLater';
      S.root = 'ecom-sim';
      saveState();
      render();
    },

    toggleEcomVoucher() { S.ecomVoucherApplied = !S.ecomVoucherApplied; render(); },
    setEcomPay(m) { S.ecomPayMethod = m; render(); },

    completeShopeeOrder(finalPrice, estMin, estMax, estMid) {
      const sc = S.activeScenario || SCENARIOS.valid_300k;
      track('shopee_order_placed_sim', { pay_method: S.ecomPayMethod, cb_bucket: cbBucket(estMid) });

      if (S.demoMode === 'control') {
        S.root = 'htms';
        S.htmsTab = 'history';
        S.histFilter = 'tracking';
        render();
        return;
      }

      const nowMs = Date.now();
      const newId = '#261215' + Math.random().toString(36).slice(2, 7).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã đơn: ${newId}`,
        productName: `${sc.title} (${vnd(finalPrice)})`,
        sub: 'Shopee',
        cb: estMid,
        estLabel: formatRangeText(estMin, estMax),
        status: 'tracking',
        step: 1,
        fast48h: true,
        isSimulated: true,
        payMethod: S.ecomPayMethod,
        buyTs: nowMs,
        buyTime: formatDateTime(nowMs),
        timeline: [
          { step: 1, title: 'Đã mở link & đặt đơn Shopee', time: formatShortTime(nowMs), sub: `Giá thực trả ${vnd(finalPrice)} · ${S.ecomPayMethod}`, push: S.pushPrefs.onLinkOpen ? 'Đã báo bật phiên' : null, done: true },
          { step: 2, title: 'Chờ Shopee ghi nhận đơn', time: 'Dự kiến sau 4 – 48 giờ', sub: 'Đang chờ Shopee đồng bộ mã đơn · Bạn không cần làm gì thêm', active: true },
        ],
      });
      S.selectedOrderId = newId;
      S.root = 'order-detail';
      saveState();
      render();
      if (S.pushPrefs.onLinkOpen) {
        pushMoMoNotification('Đã bật theo dõi đơn Shopee', `Đơn ${newId} · Ước tính ${formatRangeText(estMin, estMax)}.`, newId, 'info', 5000, true);
      }
    },

    demoOpenTrackedOrder() {
      let o = S.orders.find((x) => x.status === 'tracking');
      if (!o) {
        const sc = SCENARIOS.valid_300k;
        const nowMs = Date.now();
        const newId = '#261215VY300';
        o = {
          id: newId,
          title: `Mã đơn: ${newId}`,
          productName: `${sc.title} (${vnd(sc.netPrice)})`,
          sub: 'Shopee',
          cb: sc.estMid,
          estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)}`,
          status: 'tracking',
          step: 1,
          fast48h: true,
          isSimulated: true,
          payMethod: 'SPayLater',
          buyTs: nowMs,
          buyTime: formatDateTime(nowMs),
          timeline: [
            { step: 1, title: 'Đã mở link & đặt đơn Shopee', time: formatShortTime(nowMs), sub: `Giá thực trả ${vnd(sc.netPrice)} · SPayLater`, push: 'Đã báo bật phiên', done: true },
            { step: 2, title: 'Chờ Shopee ghi nhận đơn', time: 'Dự kiến sau 4 – 48 giờ', sub: 'Đang chờ Shopee đồng bộ mã đơn · Bạn không cần làm gì thêm', active: true },
          ],
        };
        S.orders.unshift(o);
        saveState();
      }
      this.openOrderDetail(o.id);
    },

    advanceOrderStep(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o) return;
      const base = o.buyTs || Date.now();
      const HOUR = 3600 * 1000;
      const DAY = 24 * HOUR;
      const isCod = o.payMethod === 'COD';

      if (o.step === 1) {
        o.step = 2;
        const t2 = base + 4 * HOUR;
        o.timeline = [
          o.timeline[0],
          { step: 2, title: `Shopee đã ghi nhận đơn ${o.id}`, time: formatShortTime(t2) + ' (+4 giờ)', sub: `Ước tính ${o.estLabel} · Không cần làm gì thêm`, push: S.pushPrefs.onShopeeRecorded ? 'Đã báo sàn ghi nhận' : null, done: true },
          { step: 3, title: isCod ? 'Chờ giao hàng & thanh toán COD' : 'Chờ giao hàng & hết hạn đổi trả', time: 'Dự kiến 3 – 7 ngày', sub: isCod ? 'Đơn COD chỉ tạm ứng hoàn sau khi giao & thanh toán xong' : 'Đang chờ giao thành công và qua thời hạn đổi trả', active: true },
        ];
        track('f3_milestone_reached', { step: 2, status: 'shopee_recorded' });
        saveState(); render();
        if (S.pushPrefs.onShopeeRecorded) pushMoMoNotification(`Shopee đã ghi nhận ${o.id}`, `Ước tính hoàn ${o.estLabel}. Chờ giao hàng xong để tạm ứng 48H.`, o.id, 'info', 5000, true);
      } else if (o.step === 2) {
        o.step = 3;
        const t3 = base + 3 * DAY;
        o.timeline = [
          o.timeline[0],
          o.timeline[1],
          { step: 3, title: isCod ? 'Đã giao hàng & thanh toán COD thành công' : 'Giao hàng xong & hết hạn đổi trả', time: formatShortTime(t3) + ' (+3 ngày)', sub: 'Đủ điều kiện nhận tạm ứng Hoàn Nhanh 48H', done: true },
          { step: 4, title: 'Đang chuẩn bị tiền tạm ứng 48H', time: 'Trong 48 giờ tới', sub: `Sẽ cộng +${vnd(o.cb)} (tiền tạm ứng) vào ${destLabel()} · Bạn không cần làm gì`, active: true },
        ];
        track('f3_milestone_reached', { step: 3, status: 'delivered' });
        saveState(); render();
      } else if (o.step === 3) {
        o.step = 4;
        o.status = 'done';
        o.finalized = false;
        const t4 = base + 5 * DAY;
        o.timeline = [
          o.timeline[0],
          o.timeline[1],
          o.timeline[2],
          { step: 4, title: `Tiền tạm ứng 48H (+${vnd(o.cb)}) về ${destLabel()}`, time: formatShortTime(t4) + ' (+5 ngày)', sub: 'Dùng được ngay · Vẫn có thể thu hồi nếu phát sinh khiếu nại trả hàng', push: S.pushPrefs.onPayoutDone ? 'Đã báo tạm ứng 48H' : null, done: true },
          { step: 5, title: 'Chờ MoMo kiểm tra chốt với Shopee (60–120 ngày)', time: 'Dự kiến sau 60 – 120 ngày', sub: 'Không cần làm gì thêm · Tự động chốt vĩnh viễn sau khi sàn xác nhận', active: true },
        ];
        track('f3_milestone_reached', { step: 4, status: 'advance_48h_paid', cb_bucket: cbBucket(o.cb) });
        saveState(); render();
        if (S.pushPrefs.onPayoutDone) pushMoMoNotification(`Tạm ứng 48H +${vnd(o.cb)} về ${destLabel()}`, `Đơn ${o.id} đã tạm ứng. MoMo sẽ chốt cuối với Shopee sau 60–120 ngày.`, o.id, 'ok', 5500, true);
      } else if (o.step === 4 && !o.finalized) {
        o.step = 5;
        o.status = 'done';
        o.finalized = true;
        const t5 = base + 65 * DAY;
        o.timeline[4] = {
          step: 5,
          title: `Đã chốt vĩnh viễn (+${vnd(o.cb)})`,
          time: formatShortTime(t5) + ' (+65 ngày)',
          sub: 'MoMo và Shopee đã kiểm tra xong · Tiền hoàn không thể bị thu hồi',
          push: S.pushPrefs.onPayoutDone ? 'Đã chốt tiền hoàn' : null,
          done: true,
        };
        track('f3_milestone_reached', { step: 5, status: 'finalized_60_120d', cb_bucket: cbBucket(o.cb) });
        saveState(); render();
        if (S.pushPrefs.onPayoutDone) pushMoMoNotification(`Đã chốt vĩnh viễn +${vnd(o.cb)}`, `Đơn ${o.id} đã hoàn tất kiểm tra đơn giữa MoMo và Shopee.`, o.id, 'ok', 5500, true);
      }
    },

    simulateRevokeOrder(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o) return;
      const base = o.buyTs || Date.now();
      const HOUR = 3600 * 1000;
      const DAY = 24 * HOUR;
      o.status = 'revoked';
      o.finalized = false;
      o.step = 5;
      o.reasonTitle = 'Đơn có trả hàng / hoàn tiền 1 phần trên Shopee';
      o.reasonDetail = `Theo chính sách Shopee, đơn phát sinh trả hàng/hoàn tiền 1 phần bị hủy toàn bộ hoa hồng nên MoMo thu hồi toàn bộ ${vnd(o.cb)} tiền tạm ứng 48H.`;
      o.reasonRule = 'Quy định 08 · Hủy đơn / Trả hàng / Hoàn tiền 1 phần → Thu hồi tạm ứng.';
      o.ruleNum = '08';
      o.disputed = false;
      o.timeline = [
        { step: 1, title: 'Đã mở link & đặt đơn Shopee', time: formatShortTime(base), sub: 'Đã ghi nhận phiên mua sắm', done: true },
        { step: 2, title: 'Shopee đã ghi nhận đơn', time: formatShortTime(base + 4 * HOUR) + ' (+4 giờ)', sub: 'Đơn hợp lệ ban đầu', done: true },
        { step: 3, title: 'Giao hàng thành công', time: formatShortTime(base + 3 * DAY) + ' (+3 ngày)', sub: 'Đơn đã giao', done: true },
        { step: 4, title: `Tạm ứng 48H (+${vnd(o.cb)} · Tiền tạm ứng)`, time: formatShortTime(base + 5 * DAY) + ' (+5 ngày)', sub: 'Chưa chốt cuối với Shopee', done: true },
        { step: 5, title: `Không được hoàn · Thu hồi tạm ứng (-${vnd(o.cb)})`, time: formatShortTime(base + 7 * DAY) + ' (+7 ngày)', sub: 'Phát sinh trả hàng / hoàn tiền 1 phần trên Shopee', push: 'Đã báo lý do thu hồi', fail: true },
      ];
      track('f3_revoke_reason_viewed', { reason_code: 'partial_return' });
      saveState(); render();
      if (S.pushPrefs.onRejectedReason) pushMoMoNotification(`Đơn ${o.id} không được hoàn (-${vnd(o.cb)})`, 'Lý do: Trả hàng / Hoàn tiền 1 phần trên Shopee.', o.id, 'fail', 5500, true);
    },

    openDisputeSheet(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o || o.disputed) return;
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h3 style="font-size:14.5px;font-weight:800;color:#111827;">Gửi tra soát đơn ${esc(o.id)}</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;min-width:40px;min-height:40px;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:11.5px;color:#475569;margin-bottom:8px;">Chọn lý do để MoMo kiểm tra lại với Shopee (phản hồi trong 24 giờ):</div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:9px;">
          <label class="dispute-opt"><input type="radio" name="disputeReason" value="no_return" checked /> Tôi không hủy hoặc trả hàng đơn này</label>
          <label class="dispute-opt"><input type="radio" name="disputeReason" value="not_live" /> Tôi mua từ trang sản phẩm thường, không qua Live/Video</label>
          <label class="dispute-opt"><input type="radio" name="disputeReason" value="other" /> Lý do khác</label>
        </div>
        <textarea id="disputeNote" rows="2" placeholder="Ghi chú thêm (không bắt buộc)..." style="width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:8px;font-size:12px;font-family:inherit;margin-bottom:10px;outline:none;"></textarea>
        <button class="btn-primary" style="padding:11px;min-height:44px;font-size:12.5px;" onclick="App.submitDisputeOrder('${esc(o.id)}')">Xác nhận gửi tra soát</button>
      `);
    },

    submitDisputeOrder(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o || o.disputed) { closeSheet(); return; }
      const checked = document.querySelector('input[name="disputeReason"]:checked');
      const reasonCode = checked ? checked.value : 'no_return';
      o.disputed = true;
      o.disputeReason = reasonCode;
      saveState();
      closeSheet();
      track('f3_dispute_submitted', { status: o.status, reason: reasonCode });
      render();
      pushMoMoNotification('Đã gửi yêu cầu tra soát', `Đơn ${id} đã được tiếp nhận. MoMo sẽ phản hồi trong 24 giờ.`, id, 'info', 4500, true, false);
    },

    togglePushPref(key) { S.pushPrefs[key] = !S.pushPrefs[key]; saveState(); track('f3_push_pref_toggled', { pref: key, enabled: S.pushPrefs[key] }); render(); },
    markAllNotifsRead() { S.notifications.forEach((n) => (n.unread = false)); saveState(); render(); },
    setHistFilter(f) { S.histFilter = f; render(); },
    setHistQuery(q) { S.histQuery = q; render(); const inp = document.getElementById('histSearchInput'); if (inp) { inp.focus(); inp.setSelectionRange(q.length, q.length); } },
    openOrderDetail(id) {
      hideOsToast();
      closeSheet();
      S.selectedOrderId = id;
      S.root = 'order-detail';
      S.notifications.forEach((x) => { if (x.orderId === id) x.unread = false; });
      saveState();
      track('f3_order_detail_opened', { status: (activeOrdersList().find((x) => x.id === id) || {}).status || 'unknown' });
      render();
    },
    openOtherBrand(name) {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h3 style="font-size:15px;font-weight:800;">${esc(name)}</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;min-width:40px;min-height:40px;cursor:pointer;">✕</button>
        </div>
        <p style="font-size:12.5px;color:#475569;margin-bottom:12px;">Bản thử nghiệm hiện tập trung kiểm tra quy định cho <b>Shopee</b> và sẽ sớm mở rộng sang <b>${esc(name)}</b>.</p>
        <button class="btn-primary" style="min-height:44px;" onclick="App.openShopeeSessionPrecheck()">Thử luồng mua sắm Shopee</button>`);
    },
    copyText(txt) { if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {}); pushMoMoNotification('Đã sao chép', txt, null, 'info', 2200, false, false); },
    copyLogs() { const json = JSON.stringify(S.logs, null, 2); if (navigator.clipboard) navigator.clipboard.writeText(json).catch(() => {}); pushMoMoNotification('Đã sao chép Log', `${S.logs.length} sự kiện (Zero PII).`, null, 'info', 2600, false, false); },
    syncNow(manual = false) { pollSyncInbox(manual); },
    resetDemo() {
      stopLiveSyncListener();
      localStorage.removeItem(STORAGE_KEY);
      try { sessionStorage.removeItem(SPLASH_SEEN_KEY); } catch (_) {}
      seenSyncIds.clear();
      S = INITIAL_STATE(false);
      window.__htmsEvents = S.logs;
      closeSheet();
      hideOsToast();
      render();
      pushMoMoNotification('Đã đặt lại dữ liệu test', 'Sẵn sàng cho người tham gia tiếp theo.', null, 'info', 3000, false, false);
    },
    closeSheet,
    hideOsToast,
  };

  /* ================= OPT-IN BACKGROUND iOS SHORTCUT SYNC (DEDUPED IN MEMORY · ZERO NOISE) ================= */
  let syncEventSource = null;
  let syncBusy = false;

  function stopLiveSyncListener() {
    if (syncEventSource) {
      try { syncEventSource.close(); } catch (_) {}
      syncEventSource = null;
    }
  }

  function ingestSyncedShare(msgId, rawPayload, unixSec) {
    if (!msgId || !rawPayload) return false;
    if (seenSyncIds.has(msgId)) return false;
    seenSyncIds.add(msgId);

    let candidateUrl = '';
    let candidateText = '';
    const trimmed = String(rawPayload).trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const obj = JSON.parse(trimmed);
        candidateUrl = String(obj.url || obj.u || obj.expanded_url || '').trim();
        candidateText = String(obj.text || obj.raw || obj.title || '').trim();
      } catch (_) {
        candidateText = trimmed;
      }
    } else {
      candidateText = trimmed;
    }

    const combined = [candidateText, candidateUrl].filter(Boolean).join(' ').trim();
    const urlMatches = combined.match(/https?:\/\/[^\s"'<>]+/gi) || [];
    const targetLink = candidateUrl || urlMatches[0] || '';
    if (!targetLink) { saveState(); return false; }

    const cleanTitle = candidateText
      .replace(/https?:\/\/[^\s"'<>]+/gi, '')
      .replace(/Xem ngay trên Shopee!?/gi, '')
      .replace(/[\r\n]+/g, ' ')
      .trim();

    const sc = verifyRealShopeeInput(cleanTitle ? `${cleanTitle} ${targetLink}` : targetLink);
    const tsMs = unixSec ? unixSec * 1000 : Date.now();
    const newId = '#2612SH' + String(msgId).replace(/[^A-Za-z0-9]/g, '').slice(-5).toUpperCase();

    if (sc.verdict === 'no') {
      S.orders.unshift({
        id: newId,
        title: `Mã phiên: ${newId}`,
        productName: sc.title || cleanTitle || 'Link chia sẻ từ Shopee',
        sub: 'Shopee · Share iPhone',
        sourceUrl: targetLink,
        cb: 0,
        estLabel: '0đ',
        status: 'rejected',
        step: 2,
        fast48h: false,
        buyTs: tsMs,
        buyTime: formatDateTime(tsMs),
        reasonTitle: sc.verdictTitle || 'Link không đủ điều kiện hoàn tiền',
        reasonDetail: sc.verdictDesc || 'Link từ Shopee Video / Live / Giỏ hàng không áp dụng hoàn tiền.',
        reasonRule: 'Quy định 01 & 02 · Không mua qua Shopee Live/Video hoặc hàng đã thêm sẵn vào giỏ.',
        ruleNum: '01',
        disputed: false,
        timeline: [
          { step: 1, title: 'Nhận link chia sẻ từ Shopee (iPhone)', time: formatShortTime(tsMs), sub: 'Đã kiểm tra điều kiện tự động', done: true },
          { step: 2, title: 'Không được hoàn (0đ)', time: formatShortTime(tsMs), sub: sc.verdictTitle, push: 'Đã báo trên Shopee', fail: true },
        ],
      });
      track('f1_ios_share_synced', { verdict: 'no', via: 'background_sync' });
      saveState();
      pushMoMoNotification('Đã đồng bộ · Link không hợp lệ (0đ)', `${sc.title || newId} không đủ điều kiện hoàn tiền.`, newId, 'fail', 4500, true);
      return true;
    }

    S.orders.unshift({
      id: newId,
      title: `Mã phiên: ${newId}`,
      productName: sc.title || cleanTitle || 'Sản phẩm Shopee vừa chia sẻ',
      sub: 'Shopee · Share iPhone',
      sourceUrl: targetLink,
      cb: sc.estMid || 10000,
      estLabel: sc.price ? `${vnd(sc.estMin)} – ${vnd(sc.estMax)}` : '2,5% – 6,6%',
      status: 'tracking',
      step: 1,
      fast48h: true,
      payMethod: 'SPayLater',
      buyTs: tsMs,
      buyTime: formatDateTime(tsMs),
      timeline: [
        { step: 1, title: 'Đã chia sẻ từ Shopee & bật theo dõi', time: formatShortTime(tsMs), sub: 'Hoàn tất 1 đơn riêng trong 30 phút', push: 'Đã xác nhận trên Shopee', done: true },
        { step: 2, title: 'Chờ Shopee ghi nhận đơn', time: 'Dự kiến 4 – 48 giờ', sub: 'Bạn không cần làm gì thêm sau khi thanh toán', active: true },
      ],
    });
    track('f1_ios_share_synced', { verdict: sc.verdict || 'warn', via: 'background_sync' });
    saveState();
    pushMoMoNotification('Đã đồng bộ phiên từ Shopee', `Phiên ${newId} đã lưu vào Lịch sử hoàn.`, newId, 'ok', 4500, true);
    return true;
  }

  function pollSyncInbox(manual = false) {
    if (!S.syncEnabled || syncBusy || typeof fetch === 'undefined') return;
    const ch = (S.syncChannel || DEFAULT_SYNC_CHANNEL).trim();
    if (!ch || window.location.protocol === 'file:') return;
    syncBusy = true;
    fetch(`https://ntfy.sh/${encodeURIComponent(ch)}/json?poll=1&since=24h`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.text() : ''))
      .then((txt) => {
        let added = 0;
        if (txt) {
          txt.split('\n').map((l) => l.trim()).filter(Boolean).forEach((line) => {
            try {
              const ev = JSON.parse(line);
              if (ev && ev.event === 'message' && ev.message) {
                if (ingestSyncedShare(ev.id, ev.message, ev.time)) added += 1;
              }
            } catch (_) {}
          });
        }
        S.lastSyncAt = timeHHMM();
        if (added > 0) render();
        else if (manual) pushMoMoNotification('Đã kiểm tra đồng bộ', 'Chưa có link mới từ Shortcut iPhone.', null, 'info', 2500, false, false);
      })
      .catch(() => {
        if (manual) pushMoMoNotification('Lỗi kết nối mạng', 'Không thể đồng bộ lúc này. Hãy kiểm tra mạng và thử lại.', null, 'fail', 2800, false, false);
      })
      .finally(() => { syncBusy = false; });
  }

  function startLiveSyncListener() {
    if (!S.syncEnabled || window.location.protocol === 'file:') return;
    const ch = (S.syncChannel || DEFAULT_SYNC_CHANNEL).trim();
    if (!ch) return;
    pollSyncInbox(false);
    if (typeof EventSource !== 'undefined') {
      try {
        stopLiveSyncListener();
        syncEventSource = new EventSource(`https://ntfy.sh/${encodeURIComponent(ch)}/sse`);
        syncEventSource.onmessage = (e) => {
          try {
            const ev = JSON.parse(e.data);
            if (ev && ev.event === 'message' && ev.message) {
              if (ingestSyncedShare(ev.id, ev.message, ev.time)) render();
            }
          } catch (_) {}
        };
      } catch (_) {}
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && S.syncEnabled) pollSyncInbox(false);
  });

  /* ================= BOOTSTRAP ================= */
  track('mvp_session_started', { version: 'native_momo_v6' });
  const qs = new URLSearchParams(window.location.search);
  if (qs.get('sync')) {
    S.syncEnabled = true;
    S.syncChannel = qs.get('sync').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || DEFAULT_SYNC_CHANNEL;
    saveState();
  }
  const incomingShare = [qs.get('share_title'), qs.get('share_text'), qs.get('share_url'), qs.get('url'), qs.get('text')].filter(Boolean).join(' ').trim();
  const demoParam = qs.get('demo');

  if (incomingShare) {
    try { window.history.replaceState({}, document.title, window.location.pathname); } catch (_) {}
    handleIncomingSharePayload(incomingShare, qs.get('source') || 'share');
  } else if (demoParam === 'home') { markSplashSeen(); S.root = 'momo-home'; render(); }
  else if (demoParam === 'htms') { markSplashSeen(); S.root = 'htms'; S.htmsTab = 'home'; render(); }
  else if (demoParam === 'f2_valid') { markSplashSeen(); S.root = 'htms'; S.htmsTab = 'home'; render(); window.App.openScenario('valid_300k'); }
  else if (demoParam === 'f2_cart') { markSplashSeen(); S.root = 'htms'; S.htmsTab = 'home'; render(); window.App.openScenario('cart_1m'); }
  else if (demoParam === 'f2_session') { markSplashSeen(); S.root = 'htms'; S.htmsTab = 'home'; render(); window.App.openShopeeSessionPrecheck(); }
  else if (demoParam === 'f3_revoke') { markSplashSeen(); window.App.openOrderDetail('#2612089REV01'); }
  else if (demoParam === 'history') { markSplashSeen(); window.App.goHTMS('history'); }
  else if (demoParam === 'utils') { markSplashSeen(); window.App.goHTMS('utils'); }
  else if (qs.get('test') === '1') { markSplashSeen(); S.root = 'htms'; render(); openMobileTesterMenu(); }
  else { render(); }

  if (S.syncEnabled) startLiveSyncListener();
})();
