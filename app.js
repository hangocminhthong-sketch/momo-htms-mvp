/* ==========================================================================
   MoMo HTMS Growth MVP — Interactive Prototype
   Funnel: Unaware (Splash) -> Aware (Home Wallet Strip + Promo) ->
           First Trial (First-Order Boost + Paste/Share Link) ->
           Active Habit (Bill-Offset Fund + Missions/Coins + Vouchers)
   ========================================================================== */

(function () {
  'use strict';

  const vnd = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';
  const cbBucket = (n) => (n < 5000 ? '<5k' : n < 20000 ? '5k-20k' : '20k+');
  const billBench = { '4G': 70000, 'Điện': 450000, 'Nước': 180000, 'Internet': 220000 };

  const INITIAL_STATE = () => ({
    root: 'splash', // 'splash' | 'momo-home' | 'htms' | 'ecom-sim'
    htmsTab: 'home', // 'home' | 'missions' | 'history' | 'fund'
    ecomPlatform: 'shopee', // 'shopee' | 'tiktok'
    ecomLinked: false,
    hideBalance: true,
    framing: 'B', // 'A' (VND only) | 'B' (VND + % monthly bill)
    firstOrderBoostAvailable: true,
    pendingCashback: 12000,
    confirmedCashback: 19439,
    appliedToBill: 0,
    billType: '4G',
    billGoal: 70000,
    autoTuiThanTai: true,
    coins: 250,
    streakDays: 2,
    vouchersOwned: [],
    lastParsedLink: null,
    orders: [
      {
        id: 'MM-88241',
        platform: 'Shopee',
        category: 'Mỹ phẩm & Chăm sóc da',
        cb: 19439,
        step: 4,
        rejected: false,
        method: 'Thanh toán COD',
        time: 'Hôm qua · 14:20',
      },
      {
        id: 'MM-89105',
        platform: 'TikTok Shop',
        category: 'Gia dụng tiện ích',
        cb: 12000,
        step: 2,
        rejected: false,
        method: 'Chuyển khoản Ngân hàng',
        time: 'Hôm nay · 08:15',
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

  let S = INITIAL_STATE();
  window.__htmsEvents = S.logs;

  /* ================= ANALYTICS (ZERO PII / ZERO RAW URL) ================= */
  function track(name, params = {}) {
    const clean = { ts: new Date().toLocaleTimeString('vi-VN', { hour12: false }), name, ...params };
    S.logs.push(clean);
    window.__htmsEvents = S.logs;
    renderPresenterPanel();
  }

  /* ================= SVG ASSETS (MOMO-AUTHENTIC ICONS) ================= */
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
  };

  /* ================= DYNAMIC OS NOTIFICATION TOAST ================= */
  let toastTimer = null;
  function showOsToast(html, durationMs = 6500) {
    const el = document.getElementById('osToast');
    el.innerHTML = html;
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

  /* ================= URL PARSER (F1) ================= */
  function parseProductUrl(raw) {
    const u = (raw || '').trim().toLowerCase();
    if (!u) return null;
    if (/shopee\.vn|shp\.ee/.test(u)) {
      return { platform: 'Shopee', platformCode: 'shopee', live: /live/.test(u) };
    }
    if (/tiktok\.com|vt\.tiktok/.test(u)) {
      return { platform: 'TikTok Shop', platformCode: 'tiktok_shop', live: /live|video/.test(u) };
    }
    return { unsupported: true, platformCode: 'unsupported' };
  }

  /* ================= RENDER: SCREEN 0 — SPLASH BANNER (UNAWARE -> AWARE) ================= */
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

  /* ================= RENDER: SCREEN 1 — MOMO HOME (AWARE -> TRIAL) ================= */
  function renderMomoHome() {
    const totalCb = S.confirmedCashback + S.pendingCashback;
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
              <div class="momo-search-pill">
                <span>🔍</span>
                <span>Tìm dịch vụ bạn vừa dùng</span>
              </div>
              <div class="momo-hdr-icon">🔔<span class="hdr-badge">53</span></div>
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
                  <div class="w-val">${vnd(totalCb)} ›</div>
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

          <!-- IN-APP SMALL PROMO BANNER FOR NEW USERS (FIRST-ORDER HIGH RETURN RATE) -->
          <div class="home-mini-promo" onclick="App.openFromHomePromo()">
            <div class="hmp-icon">🎁</div>
            <div class="hmp-text">
              <span class="hmp-tag">ƯU ĐÃI ĐƠN ĐẦU · RETURN RATE X2</span>
              <h4>Thử Hoàn Tiền lần đầu: Nhân đôi hoàn tiền!</h4>
              <p>Dán link Shopee/TikTok — hoàn đến 30% + 500 Xu</p>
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
                <span>Share từ Shopee</span>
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

  /* ================= RENDER: SCREEN 2 — HTMS HUB & SUB-TABS ================= */
  function renderHTMS() {
    let body = '';
    if (S.htmsTab === 'home') body = renderHTMSHomeTab();
    if (S.htmsTab === 'missions') body = renderHTMSMissionsTab();
    if (S.htmsTab === 'history') body = renderHTMSHistoryTab();
    if (S.htmsTab === 'fund') body = renderHTMSFundTab();

    return `
      <div class="htms-wrap">
        <div class="htms-scroll">${body}</div>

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
    const totalExpected = S.confirmedCashback + S.pendingCashback;
    const pctGoal = Math.min(100, Math.round((S.confirmedCashback / S.billGoal) * 100));

    return `
      <div class="htms-mint-top">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goRoot('momo-home')">
            <span class="htms-back-circle">←</span>
            <span>Hoàn tiền mua sắm</span>
          </button>
          <div class="htms-top-tools">
            <button class="htms-tool-pill" onclick="App.goHTMS('missions')">🪙 ${S.coins} Xu</button>
          </div>
        </div>

        <div class="htms-hero-row">
          <div class="htms-hero-copy">
            <h2>Nhận hoàn tiền <span class="htms-rate-chip">đến 16.66%</span> khi dán link TikTok Shop</h2>
          </div>
          <div style="font-size:38px;flex:none;">🛒✨</div>
        </div>

        <!-- LINK PASTE CARD (MATCHES IMG 3) -->
        <div class="htms-paste-card">
          <div class="paste-input-row">
            <span>🔗</span>
            <input id="htmsLinkInput" type="text" placeholder="Dán link sản phẩm Shopee / TikTok..." />
            <button class="btn-paste-pink" onclick="App.handlePasteInput()">📋 Dán</button>
          </div>

          <div class="supported-row">
            <span>Hỗ trợ dán link từ:</span>
            <div class="plat-icons">
              <span class="p-badge" style="background:#111;">♪</span>
              <span class="p-badge" style="background:#0F146D;">L</span>
              <span class="p-badge" style="background:#EE4D2D;">S</span>
              <span class="p-badge" style="background:#1A94FF;">T</span>
            </div>
          </div>

          <div class="quick-sample-chips">
            <button class="sample-chip" onclick="App.checkLink('https://shopee.vn/kem-chong-nang-i.123.456')">Thử link Shopee</button>
            <button class="sample-chip" onclick="App.checkLink('https://vt.tiktok.com/ZS-gia-dung')">Thử link TikTok</button>
            <button class="sample-chip" onclick="App.checkLink('https://vt.tiktok.com/live/abc')">Thử livestream</button>
            <button class="sample-chip" onclick="App.openPlatformSim('shopee')" style="background:#dcfce7;color:#15803d;border-color:#86efac;">⚡ Share ngay trên Sàn</button>
          </div>

          <div class="htms-48h-note">
            🤑 <b>Hoàn nhanh 48h</b> khi mua sắm TikTok Shop &amp; Shopee với <b>mọi phương thức thanh toán</b> (COD, Bank, Ví).
          </div>
        </div>
      </div>

      <!-- PINK WAVY SUMMARY CARD (MATCHES IMG 3) -->
      <div class="cb-summary-card">
        <div class="cb-sum-top" onclick="App.goHTMS('history')" style="cursor:pointer;">
          <div class="cb-sum-head">
            <strong>🔍 Tổng tiền hoàn dự kiến</strong>
            <span class="cb-sum-total">${vnd(totalExpected)} ›</span>
          </div>
          <div class="cb-split">
            <div class="cb-split-col">
              <small>Tiền chờ xác nhận</small>
              <b>${vnd(S.pendingCashback)}</b>
            </div>
            <div class="cb-split-col">
              <small>Tiền đã hoàn</small>
              <b>${vnd(S.confirmedCashback)}</b>
            </div>
          </div>
        </div>
        <div class="cb-tui-bar" onclick="App.goHTMS('fund')">
          <span>🧧 Thêm tiền lời khi hoàn tiền về Túi</span>
          <span class="try-link">Thử ngay ›</span>
        </div>
      </div>

      <!-- BILL-OFFSET PROGRESS CARD (CORE HABIT DRIVER) -->
      <div class="htms-card" style="background:linear-gradient(135deg,#fff0f7,#fff);border-color:#fbcfe8;">
        <div class="htms-card-head">
          <h3>💡 Quỹ Giảm Hóa Đơn ${S.billType}</h3>
          <span style="font-size:11px;font-weight:800;color:#d82d8b;">${pctGoal}% mục tiêu</span>
        </div>
        <p style="font-size:12px;color:#475569;">
          Đã tích <b>${vnd(S.confirmedCashback)}</b> / ${vnd(S.billGoal)} — còn thiếu <b>${vnd(Math.max(0, S.billGoal - S.confirmedCashback))}</b> để giảm hóa đơn ${S.billType} tháng này.
        </p>
        <div class="prog-track"><div class="prog-fill" style="width:${pctGoal}%;"></div></div>
        <div style="display:flex;gap:8px;margin-top:8px;">
          <button class="btn-secondary" style="padding:7px;font-size:11.5px;" onclick="App.goHTMS('fund')">Chỉnh mục tiêu</button>
          <button class="btn-primary" style="padding:7px;font-size:11.5px;" onclick="App.goHTMS('missions')">🎯 Làm nhiệm vụ +Xu</button>
        </div>
      </div>

      <!-- 48H BRAND CAROUSEL + SPONSORED BRANDS -->
      <div style="padding:6px 14px 4px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:14.5px;font-weight:800;">⏱️ Hoàn nhanh chỉ trong 48H</div>
          <div style="font-size:11px;color:#64748b;">Các thương hiệu đặc quyền &amp; tài trợ trực tiếp</div>
        </div>
      </div>

      <div class="brand-carousel">
        <div class="brand-tile" onclick="App.openPlatformSim('shopee')">
          <span class="brand-48h">Hoàn 48H</span>
          <div class="brand-logo-box" style="background:#EE4D2D;">S</div>
          <b>Shopee</b>
          <small>Hoàn đến 30.00%</small>
        </div>
        <div class="brand-tile" onclick="App.openPlatformSim('tiktok')">
          <span class="brand-48h">Hoàn 48H</span>
          <div class="brand-logo-box" style="background:#111;">♪</div>
          <b>TikTok Shop</b>
          <small>Hoàn đến 16.66%</small>
        </div>
        <div class="brand-tile" onclick="App.clickSponsoredBrand('beauty_d2c')">
          <span class="brand-48h" style="background:#0d9488;">Tài trợ</span>
          <div class="brand-logo-box" style="background:#1e293b;">BB</div>
          <b>Beauty Box</b>
          <small>Hoàn thẳng 12%</small>
        </div>
        <div class="brand-tile" onclick="App.clickSponsoredBrand('fnb_o2o')">
          <span class="brand-48h" style="background:#0d9488;">Tài trợ</span>
          <div class="brand-logo-box" style="background:#b91c1c;">HL</div>
          <b>Highlands O2O</b>
          <small>Voucher 25K</small>
        </div>
      </div>
    `;
  }

  /* ================= RENDER: MISSIONS & VOUCHER STORE (LAPSED -> ACTIVE) ================= */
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
          <span style="font-size:11px;color:#16a34a;font-weight:700;">Lapsed → Thường xuyên</span>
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

  /* ================= RENDER: ORDER TRUST TIMELINE (F2) ================= */
  function renderHTMSHistoryTab() {
    const stepLabels = [
      'Đã ghi nhận lượt bấm từ MoMo',
      'Sàn đã ghi nhận đơn hàng (chờ duyệt)',
      'Đang chờ hết hạn đổi trả',
      'Tiền thật đã về Ví MoMo',
    ];

    return `
      <div class="htms-mint-top" style="padding-bottom:8px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Lịch sử &amp; Theo dõi đơn</span>
          </button>
        </div>
      </div>

      <div class="htms-card" style="background:#f0fdf4;border-color:#bbf7d0;">
        <div style="font-size:12px;color:#166534;line-height:1.45;">
          🛡️ <b>Minh bạch ghi nhận 4 bước:</b> Mọi đơn share/dán link từ MoMo đều tạo mã theo dõi ngay lập tức, loại bỏ nỗi lo mất đơn.
        </div>
      </div>

      ${S.orders
        .map(
          (o, idx) => `
        <div class="htms-card">
          <div class="htms-card-head">
            <div>
              <h3>${o.platform} · ${vnd(o.cb)}</h3>
              <div style="font-size:11px;color:#64748b;">${o.category} · ${o.method} · ${o.time}</div>
            </div>
            <span style="font-size:10px;font-weight:800;padding:3px 8px;border-radius:99px;background:${
              o.rejected ? '#fee2e2;color:#b91c1c' : o.step >= 4 ? '#dcfce7;color:#15803d' : '#fef3c7;color:#b45309'
            };">
              ${o.rejected ? 'Bị từ chối' : o.step >= 4 ? 'Đã hoàn về Ví' : 'Đang theo dõi'}
            </span>
          </div>

          <div style="margin:6px 0;">
            ${stepLabels
              .map((lbl, k) => {
                const cls = o.rejected
                  ? k === o.step - 1
                    ? 'rej'
                    : k < o.step - 1
                    ? 'done'
                    : ''
                  : k < o.step
                  ? 'done'
                  : k === o.step
                  ? 'cur'
                  : '';
                const sym = cls === 'done' ? '✓' : cls === 'rej' ? '!' : k + 1;
                return `<div class="tl-step ${cls}"><span class="tl-dot">${sym}</span><span>${lbl}</span></div>`;
              })
              .join('')}
          </div>

          ${
            o.rejected
              ? `<div style="background:#fef2f2;padding:8px 10px;border-radius:10px;font-size:11.5px;color:#991b1b;margin-top:6px;">
                  Lý do từ chối: Đơn hàng bị hủy hoặc người mua chuyển sang link livestream khác trước khi thanh toán.
                </div>
                <button class="btn-secondary" style="margin-top:8px;" onclick="App.disputeOrder(${idx})">📩 Báo cáo thiếu đơn (1 chạm)</button>`
              : o.step < 4
              ? `<div style="display:flex;gap:6px;margin-top:8px;">
                  <button class="pill-btn active" style="flex:1;" onclick="App.advanceOrder(${idx})">▶ Tua bước kế (Demo)</button>
                  <button class="pill-btn" onclick="App.rejectOrder(${idx})">Mô phỏng từ chối</button>
                </div>`
              : ''
          }
        </div>
      `
        )
        .join('')}
    `;
  }

  /* ================= RENDER: BILL-OFFSET FUND (F3) ================= */
  function renderHTMSFundTab() {
    const pct = Math.min(100, Math.round((S.confirmedCashback / S.billGoal) * 100));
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
          <span>Đã về ví: <b>${vnd(S.confirmedCashback)}</b></span>
          <span>Đang chờ: <b>${vnd(S.pendingCashback)}</b></span>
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
          ⚡ Dùng ${vnd(Math.min(S.confirmedCashback, S.billGoal))} trừ vào hóa đơn ${S.billType}
        </button>
        <p style="font-size:11px;color:#64748b;margin-top:8px;line-height:1.4;">
          🔓 <b>Không khóa tiền:</b> Tiền hoàn nằm trực tiếp trong Ví MoMo (hoặc sinh lời tại Túi Thần Tài), bạn vẫn có thể rút/tiêu bất kỳ lúc nào. Đã giảm tổng cộng: <b>${vnd(S.appliedToBill)}</b>.
        </p>
      </div>
    `;
  }

  /* ================= RENDER: SCREEN 3 — SHOPEE / TIKTOK SHARE-SHEET SIMULATOR ================= */
  function renderEcomSim() {
    const isShopee = S.ecomPlatform === 'shopee';
    const prod = isShopee
      ? {
          name: 'Kem Chống Nắng Anessa Perfect UV Skincare Milk 60ml (Chính Hãng)',
          price: 485000,
          baseCb: 14500,
          boostCb: 29000,
          emoji: '🧴✨',
          shop: 'Anessa Official Store · Mall',
        }
      : {
          name: 'Tai Nghe Bluetooth Chống Ồn ANC Pin 36 Giờ · Bản 2026',
          price: 390000,
          baseCb: 16000,
          boostCb: 32000,
          emoji: '🎧⚡',
          shop: 'TechZone VN · TikTok Mall',
        };
    const estCb = S.firstOrderBoostAvailable ? prod.boostCb : prod.baseCb;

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
          <div class="ecom-product-img">
            <div style="font-size:74px;">${prod.emoji}</div>
            <div style="font-size:11px;font-weight:700;color:#64748b;margin-top:6px;">Đang xem trực tiếp trên app ${isShopee ? 'Shopee' : 'TikTok Shop'}</div>

            <button class="ecom-share-fab" onclick="App.openNativeShareSheet()">
              📤 Chia sẻ (Share)
            </button>

            ${
              S.ecomLinked
                ? `<div class="ecom-linked-pill">✓ Đã gắn Hoàn Tiền MoMo (+${vnd(estCb)})</div>`
                : ''
            }
          </div>

          <div class="ecom-info-card">
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <span class="ecom-price ${isShopee ? '' : 'tiktok'}">${vnd(prod.price)}</span>
              <span style="font-size:11px;color:#64748b;">Đã bán 12,4k</span>
            </div>
            <div style="font-size:13.5px;font-weight:700;margin-top:6px;line-height:1.35;">${prod.name}</div>
            <div style="font-size:11.5px;color:#64748b;margin-top:4px;">🏪 ${prod.shop}</div>

            <div class="ecom-pay-pills">
              <span>💵 Hỗ trợ COD</span>
              <span>🏦 Chuyển khoản Bank</span>
              <span>💳 ${isShopee ? 'ShopeePay' : 'TikTok Pay'}</span>
            </div>
          </div>

          <div class="ecom-info-card" style="background:${S.ecomLinked ? '#f0fdf4' : '#fff7ed'};border:1px solid ${S.ecomLinked ? '#86efac' : '#fed7aa'};margin:0 12px;border-radius:14px;">
            ${
              S.ecomLinked
                ? `<div style="font-size:12px;color:#166534;line-height:1.45;">
                    <b>🎉 Đã kết nối Hoàn Tiền MoMo không cần mở 2 app!</b><br/>
                    Bạn có thể bấm <b>Mua Ngay</b> và trả bằng COD / Ngân hàng / Ví sàn như bình thường — MoMo vẫn hoàn <b>${vnd(estCb)}</b> về Ví!
                  </div>`
                : `<div style="font-size:12px;color:#9a3412;line-height:1.45;">
                    💡 <b>Thử tính năng Share 1 chạm:</b> Bấm nút <b>"📤 Chia sẻ (Share)"</b> ở góc trên ảnh sản phẩm → chọn <b>Logo Túi Xanh Hoàn Tiền MoMo</b> để kích hoạt hoàn tiền ngay tại sàn!
                  </div>`
            }
          </div>
        </div>

        <div class="ecom-footer">
          <button class="btn-secondary" style="width:auto;padding:10px 14px;" onclick="App.openNativeShareSheet()">📤 Share</button>
          <button class="btn-primary" style="background:${
            S.ecomLinked ? 'linear-gradient(90deg,#16a34a,#10b981)' : isShopee ? '#ee4d2d' : '#fe2c55'
          };" onclick="App.completeEcomOrder(${prod.price}, ${estCb}, '${prod.name}')">
            ${S.ecomLinked ? `Mua Ngay · Nhận Hoàn ${vnd(estCb)}` : 'Mua Ngay (Chưa có hoàn tiền)'}
          </button>
        </div>
      </div>
    `;
  }

  /* ================= INTERACTIVE ACTIONS ================= */
  function renderPresenterPanel() {
    document.getElementById('abBtnA').className = 'pp-pill' + (S.framing === 'A' ? ' active' : '');
    document.getElementById('abBtnB').className = 'pp-pill' + (S.framing === 'B' ? ' active' : '');
    document.getElementById('abDesc').innerHTML =
      S.framing === 'A'
        ? 'Đang bật <b>Biến thể A</b>: Khi kiểm tra link chỉ hiện số tiền hoàn thuần (VD: 16.000đ).'
        : 'Đang bật <b>Biến thể B (Giả thuyết A2)</b>: Hiện số tiền hoàn <b>kèm % hóa đơn ' + S.billType + ' tháng này</b> để tăng động lực quay lại.';

    document.getElementById('logCount').textContent = S.logs.length;
    const box = document.getElementById('liveLogBox');
    box.innerHTML =
      S.logs
        .slice(-18)
        .reverse()
        .map((l) => {
          const { ts, name, ...rest } = l;
          return `<div class="log-row">[${ts}] <span class="ev-name">${name}</span> ${JSON.stringify(rest)}</div>`;
        })
        .join('') || '<div style="color:#64748b;">Chưa có sự kiện nào...</div>';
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
    } else if (S.root === 'ecom-sim') {
      rootEl.innerHTML = renderEcomSim();
    }

    renderPresenterPanel();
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
        }, 240);
      } else {
        S.root = 'momo-home';
        render();
      }
    },

    enterFromSplash() {
      track('splash_cta_clicked', { funnel_stage: 'unaware_to_aware' });
      S.root = 'htms';
      S.htmsTab = 'home';
      track('htms_home_viewed', { user_segment: 'aware_from_splash' });
      render();
    },

    goRoot(screen) {
      closeSheet();
      hideOsToast();
      S.root = screen;
      render();
    },

    openFromWalletStrip() {
      track('wallet_cashback_strip_clicked', { badge: 'NEW', funnel_stage: 'aware_to_trial' });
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
      if (tab === 'home') track('htms_home_viewed', { user_segment: 'active_demo' });
      render();
    },

    toggleBalance() {
      S.hideBalance = !S.hideBalance;
      render();
    },

    setFraming(mode) {
      S.framing = mode;
      track('ab_framing_switched', { framing: mode });
      render();
    },

    handlePasteInput() {
      const input = document.getElementById('htmsLinkInput');
      const val = input && input.value.trim() ? input.value.trim() : 'https://shopee.vn/ao-khoac-chong-nang-i.888.999';
      if (input) input.value = val;
      this.checkLink(val);
    },

    checkLink(rawUrl) {
      const parsed = parseProductUrl(rawUrl);
      if (!parsed) return;
      track('link_pasted', { platform: parsed.platformCode });

      if (parsed.unsupported) {
        openSheet(`
          <h3 style="font-size:15px;color:#b91c1c;margin-bottom:6px;">⚠️ Link chưa được hỗ trợ</h3>
          <p style="font-size:12.5px;color:#475569;line-height:1.45;margin-bottom:12px;">
            HTMS hiện hỗ trợ link sản phẩm từ <b>Shopee</b> và <b>TikTok Shop</b>. Vui lòng sao chép lại link sản phẩm và thử lại nhé!
          </p>
          <button class="btn-primary" onclick="App.closeSheet()">Đã hiểu</button>
        `);
        return;
      }

      // Mark mission m2 progress
      const m2 = S.missions.find((m) => m.id === 'm2');
      if (m2) m2.progress = 1;

      const baseCb = parsed.platformCode === 'shopee' ? 14000 : 16000;
      const estCb = S.firstOrderBoostAvailable ? baseCb * 2 : baseCb;
      const pctBill = Math.min(100, Math.round((estCb / billBench[S.billType]) * 100));

      S.lastParsedLink = { ...parsed, estCb, pctBill };
      track('link_converted', {
        platform: parsed.platformCode,
        cashback_bucket: cbBucket(estCb),
        framing: S.framing,
        first_order_boost: S.firstOrderBoostAvailable,
      });

      const billTag =
        S.framing === 'B'
          ? `<div style="margin-top:6px;display:inline-block;background:#dcfce7;color:#15803d;font-size:11.5px;font-weight:800;padding:4px 9px;border-radius:8px;">
              💡 ≈ ${pctBill}% hóa đơn ${S.billType} tháng này của bạn
            </div>`
          : '';

      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:11px;font-weight:800;color:#fff;background:${parsed.platformCode === 'shopee' ? '#ee4d2d' : '#111'};padding:3px 9px;border-radius:99px;">
            ${parsed.platform}
          </span>
          <span style="font-size:11px;font-weight:700;color:#d82d8b;">Biến thể ${S.framing}</span>
        </div>

        <h3 style="font-size:15.5px;margin-bottom:4px;">Hoàn tiền ước tính: <span style="color:#a50064;">${vnd(estCb)}</span></h3>
        ${
          S.firstOrderBoostAvailable
            ? `<div style="font-size:11px;color:#d82d8b;font-weight:700;">🎁 Đã tự động áp dụng Nhân Đôi Hoàn Tiền cho đơn đầu tiên!</div>`
            : ''
        }
        ${billTag}

        ${
          parsed.live
            ? `<div style="margin-top:10px;background:#fef3c7;border:1px solid #fcd34d;padding:9px;border-radius:10px;font-size:11.5px;color:#92400e;">
                ⚠️ <b>Cảnh báo link Livestream/Video:</b> Sàn có thể không ghi nhận hoa hồng nếu bạn chốt đơn trực tiếp từ giỏ livestream. Hãy bấm mở trang sản phẩm thường.
              </div>`
            : ''
        }

        <div style="margin-top:10px;background:#f8fafc;border-radius:12px;padding:10px;font-size:11.5px;color:#334155;">
          <b>Checklist minh bạch trước khi mua:</b>
          <ul style="margin:5px 0 0 16px;line-height:1.5;">
            <li>Thanh toán COD, Bank hay Ví sàn đều được ghi nhận.</li>
            <li>Đặt hàng trong cùng phiên sau khi bấm chuyển sàn.</li>
            <li>Tiền hoàn về Ví MoMo trong 48h sau khi sàn duyệt.</li>
          </ul>
        </div>

        <button class="btn-primary" style="margin-top:12px;" onclick="App.confirmRedirectFromSheet()">
          Mở ${parsed.platform} &amp; Ghi nhận hoàn tiền →
        </button>
      `);
    },

    confirmRedirectFromSheet() {
      const L = S.lastParsedLink;
      if (!L) return;
      closeSheet();
      track('checkout_redirected', { platform: L.platformCode, has_bill_goal: true });
      S.orders.unshift({
        id: 'MM-' + Math.floor(10000 + Math.random() * 90000),
        platform: L.platform,
        category: 'Đơn từ Dán Link',
        cb: L.estCb,
        step: 1,
        rejected: false,
        method: 'Mọi phương thức (COD/Bank)',
        time: 'Vừa xong',
      });
      S.pendingCashback += L.estCb;
      S.firstOrderBoostAvailable = false;
      const m4 = S.missions.find((m) => m.id === 'm4');
      if (m4) m4.progress += 1;
      S.htmsTab = 'history';
      render();
      showOsToast(`
        <div class="os-toast-head">
          <div class="os-toast-brand">🛍️ MoMo Hoàn Tiền Mua Sắm</div>
          <span style="font-size:10px;color:#64748b;">Vừa xong</span>
        </div>
        <div class="os-toast-body">
          Đã ghi nhận lượt bấm tới <b>${L.platform}</b>! Đơn hàng của bạn đã được tạo trong Timeline 4 bước (+${vnd(L.estCb)} chờ duyệt).
        </div>
      `);
    },

    /* ================= KILLER FEATURE: SHARE FROM SHOPEE / TIKTOK ================= */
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
        <div style="font-size:13px;font-weight:800;margin-bottom:2px;">Chia sẻ liên kết sản phẩm</div>
        <div style="font-size:11px;color:#64748b;">Chọn <b>Túi Hoàn Tiền MoMo</b> để nhận hoàn tiền ngay mà không cần rời khỏi ${
          S.ecomPlatform === 'shopee' ? 'Shopee' : 'TikTok Shop'
        }!</div>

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

      const estCb = S.ecomPlatform === 'shopee' ? (S.firstOrderBoostAvailable ? 29000 : 14500) : S.firstOrderBoostAvailable ? 32000 : 16000;
      const pctBill = Math.min(100, Math.round((estCb / billBench[S.billType]) * 100));

      track('share_to_htms_clicked', {
        platform: S.ecomPlatform === 'shopee' ? 'shopee' : 'tiktok_shop',
        cashback_bucket: cbBucket(estCb),
        framing: S.framing,
      });

      render();

      // Authentic MoMo OS Notification Banner sliding down on top of Shopee/TikTok!
      showOsToast(
        `
        <div class="os-toast-head">
          <div class="os-toast-brand">
            <span style="background:#a50064;color:#fff;padding:1px 5px;border-radius:5px;font-size:9px;">MoMo</span>
            Hoàn Tiền Mua Sắm · Đang hoạt động
          </div>
          <span style="font-size:10px;color:#16a34a;font-weight:800;">● Đã kết nối</span>
        </div>
        <div class="os-toast-body">
          Bạn đang mua sắm với ưu đãi <b>Hoàn Tiền từ MoMo</b>! Ước tính hoàn <b>${vnd(estCb)}</b>${
          S.framing === 'B' ? ` (<b>≈ ${pctBill}% hóa đơn ${S.billType}</b>)` : ''
        }. Thanh toán bằng <b>COD / Bank / Ví sàn</b> đều được hoàn về Ví MoMo!
        </div>
      `,
        8000
      );
    },

    completeEcomOrder(price, estCb) {
      if (!S.ecomLinked) {
        openSheet(`
          <h3 style="font-size:15px;margin-bottom:6px;">🤔 Khoan đã! Bạn chưa bật Hoàn Tiền MoMo</h3>
          <p style="font-size:12.5px;color:#475569;line-height:1.45;margin-bottom:12px;">
            Nếu mua thẳng lúc này bạn sẽ bỏ lỡ <b>${vnd(estCb)}</b> tiền hoàn về Ví MoMo. Bấm <b>Share vào Túi HTMS</b> chỉ mất 2 giây ngay tại đây!
          </p>
          <button class="btn-primary" onclick="App.openNativeShareSheet()">📤 Bật Hoàn Tiền ngay (Share 1 chạm)</button>
        `);
        return;
      }

      const platName = S.ecomPlatform === 'shopee' ? 'Shopee' : 'TikTok Shop';
      S.orders.unshift({
        id: 'MM-' + Math.floor(10000 + Math.random() * 90000),
        platform: platName,
        category: 'Đơn Share 1 chạm tại Sàn',
        cb: estCb,
        step: 1,
        rejected: false,
        method: 'COD / Ngân hàng',
        time: 'Vừa xong',
      });
      S.pendingCashback += estCb;
      S.firstOrderBoostAvailable = false;
      const m4 = S.missions.find((m) => m.id === 'm4');
      if (m4) m4.progress += 1;

      track('checkout_redirected', { platform: S.ecomPlatform, via: 'native_share_sheet', has_bill_goal: true });
      S.root = 'htms';
      S.htmsTab = 'history';
      render();
      showOsToast(`
        <div class="os-toast-head">
          <div class="os-toast-brand">✅ MoMo HTMS · Ghi nhận đơn thành công</div>
        </div>
        <div class="os-toast-body">
          Đơn hàng <b>${platName}</b> (${vnd(price)}) đã vào Timeline theo dõi 4 bước. Tiền hoàn <b>+${vnd(estCb)}</b> sẽ về Ví trong 48h!
        </div>
      `);
    },

    /* ================= MISSIONS, VOUCHERS, BILL FUND, TIMELINE ================= */
    claimMission(id) {
      const m = S.missions.find((x) => x.id === id);
      if (!m || m.claimed || m.progress < m.target) return;
      m.claimed = true;
      S.coins += m.reward;
      track('mission_claimed', { mission_id: id, reward_coins: m.reward });
      render();
      showOsToast(`
        <div class="os-toast-head"><div class="os-toast-brand">🎉 Nhận thưởng thành công</div></div>
        <div class="os-toast-body">Bạn vừa nhận <b>+${m.reward} Xu</b> từ nhiệm vụ "${m.title}"! Dùng Xu đổi voucher ngay nhé.</div>
      `);
    },

    redeemVoucher(id) {
      const v = S.vouchers.find((x) => x.id === id);
      if (!v) return;
      if (S.coins < v.cost) {
        showOsToast(`
          <div class="os-toast-head"><div class="os-toast-brand">🪙 Chưa đủ Xu</div></div>
          <div class="os-toast-body">Bạn cần thêm <b>${v.cost - S.coins} Xu</b>. Hoàn thành nhiệm vụ bên trên để nhận thêm Xu nhé!</div>
        `);
        return;
      }
      S.coins -= v.cost;
      S.vouchersOwned.unshift(v);
      track('voucher_redeemed', { voucher_id: id, cost_coins: v.cost });
      render();
      showOsToast(`
        <div class="os-toast-head"><div class="os-toast-brand">🎟️ Đổi Voucher thành công!</div></div>
        <div class="os-toast-body"><b>${v.title}</b> đã được lưu vào Túi Voucher MoMo của bạn.</div>
      `);
    },

    advanceOrder(idx) {
      const o = S.orders[idx];
      if (!o || o.rejected || o.step >= 4) return;
      o.step += 1;
      if (o.step === 4) {
        S.pendingCashback = Math.max(0, S.pendingCashback - o.cb);
        S.confirmedCashback += o.cb;
      }
      track('order_tracked', { platform: o.platform.toLowerCase(), status: o.step });
      render();
    },

    rejectOrder(idx) {
      const o = S.orders[idx];
      if (!o || o.step >= 4) return;
      o.rejected = true;
      S.pendingCashback = Math.max(0, S.pendingCashback - o.cb);
      track('order_tracked', { platform: o.platform.toLowerCase(), status: 'rejected', reject_reason: 'cancelled_or_livestream' });
      render();
    },

    disputeOrder(idx) {
      const o = S.orders[idx];
      track('order_dispute_submitted', { platform: o ? o.platform.toLowerCase() : 'unknown', reason: 'missing_or_rejected' });
      showOsToast(`
        <div class="os-toast-head"><div class="os-toast-brand">📩 Đã gửi yêu cầu tra soát</div></div>
        <div class="os-toast-body">MoMo đã tiếp nhận mã đơn <b>${o.id}</b> và sẽ phản hồi kết quả trong 24h.</div>
      `);
    },

    setBillType(b) {
      S.billType = b;
      track('bill_goal_set', { bill_type: b, target_bucket: cbBucket(S.billGoal) });
      render();
    },

    setBillGoal(g) {
      S.billGoal = g;
      track('bill_goal_set', { bill_type: S.billType, target_bucket: cbBucket(g) });
      render();
    },

    applyBillFund() {
      const amt = Math.min(S.confirmedCashback, S.billGoal);
      if (amt <= 0) return;
      S.confirmedCashback -= amt;
      S.appliedToBill += amt;
      track('bill_offset_applied', { bill_type: S.billType, offset_bucket: cbBucket(amt) });
      render();
      showOsToast(`
        <div class="os-toast-head"><div class="os-toast-brand">💡 Thanh toán hóa đơn thành công</div></div>
        <div class="os-toast-body">Đã dùng <b>${vnd(amt)}</b> từ Quỹ Giảm Hóa Đơn để giảm trực tiếp hóa đơn <b>${S.billType}</b> tháng này!</div>
      `);
    },

    clickSponsoredBrand(cat) {
      track('sponsored_deal_clicked', { brand_category: cat });
      openSheet(`
        <span style="font-size:10px;font-weight:800;background:#ccfbf1;color:#0f766e;padding:3px 8px;border-radius:99px;">THƯƠNG HIỆU TÀI TRỢ TRỰC TIẾP</span>
        <h3 style="font-size:15.5px;margin:8px 0 6px;">Hoàn tiền không phụ thuộc hoa hồng sàn</h3>
        <p style="font-size:12.5px;color:#475569;line-height:1.5;margin-bottom:12px;">
          Đây là nguồn doanh thu <b>Brand-Sponsored / O2O (F5)</b> giúp HTMS sống sót ngay cả khi Shopee/TikTok cắt giảm hoa hồng affiliate. (Fake-door đo CTR thực tế).
        </p>
        <button class="btn-primary" onclick="App.closeSheet()">Nhận thông báo khi ra mắt</button>
      `);
    },

    closeSheet,

    openMobileDemoMenu() {
      openSheet(`
        <h3 style="font-size:15px;margin-bottom:4px;">⚙ Bảng điều khiển Demo (Mobile)</h3>
        <p style="font-size:11.5px;color:#64748b;margin-bottom:10px;">Chuyển nhanh màn hình &amp; kiểm thử A/B ngay trên điện thoại.</p>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
          <button class="pill-btn" onclick="App.openSplash()">1. Splash Banner</button>
          <button class="pill-btn" onclick="App.goRoot('momo-home')">2. MoMo Home</button>
          <button class="pill-btn" onclick="App.goHTMS('home')">3. HTMS Hub</button>
          <button class="pill-btn" onclick="App.goHTMS('missions')">4. Nhiệm vụ Xu</button>
          <button class="pill-btn active" style="grid-column:span 2;" onclick="App.openPlatformSim('shopee')">⚡ Mô phỏng Share từ Shopee / TikTok</button>
        </div>

        <div style="font-size:11.5px;font-weight:700;margin-bottom:6px;">Biến thể A/B (Giả thuyết A2):</div>
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <button class="pill-btn ${S.framing === 'A' ? 'active' : ''}" style="flex:1;" onclick="App.setFraming('A');App.closeSheet()">A: Chỉ VND</button>
          <button class="pill-btn ${S.framing === 'B' ? 'active' : ''}" style="flex:1;" onclick="App.setFraming('B');App.closeSheet()">B: VND + % Hóa đơn</button>
        </div>

        <div style="display:flex;gap:8px;">
          <button class="btn-secondary" onclick="App.copyLogs();App.closeSheet()">Copy Log (${S.logs.length})</button>
          <button class="btn-secondary" onclick="App.resetDemo()">Reset Demo</button>
        </div>
      `);
    },

    copyLogs() {
      const txt = JSON.stringify(S.logs, null, 2);
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      showOsToast(`
        <div class="os-toast-head"><div class="os-toast-brand">📋 Đã sao chép Analytics JSON</div></div>
        <div class="os-toast-body">Đã copy <b>${S.logs.length} events</b> chuẩn schema TRACKING_PLAN.md (không chứa URL/PII).</div>
      `);
    },

    resetDemo() {
      S = INITIAL_STATE();
      window.__htmsEvents = S.logs;
      closeSheet();
      hideOsToast();
      track('splash_banner_viewed', { campaign: 'season_12_12' });
      render();
    },
  };

  // Boot directly into Splash Banner (Unaware -> Aware)
  track('splash_banner_viewed', { campaign: 'season_12_12' });
  render();
})();
