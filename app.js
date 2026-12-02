/* ==========================================================================
   MoMo · Hoàn Tiền Mua Sắm (Real-App Experience)
   - Persistent state via localStorage
   - Real Clipboard Paste + Home Search Link Detection
   - Android PWA Web Share Target + iOS Shortcut (?share_url=)
   - Pixel-faithful screens: Splash, MoMo Home, HTMS Hub, Dán Link Sheet,
     Lịch sử hoàn tiền (Filters + Search + Empty Box), Chi tiết hoàn tiền
     (3-step stepper), Nhiệm vụ Xu & Đổi Voucher, Quỹ Giảm Hóa Đơn, Share Sàn
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'momo_htms_real_v2';
  const vnd = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';
  const cbBucket = (n) => (n < 5000 ? '<5k' : n < 20000 ? '5k-20k' : '20k+');
  const billBench = { '4G': 70000, 'Điện': 450000, 'Nước': 180000, 'Internet': 220000 };

  // Register Service Worker for Android PWA Install + Web Share Target
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  const TIKTOK_PRODUCTS = [
    {
      id: 'p1',
      cat: 'Công nghệ',
      platform: 'TikTok Shop',
      platformCode: 'tiktok_shop',
      title: 'Nexsmart Bộ Sạc Nhanh 20W/30W GaN Pro Cáp Silicone Mềm Như...',
      price: 219000,
      rate: 3.85,
      sold: '65.4K',
      emoji: '🔌',
      bg: 'linear-gradient(135deg,#e0f2fe,#fce7f3)',
      badge: 'Mall',
      url: 'https://vt.tiktok.com/ZS-nexsmart-20w',
    },
    {
      id: 'p2',
      cat: 'Chăm sóc cá nhân',
      platform: 'TikTok Shop',
      platformCode: 'tiktok_shop',
      title: 'KANS - Hộp Tinh Chất 377 Dưỡng Trắng Da, Giảm Thâm Sạm, Cải T...',
      price: 133000,
      rate: 1.93,
      sold: '113.6K',
      emoji: '🧴',
      bg: 'linear-gradient(135deg,#fee2e2,#fff1f2)',
      badge: 'Official',
      url: 'https://vt.tiktok.com/ZS-kans-377',
    },
    {
      id: 'p3',
      cat: 'Chăm sóc cá nhân',
      platform: 'TikTok Shop',
      platformCode: 'tiktok_shop',
      title: '[GMV MAX] Kem Ủ Tóc Serum 180ml/ Mặt Nạ Ủ Tóc 300ml Pantene...',
      price: 87000,
      rate: 2.41,
      sold: '15.3K',
      emoji: '✨',
      bg: 'linear-gradient(135deg,#fef3c7,#fffbeb)',
      badge: 'P&G',
      url: 'https://vt.tiktok.com/ZS-pantene-180ml',
    },
    {
      id: 'p4',
      cat: 'Sức khỏe',
      platform: 'TikTok Shop',
      platformCode: 'tiktok_shop',
      title: 'Cà Phê Ủ Lạnh Coldbrew Scafe - 100% Arabica Thượng Hạng...',
      price: 150000,
      rate: 3.37,
      sold: '9.8K',
      emoji: '☕',
      bg: 'linear-gradient(135deg,#ffedd5,#fef2f2)',
      badge: 'Hot',
      url: 'https://vt.tiktok.com/ZS-scafe-coldbrew',
    },
    {
      id: 'p5',
      cat: 'Thời trang',
      platform: 'Shopee',
      platformCode: 'shopee',
      title: 'Quần Short REALM OF. Sweatjorts Nỉ Bông Unisex Baggy',
      price: 506667,
      rate: 7.7,
      sold: '328',
      emoji: '🩳',
      bg: 'linear-gradient(135deg,#f1f5f9,#e2e8f0)',
      badge: 'Rẻ Vô Địch',
      url: 'https://shopee.vn/quan-short-realm-of-i.123.456',
    },
    {
      id: 'p6',
      cat: 'Thời trang',
      platform: 'Shopee',
      platformCode: 'shopee',
      title: 'Quần Short Lửng Vải Nỉ 2 Da Local Brand VIBEST Unisex',
      price: 121360,
      rate: 6.5,
      sold: '1K+',
      emoji: '👕',
      bg: 'linear-gradient(135deg,#ecfdf5,#f0f9ff)',
      badge: 'Yêu thích',
      url: 'https://shopee.vn/quan-short-vibest-i.789.101',
    },
  ];

  const BRANDS_48H = [
    { name: 'Shopee', code: 'shopee', rate: '30.00%', bg: '#EE4D2D', sym: 'S' },
    { name: 'TikTok Shop', code: 'tiktok', rate: '16.66%', bg: '#111111', sym: '♪' },
    { name: 'Beauty Box', code: 'beauty_d2c', rate: '12.60%', bg: '#1e293b', sym: 'BB', sponsored: true },
    { name: 'Lazada', code: 'lazada', rate: '35.00%', bg: '#0F146D', sym: 'Laz' },
    { name: 'Apple Store', code: 'apple', rate: '0.95%', bg: '#18181b', sym: '' },
    { name: 'Vascara', code: 'vascara', rate: '7.20%', bg: '#be185d', sym: 'V', sponsored: true },
    { name: 'Tiki', code: 'tiki', rate: '9.00%', bg: '#1A94FF', sym: 'TIKI' },
    { name: 'FPT Shop', code: 'fpt', rate: '1.09%', bg: '#dc2626', sym: 'FPT' },
    { name: 'Con Cưng', code: 'concung', rate: '7.30%', bg: '#db2777', sym: 'CC', sponsored: true },
  ];

  const INITIAL_STATE = () => ({
    root: 'splash', // 'splash' | 'momo-home' | 'htms' | 'ecom-sim' | 'order-detail'
    htmsTab: 'home', // 'home' | 'missions' | 'history' | 'fund'
    selectedOrderId: null,
    histFilter: 'all', // 'all' | 'done' | 'pending' | 'rejected' | 'fast48'
    histQuery: '',
    showHistInfo: true,
    showFloatingBadge: true,
    ttCat: 'Tất cả',
    tipIdx: 0,
    ecomPlatform: 'shopee',
    ecomLinked: false,
    hideBalance: true,
    framing: 'B',
    firstOrderBoostAvailable: true,
    appliedToBill: 0,
    billType: '4G',
    billGoal: 70000,
    coins: 250,
    streakDays: 2,
    vouchersOwned: [],
    lastParsedLink: null,
    orders: [
      {
        id: 'BONUS-NEWUSER-10K',
        title: 'Mua đơn đầu tiên - MoMo tặng 10k',
        sub: 'Ưu đãi bạn mới',
        platform: 'MoMo',
        platformCode: 'momo',
        cb: 10000,
        status: 'done', // 'pending' | 'done' | 'rejected'
        step: 3, // 1: Đang kiểm tra, 2: Chờ xác nhận, 3: Hoàn tiền
        fast48h: false,
        buyTime: '11:50 - 24/11/2026',
        payoutTime: '11:50 24/11/2026',
        bonusId: '#NEWUSER_20593990',
        isGift: true,
      },
      {
        id: '#2611233Q3DK99A',
        title: 'Mã đơn: #2611233Q3DK99A',
        sub: 'Shopee',
        platform: 'Shopee',
        platformCode: 'shopee',
        cb: 9439,
        status: 'done',
        step: 3,
        fast48h: true,
        buyTime: '17:11 - 23/11/2026',
        payoutTime: '11:50 24/11/2026',
        bonusId: '#2611233Q3DK99A_20593990',
        isGift: false,
      },
    ],
    missions: [
      {
        id: 'm1',
        icon: '🚀',
        title: 'Hoàn thành đơn đầu tiên qua HTMS',
        desc: 'Tặng +500 Xu & Nhân đôi hoàn tiền đơn đầu',
        reward: 500,
        progress: 1,
        target: 1,
        claimed: false,
      },
      {
        id: 'm2',
        icon: '🔗',
        title: 'Dán hoặc Share 1 link từ Shopee/TikTok',
        desc: 'Kiểm tra tiền hoàn trước khi chốt đơn',
        reward: 150,
        progress: 0,
        target: 1,
        claimed: false,
      },
      {
        id: 'm3',
        icon: '💡',
        title: 'Đặt mục tiêu Quỹ Giảm Hóa Đơn',
        desc: 'Biến tiền hoàn thành tiền trả điện/4G',
        reward: 100,
        progress: 1,
        target: 1,
        claimed: false,
      },
      {
        id: 'm4',
        icon: '🔥',
        title: 'Chuỗi thói quen: Mua 2 đơn trong tháng',
        desc: 'Mở khóa huy hiệu Siêu Tiết Kiệm',
        reward: 400,
        progress: 1,
        target: 2,
        claimed: false,
      },
    ],
    vouchers: [
      { id: 'v1', brand: 'MoMo Data 4G', title: 'Miễn phí gói Data 4G 5GB', cost: 200, tag: 'Hệ sinh thái MoMo' },
      { id: 'v2', brand: 'Hóa đơn Điện/Nước', title: 'Giảm ngay 15.000đ hóa đơn', cost: 300, tag: 'Trừ trực tiếp' },
      { id: 'v3', brand: 'Highlands Coffee', title: 'Voucher 25.000đ (Tài trợ)', cost: 400, tag: 'Brand O2O' },
      { id: 'v4', brand: 'HTMS Boost', title: 'Cộng thêm +10.000đ đơn kế', cost: 250, tag: 'Mọi sàn' },
    ],
    logs: [],
  });

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...INITIAL_STATE(), ...parsed, root: 'splash' };
      }
    } catch (_) {}
    return INITIAL_STATE();
  }

  let S = loadState();
  window.__htmsEvents = S.logs;

  function saveState() {
    try {
      const toSave = { ...S, lastParsedLink: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (_) {}
  }

  function calcTotals() {
    let pending = 0;
    let done = 0;
    let fast48 = 0;
    for (const o of S.orders) {
      if (o.status === 'pending') pending += o.cb;
      if (o.status === 'done') {
        done += o.cb;
        if (o.fast48h) fast48 += o.cb;
      }
    }
    done = Math.max(0, done - S.appliedToBill);
    return { pending, done, fast48, total: pending + done };
  }

  /* ================= ANALYTICS (ZERO PII / ZERO RAW URL) ================= */
  function track(name, params = {}) {
    const clean = { ts: new Date().toLocaleTimeString('vi-VN', { hour12: false }), name, ...params };
    S.logs.push(clean);
    if (S.logs.length > 100) S.logs = S.logs.slice(-100);
    window.__htmsEvents = S.logs;
    saveState();
  }

  /* ================= SVG ASSETS ================= */
  const SVG = {
    htmsBag: (size = 24) => `
      <svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none">
        <path d="M11 12V9.5C11 6.46 13.46 4 16.5 4H19.5C22.54 4 25 6.46 25 9.5V12" stroke="#16A34A" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="6" y="11" width="24" height="20" rx="5.5" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.4"/>
        <circle cx="24" cy="24" r="7.5" fill="#16A34A" stroke="#fff" stroke-width="1.8"/>
        <text x="24" y="27.3" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800" font-family="Be Vietnam Pro, sans-serif">₫</text>
      </svg>`,
    splashBagHero: () => `
      <svg width="190" height="168" viewBox="0 0 210 185" fill="none">
        <defs>
          <linearGradient id="gBag" x1="30" y1="30" x2="175" y2="165" gradientUnits="userSpaceOnUse">
            <stop stop-color="#D82D8B"/>
            <stop offset="1" stop-color="#A50064"/>
          </linearGradient>
          <linearGradient id="gCoin" x1="125" y1="95" x2="188" y2="160" gradientUnits="userSpaceOnUse">
            <stop stop-color="#FDE047"/>
            <stop offset="1" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <circle cx="105" cy="96" r="74" fill="rgba(255,255,255,0.52)"/>
        <path d="M74 62V48C74 31.4 87.4 18 104 18C120.6 18 134 31.4 134 48V62" stroke="#A50064" stroke-width="9" stroke-linecap="round"/>
        <rect x="46" y="56" width="116" height="102" rx="22" fill="url(#gBag)"/>
        <rect x="56" y="66" width="96" height="82" rx="15" fill="rgba(255,255,255,0.14)"/>
        <text x="104" y="102" text-anchor="middle" fill="#fff" font-size="22" font-weight="800" font-family="Be Vietnam Pro, sans-serif">HOÀN</text>
        <text x="104" y="128" text-anchor="middle" fill="#FDE047" font-size="25" font-weight="800" font-family="Be Vietnam Pro, sans-serif">30%</text>
        <circle cx="158" cy="128" r="27" fill="url(#gCoin)" stroke="#fff" stroke-width="4"/>
        <text x="158" y="137" text-anchor="middle" fill="#831843" font-size="24" font-weight="900" font-family="Be Vietnam Pro, sans-serif">₫</text>
        <path d="M32 50L36 39L40 50L51 54L40 58L36 69L32 58L21 54L32 50Z" fill="#EC4899"/>
        <path d="M174 42L177 34L180 42L188 45L180 48L177 56L174 48L166 45L174 42Z" fill="#A50064"/>
      </svg>`,
    emptyBox: () => `
      <svg width="108" height="92" viewBox="0 0 120 100" fill="none">
        <path d="M34 48C38 22 65 20 74 36" stroke="#7c3aed" stroke-width="3" stroke-dasharray="3 5" stroke-linecap="round"/>
        <text x="77" y="34" font-size="18">🦋</text>
        <polygon points="24,48 96,48 88,34 32,34" fill="#f472b6"/>
        <rect x="24" y="48" width="72" height="42" rx="6" fill="#fce7f3" stroke="#db2777" stroke-width="2.5"/>
        <rect x="48" y="56" width="24" height="7" rx="3.5" fill="#fff" stroke="#db2777" stroke-width="2"/>
      </svg>`,
  };

  /* ================= REAL IOS MOMO NOTIFICATION (IMG_6169) ================= */
  let toastTimer = null;
  function showMoMoNotification(title, body, durationMs = 6000) {
    const el = document.getElementById('osToast');
    el.innerHTML = `
      <div style="display:flex;gap:10px;align-items:flex-start;">
        <div style="width:36px;height:36px;border-radius:9px;background:#a50064;color:#fff;font-weight:800;font-size:10px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;flex:none;">
          mo<br/>mo
        </div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
            <b style="font-size:12.5px;color:#fff;">${title}</b>
            <span style="font-size:10.5px;color:rgba(255,255,255,0.65);">now</span>
          </div>
          <div style="font-size:12px;line-height:1.4;color:rgba(255,255,255,0.9);">${body}</div>
        </div>
      </div>
    `;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    if (durationMs > 0) {
      toastTimer = setTimeout(() => el.classList.remove('show'), durationMs);
    }
  }
  function hideOsToast() {
    document.getElementById('osToast').classList.remove('show');
  }

  /* ================= BOTTOM SHEET HELPERS ================= */
  function openSheet(html) {
    document.getElementById('bottomSheet').innerHTML = `<div class="sheet-handle"></div>${html}`;
    document.getElementById('sheetBackdrop').classList.add('open');
    document.getElementById('bottomSheet').classList.add('open');
  }
  function closeSheet() {
    document.getElementById('sheetBackdrop').classList.remove('open');
    document.getElementById('bottomSheet').classList.remove('open');
  }

  /* ================= REAL URL PARSER ================= */
  function extractUrl(text) {
    const m = (text || '').match(/https?:\/\/[^\s]+/i);
    return m ? m[0] : (text || '').trim();
  }

  function parseProductUrl(raw) {
    const cleanUrl = extractUrl(raw);
    const u = cleanUrl.toLowerCase();
    if (!u) return null;
    if (/shopee\.vn|shp\.ee/.test(u)) {
      return { platform: 'Shopee', platformCode: 'shopee', bg: '#EE4D2D', sym: 'S', url: cleanUrl, live: /live/.test(u) };
    }
    if (/tiktok\.com|vt\.tiktok/.test(u)) {
      return { platform: 'TikTok Shop', platformCode: 'tiktok_shop', bg: '#111111', sym: '♪', url: cleanUrl, live: /live|video/.test(u) };
    }
    if (/lazada\.vn|s\.lazada/.test(u)) {
      return { platform: 'Lazada', platformCode: 'lazada', bg: '#0F146D', sym: 'Laz', url: cleanUrl, live: false };
    }
    if (/tiki\.vn/.test(u)) {
      return { platform: 'Tiki', platformCode: 'tiki', bg: '#1A94FF', sym: 'T', url: cleanUrl, live: false };
    }
    return { unsupported: true, platformCode: 'unsupported' };
  }

  function nowFormatted() {
    const d = new Date();
    const pad = (x) => String(x).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())} - ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  }

  /* ================= SCREEN 0: SPLASH BANNER (UNAWARE -> AWARE) ================= */
  function renderSplash() {
    return `
      <div class="splash-screen">
        <div class="splash-top-bar">
          <div class="splash-season-pill">✨ SEASON MUA SẮM 12.12</div>
          <button class="splash-skip" onclick="App.dismissSplash()">Bỏ qua ✕</button>
        </div>

        <div class="splash-center">
          <div class="splash-hero-art">${SVG.splashBagHero()}</div>
          <div class="splash-kicker">HOÀN TIỀN MUA SẮM · TIỀN THẬT VỀ VÍ</div>
          <h2 class="splash-title">Season Mua Sắm<br/><span>Hoàn Tiền Ngay!</span></h2>
          <p class="splash-sub">Mua Shopee &amp; TikTok Shop như bình thường, nhận tiền thật về Ví MoMo trong 48h — thanh toán mọi cách đều được hoàn!</p>

          <div class="splash-partners">
            <span class="partner-dot" style="background:#EE4D2D;">S</span>
            <span class="partner-dot" style="background:#111;">♪</span>
            <span class="partner-dot" style="background:#0F146D;">L</span>
            <span class="partner-dot" style="background:#1A94FF;">T</span>
            <span style="font-size:11px;font-weight:700;color:#831843;padding-left:2px;">100+ sàn &amp; thương hiệu</span>
          </div>

          <div class="splash-offer-card">
            <div class="splash-offer-badge">X2<br/>ĐƠN ĐẦU</div>
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#831843;">Đặc quyền người dùng mới HTMS</div>
              <div style="font-size:11px;color:#5b2c4b;margin-top:2px;">Nhân đôi tỷ lệ hoàn đơn đầu tiên + tặng ngay 500 Xu đổi thẻ 4G / giảm hóa đơn!</div>
            </div>
          </div>

          <button class="splash-cta" onclick="App.enterFromSplash()">Khám phá Hoàn Tiền Ngay →</button>
        </div>

        <div class="splash-footer-brand">
          <div class="momo-square-logo">mo<br/>mo</div>
          <div style="font-size:11.5px;line-height:1.25;color:#3f1d38;">
            <b>Trợ thủ tài chính</b><br/>với <span style="color:#d82d8b;font-weight:800;">AI ✨</span>
          </div>
        </div>
      </div>
    `;
  }

  /* ================= SCREEN 1: MOMO HOME ================= */
  function renderMomoHome() {
    const totals = calcTotals();
    const bal = (txt) => (S.hideBalance ? '••••••••' : txt);

    const services = [
      { ico: '💸', bg: '#fee2e2', label: 'Chuyển tiền' },
      { ico: '🏛️', bg: '#e0f2fe', label: 'Chuyển tiền Ngân hàng' },
      { ico: '🧾', bg: '#ccfbf1', label: 'Thanh toán hóa đơn', action: "App.goHTMS('fund')" },
      { ico: '📱', bg: '#dbeafe', label: 'Nạp tiền điện thoại' },
      { ico: '📶', bg: '#e0e7ff', label: 'Data 4G/5G', action: "App.goHTMS('fund')" },
      { ico: '👥', bg: '#fce7f3', label: 'Cộng đồng' },
      { ico: '💰', bg: '#fef3c7', label: 'Vay Nhanh' },
      { ico: '💳', bg: '#f3e8ff', label: 'Ví Trả Sau' },
      { ico: '🎬', bg: '#ffedd5', label: 'Mua vé xem phim' },
      { ico: '🧳', bg: '#e0f2fe', label: 'Du lịch - Đi lại' },
      { ico: SVG.htmsBag(26), bg: '#dcfce7', label: 'Hoàn Tiền Mua Sắm', highlight: true, hot: 'NEW', action: "App.goHTMS('home')" },
      { ico: '⊞', bg: '#f3f4f6', label: 'Xem thêm dịch vụ' },
    ];

    return `
      <div class="momo-home-wrap">
        <div class="momo-scroll">
          <div class="momo-lime-header">
            <div class="momo-search-row">
              <form class="momo-search-pill" onsubmit="event.preventDefault(); App.handleHomeSearch();" style="padding:5px 12px;">
                <span>🔍</span>
                <input id="homeSearchInput" type="text" placeholder="Tìm dịch vụ hoặc dán link sản phẩm..." style="border:0;background:transparent;outline:none;font-size:12px;width:100%;font-family:inherit;" />
              </form>
              <div class="momo-hdr-icon" onclick="App.openSplash()" style="cursor:pointer;" title="Thông báo ưu đãi">🔔<span class="hdr-badge">53</span></div>
              <div class="momo-hdr-icon">💬<span class="hdr-badge">3</span></div>
            </div>

            <div class="momo-quick-4">
              <button class="q4-item"><div class="q4-box">⇥</div><span>Nạp/Rút</span></button>
              <button class="q4-item"><div class="q4-box">↙</div><span>Nhận tiền</span></button>
              <button class="q4-item"><div class="q4-box">⊞</div><span>QR Thanh toán</span></button>
              <button class="q4-item" onclick="App.goHTMS('home')"><div class="q4-box">🛍️</div><span>Ví tiện ích</span></button>
            </div>

            <!-- WALLET STRIP WITH NEW "TỔNG TIỀN HOÀN" -->
            <div class="wallet-card">
              <div class="wallet-strip">
                <button class="eye-btn" onclick="App.toggleBalance()" title="Ẩn/hiện số dư">${S.hideBalance ? '🙈' : '👁️'}</button>

                <div class="w-col w-col-htms" onclick="App.openFromWalletStrip()">
                  <span class="w-new-pill">NEW</span>
                  <div class="w-title">🛍️ Tổng tiền hoàn</div>
                  <div class="w-val">${vnd(totals.total)} ›</div>
                </div>

                <div class="w-col">
                  <div class="w-title">Ví MoMo <span style="background:#a50064;color:#fff;font-size:8px;padding:1px 4px;border-radius:4px;">momo</span></div>
                  <div class="w-val">${bal('2.450.000đ')}</div>
                </div>

                <div class="w-col">
                  <div class="w-title">Túi Thần Tài 🧧</div>
                  <div class="w-val">${bal('5.120.000đ')}</div>
                </div>

                <div class="w-col">
                  <div class="w-title">Ví Trả Sau</div>
                  <div class="w-val">${bal('3.000.000đ')}</div>
                </div>
              </div>

              <div class="finance-center-bar" onclick="App.goHTMS('fund')" style="cursor:pointer;">
                <span>🌱 Trung Tâm Tài Chính của Thông</span>
                <span>›</span>
              </div>
            </div>
          </div>

          <!-- IN-APP SMALL PROMO BANNER (FIRST-ORDER HIGH RETURN RATE) -->
          <div class="home-mini-promo" onclick="App.openFromHomePromo()">
            <div class="hmp-icon">🎁</div>
            <div class="hmp-text">
              <span class="hmp-tag">ƯU ĐÃI BẠN MỚI · HOÀN X2 ĐƠN ĐẦU</span>
              <h4>Thử Hoàn Tiền lần đầu: Nhân đôi hoàn tiền!</h4>
              <p>Dán link Shopee/TikTok — hoàn nhanh 48h + 500 Xu</p>
            </div>
            <span class="hmp-go">Thử ngay</span>
          </div>

          <!-- 4x3 SERVICE GRID -->
          <div class="momo-service-grid">
            ${services
              .map(
                (s) => `
              <button class="svc-item ${s.highlight ? 'highlight' : ''}" onclick="${s.action || ''}">
                ${s.hot ? `<span class="svc-hot">${s.hot}</span>` : ''}
                <div class="svc-ico" style="background:${s.bg};">${s.ico}</div>
                <span>${s.label}</span>
              </button>
            `
              )
              .join('')}
          </div>

          <!-- MOMO DE XUAT -->
          <div class="momo-suggest">
            <h3>MoMo đề xuất</h3>
            <div class="suggest-row">
              <div class="sug-item" onclick="App.goHTMS('missions')" style="cursor:pointer;">
                <div class="sug-ico">🪙</div>
                <span>Nhiệm vụ Xu (${S.coins})</span>
              </div>
              <div class="sug-item" onclick="App.openPlatformSim('shopee')" style="cursor:pointer;">
                <div class="sug-ico">📤</div>
                <span>Share từ Sàn</span>
              </div>
              <div class="sug-item">
                <div class="sug-ico">🏠</div>
                <span>Thanh toán khoản vay</span>
              </div>
              <div class="sug-item">
                <div class="sug-ico">📊</div>
                <span>Điểm tín dụng</span>
              </div>
              <div class="sug-item">
                <div class="sug-ico">🧧</div>
                <span>Túi Thần Tài</span>
              </div>
            </div>
          </div>
        </div>

        <!-- MOMO BOTTOM NAV WITH HTMS BAG LOGO -->
        <nav class="momo-bottom-nav">
          <button class="mbn-btn active">
            <span style="background:#d82d8b;color:#fff;font-size:8px;font-weight:800;padding:3px 4px;border-radius:6px;line-height:1;">mo<br/>mo</span>
            <span>MoMo</span>
          </button>
          <button class="mbn-btn mbn-htms-btn" onclick="App.openFromBottomBar()">
            <span class="w-new-pill" style="top:-4px;right:8px;font-size:7.5px;">NEW</span>
            ${SVG.htmsBag(23)}
            <span>Hoàn Tiền</span>
          </button>
          <button class="mbn-btn" onclick="App.openPlatformSim('shopee')">
            <div class="mbn-qr-fab">⊞</div>
            <span>Quét mọi QR</span>
          </button>
          <button class="mbn-btn" onclick="App.goHTMS('history')">
            <span style="font-size:18px;">🧾</span>
            <span>Giao dịch</span>
          </button>
          <button class="mbn-btn" onclick="App.goHTMS('missions')">
            <span style="font-size:18px;">👤</span>
            <span>Tôi</span>
          </button>
        </nav>
      </div>
    `;
  }

  /* ================= SCREEN 2: HTMS HUB & SUB-TABS ================= */
  function renderHTMS() {
    let body = '';
    if (S.htmsTab === 'home') body = renderHTMSHomeTab();
    if (S.htmsTab === 'missions') body = renderHTMSMissionsTab();
    if (S.htmsTab === 'history') body = renderHTMSHistoryTab();
    if (S.htmsTab === 'fund') body = renderHTMSFundTab();

    return `
      <div class="htms-wrap">
        <div class="htms-scroll">${body}</div>

        ${
          S.htmsTab === 'home' && S.showFloatingBadge
            ? `<div class="floating-promo-badge" onclick="App.handlePasteInput(true)">
                <button class="fpb-close" onclick="event.stopPropagation(); App.hideFloatingBadge()">×</button>
                <div style="font-size:10.5px;font-weight:800;color:#111827;line-height:1.25;">Dán link<br/>Săn ngay</div>
                <div style="background:#d82d8b;color:#fff;font-size:11px;font-weight:800;padding:2px 6px;border-radius:6px;margin-top:3px;">1,1 triệu</div>
              </div>`
            : ''
        }

        <nav class="htms-bottom-nav">
          <button class="hbn-btn ${S.htmsTab === 'home' ? 'active' : ''}" onclick="App.goHTMS('home')">
            <span style="font-size:18px;">🏠</span>
            <span>Trang chủ</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'missions' ? 'active' : ''}" onclick="App.goHTMS('missions')">
            <span class="hbn-dot"></span>
            <span style="font-size:18px;">🎯</span>
            <span>Nhiệm vụ</span>
          </button>
          <button class="hbn-btn" onclick="App.openPlatformSim('shopee')" style="color:#15803d;font-weight:800;">
            <span style="font-size:18px;">📤</span>
            <span>Share Sàn</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'history' ? 'active' : ''}" onclick="App.goHTMS('history')">
            <span style="font-size:18px;">🕒</span>
            <span>Lịch sử hoàn</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'fund' ? 'active' : ''}" onclick="App.goHTMS('fund')">
            <span style="font-size:18px;">💡</span>
            <span>Quỹ hóa đơn</span>
          </button>
        </nav>
      </div>
    `;
  }

  function renderHTMSHomeTab() {
    const totals = calcTotals();
    const tips = [
      '🤑 Hoàn nhanh 48h khi mua sắm Tiktok Shop & Shopee với mọi phương thức thanh toán',
      '📌 Nhớ nha: mua qua livestream/video không được hoàn tiền.',
    ];
    const filteredProds = S.ttCat === 'Tất cả' ? TIKTOK_PRODUCTS : TIKTOK_PRODUCTS.filter((p) => p.cat === S.ttCat);

    return `
      <div class="htms-mint-top">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goRoot('momo-home')">
            <span class="htms-back-circle">←</span>
            <span>Hoàn tiền mua sắm</span>
          </button>
          <div class="htms-top-tools">
            <button class="htms-tool-pill" onclick="App.goHTMS('missions')">🪙 ${S.coins}</button>
            <button class="htms-tool-pill" onclick="App.goRoot('momo-home')">🏠</button>
          </div>
        </div>

        <div class="htms-hero-row">
          <div class="htms-hero-copy">
            <h2>Nhận hoàn tiền <span class="htms-rate-chip">đến 16.66%</span> khi dán link TikTok Shop</h2>
          </div>
          <div style="font-size:38px;flex:none;">🛒✨</div>
        </div>

        <!-- EXACT PASTE CARD (IMG_6177 & IMG_6178) -->
        <div class="htms-paste-card">
          <div class="paste-input-row">
            <span>🔗</span>
            <input id="htmsLinkInput" type="text" placeholder="Dán link sản phẩm" onkeydown="if(event.key==='Enter') App.handlePasteInput(false)" />
            <button class="btn-paste-pink" onclick="App.handlePasteInput(true)">📋 Dán</button>
          </div>

          <div class="supported-row">
            <span>Hỗ trợ dán link từ:</span>
            <div class="plat-icons">
              <span class="p-badge" style="background:#111;">♪</span>
              <span class="p-badge" style="background:#0F146D;">Laz</span>
              <span class="p-badge" style="background:#EE4D2D;">S</span>
              <span class="p-badge" style="background:#1A94FF;">T</span>
            </div>
          </div>

          <div class="htms-48h-note" onclick="App.nextTip()" style="cursor:pointer;">
            ${tips[S.tipIdx % tips.length]}
          </div>
        </div>
      </div>

      <!-- PINK WAVY SUMMARY CARD (IMG_6162) -->
      <div class="cb-summary-card">
        <div class="cb-sum-top" onclick="App.goHTMS('history')" style="cursor:pointer;">
          <div class="cb-sum-head">
            <strong>🔍 Tổng tiền hoàn dự kiến</strong>
            <span class="cb-sum-total">${vnd(totals.total)} ›</span>
          </div>
          <div class="cb-split">
            <div class="cb-split-col">
              <small>Tiền chờ xác nhận</small>
              <b>${vnd(totals.pending)}</b>
            </div>
            <div class="cb-split-col">
              <small>Tiền đã hoàn</small>
              <b>${vnd(totals.done)}</b>
            </div>
          </div>
        </div>
        <div class="cb-tui-bar" onclick="App.goHTMS('fund')">
          <span>🧧 Thêm tiền lời khi hoàn tiền về Túi</span>
          <span class="try-link">Thử ngay</span>
        </div>
      </div>

      <!-- 3x3 BRAND GRID: HOÀN NHANH CHỈ TRONG 48H (IMG_6165) -->
      <div style="padding:8px 14px 2px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:14.5px;font-weight:800;">⏱️ Hoàn nhanh chỉ trong 48H</div>
          <div style="font-size:11px;color:#64748b;">Các thương hiệu đặc quyền hoàn nhanh nhất thị trường</div>
        </div>
        <span style="color:#d82d8b;font-weight:800;">›</span>
      </div>

      <div class="brand-grid-3x3">
        ${BRANDS_48H.map(
          (b) => `
          <div class="brand-tile" onclick="${
            b.code === 'shopee' || b.code === 'tiktok'
              ? `App.openPlatformSim('${b.code}')`
              : b.sponsored
              ? `App.clickSponsoredBrand('${b.code}')`
              : `App.openBrandQuickLink('${b.name}', '${b.code}', '${b.rate}')`
          }">
            <span class="brand-48h">Hoàn 48H</span>
            <div class="brand-logo-box" style="background:${b.bg};">${b.sym}</div>
            <b>${b.name}</b>
            <small>Hoàn đến ${b.rate}</small>
          </div>
        `
        ).join('')}
      </div>

      <!-- DANH MỤC THƯƠNG HIỆU (IMG_6165) -->
      <div style="padding:6px 14px 4px;display:flex;justify-content:space-between;align-items:center;">
        <div style="font-size:14.5px;font-weight:800;">Danh mục thương hiệu</div>
        <span style="color:#d82d8b;font-weight:800;">›</span>
      </div>
      <div class="cat-row">
        <div class="cat-item" onclick="App.openPlatformSim('shopee')"><div class="cat-circle">🛒</div><span>Thương Mại Điện Tử</span></div>
        <div class="cat-item" onclick="App.clickSponsoredBrand('travel')"><div class="cat-circle">🧳</div><span>Du Lịch - Đi Lại</span></div>
        <div class="cat-item" onclick="App.setTTCat('Công nghệ')"><div class="cat-circle">💻</div><span>Điện Tử</span></div>
        <div class="cat-item" onclick="App.setTTCat('Chăm sóc cá nhân')"><div class="cat-circle">💄</div><span>Làm Đẹp - Sức Khoẻ</span></div>
        <div class="cat-item" onclick="App.setTTCat('Thời trang')"><div class="cat-circle">👗</div><span>Thời Trang</span></div>
      </div>

      <!-- SẢN PHẨM TIKTOK SHOP CHO BẠN (IMG_6166) -->
      <div style="padding:8px 14px 4px;display:flex;justify-content:space-between;align-items:center;">
        <div style="font-size:14.5px;font-weight:800;">🛍️ Sản phẩm TikTok Shop cho bạn</div>
        <span style="color:#d82d8b;font-weight:800;">›</span>
      </div>
      <div class="tt-tabs">
        ${['Tất cả', 'Thời trang', 'Chăm sóc cá nhân', 'Công nghệ', 'Sức khỏe']
          .map((c) => `<button class="tt-tab ${S.ttCat === c ? 'active' : ''}" onclick="App.setTTCat('${c}')">${c}</button>`)
          .join('')}
      </div>
      <div class="tt-prod-grid">
        ${filteredProds
          .map(
            (p) => `
          <div class="tt-prod-card" onclick="App.openProductSheet('${p.id}')">
            <div class="tt-prod-thumb" style="background:${p.bg};">
              <span class="tt-prod-badge">${p.badge}</span>
              <span>${p.emoji}</span>
            </div>
            <div class="tt-prod-info">
              <div class="tt-prod-title">${p.title}</div>
              <div class="tt-prod-price">${vnd(p.price)}</div>
              <div class="tt-prod-meta"><span>Hoàn <b>${p.rate.toFixed(2)}%</b></span><span>|</span><span>Đã bán ${p.sold}</span></div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  /* ================= EXACT LỊCH SỬ HOÀN TIỀN (IMG_6171 - IMG_6176) ================= */
  function renderHTMSHistoryTab() {
    const totals = calcTotals();
    const q = S.histQuery.trim().toLowerCase();
    const list = S.orders.filter((o) => {
      if (S.histFilter === 'done' && o.status !== 'done') return false;
      if (S.histFilter === 'pending' && o.status !== 'pending') return false;
      if (S.histFilter === 'rejected' && o.status !== 'rejected') return false;
      if (S.histFilter === 'fast48' && !o.fast48h) return false;
      if (q && !(o.id.toLowerCase().includes(q) || o.title.toLowerCase().includes(q) || o.platform.toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });

    const filters = [
      { id: 'all', label: 'Tất cả' },
      { id: 'done', label: 'Đã hoàn' },
      { id: 'pending', label: 'Chờ xác nhận' },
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
          <div class="htms-top-tools">
            <button class="htms-tool-pill" onclick="App.goRoot('momo-home')">🏠</button>
          </div>
        </div>

        <div class="cb-summary-card" style="margin:6px 0 0;">
          <div class="cb-sum-top">
            <div class="cb-sum-head">
              <strong>🔍 Tổng tiền hoàn dự kiến ⓘ</strong>
              <span class="cb-sum-total">${vnd(totals.total)}</span>
            </div>
            <div style="border-top:1px dashed #f9a8d4;padding-top:8px;font-size:12.5px;">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span style="color:#475569;">Tiền chờ xác nhận</span>
                <b>${vnd(totals.pending)}</b>
              </div>
              <div style="display:flex;justify-content:space-between;margin-bottom:3px;">
                <span style="color:#475569;">Tiền đã hoàn</span>
                <b>${vnd(totals.done)}</b>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#16a34a;font-weight:700;">
                <span>⚡ Hoàn Nhanh 48H</span>
                <span>${vnd(totals.fast48)}</span>
              </div>
            </div>
          </div>
          <div class="cb-tui-bar" onclick="App.goHTMS('fund')">
            <span>🧧 Thêm tiền lời khi hoàn tiền về Túi</span>
            <span class="try-link">Thử ngay</span>
          </div>
        </div>
      </div>

      <div style="padding:10px 14px 2px;font-size:14px;font-weight:800;">Lịch sử hoàn tiền ⓘ</div>

      <div class="hist-search-box">
        <span>🔍</span>
        <input id="histSearchInput" type="text" value="${S.histQuery}" placeholder="Nhập mã đơn hàng để tìm kiếm" oninput="App.setHistQuery(this.value)" />
      </div>

      <div class="hist-filter-row">
        ${filters
          .map((f) => `<button class="hist-pill ${S.histFilter === f.id ? 'active' : ''}" onclick="App.setHistFilter('${f.id}')">${f.label}</button>`)
          .join('')}
      </div>

      ${
        list.length
          ? list
              .map((o) => {
                const stColor = o.status === 'done' ? '#16a34a' : o.status === 'rejected' ? '#dc2626' : '#d97706';
                const stText = o.status === 'done' ? 'ĐÃ HOÀN' : o.status === 'rejected' ? 'BỊ TỪ CHỐI' : 'CHỜ XÁC NHẬN';
                const icoBg = o.isGift ? '#fdf2f8' : o.platformCode === 'shopee' ? '#fff7ed' : '#f1f5f9';
                const icoSym = o.isGift ? '🎁' : o.platformCode === 'shopee' ? '🛍️' : '♪';
                return `
                  <div class="hist-order-row" onclick="App.openOrderDetail('${o.id}')">
                    <div class="hist-order-ico" style="background:${icoBg};">${icoSym}</div>
                    <div class="hist-order-mid">
                      <b>${o.title}</b>
                      <small><span style="${o.isGift ? 'color:#d82d8b;font-weight:700;' : ''}">${o.sub}</span> | ${o.buyTime}</small>
                      ${o.fast48h ? `<span class="hist-48h-pill">⚡ Hoàn nhanh 48h với MoMo</span>` : ''}
                    </div>
                    <div class="hist-order-right">
                      <b>+${vnd(o.cb)}</b>
                      <span class="hist-status-txt" style="color:${stColor};">${stText}</span>
                    </div>
                  </div>
                `;
              })
              .join('')
          : `<div class="hist-empty">
              ${SVG.emptyBox()}
              <div style="font-size:13.5px;font-weight:700;color:#1f2937;margin-top:8px;">Bạn chưa có giao dịch</div>
              <div style="font-size:11.5px;color:#64748b;margin-top:3px;">Các đơn hàng thuộc mục này sẽ hiển thị tại đây.</div>
            </div>`
      }

      ${
        S.showHistInfo
          ? `<div class="hist-info-banner">
              <span>ℹ️</span>
              <span style="flex:1;">Trong 48 giờ sau khi thanh toán, đơn hàng bạn đã mua từ Hoàn Tiền Mua Sắm sẽ được ghi nhận và hiển thị trạng thái hoàn tiền tại đây.</span>
              <button style="background:none;border:0;color:#1e3a8a;font-weight:800;cursor:pointer;" onclick="App.hideHistInfo()">✕</button>
            </div>`
          : ''
      }
    `;
  }

  /* ================= EXACT CHI TIẾT HOÀN TIỀN (IMG_6172) ================= */
  function renderOrderDetail() {
    const o = S.orders.find((x) => x.id === S.selectedOrderId) || S.orders[0];
    if (!o) return renderHTMS();
    const stPillBg = o.status === 'done' ? '#dcfce7;color:#16a34a' : o.status === 'rejected' ? '#fee2e2;color:#dc2626' : '#fef3c7;color:#b45309';
    const stLabel = o.status === 'done' ? 'Đã hoàn' : o.status === 'rejected' ? 'Bị từ chối' : 'Chờ xác nhận';

    return `
      <div class="htms-wrap">
        <div class="htms-scroll" style="padding-bottom:30px;">
          <div class="history-pink-top">
            <div class="htms-nav-bar">
              <button class="htms-back" onclick="App.goHTMS('history')">
                <span class="htms-back-circle">←</span>
                <span>Chi tiết hoàn tiền</span>
              </button>
              <div class="htms-top-tools">
                <button class="htms-tool-pill" onclick="App.goRoot('momo-home')">🏠</button>
              </div>
            </div>
          </div>

          <div class="htms-card" style="margin-top:4px;">
            <div style="display:flex;align-items:center;gap:11px;padding-bottom:10px;border-bottom:1px solid #f1f5f9;">
              <div class="hist-order-ico" style="background:${o.platformCode === 'shopee' ? '#EE4D2D;color:#fff' : '#111;color:#fff'};font-weight:800;">
                ${o.isGift ? '🎁' : o.platformCode === 'shopee' ? 'S' : '♪'}
              </div>
              <div>
                <div style="font-size:12px;color:#475569;">${o.title}</div>
                <div style="font-size:19px;font-weight:800;color:#111827;">${vnd(o.cb)}</div>
              </div>
            </div>

            <div class="detail-row">
              <span class="lbl">Trạng thái</span>
              <span style="padding:3px 12px;border-radius:99px;font-size:11.5px;font-weight:800;background:${stPillBg};">${stLabel}</span>
            </div>
            <div class="detail-row">
              <span class="lbl">Thời gian mua</span>
              <b>${o.buyTime}</b>
            </div>
            <div class="detail-row">
              <span class="lbl">Thời gian hoàn tiền</span>
              <b>${o.payoutTime || 'Dự kiến trong 48h'}</b>
            </div>
            <div class="detail-row">
              <span class="lbl">Mã đơn hàng</span>
              <b style="cursor:pointer;" onclick="App.copyText('${o.id}')">${o.id} 📋</b>
            </div>
          </div>

          <!-- 3-STEP HORIZONTAL PINK STEPPER (IMG_6172) -->
          <div class="htms-card">
            <div class="h-stepper">
              <div class="h-step ${o.step >= 1 ? (o.step === 1 ? 'active' : 'done') : ''}">
                <div class="h-step-num">1</div>
                <small>Đang kiểm tra</small>
              </div>
              <div class="h-step ${o.step >= 2 ? (o.step === 2 ? 'active' : 'done') : ''}">
                <div class="h-step-num">2</div>
                <small>Chờ xác nhận</small>
              </div>
              <div class="h-step ${o.step >= 3 ? 'active' : ''}">
                <div class="h-step-num">3</div>
                <small>Hoàn tiền</small>
              </div>
            </div>

            <div style="font-size:14px;font-weight:800;margin-top:14px;">Chi tiết giao dịch</div>
            <div class="bonus-yellow-card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <b style="font-size:12.5px;">🎟️ Bonus thương hiệu</b>
                <span style="padding:2px 10px;border-radius:99px;font-size:11px;font-weight:800;background:${stPillBg};">${stLabel}</span>
              </div>
              <div style="font-size:12px;color:#d82d8b;font-weight:700;margin-bottom:6px;">Mã bonus: ${o.bonusId} ›</div>
              <div class="detail-row" style="padding:4px 0;">
                <span class="lbl">Tiền hoàn</span>
                <b>${vnd(o.cb)}</b>
              </div>
              <div class="detail-row" style="padding:4px 0;">
                <span class="lbl">Hoàn về</span>
                <b style="display:inline-flex;align-items:center;gap:5px;">
                  <span style="background:#a50064;color:#fff;font-size:8px;padding:2px 4px;border-radius:4px;">momo</span> Ví MoMo
                </b>
              </div>
            </div>

            ${
              o.status === 'pending'
                ? `<div style="display:flex;gap:8px;margin-top:12px;">
                    <button class="btn-primary" style="padding:9px;font-size:12px;" onclick="App.confirmOrderPayout('${o.id}')">Cập nhật trạng thái đã hoàn</button>
                    <button class="btn-secondary" style="padding:9px;font-size:12px;width:auto;" onclick="App.disputeOrder('${o.id}')">Báo cáo thiếu đơn</button>
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ================= MISSIONS & VOUCHER STORE ================= */
  function renderHTMSMissionsTab() {
    return `
      <div class="htms-mint-top" style="padding-bottom:8px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Nhiệm vụ HTMS &amp; Đổi quà</span>
          </button>
        </div>
      </div>

      <div class="coin-banner">
        <div>
          <div style="font-size:11px;opacity:0.9;font-weight:700;">XU HOÀN TIỀN CỦA BẠN</div>
          <div style="font-size:26px;font-weight:800;margin:2px 0;">🪙 ${S.coins.toLocaleString('vi-VN')} Xu</div>
          <div style="font-size:11px;opacity:0.92;">🔥 Chuỗi thói quen: ${S.streakDays} tuần liên tiếp</div>
        </div>
        <div style="text-align:right;">
          <span style="background:rgba(255,255,255,0.22);padding:5px 10px;border-radius:99px;font-size:10.5px;font-weight:700;">
            ${S.vouchersOwned.length} Voucher đã đổi
          </span>
        </div>
      </div>

      <div class="htms-card">
        <div class="htms-card-head">
          <h3>🎯 Nhiệm vụ nhận Xu</h3>
        </div>
        ${S.missions
          .map((m) => {
            const ready = m.progress >= m.target && !m.claimed;
            const btnHtml = m.claimed
              ? `<button class="m-btn done">✓ Đã nhận</button>`
              : ready
              ? `<button class="m-btn claim" onclick="App.claimMission('${m.id}')">Nhận +${m.reward} Xu</button>`
              : `<button class="m-btn go" onclick="App.openPlatformSim('shopee')">Làm ngay</button>`;
            return `
              <div class="mission-item">
                <div class="m-ico">${m.icon}</div>
                <div class="m-info">
                  <b>${m.title}</b>
                  <small>${m.desc} · (${Math.min(m.progress, m.target)}/${m.target})</small>
                </div>
                ${btnHtml}
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="htms-card">
        <div class="htms-card-head">
          <h3>🎟️ Đổi Xu lấy Voucher ngay</h3>
          <span style="font-size:11px;color:#64748b;">Dùng thẳng trên MoMo</span>
        </div>
        <div class="voucher-grid">
          ${S.vouchers
            .map((v) => {
              const canBuy = S.coins >= v.cost;
              return `
                <div class="voucher-card">
                  <div>
                    <span style="font-size:9.5px;font-weight:800;color:#d82d8b;background:#fce7f3;padding:2px 6px;border-radius:99px;">${v.tag}</span>
                    <b style="margin-top:5px;display:block;">${v.title}</b>
                    <small>${v.brand}</small>
                  </div>
                  <button class="m-btn ${canBuy ? 'claim' : 'go'}" style="width:100%;margin-top:4px;" onclick="App.redeemVoucher('${v.id}')">
                    Đổi ${v.cost} Xu
                  </button>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      ${
        S.vouchersOwned.length
          ? `<div class="htms-card">
              <div class="htms-card-head"><h3>👜 Túi Voucher của bạn (${S.vouchersOwned.length})</h3></div>
              ${S.vouchersOwned
                .map(
                  (v) => `<div style="font-size:12px;padding:6px 0;border-bottom:1px dashed #e5e7eb;display:flex;justify-content:space-between;">
                    <span>✅ <b>${v.title}</b></span><span style="color:#16a34a;font-weight:700;">Sẵn sàng</span>
                  </div>`
                )
                .join('')}
            </div>`
          : ''
      }
    `;
  }

  /* ================= QUỸ GIẢM HÓA ĐƠN ================= */
  function renderHTMSFundTab() {
    const totals = calcTotals();
    const pct = Math.min(100, Math.round((totals.done / S.billGoal) * 100));
    return `
      <div class="htms-mint-top" style="padding-bottom:8px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Quỹ Giảm Hóa Đơn</span>
          </button>
        </div>
      </div>

      <div class="htms-card" style="background:linear-gradient(135deg,#fff0f7,#fff);border-color:#f9a8d4;">
        <div class="htms-card-head">
          <h3>💡 Mục tiêu giảm hóa đơn ${S.billType}</h3>
          <b style="color:#a50064;">${pct}%</b>
        </div>
        <div class="prog-track"><div class="prog-fill" style="width:${pct}%;"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:10px;">
          <span>Đã về ví: <b>${vnd(totals.done)}</b></span>
          <span>Đang chờ: <b>${vnd(totals.pending)}</b></span>
        </div>

        <div style="font-size:11.5px;font-weight:700;margin-bottom:6px;">1. Chọn hóa đơn muốn giảm hàng tháng:</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          ${['4G', 'Điện', 'Nước', 'Internet']
            .map((b) => `<button class="pill-btn ${S.billType === b ? 'active' : ''}" onclick="App.setBillType('${b}')">${b}</button>`)
            .join('')}
        </div>

        <div style="font-size:11.5px;font-weight:700;margin-bottom:6px;">2. Đặt mục tiêu tiết kiệm / tháng:</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
          ${[50000, 70000, 100000, 200000]
            .map((g) => `<button class="pill-btn ${S.billGoal === g ? 'active' : ''}" onclick="App.setBillGoal(${g})">${vnd(g)}</button>`)
            .join('')}
        </div>

        <button class="btn-primary" onclick="App.applyBillFund()">
          ⚡ Dùng ${vnd(Math.min(totals.done, S.billGoal))} trừ vào hóa đơn ${S.billType}
        </button>
        <p style="font-size:11px;color:#64748b;margin-top:8px;line-height:1.4;">
          🔓 <b>Không khóa tiền:</b> Tiền hoàn nằm trực tiếp trong Ví MoMo (hoặc sinh lời tại Túi Thần Tài), bạn vẫn có thể rút/tiêu bất kỳ lúc nào. Đã giảm tổng cộng: <b>${vnd(S.appliedToBill)}</b>.
        </p>
      </div>
    `;
  }

  /* ================= SHARE TỪ SHOPEE / TIKTOK SHOP (IMG_6170 + IMG_6169) ================= */
  function renderEcomSim() {
    const isShopee = S.ecomPlatform === 'shopee';
    const prod = isShopee ? TIKTOK_PRODUCTS[4] : TIKTOK_PRODUCTS[0];
    const baseCb = Math.round((prod.price * prod.rate) / 100);
    const estCb = S.firstOrderBoostAvailable ? baseCb * 2 : baseCb;

    return `
      <div class="ecom-wrap">
        <div class="ecom-top-bar ${isShopee ? 'shopee' : 'tiktok'}">
          <button style="background:rgba(255,255,255,0.2);border:0;color:#fff;border-radius:99px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;" onclick="App.goHTMS('home')">
            ← Về MoMo
          </button>
          <div class="ecom-switch">
            <button class="${isShopee ? 'on' : ''}" onclick="App.openPlatformSim('shopee')">Shopee</button>
            <button class="${!isShopee ? 'on' : ''}" onclick="App.openPlatformSim('tiktok')">TikTok Shop</button>
          </div>
        </div>

        <div class="ecom-body">
          <div class="ecom-product-img" style="background:${prod.bg};">
            <div style="font-size:74px;">${prod.emoji}</div>
            <button class="ecom-share-fab" onclick="App.openNativeShareSheet()">
              📤 Chia sẻ
            </button>
            ${S.ecomLinked ? `<div class="ecom-linked-pill">✓ MoMo đang ghi nhận (+${vnd(estCb)})</div>` : ''}
          </div>

          <div class="ecom-info-card">
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <span class="ecom-price ${isShopee ? '' : 'tiktok'}">${vnd(prod.price)}</span>
              <span style="font-size:11px;color:#64748b;">Đã bán ${prod.sold}</span>
            </div>
            <div style="font-size:13.5px;font-weight:700;margin-top:6px;line-height:1.35;">${prod.title}</div>
            <div class="ecom-pay-pills">
              <span>💵 Thanh toán COD</span>
              <span>🏦 Chuyển khoản Bank</span>
              <span>💳 ${isShopee ? 'ShopeePay' : 'TikTok Pay'}</span>
            </div>
          </div>
        </div>

        <div class="ecom-footer">
          <button class="btn-secondary" style="width:auto;padding:10px 14px;" onclick="App.openNativeShareSheet()">📤 Share</button>
          <button class="btn-primary" style="background:${
            S.ecomLinked ? 'linear-gradient(90deg,#16a34a,#10b981)' : isShopee ? '#ee4d2d' : '#fe2c55'
          };" onclick="App.completeEcomOrder('${prod.id}', ${estCb})">
            ${S.ecomLinked ? `Mua ngay · Hoàn ${vnd(estCb)}` : 'Mua ngay'}
          </button>
        </div>
      </div>
    `;
  }

  /* ================= EXACT "DÁN LINK SẢN PHẨM" SHEET (IMG_6167) ================= */
  function openDanLinkSheet(item) {
    const baseCb = item.cb || Math.round((item.price * item.rate) / 100);
    const estCb = S.firstOrderBoostAvailable ? baseCb * 2 : baseCb;
    const pctBill = Math.min(100, Math.round((estCb / billBench[S.billType]) * 100));

    S.lastParsedLink = { ...item, estCb, pctBill };
    track('link_converted', {
      platform: item.platformCode,
      cashback_bucket: cbBucket(estCb),
      framing: S.framing,
      first_order_boost: S.firstOrderBoostAvailable,
    });

    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="width:24px;"></div>
        <h3 style="font-size:15.5px;font-weight:800;">Dán link sản phẩm</h3>
        <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
      </div>

      <div style="display:flex;justify-content:center;margin-bottom:12px;">
        <div style="width:136px;height:136px;border-radius:18px;background:${item.bg || '#f8fafc'};display:flex;align-items:center;justify-content:center;font-size:56px;position:relative;border:1px solid #f1f5f9;">
          <span>${item.emoji || '🛍️'}</span>
          <div style="position:absolute;bottom:-8px;right:-8px;width:40px;height:40px;border-radius:12px;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,0.12);display:flex;flex-direction:column;align-items:center;justify-content:center;">
            <span style="background:${item.platformBg || '#EE4D2D'};color:#fff;width:24px;height:24px;border-radius:7px;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;">${item.sym || 'S'}</span>
          </div>
        </div>
      </div>

      <div style="font-size:14.5px;font-weight:800;color:#111827;line-height:1.35;margin-bottom:6px;">${item.title}</div>

      <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
        <span style="font-size:16px;font-weight:800;color:#d82d8b;">${vnd(item.price)}</span>
        <span style="font-size:12.5px;color:#475569;">Dự kiến hoàn <b style="color:#16a34a;">${vnd(estCb)}</b> (${item.rate.toFixed(2)}%)</span>
      </div>

      ${
        S.firstOrderBoostAvailable
          ? `<div style="font-size:11px;color:#d82d8b;font-weight:700;margin-bottom:4px;">🎁 Đã tự động áp dụng Nhân Đôi Hoàn Tiền đơn đầu!</div>`
          : ''
      }
      ${
        S.framing === 'B'
          ? `<div style="display:inline-block;background:#dcfce7;color:#15803d;font-size:11px;font-weight:800;padding:3px 8px;border-radius:8px;margin-bottom:6px;">💡 ≈ ${pctBill}% hóa đơn ${S.billType} tháng này</div>`
          : ''
      }

      ${
        item.live
          ? `<div style="background:#fef3c7;border:1px solid #fcd34d;padding:8px 10px;border-radius:10px;font-size:11.5px;color:#92400e;margin-bottom:8px;">
              📌 Nhớ nha: mua qua livestream/video không được hoàn tiền. Hãy mua trực tiếp ở trang sản phẩm.
            </div>`
          : ''
      }

      <div class="tips-accordion">
        <button class="tips-acc-btn" onclick="const b=document.getElementById('tipsAccBody'); b.style.display=b.style.display==='none'?'block':'none';">
          <span>ⓘ Mẹo ghi nhận tiền hoàn</span>
          <span>⌄</span>
        </button>
        <div id="tipsAccBody" class="tips-acc-body" style="display:none;">
          • Bấm <b>Mua ngay</b> và hoàn tất đặt hàng trong cùng phiên.<br/>
          • Hỗ trợ mọi phương thức thanh toán (COD, Bank, Ví sàn).<br/>
          • Không bấm sang link livestream hoặc mã của KOC khác trước khi chốt đơn.
        </div>
      </div>

      <div class="blue-tip-box">
        💡 <b>Tips:</b> Bạn cũng có thể dán link sản phẩm vào thanh tìm kiếm ở trang chủ MoMo
      </div>

      <button class="btn-primary" style="padding:13px;font-size:14.5px;" onclick="App.confirmMuaNgay()">Mua ngay</button>
    `);
  }

  function render() {
    const rootEl = document.getElementById('screenRoot');
    const sb = document.getElementById('iosStatusBar');
    sb.className = 'ios-statusbar' + (S.root === 'ecom-sim' ? ' light' : '');

    if (S.root === 'splash') {
      rootEl.innerHTML = `${renderMomoHome()}<div class="splash-overlay" id="splashOverlay">${renderSplash()}</div>`;
    } else if (S.root === 'momo-home') {
      rootEl.innerHTML = renderMomoHome();
    } else if (S.root === 'htms') {
      rootEl.innerHTML = renderHTMS();
    } else if (S.root === 'order-detail') {
      rootEl.innerHTML = renderOrderDetail();
    } else if (S.root === 'ecom-sim') {
      rootEl.innerHTML = renderEcomSim();
    }
  }

  /* ================= PUBLIC APP API ================= */
  window.App = {
    openSplash() {
      closeSheet();
      hideOsToast();
      S.root = 'splash';
      track('splash_banner_viewed', { campaign: 'season_12_12' });
      render();
    },

    dismissSplash() {
      track('splash_dismissed', { to: 'momo_home' });
      const overlay = document.getElementById('splashOverlay');
      if (overlay) {
        overlay.classList.add('closing');
        setTimeout(() => {
          S.root = 'momo-home';
          render();
        }, 230);
      } else {
        S.root = 'momo-home';
        render();
      }
    },

    enterFromSplash() {
      track('splash_cta_clicked', { funnel_stage: 'unaware_to_aware' });
      this.goHTMS('home');
    },

    goRoot(screen) {
      closeSheet();
      hideOsToast();
      S.root = screen;
      render();
    },

    openFromWalletStrip() {
      track('wallet_cashback_strip_clicked', { badge: 'NEW' });
      this.goHTMS('home');
    },

    openFromHomePromo() {
      track('home_promo_banner_clicked', { offer: 'first_order_x2_boost' });
      this.goHTMS('home');
    },

    openFromBottomBar() {
      track('bottom_bar_htms_clicked', { badge: 'NEW' });
      this.goHTMS('home');
    },

    goHTMS(tab) {
      closeSheet();
      hideOsToast();
      S.root = 'htms';
      S.htmsTab = tab;
      if (tab === 'home') track('htms_home_viewed', { user_segment: 'active' });
      render();
    },

    toggleBalance() {
      S.hideBalance = !S.hideBalance;
      saveState();
      render();
    },

    setFraming(mode) {
      S.framing = mode;
      saveState();
      render();
    },

    nextTip() {
      S.tipIdx = (S.tipIdx + 1) % 2;
      render();
    },

    hideFloatingBadge() {
      S.showFloatingBadge = false;
      render();
    },

    hideHistInfo() {
      S.showHistInfo = false;
      render();
    },

    setTTCat(cat) {
      S.ttCat = cat;
      render();
    },

    setHistFilter(f) {
      S.histFilter = f;
      render();
    },

    setHistQuery(q) {
      S.histQuery = q;
      render();
      const inp = document.getElementById('histSearchInput');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(q.length, q.length);
      }
    },

    openOrderDetail(id) {
      S.selectedOrderId = id;
      S.root = 'order-detail';
      render();
    },

    handleHomeSearch() {
      const inp = document.getElementById('homeSearchInput');
      const val = inp ? inp.value.trim() : '';
      if (!val) return;
      if (/https?:\/\/|shopee\.vn|shp\.ee|tiktok\.com|lazada\.vn|tiki\.vn/i.test(val)) {
        this.checkLink(val);
      } else {
        this.goHTMS('home');
      }
    },

    async handlePasteInput(fromClipboardBtn) {
      const input = document.getElementById('htmsLinkInput');
      let val = input ? input.value.trim() : '';
      if (fromClipboardBtn && navigator.clipboard && navigator.clipboard.readText) {
        try {
          const clip = (await navigator.clipboard.readText()).trim();
          if (clip) {
            val = clip;
            if (input) input.value = clip;
          }
        } catch (_) {}
      }
      if (!val) {
        val = 'https://shopee.vn/quan-short-realm-of-i.123.456';
        if (input) input.value = val;
      }
      this.checkLink(val);
    },

    checkLink(rawText) {
      const parsed = parseProductUrl(rawText);
      if (!parsed) return;
      track('link_pasted', { platform: parsed.platformCode });

      if (parsed.unsupported) {
        openSheet(`
          <h3 style="font-size:15px;color:#b91c1c;margin-bottom:6px;">Link chưa được hỗ trợ</h3>
          <p style="font-size:12.5px;color:#475569;line-height:1.45;margin-bottom:12px;">
            Hiện hỗ trợ link sản phẩm từ <b>Shopee, TikTok Shop, Lazada và Tiki</b>. Hãy sao chép link sản phẩm và dán lại nhé!
          </p>
          <button class="btn-primary" onclick="App.closeSheet()">Đã hiểu</button>
        `);
        return;
      }

      const m2 = S.missions.find((m) => m.id === 'm2');
      if (m2) m2.progress = 1;

      const matched =
        parsed.platformCode === 'shopee'
          ? TIKTOK_PRODUCTS[4]
          : parsed.platformCode === 'tiktok_shop'
          ? TIKTOK_PRODUCTS[0]
          : {
              title: `Sản phẩm ${parsed.platform} (Đã nhận diện từ liên kết)`,
              price: 350000,
              rate: 6.5,
              emoji: '🛍️',
              bg: '#f8fafc',
            };

      openDanLinkSheet({
        ...matched,
        platform: parsed.platform,
        platformCode: parsed.platformCode,
        platformBg: parsed.bg,
        sym: parsed.sym,
        url: parsed.url,
        live: parsed.live,
      });
    },

    openProductSheet(prodId) {
      const p = TIKTOK_PRODUCTS.find((x) => x.id === prodId);
      if (!p) return;
      openDanLinkSheet({
        ...p,
        platformBg: p.platformCode === 'shopee' ? '#EE4D2D' : '#111111',
        sym: p.platformCode === 'shopee' ? 'S' : '♪',
        live: false,
      });
    },

    openBrandQuickLink(name, code, rateStr) {
      const rate = parseFloat(rateStr) || 5.0;
      openDanLinkSheet({
        title: `Mua sắm tại ${name} qua Hoàn Tiền Mua Sắm`,
        price: 450000,
        rate,
        emoji: '🛍️',
        bg: '#f8fafc',
        platform: name,
        platformCode: code,
        platformBg: '#d82d8b',
        sym: name[0],
        url: '',
        live: false,
      });
    },

    confirmMuaNgay() {
      const L = S.lastParsedLink;
      if (!L) return;
      closeSheet();
      track('checkout_redirected', { platform: L.platformCode, has_bill_goal: true });

      const newId = '#' + Math.random().toString(36).slice(2, 13).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã đơn: ${newId}`,
        sub: L.platform,
        platform: L.platform,
        platformCode: L.platformCode,
        cb: L.estCb,
        status: 'pending',
        step: 2,
        fast48h: L.platformCode === 'shopee' || L.platformCode === 'tiktok_shop',
        buyTime: nowFormatted(),
        payoutTime: 'Dự kiến trong 48 giờ',
        bonusId: `${newId}_HTMS`,
        isGift: false,
      });
      S.firstOrderBoostAvailable = false;
      const m4 = S.missions.find((m) => m.id === 'm4');
      if (m4) m4.progress += 1;
      saveState();

      // Exact real MoMo notification from IMG_6169!
      showMoMoNotification(
        'MoMo đang ghi nhận liên kết',
        'Hoàn tất mua hàng để nhận được hoàn tiền. Đơn sẽ được hiển thị trong Lịch sử hoàn trong 48 giờ.',
        7000
      );

      if (L.url && /^https?:\/\//i.test(L.url) && !/realm-of-i\.123|ZS-nexsmart|ZS-kans|ZS-pantene|ZS-scafe|vibest-i/.test(L.url)) {
        window.open(L.url, '_blank', 'noopener');
      } else {
        S.root = 'ecom-sim';
        S.ecomPlatform = L.platformCode === 'tiktok_shop' ? 'tiktok' : 'shopee';
        S.ecomLinked = true;
      }
      render();
    },

    /* ================= SHARE TỪ SHOPEE / TIKTOK ================= */
    openPlatformSim(plat) {
      closeSheet();
      hideOsToast();
      S.root = 'ecom-sim';
      S.ecomPlatform = plat;
      S.ecomLinked = false;
      render();
    },

    openNativeShareSheet() {
      track('share_sheet_opened', { platform: S.ecomPlatform });
      openSheet(`
        <div style="font-size:13.5px;font-weight:800;margin-bottom:2px;">Chia sẻ liên kết</div>
        <div style="font-size:11.5px;color:#64748b;">Chọn <b>Hoàn Tiền MoMo</b> để ghi nhận hoàn tiền ngay tại ${
          S.ecomPlatform === 'shopee' ? 'Shopee' : 'TikTok Shop'
        }</div>

        <div class="share-app-grid">
          <button class="share-app-item" onclick="App.shareToHTMS()">
            <div class="share-app-ico share-app-htms">
              <span class="w-new-pill" style="top:-6px;right:-6px;">HOT</span>
              🛍️
            </div>
            <span style="color:#15803d;font-weight:800;">Hoàn Tiền MoMo</span>
          </button>

          <button class="share-app-item" onclick="App.closeSheet()">
            <div class="share-app-ico" style="background:#0068ff;color:#fff;font-weight:800;font-size:15px;">Zalo</div>
            <span>Zalo</span>
          </button>

          <button class="share-app-item" onclick="App.closeSheet()">
            <div class="share-app-ico" style="background:#0084ff;color:#fff;">💬</div>
            <span>Messenger</span>
          </button>

          <button class="share-app-item" onclick="App.closeSheet()">
            <div class="share-app-ico" style="background:#f1f5f9;color:#334155;">🔗</div>
            <span>Sao chép</span>
          </button>
        </div>
      `);
    },

    shareToHTMS() {
      closeSheet();
      S.ecomLinked = true;
      const m2 = S.missions.find((m) => m.id === 'm2');
      if (m2) m2.progress = 1;
      saveState();

      track('share_to_htms_clicked', {
        platform: S.ecomPlatform === 'shopee' ? 'shopee' : 'tiktok_shop',
        framing: S.framing,
      });

      render();

      // Exact real MoMo notification from IMG_6169!
      showMoMoNotification(
        'MoMo đang ghi nhận liên kết',
        'Hoàn tất mua hàng để nhận được hoàn tiền. Đơn sẽ được hiển thị trong Lịch sử hoàn trong 48 giờ.',
        7500
      );
    },

    completeEcomOrder(prodId, estCb) {
      if (!S.ecomLinked) {
        openSheet(`
          <h3 style="font-size:15px;margin-bottom:6px;">Bật Hoàn Tiền MoMo trước khi mua?</h3>
          <p style="font-size:12.5px;color:#475569;line-height:1.45;margin-bottom:12px;">
            Chia sẻ liên kết vào <b>Hoàn Tiền MoMo</b> ngay tại đây để nhận hoàn <b>${vnd(estCb)}</b> về Ví MoMo với mọi phương thức thanh toán.
          </p>
          <button class="btn-primary" onclick="App.openNativeShareSheet()">📤 Chia sẻ vào Hoàn Tiền MoMo</button>
        `);
        return;
      }

      const platName = S.ecomPlatform === 'shopee' ? 'Shopee' : 'TikTok Shop';
      const newId = '#' + Math.random().toString(36).slice(2, 13).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã đơn: ${newId}`,
        sub: platName,
        platform: platName,
        platformCode: S.ecomPlatform === 'shopee' ? 'shopee' : 'tiktok_shop',
        cb: estCb,
        status: 'pending',
        step: 2,
        fast48h: true,
        buyTime: nowFormatted(),
        payoutTime: 'Dự kiến trong 48 giờ',
        bonusId: `${newId}_HTMS`,
        isGift: false,
      });
      S.firstOrderBoostAvailable = false;
      const m4 = S.missions.find((m) => m.id === 'm4');
      if (m4) m4.progress += 1;
      saveState();

      track('checkout_redirected', { platform: S.ecomPlatform, via: 'native_share_sheet', has_bill_goal: true });
      S.root = 'htms';
      S.htmsTab = 'history';
      render();
      showMoMoNotification(
        'Đã ghi nhận đơn hàng mới',
        `Đơn ${newId} (${platName}) dự kiến hoàn +${vnd(estCb)} về Ví MoMo trong 48 giờ.`
      );
    },

    confirmOrderPayout(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o || o.status === 'done') return;
      o.status = 'done';
      o.step = 3;
      o.payoutTime = nowFormatted();
      saveState();
      track('order_tracked', { platform: o.platformCode, status: 'done' });
      render();
      showMoMoNotification('Tiền hoàn đã về Ví MoMo!', `Bạn vừa nhận +${vnd(o.cb)} từ đơn ${o.id} về Ví MoMo.`);
    },

    disputeOrder(id) {
      const o = S.orders.find((x) => x.id === id);
      track('order_dispute_submitted', { platform: o ? o.platformCode : 'unknown', reason: 'missing_order' });
      showMoMoNotification('Đã tiếp nhận tra soát', `MoMo đang kiểm tra mã đơn ${id} và sẽ phản hồi trong 24 giờ.`);
    },

    claimMission(id) {
      const m = S.missions.find((x) => x.id === id);
      if (!m || m.claimed || m.progress < m.target) return;
      m.claimed = true;
      S.coins += m.reward;
      saveState();
      track('mission_claimed', { mission_id: id, reward_coins: m.reward });
      render();
      showMoMoNotification('Nhận thưởng thành công', `Bạn vừa nhận +${m.reward} Xu từ nhiệm vụ "${m.title}".`);
    },

    redeemVoucher(id) {
      const v = S.vouchers.find((x) => x.id === id);
      if (!v) return;
      if (S.coins < v.cost) {
        showMoMoNotification('Chưa đủ Xu', `Bạn cần thêm ${v.cost - S.coins} Xu để đổi "${v.title}".`);
        return;
      }
      S.coins -= v.cost;
      S.vouchersOwned.unshift(v);
      saveState();
      track('voucher_redeemed', { voucher_id: id, cost_coins: v.cost });
      render();
      showMoMoNotification('Đổi Voucher thành công', `${v.title} đã được lưu vào Túi Voucher MoMo.`);
    },

    setBillType(b) {
      S.billType = b;
      saveState();
      track('bill_goal_set', { bill_type: b, target_bucket: cbBucket(S.billGoal) });
      render();
    },

    setBillGoal(g) {
      S.billGoal = g;
      saveState();
      track('bill_goal_set', { bill_type: S.billType, target_bucket: cbBucket(g) });
      render();
    },

    applyBillFund() {
      const totals = calcTotals();
      const amt = Math.min(totals.done, S.billGoal);
      if (amt <= 0) return;
      S.appliedToBill += amt;
      saveState();
      track('bill_offset_applied', { bill_type: S.billType, offset_bucket: cbBucket(amt) });
      render();
      showMoMoNotification('Đã áp dụng Quỹ Giảm Hóa Đơn', `Trừ trực tiếp ${vnd(amt)} vào hóa đơn ${S.billType} tháng này.`);
    },

    clickSponsoredBrand(cat) {
      track('sponsored_deal_clicked', { brand_category: cat });
      openSheet(`
        <span style="font-size:10px;font-weight:800;background:#ccfbf1;color:#0f766e;padding:3px 8px;border-radius:99px;">THƯƠNG HIỆU ĐỐI TÁC ĐẶC QUYỀN</span>
        <h3 style="font-size:15.5px;margin:8px 0 6px;">Hoàn nhanh 48h trực tiếp về Ví MoMo</h3>
        <p style="font-size:12.5px;color:#475569;line-height:1.5;margin-bottom:12px;">
          Mua sắm tại thương hiệu đối tác để nhận ưu đãi hoàn tiền trực tiếp về Ví MoMo trong 48 giờ.
        </p>
        <button class="btn-primary" onclick="App.closeSheet()">Khám phá ngay</button>
      `);
    },

    copyText(txt) {
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
      showMoMoNotification('Đã sao chép', `Đã sao chép ${txt} vào bộ nhớ tạm.`);
    },

    closeSheet,
  };

  /* ================= HANDLE INCOMING REAL SHARE TARGET (?share_url= / ?share_text=) ================= */
  const params = new URLSearchParams(window.location.search);
  const sharedRaw = params.get('share_url') || params.get('share_text') || '';
  if (sharedRaw) {
    S.root = 'htms';
    S.htmsTab = 'home';
    render();
    setTimeout(() => window.App.checkLink(sharedRaw), 150);
  } else {
    track('splash_banner_viewed', { campaign: 'season_12_12' });
    render();
  }
})();
