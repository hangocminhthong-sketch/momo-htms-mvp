/* ==========================================================================
   MoMo · Hoàn Tiền Mua Sắm — Ultra-Clean Native MoMo Edition
   - 100% real brand vector logos (Shopee, TikTok Shop, Lazada, Tiki, Beauty Box, Vascara)
   - 100% real MoMo stroke/duotone UI icons matching 12/12 MoMo iOS screenshots
   - Minimal text burden: scannable 1-line verdicts & compact visual rules
   - Dual-layer F2 (URL verifier + Session pre-check) & F3 (4-step + OS Push)
   - Zero-PII analytics · Test 5.1 Control vs. Deal-Safe mode
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'momo_htms_native_v4';
  const vnd = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';
  const cbBucket = (n) => (n <= 0 ? '0' : n < 5000 ? '<5k' : n < 20000 ? '5k-20k' : '20k+');
  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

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
        <text x="24" y="27" text-anchor="middle" fill="#fff" font-size="14" font-weight="900" font-family="Be Vietnam Pro, sans-serif" letter-spacing="0.5">TIKI</text>
        <path d="M16 32.5C19.5 35.5 28.5 35.5 32 32.5" stroke="#FFE818" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`,
    beauty: (size = 46) => `
      <svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="#18181B"/>
        <rect x="7" y="7" width="34" height="34" rx="7" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
        <text x="24" y="23" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800" font-family="Be Vietnam Pro, sans-serif" letter-spacing="1.2">BEAUTY</text>
        <text x="24" y="34" text-anchor="middle" fill="#F472B6" font-size="9.5" font-weight="800" font-family="Be Vietnam Pro, sans-serif" letter-spacing="1.8">BOX</text>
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
    fast48h: () => `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 11-2.6-6.3"/><path d="M21 3v5h-5"/><text x="12" y="15.5" text-anchor="middle" fill="#16a34a" stroke="none" font-size="10.5" font-weight="800" font-family="Be Vietnam Pro, sans-serif">₫</text></svg>`,
    tuiPouch: () => `<span class="tui-ico-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M8 7l2-3h4l2 3" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/><path d="M6 15c0-4 2.5-7 6-7s6 3 6 7a5 5 0 01-5 5h-2a5 5 0 01-5-5z" fill="#FDE047"/><circle cx="12" cy="14" r="2.2" fill="#DC2626"/></svg></span>`,
    qr: () => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h6"/></svg>`,
    transfer: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d82d8b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10l5-5 5 5"/><path d="M12 5v14"/><path d="M17 14l-5 5-5-5"/></svg>`,
    bank: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M2 20h20M12 3l9 5H3l9-5z"/></svg>`,
    bill: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><path d="M9 8h6M9 12h6"/></svg>`,
    phone: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/></svg>`,
    data: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2" stroke-linecap="round"><path d="M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01"/></svg>`,
    wallet: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9333ea" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M16 12h5"/></svg>`,
    ticket: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v3a2 2 0 100 4v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 100-4V7z"/></svg>`,
    travel: () => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>`,
    htmsBag: (size = 24) => `
      <svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none">
        <path d="M11 12V9.5C11 6.46 13.46 4 16.5 4H19.5C22.54 4 25 6.46 25 9.5V12" stroke="#16A34A" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="6" y="11" width="24" height="20" rx="5.5" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.4"/>
        <circle cx="24" cy="24" r="7.5" fill="#16A34A" stroke="#fff" stroke-width="1.8"/>
        <text x="24" y="27.3" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800" font-family="Be Vietnam Pro, sans-serif">₫</text>
      </svg>`,
    splashHero: () => `
      <svg width="164" height="142" viewBox="0 0 210 180" fill="none">
        <defs>
          <linearGradient id="gBagDS" x1="30" y1="25" x2="175" y2="160" gradientUnits="userSpaceOnUse">
            <stop stop-color="#D82D8B"/><stop offset="1" stop-color="#A50064"/>
          </linearGradient>
          <linearGradient id="gShield" x1="120" y1="88" x2="188" y2="160" gradientUnits="userSpaceOnUse">
            <stop stop-color="#22C55E"/><stop offset="1" stop-color="#15803D"/>
          </linearGradient>
        </defs>
        <circle cx="105" cy="92" r="70" fill="rgba(255,255,255,0.55)"/>
        <path d="M74 60V46C74 30 87 17 104 17C121 17 134 30 134 46V60" stroke="#A50064" stroke-width="9" stroke-linecap="round"/>
        <rect x="46" y="54" width="116" height="100" rx="22" fill="url(#gBagDS)"/>
        <rect x="56" y="64" width="96" height="80" rx="15" fill="rgba(255,255,255,0.14)"/>
        <text x="104" y="98" text-anchor="middle" fill="#fff" font-size="15.5" font-weight="800" font-family="Be Vietnam Pro, sans-serif">HOÀN TIỀN</text>
        <text x="104" y="121" text-anchor="middle" fill="#FDE047" font-size="14.5" font-weight="800" font-family="Be Vietnam Pro, sans-serif">BIẾT CHẮC</text>
        <circle cx="166" cy="136" r="23" fill="url(#gShield)" stroke="#fff" stroke-width="4"/>
        <path d="M156 136L163 143L176 129" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
    emptyBox: () => `
      <svg width="94" height="80" viewBox="0 0 120 100" fill="none">
        <path d="M34 48C38 22 65 20 74 36" stroke="#7c3aed" stroke-width="3" stroke-dasharray="3 5" stroke-linecap="round"/>
        <polygon points="24,48 96,48 88,34 32,34" fill="#f472b6"/>
        <rect x="24" y="48" width="72" height="42" rx="6" fill="#fce7f3" stroke="#db2777" stroke-width="2.5"/>
        <rect x="48" y="56" width="24" height="7" rx="3.5" fill="#fff" stroke="#db2777" stroke-width="2"/>
      </svg>`,
  };

  /* ================= PRESET SHOPEE SCENARIOS (ULTRA-CONCISE COPY) ================= */
  const SCENARIOS = {
    valid_300k: {
      key: 'valid_300k',
      isRealUrl: false,
      verdict: 'ok',
      verdictTitle: 'ĐỦ ĐIỀU KIỆN HOÀN TIỀN',
      verdictDesc: 'Link Shopee hợp lệ · Hoàn nhanh 48H về Ví MoMo.',
      platform: 'Shopee',
      title: 'Áo Khoác Cardigan Len Form Rộng · Mall',
      price: 300000,
      voucherDiscount: 30000,
      netPrice: 270000,
      estMin: 13500,
      estMax: 18000,
      estMid: 15800,
      rateMin: 0.05,
      rateMax: 0.066,
      rateLabel: '5% – 6,6% · Trần 30.000đ · Không tính phí ship',
      url: 'https://shopee.vn/ao-khoac-cardigan-mall-i.300.001',
      fast48h: true,
      rules: [
        { state: 'pass', text: 'Tài khoản MoMo đã định danh (eKYC)' },
        { state: 'pass', text: 'Link Shopee hợp lệ (không Live / Video)' },
        { state: 'warn', text: 'Giỏ trống · Đặt riêng 1 đơn trong 20–30p' },
      ],
    },
    cart_1m: {
      key: 'cart_1m',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'VI PHẠM CHÍNH SÁCH · KHÔNG HOÀN KHI GỘP ĐƠN',
      verdictDesc: 'HTMS yêu cầu giỏ trống & 1 đơn riêng — hãy chốt thẳng Shopee để giữ mã -25% (-250k).',
      platform: 'Shopee',
      title: 'Giỏ 3 món gộp nhiều shop (1.000.000đ · Mã 25%)',
      price: 1000000,
      voucherDiscount: 250000,
      netPrice: 750000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ · Vi phạm quy định 01 link = 01 đơn riêng',
      url: 'https://shopee.vn/cart',
      fast48h: false,
      rules: [
        { state: 'fail', text: 'Vi phạm "01 link = 01 đơn riêng biệt"' },
        { state: 'fail', text: 'Vi phạm "Giỏ hàng trống"' },
        { state: 'pass', text: 'Gợi ý: Giữ mã sàn -250.000đ trên Shopee' },
      ],
    },
    flash_live: {
      key: 'flash_live',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'KHÔNG HOÀN · NGUỒN LIVE / VIDEO / FLASH SALE',
      verdictDesc: 'Kênh Live/Video bị loại trừ — chốt thẳng trên Shopee để giữ giá ưu đãi.',
      platform: 'Shopee',
      title: '[LIVE / FLASH SALE] Tai Nghe Bluetooth Chống Ồn',
      price: 199000,
      voucherDiscount: 80000,
      netPrice: 119000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ · Kênh loại trừ theo thể lệ sàn',
      url: 'https://shopee.vn/live/flash-sale-tai-nghe-i.555.003',
      fast48h: false,
      rules: [
        { state: 'fail', text: 'Shopee Live / Video bị ghi đè nguồn (0đ)' },
        { state: 'fail', text: 'Flash Sale dễ nhảy giá khi qua link trung gian' },
        { state: 'pass', text: 'Gợi ý: Chốt thẳng Shopee để giữ giá 119k' },
      ],
    },
  };

  /* ================= REAL SHOPEE URL VERIFIER ================= */
  function extractPriceFromText(text) {
    if (!text) return null;
    const mFull = text.match(/(?:₫|vnđ|vnd)?\s*(\d{1,3}(?:[.,]\d{3})+)\s*(?:đ|₫|vnđ|vnd)?/i);
    if (mFull) {
      const num = parseInt(mFull[1].replace(/[.,]/g, ''), 10);
      if (num >= 1000 && num <= 200000000) return num;
    }
    const mK = text.match(/\b(\d{2,4})\s*k\b/i);
    if (mK) {
      const num = parseInt(mK[1], 10) * 1000;
      if (num >= 10000 && num <= 50000000) return num;
    }
    return null;
  }

  function decodeShopeeSlugTitle(pathname) {
    const cleaned = pathname.replace(/^\/+|\/+$/g, '');
    const m = cleaned.match(/^(.+)-i\.(\d+)\.(\d+)$/i);
    if (m) {
      let rawSlug = m[1];
      try {
        rawSlug = decodeURIComponent(rawSlug);
      } catch (_) {}
      return { title: rawSlug.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80), shopId: m[2], itemId: m[3] };
    }
    const mProd = cleaned.match(/^product\/(\d+)\/(\d+)/i);
    if (mProd) return { title: null, shopId: mProd[1], itemId: mProd[2] };
    return { title: null, shopId: null, itemId: null };
  }

  function inferCategoryRates(text) {
    const t = (text || '').toLowerCase();
    if (/dien-thoai|iphone|samsung|macbook|laptop|ipad|tai-nghe|ban-phim|chuot|sac|loa|camera|điện thoại|tai nghe|laptop|sạc/i.test(t)) {
      return { name: 'Điện tử', rateMin: 0.008, rateMax: 0.025 };
    }
    if (/kem|son|sua-rua-mat|serum|chong-nang|nuoc-hoa|my-pham|dau-goi|skincare|mỹ phẩm|kem chống nắng|son/i.test(t)) {
      return { name: 'Mỹ phẩm', rateMin: 0.025, rateMax: 0.066 };
    }
    if (/ao|quan|vay|dam|giay|dep|tui|balo|cardigan|hoodie|jean|áo|quần|váy|giày|túi/i.test(t)) {
      return { name: 'Thời trang', rateMin: 0.025, rateMax: 0.066 };
    }
    return { name: 'Shopee', rateMin: 0.015, rateMax: 0.066 };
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
    try {
      if (cleanUrl) parsedUrl = new URL(cleanUrl);
    } catch (_) {}

    const host = parsedUrl ? parsedUrl.hostname.toLowerCase() : '';
    const fullLower = (raw + ' ' + cleanUrl).toLowerCase();

    if (/(^|\.)tiktok\.com$/i.test(host) || /vt\.tiktok\.com/i.test(fullLower)) {
      return {
        key: 'real_tiktok',
        isRealUrl: true,
        viaShareSource,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: 'TIKTOK SHOP · SẮP HỖ TRỢ',
        verdictDesc: 'Hiện đang hỗ trợ kiểm tra tự động cho Shopee.',
        platform: 'TikTok Shop',
        brandKey: 'tiktok',
        title: 'Liên kết TikTok Shop',
        price: 0,
        netPrice: 0,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateLabel: 'Sắp ra mắt',
        url: cleanUrl,
        fast48h: false,
        rules: [{ state: 'warn', text: 'Sẽ sớm hỗ trợ kiểm tra tự động cho TikTok Shop' }],
      };
    }

    const isShopeeHost = /(^|\.)shopee\.vn$/i.test(host) || /(^|\.)shp\.ee$/i.test(host) || /(^|\.)shope\.ee$/i.test(host);
    if (!parsedUrl || !isShopeeHost) {
      return {
        key: 'real_invalid',
        isRealUrl: false,
        viaShareSource,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: 'LINK KHÔNG HỢP LỆ',
        verdictDesc: 'Vui lòng dán đúng link sản phẩm Shopee (shopee.vn / vn.shp.ee).',
        platform: 'Khác',
        title: raw ? raw.slice(0, 60) : 'Liên kết không hợp lệ',
        price: 0,
        netPrice: 0,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateLabel: '0đ',
        url: cleanUrl,
        fast48h: false,
        rules: [{ state: 'fail', text: 'Không phải tên miền Shopee Việt Nam' }],
      };
    }

    const isShortlink = /(^|\.)shp\.ee$/i.test(host) || host === 's.shopee.vn' || /(^|\.)shope\.ee$/i.test(host);
    const slugInfo = decodeShopeeSlugTitle(parsedUrl.pathname);
    let textTitle = raw
      .replace(cleanUrl, '')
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
      /digital-product|the-cao|nap-dien-thoai|e-?voucher|nap-game|hoa-don|sim-so|vang-mieng|sua-cho-be-duoi-24|sua-cong-thuc-so-1|thẻ cào|thẻ nạp|nạp điện thoại|vàng miếng|sữa dưới 24 tháng/i.test(
        fullLower
      );

    const detectedPrice = extractPriceFromText(raw);
    const price = overridePrice != null ? Math.max(0, Number(overridePrice)) : detectedPrice || 300000;
    const cat = inferCategoryRates(productTitle + ' ' + parsedUrl.pathname);

    if (isCartOrMultiOrder) {
      return {
        key: 'real_cart_violation',
        isRealUrl: true,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: 'VI PHẠM CHÍNH SÁCH · KHÔNG HOÀN KHI GỘP ĐƠN',
        verdictDesc: 'HTMS yêu cầu giỏ trống & 1 đơn riêng biệt (0đ).',
        platform: 'Shopee',
        title: productTitle,
        price,
        netPrice: price,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateLabel: '0đ · Vi phạm quy định giỏ hàng',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'fail', text: 'Vi phạm "Giỏ hàng trống & 01 link = 01 đơn"' },
          { state: 'pass', text: 'Gợi ý: Chốt thẳng Shopee nếu đang gom mã lớn' },
        ],
      };
    }

    if (isLiveOrVideo || isFlashSale) {
      return {
        key: 'real_live_flash',
        isRealUrl: true,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: isLiveOrVideo ? 'KHÔNG HOÀN · LINK SHOPEE VIDEO / LIVE' : 'KHÔNG HOÀN · LINK FLASH SALE',
        verdictDesc: 'Đơn từ Video/Live/Flash Sale không áp dụng hoàn tiền.',
        platform: 'Shopee',
        title: productTitle,
        price,
        netPrice: price,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateLabel: '0đ · Kênh bị loại trừ',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'fail', text: 'Kênh Shopee Video / Live / Flash Sale (0đ)' },
          { state: 'pass', text: 'Gợi ý: Chốt thẳng trên Shopee giữ giá ưu đãi' },
        ],
      };
    }

    if (isExcludedCat) {
      return {
        key: 'real_excluded_cat',
        isRealUrl: true,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: 'DANH MỤC KHÔNG ÁP DỤNG HOÀN TIỀN',
        verdictDesc: 'Nhóm thẻ nạp, e-voucher, vàng, sữa < 24 tháng không hoàn.',
        platform: 'Shopee',
        title: productTitle,
        price,
        netPrice: price,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateLabel: '0đ · Danh mục loại trừ',
        url: cleanUrl,
        fast48h: false,
        rules: [{ state: 'fail', text: 'Danh mục bị loại trừ theo chính sách sàn' }],
      };
    }

    const CAP = 30000;
    const estMin = Math.min(CAP, Math.round(price * cat.rateMin));
    const estMax = Math.min(CAP, Math.round(price * cat.rateMax));
    const estMid = Math.round((estMin + estMax) / 2);

    if (isShortlink && !slugInfo.itemId) {
      return {
        key: 'real_shortlink_check',
        isRealUrl: true,
        isShortlink: true,
        needsSourceConfirm: true,
        realUrl: cleanUrl,
        verdict: 'warn',
        verdictTitle: 'LINK RÚT GỌN · CHỌN NGUỒN COPY',
        verdictDesc: `Link ${host} ẩn đích đến — xác nhận nguồn để kiểm tra chính xác:`,
        platform: 'Shopee',
        title: productTitle,
        price,
        netPrice: price,
        estMin,
        estMax,
        estMid,
        rateMin: cat.rateMin,
        rateMax: cat.rateMax,
        rateLabel: 'Hoàn ước tính nếu là link sản phẩm thường (0đ nếu từ Video/Live)',
        url: cleanUrl,
        fast48h: true,
        rules: [
          { state: 'pass', text: 'Tài khoản MoMo đã định danh (eKYC)' },
          { state: 'warn', text: 'Link Shopee Video / Live bị loại (0đ)' },
        ],
      };
    }

    return {
      key: 'real_valid',
      isRealUrl: true,
      realUrl: cleanUrl,
      verdict: 'ok',
      verdictTitle: 'ĐỦ ĐIỀU KIỆN HOÀN TIỀN',
      verdictDesc: 'Link sản phẩm Shopee hợp lệ · Hoàn nhanh 48H về Ví.',
      platform: 'Shopee',
      title: productTitle,
      price,
      netPrice: price,
      estMin,
      estMax,
      estMid,
      rateMin: cat.rateMin,
      rateMax: cat.rateMax,
      rateLabel: `${(cat.rateMin * 100).toFixed(1).replace('.', ',')}% – ${(cat.rateMax * 100).toFixed(1).replace('.', ',')}% · Trần 30.000đ · Không tính phí ship`,
      url: cleanUrl,
      fast48h: true,
      rules: [
        { state: 'pass', text: 'Tài khoản MoMo đã định danh (eKYC)' },
        { state: 'pass', text: 'Link sản phẩm hợp lệ (không Video / Live)' },
        { state: 'warn', text: 'Giỏ trống · 1 đơn riêng · Thanh toán ≤30p' },
      ],
    };
  }

  /* ================= COMPLETE 13 OFFICIAL RULES (ULTRA-SCANNABLE) ================= */
  const MOMO_RULES_HANDBOOK = [
    { num: '01', title: 'Không mua qua Shopee Live, Video, Flash Sale', detail: 'Đơn từ Video/Live bị ghi đè nguồn hoa hồng → 0đ hoàn.' },
    { num: '02', title: 'Giỏ hàng trống · 01 link = 01 đơn riêng biệt', detail: 'Không dùng hàng có sẵn trong giỏ cũ, không gộp nhiều shop.' },
    { num: '03', title: 'Danh mục loại trừ hoàn tiền', detail: 'Không hoàn: thẻ nạp, e-voucher, dịch vụ số, vàng, sữa < 24 tháng.' },
    { num: '04', title: 'Đóng app nền · Thanh toán liền mạch ≤ 30 phút', detail: 'Tắt AdBlock, không bấm link KOC/app khác trước khi thanh toán.' },
    { num: '05', title: 'Tính trên giá thực trả · Trần 30.000đ/đơn', detail: 'Tính sau trừ mã giảm & Xu, không tính phí ship. Hỗ trợ COD, SPayLater, Bank.' },
    { num: '06', title: 'Ghi nhận 48H · Đối soát 60–120 ngày · Không hoàn bù', detail: 'Hoàn nhanh 48H (ứng trước) hoặc chuẩn 60–120 ngày. Phải mở qua MoMo trước khi đặt.' },
    { num: '07', title: 'Định danh eKYC · Liên kết ngân hàng · Mở Túi 45 ngày', detail: 'Tài khoản cần eKYC + liên kết NH; mở Túi Thần Tài trong 45 ngày để giữ thưởng.' },
    { num: '08', title: 'Hủy đơn / Trả hàng / Hoàn 1 phần → Thu hồi', detail: 'Sàn hủy hoa hồng và MoMo thu hồi khoản tạm ứng kèm lý do cụ thể.' },
  ];

  const BRANDS_48H = [
    { name: 'Shopee', code: 'shopee', rate: 'đến 30%', active: true },
    { name: 'TikTok Shop', code: 'tiktok', rate: 'đến 16.66%', active: false },
    { name: 'Lazada', code: 'lazada', rate: 'đến 35%', active: false },
    { name: 'Beauty Box', code: 'beauty', rate: 'đến 12.6%', active: false },
    { name: 'Tiki', code: 'tiki', rate: 'đến 9%', active: false },
    { name: 'Vascara', code: 'vascara', rate: 'đến 7.2%', active: false },
  ];

  function nowFormatted() {
    const d = new Date();
    const pad = (x) => String(x).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())} - ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  }
  function timeHHMM() {
    const d = new Date();
    const pad = (x) => String(x).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  const DEFAULT_SYNC_CHANNEL = 'momo-htms-thong26';

  const INITIAL_STATE = () => ({
    demoMode: 'mvp',
    root: 'splash',
    htmsTab: 'home',
    selectedOrderId: null,
    histFilter: 'all',
    histQuery: '',
    hideBalance: true,
    autoTui: true,
    cartConfirmed: false,
    activeScenario: null,
    ecomVoucherApplied: true,
    ecomPayMethod: 'SPayLater',
    syncChannel: DEFAULT_SYNC_CHANNEL,
    syncedMsgIds: [],
    lastSyncAt: null,
    pushPrefs: { onLinkOpen: true, onShopeeRecorded: true, onPayoutDone: true, onRejectedReason: true },
    notifications: [
      { id: 'n1', orderId: '#2612054CS2CHFK', type: 'ok', unread: true, time: '07/12 · 09:15', title: 'Tiền hoàn +594đ đã về Túi Thần Tài', body: 'Đơn Shopee #2612054CS2CHFK hoàn nhanh 48H.' },
      { id: 'n2', orderId: '#2612054AUJX16S', type: 'ok', unread: true, time: '07/12 · 09:14', title: 'Tiền hoàn +1.947đ đã về Túi Thần Tài', body: 'Đơn Shopee #2612054AUJX16S hoàn nhanh 48H.' },
      { id: 'n3', orderId: '#2612089REV01', type: 'fail', unread: true, time: '09/12 · 14:20', title: 'Đơn #2612089REV01 bị thu hồi (-12.500đ)', body: 'Lý do: Trả hàng / Hoàn tiền 1 phần trên Shopee.' },
    ],
    orders: [
      {
        id: '#2612054CS2CHFK',
        title: 'Mã đơn: #2612054CS2CHFK',
        productName: 'Phonegrip Mini 4cm (36.000đ)',
        sub: 'Shopee',
        cb: 594,
        estLabel: '594đ (1,65%)',
        status: 'done',
        step: 4,
        fast48h: true,
        buyTime: '13:26 - 05/12/2026',
        timeline: [
          { step: 1, title: 'Đã mở link Shopee', time: '13:25 · 05/12', push: 'Đã báo bật phiên', done: true },
          { step: 2, title: 'Shopee đã ghi nhận đơn', time: '18:40 · 05/12', push: 'Đã báo sàn ghi nhận', done: true },
          { step: 3, title: 'Đối soát Hoàn Nhanh 48H', time: '06/12/2026', push: null, done: true },
          { step: 4, title: 'Đã hoàn +594đ về Túi Thần Tài', time: '09:15 · 07/12', push: 'Đã báo tiền về Ví', done: true },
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
        step: 4,
        fast48h: true,
        buyTime: '12:51 - 05/12/2026',
        timeline: [
          { step: 1, title: 'Đã mở link Shopee', time: '12:50 · 05/12', push: 'Đã báo bật phiên', done: true },
          { step: 2, title: 'Shopee đã ghi nhận đơn', time: '17:55 · 05/12', push: 'Đã báo sàn ghi nhận', done: true },
          { step: 3, title: 'Đối soát Hoàn Nhanh 48H', time: '06/12/2026', push: null, done: true },
          { step: 4, title: 'Đã hoàn +1.947đ về Túi Thần Tài', time: '09:14 · 07/12', push: 'Đã báo tiền về Ví', done: true },
        ],
      },
      {
        id: '#BONUS10K',
        title: 'Mua đơn đầu tiên - MoMo tặng 10k',
        productName: 'Ưu đãi bạn mới',
        sub: 'Ưu đãi bạn mới',
        isGift: true,
        cb: 10000,
        estLabel: '10.000đ',
        status: 'done',
        step: 4,
        fast48h: false,
        buyTime: '11:50 - 24/11/2026',
        timeline: [{ step: 4, title: 'Đã tặng +10.000đ vào Túi Thần Tài', time: '11:50 · 24/11', push: null, done: true }],
      },
      {
        id: '#2611233Q3DK99A',
        title: 'Mã đơn: #2611233Q3DK99A',
        productName: 'Đơn Shopee hoàn nhanh 48H',
        sub: 'Shopee',
        cb: 9439,
        estLabel: '9.439đ',
        status: 'done',
        step: 4,
        fast48h: true,
        buyTime: '17:11 - 23/11/2026',
        timeline: [
          { step: 1, title: 'Đã mở link Shopee', time: '17:10 · 23/11', push: null, done: true },
          { step: 4, title: 'Đã hoàn +9.439đ về Túi Thần Tài', time: '11:50 · 25/11', push: 'Đã báo tiền về Ví', done: true },
        ],
      },
      {
        id: '#2612089REV01',
        title: 'Mã đơn: #2612089REV01',
        productName: 'Áo Sơ Mi Cotton Basic (250.000đ)',
        sub: 'Shopee',
        cb: 12500,
        estLabel: '12.500đ (5%)',
        status: 'revoked',
        step: 4,
        fast48h: false,
        buyTime: '20:15 - 06/12/2026',
        reasonTitle: 'Phát sinh Trả hàng / Hoàn tiền 1 phần',
        reasonDetail: 'Shopee hủy hoa hồng sau khi đơn phát sinh trả hàng nên MoMo thu hồi 12.500đ tạm ứng.',
        reasonRule: 'Quy định 08 · Đơn hủy/trả hàng bị thu hồi hoàn tiền.',
        disputed: false,
        timeline: [
          { step: 1, title: 'Đã mở link Shopee', time: '20:14 · 06/12', push: null, done: true },
          { step: 2, title: 'Shopee ghi nhận đơn', time: '08:30 · 07/12', push: null, done: true },
          { step: 3, title: 'Tạm ứng 48H (+12.500đ)', time: '10:00 · 08/12', push: null, done: true },
          { step: 4, title: 'Thu hồi (-12.500đ)', time: '14:20 · 09/12', push: 'Đã báo lý do thu hồi', fail: true },
        ],
      },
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
        buyTime: '21:05 - 07/12/2026',
        reasonTitle: 'Đặt qua Shopee Live / Video',
        reasonDetail: 'Phiên Shopee Live đã ghi đè nguồn theo dõi MoMo trước khi thanh toán.',
        reasonRule: 'Quy định 01 · Không mua qua Shopee Live / Video.',
        disputed: false,
        timeline: [
          { step: 1, title: 'Đã mở link Shopee', time: '21:02 · 07/12', push: null, done: true },
          { step: 2, title: 'Bị từ chối (Nguồn Shopee Live)', time: '09:00 · 08/12', push: 'Đã báo lý do từ chối', fail: true },
        ],
      },
    ],
    logs: [],
  });

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...INITIAL_STATE(), ...parsed, pushPrefs: { ...INITIAL_STATE().pushPrefs, ...(parsed.pushPrefs || {}) }, root: 'splash', activeScenario: null };
      }
    } catch (_) {}
    return INITIAL_STATE();
  }

  let S = loadState();
  window.__htmsEvents = S.logs;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...S, activeScenario: null }));
    } catch (_) {}
  }

  function calcTotals() {
    let pending = 0, done = 0, fast48 = 0, activeTrackingCount = 0;
    for (const o of S.orders) {
      if (o.status === 'tracking') { pending += o.cb; activeTrackingCount += 1; }
      if (o.status === 'done') { done += o.cb; if (o.fast48h) fast48 += o.cb; }
    }
    return { pending, done, fast48, total: pending + done, activeTrackingCount, unreadNotifs: S.notifications.filter((n) => n.unread).length };
  }

  function track(name, params = {}) {
    const clean = { ts: timeHHMM(), mode: S.demoMode, name, ...params };
    S.logs.push(clean);
    if (S.logs.length > 80) S.logs = S.logs.slice(-80);
    window.__htmsEvents = S.logs;
    saveState();
    renderPresenterLogs();
  }

  function renderPresenterLogs() {
    const box = document.getElementById('ppLogBox');
    if (!box) return;
    if (!S.logs.length) { box.innerHTML = `<div style="color:#64748b;">Chưa có sự kiện...</div>`; return; }
    box.innerHTML = S.logs.slice().reverse().map((l) => {
      const meta = Object.entries(l).filter(([k]) => !['ts', 'name'].includes(k)).map(([k, v]) => `${esc(k)}=${esc(v)}`).join(' · ');
      return `<div class="log-row">[${esc(l.ts)}] <span class="ev-name">${esc(l.name)}</span> ${meta ? `<span style="color:#cbd5e1;">(${meta})</span>` : ''}</div>`;
    }).join('');
  }

  function syncPresenterModeUI() {
    const cBtn = document.getElementById('modeControlBtn');
    const mBtn = document.getElementById('modeMvpBtn');
    const hint = document.getElementById('modeHint');
    if (!cBtn || !mBtn || !hint) return;
    cBtn.className = 'pp-pill' + (S.demoMode === 'control' ? ' active' : '');
    mBtn.className = 'pp-pill' + (S.demoMode === 'mvp' ? ' active' : '');
    hint.innerHTML =
      S.demoMode === 'control'
        ? `Đang bật <b>Màn MoMo hiện tại</b> (Control Test 5.1).`
        : `Đang bật <b>Bản đề xuất Deal-Safe</b> (tối giản, icon thật, F2 hai tầng &amp; F3 Push).`;
  }

  let toastTimer = null;
  function pushMoMoNotification(title, body, orderId = null, type = 'info', durationMs = 5800, saveToInbox = true) {
    const sentNative = fireNativeOSNotification(title, body, orderId, 'momo-htms-' + (orderId || Date.now()));
    if (saveToInbox) {
      S.notifications.unshift({ id: 'n_' + Date.now(), orderId, type, unread: true, nativeSent: sentNative, time: 'Vừa xong · ' + timeHHMM(), title, body });
      if (S.notifications.length > 30) S.notifications = S.notifications.slice(0, 30);
      saveState();
    }
    const el = document.getElementById('osToast');
    if (!el) return;
    el.innerHTML = `
      <div style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;" onclick="${orderId ? `App.openOrderDetail('${esc(orderId)}')` : `App.hideOsToast()`}">
        <div style="width:36px;height:36px;border-radius:9px;background:#a50064;color:#fff;font-weight:800;font-size:10px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;flex:none;">mo<br/>mo</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:2px;">
            <b style="font-size:12px;color:#fff;">${esc(title)}</b>
            <span style="font-size:9.5px;color:rgba(255,255,255,0.65);flex:none;">bây giờ</span>
          </div>
          <div style="font-size:11.5px;line-height:1.36;color:rgba(255,255,255,0.92);">${esc(body)}</div>
        </div>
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

  function renderTopTools(totals) {
    return `
      <div class="momo-pill-tools">
        <button onclick="App.openNotifCenter()" title="Thông báo">${ICO.bell()}${totals.unreadNotifs ? `<span class="mini-dot">${totals.unreadNotifs}</span>` : ''}</button>
        <span class="tool-sep"></span>
        <button onclick="App.goRoot('momo-home')" title="Trang chủ MoMo">${ICO.homeOutline()}</button>
      </div>`;
  }

  /* ================= SCREEN 0: ULTRA-CLEAN SPLASH (NO "CỘNG DỒN") ================= */
  function renderSplash() {
    return `
      <div class="splash-screen">
        <div class="splash-top-bar">
          <div class="splash-season-pill">HOÀN TIỀN MUA SẮM · 12.12</div>
          <button class="splash-skip" onclick="App.dismissSplash()">Bỏ qua ✕</button>
        </div>

        <div class="splash-center">
          <div class="splash-hero-art">${ICO.splashHero()}</div>
          <div class="splash-kicker">TIỀN THẬT VỀ VÍ MOMO</div>
          <h2 class="splash-title">Biết Chắc Trước Khi Mua<br/><span>Tiền Về Ví, Dùng Mọi Nơi!</span></h2>
          <p class="splash-sub">Kiểm tra điều kiện hoàn tiền trong 1 giây · Theo dõi rõ ràng từng bước.</p>

          <div class="splash-partners" style="gap:8px;padding:6px 14px 6px 8px;">
            <span style="display:inline-flex;">${BRAND_SVG.shopee(24)}</span>
            <span style="font-size:11.8px;font-weight:700;color:#831843;">Shopee · Hoàn nhanh 48H về Ví MoMo</span>
          </div>

          <button class="splash-cta" style="margin-top:8px;" onclick="App.enterFromSplash()">Mở Hoàn Tiền Mua Sắm →</button>
        </div>

        <div class="splash-footer-brand">
          <div class="momo-square-logo">mo<br/>mo</div>
          <div style="font-size:11.5px;line-height:1.25;color:#3f1d38;">
            <b>Hoàn Tiền Mua Sắm</b><br/><span style="color:#d82d8b;font-weight:800;">Hoàn nhanh 48H</span>
          </div>
        </div>
      </div>
    `;
  }

  /* ================= SCREEN 1: AUTHENTIC MOMO HOME (REAL VECTOR ICONS) ================= */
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
                <span style="display:inline-flex;align-items:center;gap:6px;">${ICO.tuiPouch()} Đã bật tự động hoàn về Túi Thần Tài</span>
                <span>›</span>
              </div>
            </div>
          </div>

          <div class="home-mini-promo" onclick="App.goHTMS('home')">
            <div style="flex:none;">${BRAND_SVG.shopee(40)}</div>
            <div class="hmp-text">
              <span class="hmp-tag">HOÀN TIỀN MUA SẮM · 48H</span>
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

  /* ================= TAB 1: TRANG CHỦ HTMS (LOW TEXT, REAL BRAND LOGOS) ================= */
  function renderHTMSHomeTab() {
    const totals = calcTotals();
    const isMvp = S.demoMode === 'mvp';

    return `
      <div class="htms-mint-top">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goRoot('momo-home')">
            <span class="htms-back-circle">←</span>
            <span>Hoàn tiền mua sắm</span>
          </button>
          ${renderTopTools(totals)}
        </div>

        <div class="htms-hero-row" style="padding-bottom:6px;">
          <div class="htms-hero-copy">
            <h2>${isMvp ? `Biết chắc <span class="htms-rate-chip">trước khi mua</span>` : `Hoàn tiền <span class="htms-rate-chip">đến 30%</span>`}</h2>
          </div>
          ${ICO.htmsBag(32)}
        </div>

        <div class="htms-paste-card">
          <div class="paste-input-row">
            ${ICO.linkSm()}
            <input id="htmsLinkInput" type="text" placeholder="Dán link sản phẩm Shopee..." onkeydown="if(event.key==='Enter') App.handlePasteInput(false)" />
            <button class="btn-paste-pink" onclick="App.handlePasteInput(true)">Dán</button>
          </div>
          <div class="scenario-chips" style="margin-top:8px;">
            <button class="sc-chip" onclick="App.openScenario('valid_300k')">Đơn 300k</button>
            <button class="sc-chip bad" onclick="App.openScenario('cart_1m')">Gộp giỏ 1tr</button>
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
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#16a34a;font-weight:700;">
            <span style="display:inline-flex;align-items:center;gap:4px;">${ICO.fast48h()} Hoàn Nhanh 48H</span>
            <span>${vnd(totals.fast48)}</span>
          </div>
        </div>
        <div class="cb-tui-bar" onclick="App.toggleAutoTui()">
          <span style="display:inline-flex;align-items:center;gap:7px;">${ICO.tuiPouch()} ${S.autoTui ? 'Đã bật tự động hoàn tiền về Túi' : 'Bật tự động hoàn tiền về Túi'}</span>
          <span class="try-link">Cài đặt</span>
        </div>
      </div>

      <!-- REAL BRAND LOGOS 3x2 GRID -->
      <div style="padding:10px 14px 4px;display:flex;justify-content:space-between;align-items:center;">
        <div style="font-size:14px;font-weight:800;color:#111827;">Mua sắm hoàn nhanh 48H</div>
        <span style="font-size:11.5px;color:#d82d8b;font-weight:700;cursor:pointer;" onclick="App.goHTMS('brands')">Tất cả ›</span>
      </div>

      <div class="brand-grid-3x3">
        ${BRANDS_48H.map((b) => `
          <div class="brand-tile" onclick="${b.active ? `App.openShopeeSessionPrecheck()` : `App.openOtherBrand('${b.name}')`}">
            <span class="brand-48h" style="${b.active ? '' : 'background:#f1f5f9;color:#64748b;'}">${b.active ? '48H' : 'Sắp mở'}</span>
            <div class="brand-svg-box">${BRAND_SVG[b.code](46)}</div>
            <b>${b.name}</b>
            <small>Hoàn ${b.rate}</small>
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

      <div class="htms-card" style="margin-top:8px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="brand-svg-box">${BRAND_SVG.shopee(46)}</div>
          <div style="flex:1;">
            <div style="font-size:14px;font-weight:800;color:#111827;">Shopee</div>
            <div style="font-size:11.5px;color:#16a34a;font-weight:700;display:inline-flex;align-items:center;gap:4px;">${ICO.fast48h()} Hoàn nhanh 48H · đến 30%</div>
          </div>
          <button class="btn-paste-pink" onclick="App.openShopeeSessionPrecheck()">Mua ngay</button>
        </div>
      </div>

      <div class="brand-grid-3x3">
        ${BRANDS_48H.filter((b) => !b.active).map((b) => `
          <div class="brand-tile" onclick="App.openOtherBrand('${b.name}')">
            <span class="brand-48h" style="background:#f1f5f9;color:#64748b;">Sắp mở</span>
            <div class="brand-svg-box">${BRAND_SVG[b.code](46)}</div>
            <b>${b.name}</b>
            <small>Hoàn ${b.rate}</small>
          </div>`).join('')}
      </div>
    `;
  }

  /* ================= TAB 3: SỔ TAY HOÀN (ALL 13 RULES, COMPACT & SCANNABLE) ================= */
  function renderHTMSHandbookTab() {
    return `
      <div class="htms-mint-top" style="padding-bottom:10px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Sổ tay hoàn</span>
          </button>
          ${renderTopTools(calcTotals())}
        </div>
      </div>
      <div style="padding-top:8px;">
        ${MOMO_RULES_HANDBOOK.map((r) => `
          <div class="hb-card-min">
            <span class="hb-num-dot">${r.num}</span>
            <div>
              <b>${r.title}</b>
              <p>${r.detail}</p>
            </div>
          </div>`).join('')}
      </div>
    `;
  }

  /* ================= TAB 4: LỊCH SỬ HOÀN (PIXEL-IDENTICAL TO 12/12 SCREENSHOTS) ================= */
  function renderHTMSHistoryTab() {
    const totals = calcTotals();
    const isMvp = S.demoMode === 'mvp';
    const q = S.histQuery.trim().toLowerCase();

    const list = S.orders.filter((o) => {
      if (!isMvp && o.status === 'tracking' && o.step === 1) return false;
      if (S.histFilter === 'done' && o.status !== 'done') return false;
      if (S.histFilter === 'tracking' && o.status !== 'tracking') return false;
      if (S.histFilter === 'rejected' && !['rejected', 'revoked'].includes(o.status)) return false;
      if (S.histFilter === 'fast48' && !o.fast48h) return false;
      if (q && !(o.id.toLowerCase().includes(q) || o.productName.toLowerCase().includes(q))) return false;
      return true;
    });

    const filters = [
      { id: 'all', label: 'Tất cả' },
      { id: 'done', label: 'Đã hoàn' },
      { id: 'tracking', label: 'Chờ xác nhận' },
      { id: 'rejected', label: 'Bị từ chối' },
      { id: 'fast48', label: 'Hoàn Nhanh 48H' },
    ];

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
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#16a34a;font-weight:700;">
              <span style="display:inline-flex;align-items:center;gap:4px;">${ICO.fast48h()} Hoàn Nhanh 48H</span>
              <span>${vnd(totals.fast48)}</span>
            </div>
            ${
              totals.pending > 0
                ? `<div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:#a50064;font-weight:700;margin-top:5px;padding-top:5px;border-top:1px dashed #f9a8d4;">
                    <span>Đang theo dõi</span>
                    <span>~${vnd(totals.pending)}</span>
                  </div>`
                : ''
            }
          </div>
          <div class="cb-tui-bar" onclick="App.toggleAutoTui()">
            <span style="display:inline-flex;align-items:center;gap:7px;">${ICO.tuiPouch()} ${S.autoTui ? 'Đã bật tự động hoàn tiền về Túi' : 'Bật tự động hoàn tiền về Túi'}</span>
            <span class="try-link">Cài đặt</span>
          </div>
        </div>
      </div>

      <div style="padding:10px 14px 2px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:14px;font-weight:800;color:#111827;">Lịch sử hoàn tiền</span>
        <button onclick="App.syncNow(true)" style="border:0;background:#fdf2f8;color:#d82d8b;border-radius:99px;padding:4px 9px;font-size:11px;font-weight:700;display:inline-flex;align-items:center;gap:4px;cursor:pointer;font-family:inherit;">
          ${ICO.syncIcon()} Đồng bộ
        </button>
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
                  ? { color: '#16a34a', text: 'ĐÃ HOÀN', sign: '+' }
                  : o.status === 'revoked'
                  ? { color: '#dc2626', text: 'BỊ THU HỒI', sign: '-' }
                  : o.status === 'rejected'
                  ? { color: '#dc2626', text: 'BỊ TỪ CHỐI', sign: '' }
                  : o.step === 1
                  ? { color: '#a50064', text: 'ĐÃ MỞ LINK', sign: '~' }
                  : o.step === 2
                  ? { color: '#d97706', text: 'SÀN GHI NHẬN', sign: '~' }
                  : { color: '#0284c7', text: 'CHỜ ĐỐI SOÁT', sign: '~' };

              return `
                <div class="hist-order-row" onclick="App.openOrderDetail('${esc(o.id)}')">
                  <div class="brand-svg-box sm">${o.isGift ? BRAND_SVG.gift(38) : BRAND_SVG.shopee(38)}</div>
                  <div class="hist-order-mid">
                    <b>${esc(o.title)}</b>
                    <small>${esc(o.sub)} | ${esc(o.buyTime)}</small>
                    ${
                      o.status === 'revoked' || o.status === 'rejected'
                        ? `<span class="hist-48h-tag fail">Xem lý do ›</span>`
                        : o.status === 'tracking'
                        ? `<span class="hist-48h-tag warn">Bước ${o.step}/4 · Đang theo dõi ›</span>`
                        : o.fast48h
                        ? `<span class="hist-48h-tag">${ICO.fast48h()} Hoàn nhanh 48h với MoMo</span>`
                        : ''
                    }
                  </div>
                  <div class="hist-order-right">
                    <button class="copy-id-btn" onclick="event.stopPropagation(); App.copyText('${esc(o.id)}')" title="Sao chép mã">${ICO.copyPink()}</button>
                    <b style="${o.status === 'revoked' ? 'color:#dc2626;' : ''}">${stMeta.sign}${vnd(o.cb)}</b>
                    <span class="hist-status-txt" style="color:${stMeta.color};">${stMeta.text}</span>
                  </div>
                </div>`;
            }).join('')
          : `<div class="hist-empty">
              ${ICO.emptyBox()}
              <div style="font-size:13.5px;font-weight:700;color:#1f2937;margin-top:8px;">Bạn chưa có giao dịch</div>
              <div style="font-size:11.5px;color:#64748b;margin-top:3px;">Mua sắm ngay để nhận hoàn tiền</div>
            </div>`
      }
    `;
  }

  /* ================= TAB 5: TIỆN ÍCH (PUSH SETTINGS) ================= */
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
          <h3>Đồng bộ Share từ Shopee</h3>
          <span class="sync-live-pill"><span class="sync-live-dot"></span>Đang lắng nghe</span>
        </div>
        <div style="font-size:11.5px;color:#475569;line-height:1.4;">
          Chia sẻ link từ Shopee qua Phím tắt iPhone sẽ tự ghi nhận vào <b>Lịch sử hoàn</b> mà không thoát Shopee.
        </div>
        <div class="sync-code-box">https://ntfy.sh/${esc(S.syncChannel || DEFAULT_SYNC_CHANNEL)}</div>
        <div style="display:flex;gap:6px;">
          <button class="btn-secondary" style="flex:1;padding:8px;font-size:11.5px;" onclick="App.copyText('https://ntfy.sh/${esc(S.syncChannel || DEFAULT_SYNC_CHANNEL)}')">Sao chép URL</button>
          <button class="btn-primary" style="flex:1;padding:8px;font-size:11.5px;" onclick="App.syncNow(true)">Đồng bộ ngay</button>
        </div>
        <button style="width:100%;margin-top:7px;padding:7px;border:1px dashed #f9a8d4;background:#fff0f7;color:#a50064;border-radius:10px;font-size:11.5px;font-weight:700;cursor:pointer;font-family:inherit;" onclick="App.sendTestSync()">Gửi thử 1 đơn Shopee đồng bộ</button>
      </div>

      <div class="htms-card">
        <div class="htms-card-head">
          <h3>Thông báo theo mốc đơn</h3>
          <span style="font-size:10.5px;font-weight:800;color:${perm === 'granted' ? '#16a34a' : '#d82d8b'};">${perm === 'granted' ? 'Đã bật' : 'Chưa bật'}</span>
        </div>

        ${
          perm !== 'granted'
            ? `<button class="btn-primary" style="padding:9px;font-size:12px;margin-bottom:8px;" onclick="App.requestNativeNotifications()">Bật thông báo trên thiết bị</button>`
            : `<button class="btn-secondary" style="padding:8px;font-size:11.5px;margin-bottom:8px;color:#15803d;border-color:#86efac;background:#f0fdf4;" onclick="App.testNativeNotification()">Gửi thử thông báo ngay</button>`
        }

        <div class="notif-toggle-row">
          <div><b>Đã mở phiên Shopee</b></div>
          <button class="switch-pill ${S.pushPrefs.onLinkOpen ? 'on' : ''}" onclick="App.togglePushPref('onLinkOpen')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>Shopee đã ghi nhận đơn</b></div>
          <button class="switch-pill ${S.pushPrefs.onShopeeRecorded ? 'on' : ''}" onclick="App.togglePushPref('onShopeeRecorded')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>Tiền hoàn đã về Ví / Túi</b></div>
          <button class="switch-pill ${S.pushPrefs.onPayoutDone ? 'on' : ''}" onclick="App.togglePushPref('onPayoutDone')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>Đơn bị từ chối / thu hồi</b></div>
          <button class="switch-pill ${S.pushPrefs.onRejectedReason ? 'on' : ''}" onclick="App.togglePushPref('onRejectedReason')"></button>
        </div>
      </div>

      <div class="htms-card">
        <div class="notif-toggle-row" style="border:0;padding:2px 0;">
          <div style="display:inline-flex;align-items:center;gap:8px;">${ICO.tuiPouch()} <b>Tự động hoàn về Túi Thần Tài</b></div>
          <button class="switch-pill ${S.autoTui ? 'on' : ''}" onclick="App.toggleAutoTui()"></button>
        </div>
      </div>

      <div class="htms-card" onclick="App.openNotifCenter()" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;">
        <b style="font-size:12.5px;color:#111827;">Hộp thư thông báo (${S.notifications.length})</b>
        <span style="color:#d82d8b;font-weight:800;">›</span>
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
            ${S.notifications.map((n) => `
              <div class="notif-feed-item ${n.unread ? 'unread' : ''} ${esc(n.type)}" onclick="${n.orderId ? `App.openOrderDetail('${esc(n.orderId)}')` : ''}">
                <b>${esc(n.title)}</b>
                <p>${esc(n.body)}</p>
                <small>${esc(n.time)}</small>
              </div>`).join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ================= ORDER DETAIL (4 STEPS + CONCISE REASON) ================= */
  function renderOrderDetail() {
    const o = S.orders.find((x) => x.id === S.selectedOrderId) || S.orders[0];
    if (!o) return renderHTMS();

    const isFail = o.status === 'revoked' || o.status === 'rejected';
    const stPillBg = o.status === 'done' ? '#dcfce7;color:#16a34a' : isFail ? '#fee2e2;color:#dc2626' : '#fce7f3;color:#a50064';
    const stLabel = o.status === 'done' ? 'Đã hoàn' : o.status === 'revoked' ? 'Bị thu hồi' : o.status === 'rejected' ? 'Bị từ chối' : o.step === 1 ? 'Đã mở link' : o.step === 2 ? 'Sàn ghi nhận' : 'Chờ đối soát';
    const stepLabels = ['Mở link', 'Sàn nhận', 'Đối soát', isFail ? (o.status === 'revoked' ? 'Thu hồi' : 'Từ chối') : 'Về Ví'];

    return `
      <div class="htms-wrap">
        <div class="htms-scroll" style="padding-bottom:30px;">
          <div class="history-pink-top">
            <div class="htms-nav-bar">
              <button class="htms-back" onclick="App.goHTMS('history')">
                <span class="htms-back-circle">←</span>
                <span>Chi tiết hoàn tiền</span>
              </button>
              ${renderTopTools(calcTotals())}
            </div>
          </div>

          <div class="htms-card" style="margin-top:4px;">
            <div style="display:flex;align-items:center;gap:11px;padding-bottom:10px;border-bottom:1px solid #f1f5f9;">
              <div class="brand-svg-box sm">${o.isGift ? BRAND_SVG.gift(38) : BRAND_SVG.shopee(38)}</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:11.5px;color:#475569;font-weight:600;">${esc(o.productName)}</div>
                <div style="font-size:19px;font-weight:800;color:${o.status === 'revoked' ? '#dc2626' : '#111827'};margin-top:1px;">
                  ${o.status === 'revoked' ? '-' : o.status === 'done' ? '+' : '~'}${vnd(o.cb)}
                </div>
              </div>
              <span style="padding:3px 9px;border-radius:99px;font-size:10.5px;font-weight:800;background:${stPillBg};">${stLabel}</span>
            </div>

            <div class="detail-row"><span class="lbl">Mã đơn</span><b style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;" onclick="App.copyText('${esc(o.id)}')">${esc(o.id)} ${ICO.copyPink()}</b></div>
            <div class="detail-row"><span class="lbl">Thời gian</span><b>${esc(o.buyTime)}</b></div>
            <div class="detail-row"><span class="lbl">Đích nhận</span><b>${S.autoTui ? 'Túi Thần Tài' : 'Ví MoMo'}</b></div>
            ${o.sourceUrl ? `<div class="detail-row"><span class="lbl">Shopee</span><a href="${esc(o.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="color:#d82d8b;font-weight:700;font-size:11.5px;text-decoration:none;">Mở lại link ↗</a></div>` : ''}
          </div>

          <div class="htms-card">
            <div style="font-size:13px;font-weight:800;color:#111827;margin-bottom:4px;">Hành trình đơn hàng</div>
            <div class="h-stepper-4">
              ${stepLabels.map((lbl, idx) => {
                const n = idx + 1;
                let cls = '';
                if (isFail && n === o.step) cls = 'fail';
                else if (n < o.step || (o.status === 'done' && n === 4)) cls = 'done';
                else if (n === o.step) cls = 'active';
                return `<div class="h-step-4 ${cls}"><div class="h-step-num">${cls === 'done' ? '✓' : cls === 'fail' ? '!' : n}</div><small>${lbl}</small></div>`;
              }).join('')}
            </div>

            <div class="v-timeline">
              ${(o.timeline || []).map((t) => `
                <div class="v-tl-item ${t.fail ? 'fail' : t.done ? 'done' : 'active'}">
                  <div class="v-tl-dot">${t.fail ? '!' : t.done ? '✓' : '•'}</div>
                  <div class="v-tl-body">
                    <b>${esc(t.title)}</b>
                    <small>${esc(t.time)}</small>
                    ${t.push ? `<div><span class="v-push-tag">${esc(t.push)}</span></div>` : ''}
                  </div>
                </div>`).join('')}
            </div>

            ${
              isFail
                ? `<div class="reason-alert-box">
                    <h4>Lý do: ${esc(o.reasonTitle)}</h4>
                    <p>${esc(o.reasonDetail)}</p>
                    <div class="reason-rule-cite">${esc(o.reasonRule)}</div>
                    <div style="display:flex;gap:8px;margin-top:9px;">
                      <button class="btn-primary" style="padding:9px;font-size:11.5px;background:${o.disputed ? '#16a34a' : '#b91c1c'};" onclick="App.disputeOrder('${esc(o.id)}')">
                        ${o.disputed ? '✓ Đã gửi tra soát (≤24h)' : 'Gửi tra soát'}
                      </button>
                      <button class="btn-secondary" style="padding:9px;font-size:11.5px;width:auto;" onclick="App.goHTMS('handbook')">Quy định</button>
                    </div>
                  </div>`
                : ''
            }

            ${
              o.status === 'tracking'
                ? `<div style="margin-top:10px;padding-top:10px;border-top:1px dashed #e2e8f0;display:flex;flex-direction:column;gap:7px;">
                    <button class="btn-primary" style="padding:9.5px;font-size:12px;" onclick="App.advanceOrderStep('${esc(o.id)}')">
                      ${o.step === 1 ? 'Cập nhật: Shopee ghi nhận đơn + Thông báo' : o.step === 2 ? 'Cập nhật: Đối soát 48H' : 'Cập nhật: Tiền về Ví + Thông báo'}
                    </button>
                    <button class="btn-secondary" style="padding:8.5px;font-size:11.5px;background:#fef2f2;border-color:#fca5a5;color:#991b1b;" onclick="App.simulateRevokeOrder('${esc(o.id)}')">
                      Xem tình huống bị thu hồi
                    </button>
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ================= SHOPEE CHECKOUT SIMULATOR ================= */
  function renderEcomSim() {
    const sc = S.activeScenario || SCENARIOS.valid_300k;
    const finalPrice = S.ecomVoucherApplied ? sc.netPrice : sc.price;
    const estShown = sc.verdict === 'no' ? 0 : sc.estMid;

    return `
      <div class="ecom-wrap">
        <div class="ecom-top-bar shopee">
          <button style="background:rgba(255,255,255,0.22);border:0;color:#fff;border-radius:99px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;" onclick="App.goHTMS('home')">← MoMo</button>
          <span style="font-size:13px;font-weight:800;color:#fff;">Shopee · Thanh toán</span>
          <span style="width:42px;"></span>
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
              <b style="font-size:12.5px;">Shopee Voucher</b>
              <button class="pill-btn ${S.ecomVoucherApplied ? 'active' : ''}" style="${S.ecomVoucherApplied ? 'background:#ee4d2d;border-color:#ee4d2d;' : ''}" onclick="App.toggleEcomVoucher()">
                ${S.ecomVoucherApplied ? `-${vnd(sc.voucherDiscount)}` : 'Áp mã'}
              </button>
            </div>
          </div>

          <div style="background:#fff;border-radius:14px;padding:12px;border:1px solid #f1f5f9;">
            <div style="font-size:12.5px;font-weight:800;margin-bottom:8px;">Thanh toán</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${['SPayLater', 'Ngân hàng', 'COD'].map((m) => `<button class="pill-btn ${S.ecomPayMethod === m ? 'active' : ''}" style="${S.ecomPayMethod === m ? 'background:#ee4d2d;border-color:#ee4d2d;' : ''}" onclick="App.setEcomPay('${m}')">${m}</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="ecom-footer" style="flex-direction:column;gap:6px;">
          <div style="width:100%;display:flex;justify-content:space-between;font-size:12px;">
            <span style="color:#64748b;">Tổng thanh toán</span>
            <b style="font-size:15px;color:#ee4d2d;">${vnd(finalPrice)}</b>
          </div>
          <button class="btn-primary" style="background:#ee4d2d;padding:12px;font-size:13.5px;" onclick="App.completeShopeeOrder(${estShown})">Đặt hàng</button>
        </div>
      </div>
    `;
  }

  /* ================= F2 LAYER 2: ULTRA-CLEAN SESSION PRE-CHECK ================= */
  function openShopeeSessionPrecheckSheet() {
    track('f2_session_precheck_opened', { mode: S.demoMode });

    if (S.demoMode === 'control') {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:15px;font-weight:800;">Hoàn tiền Shopee</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
        </div>
        <p style="font-size:12px;color:#475569;line-height:1.5;margin-bottom:12px;">• Giỏ hàng trống · 1 đơn riêng biệt · Không mua qua Live/Video.</p>
        <button class="btn-primary" onclick="App.launchShopeeSession(true)">Mua sắm ngay</button>
      `);
      return;
    }

    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="brand-svg-box sm">${BRAND_SVG.shopee(38)}</div>
          <div>
            <div style="font-size:14px;font-weight:800;color:#111827;">Mua sắm trên Shopee</div>
            <div style="font-size:11.5px;color:#16a34a;font-weight:700;">Hoàn 1% – 6,6% · Nhanh 48H</div>
          </div>
        </div>
        <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
      </div>

      <div class="rule-compact-list">
        <div class="rule-compact-row"><span class="f2-rule-dot fail">✕</span> Không dùng giỏ cũ &amp; không gộp nhiều shop</div>
        <div class="rule-compact-row"><span class="f2-rule-dot fail">✕</span> Không mua qua Shopee Live / Video / Flash Sale</div>
        <div class="rule-compact-row"><span class="f2-rule-dot pass">✓</span> Thanh toán liền mạch 1 đơn trong 20–30 phút</div>
      </div>

      <button class="btn-primary" style="padding:12px;font-size:13px;" onclick="App.launchShopeeSession(true)">Mở Shopee &amp; Bật theo dõi ↗</button>
      <button class="btn-secondary" style="margin-top:7px;padding:9px;font-size:11.5px;" onclick="App.closeSheet(); document.getElementById('htmsLinkInput')?.focus();">Dán link sản phẩm để kiểm tra chắc hơn</button>
    `);
  }

  /* ================= F2 LAYER 1: ULTRA-CLEAN PRODUCT VERIFIER SHEET ================= */
  function openF2CheckSheet(sc) {
    S.activeScenario = sc;
    S.cartConfirmed = false;
    track('f2_precheck_opened', { scenario: sc.key, is_real_url: !!sc.isRealUrl, verdict: sc.verdict, mode: S.demoMode });

    if (S.demoMode === 'control') {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:14.5px;font-weight:800;">Dán link sản phẩm</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
        </div>
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
          <div class="brand-svg-box">${BRAND_SVG.shopee(46)}</div>
          <div>
            <div style="font-size:13px;font-weight:800;">${esc(sc.title)}</div>
            <div style="margin-top:3px;font-size:12.5px;"><b style="color:#d82d8b;">${vnd(sc.price)}</b> · Dự kiến hoàn <b style="color:#16a34a;">${vnd(sc.estMid || 1914)}</b></div>
          </div>
        </div>
        <div class="tips-accordion">
          <div class="tips-acc-body">• Không thêm sẵn vào giỏ · Không mua qua Live/Video · Mẹo: tách thành nhiều đơn để tối ưu hoàn.</div>
        </div>
        <button class="btn-primary" style="padding:12px;font-size:14px;" onclick="App.proceedToShopee()">Mua ngay</button>
      `);
      return;
    }

    const vIcon = sc.verdict === 'ok' ? '✓' : sc.verdict === 'warn' ? '!' : '✕';
    const estRangeText = sc.verdict === 'no' ? '0đ' : `${vnd(sc.estMin)} – ${vnd(sc.estMax)}`;

    const shortlinkConfirmHtml = sc.needsSourceConfirm
      ? `<div style="display:flex;flex-direction:column;gap:7px;margin-bottom:10px;">
          <button class="btn-primary" style="padding:10px;font-size:12px;" onclick="App.confirmShortlinkSource('product')">Trang sản phẩm thường</button>
          <button class="btn-secondary" style="padding:10px;font-size:12px;background:#fef2f2;border-color:#fca5a5;color:#b91c1c;" onclick="App.confirmShortlinkSource('video')">Shopee Video / Live / Flash Sale</button>
        </div>`
      : '';

    const priceBarHtml =
      sc.isRealUrl && sc.verdict === 'ok'
        ? `<div class="price-quick-bar">
            ${[50000, 150000, 300000, 500000, 1000000].map((p) => `<button class="price-chip ${sc.price === p ? 'active' : ''}" onclick="App.updateRealPrice(${p})">${p >= 1000000 ? '1tr' : p / 1000 + 'k'}</button>`).join('')}
          </div>`
        : '';

    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;">
        <div style="display:flex;gap:10px;align-items:center;min-width:0;">
          <div class="brand-svg-box sm">${sc.brandKey && BRAND_SVG[sc.brandKey] ? BRAND_SVG[sc.brandKey](38) : BRAND_SVG.shopee(38)}</div>
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(sc.title)}</div>
            <div style="font-size:11.5px;color:#64748b;">${sc.price ? vnd(sc.price) : esc(sc.platform)}${sc.voucherDiscount ? ` → <b style="color:#ee4d2d;">${vnd(sc.netPrice)}</b>` : ''}</div>
          </div>
        </div>
        <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;flex:none;">✕</button>
      </div>

      <div class="f2-verdict ${sc.verdict}">
        <span class="f2-rule-dot ${sc.verdict === 'ok' ? 'pass' : sc.verdict === 'warn' ? 'warn' : 'fail'}" style="width:22px;height:22px;font-size:12px;">${vIcon}</span>
        <div>
          <b>${esc(sc.verdictTitle)}</b>
          <p>${esc(sc.verdictDesc)}</p>
        </div>
      </div>

      ${shortlinkConfirmHtml}

      <div class="f2-est-box">
        <div class="f2-est-row">
          <span style="font-size:12px;font-weight:700;color:#475569;">Hoàn ước tính</span>
          <span class="f2-est-amt ${sc.verdict === 'no' ? 'no' : ''}">${estRangeText}</span>
        </div>
        <div class="f2-est-note">${esc(sc.rateLabel)}</div>
        ${priceBarHtml}
      </div>

      <div class="rule-compact-list">
        ${sc.rules.map((r) => `<div class="rule-compact-row"><span class="f2-rule-dot ${r.state}">${r.state === 'pass' ? '✓' : r.state === 'warn' ? '!' : '✕'}</span><span>${esc(r.text)}</span></div>`).join('')}
      </div>

      ${
        sc.needsSourceConfirm
          ? `<button class="btn-secondary" style="padding:9px;font-size:11.5px;" onclick="App.closeSheet()">Đóng</button>`
          : sc.verdict === 'no'
          ? `<button class="btn-primary" style="background:#1f2937;padding:11.5px;font-size:12.5px;" onclick="${sc.realUrl ? 'App.openDirectExternalShopee()' : 'App.chooseDirectShopee()'}">Chốt thẳng trên Shopee →</button>`
          : sc.isRealUrl
          ? `<button class="btn-primary" style="padding:12px;font-size:13px;" onclick="App.openRealShopeeAndTrack()">Mở Shopee mua ngay ↗</button>`
          : `<button class="btn-primary" style="padding:12px;font-size:13px;" onclick="App.proceedToShopee()">Mở Shopee &amp; Bật theo dõi →</button>
            <button class="btn-secondary" style="margin-top:7px;padding:9px;font-size:11.5px;" onclick="App.chooseDirectShopee()">Mua thẳng Shopee</button>`
      }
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
      sc.verdict === 'no' ? 'Không áp dụng hoàn tiền' : 'Đã kiểm tra link Shopee',
      sc.verdict === 'no' ? sc.verdictTitle : `${sc.title.slice(0, 44)} · Ước tính ${vnd(sc.estMin)} – ${vnd(sc.estMax)}.`,
      null,
      sc.verdict === 'no' ? 'fail' : 'ok',
      6000,
      true
    );
  }

  function render() {
    const rootEl = document.getElementById('screenRoot');
    const sb = document.getElementById('iosStatusBar');
    sb.className = 'ios-statusbar' + (S.root === 'ecom-sim' ? ' light' : '');

    if (S.root === 'splash') rootEl.innerHTML = `${renderMomoHome()}<div class="splash-overlay" id="splashOverlay">${renderSplash()}</div>`;
    else if (S.root === 'momo-home') rootEl.innerHTML = renderMomoHome();
    else if (S.root === 'htms') rootEl.innerHTML = renderHTMS();
    else if (S.root === 'order-detail') rootEl.innerHTML = renderOrderDetail();
    else if (S.root === 'ecom-sim') rootEl.innerHTML = renderEcomSim();
    else if (S.root === 'notifs') rootEl.innerHTML = renderNotifsScreen();

    syncPresenterModeUI();
    renderPresenterLogs();
  }

  window.App = {
    setDemoMode(mode) { S.demoMode = mode; saveState(); track('test_mode_switched', { mode }); closeSheet(); render(); },
    openSplash() { closeSheet(); hideOsToast(); S.root = 'splash'; track('splash_viewed'); render(); },
    dismissSplash() {
      const overlay = document.getElementById('splashOverlay');
      if (overlay) { overlay.classList.add('closing'); setTimeout(() => { S.root = 'momo-home'; render(); }, 200); }
      else { S.root = 'momo-home'; render(); }
    },
    enterFromSplash() { track('splash_cta_clicked'); this.goHTMS('home'); },
    goRoot(screen) { closeSheet(); hideOsToast(); S.root = screen; render(); },
    goHTMS(tab) { closeSheet(); hideOsToast(); S.root = 'htms'; S.htmsTab = tab; track('tab_viewed', { tab }); render(); },
    openNotifCenter() { closeSheet(); hideOsToast(); S.root = 'notifs'; S.notifications.forEach((n) => (n.unread = false)); saveState(); render(); },
    openShopeeSessionPrecheck() { if (S.root !== 'htms') { S.root = 'htms'; S.htmsTab = 'home'; render(); } openShopeeSessionPrecheckSheet(); },

    launchShopeeSession(openExternal = true) {
      closeSheet();
      track('choice_via_momo_clicked', { scenario: 'shopee_session_direct' });
      const newId = '#261214' + Math.random().toString(36).slice(2, 7).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã phiên: ${newId}`,
        productName: 'Phiên mua sắm Shopee',
        sub: 'Shopee',
        sourceUrl: 'https://shopee.vn/',
        cb: 12000,
        estLabel: '1% – 6,6%',
        status: 'tracking',
        step: 1,
        fast48h: true,
        buyTime: nowFormatted(),
        timeline: [
          { step: 1, title: 'Đã mở phiên Shopee từ MoMo', time: 'Vừa xong · ' + timeHHMM(), push: S.pushPrefs.onLinkOpen ? 'Đã báo bật phiên' : null, done: true },
          { step: 2, title: 'Chờ Shopee ghi nhận đơn (≤48H)', time: 'Chờ thanh toán', push: null, done: false },
        ],
      });
      S.selectedOrderId = newId;
      S.root = 'order-detail';
      saveState();
      render();
      if (S.demoMode === 'mvp' && S.pushPrefs.onLinkOpen) {
        pushMoMoNotification('Đã bật theo dõi đơn Shopee', `Phiên ${newId} · Hoàn tất 1 đơn riêng để nhận hoàn nhanh 48H.`, newId, 'ok', 6000, true);
      }
      if (openExternal) window.open('https://shopee.vn/', '_blank', 'noopener,noreferrer');
    },

    async requestNativeNotifications() {
      if (typeof Notification === 'undefined') {
        pushMoMoNotification('Chưa hỗ trợ trên trình duyệt này', 'Trên iPhone, thêm trang ra Màn hình chính rồi mở lại để bật thông báo.', null, 'warn', 5500, false);
        return;
      }
      try {
        const res = await Notification.requestPermission();
        track('f3_native_notif_permission', { result: res });
        render();
        if (res === 'granted') pushMoMoNotification('Đã bật thông báo hoàn tiền', 'MoMo sẽ báo ngay khi đơn cập nhật hoặc tiền về Ví.', null, 'ok', 5000, true);
      } catch (_) {}
    },

    testNativeNotification() {
      pushMoMoNotification('Tiền hoàn +1.947đ đã về Túi Thần Tài', 'Đơn Shopee #2612054AUJX16S hoàn nhanh 48H.', '#2612054AUJX16S', 'ok', 5500, true);
    },

    toggleBalance() { S.hideBalance = !S.hideBalance; saveState(); render(); },
    toggleAutoTui() { S.autoTui = !S.autoTui; saveState(); render(); },
    toggleCartConfirm() { S.cartConfirmed = !S.cartConfirmed; track('f2_cart_rule_confirmed', { checked: S.cartConfirmed }); },

    confirmShortlinkSource(kind) {
      const sc = S.activeScenario;
      if (!sc) return;
      if (kind === 'video') {
        openF2CheckSheet({
          ...sc,
          key: 'real_shortlink_video',
          needsSourceConfirm: false,
          verdict: 'no',
          verdictTitle: 'KHÔNG HOÀN · SHOPEE VIDEO / LIVE',
          verdictDesc: 'Đơn từ Video/Live bị loại trừ theo thể lệ sàn.',
          estMin: 0, estMax: 0, estMid: 0,
          rateLabel: '0đ · Kênh loại trừ',
          fast48h: false,
          rules: [{ state: 'fail', text: 'Shopee Video / Live / Flash Sale (0đ)' }, { state: 'pass', text: 'Gợi ý: Chốt thẳng Shopee giữ ưu đãi' }],
        });
      } else {
        openF2CheckSheet({
          ...sc,
          key: 'real_shortlink_product',
          needsSourceConfirm: false,
          verdict: 'ok',
          verdictTitle: 'ĐỦ ĐIỀU KIỆN HOÀN TIỀN',
          verdictDesc: 'Link sản phẩm hợp lệ · Hoàn nhanh 48H về Ví MoMo.',
          rules: [
            { state: 'pass', text: 'Tài khoản MoMo đã định danh (eKYC)' },
            { state: 'pass', text: 'Link sản phẩm Shopee hợp lệ' },
            { state: 'warn', text: 'Giỏ trống · 1 đơn riêng · Thanh toán ≤30p' },
          ],
        });
      }
    },

    updateRealPrice(val) {
      const p = parseInt(val, 10);
      if (!S.activeScenario || isNaN(p) || p < 1000) return;
      const sc = S.activeScenario;
      sc.price = p;
      sc.netPrice = p;
      sc.estMin = Math.min(30000, Math.round(p * (sc.rateMin || 0.015)));
      sc.estMax = Math.min(30000, Math.round(p * (sc.rateMax || 0.066)));
      sc.estMid = Math.round((sc.estMin + sc.estMax) / 2);
      openF2CheckSheet(sc);
    },

    handleHomeSearch() {
      const val = (document.getElementById('homeSearchInput')?.value || '').trim();
      this.goHTMS('home');
      if (val) setTimeout(() => this.parseAndVerifyUrl(val), 80);
    },

    async handlePasteInput(fromBtn) {
      const inp = document.getElementById('htmsLinkInput');
      let val = inp ? inp.value.trim() : '';
      if (fromBtn && !val && navigator.clipboard && navigator.clipboard.readText) {
        try {
          const clip = (await navigator.clipboard.readText()).trim();
          if (clip) { val = clip; if (inp) inp.value = clip; }
        } catch (_) {}
      }
      if (!val) { pushMoMoNotification('Chưa có đường dẫn', 'Dán link sản phẩm Shopee vào ô trên để kiểm tra.', null, 'info', 3500, false); return; }
      this.parseAndVerifyUrl(val);
    },

    parseAndVerifyUrl(raw) { openF2CheckSheet(verifyRealShopeeInput(raw)); },
    openScenario(key) { const sc = SCENARIOS[key]; if (!sc) return; if (S.root !== 'htms') { S.root = 'htms'; S.htmsTab = 'home'; render(); } openF2CheckSheet({ ...sc }); },
    demoScenario(key) { this.openScenario(key); },
    openDirectExternalShopee() { const sc = S.activeScenario; closeSheet(); track('choice_direct_shopee', { scenario: sc ? sc.key : 'unknown' }); if (sc && sc.realUrl) window.open(sc.realUrl, '_blank', 'noopener,noreferrer'); },
    chooseDirectShopee() { const sc = S.activeScenario; closeSheet(); track('choice_direct_shopee', { scenario: sc ? sc.key : 'unknown' }); pushMoMoNotification('Đã ghi nhận lựa chọn', 'Chốt thẳng trên Shopee để giữ trọn ưu đãi.', null, 'info', 4000, false); },

    openRealShopeeAndTrack() {
      const sc = S.activeScenario;
      if (!sc || !sc.realUrl) { this.proceedToShopee(); return; }
      closeSheet();
      track('choice_via_momo_clicked', { scenario: sc.key, is_real_url: true, cb_bucket: cbBucket(sc.estMid) });
      const newId = '#261214' + Math.random().toString(36).slice(2, 7).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã phiên: ${newId}`,
        productName: `${sc.title} (${vnd(sc.netPrice)})`,
        sub: 'Shopee',
        sourceUrl: sc.realUrl,
        cb: sc.estMid,
        estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)}`,
        status: 'tracking',
        step: 1,
        fast48h: true,
        buyTime: nowFormatted(),
        timeline: [
          { step: 1, title: 'Đã mở link Shopee từ MoMo', time: 'Vừa xong · ' + timeHHMM(), push: S.pushPrefs.onLinkOpen ? 'Đã báo bật phiên' : null, done: true },
          { step: 2, title: 'Chờ Shopee ghi nhận đơn (≤48H)', time: 'Chờ thanh toán', push: null, done: false },
        ],
      });
      S.selectedOrderId = newId;
      S.root = 'order-detail';
      saveState();
      render();
      if (S.pushPrefs.onLinkOpen) pushMoMoNotification('Đã bật theo dõi đơn Shopee', `Phiên ${newId} · Ước tính ${vnd(sc.estMin)} – ${vnd(sc.estMax)}.`, newId, 'ok', 6000, true);
      window.open(sc.realUrl, '_blank', 'noopener,noreferrer');
    },

    proceedToShopee() {
      const sc = S.activeScenario || SCENARIOS.valid_300k;
      closeSheet();
      track('choice_via_momo_clicked', { scenario: sc.key, cb_bucket: cbBucket(sc.estMid) });
      const newId = '#261214' + Math.random().toString(36).slice(2, 7).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã đơn: ${newId}`,
        productName: `${sc.title} (${vnd(sc.netPrice)})`,
        sub: 'Shopee',
        cb: sc.estMid,
        estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)}`,
        status: 'tracking',
        step: 1,
        fast48h: true,
        buyTime: nowFormatted(),
        timeline: [
          { step: 1, title: 'Đã mở link Shopee', time: 'Vừa xong · ' + timeHHMM(), push: S.demoMode === 'mvp' && S.pushPrefs.onLinkOpen ? 'Đã báo bật phiên' : null, done: true },
          { step: 2, title: 'Chờ Shopee ghi nhận đơn (≤48H)', time: 'Chờ đồng bộ', push: null, done: false },
        ],
      });
      S.selectedOrderId = newId;
      S.ecomVoucherApplied = true;
      S.root = 'ecom-sim';
      saveState();
      render();
      if (S.demoMode === 'mvp' && S.pushPrefs.onLinkOpen) pushMoMoNotification('Đã bật theo dõi đơn Shopee', `Phiên ${newId} · Ước tính ${vnd(sc.estMin)} – ${vnd(sc.estMax)}.`, newId, 'info', 5500, true);
    },

    toggleEcomVoucher() { S.ecomVoucherApplied = !S.ecomVoucherApplied; render(); },
    setEcomPay(m) { S.ecomPayMethod = m; render(); },

    completeShopeeOrder(estCb) {
      track('shopee_order_placed_sim', { pay_method: S.ecomPayMethod, cb_bucket: cbBucket(estCb) });
      if (S.demoMode === 'control') { S.root = 'htms'; S.htmsTab = 'history'; S.histFilter = 'tracking'; render(); return; }
      S.root = 'order-detail';
      render();
      pushMoMoNotification('Đã đặt hàng · Đang theo dõi', `Phiên ${S.selectedOrderId} đã lưu. MoMo sẽ báo khi Shopee ghi nhận đơn.`, S.selectedOrderId, 'info', 5500, true);
    },

    demoOpenTrackedOrder() {
      let o = S.orders.find((x) => x.status === 'tracking');
      if (!o) {
        const sc = SCENARIOS.valid_300k;
        const newId = '#261214VY300';
        o = {
          id: newId, title: `Mã đơn: ${newId}`, productName: `${sc.title} (${vnd(sc.netPrice)})`, sub: 'Shopee',
          cb: sc.estMid, estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)}`, status: 'tracking', step: 1, fast48h: true, buyTime: nowFormatted(),
          timeline: [
            { step: 1, title: 'Đã mở link Shopee', time: 'Vừa xong · ' + timeHHMM(), push: 'Đã báo bật phiên', done: true },
            { step: 2, title: 'Chờ Shopee ghi nhận đơn (≤48H)', time: 'Chờ đồng bộ', push: null, done: false },
          ],
        };
        S.orders.unshift(o);
        saveState();
      }
      this.openOrderDetail(o.id);
    },

    advanceOrderStep(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o || o.status !== 'tracking') return;
      if (o.step === 1) {
        o.step = 2;
        o.timeline[1] = { step: 2, title: `Shopee ghi nhận ${o.id}`, time: 'Sau 4h · ' + timeHHMM(), push: S.pushPrefs.onShopeeRecorded ? 'Đã báo sàn ghi nhận' : null, done: true };
        o.timeline.push({ step: 3, title: 'Đối soát Hoàn Nhanh 48H', time: 'Đang xử lý', push: null, done: false });
        track('f3_milestone_reached', { step: 2, status: 'shopee_recorded' });
        saveState(); render();
        if (S.pushPrefs.onShopeeRecorded) pushMoMoNotification(`Shopee đã ghi nhận ${o.id}`, `Dự kiến hoàn ~${vnd(o.cb)} (Hoàn Nhanh 48H).`, o.id, 'info', 5500, true);
      } else if (o.step === 2) {
        o.step = 3;
        o.timeline[2] = { step: 3, title: 'Đang đối soát Hoàn Nhanh 48H', time: 'Ngày +1 · ' + timeHHMM(), push: null, done: true };
        o.timeline.push({ step: 4, title: 'Chờ cộng về Ví / Túi', time: 'Sắp hoàn tất', push: null, done: false });
        track('f3_milestone_reached', { step: 3, status: 'reconciling' });
        saveState(); render();
      } else if (o.step === 3) {
        o.step = 4; o.status = 'done';
        o.timeline[3] = { step: 4, title: `Đã hoàn +${vnd(o.cb)} về ${S.autoTui ? 'Túi Thần Tài' : 'Ví MoMo'}`, time: '48H · ' + timeHHMM(), push: S.pushPrefs.onPayoutDone ? 'Đã báo tiền về Ví' : null, done: true };
        track('f3_milestone_reached', { step: 4, status: 'payout_done', cb_bucket: cbBucket(o.cb) });
        saveState(); render();
        if (S.pushPrefs.onPayoutDone) pushMoMoNotification(`Tiền hoàn +${vnd(o.cb)} đã về Ví!`, `Đơn ${o.id} hoàn tất Hoàn Nhanh 48H.`, o.id, 'ok', 6000, true);
      }
    },

    simulateRevokeOrder(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o) return;
      o.status = 'revoked'; o.step = 4;
      o.reasonTitle = 'Phát sinh Trả hàng / Hoàn tiền 1 phần';
      o.reasonDetail = `Shopee hủy hoa hồng đơn ${o.id} nên MoMo thu hồi ${vnd(o.cb)} tạm ứng.`;
      o.reasonRule = 'Quy định 08 · Đơn hủy/trả hàng bị thu hồi hoàn tiền.';
      o.disputed = false;
      o.timeline = [
        { step: 1, title: 'Đã mở link Shopee', time: o.buyTime, push: null, done: true },
        { step: 2, title: 'Shopee ghi nhận đơn', time: 'Sau 4h', push: null, done: true },
        { step: 3, title: `Tạm ứng 48H (+${vnd(o.cb)})`, time: 'Trong 48H', push: null, done: true },
        { step: 4, title: `Thu hồi (-${vnd(o.cb)})`, time: 'Vừa xong', push: 'Đã báo lý do thu hồi', fail: true },
      ];
      track('f3_revoke_reason_viewed', { reason_code: 'partial_return' });
      saveState(); render();
      if (S.pushPrefs.onRejectedReason) pushMoMoNotification(`Đơn ${o.id} bị thu hồi (-${vnd(o.cb)})`, 'Lý do: Trả hàng / Hoàn tiền 1 phần trên Shopee.', o.id, 'fail', 6000, true);
    },

    disputeOrder(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o) return;
      o.disputed = true; saveState(); track('f3_dispute_submitted', { status: o.status }); render();
      pushMoMoNotification('Đã tiếp nhận tra soát', `MoMo sẽ phản hồi đơn ${id} trong 24 giờ.`, id, 'info', 4500, true);
    },

    togglePushPref(key) { S.pushPrefs[key] = !S.pushPrefs[key]; saveState(); track('f3_push_pref_toggled', { pref: key, enabled: S.pushPrefs[key] }); render(); },
    markAllNotifsRead() { S.notifications.forEach((n) => (n.unread = false)); saveState(); render(); },
    setHistFilter(f) { S.histFilter = f; render(); },
    setHistQuery(q) { S.histQuery = q; render(); const inp = document.getElementById('histSearchInput'); if (inp) { inp.focus(); inp.setSelectionRange(q.length, q.length); } },
    openOrderDetail(id) { hideOsToast(); closeSheet(); S.selectedOrderId = id; S.root = 'order-detail'; const n = S.notifications.find((x) => x.orderId === id); if (n) n.unread = false; saveState(); track('f3_order_detail_opened', { status: (S.orders.find((x) => x.id === id) || {}).status || 'unknown' }); render(); },
    openOtherBrand(name) {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h3 style="font-size:15px;font-weight:800;">${esc(name)}</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
        </div>
        <p style="font-size:12.5px;color:#475569;margin-bottom:12px;">Đang hỗ trợ tối ưu cho <b>Shopee</b> và sẽ sớm mở rộng sang <b>${esc(name)}</b>.</p>
        <button class="btn-primary" onclick="App.openShopeeSessionPrecheck()">Mua sắm trên Shopee</button>`);
    },
    copyText(txt) { if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {}); pushMoMoNotification('Đã sao chép', txt, null, 'info', 2200, false); },
    copyLogs() { const json = JSON.stringify(S.logs, null, 2); if (navigator.clipboard) navigator.clipboard.writeText(json).catch(() => {}); pushMoMoNotification('Đã sao chép Log', `${S.logs.length} sự kiện.`, null, 'info', 2800, false); },
    syncNow(manual = false) { pollSyncInbox(manual); },
    sendTestSync() {
      const ch = S.syncChannel || DEFAULT_SYNC_CHANNEL;
      fetch(`https://ntfy.sh/${encodeURIComponent(ch)}`, {
        method: 'POST',
        body: JSON.stringify({
          url: 'https://shopee.vn/Ao-Khoac-Cardigan-Len-Form-Rong-i.123456.987654321',
          text: 'Áo Khoác Cardigan Len Form Rộng Shopee Mall https://shopee.vn/Ao-Khoac-Cardigan-Len-Form-Rong-i.123456.987654321',
        }),
      })
        .then(() => setTimeout(() => pollSyncInbox(true), 400))
        .catch(() => pushMoMoNotification('Chưa kết nối được', 'Kiểm tra mạng rồi bấm Đồng bộ ngay.', null, 'fail', 3000, false));
    },
    resetDemo() { localStorage.removeItem(STORAGE_KEY); S = INITIAL_STATE(); window.__htmsEvents = S.logs; closeSheet(); hideOsToast(); render(); },
    closeSheet,
    hideOsToast,
  };

  /* ================= BACKGROUND iOS SHORTCUT SYNC (ZERO-APP-SWITCH) ================= */
  let syncEventSource = null;
  let syncBusy = false;

  function formatUnixTime(sec) {
    if (!sec) return nowFormatted();
    const d = new Date(sec * 1000);
    const pad = (x) => String(x).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())} - ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  }

  function ingestSyncedShare(msgId, rawPayload, unixSec) {
    if (!msgId || !rawPayload) return false;
    if (!Array.isArray(S.syncedMsgIds)) S.syncedMsgIds = [];
    if (S.syncedMsgIds.includes(msgId)) return false;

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
    if (!targetLink) {
      S.syncedMsgIds.push(msgId);
      saveState();
      return false;
    }

    const cleanTitle = candidateText
      .replace(/https?:\/\/[^\s"'<>]+/gi, '')
      .replace(/Xem ngay trên Shopee!?/gi, '')
      .replace(/[\r\n]+/g, ' ')
      .trim();

    const sc = verifyRealShopeeInput(cleanTitle ? `${cleanTitle} ${targetLink}` : targetLink);
    S.syncedMsgIds.push(msgId);
    if (S.syncedMsgIds.length > 100) S.syncedMsgIds = S.syncedMsgIds.slice(-100);

    const newId = '#2612SH' + String(msgId).replace(/[^A-Za-z0-9]/g, '').slice(-5).toUpperCase();
    const buyTime = formatUnixTime(unixSec);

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
        buyTime,
        reasonTitle: sc.verdictTitle || 'Link không đủ điều kiện hoàn tiền',
        reasonDetail: sc.verdictDesc || 'Link chia sẻ từ Shopee Video / Live / Giỏ hàng bị loại theo quy định MoMo.',
        reasonRule: 'Quy định 01 & 02 · Không mua qua Shopee Live/Video hoặc Gộp giỏ.',
        disputed: false,
        timeline: [
          { step: 1, title: 'Nhận link share từ Shopee (iPhone)', time: buyTime, push: 'Đã kiểm tra tự động', done: true },
          { step: 2, title: 'Bị chặn 0đ (Vi phạm điều kiện)', time: buyTime, push: 'Đã báo lý do trên Shopee', fail: true },
        ],
      });
      track('f1_ios_share_synced', { verdict: 'no', via: 'background_sync' });
      saveState();
      pushMoMoNotification('Đã đồng bộ · Link không hợp lệ (0đ)', `${sc.title || 'Đơn Shopee'} bị loại do vi phạm quy định.`, newId, 'fail', 5500, true);
      return true;
    }

    S.orders.unshift({
      id: newId,
      title: `Mã phiên: ${newId}`,
      productName: sc.title || cleanTitle || 'Sản phẩm Shopee vừa share',
      sub: 'Shopee · Share iPhone',
      sourceUrl: targetLink,
      cb: sc.estMid || 12000,
      estLabel: `${vnd(sc.estMin || 8000)} – ${vnd(sc.estMax || 16000)}`,
      status: 'tracking',
      step: 1,
      fast48h: true,
      buyTime,
      timeline: [
        { step: 1, title: 'Đã share từ Shopee & bật theo dõi', time: buyTime, push: 'Đã xác nhận ngay trên Shopee', done: true },
        { step: 2, title: 'Chờ Shopee ghi nhận đơn (≤48H)', time: 'Chờ thanh toán 1 đơn riêng', push: null, done: false },
      ],
    });
    track('f1_ios_share_synced', { verdict: sc.verdict || 'ok', via: 'background_sync' });
    saveState();
    pushMoMoNotification('Đã đồng bộ đơn từ Shopee!', `${sc.title || newId} · Ước tính ${vnd(sc.estMin || 8000)} – ${vnd(sc.estMax || 16000)}.`, newId, 'ok', 6000, true);
    return true;
  }

  function pollSyncInbox(manual = false) {
    if (syncBusy || typeof fetch === 'undefined') return;
    const ch = (S.syncChannel || DEFAULT_SYNC_CHANNEL).trim();
    if (!ch || window.location.protocol === 'file:') return;
    syncBusy = true;
    fetch(`https://ntfy.sh/${encodeURIComponent(ch)}/json?poll=1&since=24h`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.text() : ''))
      .then((txt) => {
        let added = 0;
        if (txt) {
          txt
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .forEach((line) => {
              try {
                const ev = JSON.parse(line);
                if (ev && ev.event === 'message' && ev.message) {
                  if (ingestSyncedShare(ev.id, ev.message, ev.time)) added += 1;
                }
              } catch (_) {}
            });
        }
        S.lastSyncAt = timeHHMM();
        if (added > 0) {
          render();
        } else if (manual) {
          pushMoMoNotification('Đã kiểm tra đồng bộ', 'Chưa có link mới nào vừa share từ Shopee.', null, 'info', 2500, false);
        }
      })
      .catch(() => {
        if (manual) pushMoMoNotification('Không thể đồng bộ', 'Kiểm tra kết nối mạng rồi thử lại.', null, 'fail', 2500, false);
      })
      .finally(() => {
        syncBusy = false;
      });
  }

  function startLiveSyncListener() {
    if (window.location.protocol === 'file:') return;
    const ch = (S.syncChannel || DEFAULT_SYNC_CHANNEL).trim();
    if (!ch) return;
    pollSyncInbox(false);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') pollSyncInbox(false);
    });
    window.addEventListener('focus', () => pollSyncInbox(false));
    if (typeof EventSource !== 'undefined') {
      try {
        if (syncEventSource) syncEventSource.close();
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

  track('mvp_session_started', { version: 'native_momo_v5' });
  const qs = new URLSearchParams(window.location.search);
  if (qs.get('sync')) {
    S.syncChannel = qs.get('sync').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || DEFAULT_SYNC_CHANNEL;
    saveState();
  }
  const incomingShare = [qs.get('share_title'), qs.get('share_text'), qs.get('share_url'), qs.get('url'), qs.get('text')].filter(Boolean).join(' ').trim();
  const demoParam = qs.get('demo');

  if (incomingShare) {
    try { window.history.replaceState({}, document.title, window.location.pathname); } catch (_) {}
    handleIncomingSharePayload(incomingShare, qs.get('source') || 'share');
  } else if (demoParam === 'home') { S.root = 'momo-home'; render(); }
  else if (demoParam === 'htms') { S.root = 'htms'; S.htmsTab = 'home'; render(); }
  else if (demoParam === 'f2_valid') { window.App.openScenario('valid_300k'); }
  else if (demoParam === 'f2_cart') { window.App.openScenario('cart_1m'); }
  else if (demoParam === 'f2_session') { window.App.openShopeeSessionPrecheck(); }
  else if (demoParam === 'f3_revoke') { window.App.openOrderDetail('#2612089REV01'); }
  else if (demoParam === 'history') { window.App.goHTMS('history'); }
  else if (demoParam === 'utils') { window.App.goHTMS('utils'); }
  else { render(); }

  startLiveSyncListener();
})();
