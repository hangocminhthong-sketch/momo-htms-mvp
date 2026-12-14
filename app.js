/* ==========================================================================
   MoMo · HTMS Deal-Safe — LIVE PWA (F1 Share + F2 Real Verify + F3 Real Push)
   - F1 (LIVE): Real Web Share Target (Android PWA) + iOS Shortcut receiver +
     Pre-Sale Watchlist with real countdown OS notifications & .ics calendar
   - F2 (MUST): Real Shopee URL & Share-Text Verifier against 5 MoMo HTMS rules
     + Live Price Cashback Estimator + Real Shopee Launch (window.open)
   - F3 (MUST): 4-Step Order Journey + Real OS Push Notifications (Notification API
     + Service Worker showNotification) + Revoked/Rejected Reason Card (Test A3)
   - Supports Within-Subject Test 5.1 (Control: Màn MoMo hiện tại vs. MVP Deal-Safe)
   - Zero-PII Analytics: NEVER logs raw URLs, product names, phone numbers, or balances
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'momo_htms_dealsafe_live_v2';
  const LIVE_PUBLIC_URL = 'https://hangocminhthong-sketch.github.io/momo-htms-mvp/';
  const vnd = (n) => Math.round(n).toLocaleString('vi-VN') + 'đ';
  const cbBucket = (n) => (n <= 0 ? '0' : n < 5000 ? '<5k' : n < 20000 ? '5k-20k' : '20k+');
  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  let deferredInstallPrompt = null;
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

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (typeof render === 'function') render();
  });

  /* ================= REAL OS PUSH NOTIFICATION ENGINE ================= */
  function getNativeNotifPermission() {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission; // 'default' | 'granted' | 'denied'
  }

  function fireNativeOSNotification(title, body, orderId = null, tag = 'momo-htms-push') {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;
    try {
      if (swRegistration && swRegistration.active) {
        swRegistration.active.postMessage({
          type: 'SHOW_NOTIFICATION',
          title,
          body,
          orderId,
          tag,
        });
        return true;
      }
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'SHOW_NOTIFICATION',
          title,
          body,
          orderId,
          tag,
        });
        return true;
      }
      const n = new Notification(title, {
        body,
        icon: './icon-512.png',
        tag,
      });
      n.onclick = () => {
        window.focus();
        if (orderId && window.App) window.App.openOrderDetail(orderId);
      };
      return true;
    } catch (_) {
      return false;
    }
  }

  /* ================= 4 REALISTIC TEST 5.1 SCENARIOS FOR F2 ================= */
  const SCENARIOS = {
    valid_300k: {
      key: 'valid_300k',
      isRealUrl: false,
      verdict: 'ok',
      verdictTitle: 'ĐỦ ĐIỀU KIỆN HOÀN TIỀN',
      verdictDesc: 'Link Shopee hợp lệ. Cộng dồn được với Freeship & Voucher Shop (tính hoàn trên giá sau giảm).',
      platform: 'Shopee',
      platformCode: 'shopee',
      platformBg: '#EE4D2D',
      sym: 'S',
      title: 'Áo Khoác Cardigan Len Dệt Kim Form Rộng · Shop Mall',
      price: 300000,
      voucherDiscount: 30000,
      netPrice: 270000,
      estMin: 13500,
      estMax: 18000,
      estMid: 15800,
      rateMin: 0.05,
      rateMax: 0.066,
      rateLabel: '5% – 6,6% (ước tính · trần sàn 30.000đ)',
      emoji: '🧥',
      bg: 'linear-gradient(135deg,#fff1f2,#fce7f3)',
      url: 'https://shopee.vn/ao-khoac-cardigan-mall-i.300.001',
      fast48h: true,
      rules: [
        { state: 'pass', title: 'Nguồn link Shopee hợp lệ', desc: 'Không gắn tag Shopee Live / Shopee Video.' },
        { state: 'pass', title: 'Voucher Shop & Freeship cộng dồn được', desc: 'Tiền hoàn ước tính tính trên giá thực trả sau voucher (270.000đ).' },
        { state: 'warn', title: 'Quy định giỏ hàng MoMo', desc: 'Chưa thêm sẵn món này vào giỏ Shopee trước khi bấm "Mở Shopee".' },
        { state: 'pass', title: 'Phiên mua & thanh toán', desc: 'Đặt liền mạch 1 đơn; hỗ trợ COD, SPayLater, Bank, ShopeePay.' },
      ],
    },
    cart_1m: {
      key: 'cart_1m',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'VI PHẠM CHÍNH SÁCH HTMS · KHÔNG HOÀN KHI GỘP ĐƠN',
      verdictDesc: 'Thể lệ HTMS MoMo yêu cầu "Giỏ hàng trống" & "01 link = 01 đơn riêng biệt". Gộp giỏ nhiều shop vi phạm điều kiện hoàn (0đ) — hãy chốt thẳng trên Shopee để giữ trọn mã giảm 25% (-250.000đ)!',
      platform: 'Shopee',
      platformCode: 'shopee',
      platformBg: '#EE4D2D',
      sym: 'S',
      title: 'Giỏ 3 món gộp nhiều shop · Đơn 1.000.000đ áp mã 25%',
      price: 1000000,
      voucherDiscount: 250000,
      netPrice: 750000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ (Vi phạm điều kiện 01 link = 01 đơn riêng biệt & Giỏ hàng trống)',
      emoji: '🛒',
      bg: 'linear-gradient(135deg,#fef2f2,#fee2e2)',
      url: 'https://shopee.vn/cart',
      fast48h: false,
      rules: [
        { state: 'fail', title: 'Vi phạm quy định "01 link = 01 đơn riêng biệt"', desc: 'Chính sách Hoàn Tiền Shopee trên MoMo không hỗ trợ gộp nhiều shop/tách nhiều mã đơn con từ 1 lần bấm link.' },
        { state: 'fail', title: 'Vi phạm quy định "Giỏ hàng trống"', desc: 'Các sản phẩm đã thêm sẵn trong giỏ Shopee từ trước khi mở từ MoMo sẽ không được ghi nhận hoàn tiền.' },
        { state: 'pass', title: 'Khuyến nghị trung thực (Deal-Safe)', desc: 'Mã sàn 25% đơn 1tr (-250.000đ) lớn gấp ~24 lần tiền hoàn nếu tách đơn — tuyệt đối không tách đơn, hãy chốt thẳng trên Shopee!' },
      ],
    },
    flash_live: {
      key: 'flash_live',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'KHÔNG NÊN QUA MOMO · DỄ MẤT HOÀN & NHẢY GIÁ',
      verdictDesc: 'Thể lệ MoMo loại đơn Shopee Live/Video; Flash Sale độc quyền có thể nhảy về giá gốc khi đi qua link trung gian.',
      platform: 'Shopee',
      platformCode: 'shopee',
      platformBg: '#EE4D2D',
      sym: 'S',
      title: '[LIVE / FLASH SALE 12H] Tai Nghe Bluetooth Chống Ồn',
      price: 199000,
      voucherDiscount: 80000,
      netPrice: 119000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ (Không thuộc diện hoàn tiền HTMS)',
      emoji: '⚡',
      bg: 'linear-gradient(135deg,#fef2f2,#fee2e2)',
      url: 'https://shopee.vn/live/flash-sale-tai-nghe-i.555.003',
      fast48h: false,
      rules: [
        { state: 'fail', title: 'Vi phạm quy định Livestream / Video', desc: 'MoMo công bố rõ: mua qua Shopee Live/Video bị ghi đè cookie affiliate → 0đ hoàn.' },
        { state: 'fail', title: 'Rủi ro nhảy giá Flash Sale', desc: 'Đi vòng qua link affiliate có thể làm mất giá trợ giá độc quyền của khung giờ Flash Sale.' },
        { state: 'pass', title: 'Khuyến nghị trung thực (Deal-Safe)', desc: 'Hãy chốt thẳng ngay trên Shopee để giữ giá 119.000đ — không mất thời gian chuyển app!' },
      ],
    },
    excluded_cat: {
      key: 'excluded_cat',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'DANH MỤC KHÔNG HỖ TRỢ HOÀN TIỀN',
      verdictDesc: 'Sản phẩm thuộc nhóm loại trừ của Shopee Affiliate (Nạp thẻ, E-voucher, Sữa < 24 tháng...).',
      platform: 'Shopee',
      platformCode: 'shopee',
      platformBg: '#EE4D2D',
      sym: 'S',
      title: 'E-Voucher Ăn Uống / Thẻ Nạp Điện Thoại 200.000đ',
      price: 200000,
      voucherDiscount: 0,
      netPrice: 200000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ (Danh mục bị loại trừ theo chính sách sàn)',
      emoji: '🎟️',
      bg: 'linear-gradient(135deg,#f1f5f9,#e2e8f0)',
      url: 'https://shopee.vn/evoucher-nap-the-200k-i.888.004',
      fast48h: false,
      rules: [
        { state: 'fail', title: 'Danh mục bị loại trừ hoa hồng', desc: 'Shopee Affiliate không trả hoa hồng cho nạp thẻ, e-voucher, dịch vụ số, sữa công thức < 24 tháng.' },
        { state: 'pass', title: 'Biết trước để không hụt hẫng', desc: 'Bạn biết ngay trước khi mua thay vì đợi 48h rồi mới thấy đơn bị từ chối.' },
      ],
    },
  };

  /* ================= REAL F2 SHOPEE URL & SHARE-TEXT VERIFIER ================= */
  function extractPriceFromText(text) {
    if (!text) return null;
    // Matches ₫149.000, 149.000đ, 149,000 VND, 250k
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
    // e.g. /Ao-Thun-Nam-Cotton-i.12345.67890 -> "Ao Thun Nam Cotton"
    const cleaned = pathname.replace(/^\/+|\/+$/g, '');
    const m = cleaned.match(/^(.+)-i\.(\d+)\.(\d+)$/i);
    if (m) {
      let rawSlug = m[1];
      try {
        rawSlug = decodeURIComponent(rawSlug);
      } catch (_) {}
      const nice = rawSlug.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
      return { title: nice.slice(0, 95), shopId: m[2], itemId: m[3] };
    }
    const mProd = cleaned.match(/^product\/(\d+)\/(\d+)/i);
    if (mProd) {
      return { title: null, shopId: mProd[1], itemId: mProd[2] };
    }
    return { title: null, shopId: null, itemId: null };
  }

  function inferCategoryRates(text) {
    const t = (text || '').toLowerCase();
    if (/dien-thoai|iphone|samsung|macbook|laptop|ipad|tai-nghe|ban-phim|chuot|sac|cap-sac|loa|camera|điện thoại|tai nghe|laptop|bàn phím|sạc/i.test(t)) {
      return { name: 'Điện tử & Phụ kiện công nghệ', emoji: '🎧', rateMin: 0.008, rateMax: 0.025, bg: 'linear-gradient(135deg,#eff6ff,#dbeafe)' };
    }
    if (/kem|son|sua-rua-mat|serum|chong-nang|nuoc-hoa|my-pham|dau-goi|skincare|mỹ phẩm|kem chống nắng|son môi|nước hoa/i.test(t)) {
      return { name: 'Sắc đẹp & Mỹ phẩm', emoji: '💄', rateMin: 0.025, rateMax: 0.066, bg: 'linear-gradient(135deg,#fdf2f8,#fce7f3)' };
    }
    if (/ao|quan|vay|dam|giay|dep|tui|balo|non|mu|cardigan|hoodie|jean|áo|quần|váy|giày|túi/i.test(t)) {
      return { name: 'Thời trang & Phụ kiện', emoji: '👕', rateMin: 0.025, rateMax: 0.066, bg: 'linear-gradient(135deg,#fff1f2,#ffe4e6)' };
    }
    if (/noi|chao|binh-giu-nhiet|den|ke|gia-dung|nha-cua|ban-chai|khan|sticker|op-lung|phonegrip|gia đỡ|bình giữ nhiệt/i.test(t)) {
      return { name: 'Nhà cửa & Đời sống', emoji: '🏠', rateMin: 0.0165, rateMax: 0.06, bg: 'linear-gradient(135deg,#f0fdf4,#dcfce7)' };
    }
    return { name: 'Sản phẩm Shopee tiêu chuẩn', emoji: '🛍️', rateMin: 0.015, rateMax: 0.066, bg: 'linear-gradient(135deg,#fff7ed,#ffedd5)' };
  }

  function verifyRealShopeeInput(rawInput, overridePrice = null, viaShareSource = null) {
    const raw = (rawInput || '').trim();
    const urlMatch = raw.match(/https?:\/\/[^\s<>"']+/i);
    let cleanUrl = urlMatch ? urlMatch[0].replace(/[.,!?;)\]]+$/, '') : '';

    // Allow users typing domain without https://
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

    // Check TikTok Shop separately
    if (/(^|\.)tiktok\.com$/i.test(host) || /vt\.tiktok\.com/i.test(fullLower)) {
      return {
        key: 'real_tiktok',
        isRealUrl: true,
        viaShareSource,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: 'TIKTOK SHOP · NGOÀI PHẠM VI MVP v1 (ROADMAP THÁNG 4–6)',
        verdictDesc: 'MVP v1 đang kiểm chứng tối ưu cho Shopee (91% người dùng). Lưu ý: đơn mua trong TikTok Live/Video cũng không được hoàn tiền.',
        platform: 'TikTok Shop',
        platformCode: 'tiktok',
        platformBg: '#111111',
        sym: '♪',
        title: 'Link sản phẩm TikTok Shop',
        price: 0,
        voucherDiscount: 0,
        netPrice: 0,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: 'Chưa hỗ trợ trong MVP v1',
        emoji: '🎵',
        bg: 'linear-gradient(135deg,#f1f5f9,#e2e8f0)',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'fail', title: 'Phạm vi MoSCoW MVP v1', desc: 'Hiện chỉ kiểm tra & tạo phiên theo dõi cho link Shopee.' },
          { state: 'warn', title: 'Lộ trình mở rộng', desc: 'Logic F1 + F2 + F3 sẽ mở rộng sang TikTok Shop ở giai đoạn Tháng 4–6.' },
        ],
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
        verdictTitle: 'LINK KHÔNG THUỘC SHOPEE HOẶC SAI ĐỊNH DẠNG',
        verdictDesc: 'Hệ thống chỉ xác thực hoàn tiền HTMS cho tên miền Shopee chính thức (shopee.vn, s.shopee.vn, vn.shp.ee, shope.ee).',
        platform: 'Không hợp lệ',
        platformCode: 'other',
        platformBg: '#64748b',
        sym: '?',
        title: raw ? raw.slice(0, 70) : 'Liên kết không hợp lệ',
        price: 0,
        voucherDiscount: 0,
        netPrice: 0,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: '0đ (Không thuộc đối tác hỗ trợ)',
        emoji: '🔗',
        bg: 'linear-gradient(135deg,#fef2f2,#fee2e2)',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'fail', title: 'Kiểm tra tên miền thất bại', desc: host ? `Tên miền "${host}" không phải Shopee Việt Nam.` : 'Không tìm thấy URL hợp lệ trong nội dung bạn dán.' },
          { state: 'pass', title: 'Cách lấy link đúng', desc: 'Mở app Shopee → Bấm nút Chia sẻ (mũi tên) → chọn "MoMo HTMS" hoặc "Sao chép đường dẫn".' },
        ],
      };
    }

    // Extract product title from share text or URL slug
    const isShortlink = /(^|\.)shp\.ee$/i.test(host) || host === 's.shopee.vn' || /(^|\.)shope\.ee$/i.test(host);
    const slugInfo = decodeShopeeSlugTitle(parsedUrl.pathname);
    let textTitle = raw
      .replace(cleanUrl, '')
      .replace(/Mua ngay|Xem ngay|trên Shopee!?|tại Shopee!?|chỉ với giá[^!.\n]*/gi, '')
      .replace(/[🔥⚡✨🛒👉👇🔗]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (textTitle.length < 4) textTitle = '';

    const productTitle =
      textTitle ||
      slugInfo.title ||
      (isShortlink ? `Sản phẩm Shopee (${host}${parsedUrl.pathname.slice(0, 14)})` : 'Sản phẩm Shopee đã dán');

    // Check Rule 2: Live / Video / Flash Sale exclusion
    const isLiveOrVideo =
      /^(live|sv)\./i.test(host) ||
      /\/(live|video|shopee-video|sv)\b/i.test(parsedUrl.pathname) ||
      /(share_channel|utm_medium|source)=(live|video|shopee_video)/i.test(parsedUrl.search) ||
      /\b(shopee\s*live|shopee\s*video|livestream)\b/i.test(fullLower);

    const isFlashSale =
      /flash[_-]?sale/i.test(parsedUrl.pathname + parsedUrl.search) ||
      /\bflash\s*sale\b/i.test(fullLower);

    // Check Rule 2b: Cart / Multi-order violation (Real MoMo HTMS Policy: Giỏ hàng trống & 01 link = 01 đơn riêng biệt)
    const isCartOrMultiOrder =
      /^\/cart(\/|$|\?)/i.test(parsedUrl.pathname) ||
      /\b(gộp\s*đơn|gộp\s*giỏ|gop\s*don|gop\s*gio)\b/i.test(fullLower);

    // Check Rule 3: Excluded categories (Real MoMo HTMS policy)
    const isExcludedCat =
      /digital-product|the-cao|nap-dien-thoai|e-?voucher|nap-game|hoa-don|sim-so|vang-mieng|sua-cho-be-duoi-24|sua-cong-thuc-so-1|thẻ cào|thẻ nạp|nạp điện thoại|vàng miếng|sữa dưới 24 tháng/i.test(
        fullLower
      );

    // Determine price
    const detectedPrice = extractPriceFromText(raw);
    const price = overridePrice != null ? Math.max(0, Number(overridePrice)) : detectedPrice || 300000;
    const cat = inferCategoryRates(productTitle + ' ' + parsedUrl.pathname);

    if (isCartOrMultiOrder) {
      return {
        key: 'real_cart_violation',
        isRealUrl: true,
        isShortlink,
        viaShareSource,
        realUrl: cleanUrl,
        shopId: slugInfo.shopId,
        itemId: slugInfo.itemId,
        categoryName: 'Gộp đơn / Giỏ hàng',
        verdict: 'no',
        verdictTitle: 'VI PHẠM CHÍNH SÁCH HTMS · KHÔNG HỖ TRỢ GỘP ĐƠN / GIỎ CŨ',
        verdictDesc: 'Chính sách HTMS MoMo yêu cầu "Giỏ hàng trống" và "01 link = 01 đơn riêng biệt". Thanh toán gộp từ giỏ hàng hoặc gộp nhiều shop sẽ vi phạm điều kiện hoàn tiền (0đ).',
        platform: 'Shopee',
        platformCode: 'shopee',
        platformBg: '#EE4D2D',
        sym: 'S',
        title: productTitle,
        price,
        voucherDiscount: 0,
        netPrice: price,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: '0đ (Vi phạm quy định Giỏ hàng trống & 01 link = 01 đơn riêng biệt)',
        emoji: '🛒',
        bg: 'linear-gradient(135deg,#fef2f2,#fee2e2)',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'fail', title: 'Vi phạm "01 link = 01 đơn riêng biệt"', desc: 'Gộp nhiều shop/tách nhiều mã đơn con không đủ điều kiện ghi nhận hoàn tiền trên MoMo HTMS.' },
          { state: 'fail', title: 'Vi phạm "Giỏ hàng trống"', desc: 'Link giỏ hàng (/cart) hoặc món đã nằm sẵn trong giỏ cũ bị loại theo thể lệ MoMo × Shopee.' },
          { state: 'pass', title: 'Khuyến nghị trung thực (Deal-Safe)', desc: 'Nếu gộp giỏ giúp bạn áp mã sàn lớn (VD: giảm 25%), hãy mua thẳng trên Shopee. Nếu mua lẻ 1 món, hãy dán link trực tiếp của món đó!' },
        ],
      };
    }

    if (isLiveOrVideo || isFlashSale) {
      return {
        key: 'real_live_flash',
        isRealUrl: true,
        isShortlink,
        viaShareSource,
        realUrl: cleanUrl,
        shopId: slugInfo.shopId,
        itemId: slugInfo.itemId,
        categoryName: cat.name,
        verdict: 'no',
        verdictTitle: isLiveOrVideo
          ? 'LINK SHOPEE LIVE / VIDEO · KHÔNG ĐƯỢC HOÀN TIỀN'
          : 'LINK FLASH SALE · RỦI RO MẤT HOÀN & NHẢY GIÁ',
        verdictDesc: isLiveOrVideo
          ? 'Phát hiện dấu hiệu Shopee Live/Video trong đường dẫn. Theo thể lệ MoMo HTMS, đơn Live/Video bị ghi đè cookie affiliate → 0đ hoàn.'
          : 'Phát hiện khung Flash Sale. Đi vòng qua link trung gian có thể làm mất giá trợ giá độc quyền hoặc không được tính hoa hồng.',
        platform: 'Shopee',
        platformCode: 'shopee',
        platformBg: '#EE4D2D',
        sym: 'S',
        title: productTitle,
        price,
        voucherDiscount: 0,
        netPrice: price,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: '0đ (Vi phạm điều kiện loại trừ kênh Live/Video/Flash Sale)',
        emoji: '⚡',
        bg: 'linear-gradient(135deg,#fef2f2,#fee2e2)',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'pass', title: 'Tên miền Shopee hợp lệ', desc: `Đã xác nhận tên miền chính thức (${host}).` },
          { state: 'fail', title: 'Quy định Mục 1 · Kênh loại trừ', desc: 'Link chứa dấu hiệu Shopee Live / Video / Flash Sale nên không đủ điều kiện hoàn tiền HTMS.' },
          { state: 'pass', title: 'Khuyến nghị trung thực (Deal-Safe)', desc: 'Hãy mở thẳng trên Shopee để giữ trọn giá sale/mã Live — không tốn bước qua MoMo!' },
        ],
      };
    }

    if (isExcludedCat) {
      return {
        key: 'real_excluded_cat',
        isRealUrl: true,
        isShortlink,
        viaShareSource,
        realUrl: cleanUrl,
        shopId: slugInfo.shopId,
        itemId: slugInfo.itemId,
        categoryName: 'Danh mục loại trừ',
        verdict: 'no',
        verdictTitle: 'NGÀNH HÀNG KHÔNG ÁP DỤNG HOÀN TIỀN HTMS',
        verdictDesc: 'Phát hiện sản phẩm thuộc nhóm loại trừ của Shopee Affiliate (Thẻ nạp, E-Voucher, Dịch vụ số, Vàng miếng, Sữa dưới 24 tháng).',
        platform: 'Shopee',
        platformCode: 'shopee',
        platformBg: '#EE4D2D',
        sym: 'S',
        title: productTitle,
        price,
        voucherDiscount: 0,
        netPrice: price,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: '0đ (Danh mục bị loại trừ theo thể lệ MoMo × Shopee)',
        emoji: '🎟️',
        bg: 'linear-gradient(135deg,#f1f5f9,#e2e8f0)',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'pass', title: 'Tên miền Shopee hợp lệ', desc: `Tên miền chính thức (${host}).` },
          { state: 'fail', title: 'Danh mục bị loại trừ hoa hồng', desc: 'Shopee Affiliate không chi trả hoa hồng cho nạp thẻ, e-voucher, dịch vụ số, sữa công thức < 24 tháng.' },
          { state: 'pass', title: 'Biết trước trước khi mua', desc: 'Bạn biết ngay kết quả để không mất công chờ đối soát 48h.' },
        ],
      };
    }

    // ELIGIBLE REAL SHOPEE LINK!
    const CAP = 30000;
    const estMin = Math.min(CAP, Math.round(price * cat.rateMin));
    const estMax = Math.min(CAP, Math.round(price * cat.rateMax));
    const estMid = Math.round((estMin + estMax) / 2);

    const rules = [
      {
        state: 'pass',
        title: '1. Tên miền Shopee hợp lệ',
        desc: isShortlink
          ? `Link rút gọn chính thức (${host}) · Khi mở Shopee, MoMo sẽ gắn mã theo dõi affiliate.`
          : `Link sản phẩm chính thức (${host})${slugInfo.itemId ? ` · Item #${slugInfo.itemId}` : ''}.`,
      },
      {
        state: 'pass',
        title: '2. Không dính Shopee Live / Video / Flash Sale',
        desc: 'Đường dẫn sạch, không chứa tham số ghi đè cookie Live/Video.',
      },
      {
        state: 'pass',
        title: '3. Không thuộc danh mục loại trừ',
        desc: `Nhóm dự đoán: ${cat.name} (không phải thẻ nạp, e-voucher hay sữa < 24 tháng).`,
      },
      {
        state: 'pass',
        title: '4. Cộng dồn Freeship & Voucher sàn',
        desc: 'Đã kiểm chứng thực tế trên đơn thật: áp Freeship/Voucher Shop vẫn được Hoàn Nhanh 48H (tính trên giá sau giảm).',
      },
      {
        state: 'warn',
        title: '5. Quy định "Giỏ hàng trống & 01 link = 01 đơn"',
        desc: 'Chính sách HTMS MoMo KHÔNG hỗ trợ gộp nhiều shop hay hàng có sẵn trong giỏ cũ. Hãy mua riêng 1 đơn liền mạch (nếu cần gộp giỏ áp mã sàn lớn hơn, hãy chốt thẳng trên Shopee).',
      },
    ];

    return {
      key: 'real_valid',
      isRealUrl: true,
      isShortlink,
      viaShareSource,
      realUrl: cleanUrl,
      shopId: slugInfo.shopId,
      itemId: slugInfo.itemId,
      categoryName: cat.name,
      verdict: 'ok',
      verdictTitle: 'HỢP LỆ · ĐỦ ĐIỀU KIỆN HOÀN TIỀN HTMS',
      verdictDesc: isShortlink
        ? 'Link rút gọn Shopee hợp lệ! Chọn giá sản phẩm bên dưới để ước tính tiền hoàn chính xác và bấm Mở Shopee mua ngay.'
        : 'Link sản phẩm Shopee hợp lệ theo 5 quy định MoMo HTMS. Bấm Mở Shopee để bật phiên theo dõi Bước 1 ngay lập tức.',
      platform: 'Shopee',
      platformCode: 'shopee',
      platformBg: '#EE4D2D',
      sym: 'S',
      title: productTitle,
      price,
      voucherDiscount: 0,
      netPrice: price,
      estMin,
      estMax,
      estMid,
      rateMin: cat.rateMin,
      rateMax: cat.rateMax,
      rateLabel: `${(cat.rateMin * 100).toFixed(1).replace('.', ',')}% – ${(cat.rateMax * 100).toFixed(1).replace('.', ',')}% (${cat.name} · trần sàn 30.000đ)`,
      emoji: cat.emoji,
      bg: cat.bg,
      url: cleanUrl,
      fast48h: true,
      rules,
    };
  }

  const MOMO_RULES_HANDBOOK = [
    {
      num: '01',
      title: 'Không mua qua Livestream / Video',
      tag: 'Nguyên nhân mất hoàn #1',
      detail: 'Sau khi mở Shopee từ MoMo, tuyệt đối không bấm xem Shopee Live hoặc Shopee Video trước khi thanh toán vì hệ thống sẽ ghi đè cookie sang nguồn Live/Video.',
    },
    {
      num: '02',
      title: 'Không dùng giỏ hàng cũ & Không gộp nhiều đơn / nhiều shop',
      tag: 'Vi phạm hay gặp #2',
      detail: 'Chính sách HTMS MoMo quy định "Giỏ hàng trống" và "Chỉ sử dụng 01 link cho 01 đơn hàng riêng biệt". Gộp nhiều shop hoặc mua món đã bỏ sẵn vào giỏ cũ sẽ vi phạm điều kiện hoàn (0đ). Hãy lưu link vào "Danh sách Săn Sale (F1)" trên MoMo thay vì bỏ giỏ Shopee.',
    },
    {
      num: '03',
      title: 'Voucher sàn & Shop được cộng dồn (trừ mã Live/Video)',
      tag: 'Cách tính tiền hoàn',
      detail: 'Freeship, Voucher Shop và Voucher Shopee dùng chung bình thường. Tiền hoàn tính trên giá thực trả SAU khi trừ voucher & Shopee Xu (không tính phí ship).',
    },
    {
      num: '04',
      title: '01 link = 01 đơn riêng biệt · Hỗ trợ mọi phương thức thanh toán',
      tag: 'Quy định đơn hàng',
      detail: 'Mỗi lần bấm từ MoMo chỉ áp dụng cho 01 đơn hàng riêng biệt (không gộp nhiều shop). Hỗ trợ COD, SPayLater, Bank, ShopeePay (Hoàn nhanh 48H). Nếu gộp giỏ có mã giảm sàn lớn (VD: -25% đơn 1tr), F2 khuyên thẳng mua trực tiếp Shopee để giữ mã.',
    },
    {
      num: '05',
      title: 'Khi nào đơn bị loại hoặc bị thu hồi (truy thu)?',
      tag: 'Minh bạch đối soát',
      detail: 'Đơn bị hủy, từ chối nhận hàng, hoặc yêu cầu Trả hàng/Hoàn tiền (kể cả hoàn 1 phần) sẽ bị Shopee hủy hoa hồng và MoMo thu hồi khoản hoàn đã tạm ứng.',
    },
  ];

  const BRANDS_48H = [
    { name: 'Shopee', code: 'shopee', rate: 'đến 30%', bg: '#EE4D2D', sym: 'S', mvpActive: true },
    { name: 'TikTok Shop', code: 'tiktok', rate: 'đến 16.66%', bg: '#111111', sym: '♪', roadmap: 'Tháng 4–6' },
    { name: 'Lazada', code: 'lazada', rate: 'đến 35%', bg: '#0F146D', sym: 'Laz', roadmap: 'Roadmap' },
    { name: 'Beauty Box', code: 'beauty', rate: 'đến 12.6%', bg: '#1e293b', sym: 'BB', roadmap: 'Roadmap' },
    { name: 'Tiki', code: 'tiki', rate: 'đến 9%', bg: '#1A94FF', sym: 'TIKI', roadmap: 'Roadmap' },
    { name: 'Vascara', code: 'vascara', rate: 'đến 7.2%', bg: '#be185d', sym: 'V', roadmap: 'Roadmap' },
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

  function nextSlotTimestamp(hour) {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    d.setHours(hour);
    if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
    return d.getTime();
  }

  function formatCountdown(targetTs) {
    const diff = Math.max(0, Math.floor((targetTs - Date.now()) / 1000));
    if (diff <= 0) return 'ĐÃ TỚI GIỜ SĂN SALE!';
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    const pad = (x) => String(x).padStart(2, '0');
    return h > 0 ? `Còn ${pad(h)}:${pad(m)}:${pad(s)}` : `Còn ${pad(m)}:${pad(s)}`;
  }

  const INITIAL_STATE = () => ({
    demoMode: 'mvp', // 'mvp' | 'control'
    root: 'splash', // 'splash' | 'momo-home' | 'htms' | 'ecom-sim' | 'order-detail'
    htmsTab: 'home', // 'home' | 'watchlist' | 'handbook' | 'history' | 'notifs'
    f1OsTab: /iphone|ipad|ipod|mac/i.test(navigator.userAgent || '') ? 'ios' : 'android',
    selectedOrderId: null,
    histFilter: 'all',
    histQuery: '',
    hideBalance: true,
    autoTui: true,
    cartConfirmed: false,
    activeScenario: null,
    ecomVoucherApplied: true,
    ecomPayMethod: 'SPayLater',
    pushPrefs: {
      onShareReceived: true,
      onLinkOpen: true,
      onShopeeRecorded: true,
      onPayoutDone: true,
      onRejectedReason: true,
    },
    watchlist: [
      {
        id: 'wl_demo_1',
        title: 'Áo Khoác Cardigan Len Dệt Kim · Shop Mall',
        url: 'https://shopee.vn/ao-khoac-cardigan-mall-i.300.001',
        price: 300000,
        estRange: '13.500đ – 18.000đ',
        emoji: '🧥',
        bg: 'linear-gradient(135deg,#fff1f2,#fce7f3)',
        slotLabel: '20:00 Tối nay',
        remindAt: nextSlotTimestamp(20),
        notified: false,
        verdict: 'ok',
        isDemo: true,
      },
    ],
    notifications: [
      {
        id: 'n1',
        orderId: '#2612054CS2CHFK',
        type: 'ok',
        unread: true,
        time: '07/12/2026 · 09:15',
        title: '🎉 Tiền hoàn +594đ đã về Túi Thần Tài!',
        body: 'Đơn Shopee #2612054CS2CHFK đã hoàn nhanh trong 48H và tự động sinh lời 4%/năm tại Túi Thần Tài.',
      },
      {
        id: 'n2',
        orderId: '#2612054AUJX16S',
        type: 'ok',
        unread: true,
        time: '07/12/2026 · 09:14',
        title: '🎉 Tiền hoàn +1.947đ đã về Túi Thần Tài!',
        body: 'Đơn Shopee #2612054AUJX16S đã hoàn nhanh trong 48H. Chạm xem chi tiết hành trình đơn.',
      },
      {
        id: 'n3',
        orderId: '#2612089REV01',
        type: 'fail',
        unread: true,
        time: '09/12/2026 · 14:20',
        title: '⚠️ Đơn #2612089REV01 bị thu hồi hoàn tiền (-12.500đ)',
        body: 'Lý do: Shopee ghi nhận yêu cầu Trả hàng/Hoàn tiền 1 phần. Chạm để xem giải thích chi tiết & cách tra soát.',
      },
    ],
    orders: [
      {
        id: '#2612054CS2CHFK',
        title: 'Mã đơn: #2612054CS2CHFK',
        productName: 'Phonegrip Mini Giá Đỡ Điện Thoại 4cm (36.000đ)',
        sub: 'Shopee',
        platform: 'Shopee',
        platformCode: 'shopee',
        cb: 594,
        estLabel: '594đ (1,65%)',
        status: 'done',
        step: 4,
        fast48h: true,
        buyTime: '13:26 - 05/12/2026',
        payoutTime: '09:15 - 07/12/2026',
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: '13:25 · 05/12', push: 'Đã gửi thông báo bật phiên theo dõi', done: true },
          { step: 2, title: 'Shopee đã ghi nhận đơn #2612054CS2CHFK', time: '18:40 · 05/12', push: 'Đã gửi thông báo sàn ghi nhận', done: true },
          { step: 3, title: 'Đang đối soát Hoàn Nhanh 48H', time: '06/12/2026', push: null, done: true },
          { step: 4, title: 'Tiền hoàn +594đ đã về Túi Thần Tài', time: '09:15 · 07/12', push: 'Đã gửi thông báo tiền về Ví/Túi', done: true },
        ],
      },
      {
        id: '#2612054AUJX16S',
        title: 'Mã đơn: #2612054AUJX16S',
        productName: 'Sticker Cục Sạc 20W Type C (29.500đ)',
        sub: 'Shopee',
        platform: 'Shopee',
        platformCode: 'shopee',
        cb: 1947,
        estLabel: '1.947đ (6,6%)',
        status: 'done',
        step: 4,
        fast48h: true,
        buyTime: '12:51 - 05/12/2026',
        payoutTime: '09:14 - 07/12/2026',
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: '12:50 · 05/12', push: 'Đã gửi thông báo bật phiên theo dõi', done: true },
          { step: 2, title: 'Shopee đã ghi nhận đơn #2612054AUJX16S', time: '17:55 · 05/12', push: 'Đã gửi thông báo sàn ghi nhận', done: true },
          { step: 3, title: 'Đang đối soát Hoàn Nhanh 48H', time: '06/12/2026', push: null, done: true },
          { step: 4, title: 'Tiền hoàn +1.947đ đã về Túi Thần Tài', time: '09:14 · 07/12', push: 'Đã gửi thông báo tiền về Ví/Túi', done: true },
        ],
      },
      {
        id: '#2612089REV01',
        title: 'Mã đơn: #2612089REV01',
        productName: 'Áo Sơ Mi Cotton Basic · Đơn mẫu kiểm chứng A3 (250.000đ)',
        sub: 'Shopee',
        platform: 'Shopee',
        platformCode: 'shopee',
        cb: 12500,
        estLabel: '12.500đ (5%)',
        status: 'revoked',
        step: 4,
        fast48h: true,
        buyTime: '20:15 - 06/12/2026',
        payoutTime: 'Thu hồi lúc 14:20 - 09/12/2026',
        reasonTitle: 'Đơn có phát sinh Trả hàng / Hoàn tiền trên Shopee',
        reasonDetail:
          'MoMo đã tạm ứng hoàn nhanh +12.500đ sau 48h. Đến ngày 09/12, Shopee báo về đơn hàng đã bấm Trả hàng/Hoàn tiền (hoặc đổi sản phẩm) nên hoa hồng đơn bị hủy và hệ thống thu hồi lại 12.500đ.',
        reasonRule: 'Quy định Mục 5 · Chính sách Hoàn Tiền Mua Sắm MoMo × Shopee: Đơn chỉ được giữ tiền hoàn khi giao thành công và không phát sinh hủy/trả hàng.',
        reasonTip: 'Nếu bạn không bấm trả hàng/hủy đơn (nhầm lẫn từ sàn), bấm "Gửi tra soát 1 chạm" bên dưới — MoMo kiểm tra và phản hồi trong 24 giờ.',
        disputed: false,
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: '20:14 · 06/12', push: 'Đã gửi thông báo bật phiên', done: true },
          { step: 2, title: 'Shopee đã ghi nhận đơn #2612089REV01', time: '08:30 · 07/12', push: 'Đã gửi thông báo sàn ghi nhận', done: true },
          { step: 3, title: 'Đã tạm ứng Hoàn Nhanh 48H (+12.500đ)', time: '10:00 · 08/12', push: 'Đã gửi thông báo tạm ứng về Ví', done: true },
          { step: 4, title: 'Bị thu hồi (-12.500đ) · Có lý do rõ ràng', time: '14:20 · 09/12', push: 'Đã gửi thông báo kèm lý do thu hồi', fail: true },
        ],
      },
      {
        id: '#2612071REJ02',
        title: 'Mã đơn: #2612071REJ02',
        productName: 'Kem Chống Nắng 50ml · Đơn mẫu bị loại (220.000đ)',
        sub: 'Shopee',
        platform: 'Shopee',
        platformCode: 'shopee',
        cb: 0,
        estLabel: 'Dự kiến ~11.000đ',
        status: 'rejected',
        step: 2,
        fast48h: false,
        buyTime: '21:05 - 07/12/2026',
        payoutTime: 'Bị loại lúc 09:00 - 08/12/2026',
        reasonTitle: 'Đơn được đặt qua Shopee Live làm ghi đè mã theo dõi MoMo',
        reasonDetail:
          'Sau khi mở Shopee từ MoMo lúc 21:02, bạn đã bấm vào khung Shopee Live để lấy mã giảm giá live trước khi đặt hàng. Shopee ghi nhận hoa hồng cho phiên Live thay vì MoMo.',
        reasonRule: 'Quy định Mục 1 · Không nhấp vào Shopee Live hoặc Shopee Video trong lúc chốt đơn hoàn tiền.',
        reasonTip: 'Lần sau hãy dùng Thẻ kiểm tra F2 trước khi mua: nếu muốn săn mã Live, cứ mua thẳng trên Shopee để không mất công qua MoMo.',
        disputed: false,
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: '21:02 · 07/12', push: 'Đã gửi thông báo bật phiên', done: true },
          { step: 2, title: 'Shopee từ chối ghi nhận đơn (Ghi đè cookie Live)', time: '09:00 · 08/12', push: 'Đã gửi thông báo lý do bị loại', fail: true },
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
        return {
          ...INITIAL_STATE(),
          ...parsed,
          pushPrefs: { ...INITIAL_STATE().pushPrefs, ...(parsed.pushPrefs || {}) },
          root: 'splash',
          activeScenario: null,
        };
      }
    } catch (_) {}
    return INITIAL_STATE();
  }

  let S = loadState();
  window.__htmsEvents = S.logs;

  function saveState() {
    try {
      const toSave = { ...S, activeScenario: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (_) {}
  }

  function calcTotals() {
    let pending = 0;
    let done = 0;
    let fast48 = 0;
    let activeTrackingCount = 0;
    for (const o of S.orders) {
      if (o.status === 'tracking') {
        pending += o.cb;
        activeTrackingCount += 1;
      }
      if (o.status === 'done') {
        done += o.cb;
        if (o.fast48h) fast48 += o.cb;
      }
    }
    const unreadNotifs = S.notifications.filter((n) => n.unread).length;
    const watchlistCount = (S.watchlist || []).length;
    return { pending, done, fast48, total: pending + done, activeTrackingCount, unreadNotifs, watchlistCount };
  }

  /* ================= REAL F1 COUNTDOWN SCHEDULER ================= */
  setInterval(() => {
    let firedAny = false;
    (S.watchlist || []).forEach((item) => {
      if (item.remindAt && !item.notified && Date.now() >= item.remindAt) {
        item.notified = true;
        firedAny = true;
        track('f1_sale_reminder_fired', { slot: item.slotLabel });
        pushMoMoNotification(
          '⏰ Tới giờ săn sale! Mở link qua MoMo HTMS',
          `${item.title} (${item.estRange}) · Chạm để kiểm tra F2 & sang Shopee chốt đơn giữ trọn hoàn tiền!`,
          null,
          'ok',
          8000,
          true,
          item.id
        );
      }
    });
    if (firedAny) saveState();
    // Live update countdown pills if on watchlist tab
    if (S.root === 'htms' && S.htmsTab === 'watchlist') {
      document.querySelectorAll('[data-wl-cd]').forEach((el) => {
        const ts = Number(el.getAttribute('data-wl-cd'));
        if (ts) {
          el.textContent = '⏰ ' + formatCountdown(ts);
          if (ts <= Date.now()) el.classList.add('ready');
        }
      });
    }
  }, 1000);

  /* ================= ANALYTICS (ZERO PII / ZERO RAW URL) ================= */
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
    if (!S.logs.length) {
      box.innerHTML = `<div style="color:#64748b;">Chưa có sự kiện. Hãy dán link Shopee thật hoặc bấm tương tác...</div>`;
      return;
    }
    box.innerHTML = S.logs
      .slice()
      .reverse()
      .map((l) => {
        const meta = Object.entries(l)
          .filter(([k]) => !['ts', 'name'].includes(k))
          .map(([k, v]) => `${esc(k)}=${esc(v)}`)
          .join(' · ');
        return `<div class="log-row">[${esc(l.ts)}] <span class="ev-name">${esc(l.name)}</span> ${meta ? `<span style="color:#cbd5e1;">(${meta})</span>` : ''}</div>`;
      })
      .join('');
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
        ? `Đang bật <b>Màn MoMo hiện tại (Control)</b>: chỉ hiện dự kiến hoàn + mẹo khuyên tách đơn, <b>không có F2 Verify &amp; không Push F3</b> (đối chứng Test 5.1).`
        : `Đang bật <b>MVP Deal-Safe (F1 + F2 + F3)</b>: nhận Share từ Shopee (F1), verify link thật 5 quy định (F2) &amp; Push Notification thật từng mốc (F3).`;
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
    splashShieldHero: () => `
      <svg width="184" height="160" viewBox="0 0 210 180" fill="none">
        <defs>
          <linearGradient id="gBagDS" x1="30" y1="25" x2="175" y2="160" gradientUnits="userSpaceOnUse">
            <stop stop-color="#D82D8B"/>
            <stop offset="1" stop-color="#A50064"/>
          </linearGradient>
          <linearGradient id="gShield" x1="120" y1="88" x2="188" y2="160" gradientUnits="userSpaceOnUse">
            <stop stop-color="#22C55E"/>
            <stop offset="1" stop-color="#15803D"/>
          </linearGradient>
        </defs>
        <circle cx="105" cy="92" r="72" fill="rgba(255,255,255,0.55)"/>
        <path d="M74 60V46C74 30 87 17 104 17C121 17 134 30 134 46V60" stroke="#A50064" stroke-width="9" stroke-linecap="round"/>
        <rect x="46" y="54" width="116" height="100" rx="22" fill="url(#gBagDS)"/>
        <rect x="56" y="64" width="96" height="80" rx="15" fill="rgba(255,255,255,0.14)"/>
        <text x="104" y="98" text-anchor="middle" fill="#fff" font-size="15.5" font-weight="800" font-family="Be Vietnam Pro, sans-serif">DEAL-SAFE</text>
        <text x="104" y="121" text-anchor="middle" fill="#FDE047" font-size="14.5" font-weight="800" font-family="Be Vietnam Pro, sans-serif">BIẾT CHẮC</text>
        <circle cx="166" cy="136" r="23" fill="url(#gShield)" stroke="#fff" stroke-width="4"/>
        <path d="M156 136L163 143L176 129" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M32 48L36 37L40 48L51 52L40 56L36 67L32 56L21 52L32 48Z" fill="#EC4899"/>
        <path d="M174 40L177 32L180 40L188 43L180 46L177 54L174 46L166 43L174 40Z" fill="#A50064"/>
      </svg>`,
    emptyBox: () => `
      <svg width="100" height="86" viewBox="0 0 120 100" fill="none">
        <path d="M34 48C38 22 65 20 74 36" stroke="#7c3aed" stroke-width="3" stroke-dasharray="3 5" stroke-linecap="round"/>
        <text x="77" y="34" font-size="18">🦋</text>
        <polygon points="24,48 96,48 88,34 32,34" fill="#f472b6"/>
        <rect x="24" y="48" width="72" height="42" rx="6" fill="#fce7f3" stroke="#db2777" stroke-width="2.5"/>
        <rect x="48" y="56" width="24" height="7" rx="3.5" fill="#fff" stroke="#db2777" stroke-width="2"/>
      </svg>`,
  };

  /* ================= COMBINED REAL OS + IN-APP MOMO PUSH NOTIFICATION ================= */
  let toastTimer = null;
  function pushMoMoNotification(title, body, orderId = null, type = 'info', durationMs = 6800, saveToInbox = true, watchId = null) {
    // 1. Fire genuine OS Notification if granted on device!
    const sentNative = fireNativeOSNotification(title, body, orderId, 'momo-htms-' + (orderId || watchId || Date.now()));

    // 2. Persist into HTMS Notification Inbox
    if (saveToInbox) {
      S.notifications.unshift({
        id: 'n_' + Date.now(),
        orderId,
        watchId,
        type,
        unread: true,
        nativeSent: sentNative,
        time: 'Vừa xong · ' + timeHHMM(),
        title,
        body,
      });
      if (S.notifications.length > 40) S.notifications = S.notifications.slice(0, 40);
      saveState();
    }

    // 3. Render sleek iOS-style MoMo top banner inside viewport
    const el = document.getElementById('osToast');
    if (!el) return;
    const clickAction = orderId
      ? `App.openOrderDetail('${esc(orderId)}')`
      : watchId
      ? `App.openWatchlistItem('${esc(watchId)}')`
      : `App.hideOsToast()`;

    el.innerHTML = `
      <div style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;" onclick="${clickAction}">
        <div style="width:36px;height:36px;border-radius:9px;background:#a50064;color:#fff;font-weight:800;font-size:10px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;flex:none;">
          mo<br/>mo
        </div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:2px;">
            <b style="font-size:12px;color:#fff;">${esc(title)}</b>
            <span style="font-size:9.5px;color:${sentNative ? '#86efac' : 'rgba(255,255,255,0.65)'};flex:none;">${sentNative ? 'OS Push ✓' : 'now'}</span>
          </div>
          <div style="font-size:11.5px;line-height:1.38;color:rgba(255,255,255,0.92);">${esc(body)}</div>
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
    const el = document.getElementById('osToast');
    if (el) el.classList.remove('show');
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

  /* ================= SCREEN 0: SPLASH BANNER ================= */
  function renderSplash() {
    return `
      <div class="splash-screen">
        <div class="splash-top-bar">
          <div class="splash-season-pill">✨ HTMS DEAL-SAFE · LIVE PWA</div>
          <button class="splash-skip" onclick="App.dismissSplash()">Bỏ qua ✕</button>
        </div>

        <div class="splash-center">
          <div class="splash-hero-art">${SVG.splashShieldHero()}</div>
          <div class="splash-kicker">HOÀN TIỀN MUA SẮM · TIỀN THẬT VỀ VÍ</div>
          <h2 class="splash-title">Biết Chắc Trước Khi Mua<br/><span>Tiền Về Ví, Dùng Mọi Nơi!</span></h2>
          <p class="splash-sub">Chia sẻ 1 chạm từ Shopee (F1) · Kiểm tra quy định hoàn tiền link thật (F2) · Báo thông báo đẩy từng mốc (F3).</p>

          <div class="splash-partners">
            <span class="partner-dot" style="background:#EE4D2D;">S</span>
            <span style="font-size:11.5px;font-weight:700;color:#831843;padding-left:2px;">Hỗ trợ nhận Share thật từ Shopee · Cộng dồn Voucher sàn</span>
          </div>

          <div class="splash-offer-card">
            <div class="splash-offer-badge" style="background:linear-gradient(135deg,#16a34a,#15803d);">F1·F2<br/>F3 LIVE</div>
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#831843;">Trải nghiệm như sản phẩm thật</div>
              <div style="font-size:11px;color:#5b2c4b;margin-top:2px;">① Share từ Shopee nhận link + Push (F1) · ② Dán bất kỳ link Shopee để Verify (F2) · ③ Hành trình 4 bước + Thông báo thật (F3).</div>
            </div>
          </div>

          <button class="splash-cta" onclick="App.enterFromSplash()">Mở Hoàn Tiền Mua Sắm →</button>
        </div>

        <div class="splash-footer-brand">
          <div class="momo-square-logo">mo<br/>mo</div>
          <div style="font-size:11.5px;line-height:1.25;color:#3f1d38;">
            <b>Hoàn Tiền Mua Sắm</b><br/><span style="color:#d82d8b;font-weight:800;">Deal-Safe Live PWA</span>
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
      { ico: '🧾', bg: '#ccfbf1', label: 'Thanh toán hóa đơn' },
      { ico: '📱', bg: '#dbeafe', label: 'Nạp tiền điện thoại' },
      { ico: '📶', bg: '#e0e7ff', label: 'Data 4G/5G' },
      { ico: '👥', bg: '#fce7f3', label: 'Cộng đồng' },
      { ico: '💰', bg: '#fef3c7', label: 'Vay Nhanh' },
      { ico: '💳', bg: '#f3e8ff', label: 'Ví Trả Sau' },
      { ico: '🎬', bg: '#ffedd5', label: 'Mua vé xem phim' },
      { ico: '🧳', bg: '#e0f2fe', label: 'Du lịch - Đi lại' },
      { ico: SVG.htmsBag(26), bg: '#dcfce7', label: 'Hoàn Tiền Mua Sắm', highlight: true, hot: 'MỚI', action: "App.goHTMS('home')" },
      { ico: '⊞', bg: '#f3f4f6', label: 'Xem thêm dịch vụ' },
    ];

    return `
      <div class="momo-home-wrap">
        <div class="momo-scroll">
          <div class="momo-lime-header">
            <div class="momo-search-row">
              <form class="momo-search-pill" onsubmit="event.preventDefault(); App.handleHomeSearch();" style="padding:5px 12px;">
                <span>🔍</span>
                <input id="homeSearchInput" type="text" placeholder="Dán link Shopee thật để kiểm tra F2..." style="border:0;background:transparent;outline:none;font-size:12px;width:100%;font-family:inherit;" />
              </form>
              <div class="momo-hdr-icon" onclick="App.goHTMS('notifs')" style="cursor:pointer;" title="Thông báo hoàn tiền">🔔<span class="hdr-badge">${totals.unreadNotifs || ''}</span></div>
              <div class="momo-hdr-icon" onclick="App.openSplash()" style="cursor:pointer;" title="Xem lại Banner">✨</div>
            </div>

            <div class="momo-quick-4">
              <button class="q4-item"><div class="q4-box">⇥</div><span>Nạp/Rút</span></button>
              <button class="q4-item"><div class="q4-box">↙</div><span>Nhận tiền</span></button>
              <button class="q4-item"><div class="q4-box">⊞</div><span>QR Thanh toán</span></button>
              <button class="q4-item" onclick="App.goHTMS('home')"><div class="q4-box">🛍️</div><span>Hoàn tiền</span></button>
            </div>

            <div class="wallet-card">
              <div class="wallet-strip">
                <button class="eye-btn" onclick="App.toggleBalance()" title="Ẩn/hiện số dư">${S.hideBalance ? '🙈' : '👁️'}</button>

                <div class="w-col w-col-htms" onclick="App.goHTMS('history')">
                  <span class="w-new-pill">48H</span>
                  <div class="w-title">🛍️ Tiền hoàn HTMS</div>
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
              </div>

              <div class="finance-center-bar" onclick="App.goHTMS('history')" style="cursor:pointer;">
                <span>🛡️ Tiền hoàn tự động vào Túi Thần Tài (4%/năm)</span>
                <span>›</span>
              </div>
            </div>
          </div>

          <div class="home-mini-promo" onclick="App.goHTMS('home')">
            <div class="hmp-icon">🛡️</div>
            <div class="hmp-text">
              <span class="hmp-tag">HTMS DEAL-SAFE · F1 + F2 + F3</span>
              <h4>Share link từ Shopee → Kiểm tra hoàn tiền ngay</h4>
              <p>Xác thực 5 quy định MoMo trong 1 giây · Báo Push từng mốc</p>
            </div>
            <span class="hmp-go">Mở ngay</span>
          </div>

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

          <div class="momo-suggest">
            <h3>MoMo đề xuất</h3>
            <div class="suggest-row">
              <div class="sug-item" onclick="App.goHTMS('watchlist')" style="cursor:pointer;">
                <div class="sug-ico">📤</div>
                <span>Share Shopee F1</span>
              </div>
              <div class="sug-item" onclick="App.demoScenario('valid_300k')" style="cursor:pointer;">
                <div class="sug-ico">✅</div>
                <span>Kiểm tra F2</span>
              </div>
              <div class="sug-item" onclick="App.goHTMS('history')" style="cursor:pointer;">
                <div class="sug-ico">📦</div>
                <span>Hành trình F3</span>
              </div>
              <div class="sug-item" onclick="App.goHTMS('notifs')" style="cursor:pointer;">
                <div class="sug-ico">🔔</div>
                <span>Bật Push thật</span>
              </div>
            </div>
          </div>
        </div>

        <nav class="momo-bottom-nav">
          <button class="mbn-btn active">
            <span style="background:#d82d8b;color:#fff;font-size:8px;font-weight:800;padding:3px 4px;border-radius:6px;line-height:1;">mo<br/>mo</span>
            <span>MoMo</span>
          </button>
          <button class="mbn-btn mbn-htms-btn" onclick="App.goHTMS('home')">
            <span class="w-new-pill" style="top:-4px;right:6px;font-size:7.5px;">MỚI</span>
            ${SVG.htmsBag(23)}
            <span>Hoàn Tiền</span>
          </button>
          <button class="mbn-btn">
            <div class="mbn-qr-fab">⊞</div>
            <span>Quét mọi QR</span>
          </button>
          <button class="mbn-btn" onclick="App.goHTMS('history')">
            <span style="font-size:18px;">🧾</span>
            <span>Giao dịch</span>
          </button>
          <button class="mbn-btn" onclick="App.goHTMS('notifs')">
            <span style="font-size:18px;">👤</span>
            <span>Tôi</span>
          </button>
        </nav>
      </div>
    `;
  }

  /* ================= SCREEN 2: HTMS MINI-APP SHELL (EXACT 5-TAB MOMO BAR) ================= */
  function renderHTMS() {
    const totals = calcTotals();
    let body = '';
    if (S.htmsTab === 'home') body = renderHTMSHomeTab();
    if (S.htmsTab === 'watchlist') body = renderHTMSWatchlistTab();
    if (S.htmsTab === 'handbook') body = renderHTMSHandbookTab();
    if (S.htmsTab === 'history') body = renderHTMSHistoryTab();
    if (S.htmsTab === 'notifs') body = renderHTMSNotifsTab();

    return `
      <div class="htms-wrap">
        <div class="htms-scroll">${body}</div>

        <nav class="htms-bottom-nav">
          <button class="hbn-btn ${S.htmsTab === 'home' ? 'active' : ''}" onclick="App.goHTMS('home')">
            <span style="font-size:17px;">🏠</span>
            <span>Trang chủ</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'watchlist' ? 'active' : ''}" onclick="App.goHTMS('watchlist')" style="position:relative;">
            ${totals.watchlistCount ? `<span class="hbn-badge" style="background:#16a34a;">${totals.watchlistCount}</span>` : ''}
            <span style="font-size:17px;">🔖</span>
            <span>Săn sale F1</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'handbook' ? 'active' : ''}" onclick="App.goHTMS('handbook')">
            <span style="font-size:17px;">📖</span>
            <span>Sổ tay hoàn</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'history' ? 'active' : ''}" onclick="App.goHTMS('history')" style="position:relative;">
            ${totals.activeTrackingCount ? `<span class="hbn-badge">${totals.activeTrackingCount}</span>` : ''}
            <span style="font-size:17px;">🕒</span>
            <span>Lịch sử hoàn</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'notifs' ? 'active' : ''}" onclick="App.goHTMS('notifs')" style="position:relative;">
            ${totals.unreadNotifs ? `<span class="hbn-badge">${totals.unreadNotifs}</span>` : ''}
            <span style="font-size:17px;">🔔</span>
            <span>Thông báo</span>
          </button>
        </nav>
      </div>
    `;
  }

  /* ================= TAB 1: HTMS TRANG CHỦ (REAL PASTE F2 + SHARE F1 QUICK BAR) ================= */
  function renderHTMSHomeTab() {
    const totals = calcTotals();
    const isMvp = S.demoMode === 'mvp';
    const perm = getNativeNotifPermission();

    return `
      <div class="htms-mint-top">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goRoot('momo-home')">
            <span class="htms-back-circle">←</span>
            <span>Hoàn tiền mua sắm</span>
          </button>
          <div class="htms-top-tools">
            <button class="htms-tool-pill" onclick="App.toggleDemoModeMobile()" title="Đổi chế độ Control / MVP">${isMvp ? '🛡️ MVP' : '📱 Hiện tại'}</button>
            <button class="htms-tool-pill" onclick="App.goHTMS('notifs')" title="Cài đặt Push thật">${perm === 'granted' ? '🔔 ON' : '🔕 Bật Push'}</button>
          </div>
        </div>

        <div class="htms-hero-row">
          <div class="htms-hero-copy">
            <h2>${
              isMvp
                ? `Biết chắc <span class="htms-rate-chip">trước khi mua</span> · Tiền thật về Ví MoMo`
                : `Dán link mua sắm · Hoàn tiền <span class="htms-rate-chip">đến 30%</span>`
            }</h2>
          </div>
          <div style="font-size:36px;flex:none;">${isMvp ? '🛡️✨' : '🛒✨'}</div>
        </div>

        <!-- REAL PASTE LINK CARD (VERIFY ANY REAL SHOPEE URL!) -->
        <div class="htms-paste-card">
          <div class="paste-input-row">
            <span>🔗</span>
            <input id="htmsLinkInput" type="text" placeholder="Dán link Shopee thật (vn.shp.ee / shopee.vn)..." onkeydown="if(event.key==='Enter') App.handlePasteInput(false)" />
            <button class="btn-paste-pink" onclick="App.handlePasteInput(true)">📋 Dán &amp; Kiểm</button>
          </div>

          ${
            isMvp
              ? `<div style="display:flex;gap:6px;margin-top:7px;">
                  <button class="sc-chip" style="flex:1;justify-content:center;background:#fdf2f8;border-color:#f9a8d4;color:#a50064;" onclick="App.openShareSimulatorSheet()">📤 Share từ Shopee (F1)</button>
                  <button class="sc-chip" style="flex:1;justify-content:center;" onclick="App.goHTMS('watchlist')">📲 Cài nhận Share thật</button>
                </div>`
              : ''
          }

          <div style="font-size:10.5px;color:#64748b;margin-top:8px;font-weight:700;">
            ${isMvp ? 'Hoặc chọn nhanh kịch bản mẫu (Test 5.1):' : 'Chọn nhanh link mẫu Shopee (Chế độ MoMo hiện tại):'}
          </div>
          <div class="scenario-chips">
            <button class="sc-chip" onclick="App.openScenario('valid_300k')">✅ Đơn 300k + Voucher</button>
            <button class="sc-chip bad" onclick="App.openScenario('cart_1m')">🚫 Gộp giỏ 1tr · Vi phạm HTMS</button>
            <button class="sc-chip bad" onclick="App.openScenario('flash_live')">🚫 Flash Sale / Live</button>
            <button class="sc-chip bad" onclick="App.openScenario('excluded_cat')">🚫 E-Voucher loại trừ</button>
          </div>

          <div class="htms-48h-note" style="margin-top:8px;">
            ${
              isMvp
                ? '🛡️ <b>Hàng thật việc thật:</b> Dán bất kỳ link Shopee nào ở trên để F2 tự verify 5 quy định MoMo, tính hoàn &amp; mở thẳng app Shopee.'
                : '📌 Nhớ nha: mua qua livestream/video không được hoàn tiền. Hoàn nhanh 48h với mọi phương thức thanh toán.'
            }
          </div>
        </div>
      </div>

      <!-- PINK SUMMARY CARD -->
      <div class="cb-summary-card">
        <div class="cb-sum-top" onclick="App.goHTMS('history')" style="cursor:pointer;">
          <div class="cb-sum-head">
            <strong>🔍 Tổng tiền hoàn dự kiến</strong>
            <span class="cb-sum-total">${vnd(totals.total)} ›</span>
          </div>
          <div class="cb-split">
            <div class="cb-split-col">
              <small>Đang theo dõi / chờ</small>
              <b>${vnd(totals.pending)}</b>
            </div>
            <div class="cb-split-col">
              <small>Tiền đã hoàn (48H)</small>
              <b style="color:#16a34a;">${vnd(totals.done)}</b>
            </div>
          </div>
        </div>
        <div class="cb-tui-bar" onclick="App.toggleAutoTui()">
          <span>🧧 ${S.autoTui ? 'Đã bật tự động hoàn tiền về Túi (4%/năm)' : 'Bật tự động hoàn tiền về Túi Thần Tài'}</span>
          <span class="try-link">${S.autoTui ? 'Đang bật ✓' : 'Bật ngay'}</span>
        </div>
      </div>

      ${
        isMvp
          ? `<div class="htms-card" style="margin-top:10px;border-color:#fbcfe8;background:#fffafd;">
              <div class="htms-card-head">
                <h3>🔔 Hành trình đơn &amp; Push thật (F3)</h3>
                <span style="font-size:11px;color:#d82d8b;font-weight:800;cursor:pointer;" onclick="App.goHTMS('history')">Xem tất cả ›</span>
              </div>
              <p style="font-size:11.5px;color:#475569;line-height:1.42;margin-bottom:8px;">
                ${
                  perm === 'granted'
                    ? '✅ <b>Thông báo đẩy thật đã bật!</b> Mọi link Share (F1) &amp; mốc đơn (F3) sẽ bắn thông báo trực tiếp ra thiết bị của bạn.'
                    : 'Bật thông báo đẩy thật để mỗi khi nhận Share từ Shopee hoặc đơn chuyển mốc, MoMo báo ngay ra màn hình điện thoại.'
                }
              </p>
              <div style="display:flex;gap:7px;">
                ${
                  perm !== 'granted'
                    ? `<button class="btn-primary" style="padding:8px;font-size:11.5px;" onclick="App.requestNativeNotifications()">🔔 Bật Push thật ngay</button>`
                    : `<button class="btn-secondary" style="padding:8px;font-size:11.5px;" onclick="App.demoOpenTrackedOrder()">📦 Xem đơn 4 bước</button>`
                }
                <button class="btn-secondary" style="padding:8px;font-size:11.5px;background:#fef2f2;border-color:#fca5a5;color:#991b1b;" onclick="App.openOrderDetail('#2612089REV01')">⚠️ Đơn thu hồi (A3)</button>
              </div>
            </div>`
          : ''
      }

      <div style="padding:8px 14px 2px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:14px;font-weight:800;">⏱️ Hoàn nhanh chỉ trong 48H</div>
          <div style="font-size:11px;color:#64748b;">Tối ưu sâu cho Shopee · Các sàn khác theo Roadmap</div>
        </div>
      </div>

      <div class="brand-grid-3x3">
        ${BRANDS_48H.map(
          (b) => `
          <div class="brand-tile" onclick="${b.mvpActive ? `App.openScenario('valid_300k')` : `App.openRoadmapBrand('${b.name}','${b.roadmap}')`}">
            <span class="brand-48h" style="${b.mvpActive ? '' : 'background:#f1f5f9;color:#64748b;'}">${b.mvpActive ? 'LIVE' : b.roadmap}</span>
            <div class="brand-logo-box" style="background:${b.bg};">${b.sym}</div>
            <b>${b.name}</b>
            <small>Hoàn ${b.rate}</small>
          </div>
        `
        ).join('')}
      </div>
    `;
  }

  /* ================= TAB 2: F1 — SHARE 1 CHẠM TỪ SHOPEE & DANH SÁCH SĂN SALE ================= */
  function renderHTMSWatchlistTab() {
    const perm = getNativeNotifPermission();
    const shortcutPrefix = LIVE_PUBLIC_URL + '?source=ios_share&share_url=';
    const list = S.watchlist || [];

    return `
      <div class="htms-mint-top" style="padding-bottom:10px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Share 1 chạm &amp; Săn sale (F1)</span>
          </button>
          <div class="htms-top-tools">
            <button class="htms-tool-pill" onclick="App.openShareSimulatorSheet()">📤 Test Share</button>
          </div>
        </div>
      </div>

      <!-- REAL SHARE SETUP CARD (ANDROID PWA + IOS SHORTCUT) -->
      <div class="f1-setup-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span class="real-badge-pill">⚡ F1 · NHẬN SHARE THẬT TỪ APP SHOPEE</span>
          <span style="font-size:10.5px;color:#64748b;font-weight:700;">${perm === 'granted' ? '🔔 Push ON' : '🔕 Push OFF'}</span>
        </div>
        <div style="font-size:13.5px;font-weight:800;color:#831843;margin-top:6px;">
          Chia sẻ trực tiếp từ Shopee → MoMo tự nhận &amp; bắn thông báo!
        </div>
        <p style="font-size:11.5px;color:#5b2c4b;line-height:1.42;margin-top:3px;">
          Không cần copy/paste thủ công. Bấm nút <b>Chia sẻ</b> trên sản phẩm Shopee → chọn <b>MoMo HTMS</b> → nhận thông báo xác thực F2 tức thì.
        </p>

        <div class="f1-os-tabs">
          <button class="f1-os-tab ${S.f1OsTab === 'android' ? 'active' : ''}" onclick="App.setF1OsTab('android')">🤖 Android (PWA Thật)</button>
          <button class="f1-os-tab ${S.f1OsTab === 'ios' ? 'active' : ''}" onclick="App.setF1OsTab('ios')">🍎 iPhone (Phím Tắt iOS)</button>
        </div>

        ${
          S.f1OsTab === 'android'
            ? `<div class="f1-step-list">
                <div class="f1-step-row"><span class="f1-step-num">1</span><div>Mở link live bằng <b>Chrome trên Android</b> rồi bấm nút cài bên dưới (hoặc Menu ⋮ → <i>Cài đặt ứng dụng</i>).</div></div>
                <div class="f1-step-row"><span class="f1-step-num">2</span><div>Bật <b>Thông báo đẩy thật</b> để MoMo gửi thông báo ngay khi nhận link.</div></div>
                <div class="f1-step-row"><span class="f1-step-num">3</span><div>Mở <b>app Shopee thật</b> → bấm <b>Chia sẻ → Khác → chọn icon MoMo HTMS</b>! App tự nhận link, bắn thông báo &amp; mở Thẻ F2.</div></div>
              </div>
              <div style="display:flex;gap:7px;">
                <button class="btn-primary" style="padding:9px;font-size:11.5px;" onclick="App.installPWA()">
                  ${deferredInstallPrompt ? '📲 Cài MoMo HTMS ngay' : '📲 Hướng dẫn cài PWA'}
                </button>
                <button class="btn-secondary" style="padding:9px;font-size:11.5px;" onclick="App.openShareSimulatorSheet()">📤 Test nhận Share</button>
              </div>`
            : `<div class="f1-step-list">
                <div class="f1-step-row"><span class="f1-step-num">1</span><div>Do iOS Safari chưa hỗ trợ Web Share Target cho web, tạo 1 <b>Phím Tắt (Shortcuts)</b> trong 30 giây để nối thẳng từ nút Chia sẻ của Shopee!</div></div>
                <div class="f1-step-row"><span class="f1-step-num">2</span><div>Mở app <b>Phím Tắt (Shortcuts)</b> → bấm <b>+</b> → đặt tên <i>"Kiểm hoàn MoMo HTMS"</i> → bật <b>Hiển thị trong Bảng chia sẻ</b> (nhận Văn bản &amp; URL).</div></div>
                <div class="f1-step-row"><span class="f1-step-num">3</span><div>Thêm 2 thao tác: <b>① Mã hóa URL</b> (đầu vào: <i>Đầu vào phím tắt</i>) → <b>② Mở URL</b>: dán link bên dưới + ghép biến <i>URL đã mã hóa</i> vào cuối!</div></div>
                <div class="f1-step-row"><span class="f1-step-num">4</span><div>Mở <b>app Shopee thật</b> → bấm <b>Chia sẻ → Kiểm hoàn MoMo HTMS</b> → tự bắn thông báo &amp; verify F2 ngay!</div></div>
              </div>
              <div class="real-url-chip" style="margin-bottom:8px;">${esc(shortcutPrefix)}[URL_DA_MA_HOA]</div>
              <div style="display:flex;gap:7px;">
                <button class="btn-primary" style="padding:9px;font-size:11.5px;" onclick="App.copyText('${esc(shortcutPrefix)}')">📋 Copy link Phím Tắt</button>
                <button class="btn-secondary" style="padding:9px;font-size:11.5px;" onclick="App.openShareSimulatorSheet()">📤 Test nhận Share</button>
              </div>`
        }
      </div>

      <!-- F1 PRE-SALE WATCHLIST (THAY GIỎ HÀNG SHOPEE ĐỂ KHÔNG RỚT COOKIE) -->
      <div style="padding:4px 14px 6px;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:13.5px;font-weight:800;color:#111827;">🔖 Danh sách Săn Sale (${list.length})</div>
          <div style="font-size:11px;color:#64748b;">Lưu link ở đây thay vì bỏ sẵn vào giỏ Shopee để không rớt hoàn</div>
        </div>
        <button class="sc-chip" style="background:#a50064;color:#fff;border-color:#a50064;" onclick="App.openAddWatchlistSheet()">+ Thêm link</button>
      </div>

      ${
        list.length
          ? list
              .map(
                (w) => `
            <div class="wl-card">
              <div class="wl-card-top">
                <div class="wl-ico" style="background:${w.bg};">${w.emoji}</div>
                <div class="wl-meta">
                  <b>${esc(w.title)}</b>
                  <small>Ước tính hoàn: <b style="color:#16a34a;">${esc(w.estRange)}</b> · Khung: ${esc(w.slotLabel)}</small>
                  ${
                    w.remindAt
                      ? `<span class="wl-countdown ${w.remindAt <= Date.now() ? 'ready' : ''}" data-wl-cd="${w.remindAt}">⏰ ${formatCountdown(w.remindAt)}</span>`
                      : ''
                  }
                </div>
                <button onclick="App.removeWatchlistItem('${esc(w.id)}')" style="background:none;border:0;color:#94a3b8;font-size:14px;cursor:pointer;" title="Xóa">✕</button>
              </div>
              <div class="wl-actions">
                <button class="btn-primary" style="padding:7px;font-size:11px;" onclick="App.openWatchlistItem('${esc(w.id)}')">🛡️ Verify F2 &amp; Mua</button>
                <button class="btn-secondary" style="padding:7px;font-size:11px;" onclick="App.downloadICS('${esc(w.id)}')">📅 Lịch (.ics)</button>
                <button class="btn-secondary" style="padding:7px;font-size:11px;background:#fffbeb;border-color:#fcd34d;color:#92400e;" onclick="App.setQuick10sReminder('${esc(w.id)}')">⏰ Nhắc 10s</button>
              </div>
            </div>
          `
              )
              .join('')
          : `<div class="htms-card" style="text-align:center;padding:22px 14px;">
              <div style="font-size:28px;margin-bottom:6px;">🔖</div>
              <div style="font-size:13px;font-weight:800;color:#111827;">Chưa có link săn sale nào</div>
              <p style="font-size:11.5px;color:#64748b;margin:4px 0 10px;">Chia sẻ từ Shopee hoặc dán link vào đây để MoMo nhắc đúng giờ sale &amp; giữ trọn cookie.</p>
              <button class="btn-primary" onclick="App.openAddWatchlistSheet()">+ Lưu link Shopee đầu tiên</button>
            </div>`
      }
    `;
  }

  /* ================= TAB 3: SỔ TAY HOÀN ================= */
  function renderHTMSHandbookTab() {
    return `
      <div class="htms-mint-top" style="padding-bottom:10px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Sổ tay quy định hoàn tiền</span>
          </button>
        </div>
      </div>

      <div class="htms-card" style="background:#fff0f7;border-color:#f9a8d4;">
        <div style="font-size:13px;font-weight:800;color:#831843;margin-bottom:4px;">📖 Bộ quy định MoMo HTMS × Shopee (Engine F2)</div>
        <p style="font-size:11.5px;color:#5b2c4b;line-height:1.45;">
          Thay vì bắt người dùng tự đoán luật trên Threads/Facebook, <b>Thẻ kiểm tra F2</b> tự động phân tích link Shopee thật bạn dán/share theo đúng 5 quy định này trước khi mở app Shopee.
        </p>
      </div>

      ${MOMO_RULES_HANDBOOK.map(
        (r) => `
        <div class="htms-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-size:10px;font-weight:800;color:#a50064;background:#fce7f3;padding:2px 7px;border-radius:99px;">QUY ĐỊNH ${r.num}</span>
            <span style="font-size:10px;font-weight:700;color:#64748b;">${r.tag}</span>
          </div>
          <div style="font-size:13px;font-weight:800;color:#111827;margin-bottom:4px;">${r.title}</div>
          <p style="font-size:11.8px;color:#475569;line-height:1.45;">${r.detail}</p>
        </div>
      `
      ).join('')}
    `;
  }

  /* ================= TAB 4: LỊCH SỬ HOÀN TIỀN (F3) ================= */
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
      { id: 'tracking', label: isMvp ? 'Đang theo dõi' : 'Chờ xác nhận' },
      { id: 'done', label: 'Đã hoàn' },
      { id: 'rejected', label: 'Bị loại / Thu hồi' },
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
            <button class="htms-tool-pill" onclick="App.goHTMS('notifs')">🔔 ${totals.unreadNotifs}</button>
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
              <div style="display:flex;justify-content:space-between;margin-bottom:5px;">
                <span style="color:#475569;">Đang theo dõi / chờ xác nhận</span>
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
          <div class="cb-tui-bar" onclick="App.toggleAutoTui()">
            <span>🧧 ${S.autoTui ? 'Đã bật tự động hoàn tiền về Túi' : 'Bật tự động hoàn tiền về Túi'}</span>
            <span class="try-link">Cài đặt</span>
          </div>
        </div>
      </div>

      <div style="padding:10px 14px 2px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:14px;font-weight:800;">Lịch sử hoàn tiền ⓘ</span>
        ${isMvp ? `<span style="font-size:10.5px;color:#16a34a;font-weight:700;">🔔 Push F3: Đang bật</span>` : `<span style="font-size:10.5px;color:#64748b;">Chế độ hiện tại</span>`}
      </div>

      <div class="hist-search-box">
        <span>🔍</span>
        <input id="histSearchInput" type="text" value="${esc(S.histQuery)}" placeholder="Nhập mã đơn hàng để tìm kiếm" oninput="App.setHistQuery(this.value)" />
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
                const stMeta =
                  o.status === 'done'
                    ? { color: '#16a34a', text: 'ĐÃ HOÀN', sign: '+' }
                    : o.status === 'revoked'
                    ? { color: '#dc2626', text: 'BỊ THU HỒI', sign: '-' }
                    : o.status === 'rejected'
                    ? { color: '#dc2626', text: 'BỊ LOẠI', sign: '' }
                    : o.step === 1
                    ? { color: '#a50064', text: 'ĐÃ MỞ LINK ✅', sign: '~' }
                    : o.step === 2
                    ? { color: '#d97706', text: 'SÀN ĐÃ GHI NHẬN', sign: '~' }
                    : { color: '#0284c7', text: 'CHỜ ĐỐI SOÁT', sign: '~' };

                return `
                  <div class="hist-order-row" onclick="App.openOrderDetail('${esc(o.id)}')">
                    <div class="hist-order-ico" style="background:#fff7ed;color:#ee4d2d;font-weight:800;font-size:16px;">S</div>
                    <div class="hist-order-mid">
                      <b>${esc(o.title)} ${o.sourceUrl ? '<span style="font-size:9px;background:#dcfce7;color:#15803d;padding:1px 5px;border-radius:99px;">Link thật</span>' : ''}</b>
                      <small>${esc(o.sub)} | ${esc(o.buyTime)}</small>
                      <small style="color:#334155;font-weight:600;margin-top:2px;">${esc(o.productName)}</small>
                      ${
                        o.status === 'revoked' || o.status === 'rejected'
                          ? `<span class="hist-48h-pill" style="background:#fef2f2;color:#b91c1c;">⚠️ Có giải thích lý do ›</span>`
                          : o.status === 'tracking'
                          ? `<span class="hist-48h-pill" style="background:#fdf2f8;color:#a50064;">📍 Bước ${o.step}/4 · Chạm xem &amp; gửi Push ›</span>`
                          : o.fast48h
                          ? `<span class="hist-48h-pill">⚡ Hoàn nhanh 48h với MoMo</span>`
                          : ''
                      }
                    </div>
                    <div class="hist-order-right">
                      <b style="${o.status === 'revoked' ? 'color:#dc2626;' : ''}">${stMeta.sign}${vnd(o.cb)}</b>
                      <span class="hist-status-txt" style="color:${stMeta.color};">${stMeta.text}</span>
                    </div>
                  </div>
                `;
              })
              .join('')
          : `<div class="hist-empty">
              ${SVG.emptyBox()}
              <div style="font-size:13.5px;font-weight:700;color:#1f2937;margin-top:8px;">Bạn chưa có giao dịch</div>
              <div style="font-size:11.5px;color:#64748b;margin-top:3px;">${
                !isMvp && S.histFilter === 'tracking'
                  ? 'Ở bản MoMo hiện tại, đơn vừa đặt chưa hiện ngay trong 48h đầu nên dễ gây nghi ngờ!'
                  : 'Các đơn hàng thuộc mục này sẽ hiển thị tại đây.'
              }</div>
            </div>`
      }
    `;
  }

  /* ================= TAB 5: TRUNG TÂM THÔNG BÁO HOÀN TIỀN (REAL OS PUSH CENTER) ================= */
  function renderHTMSNotifsTab() {
    const perm = getNativeNotifPermission();
    const permCard =
      perm === 'granted'
        ? `<div class="os-perm-banner">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <b style="font-size:12.5px;color:#15803d;">✅ Thông báo đẩy THẬT trên thiết bị đang BẬT</b>
              <span style="font-size:10px;background:#dcfce7;color:#15803d;padding:2px 7px;border-radius:99px;font-weight:800;">LIVE OS</span>
            </div>
            <div style="font-size:11.2px;color:#166534;line-height:1.4;">
              Khi nhận link Share từ Shopee (F1), tới giờ săn sale, hoặc đơn chuyển mốc (F3), thiết bị sẽ hiển thị thông báo hệ thống thật.
            </div>
            <button class="btn-primary" style="background:#16a34a;padding:8.5px;font-size:11.5px;" onclick="App.testNativeNotification()">🚀 Gửi thử thông báo thật ra máy ngay</button>
          </div>`
        : perm === 'denied'
        ? `<div class="os-perm-banner blocked">
            <b style="font-size:12.5px;color:#b91c1c;">🔕 Trình duyệt đang chặn thông báo đẩy</b>
            <div style="font-size:11.2px;color:#7f1d1d;line-height:1.4;">
              Hãy vào <b>Cài đặt trình duyệt / Quyền trang web → Thông báo → Cho phép</b> để nhận Push hệ thống thật (trong app vẫn hiển thị banner MoMo).
            </div>
          </div>`
        : `<div class="os-perm-banner warn">
            <b style="font-size:12.5px;color:#92400e;">🔔 Bật Thông báo đẩy THẬT trên điện thoại / máy tính</b>
            <div style="font-size:11.2px;color:#78350f;line-height:1.4;">
              Cho phép trình duyệt gửi thông báo hệ thống (iOS 16.4+ cần thêm vào Màn hình chính) để nhận tin tức thì khi share link từ Shopee hoặc khi tiền hoàn về Ví!
            </div>
            <button class="btn-primary" style="padding:9px;font-size:12px;" onclick="App.requestNativeNotifications()">🔔 Cho phép gửi Thông báo thật</button>
          </div>`;

    return `
      <div class="history-pink-top" style="padding-bottom:10px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Thông báo hoàn tiền (F3)</span>
          </button>
          <div class="htms-top-tools">
            <button class="htms-tool-pill" onclick="App.markAllNotifsRead()">Đã đọc hết</button>
          </div>
        </div>
      </div>

      ${permCard}

      <div class="htms-card" style="margin-top:8px;">
        <div class="htms-card-head">
          <h3>🔔 Kênh Push HTMS riêng theo từng bước</h3>
        </div>
        <p style="font-size:11px;color:#64748b;line-height:1.4;margin-bottom:6px;">
          Tách riêng khỏi thông báo khuyến mãi chung để bạn <b>không bao giờ bỏ lỡ</b> link vừa share hay tiền hoàn về Ví.
        </p>

        <div class="notif-toggle-row">
          <div><b>0. Khi nhận link Share từ Shopee (F1)</b><div style="font-size:10.5px;color:#64748b;">Báo kết quả verify &amp; nhắc mở Thẻ F2 ngay</div></div>
          <button class="switch-pill ${S.pushPrefs.onShareReceived ? 'on' : ''}" onclick="App.togglePushPref('onShareReceived')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>1. Khi vừa mở link Shopee</b><div style="font-size:10.5px;color:#64748b;">Xác nhận phiên theo dõi đã bật (xóa 48h trống)</div></div>
          <button class="switch-pill ${S.pushPrefs.onLinkOpen ? 'on' : ''}" onclick="App.togglePushPref('onLinkOpen')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>2. Khi Shopee ghi nhận đơn (≤48h)</b><div style="font-size:10.5px;color:#64748b;">Báo ngay mã đơn &amp; số tiền dự kiến hoàn</div></div>
          <button class="switch-pill ${S.pushPrefs.onShopeeRecorded ? 'on' : ''}" onclick="App.togglePushPref('onShopeeRecorded')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>3. Khi tiền hoàn đã về Ví / Túi Thần Tài</b><div style="font-size:10.5px;color:#64748b;">Giải quyết tình trạng tiền về 48H mà user không hay biết</div></div>
          <button class="switch-pill ${S.pushPrefs.onPayoutDone ? 'on' : ''}" onclick="App.togglePushPref('onPayoutDone')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>4. Khi đơn bị loại hoặc bị thu hồi</b><div style="font-size:10.5px;color:#64748b;">Báo kèm lý do cụ thể &amp; nút tra soát 1 chạm</div></div>
          <button class="switch-pill ${S.pushPrefs.onRejectedReason ? 'on' : ''}" onclick="App.togglePushPref('onRejectedReason')"></button>
        </div>
      </div>

      <div style="padding:6px 14px 6px;font-size:13px;font-weight:800;color:#111827;">Hộp thư thông báo HTMS (${S.notifications.length})</div>
      <div style="padding:0 14px 18px;">
        ${S.notifications
          .map(
            (n) => `
          <div class="notif-feed-item ${n.unread ? 'unread' : ''} ${esc(n.type)}" onclick="${n.orderId ? `App.openOrderDetail('${esc(n.orderId)}')` : n.watchId ? `App.openWatchlistItem('${esc(n.watchId)}')` : ''}">
            <b>${esc(n.title)}</b>
            <p>${esc(n.body)}</p>
            <small>${esc(n.time)} ${n.nativeSent ? '· OS Push ✓' : ''} ${n.orderId ? '· Chạm xem đơn ›' : n.watchId ? '· Chạm mở F2 ›' : ''}</small>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  /* ================= SCREEN 4 & 5: CHI TIẾT HÀNH TRÌNH ĐƠN F3 ================= */
  function renderOrderDetail() {
    const o = S.orders.find((x) => x.id === S.selectedOrderId) || S.orders[0];
    if (!o) return renderHTMS();

    const isFail = o.status === 'revoked' || o.status === 'rejected';
    const stPillBg =
      o.status === 'done'
        ? '#dcfce7;color:#16a34a'
        : isFail
        ? '#fee2e2;color:#dc2626'
        : '#fce7f3;color:#a50064';
    const stLabel =
      o.status === 'done'
        ? 'Đã hoàn về Ví'
        : o.status === 'revoked'
        ? 'Bị thu hồi'
        : o.status === 'rejected'
        ? 'Bị loại'
        : o.step === 1
        ? 'Bước 1 · Đã mở link'
        : o.step === 2
        ? 'Bước 2 · Sàn đã ghi nhận'
        : 'Bước 3 · Chờ đối soát';

    const stepLabels = ['Đã mở link', 'Sàn ghi nhận', 'Chờ đối soát', isFail ? (o.status === 'revoked' ? 'Bị thu hồi' : 'Bị loại') : 'Đã về Ví'];

    return `
      <div class="htms-wrap">
        <div class="htms-scroll" style="padding-bottom:36px;">
          <div class="history-pink-top">
            <div class="htms-nav-bar">
              <button class="htms-back" onclick="App.goHTMS('history')">
                <span class="htms-back-circle">←</span>
                <span>Hành trình đơn hàng (F3)</span>
              </button>
              <div class="htms-top-tools">
                <button class="htms-tool-pill" onclick="App.goHTMS('notifs')">🔔</button>
                <button class="htms-tool-pill" onclick="App.goRoot('momo-home')">🏠</button>
              </div>
            </div>
          </div>

          <div class="htms-card" style="margin-top:4px;">
            <div style="display:flex;align-items:center;gap:11px;padding-bottom:10px;border-bottom:1px solid #f1f5f9;">
              <div class="hist-order-ico" style="background:#EE4D2D;color:#fff;font-weight:800;">S</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:11.5px;color:#475569;font-weight:600;">${esc(o.productName)}</div>
                <div style="font-size:19px;font-weight:800;color:${o.status === 'revoked' ? '#dc2626' : '#111827'};margin-top:2px;">
                  ${o.status === 'revoked' ? '-' : o.status === 'done' ? '+' : '~'}${vnd(o.cb)}
                </div>
              </div>
            </div>

            <div class="detail-row">
              <span class="lbl">Trạng thái hiện tại</span>
              <span style="padding:3px 10px;border-radius:99px;font-size:11px;font-weight:800;background:${stPillBg};">${stLabel}</span>
            </div>
            <div class="detail-row">
              <span class="lbl">Mức hoàn ước tính</span>
              <b>${esc(o.estLabel || vnd(o.cb))}</b>
            </div>
            <div class="detail-row">
              <span class="lbl">Thời gian mở link / đặt</span>
              <b>${esc(o.buyTime)}</b>
            </div>
            <div class="detail-row">
              <span class="lbl">Mã đơn / Phiên</span>
              <b style="cursor:pointer;" onclick="App.copyText('${esc(o.id)}')">${esc(o.id)} 📋</b>
            </div>
            ${
              o.sourceUrl
                ? `<div class="detail-row">
                    <span class="lbl">Link Shopee gốc</span>
                    <a href="${esc(o.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="color:#d82d8b;font-weight:700;font-size:11.5px;text-decoration:none;">Mở lại Shopee ↗</a>
                  </div>`
                : ''
            }
            <div class="detail-row">
              <span class="lbl">Đích nhận tiền</span>
              <b><span style="background:#a50064;color:#fff;font-size:8px;padding:2px 4px;border-radius:4px;">momo</span> ${S.autoTui ? 'Túi Thần Tài (4%/năm)' : 'Ví MoMo'}</b>
            </div>
          </div>

          <div class="htms-card">
            <div style="font-size:13.5px;font-weight:800;color:#111827;margin-bottom:4px;">📍 Hành trình đối soát 4 bước (F3)</div>
            <div class="h-stepper-4">
              ${stepLabels
                .map((lbl, idx) => {
                  const n = idx + 1;
                  let cls = '';
                  if (isFail && n === o.step) cls = 'fail';
                  else if (n < o.step || (o.status === 'done' && n === 4)) cls = 'done';
                  else if (n === o.step) cls = 'active';
                  return `
                    <div class="h-step-4 ${cls}">
                      <div class="h-step-num">${cls === 'done' ? '✓' : cls === 'fail' ? '!' : n}</div>
                      <small>${lbl}</small>
                    </div>
                  `;
                })
                .join('')}
            </div>

            <div class="v-timeline">
              ${(o.timeline || [])
                .map(
                  (t) => `
                <div class="v-tl-item ${t.fail ? 'fail' : t.done ? 'done' : 'active'}">
                  <div class="v-tl-dot">${t.fail ? '!' : t.done ? '✓' : '•'}</div>
                  <div class="v-tl-body">
                    <b>${esc(t.title)}</b>
                    <small>${esc(t.time)}</small>
                    ${t.push ? `<div><span class="v-push-tag">🔔 ${esc(t.push)}</span></div>` : ''}
                  </div>
                </div>
              `
                )
                .join('')}
            </div>

            ${
              isFail
                ? `<div class="reason-alert-box">
                    <h4>⚠️ Vì sao đơn này ${o.status === 'revoked' ? 'bị thu hồi' : 'bị loại'}?</h4>
                    <p><b>${esc(o.reasonTitle)}</b></p>
                    <p>${esc(o.reasonDetail)}</p>
                    <div class="reason-rule-cite">
                      <b>📜 Căn cứ quy định:</b> ${esc(o.reasonRule)}<br/>
                      <b>💡 Lưu ý:</b> ${esc(o.reasonTip)}
                    </div>
                    <div style="display:flex;gap:8px;margin-top:10px;">
                      <button class="btn-primary" style="padding:9px;font-size:11.5px;background:${o.disputed ? '#16a34a' : '#b91c1c'};" onclick="App.disputeOrder('${esc(o.id)}')">
                        ${o.disputed ? '✓ Đã gửi tra soát (phản hồi ≤24h)' : '📩 Gửi tra soát 1 chạm'}
                      </button>
                      <button class="btn-secondary" style="padding:9px;font-size:11.5px;width:auto;" onclick="App.goHTMS('handbook')">Xem quy định</button>
                    </div>
                  </div>`
                : ''
            }

            ${
              o.status === 'tracking'
                ? `<div style="margin-top:12px;padding-top:10px;border-top:1px dashed #e2e8f0;">
                    <div style="font-size:11px;font-weight:800;color:#a50064;margin-bottom:7px;">🧪 Chuyển mốc trạng thái &amp; Bắn Thông báo đẩy thật (F3):</div>
                    <div style="display:flex;flex-direction:column;gap:7px;">
                      ${
                        o.step < 4
                          ? `<button class="btn-primary" style="padding:10px;font-size:12px;" onclick="App.advanceOrderStep('${esc(o.id)}')">
                              ⏩ ${
                                o.step === 1
                                  ? 'Bước 2: Shopee ghi nhận đơn (≤48h) + Gửi Push'
                                  : o.step === 2
                                  ? 'Bước 3: Chuyển Chờ đối soát Hoàn Nhanh 48H'
                                  : 'Bước 4: Tiền hoàn về Túi Thần Tài + Gửi Push 🎉'
                              }
                            </button>`
                          : ''
                      }
                      <button class="btn-secondary" style="padding:9px;font-size:11.5px;background:#fef2f2;border-color:#fca5a5;color:#991b1b;" onclick="App.simulateRevokeOrder('${esc(o.id)}')">
                        ⚠️ Mô phỏng đơn bị thu hồi có lý do (Test A3) + Gửi Push
                      </button>
                    </div>
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ================= SCREEN 3: SHOPEE CHECKOUT MÔ PHỎNG ================= */
  function renderEcomSim() {
    const sc = S.activeScenario || SCENARIOS.valid_300k;
    const finalPrice = S.ecomVoucherApplied ? sc.netPrice : sc.price;
    const estShown = sc.verdict === 'no' ? 0 : sc.estMid;

    return `
      <div class="ecom-wrap">
        <div class="ecom-top-bar shopee">
          <button style="background:rgba(255,255,255,0.22);border:0;color:#fff;border-radius:99px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;" onclick="App.goHTMS('home')">
            ← MoMo
          </button>
          <span style="font-size:13px;font-weight:800;color:#fff;">Shopee · Thanh toán (Mô phỏng)</span>
          <span style="font-size:10px;background:rgba(255,255,255,0.2);padding:3px 7px;border-radius:99px;color:#fff;font-weight:700;">Demo</span>
        </div>

        <div class="ecom-body">
          <div style="background:#fff;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #f1f5f9;">
            <div style="display:flex;gap:10px;align-items:center;">
              <div style="width:62px;height:62px;border-radius:12px;background:${sc.bg};display:flex;align-items:center;justify-content:center;font-size:32px;flex:none;">${sc.emoji}</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:12.5px;font-weight:700;color:#111827;line-height:1.35;">${esc(sc.title)}</div>
                <div style="font-size:14px;font-weight:800;color:#ee4d2d;margin-top:4px;">${vnd(sc.price)}</div>
              </div>
            </div>
          </div>

          <div style="background:#fff;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #f1f5f9;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <b style="font-size:12.5px;color:#111827;">🎟️ Shopee Voucher &amp; Freeship</b>
              <button class="pill-btn ${S.ecomVoucherApplied ? 'active' : ''}" style="${S.ecomVoucherApplied ? 'background:#ee4d2d;border-color:#ee4d2d;' : ''}" onclick="App.toggleEcomVoucher()">
                ${S.ecomVoucherApplied ? `Đã áp -${vnd(sc.voucherDiscount)}` : 'Áp mã giảm'}
              </button>
            </div>
            <div style="font-size:11px;color:#16a34a;font-weight:600;">
              ✓ Cộng dồn được với hoàn tiền MoMo (tính hoàn trên giá sau giảm ${vnd(finalPrice)}).
            </div>
          </div>

          <div style="background:#fff;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #f1f5f9;">
            <div style="font-size:12.5px;font-weight:800;margin-bottom:8px;">💳 Phương thức thanh toán (đều được hoàn)</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${['SPayLater', 'Ngân hàng liên kết', 'COD tiền mặt']
                .map(
                  (m) => `<button class="pill-btn ${S.ecomPayMethod === m ? 'active' : ''}" style="${S.ecomPayMethod === m ? 'background:#ee4d2d;border-color:#ee4d2d;' : ''}" onclick="App.setEcomPay('${m}')">${m}</button>`
                )
                .join('')}
            </div>
          </div>

          ${
            S.demoMode === 'mvp'
              ? `<div style="background:#ecfdf5;border:1px solid #86efac;border-radius:12px;padding:10px 12px;font-size:11.5px;color:#14532d;line-height:1.45;">
                  <b>🛡️ Phiên MoMo Deal-Safe đã lưu (F3):</b><br/>
                  Đơn của bạn đã tạo trạng thái <i>"Bước 1 · Đã mở link ✅"</i> trên MoMo. Sau khi bấm <b>Đặt hàng</b>, bạn sẽ xem trực tiếp hành trình 4 bước và nhận thông báo đẩy theo từng mốc!
                </div>`
              : `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;font-size:11.5px;color:#64748b;line-height:1.45;">
                  <i>(Chế độ MoMo hiện tại: không có chỉ báo tracking trên trang thanh toán; đặt xong tab Chờ xác nhận vẫn trống rỗng tới 48h.)</i>
                </div>`
          }
        </div>

        <div class="ecom-footer" style="flex-direction:column;gap:6px;">
          <div style="width:100%;display:flex;justify-content:space-between;font-size:12px;">
            <span style="color:#64748b;">Tổng thanh toán:</span>
            <b style="font-size:15px;color:#ee4d2d;">${vnd(finalPrice)}</b>
          </div>
          <button class="btn-primary" style="background:#ee4d2d;padding:12px;font-size:13.5px;" onclick="App.completeShopeeOrder(${estShown})">
            Đặt hàng ngay ${estShown > 0 ? `· Theo dõi hoàn ~${vnd(estShown)}` : ''}
          </button>
        </div>
      </div>
    `;
  }

  /* ================= F2 SHEET: REAL VERIFIER + CONTROL vs MVP ================= */
  function openF2CheckSheet(sc) {
    S.activeScenario = sc;
    S.cartConfirmed = false;
    track('f2_precheck_opened', {
      scenario: sc.key,
      is_real_url: !!sc.isRealUrl,
      via_share: !!sc.viaShareSource,
      verdict: sc.verdict,
      mode: S.demoMode,
    });

    // CONTROL MODE (Test 5.1 Baseline)
    if (S.demoMode === 'control') {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span style="font-size:10px;font-weight:800;background:#f1f5f9;color:#475569;padding:3px 7px;border-radius:6px;">MÀN MOMO HIỆN TẠI</span>
          <h3 style="font-size:14.5px;font-weight:800;">Dán link sản phẩm</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
        </div>

        <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
          <div style="width:60px;height:60px;border-radius:14px;background:${sc.bg};display:flex;align-items:center;justify-content:center;font-size:30px;flex:none;">${sc.emoji}</div>
          <div>
            <div style="font-size:13px;font-weight:800;line-height:1.35;">${esc(sc.title)}</div>
            <div style="margin-top:4px;font-size:13px;">
              <b style="color:#d82d8b;">${vnd(sc.price)}</b>
              <span style="color:#475569;font-size:12px;"> · Dự kiến hoàn <b style="color:#16a34a;">${vnd(sc.estMid || 1914)}</b></span>
            </div>
          </div>
        </div>

        <div class="tips-accordion">
          <div style="padding:8px 0;font-size:12px;font-weight:700;">ⓘ Mẹo ghi nhận tiền hoàn</div>
          <div class="tips-acc-body">
            • <b>Không thêm sẵn sản phẩm vào giỏ hàng:</b> Chỉ thêm và thanh toán sau khi nhấn "Mua ngay" từ MoMo.<br/>
            • <b>Không mua qua Livestream/Video.</b><br/>
            • <b>Mẹo nhỏ:</b> Hãy tách thành nhiều đơn hàng để tối ưu hóa số tiền hoàn được nhận.
          </div>
        </div>

        <button class="btn-primary" style="padding:12px;font-size:14px;" onclick="App.proceedToShopee()">Mua ngay</button>
      `);
      return;
    }

    // MVP MODE: FULL F2 DEAL-SAFE REAL VERIFIER CARD!
    const vIcon = sc.verdict === 'ok' ? '✅' : sc.verdict === 'warn' ? '⚠️' : '🚫';
    const estRangeText =
      sc.verdict === 'no' ? '0đ (Không hoàn)' : `${vnd(sc.estMin)} – ${vnd(sc.estMax)}`;

    const priceBarHtml =
      sc.isRealUrl && sc.verdict !== 'no'
        ? `<div class="price-quick-bar">
            <span style="font-size:10.5px;color:#64748b;font-weight:700;">Giá dự kiến:</span>
            ${[50000, 150000, 300000, 500000, 1000000]
              .map(
                (p) =>
                  `<button class="price-chip ${sc.price === p ? 'active' : ''}" onclick="App.updateRealPrice(${p})">${p >= 1000000 ? '1tr' : p / 1000 + 'k'}</button>`
              )
              .join('')}
            <input class="price-input-mini" type="number" min="1000" step="10000" value="${sc.price}" placeholder="Nhập giá" onchange="App.updateRealPrice(this.value)" />
          </div>`
        : '';

    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
          <span style="font-size:10px;font-weight:800;background:#fce7f3;color:#a50064;padding:3px 8px;border-radius:99px;">🛡️ F2 · VERIFY QUY ĐỊNH</span>
          ${sc.viaShareSource ? `<span class="real-badge-pill">📤 Nhận từ Share Shopee</span>` : sc.isRealUrl ? `<span class="real-badge-pill">🔗 Link thật</span>` : ''}
        </div>
        <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
      </div>

      <!-- Product Mini Row -->
      <div style="display:flex;gap:10px;align-items:center;margin-bottom:9px;">
        <div style="width:52px;height:52px;border-radius:13px;background:${sc.bg};display:flex;align-items:center;justify-content:center;font-size:26px;flex:none;border:1px solid #f1f5f9;">${sc.emoji}</div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:12.5px;font-weight:800;color:#111827;line-height:1.3;">${esc(sc.title)}</div>
          <div style="font-size:11.5px;color:#64748b;margin-top:2px;">
            ${sc.price ? `Giá: <b style="color:#111827;">${vnd(sc.price)}</b>` : esc(sc.platform)}
            ${sc.voucherDiscount ? ` · Sau voucher: <b style="color:#ee4d2d;">${vnd(sc.netPrice)}</b>` : ''}
          </div>
          ${sc.realUrl ? `<div class="real-url-chip">${esc(sc.realUrl)}</div>` : ''}
        </div>
      </div>

      <!-- 1. Instant Verdict Banner -->
      <div class="f2-verdict ${sc.verdict}">
        <span class="f2-v-ico">${vIcon}</span>
        <div>
          <b>${esc(sc.verdictTitle)}</b>
          <p>${esc(sc.verdictDesc)}</p>
        </div>
      </div>

      <!-- 2. Transparent Estimate Range Box (+ Interactive Price Adjuster for Real URLs) -->
      <div class="f2-est-box">
        <div class="f2-est-row">
          <span style="font-size:12px;font-weight:700;color:#475569;">Hoàn tiền ước tính về Ví MoMo:</span>
          <span class="f2-est-amt ${sc.verdict === 'no' ? 'no' : ''}">${estRangeText}</span>
        </div>
        <div class="f2-est-note">
          ${esc(sc.rateLabel)} · Số tiền trước khi mua là <b>ước tính</b>, thực nhận tính theo giá sau voucher trên Shopee.
        </div>
        ${priceBarHtml}
      </div>

      <!-- 3. Verify against Real MoMo HTMS Rules -->
      <div class="f2-rules-card">
        <div class="f2-rules-head">
          <span>📋 Kiểm tra theo quy định MoMo HTMS</span>
          <span style="font-size:10px;color:#15803d;font-weight:700;">${sc.isRealUrl ? 'Phân tích URL thật ✓' : 'Tự động'}</span>
        </div>
        ${sc.rules
          .map(
            (r) => `
          <div class="f2-rule-item">
            <span class="f2-rule-dot ${r.state}">${r.state === 'pass' ? '✓' : r.state === 'warn' ? '!' : '✕'}</span>
            <div><b>${esc(r.title)}:</b> ${esc(r.desc)}</div>
          </div>
        `
          )
          .join('')}
      </div>

      <!-- 4. Interactive Cart Safety Check -->
      ${
        sc.verdict !== 'no'
          ? `<div class="f2-confirm-check" id="cartConfirmBox" onclick="App.toggleCartConfirm()">
              <span id="cartConfirmIco" style="font-size:15px;">⬜</span>
              <span>Tôi xác nhận <b>món này chưa thêm sẵn vào giỏ Shopee</b> (hoặc sẽ xóa và thêm lại sau khi mở từ MoMo).</span>
            </div>`
          : ''
      }

      <!-- 5. Honest Deal-Safe CTAs (Real Shopee Launch + Save F1 Watchlist + Sim Demo) -->
      ${
        sc.verdict === 'no'
          ? `${
              sc.realUrl
                ? `<button class="btn-primary" style="background:#1f2937;padding:11.5px;font-size:12.5px;" onclick="App.openDirectExternalShopee()">
                    Mở thẳng Shopee để giữ giá sale ↗
                  </button>`
                : `<button class="btn-primary" style="background:#1f2937;padding:11.5px;font-size:12.5px;" onclick="App.chooseDirectShopee()">
                    Chốt thẳng trên Shopee để giữ giá sale →
                  </button>`
            }
            <button class="btn-secondary" style="margin-top:7px;padding:9px;font-size:11.5px;" onclick="App.closeSheet()">
              Kiểm tra link sản phẩm khác
            </button>`
          : `${
              sc.isRealUrl
                ? `<button class="btn-primary" style="padding:12px;font-size:13px;" onclick="App.openRealShopeeAndTrack()">
                    🛡️ Mở Shopee mua ngay (Link thật) ↗
                  </button>
                  <div style="display:flex;gap:7px;margin-top:7px;">
                    <button class="btn-secondary" style="padding:8.5px;font-size:11px;background:#fdf2f8;border-color:#f9a8d4;color:#a50064;" onclick="App.saveActiveToWatchlist()">🔖 Lưu Săn Sale (F1)</button>
                    <button class="btn-secondary" style="padding:8.5px;font-size:11px;" onclick="App.proceedToShopee()">🧪 Mua mô phỏng</button>
                  </div>`
                : `<button class="btn-primary" style="padding:12px;font-size:13px;" onclick="App.proceedToShopee()">
                    🛡️ Mở Shopee &amp; Bật theo dõi F3 →
                  </button>
                  <div style="display:flex;gap:7px;margin-top:7px;">
                    <button class="btn-secondary" style="padding:8.5px;font-size:11px;background:#fdf2f8;border-color:#f9a8d4;color:#a50064;" onclick="App.saveActiveToWatchlist()">🔖 Lưu Săn Sale (F1)</button>
                    <button class="btn-secondary" style="padding:8.5px;font-size:11px;" onclick="App.chooseDirectShopee()">Mua thẳng Shopee</button>
                  </div>`
            }`
      }
    `);
  }

  /* ================= INCOMING REAL SHARE HANDLER (F1) ================= */
  function handleIncomingSharePayload(rawShareText, sourceLabel = 'shopee_share') {
    const sc = verifyRealShopeeInput(rawShareText, null, sourceLabel);
    S.root = 'htms';
    S.htmsTab = 'home';
    track('f1_share_received', { source: sourceLabel, verdict: sc.verdict, is_real: !!sc.isRealUrl });
    render();
    openF2CheckSheet(sc);

    if (S.pushPrefs.onShareReceived) {
      if (sc.verdict === 'no') {
        pushMoMoNotification(
          '⚠️ Cảnh báo từ MoMo HTMS (F1 Share)',
          `${sc.verdictTitle} — Chạm xem lý do chi tiết trước khi mua để không mất ưu đãi sàn!`,
          null,
          'fail',
          7500,
          true
        );
      } else {
        pushMoMoNotification(
          '🔗 MoMo HTMS đã nhận link từ Shopee!',
          `${sc.title.slice(0, 52)} · Ước tính hoàn ${vnd(sc.estMin)} – ${vnd(sc.estMax)}. Đã mở Thẻ kiểm tra F2!`,
          null,
          'ok',
          7500,
          true
        );
      }
    }
  }

  /* ================= MAIN RENDER ================= */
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

    syncPresenterModeUI();
    renderPresenterLogs();
  }

  /* ================= PUBLIC APP API ================= */
  window.App = {
    setDemoMode(mode) {
      S.demoMode = mode;
      saveState();
      track('test_mode_switched', { mode });
      closeSheet();
      render();
    },

    toggleDemoModeMobile() {
      this.setDemoMode(S.demoMode === 'mvp' ? 'control' : 'mvp');
    },

    setF1OsTab(os) {
      S.f1OsTab = os;
      saveState();
      render();
    },

    async requestNativeNotifications() {
      if (typeof Notification === 'undefined') {
        pushMoMoNotification(
          'Thiết bị không hỗ trợ Web Notification',
          'Trên iPhone (iOS 16.4+), hãy bấm Chia sẻ → "Thêm vào Màn hình chính" rồi mở lại app để bật thông báo đẩy thật!',
          null,
          'warn',
          6500,
          false
        );
        return;
      }
      try {
        const res = await Notification.requestPermission();
        track('f3_native_notif_permission', { result: res });
        render();
        if (res === 'granted') {
          pushMoMoNotification(
            '🎉 Đã bật thông báo đẩy thật MoMo HTMS!',
            'Từ giờ mọi link Share từ Shopee (F1) và mốc hoàn tiền (F3) sẽ báo trực tiếp ra thiết bị của bạn.',
            null,
            'ok',
            6000,
            true
          );
        }
      } catch (_) {}
    },

    testNativeNotification() {
      track('f3_native_notif_tested');
      pushMoMoNotification(
        '🔔 Test Thông báo thật · MoMo HTMS',
        'Thành công! Đơn #2612054AUJX16S đã hoàn +1.947đ vào Túi Thần Tài trong 48H.',
        '#2612054AUJX16S',
        'ok',
        6500,
        true
      );
    },

    async installPWA() {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        track('f1_pwa_install_prompt', { outcome: choice.outcome });
        deferredInstallPrompt = null;
        render();
      } else {
        openSheet(`
          <h3 style="font-size:15px;color:#a50064;margin-bottom:6px;">📲 Cài MoMo HTMS làm App trên điện thoại</h3>
          <p style="font-size:12px;color:#475569;line-height:1.48;margin-bottom:10px;">
            <b>• Trên Android (Chrome):</b> Bấm nút menu <b>⋮</b> góc trên bên phải → chọn <b>"Cài đặt ứng dụng" / "Thêm vào Màn hình chính"</b>. Sau khi cài xong, bấm <i>Chia sẻ</i> trong Shopee sẽ thấy ngay icon <b>MoMo HTMS</b>!<br/><br/>
            <b>• Trên iPhone (Safari):</b> Bấm biểu tượng <b>Chia sẻ (ô vuông mũi tên lên)</b> → <b>"Thêm vào Màn hình chính"</b> để bật Thông báo thật, sau đó thêm Phím Tắt iOS ở mục 🍎 iPhone để nhận Share 1 chạm từ Shopee.
          </p>
          <button class="btn-primary" onclick="App.closeSheet()">Đã hiểu</button>
        `);
      }
    },

    openShareSimulatorSheet() {
      if (S.root !== 'htms') {
        S.root = 'htms';
        S.htmsTab = 'home';
        render();
      }
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="real-badge-pill">📤 F1 · NHẬN SHARE TỪ SHOPEE</span>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
        </div>
        <h3 style="font-size:14.5px;font-weight:800;color:#111827;margin-bottom:4px;">Mô phỏng / Test nhận Share 1 chạm từ Shopee</h3>
        <p style="font-size:11.5px;color:#475569;line-height:1.42;margin-bottom:10px;">
          Dán <b>nguyên đoạn text + link copy từ nút Chia sẻ của Shopee thật</b> (hoặc chọn mẫu bên dưới) → bấm <b>Chia sẻ sang MoMo HTMS</b> để xem app nhận link, bắn thông báo &amp; mở Thẻ F2!
        </p>
        <textarea id="shareSimInput" rows="3" placeholder="Ví dụ: Áo thun nam cotton 100% giá ₫149.000 trên Shopee! https://vn.shp.ee/abc1234" style="width:100%;border:1.5px solid #f9a8d4;border-radius:12px;padding:9px 10px;font-family:inherit;font-size:12px;outline:none;resize:none;margin-bottom:8px;"></textarea>
        <div class="scenario-chips" style="margin-bottom:10px;">
          <button class="sc-chip" onclick="document.getElementById('shareSimInput').value='Mua ngay Bình Giữ Nhiệt LocknLock 500ml giá ₫249.000 trên Shopee! https://shopee.vn/Binh-Giu-Nhiet-LocknLock-500ml-i.123456.789012'">✅ Link Shopee hợp lệ</button>
          <button class="sc-chip" onclick="document.getElementById('shareSimInput').value='Son Kem Lì Romand Juicy Lasting Tint giá ₫165.000 https://vn.shp.ee/demo9876'">✅ Shortlink vn.shp.ee</button>
          <button class="sc-chip bad" onclick="document.getElementById('shareSimInput').value='Đang xem Shopee Live giảm sốc 50%! https://live.shopee.vn/share?session=12345'">🚫 Link Shopee Live</button>
        </div>
        <button class="btn-primary" style="padding:11.5px;font-size:13px;" onclick="App.submitShareSimulator()">
          📤 Chia sẻ sang MoMo HTMS + Gửi thông báo →
        </button>
      `);
    },

    submitShareSimulator() {
      const el = document.getElementById('shareSimInput');
      const val = (el ? el.value : '').trim();
      if (!val) {
        handleIncomingSharePayload(
          'Mua ngay Bình Giữ Nhiệt LocknLock 500ml giá ₫249.000 trên Shopee! https://shopee.vn/Binh-Giu-Nhiet-LocknLock-500ml-i.123456.789012',
          'share_sim'
        );
        return;
      }
      handleIncomingSharePayload(val, 'share_sim');
    },

    openAddWatchlistSheet() {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="real-badge-pill">🔖 F1 · LƯU LINK SĂN SALE</span>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
        </div>
        <h3 style="font-size:14.5px;font-weight:800;margin-bottom:6px;">Lưu link Shopee &amp; đặt giờ nhắc</h3>
        <input id="wlUrlInput" type="text" placeholder="Dán link Shopee thật (shopee.vn / vn.shp.ee)..." style="width:100%;border:1.5px solid #e2e8f0;border-radius:10px;padding:9px 10px;font-family:inherit;font-size:12px;outline:none;margin-bottom:8px;" />
        <select id="wlSlotSelect" style="width:100%;border:1.5px solid #e2e8f0;border-radius:10px;padding:9px 10px;font-family:inherit;font-size:12px;margin-bottom:10px;background:#fff;">
          <option value="10s">⏰ Test nhắc sau 10 giây (Bắn Push thật ngay!)</option>
          <option value="00">🌙 00:00 Đêm nay (Khung Flash Deal)</option>
          <option value="12">☀️ 12:00 Trưa nay (Giờ nghỉ trưa)</option>
          <option value="20" selected>🌆 20:00 Tối nay (Khung Sale tối)</option>
        </select>
        <button class="btn-primary" onclick="App.confirmAddWatchlist()">🔖 Lưu vào Danh sách Săn Sale</button>
      `);
    },

    confirmAddWatchlist() {
      const urlVal = (document.getElementById('wlUrlInput')?.value || '').trim();
      const slot = document.getElementById('wlSlotSelect')?.value || '20';
      const sc = verifyRealShopeeInput(urlVal || 'https://shopee.vn/Ao-Thun-Basic-Cotton-i.111222.333444');
      if (!sc.realUrl) {
        pushMoMoNotification('Link chưa hợp lệ', 'Hãy dán link shopee.vn hoặc vn.shp.ee để lưu vào Danh sách Săn Sale.', null, 'warn', 4500, false);
        return;
      }
      this._pushToWatchlist(sc, slot);
      closeSheet();
      S.root = 'htms';
      S.htmsTab = 'watchlist';
      render();
    },

    saveActiveToWatchlist() {
      const sc = S.activeScenario;
      if (!sc) return;
      this._pushToWatchlist(sc, '10s');
      closeSheet();
      S.root = 'htms';
      S.htmsTab = 'watchlist';
      render();
    },

    _pushToWatchlist(sc, slot) {
      let remindAt = nextSlotTimestamp(20);
      let slotLabel = '20:00 Tối nay';
      if (slot === '10s') {
        remindAt = Date.now() + 10000;
        slotLabel = 'Test 10 giây';
      } else if (slot === '00') {
        remindAt = nextSlotTimestamp(0);
        slotLabel = '00:00 Đêm nay';
      } else if (slot === '12') {
        remindAt = nextSlotTimestamp(12);
        slotLabel = '12:00 Trưa nay';
      }
      const item = {
        id: 'wl_' + Date.now(),
        title: sc.title,
        url: sc.realUrl || sc.url,
        price: sc.price || 300000,
        estRange: sc.verdict === 'no' ? '0đ' : `${vnd(sc.estMin)} – ${vnd(sc.estMax)}`,
        emoji: sc.emoji || '🛍️',
        bg: sc.bg || 'linear-gradient(135deg,#fff1f2,#fce7f3)',
        slotLabel,
        remindAt,
        notified: false,
        verdict: sc.verdict,
      };
      S.watchlist.unshift(item);
      saveState();
      track('f1_watchlist_saved', { slot: slotLabel, verdict: sc.verdict });
      pushMoMoNotification(
        '🔖 Đã lưu vào Danh sách Săn Sale (F1)',
        slot === '10s'
          ? `MoMo sẽ gửi thông báo nhắc săn sale sau 10 giây nữa cho "${item.title.slice(0, 42)}"!`
          : `Đã đặt nhắc giờ ${slotLabel}. Tới giờ mở link từ MoMo để không rớt hoàn nhé!`,
        null,
        'info',
        5500,
        false
      );
    },

    setQuick10sReminder(id) {
      const w = (S.watchlist || []).find((x) => x.id === id);
      if (!w) return;
      w.remindAt = Date.now() + 10000;
      w.slotLabel = 'Test 10 giây';
      w.notified = false;
      saveState();
      render();
      pushMoMoNotification('⏰ Đã đặt hẹn nhắc sau 10 giây!', `Đợi 10 giây để thấy MoMo bắn thông báo nhắc săn sale cho "${w.title.slice(0, 40)}"!`, null, 'info', 4500, false);
    },

    removeWatchlistItem(id) {
      S.watchlist = (S.watchlist || []).filter((x) => x.id !== id);
      saveState();
      render();
    },

    openWatchlistItem(id) {
      const w = (S.watchlist || []).find((x) => x.id === id);
      if (!w) return;
      const sc = verifyRealShopeeInput(`${w.title} ${w.url}`, w.price);
      openF2CheckSheet(sc);
    },

    downloadICS(id) {
      const w = (S.watchlist || []).find((x) => x.id === id);
      if (!w) return;
      const start = new Date(w.remindAt && w.remindAt > Date.now() ? w.remindAt : Date.now() + 3600000);
      const end = new Date(start.getTime() + 15 * 60000);
      const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//MoMo HTMS Deal-Safe//VI',
        'BEGIN:VEVENT',
        `UID:${w.id}@momo-htms`,
        `DTSTAMP:${fmt(new Date())}`,
        `DTSTART:${fmt(start)}`,
        `DTEND:${fmt(end)}`,
        `SUMMARY:⏰ Săn sale qua MoMo HTMS: ${w.title}`,
        `DESCRIPTION:Mở link qua MoMo HTMS để giữ trọn hoàn tiền (${w.estRange}): ${LIVE_PUBLIC_URL}?share_url=${encodeURIComponent(w.url)}`,
        'BEGIN:VALARM',
        'TRIGGER:-PT5M',
        'ACTION:DISPLAY',
        'DESCRIPTION:Sắp tới giờ săn sale qua MoMo HTMS!',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\r\n');
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `MoMo-HTMS-SanSale.ics`;
      a.click();
      track('f1_ics_downloaded');
    },

    openSplash() {
      closeSheet();
      hideOsToast();
      S.root = 'splash';
      track('splash_viewed');
      render();
    },

    dismissSplash() {
      const overlay = document.getElementById('splashOverlay');
      if (overlay) {
        overlay.classList.add('closing');
        setTimeout(() => {
          S.root = 'momo-home';
          render();
        }, 220);
      } else {
        S.root = 'momo-home';
        render();
      }
    },

    enterFromSplash() {
      track('splash_cta_clicked');
      this.goHTMS('home');
    },

    goRoot(screen) {
      closeSheet();
      hideOsToast();
      S.root = screen;
      render();
    },

    goHTMS(tab) {
      closeSheet();
      hideOsToast();
      S.root = 'htms';
      S.htmsTab = tab;
      if (tab === 'notifs') {
        S.notifications.forEach((n) => (n.unread = false));
        saveState();
      }
      track('tab_viewed', { tab });
      render();
    },

    toggleBalance() {
      S.hideBalance = !S.hideBalance;
      saveState();
      render();
    },

    toggleAutoTui() {
      S.autoTui = !S.autoTui;
      saveState();
      render();
      pushMoMoNotification(
        S.autoTui ? 'Đã bật tự động về Túi Thần Tài' : 'Đã chuyển về Ví MoMo',
        S.autoTui ? 'Tiền hoàn từ đơn Shopee sẽ tự động vào Túi Thần Tài sinh lời 4%/năm.' : 'Tiền hoàn sẽ cộng trực tiếp vào số dư Ví MoMo.',
        null,
        'ok',
        4000,
        false
      );
    },

    toggleCartConfirm() {
      S.cartConfirmed = !S.cartConfirmed;
      const box = document.getElementById('cartConfirmBox');
      const ico = document.getElementById('cartConfirmIco');
      if (box) box.className = 'f2-confirm-check' + (S.cartConfirmed ? ' checked' : '');
      if (ico) ico.textContent = S.cartConfirmed ? '✅' : '⬜';
      track('f2_cart_rule_confirmed', { checked: S.cartConfirmed });
    },

    updateRealPrice(val) {
      const p = parseInt(val, 10);
      if (!S.activeScenario || isNaN(p) || p < 1000) return;
      const sc = S.activeScenario;
      const CAP = 30000;
      sc.price = p;
      sc.netPrice = p;
      sc.estMin = Math.min(CAP, Math.round(p * (sc.rateMin || 0.015)));
      sc.estMax = Math.min(CAP, Math.round(p * (sc.rateMax || 0.066)));
      sc.estMid = Math.round((sc.estMin + sc.estMax) / 2);
      openF2CheckSheet(sc);
    },

    handleHomeSearch() {
      const inp = document.getElementById('homeSearchInput');
      const val = inp ? inp.value.trim() : '';
      if (!val) {
        this.goHTMS('home');
        return;
      }
      this.goHTMS('home');
      setTimeout(() => this.parseAndVerifyUrl(val), 80);
    },

    async handlePasteInput(fromBtn) {
      const inp = document.getElementById('htmsLinkInput');
      let val = inp ? inp.value.trim() : '';
      if (fromBtn && !val && navigator.clipboard && navigator.clipboard.readText) {
        try {
          const clip = (await navigator.clipboard.readText()).trim();
          if (clip) {
            val = clip;
            if (inp) inp.value = clip;
          }
        } catch (_) {}
      }
      if (!val) {
        pushMoMoNotification(
          'Chưa thấy link trong ô nhập',
          'Hãy copy 1 link sản phẩm trên Shopee rồi dán vào ô trên (hoặc bấm 1 kịch bản mẫu bên dưới).',
          null,
          'info',
          4500,
          false
        );
        return;
      }
      this.parseAndVerifyUrl(val);
    },

    parseAndVerifyUrl(raw) {
      const sc = verifyRealShopeeInput(raw);
      openF2CheckSheet(sc);
    },

    openScenario(key) {
      const sc = SCENARIOS[key];
      if (!sc) return;
      if (S.root !== 'htms') {
        S.root = 'htms';
        S.htmsTab = 'home';
        render();
      }
      openF2CheckSheet({ ...sc });
    },

    demoScenario(key) {
      this.openScenario(key);
    },

    openDirectExternalShopee() {
      const sc = S.activeScenario;
      closeSheet();
      track('choice_direct_shopee', { scenario: sc ? sc.key : 'unknown', is_real: true });
      if (sc && sc.realUrl) {
        window.open(sc.realUrl, '_blank', 'noopener,noreferrer');
      }
    },

    chooseDirectShopee() {
      const sc = S.activeScenario;
      closeSheet();
      track('choice_direct_shopee', { scenario: sc ? sc.key : 'unknown' });
      pushMoMoNotification(
        'Đã ghi nhận lựa chọn của bạn',
        'Bạn chọn chốt thẳng trên Shopee để giữ trọn ưu đãi sàn — MoMo luôn minh bạch trước khi bạn bấm mua!',
        null,
        'info',
        5000,
        false
      );
    },

    openRealShopeeAndTrack() {
      const sc = S.activeScenario;
      if (!sc || !sc.realUrl) {
        this.proceedToShopee();
        return;
      }
      closeSheet();
      track('choice_via_momo_clicked', {
        scenario: sc.key,
        is_real_url: true,
        cart_confirmed: S.cartConfirmed,
        cb_bucket: cbBucket(sc.estMid),
      });

      const newId = '#261214' + Math.random().toString(36).slice(2, 7).toUpperCase();
      const newOrder = {
        id: newId,
        title: `Mã phiên: ${newId}`,
        productName: `${sc.title} (${vnd(sc.netPrice)})`,
        sub: 'Shopee (Link thật)',
        platform: 'Shopee',
        platformCode: 'shopee',
        sourceUrl: sc.realUrl,
        cb: sc.estMid,
        estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)} (ước tính)`,
        status: 'tracking',
        step: 1,
        fast48h: true,
        buyTime: nowFormatted(),
        payoutTime: 'Dự kiến trong 48 giờ',
        timeline: [
          {
            step: 1,
            title: 'Đã mở link Shopee thật từ MoMo HTMS',
            time: 'Vừa xong · ' + timeHHMM(),
            push: S.pushPrefs.onLinkOpen ? 'Đã gửi Push xác nhận bật phiên theo dõi' : null,
            done: true,
          },
          {
            step: 2,
            title: 'Đang chờ Shopee đồng bộ mã đơn sau khi bạn thanh toán (≤ 48 giờ)',
            time: 'Chờ bạn đặt hàng trên Shopee',
            push: null,
            done: false,
          },
        ],
      };

      S.orders.unshift(newOrder);
      S.selectedOrderId = newId;
      S.root = 'order-detail';
      saveState();
      render();

      if (S.pushPrefs.onLinkOpen) {
        pushMoMoNotification(
          '🔗 MoMo đã mở phiên theo dõi Shopee!',
          `Phiên ${newId} đang bật · Chốt đơn liền mạch trên Shopee để nhận ước tính ${vnd(sc.estMin)} – ${vnd(sc.estMax)}.`,
          newId,
          'ok',
          7000,
          true
        );
      }

      // Launch REAL Shopee link!
      window.open(sc.realUrl, '_blank', 'noopener,noreferrer');
    },

    proceedToShopee() {
      const sc = S.activeScenario || SCENARIOS.valid_300k;
      closeSheet();
      track('choice_via_momo_clicked', { scenario: sc.key, cart_confirmed: S.cartConfirmed, cb_bucket: cbBucket(sc.estMid) });

      const newId = '#261214' + Math.random().toString(36).slice(2, 7).toUpperCase();
      const newOrder = {
        id: newId,
        title: `Mã đơn: ${newId}`,
        productName: `${sc.title} (${vnd(sc.netPrice)})`,
        sub: 'Shopee',
        platform: 'Shopee',
        platformCode: 'shopee',
        sourceUrl: sc.realUrl || null,
        cb: sc.estMid,
        estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)} (ước tính)`,
        status: 'tracking',
        step: 1,
        fast48h: true,
        buyTime: nowFormatted(),
        payoutTime: 'Dự kiến trong 48 giờ',
        timeline: [
          {
            step: 1,
            title: 'Đã ghi nhận lượt mở link Shopee từ MoMo',
            time: 'Vừa xong · ' + timeHHMM(),
            push: S.demoMode === 'mvp' && S.pushPrefs.onLinkOpen ? 'Đã gửi Push xác nhận bật phiên theo dõi' : null,
            done: true,
          },
          {
            step: 2,
            title: 'Đang chờ Shopee đồng bộ mã đơn (≤ 48 giờ)',
            time: 'Chờ thanh toán & đồng bộ từ sàn',
            push: null,
            done: false,
          },
        ],
      };

      S.orders.unshift(newOrder);
      S.selectedOrderId = newId;
      S.ecomVoucherApplied = true;
      S.root = 'ecom-sim';
      saveState();
      render();

      if (S.demoMode === 'mvp' && S.pushPrefs.onLinkOpen) {
        pushMoMoNotification(
          '🔗 MoMo đã ghi nhận lượt mở link Shopee',
          `Phiên ${newId} đang bật · Chốt đơn liền mạch để nhận ước tính ${vnd(sc.estMin)} – ${vnd(sc.estMax)}.`,
          newId,
          'info',
          6500,
          true
        );
      } else if (S.demoMode === 'control') {
        pushMoMoNotification(
          'MoMo đang ghi nhận liên kết',
          'Hoàn tất mua hàng để nhận hoàn tiền (sẽ biến mất ở màn hình thanh toán).',
          null,
          'info',
          3200,
          false
        );
      }
    },

    toggleEcomVoucher() {
      S.ecomVoucherApplied = !S.ecomVoucherApplied;
      render();
    },

    setEcomPay(m) {
      S.ecomPayMethod = m;
      render();
    },

    completeShopeeOrder(estCb) {
      track('shopee_order_placed_sim', { pay_method: S.ecomPayMethod, cb_bucket: cbBucket(estCb) });
      if (S.demoMode === 'control') {
        S.root = 'htms';
        S.htmsTab = 'history';
        S.histFilter = 'tracking';
        render();
        return;
      }
      S.root = 'order-detail';
      render();
      pushMoMoNotification(
        '✅ Đã đặt đơn trên Shopee · Đang theo dõi',
        `Phiên ${S.selectedOrderId} đã lưu trong Lịch sử hoàn. MoMo sẽ gửi thông báo ngay khi Shopee ghi nhận đơn (≤48h)!`,
        S.selectedOrderId,
        'info',
        6500,
        true
      );
    },

    demoOpenTrackedOrder() {
      let o = S.orders.find((x) => x.status === 'tracking');
      if (!o) {
        const sc = SCENARIOS.valid_300k;
        const newId = '#261214VY300';
        o = {
          id: newId,
          title: `Mã đơn: ${newId}`,
          productName: `${sc.title} (${vnd(sc.netPrice)})`,
          sub: 'Shopee',
          platform: 'Shopee',
          platformCode: 'shopee',
          cb: sc.estMid,
          estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)} (ước tính)`,
          status: 'tracking',
          step: 1,
          fast48h: true,
          buyTime: nowFormatted(),
          payoutTime: 'Dự kiến trong 48 giờ',
          timeline: [
            { step: 1, title: 'Đã ghi nhận lượt mở link Shopee từ MoMo', time: 'Vừa xong · ' + timeHHMM(), push: 'Đã gửi Push xác nhận bật phiên', done: true },
            { step: 2, title: 'Đang chờ Shopee đồng bộ mã đơn (≤ 48 giờ)', time: 'Chờ sàn trả tín hiệu', push: null, done: false },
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
        o.timeline[1] = {
          step: 2,
          title: `Shopee đã ghi nhận đơn ${o.id}`,
          time: 'Sau 4 giờ · ' + timeHHMM(),
          push: S.pushPrefs.onShopeeRecorded ? 'Đã gửi Push sàn ghi nhận đơn' : null,
          done: true,
        };
        o.timeline.push({ step: 3, title: 'Chuyển sang đối soát Hoàn Nhanh 48H', time: 'Đang xử lý', push: null, done: false });
        track('f3_milestone_reached', { step: 2, status: 'shopee_recorded' });
        saveState();
        render();
        if (S.pushPrefs.onShopeeRecorded) {
          pushMoMoNotification(
            `📦 Shopee đã ghi nhận đơn ${o.id}`,
            `Dự kiến hoàn ~${vnd(o.cb)} (Hoàn Nhanh 48H). Bạn không cần kiểm tra thủ công — MoMo sẽ báo tiếp khi tiền về!`,
            o.id,
            'info',
            6500,
            true
          );
        }
      } else if (o.step === 2) {
        o.step = 3;
        o.timeline[2] = {
          step: 3,
          title: 'Đang đối soát Hoàn Nhanh 48H với Shopee',
          time: 'Ngày +1 · ' + timeHHMM(),
          push: null,
          done: true,
        };
        o.timeline.push({ step: 4, title: 'Chờ cộng tiền vào Ví / Túi Thần Tài', time: 'Dự kiến trong vài giờ tới', push: null, done: false });
        track('f3_milestone_reached', { step: 3, status: 'reconciling' });
        saveState();
        render();
      } else if (o.step === 3) {
        o.step = 4;
        o.status = 'done';
        o.payoutTime = nowFormatted();
        o.timeline[3] = {
          step: 4,
          title: `Tiền hoàn +${vnd(o.cb)} đã về ${S.autoTui ? 'Túi Thần Tài' : 'Ví MoMo'}`,
          time: 'Trong 48H · ' + timeHHMM(),
          push: S.pushPrefs.onPayoutDone ? 'Đã gửi Push tiền hoàn đã về Ví' : null,
          done: true,
        };
        track('f3_milestone_reached', { step: 4, status: 'payout_done', cb_bucket: cbBucket(o.cb) });
        saveState();
        render();
        if (S.pushPrefs.onPayoutDone) {
          pushMoMoNotification(
            `🎉 Tiền hoàn +${vnd(o.cb)} đã về ${S.autoTui ? 'Túi Thần Tài' : 'Ví MoMo'}!`,
            `Đơn ${o.id} đã hoàn tất Hoàn Nhanh 48H. Tiền thật dùng ngay cho mọi hóa đơn & dịch vụ trên MoMo!`,
            o.id,
            'ok',
            7000,
            true
          );
        }
      }
    },

    simulateRevokeOrder(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o) return;
      o.status = 'revoked';
      o.step = 4;
      o.payoutTime = 'Thu hồi · ' + nowFormatted();
      o.reasonTitle = 'Shopee ghi nhận Trả hàng / Hoàn tiền 1 phần';
      o.reasonDetail = `Đơn ${o.id} phát sinh yêu cầu Trả hàng/Hoàn tiền sau khi nhận hàng nên Shopee hủy hoa hồng và MoMo thu hồi khoản tạm ứng ${vnd(o.cb)}.`;
      o.reasonRule = 'Quy định Mục 5 · Chính sách Hoàn Tiền Mua Sắm MoMo × Shopee.';
      o.reasonTip = 'Nếu bạn không bấm trả hàng/hủy đơn, bấm "Gửi tra soát 1 chạm" bên dưới để MoMo đối chiếu lại với Shopee trong 24h.';
      o.disputed = false;
      o.timeline = [
        { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: o.buyTime, push: 'Đã gửi Push bật phiên', done: true },
        { step: 2, title: `Shopee đã ghi nhận đơn ${o.id}`, time: 'Sau 4 giờ', push: 'Đã gửi Push sàn ghi nhận', done: true },
        { step: 3, title: `Đã tạm ứng Hoàn Nhanh 48H (+${vnd(o.cb)})`, time: 'Trong 48H', push: 'Đã gửi Push tạm ứng', done: true },
        { step: 4, title: `Bị thu hồi (-${vnd(o.cb)}) · Có giải thích lý do`, time: 'Vừa xong · ' + timeHHMM(), push: 'Đã gửi Push kèm lý do thu hồi', fail: true },
      ];
      track('f3_revoke_reason_viewed', { reason_code: 'partial_return' });
      saveState();
      render();
      if (S.pushPrefs.onRejectedReason) {
        pushMoMoNotification(
          `⚠️ Đơn ${o.id} bị thu hồi hoàn tiền (-${vnd(o.cb)})`,
          'Lý do: Shopee ghi nhận Trả hàng/Hoàn tiền 1 phần. Chạm để xem căn cứ quy định & gửi tra soát 1 chạm.',
          o.id,
          'fail',
          7500,
          true
        );
      }
    },

    disputeOrder(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o) return;
      o.disputed = true;
      saveState();
      track('f3_dispute_submitted', { status: o.status });
      render();
      pushMoMoNotification(
        '📩 Đã tiếp nhận tra soát đơn ' + id,
        'MoMo đang đối chiếu mã đơn với Shopee Affiliate và sẽ gửi thông báo kết quả trong 24 giờ.',
        id,
        'info',
        5500,
        true
      );
    },

    togglePushPref(key) {
      S.pushPrefs[key] = !S.pushPrefs[key];
      saveState();
      track('f3_push_pref_toggled', { pref: key, enabled: S.pushPrefs[key] });
      render();
    },

    markAllNotifsRead() {
      S.notifications.forEach((n) => (n.unread = false));
      saveState();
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
      hideOsToast();
      closeSheet();
      S.selectedOrderId = id;
      S.root = 'order-detail';
      const n = S.notifications.find((x) => x.orderId === id);
      if (n) n.unread = false;
      saveState();
      track('f3_order_detail_opened', { status: (S.orders.find((x) => x.id === id) || {}).status || 'unknown' });
      render();
    },

    openRoadmapBrand(name, stage) {
      openSheet(`
        <span style="font-size:10px;font-weight:800;background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:99px;">ROADMAP · ${esc(stage.toUpperCase())}</span>
        <h3 style="font-size:15px;margin:8px 0 6px;">${esc(name)} trên HTMS Deal-Safe</h3>
        <p style="font-size:12.5px;color:#475569;line-height:1.48;margin-bottom:12px;">
          Theo nguyên tắc <b>MoSCoW</b>, bản Live v1 tối ưu sâu <b>F1 + F2 + F3 cho Shopee</b> trước để kiểm chứng giả thuyết A2 &amp; A3. Logic này sẽ mở rộng sang <b>${esc(name)}</b> ở giai đoạn tiếp theo.
        </p>
        <button class="btn-primary" onclick="App.openScenario('valid_300k')">Trải nghiệm F2 trên Shopee ngay</button>
      `);
    },

    copyText(txt) {
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
      pushMoMoNotification('Đã sao chép', `Đã sao chép vào bộ nhớ tạm.`, null, 'info', 3000, false);
    },

    copyLogs() {
      const json = JSON.stringify(S.logs, null, 2);
      if (navigator.clipboard) navigator.clipboard.writeText(json).catch(() => {});
      pushMoMoNotification('Đã sao chép Event Log', `${S.logs.length} sự kiện (Zero PII) đã lưu vào bộ nhớ tạm.`, null, 'info', 3500, false);
    },

    resetDemo() {
      localStorage.removeItem(STORAGE_KEY);
      S = INITIAL_STATE();
      window.__htmsEvents = S.logs;
      closeSheet();
      hideOsToast();
      render();
    },

    closeSheet,
    hideOsToast,
  };

  /* ================= BOOT: HANDLE REAL INCOMING SHARE (?share_url= / ?share_text=) + DEEP LINKS ================= */
  track('mvp_session_started', { version: 'dealsafe_live_f1_f2_f3' });

  const qs = new URLSearchParams(window.location.search);
  const incomingShare = [qs.get('share_title'), qs.get('share_text'), qs.get('share_url'), qs.get('url'), qs.get('text')]
    .filter(Boolean)
    .join(' ')
    .trim();
  const shareSource = qs.get('source') || 'android_pwa_share';
  const openOrderParam = qs.get('open_order');
  const demoParam = qs.get('demo');

  if (incomingShare) {
    // Clean URL so refresh does not re-trigger share notification
    try {
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (_) {}
    handleIncomingSharePayload(incomingShare, shareSource);
  } else if (openOrderParam) {
    window.App.openOrderDetail(openOrderParam);
  } else if (demoParam === 'home') {
    S.root = 'momo-home';
    render();
  } else if (demoParam === 'htms') {
    S.root = 'htms';
    S.htmsTab = 'home';
    render();
  } else if (demoParam === 'f1' || demoParam === 'watchlist') {
    window.App.goHTMS('watchlist');
  } else if (demoParam === 'f2_valid') {
    window.App.openScenario('valid_300k');
  } else if (demoParam === 'f2_cart') {
    window.App.openScenario('cart_1m');
  } else if (demoParam === 'f2_live') {
    window.App.openScenario('flash_live');
  } else if (demoParam === 'f3_track') {
    window.App.demoOpenTrackedOrder();
  } else if (demoParam === 'f3_revoke') {
    window.App.openOrderDetail('#2612089REV01');
  } else if (demoParam === 'notifs') {
    window.App.goHTMS('notifs');
  } else {
    render();
  }
})();
