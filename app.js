/* ==========================================================================
   MoMo · Hoàn Tiền Mua Sắm — Minimalist 100% MoMo-Native Edition
   - Pixel-faithful to real MoMo HTMS app (5 tabs: Trang chủ · Thương hiệu ·
     Sổ tay hoàn · Lịch sử hoàn · Tiện ích)
   - Dual-layer Pre-Purchase Verification (F2):
     (1) Product-level automatic URL verification when pasting/sharing a link
     (2) Session-level 3-second Pre-Check Gate when tapping Shopee "Mua sắm ngay"
   - Transparent 4-Step Order Journey + Real OS Push Notifications (F3)
   - Silent incoming ?share_url= support (no F1 UI clutter)
   - Supports Within-Subject Test 5.1 (Control vs. Deal-Safe) · Zero-PII logs
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'momo_htms_minimal_v3';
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

  /* ================= PRESET SHOPEE SCENARIOS ================= */
  const SCENARIOS = {
    valid_300k: {
      key: 'valid_300k',
      isRealUrl: false,
      verdict: 'ok',
      verdictTitle: 'ĐỦ ĐIỀU KIỆN HOÀN TIỀN',
      verdictDesc: 'Link Shopee hợp lệ. Cộng dồn được với Freeship & Voucher Shop (tính hoàn trên giá sau giảm).',
      platform: 'Shopee',
      platformCode: 'shopee',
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
      bg: '#fff1f2',
      url: 'https://shopee.vn/ao-khoac-cardigan-mall-i.300.001',
      fast48h: true,
      rules: [
        { state: 'pass', title: 'Nguồn link Shopee hợp lệ', desc: 'Không gắn Shopee Live / Video / Flash Sale.' },
        { state: 'pass', title: 'Cộng dồn Voucher & Freeship', desc: 'Tính hoàn trên giá thực trả sau giảm (270.000đ).' },
        { state: 'warn', title: 'Giỏ hàng trống & 01 đơn riêng biệt', desc: 'Món chưa bỏ sẵn trong giỏ cũ và đặt riêng 1 đơn.' },
      ],
    },
    cart_1m: {
      key: 'cart_1m',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'VI PHẠM CHÍNH SÁCH · KHÔNG HOÀN KHI GỘP ĐƠN',
      verdictDesc: 'Chính sách yêu cầu "Giỏ hàng trống" & "01 link = 01 đơn riêng biệt". Gộp nhiều shop không được hoàn (0đ) — hãy chốt thẳng trên Shopee để giữ mã -25% (-250.000đ).',
      platform: 'Shopee',
      platformCode: 'shopee',
      title: 'Giỏ 3 món gộp nhiều shop · Đơn 1.000.000đ áp mã 25%',
      price: 1000000,
      voucherDiscount: 250000,
      netPrice: 750000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ (Vi phạm điều kiện 01 link = 01 đơn riêng biệt)',
      emoji: '🛒',
      bg: '#fef2f2',
      url: 'https://shopee.vn/cart',
      fast48h: false,
      rules: [
        { state: 'fail', title: 'Vi phạm "01 link = 01 đơn riêng biệt"', desc: 'Không hỗ trợ gộp nhiều shop hoặc tách nhiều đơn con từ 1 lần mở link.' },
        { state: 'fail', title: 'Vi phạm "Giỏ hàng trống"', desc: 'Sản phẩm bỏ sẵn trong giỏ Shopee từ trước sẽ không được tính hoàn.' },
        { state: 'pass', title: 'Gợi ý tối ưu cho bạn', desc: 'Mã sàn 25% (-250.000đ) lợi hơn rất nhiều — tuyệt đối không tách đơn, hãy chốt thẳng trên Shopee!' },
      ],
    },
    flash_live: {
      key: 'flash_live',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'KHÔNG HOÀN · NGUỒN LIVE / FLASH SALE',
      verdictDesc: 'Thể lệ loại trừ đơn từ Shopee Live/Video; Flash Sale có thể mất giá trợ giá khi đi qua link trung gian.',
      platform: 'Shopee',
      platformCode: 'shopee',
      title: '[LIVE / FLASH SALE 12H] Tai Nghe Bluetooth Chống Ồn',
      price: 199000,
      voucherDiscount: 80000,
      netPrice: 119000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ (Kênh không áp dụng hoàn tiền)',
      emoji: '⚡',
      bg: '#fef2f2',
      url: 'https://shopee.vn/live/flash-sale-tai-nghe-i.555.003',
      fast48h: false,
      rules: [
        { state: 'fail', title: 'Kênh Livestream / Video bị loại trừ', desc: 'Mua từ Live/Video bị ghi đè mã theo dõi → 0đ hoàn.' },
        { state: 'fail', title: 'Rủi ro nhảy giá Flash Sale', desc: 'Đi qua link trung gian dễ mất suất giá trợ giá.' },
        { state: 'pass', title: 'Gợi ý tối ưu cho bạn', desc: 'Chốt thẳng trên Shopee để giữ giá 119.000đ.' },
      ],
    },
    excluded_cat: {
      key: 'excluded_cat',
      isRealUrl: false,
      verdict: 'no',
      verdictTitle: 'DANH MỤC KHÔNG HỖ TRỢ HOÀN TIỀN',
      verdictDesc: 'Sản phẩm thuộc nhóm loại trừ (Thẻ nạp, E-voucher, Dịch vụ số, Sữa dưới 24 tháng).',
      platform: 'Shopee',
      platformCode: 'shopee',
      title: 'E-Voucher / Thẻ Nạp Điện Thoại 200.000đ',
      price: 200000,
      voucherDiscount: 0,
      netPrice: 200000,
      estMin: 0,
      estMax: 0,
      estMid: 0,
      rateMin: 0,
      rateMax: 0,
      rateLabel: '0đ (Danh mục loại trừ theo chính sách sàn)',
      emoji: '🎟️',
      bg: '#f1f5f9',
      url: 'https://shopee.vn/evoucher-nap-the-200k-i.888.004',
      fast48h: false,
      rules: [
        { state: 'fail', title: 'Danh mục loại trừ hoa hồng', desc: 'Sàn không chi trả hoàn tiền cho thẻ nạp, e-voucher, vàng miếng, sữa < 24 tháng.' },
      ],
    },
  };

  /* ================= REAL SHOPEE URL VERIFIER (LUỒNG 1) ================= */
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
      return { title: rawSlug.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90), shopId: m[2], itemId: m[3] };
    }
    const mProd = cleaned.match(/^product\/(\d+)\/(\d+)/i);
    if (mProd) return { title: null, shopId: mProd[1], itemId: mProd[2] };
    return { title: null, shopId: null, itemId: null };
  }

  function inferCategoryRates(text) {
    const t = (text || '').toLowerCase();
    if (/dien-thoai|iphone|samsung|macbook|laptop|ipad|tai-nghe|ban-phim|chuot|sac|loa|camera|điện thoại|tai nghe|laptop|sạc/i.test(t)) {
      return { name: 'Điện tử & Công nghệ', emoji: '🎧', rateMin: 0.008, rateMax: 0.025, bg: '#eff6ff' };
    }
    if (/kem|son|sua-rua-mat|serum|chong-nang|nuoc-hoa|my-pham|dau-goi|skincare|mỹ phẩm|kem chống nắng|son/i.test(t)) {
      return { name: 'Sắc đẹp & Mỹ phẩm', emoji: '💄', rateMin: 0.025, rateMax: 0.066, bg: '#fdf2f8' };
    }
    if (/ao|quan|vay|dam|giay|dep|tui|balo|cardigan|hoodie|jean|áo|quần|váy|giày|túi/i.test(t)) {
      return { name: 'Thời trang', emoji: '👕', rateMin: 0.025, rateMax: 0.066, bg: '#fff1f2' };
    }
    if (/noi|chao|binh-giu-nhiet|den|ke|gia-dung|sticker|op-lung|phonegrip|bình giữ nhiệt/i.test(t)) {
      return { name: 'Nhà cửa & Đời sống', emoji: '🏠', rateMin: 0.0165, rateMax: 0.06, bg: '#f0fdf4' };
    }
    return { name: 'Sản phẩm Shopee', emoji: '🛍️', rateMin: 0.015, rateMax: 0.066, bg: '#fff7ed' };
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
        verdictTitle: 'TIKTOK SHOP · SẮP HỖ TRỢ KIỂM TRA TỰ ĐỘNG',
        verdictDesc: 'Tính năng kiểm tra điều kiện tự động hiện đang hỗ trợ Shopee. Lưu ý: đơn mua trong TikTok Live/Video không được hoàn tiền.',
        platform: 'TikTok Shop',
        platformCode: 'tiktok',
        title: 'Link sản phẩm TikTok Shop',
        price: 0,
        voucherDiscount: 0,
        netPrice: 0,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: 'Sắp hỗ trợ kiểm tra tự động',
        emoji: '🎵',
        bg: '#f1f5f9',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'warn', title: 'Đang hỗ trợ tối ưu cho Shopee', desc: 'Tính năng sẽ sớm mở rộng sang TikTok Shop.' },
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
        verdictDesc: 'Vui lòng dán đường dẫn sản phẩm từ Shopee (shopee.vn, s.shopee.vn, vn.shp.ee).',
        platform: 'Không hợp lệ',
        platformCode: 'other',
        title: raw ? raw.slice(0, 68) : 'Liên kết không hợp lệ',
        price: 0,
        voucherDiscount: 0,
        netPrice: 0,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: '0đ',
        emoji: '🔗',
        bg: '#fef2f2',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'fail', title: 'Tên miền không hợp lệ', desc: host ? `"${host}" không thuộc Shopee Việt Nam.` : 'Không tìm thấy đường dẫn Shopee.' },
        ],
      };
    }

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
      (isShortlink ? `Sản phẩm Shopee (${host}${parsedUrl.pathname.slice(0, 12)})` : 'Sản phẩm Shopee');

    const isLiveOrVideo =
      /^(live|sv)\./i.test(host) ||
      /(share[-_]?video|shopee[-_]?video|\/(live|video|sv|reel|clip)(\/|$|\?))/i.test(parsedUrl.pathname + parsedUrl.search) ||
      /(share_channel|utm_medium|source|scene)=(live|video|shopee_video|sv)/i.test(parsedUrl.search) ||
      /\b(shopee\s*live|shopee\s*video|livestream|xem\s*video|video\s*này|phát\s*trực\s*tiếp|đang\s*live)\b/i.test(fullLower);

    const isFlashSale =
      /flash[_-]?sale/i.test(parsedUrl.pathname + parsedUrl.search) || /\bflash\s*sale\b/i.test(fullLower);

    const isCartOrMultiOrder =
      /^\/cart(\/|$|\?)/i.test(parsedUrl.pathname) || /\b(gộp\s*đơn|gộp\s*giỏ|gop\s*don|gop\s*gio)\b/i.test(fullLower);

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
        isShortlink,
        viaShareSource,
        realUrl: cleanUrl,
        verdict: 'no',
        verdictTitle: 'VI PHẠM CHÍNH SÁCH · KHÔNG HOÀN KHI GỘP ĐƠN',
        verdictDesc: 'Chính sách yêu cầu "Giỏ hàng trống" & "01 link = 01 đơn riêng biệt". Thanh toán gộp từ giỏ hàng sẽ không được hoàn (0đ).',
        platform: 'Shopee',
        platformCode: 'shopee',
        title: productTitle,
        price,
        voucherDiscount: 0,
        netPrice: price,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: '0đ (Vi phạm quy định Giỏ hàng trống & 01 link = 01 đơn)',
        emoji: '🛒',
        bg: '#fef2f2',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'fail', title: 'Vi phạm "01 link = 01 đơn riêng biệt"', desc: 'Không hỗ trợ gộp nhiều shop từ giỏ hàng cũ.' },
          { state: 'pass', title: 'Gợi ý tối ưu', desc: 'Nếu gộp giỏ có mã giảm lớn, hãy chốt thẳng trên Shopee. Nếu mua lẻ, hãy dán link trực tiếp của sản phẩm.' },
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
        verdict: 'no',
        verdictTitle: isLiveOrVideo ? 'LINK SHOPEE LIVE / VIDEO · KHÔNG ĐƯỢC HOÀN' : 'LINK FLASH SALE · DỄ MẤT HOÀN & NHẢY GIÁ',
        verdictDesc: 'Đơn từ Shopee Live/Video bị loại theo thể lệ; Flash Sale đi qua link trung gian có thể mất giá trợ giá.',
        platform: 'Shopee',
        platformCode: 'shopee',
        title: productTitle,
        price,
        voucherDiscount: 0,
        netPrice: price,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: '0đ (Kênh bị loại trừ)',
        emoji: '⚡',
        bg: '#fef2f2',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'fail', title: 'Kênh Live / Video / Flash Sale', desc: 'Không áp dụng hoàn tiền theo quy định Shopee Affiliate.' },
          { state: 'pass', title: 'Gợi ý tối ưu', desc: 'Mở thẳng Shopee để giữ trọn giá sale.' },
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
        verdict: 'no',
        verdictTitle: 'NGÀNH HÀNG KHÔNG ÁP DỤNG HOÀN TIỀN',
        verdictDesc: 'Sản phẩm thuộc nhóm loại trừ (Thẻ nạp, E-Voucher, Dịch vụ số, Vàng miếng, Sữa dưới 24 tháng).',
        platform: 'Shopee',
        platformCode: 'shopee',
        title: productTitle,
        price,
        voucherDiscount: 0,
        netPrice: price,
        estMin: 0,
        estMax: 0,
        estMid: 0,
        rateMin: 0,
        rateMax: 0,
        rateLabel: '0đ (Danh mục loại trừ)',
        emoji: '🎟️',
        bg: '#f1f5f9',
        url: cleanUrl,
        fast48h: false,
        rules: [
          { state: 'fail', title: 'Danh mục loại trừ hoa hồng', desc: 'Sàn không hỗ trợ hoàn tiền cho danh mục này.' },
        ],
      };
    }

    const CAP = 30000;
    const estMin = Math.min(CAP, Math.round(price * cat.rateMin));
    const estMax = Math.min(CAP, Math.round(price * cat.rateMax));
    const estMid = Math.round((estMin + estMax) / 2);

    // Honest shortlink handling: vn.shp.ee / s.shopee.vn hide destination (could be Shopee Video/Live!)
    // Static web cannot follow cross-origin Shopee 302 redirects due to CORS, so ask source instead of falsely approving!
    if (isShortlink && !slugInfo.itemId) {
      return {
        key: 'real_shortlink_check',
        isRealUrl: true,
        isShortlink: true,
        needsSourceConfirm: true,
        viaShareSource,
        realUrl: cleanUrl,
        verdict: 'warn',
        verdictTitle: 'LINK RÚT GỌN SHOPEE · CẦN XÁC NHẬN NGUỒN',
        verdictDesc: `Link rút gọn (${host}) có thể trỏ tới Trang sản phẩm hoặc Shopee Video/Live. Trên app MoMo thật máy chủ tự giải mã đích link; hãy chọn nguồn bạn vừa copy để kiểm tra chính xác:`,
        platform: 'Shopee',
        platformCode: 'shopee',
        title: productTitle,
        price,
        voucherDiscount: 0,
        netPrice: price,
        estMin,
        estMax,
        estMid,
        rateMin: cat.rateMin,
        rateMax: cat.rateMax,
        rateLabel: `${(cat.rateMin * 100).toFixed(1).replace('.', ',')}% – ${(cat.rateMax * 100).toFixed(1).replace('.', ',')}% nếu là link sản phẩm thường (0đ nếu từ Video/Live)`,
        emoji: '🔗',
        bg: '#fffbeb',
        url: cleanUrl,
        fast48h: true,
        rules: [
          { state: 'pass', title: 'Tài khoản MoMo đã định danh (eKYC) & liên kết ngân hàng', desc: 'Đủ điều kiện nhận hoàn tiền về Ví / Túi Thần Tài.' },
          { state: 'warn', title: 'Cần xác nhận không phải Shopee Video / Live', desc: 'Link rút gọn vn.shp.ee từ Shopee Video bị loại (0đ hoàn) giống hệt Shopee Live.' },
          { state: 'warn', title: 'Giỏ hàng trống · 01 đơn riêng · Thanh toán trong 20–30 phút', desc: 'Không gộp nhiều shop, không bấm link KOC/quảng cáo khác.' },
        ],
      };
    }

    return {
      key: 'real_valid',
      isRealUrl: true,
      isShortlink,
      viaShareSource,
      realUrl: cleanUrl,
      shopId: slugInfo.shopId,
      itemId: slugInfo.itemId,
      verdict: 'ok',
      verdictTitle: 'HỢP LỆ · ĐỦ ĐIỀU KIỆN HOÀN TIỀN',
      verdictDesc: 'Link sản phẩm Shopee hợp lệ. Cộng dồn Freeship & Voucher Shop (không tính phí ship · chỉ áp dụng khi mở qua MoMo trước khi đặt).',
      platform: 'Shopee',
      platformCode: 'shopee',
      title: productTitle,
      price,
      voucherDiscount: 0,
      netPrice: price,
      estMin,
      estMax,
      estMid,
      rateMin: cat.rateMin,
      rateMax: cat.rateMax,
      rateLabel: `${(cat.rateMin * 100).toFixed(1).replace('.', ',')}% – ${(cat.rateMax * 100).toFixed(1).replace('.', ',')}% (${cat.name} · trần 30.000đ · không tính phí ship)`,
      emoji: cat.emoji,
      bg: cat.bg,
      url: cleanUrl,
      fast48h: true,
      rules: [
        { state: 'pass', title: 'Tài khoản MoMo đã định danh (eKYC) & liên kết ngân hàng', desc: 'Đủ điều kiện nhận hoàn tiền về Ví / Túi Thần Tài.' },
        { state: 'pass', title: 'Link sản phẩm Shopee hợp lệ', desc: `Đường dẫn sản phẩm chính thức${slugInfo.itemId ? ` (#${slugInfo.itemId})` : ''}, không dính Video/Live/Flash Sale.` },
        { state: 'pass', title: 'Cộng dồn Freeship & Voucher sàn', desc: 'Tính trên giá thực trả sau voucher & Xu (không tính phí ship).' },
        { state: 'warn', title: 'Giỏ trống · 01 đơn riêng · Không hoàn bù sau khi đặt', desc: 'Đặt liền mạch trong 20–30 phút, không gộp nhiều shop hay bấm link KOC khác.' },
      ],
    };
  }

  const MOMO_RULES_HANDBOOK = [
    {
      num: '01',
      title: 'Không mua qua Shopee Live, Shopee Video hoặc Flash Sale',
      tag: 'Kênh loại trừ',
      detail: 'Đơn từ Shopee Video/Live (kể cả link rút gọn vn.shp.ee copy từ Video) sẽ ghi đè nguồn hoa hồng sang nhà sáng tạo nội dung → 0đ hoàn. Flash Sale có thể mất giá trợ giá khi qua link trung gian.',
    },
    {
      num: '02',
      title: 'Giỏ hàng trống & 01 link = 01 đơn riêng biệt (không gộp shop)',
      tag: 'Quy định giỏ hàng',
      detail: 'Không mua sản phẩm đã bỏ sẵn trong giỏ cũ và không gộp nhiều shop trong 1 lần bấm link. Nếu gộp giỏ có mã giảm sàn lớn (vd: -25%), hãy chốt thẳng trên Shopee để giữ trọn mã.',
    },
    {
      num: '03',
      title: 'Danh mục & sản phẩm không áp dụng hoàn tiền',
      tag: 'Ngành hàng loại trừ',
      detail: 'Không áp dụng hoàn tiền cho: Thẻ nạp điện thoại, E-Voucher, dịch vụ số, vàng/trang sức vàng, sữa công thức cho trẻ dưới 24 tháng, và các shop không tham gia Shopee Affiliate.',
    },
    {
      num: '04',
      title: 'Xóa app chạy nền · Không bấm link KOC/app khác · Thanh toán trong 20–30 phút',
      tag: 'Quy tắc phiên mua (Last-click)',
      detail: 'Đóng app Shopee chạy nền trước khi mở từ MoMo, tắt AdBlock, không nhấp sang link quảng cáo/KOC/app hoàn tiền khác và hoàn tất thanh toán liền mạch trong 20–30 phút.',
    },
    {
      num: '05',
      title: 'Cộng dồn Voucher sàn · Không tính phí ship · Trần 30.000đ/đơn',
      tag: 'Cách tính hoàn tiền',
      detail: 'Cộng dồn Freeship, Voucher Shop & Voucher Shopee (trừ mã Live). Tiền hoàn tính trên giá thực trả sau trừ voucher & Shopee Xu, KHÔNG tính phí vận chuyển, tối đa 30.000đ/đơn. Hỗ trợ COD, SPayLater, Bank, ShopeePay.',
    },
    {
      num: '06',
      title: 'Thời gian đối soát (48H vs 60–120 ngày) & Không hoàn bù sau khi đặt',
      tag: 'Thời gian & Điều kiện',
      detail: 'Đơn ghi nhận trong 48H. Đơn đủ điều kiện được Hoàn Nhanh 48H; các đơn chuẩn đối soát trong 60 ngày (Unilever, du lịch, vé máy bay tới 120 ngày). Phải mở qua MoMo TRƯỚC khi đặt — không hoàn bù cho đơn đã đặt trước đó.',
    },
    {
      num: '07',
      title: 'Tài khoản MoMo định danh (eKYC), liên kết ngân hàng & Mở Túi trong 45 ngày',
      tag: 'Điều kiện tài khoản',
      detail: 'Tài khoản MoMo cần hoàn tất định danh CCCD (eKYC) và liên kết ngân hàng. Với chương trình tặng quà/thưởng vào Túi Thần Tài, cần mở Túi trong vòng 45 ngày để tránh bị thu hồi quà.',
    },
    {
      num: '08',
      title: 'Hủy đơn, Trả hàng hoặc Hoàn tiền 1 phần → Bị từ chối / Thu hồi',
      tag: 'Minh bạch đối soát',
      detail: 'Mọi đơn bị hủy, không nhận hàng, có yêu cầu Trả hàng/Hoàn tiền (kể cả 1 phần) hoặc gian lận sẽ bị Shopee hủy hoa hồng và MoMo thu hồi khoản tạm ứng kèm thông báo lý do rõ ràng.',
    },
  ];

  const BRANDS_48H = [
    { name: 'Shopee', code: 'shopee', rate: 'đến 30%', bg: '#EE4D2D', sym: 'S', active: true },
    { name: 'TikTok Shop', code: 'tiktok', rate: 'đến 16.66%', bg: '#111111', sym: '♪', active: false },
    { name: 'Lazada', code: 'lazada', rate: 'đến 35%', bg: '#0F146D', sym: 'Laz', active: false },
    { name: 'Beauty Box', code: 'beauty', rate: 'đến 12.6%', bg: '#1e293b', sym: 'BB', active: false },
    { name: 'Tiki', code: 'tiki', rate: 'đến 9%', bg: '#1A94FF', sym: 'TIKI', active: false },
    { name: 'Vascara', code: 'vascara', rate: 'đến 7.2%', bg: '#be185d', sym: 'V', active: false },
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

  const INITIAL_STATE = () => ({
    demoMode: 'mvp', // 'mvp' | 'control'
    root: 'splash', // 'splash' | 'momo-home' | 'htms' | 'ecom-sim' | 'order-detail' | 'notifs'
    htmsTab: 'home', // EXACT 5 MoMo tabs: 'home' | 'brands' | 'handbook' | 'history' | 'utils'
    selectedOrderId: null,
    histFilter: 'all', // 'all' | 'done' | 'tracking' | 'rejected' | 'fast48'
    histQuery: '',
    hideBalance: true,
    autoTui: true,
    cartConfirmed: false,
    activeScenario: null,
    ecomVoucherApplied: true,
    ecomPayMethod: 'SPayLater',
    pushPrefs: {
      onLinkOpen: true,
      onShopeeRecorded: true,
      onPayoutDone: true,
      onRejectedReason: true,
    },
    notifications: [
      {
        id: 'n1',
        orderId: '#2612054CS2CHFK',
        type: 'ok',
        unread: true,
        time: '07/12/2026 · 09:15',
        title: 'Tiền hoàn +594đ đã về Túi Thần Tài',
        body: 'Đơn Shopee #2612054CS2CHFK đã hoàn nhanh trong 48H.',
      },
      {
        id: 'n2',
        orderId: '#2612054AUJX16S',
        type: 'ok',
        unread: true,
        time: '07/12/2026 · 09:14',
        title: 'Tiền hoàn +1.947đ đã về Túi Thần Tài',
        body: 'Đơn Shopee #2612054AUJX16S đã hoàn nhanh trong 48H.',
      },
      {
        id: 'n3',
        orderId: '#2612089REV01',
        type: 'fail',
        unread: true,
        time: '09/12/2026 · 14:20',
        title: 'Đơn #2612089REV01 bị thu hồi (-12.500đ)',
        body: 'Lý do: Shopee ghi nhận Trả hàng/Hoàn tiền 1 phần. Chạm xem chi tiết.',
      },
    ],
    // Real MoMo history matching Thông's 12/12 screenshots (Tiền đã hoàn: 21.980đ · Hoàn Nhanh 48H: 11.980đ)
    orders: [
      {
        id: '#2612054CS2CHFK',
        title: 'Mã đơn: #2612054CS2CHFK',
        productName: 'Phonegrip Mini Giá Đỡ Điện Thoại 4cm (36.000đ)',
        sub: 'Shopee',
        cb: 594,
        estLabel: '594đ (1,65%)',
        status: 'done',
        step: 4,
        fast48h: true,
        buyTime: '13:26 - 05/12/2026',
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: '13:25 · 05/12', push: 'Thông báo bật phiên theo dõi', done: true },
          { step: 2, title: 'Shopee ghi nhận đơn #2612054CS2CHFK', time: '18:40 · 05/12', push: 'Thông báo sàn ghi nhận', done: true },
          { step: 3, title: 'Đối soát Hoàn Nhanh 48H', time: '06/12/2026', push: null, done: true },
          { step: 4, title: 'Đã hoàn +594đ về Túi Thần Tài', time: '09:15 · 07/12', push: 'Thông báo tiền về Ví/Túi', done: true },
        ],
      },
      {
        id: '#2612054AUJX16S',
        title: 'Mã đơn: #2612054AUJX16S',
        productName: 'Sticker Cục Sạc 20W Type C (29.500đ)',
        sub: 'Shopee',
        cb: 1947,
        estLabel: '1.947đ (6,6%)',
        status: 'done',
        step: 4,
        fast48h: true,
        buyTime: '12:51 - 05/12/2026',
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: '12:50 · 05/12', push: 'Thông báo bật phiên theo dõi', done: true },
          { step: 2, title: 'Shopee ghi nhận đơn #2612054AUJX16S', time: '17:55 · 05/12', push: 'Thông báo sàn ghi nhận', done: true },
          { step: 3, title: 'Đối soát Hoàn Nhanh 48H', time: '06/12/2026', push: null, done: true },
          { step: 4, title: 'Đã hoàn +1.947đ về Túi Thần Tài', time: '09:14 · 07/12', push: 'Thông báo tiền về Ví/Túi', done: true },
        ],
      },
      {
        id: '#BONUS10K',
        title: 'Mua đơn đầu tiên - MoMo tặng 10k',
        productName: 'Ưu đãi bạn mới · Đã cộng Túi Thần Tài',
        sub: 'Ưu đãi bạn mới',
        isGift: true,
        cb: 10000,
        estLabel: '10.000đ',
        status: 'done',
        step: 4,
        fast48h: false,
        buyTime: '11:50 - 24/11/2026',
        timeline: [
          { step: 4, title: 'Đã cộng +10.000đ ưu đãi đơn đầu tiên', time: '11:50 · 24/11', push: 'Thông báo nhận thưởng', done: true },
        ],
      },
      {
        id: '#2611233Q3DK99A',
        title: 'Mã đơn: #2611233Q3DK99A',
        productName: 'Đơn Shopee đã hoàn nhanh 48H',
        sub: 'Shopee',
        cb: 9439,
        estLabel: '9.439đ',
        status: 'done',
        step: 4,
        fast48h: true,
        buyTime: '17:11 - 23/11/2026',
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: '17:10 · 23/11', push: null, done: true },
          { step: 2, title: 'Shopee ghi nhận đơn #2611233Q3DK99A', time: '22:00 · 23/11', push: null, done: true },
          { step: 3, title: 'Đối soát Hoàn Nhanh 48H', time: '24/11/2026', push: null, done: true },
          { step: 4, title: 'Đã hoàn +9.439đ về Túi Thần Tài', time: '11:50 · 25/11', push: 'Thông báo tiền về Ví/Túi', done: true },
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
        reasonTitle: 'Đơn phát sinh Trả hàng / Hoàn tiền trên Shopee',
        reasonDetail: 'MoMo đã tạm ứng +12.500đ sau 48H. Ngày 09/12, Shopee báo đơn có yêu cầu Trả hàng/Hoàn tiền nên hoa hồng bị hủy và MoMo thu hồi lại 12.500đ.',
        reasonRule: 'Quy định Mục 5 · Đơn chỉ giữ tiền hoàn khi giao thành công và không hủy/trả hàng.',
        reasonTip: 'Nếu bạn không hủy/trả hàng, bấm "Gửi tra soát" để MoMo kiểm tra lại với Shopee trong 24 giờ.',
        disputed: false,
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: '20:14 · 06/12', push: 'Thông báo bật phiên', done: true },
          { step: 2, title: 'Shopee ghi nhận đơn #2612089REV01', time: '08:30 · 07/12', push: 'Thông báo sàn ghi nhận', done: true },
          { step: 3, title: 'Tạm ứng Hoàn Nhanh 48H (+12.500đ)', time: '10:00 · 08/12', push: 'Thông báo tiền về Ví', done: true },
          { step: 4, title: 'Thu hồi (-12.500đ) · Có lý do cụ thể', time: '14:20 · 09/12', push: 'Thông báo kèm lý do', fail: true },
        ],
      },
      {
        id: '#2612071REJ02',
        title: 'Mã đơn: #2612071REJ02',
        productName: 'Kem Chống Nắng 50ml (220.000đ)',
        sub: 'Shopee',
        cb: 0,
        estLabel: 'Dự kiến ~11.000đ',
        status: 'rejected',
        step: 2,
        fast48h: false,
        buyTime: '21:05 - 07/12/2026',
        reasonTitle: 'Đơn đặt qua Shopee Live làm ghi đè mã theo dõi',
        reasonDetail: 'Sau khi mở Shopee từ MoMo lúc 21:02, bạn đã bấm vào khung Shopee Live trước khi thanh toán nên Shopee tính hoa hồng cho phiên Live.',
        reasonRule: 'Quy định Mục 1 · Không bấm vào Shopee Live hoặc Shopee Video trong phiên hoàn tiền.',
        reasonTip: 'Lần sau kiểm tra trước khi mua: nếu muốn săn mã Live, cứ mua thẳng trên Shopee.',
        disputed: false,
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: '21:02 · 07/12', push: 'Thông báo bật phiên', done: true },
          { step: 2, title: 'Bị từ chối (Ghi đè nguồn Shopee Live)', time: '09:00 · 08/12', push: 'Thông báo lý do từ chối', fail: true },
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...S, activeScenario: null }));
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
    return { pending, done, fast48, total: pending + done, activeTrackingCount, unreadNotifs };
  }

  /* ================= ZERO-PII ANALYTICS ================= */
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
      box.innerHTML = `<div style="color:#64748b;">Chưa có sự kiện. Hãy thao tác trên màn hình điện thoại...</div>`;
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
        ? `Đang bật <b>Màn MoMo hiện tại</b>: chỉ hiện Dự kiến hoàn + mẹo khuyên tách đơn, chưa có kiểm tra quy định &amp; thông báo từng bước.`
        : `Đang bật <b>Bản đề xuất Deal-Safe</b>: kiểm tra quy định (cả Dán link &amp; Mua sắm ngay) + Hành trình 4 bước &amp; Thông báo đẩy từng mốc.`;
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
      <svg width="170" height="148" viewBox="0 0 210 180" fill="none">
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
      <svg width="96" height="82" viewBox="0 0 120 100" fill="none">
        <path d="M34 48C38 22 65 20 74 36" stroke="#7c3aed" stroke-width="3" stroke-dasharray="3 5" stroke-linecap="round"/>
        <text x="77" y="34" font-size="18">🦋</text>
        <polygon points="24,48 96,48 88,34 32,34" fill="#f472b6"/>
        <rect x="24" y="48" width="72" height="42" rx="6" fill="#fce7f3" stroke="#db2777" stroke-width="2.5"/>
        <rect x="48" y="56" width="24" height="7" rx="3.5" fill="#fff" stroke="#db2777" stroke-width="2"/>
      </svg>`,
  };

  /* ================= PUSH NOTIFICATION BANNER + REAL OS PUSH ================= */
  let toastTimer = null;
  function pushMoMoNotification(title, body, orderId = null, type = 'info', durationMs = 6000, saveToInbox = true) {
    const sentNative = fireNativeOSNotification(title, body, orderId, 'momo-htms-' + (orderId || Date.now()));

    if (saveToInbox) {
      S.notifications.unshift({
        id: 'n_' + Date.now(),
        orderId,
        type,
        unread: true,
        nativeSent: sentNative,
        time: 'Vừa xong · ' + timeHHMM(),
        title,
        body,
      });
      if (S.notifications.length > 30) S.notifications = S.notifications.slice(0, 30);
      saveState();
    }

    const el = document.getElementById('osToast');
    if (!el) return;
    el.innerHTML = `
      <div style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;" onclick="${orderId ? `App.openOrderDetail('${esc(orderId)}')` : `App.hideOsToast()`}">
        <div style="width:36px;height:36px;border-radius:9px;background:#a50064;color:#fff;font-weight:800;font-size:10px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;flex:none;">
          mo<br/>mo
        </div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:2px;">
            <b style="font-size:12px;color:#fff;">${esc(title)}</b>
            <span style="font-size:9.5px;color:rgba(255,255,255,0.65);flex:none;">bây giờ</span>
          </div>
          <div style="font-size:11.5px;line-height:1.38;color:rgba(255,255,255,0.92);">${esc(body)}</div>
        </div>
      </div>
    `;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    if (durationMs > 0) toastTimer = setTimeout(() => el.classList.remove('show'), durationMs);
  }

  function hideOsToast() {
    const el = document.getElementById('osToast');
    if (el) el.classList.remove('show');
  }

  function openSheet(html) {
    document.getElementById('bottomSheet').innerHTML = `<div class="sheet-handle"></div>${html}`;
    document.getElementById('sheetBackdrop').classList.add('open');
    document.getElementById('bottomSheet').classList.add('open');
  }
  function closeSheet() {
    document.getElementById('sheetBackdrop').classList.remove('open');
    document.getElementById('bottomSheet').classList.remove('open');
  }

  /* ================= SCREEN 0: MINIMALIST MOMO SPLASH BANNER ================= */
  function renderSplash() {
    return `
      <div class="splash-screen">
        <div class="splash-top-bar">
          <div class="splash-season-pill">✨ HOÀN TIỀN MUA SẮM · 12.12</div>
          <button class="splash-skip" onclick="App.dismissSplash()">Bỏ qua ✕</button>
        </div>

        <div class="splash-center">
          <div class="splash-hero-art">${SVG.splashShieldHero()}</div>
          <div class="splash-kicker">TIỀN THẬT VỀ VÍ MOMO</div>
          <h2 class="splash-title">Biết Chắc Trước Khi Mua<br/><span>Tiền Về Ví, Dùng Mọi Nơi!</span></h2>
          <p class="splash-sub">Kiểm tra điều kiện hoàn tiền Shopee ngay trước khi mua và nhận thông báo rõ ràng từng bước.</p>

          <div class="splash-partners">
            <span class="partner-dot" style="background:#EE4D2D;">S</span>
            <span style="font-size:11.5px;font-weight:700;color:#831843;padding-left:2px;">Hoàn nhanh 48H · Cộng dồn Voucher sàn Shopee</span>
          </div>

          <button class="splash-cta" style="margin-top:8px;" onclick="App.enterFromSplash()">Mở Hoàn Tiền Mua Sắm →</button>
        </div>

        <div class="splash-footer-brand">
          <div class="momo-square-logo">mo<br/>mo</div>
          <div style="font-size:11.5px;line-height:1.25;color:#3f1d38;">
            <b>Hoàn Tiền Mua Sắm</b><br/><span style="color:#d82d8b;font-weight:800;">Hoàn nhanh 48H về Ví</span>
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
                <input id="homeSearchInput" type="text" placeholder="Tìm dịch vụ hoặc dán link Shopee..." style="border:0;background:transparent;outline:none;font-size:12px;width:100%;font-family:inherit;" />
              </form>
              <div class="momo-hdr-icon" onclick="App.openNotifCenter()" style="cursor:pointer;" title="Thông báo">🔔${totals.unreadNotifs ? `<span class="hdr-badge">${totals.unreadNotifs}</span>` : ''}</div>
              <div class="momo-hdr-icon" onclick="App.openSplash()" style="cursor:pointer;" title="Banner">✨</div>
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
                  <div class="w-title">🛍️ Tiền đã hoàn</div>
                  <div class="w-val">${vnd(totals.done)} ›</div>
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
                <span>🧧 Đã bật tự động hoàn tiền về Túi Thần Tài</span>
                <span>›</span>
              </div>
            </div>
          </div>

          <div class="home-mini-promo" onclick="App.goHTMS('home')">
            <div class="hmp-icon">🛍️</div>
            <div class="hmp-text">
              <span class="hmp-tag">HOÀN TIỀN MUA SẮM · 48H</span>
              <h4>Biết chắc đơn Shopee được hoàn trước khi mua</h4>
              <p>Kiểm tra nhanh trong 1 giây · Tiền thật về Ví MoMo</p>
            </div>
            <span class="hmp-go">Mở</span>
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
        </div>

        <nav class="momo-bottom-nav">
          <button class="mbn-btn active">
            <span style="background:#d82d8b;color:#fff;font-size:8px;font-weight:800;padding:3px 4px;border-radius:6px;line-height:1;">mo<br/>mo</span>
            <span>MoMo</span>
          </button>
          <button class="mbn-btn mbn-htms-btn" onclick="App.goHTMS('home')">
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
          <button class="mbn-btn" onclick="App.goHTMS('utils')">
            <span style="font-size:18px;">👤</span>
            <span>Tôi</span>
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

        <!-- EXACT 5 MOMO HTMS TABS (matching real 12/12 screenshots) -->
        <nav class="htms-bottom-nav">
          <button class="hbn-btn ${S.htmsTab === 'home' ? 'active' : ''}" onclick="App.goHTMS('home')">
            <span style="font-size:17px;">🏠</span>
            <span>Trang chủ</span>
          </button>
          <button class="hbn-btn ${S.htmsTab === 'brands' ? 'active' : ''}" onclick="App.goHTMS('brands')">
            <span style="font-size:17px;">🔍</span>
            <span>Thương hiệu</span>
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
          <button class="hbn-btn ${S.htmsTab === 'utils' ? 'active' : ''}" onclick="App.goHTMS('utils')" style="position:relative;">
            ${totals.unreadNotifs ? `<span class="hbn-badge">${totals.unreadNotifs}</span>` : ''}
            <span style="font-size:17px;">⊞</span>
            <span>Tiện ích</span>
          </button>
        </nav>
      </div>
    `;
  }

  /* ================= TAB 1: TRANG CHỦ HTMS (ULTRA-MINIMAL 3 BLOCKS) ================= */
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
          <div class="htms-top-tools">
            <button class="htms-tool-pill" onclick="App.openNotifCenter()" title="Thông báo hoàn tiền">🔔${totals.unreadNotifs ? ` ${totals.unreadNotifs}` : ''}</button>
            <button class="htms-tool-pill" onclick="App.goRoot('momo-home')">🏠</button>
          </div>
        </div>

        <div class="htms-hero-row">
          <div class="htms-hero-copy">
            <h2>${
              isMvp
                ? `Biết chắc <span class="htms-rate-chip">trước khi mua</span> · Tiền thật về Ví`
                : `Dán link mua sắm · Hoàn tiền <span class="htms-rate-chip">đến 30%</span>`
            }</h2>
          </div>
          <div style="font-size:34px;flex:none;">🛍️</div>
        </div>

        <!-- BLOCK 1: CLEAN PASTE LINK CARD (LUỒNG 1) -->
        <div class="htms-paste-card">
          <div class="paste-input-row">
            <span>🔗</span>
            <input id="htmsLinkInput" type="text" placeholder="Dán link sản phẩm Shopee..." onkeydown="if(event.key==='Enter') App.handlePasteInput(false)" />
            <button class="btn-paste-pink" onclick="App.handlePasteInput(true)">Dán</button>
          </div>

          <div class="scenario-chips" style="margin-top:8px;">
            <button class="sc-chip" onclick="App.openScenario('valid_300k')">Đơn 300k</button>
            <button class="sc-chip bad" onclick="App.openScenario('cart_1m')">Gộp giỏ 1tr</button>
            <button class="sc-chip bad" onclick="App.openScenario('flash_live')">Flash Sale / Live</button>
          </div>

          <div class="htms-48h-note" style="margin-top:7px;">
            ${
              isMvp
                ? '🛡️ Tự kiểm tra điều kiện hoàn tiền trước khi sang Shopee · Báo thông báo theo từng mốc.'
                : '📌 Nhớ nha: không mua qua livestream/video. Hoàn nhanh 48H với mọi phương thức thanh toán.'
            }
          </div>
        </div>
      </div>

      <!-- BLOCK 2: AUTHENTIC MOMO PINK SUMMARY CARD -->
      <div class="cb-summary-card">
        <div class="cb-sum-top" onclick="App.goHTMS('history')" style="cursor:pointer;">
          <div class="cb-sum-head">
            <strong>Tiền đã hoàn</strong>
            <span class="cb-sum-total">${vnd(totals.done)} ›</span>
          </div>
          <div class="cb-split">
            <div class="cb-split-col">
              <small>Chờ xác nhận</small>
              <b>${vnd(totals.pending)}</b>
            </div>
            <div class="cb-split-col">
              <small>Hoàn Nhanh 48H</small>
              <b style="color:#16a34a;">${vnd(totals.fast48)}</b>
            </div>
          </div>
        </div>
        <div class="cb-tui-bar" onclick="App.toggleAutoTui()">
          <span>🧧 ${S.autoTui ? 'Đã bật tự động hoàn tiền về Túi' : 'Bật tự động hoàn tiền về Túi'}</span>
          <span class="try-link">Cài đặt</span>
        </div>
      </div>

      <!-- BLOCK 3: BRAND GRID (TAPPING SHOPEE = LUỒNG 2 PRE-CHECK CẤP PHIÊN!) -->
      <div style="padding:10px 14px 4px;display:flex;justify-content:space-between;align-items:center;">
        <div style="font-size:14px;font-weight:800;color:#111827;">Mua sắm hoàn nhanh 48H</div>
        <span style="font-size:11.5px;color:#d82d8b;font-weight:700;cursor:pointer;" onclick="App.goHTMS('brands')">Xem tất cả ›</span>
      </div>

      <div class="brand-grid-3x3">
        ${BRANDS_48H.map(
          (b) => `
          <div class="brand-tile" onclick="${b.active ? `App.openShopeeSessionPrecheck()` : `App.openOtherBrand('${b.name}')`}">
            <span class="brand-48h" style="${b.active ? '' : 'background:#f1f5f9;color:#64748b;'}">${b.active ? '48H' : 'Sắp mở'}</span>
            <div class="brand-logo-box" style="background:${b.bg};">${b.sym}</div>
            <b>${b.name}</b>
            <small>Hoàn ${b.rate}</small>
          </div>
        `
        ).join('')}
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
        </div>
      </div>

      <div class="htms-card" style="margin-top:8px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div class="brand-logo-box" style="background:#EE4D2D;width:48px;height:48px;font-size:20px;">S</div>
          <div style="flex:1;">
            <div style="font-size:14px;font-weight:800;color:#111827;">Shopee</div>
            <div style="font-size:11.5px;color:#16a34a;font-weight:700;">Hoàn nhanh 48H · đến 30%</div>
          </div>
          <button class="btn-paste-pink" onclick="App.openShopeeSessionPrecheck()">Mua ngay</button>
        </div>
        <div style="font-size:11.5px;color:#64748b;margin-top:8px;padding-top:8px;border-top:1px solid #f1f5f9;line-height:1.45;">
          Hỗ trợ kiểm tra điều kiện trước khi mua (cả khi dán link sản phẩm lẫn khi bấm Mua ngay sang Shopee).
        </div>
      </div>

      <div class="brand-grid-3x3">
        ${BRANDS_48H.filter((b) => !b.active)
          .map(
            (b) => `
          <div class="brand-tile" onclick="App.openOtherBrand('${b.name}')">
            <span class="brand-48h" style="background:#f1f5f9;color:#64748b;">Sắp mở</span>
            <div class="brand-logo-box" style="background:${b.bg};">${b.sym}</div>
            <b>${b.name}</b>
            <small>Hoàn ${b.rate}</small>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  /* ================= TAB 3: SỔ TAY HOÀN ================= */
  function renderHTMSHandbookTab() {
    return `
      <div class="htms-mint-top" style="padding-bottom:10px;">
        <div class="htms-nav-bar">
          <button class="htms-back" onclick="App.goHTMS('home')">
            <span class="htms-back-circle">←</span>
            <span>Sổ tay hoàn</span>
          </button>
        </div>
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

  /* ================= TAB 4: LỊCH SỬ HOÀN (PIXEL-FAITHFUL TO 12/12 SCREENSHOTS) ================= */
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
          <div class="htms-top-tools">
            <button class="htms-tool-pill" onclick="App.openNotifCenter()">🔔${totals.unreadNotifs ? ` ${totals.unreadNotifs}` : ''}</button>
            <button class="htms-tool-pill" onclick="App.goRoot('momo-home')">🏠</button>
          </div>
        </div>

        <div class="cb-summary-card" style="margin:6px 0 0;">
          <div class="cb-sum-top">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
              <span style="font-size:13px;font-weight:700;color:#111827;">Tiền đã hoàn</span>
              <b style="font-size:15px;color:#111827;">${vnd(totals.done)}</b>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#16a34a;font-weight:700;">
              <span>⚡ Hoàn Nhanh 48H</span>
              <span>${vnd(totals.fast48)}</span>
            </div>
            ${
              totals.pending > 0
                ? `<div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:#a50064;font-weight:700;margin-top:5px;padding-top:5px;border-top:1px dashed #f9a8d4;">
                    <span>Đang theo dõi / chờ xác nhận</span>
                    <span>~${vnd(totals.pending)}</span>
                  </div>`
                : ''
            }
          </div>
          <div class="cb-tui-bar" onclick="App.toggleAutoTui()">
            <span>🧧 ${S.autoTui ? 'Đã bật tự động hoàn tiền về Túi' : 'Bật tự động hoàn tiền về Túi'}</span>
            <span class="try-link">Cài đặt</span>
          </div>
        </div>
      </div>

      <div style="padding:10px 14px 2px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:14px;font-weight:800;color:#111827;">Lịch sử hoàn tiền</span>
        <span style="font-size:11px;color:#d82d8b;font-weight:700;cursor:pointer;" onclick="App.goHTMS('utils')">Cài thông báo ›</span>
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
                    ? { color: '#dc2626', text: 'BỊ TỪ CHỐI', sign: '' }
                    : o.step === 1
                    ? { color: '#a50064', text: 'ĐÃ MỞ LINK', sign: '~' }
                    : o.step === 2
                    ? { color: '#d97706', text: 'SÀN GHI NHẬN', sign: '~' }
                    : { color: '#0284c7', text: 'CHỜ ĐỐI SOÁT', sign: '~' };

                return `
                  <div class="hist-order-row" onclick="App.openOrderDetail('${esc(o.id)}')">
                    <div class="hist-order-ico" style="${o.isGift ? 'background:#fdf2f8;color:#d82d8b;font-size:18px;' : 'background:#fff7ed;color:#ee4d2d;font-weight:800;font-size:16px;'}">${o.isGift ? '🎁' : 'S'}</div>
                    <div class="hist-order-mid">
                      <b>${esc(o.title)}</b>
                      <small>${esc(o.sub)} | ${esc(o.buyTime)}</small>
                      ${
                        o.status === 'revoked' || o.status === 'rejected'
                          ? `<span class="hist-48h-pill" style="background:#fef2f2;color:#b91c1c;">Xem lý do chi tiết ›</span>`
                          : o.status === 'tracking'
                          ? `<span class="hist-48h-pill" style="background:#fdf2f8;color:#a50064;">Bước ${o.step}/4 · Đang theo dõi ›</span>`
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
              <div style="font-size:11.5px;color:#64748b;margin-top:3px;">Mua sắm ngay để nhận hoàn tiền</div>
            </div>`
      }
    `;
  }

  /* ================= TAB 5: TIỆN ÍCH (EXACT MOMO 5TH TAB · PUSH SETTINGS) ================= */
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
          <div class="htms-top-tools">
            <button class="htms-tool-pill" onclick="App.openNotifCenter()">🔔 Hộp thư (${totals.unreadNotifs})</button>
          </div>
        </div>
      </div>

      <!-- Push Notification Permission & Per-Step Toggles -->
      <div class="htms-card" style="margin-top:8px;">
        <div class="htms-card-head">
          <h3>🔔 Thông báo hành trình hoàn tiền</h3>
          <span style="font-size:10.5px;font-weight:800;color:${perm === 'granted' ? '#16a34a' : '#d82d8b'};">${perm === 'granted' ? 'Đã bật' : 'Chưa bật'}</span>
        </div>
        <p style="font-size:11.5px;color:#64748b;line-height:1.42;margin-bottom:8px;">
          Nhận thông báo tách riêng khỏi tin khuyến mãi để luôn biết đơn đang ở bước nào và khi nào tiền về Ví.
        </p>

        ${
          perm !== 'granted'
            ? `<button class="btn-primary" style="padding:9px;font-size:12px;margin-bottom:8px;" onclick="App.requestNativeNotifications()">Bật thông báo trên thiết bị</button>`
            : `<button class="btn-secondary" style="padding:8px;font-size:11.5px;margin-bottom:8px;color:#15803d;border-color:#86efac;background:#f0fdf4;" onclick="App.testNativeNotification()">Gửi thử thông báo ngay</button>`
        }

        <div class="notif-toggle-row">
          <div><b>Khi vừa mở phiên Shopee</b><div style="font-size:10.5px;color:#64748b;">Xác nhận đã bắt đầu theo dõi đơn</div></div>
          <button class="switch-pill ${S.pushPrefs.onLinkOpen ? 'on' : ''}" onclick="App.togglePushPref('onLinkOpen')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>Khi Shopee ghi nhận đơn</b><div style="font-size:10.5px;color:#64748b;">Báo mã đơn &amp; số tiền dự kiến (≤48H)</div></div>
          <button class="switch-pill ${S.pushPrefs.onShopeeRecorded ? 'on' : ''}" onclick="App.togglePushPref('onShopeeRecorded')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>Khi tiền hoàn đã về Ví / Túi</b><div style="font-size:10.5px;color:#64748b;">Báo ngay khi hoàn tất Hoàn Nhanh 48H</div></div>
          <button class="switch-pill ${S.pushPrefs.onPayoutDone ? 'on' : ''}" onclick="App.togglePushPref('onPayoutDone')"></button>
        </div>
        <div class="notif-toggle-row">
          <div><b>Khi đơn bị từ chối / thu hồi</b><div style="font-size:10.5px;color:#64748b;">Kèm lý do cụ thể &amp; nút gửi tra soát</div></div>
          <button class="switch-pill ${S.pushPrefs.onRejectedReason ? 'on' : ''}" onclick="App.togglePushPref('onRejectedReason')"></button>
        </div>
      </div>

      <div class="htms-card">
        <div class="notif-toggle-row" style="border:0;padding:2px 0;">
          <div><b>🧧 Tự động hoàn về Túi Thần Tài</b><div style="font-size:10.5px;color:#64748b;">Sinh lời tự động 4%/năm từ tiền hoàn</div></div>
          <button class="switch-pill ${S.autoTui ? 'on' : ''}" onclick="App.toggleAutoTui()"></button>
        </div>
      </div>

      <div class="htms-card" onclick="App.openNotifCenter()" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;">
        <div>
          <b style="font-size:12.5px;color:#111827;">📬 Hộp thư thông báo hoàn tiền</b>
          <div style="font-size:11px;color:#64748b;">Xem lại toàn bộ thông báo trạng thái đơn (${S.notifications.length})</div>
        </div>
        <span style="color:#d82d8b;font-weight:800;">›</span>
      </div>
    `;
  }

  /* ================= NOTIFICATION INBOX SCREEN ================= */
  function renderNotifsScreen() {
    return `
      <div class="htms-wrap">
        <div class="htms-scroll" style="padding-bottom:24px;">
          <div class="history-pink-top" style="padding-bottom:10px;">
            <div class="htms-nav-bar">
              <button class="htms-back" onclick="App.goHTMS('home')">
                <span class="htms-back-circle">←</span>
                <span>Thông báo hoàn tiền</span>
              </button>
              <div class="htms-top-tools">
                <button class="htms-tool-pill" onclick="App.markAllNotifsRead()">Đã đọc hết</button>
              </div>
            </div>
          </div>

          <div style="padding:10px 14px;">
            ${S.notifications
              .map(
                (n) => `
              <div class="notif-feed-item ${n.unread ? 'unread' : ''} ${esc(n.type)}" onclick="${n.orderId ? `App.openOrderDetail('${esc(n.orderId)}')` : ''}">
                <b>${esc(n.title)}</b>
                <p>${esc(n.body)}</p>
                <small>${esc(n.time)} ${n.orderId ? '· Xem đơn hàng ›' : ''}</small>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ================= ORDER DETAIL SCREEN (4 STEPS + REASON) ================= */
  function renderOrderDetail() {
    const o = S.orders.find((x) => x.id === S.selectedOrderId) || S.orders[0];
    if (!o) return renderHTMS();

    const isFail = o.status === 'revoked' || o.status === 'rejected';
    const stPillBg = o.status === 'done' ? '#dcfce7;color:#16a34a' : isFail ? '#fee2e2;color:#dc2626' : '#fce7f3;color:#a50064';
    const stLabel =
      o.status === 'done'
        ? 'Đã hoàn'
        : o.status === 'revoked'
        ? 'Bị thu hồi'
        : o.status === 'rejected'
        ? 'Bị từ chối'
        : o.step === 1
        ? 'Đã mở link'
        : o.step === 2
        ? 'Sàn đã ghi nhận'
        : 'Chờ đối soát';

    const stepLabels = ['Đã mở link', 'Sàn ghi nhận', 'Chờ đối soát', isFail ? (o.status === 'revoked' ? 'Bị thu hồi' : 'Bị từ chối') : 'Đã về Ví'];

    return `
      <div class="htms-wrap">
        <div class="htms-scroll" style="padding-bottom:32px;">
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
              <div class="hist-order-ico" style="background:#EE4D2D;color:#fff;font-weight:800;">S</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:11.5px;color:#475569;font-weight:600;">${esc(o.productName)}</div>
                <div style="font-size:19px;font-weight:800;color:${o.status === 'revoked' ? '#dc2626' : '#111827'};margin-top:2px;">
                  ${o.status === 'revoked' ? '-' : o.status === 'done' ? '+' : '~'}${vnd(o.cb)}
                </div>
              </div>
            </div>

            <div class="detail-row">
              <span class="lbl">Trạng thái</span>
              <span style="padding:3px 10px;border-radius:99px;font-size:11px;font-weight:800;background:${stPillBg};">${stLabel}</span>
            </div>
            <div class="detail-row">
              <span class="lbl">Mức hoàn</span>
              <b>${esc(o.estLabel || vnd(o.cb))}</b>
            </div>
            <div class="detail-row">
              <span class="lbl">Thời gian</span>
              <b>${esc(o.buyTime)}</b>
            </div>
            <div class="detail-row">
              <span class="lbl">Mã đơn / Phiên</span>
              <b style="cursor:pointer;" onclick="App.copyText('${esc(o.id)}')">${esc(o.id)} 📋</b>
            </div>
            ${
              o.sourceUrl
                ? `<div class="detail-row">
                    <span class="lbl">Liên kết Shopee</span>
                    <a href="${esc(o.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="color:#d82d8b;font-weight:700;font-size:11.5px;text-decoration:none;">Mở lại Shopee ↗</a>
                  </div>`
                : ''
            }
            <div class="detail-row">
              <span class="lbl">Nhận tiền về</span>
              <b>${S.autoTui ? 'Túi Thần Tài' : 'Ví MoMo'}</b>
            </div>
          </div>

          <div class="htms-card">
            <div style="font-size:13px;font-weight:800;color:#111827;margin-bottom:4px;">Hành trình đơn hàng</div>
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
                    <h4>Vì sao đơn này ${o.status === 'revoked' ? 'bị thu hồi' : 'bị từ chối'}?</h4>
                    <p><b>${esc(o.reasonTitle)}</b></p>
                    <p>${esc(o.reasonDetail)}</p>
                    <div class="reason-rule-cite">
                      <b>Căn cứ:</b> ${esc(o.reasonRule)}<br/>
                      <b>Gợi ý:</b> ${esc(o.reasonTip)}
                    </div>
                    <div style="display:flex;gap:8px;margin-top:10px;">
                      <button class="btn-primary" style="padding:9px;font-size:11.5px;background:${o.disputed ? '#16a34a' : '#b91c1c'};" onclick="App.disputeOrder('${esc(o.id)}')">
                        ${o.disputed ? '✓ Đã gửi tra soát (≤24h)' : 'Gửi tra soát ngay'}
                      </button>
                      <button class="btn-secondary" style="padding:9px;font-size:11.5px;width:auto;" onclick="App.goHTMS('handbook')">Xem quy định</button>
                    </div>
                  </div>`
                : ''
            }

            ${
              o.status === 'tracking'
                ? `<div style="margin-top:12px;padding-top:10px;border-top:1px dashed #e2e8f0;display:flex;flex-direction:column;gap:7px;">
                    <button class="btn-primary" style="padding:9.5px;font-size:12px;" onclick="App.advanceOrderStep('${esc(o.id)}')">
                      ⏩ ${
                        o.step === 1
                          ? 'Cập nhật Bước 2: Shopee ghi nhận đơn + Thông báo'
                          : o.step === 2
                          ? 'Cập nhật Bước 3: Chờ đối soát 48H'
                          : 'Cập nhật Bước 4: Tiền hoàn về Ví + Thông báo'
                      }
                    </button>
                    <button class="btn-secondary" style="padding:8.5px;font-size:11.5px;background:#fef2f2;border-color:#fca5a5;color:#991b1b;" onclick="App.simulateRevokeOrder('${esc(o.id)}')">
                      Xem tình huống đơn bị thu hồi có lý do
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
          <button style="background:rgba(255,255,255,0.22);border:0;color:#fff;border-radius:99px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;" onclick="App.goHTMS('home')">
            ← MoMo
          </button>
          <span style="font-size:13px;font-weight:800;color:#fff;">Shopee · Thanh toán</span>
          <span style="width:42px;"></span>
        </div>

        <div class="ecom-body">
          <div style="background:#fff;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #f1f5f9;">
            <div style="display:flex;gap:10px;align-items:center;">
              <div style="width:58px;height:58px;border-radius:12px;background:${sc.bg};display:flex;align-items:center;justify-content:center;font-size:28px;flex:none;">${sc.emoji}</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:12.5px;font-weight:700;color:#111827;line-height:1.35;">${esc(sc.title)}</div>
                <div style="font-size:14px;font-weight:800;color:#ee4d2d;margin-top:4px;">${vnd(sc.price)}</div>
              </div>
            </div>
          </div>

          <div style="background:#fff;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #f1f5f9;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <b style="font-size:12.5px;color:#111827;">Shopee Voucher &amp; Freeship</b>
              <button class="pill-btn ${S.ecomVoucherApplied ? 'active' : ''}" style="${S.ecomVoucherApplied ? 'background:#ee4d2d;border-color:#ee4d2d;' : ''}" onclick="App.toggleEcomVoucher()">
                ${S.ecomVoucherApplied ? `Đã áp -${vnd(sc.voucherDiscount)}` : 'Áp mã giảm'}
              </button>
            </div>
            <div style="font-size:11px;color:#16a34a;font-weight:600;">
              ✓ Cộng dồn với hoàn tiền MoMo (tính trên ${vnd(finalPrice)}).
            </div>
          </div>

          <div style="background:#fff;border-radius:14px;padding:12px;margin-bottom:10px;border:1px solid #f1f5f9;">
            <div style="font-size:12.5px;font-weight:800;margin-bottom:8px;">Phương thức thanh toán</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${['SPayLater', 'Ngân hàng', 'COD tiền mặt']
                .map(
                  (m) => `<button class="pill-btn ${S.ecomPayMethod === m ? 'active' : ''}" style="${S.ecomPayMethod === m ? 'background:#ee4d2d;border-color:#ee4d2d;' : ''}" onclick="App.setEcomPay('${m}')">${m}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="ecom-footer" style="flex-direction:column;gap:6px;">
          <div style="width:100%;display:flex;justify-content:space-between;font-size:12px;">
            <span style="color:#64748b;">Tổng thanh toán:</span>
            <b style="font-size:15px;color:#ee4d2d;">${vnd(finalPrice)}</b>
          </div>
          <button class="btn-primary" style="background:#ee4d2d;padding:12px;font-size:13.5px;" onclick="App.completeShopeeOrder(${estShown})">
            Đặt hàng ngay
          </button>
        </div>
      </div>
    `;
  }

  /* ================= F2 LAYER 2: SESSION PRE-CHECK (BẤM LOGO SHOPEE "MUA SẮM NGAY") ================= */
  function openShopeeSessionPrecheckSheet() {
    track('f2_session_precheck_opened', { mode: S.demoMode });

    if (S.demoMode === 'control') {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:15px;font-weight:800;">Hoàn tiền Shopee</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
        </div>
        <p style="font-size:12px;color:#475569;line-height:1.5;margin-bottom:12px;">
          • Giỏ hàng trống, xóa ứng dụng chạy nền trước khi mua.<br/>
          • Chỉ sử dụng 01 lần bấm "Mua ngay" cho 01 đơn hàng.<br/>
          • Không mua qua Livestream / Video.
        </p>
        <button class="btn-primary" onclick="App.launchShopeeSession(true)">Mua sắm ngay</button>
      `);
      return;
    }

    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-size:10px;font-weight:800;background:#fce7f3;color:#a50064;padding:3px 8px;border-radius:99px;">KIỂM TRA NHANH TRƯỚC KHI SANG SHOPEE</span>
        <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
      </div>

      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
        <div class="brand-logo-box" style="background:#EE4D2D;width:44px;height:44px;font-size:19px;">S</div>
        <div>
          <div style="font-size:13.5px;font-weight:800;color:#111827;">Mua sắm trên Shopee</div>
          <div style="font-size:11.5px;color:#16a34a;font-weight:700;">Hoàn ước tính 1% – 6,6% (trần 30.000đ · Hoàn nhanh 48H)</div>
        </div>
      </div>

      <div class="f2-rules-card">
        <div class="f2-rules-head">
          <span>3 lưu ý để chắc chắn được hoàn</span>
        </div>
        <div class="f2-rule-item">
          <span class="f2-rule-dot fail">✕</span>
          <div><b>Không dùng giỏ cũ &amp; không gộp nhiều shop:</b> Chỉ tính cho 01 đơn hàng riêng biệt sau khi mở từ MoMo.</div>
        </div>
        <div class="f2-rule-item">
          <span class="f2-rule-dot fail">✕</span>
          <div><b>Không bấm Shopee Live / Video / Flash Sale:</b> Các kênh này bị loại trừ và dễ mất giá ưu đãi.</div>
        </div>
        <div class="f2-rule-item">
          <span class="f2-rule-dot pass">✓</span>
          <div><b>Cộng dồn Freeship &amp; Voucher Shop:</b> Nếu cần gộp giỏ áp mã sàn lớn (-25%), cứ mua thẳng Shopee để giữ mã!</div>
        </div>
      </div>

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;font-size:11px;color:#475569;margin-bottom:10px;">
        💡 Đã có sẵn sản phẩm muốn mua? <b style="color:#d82d8b;cursor:pointer;" onclick="App.closeSheet(); document.getElementById('htmsLinkInput')?.focus();">Dán link vào ô Trang chủ</b> để hệ thống kiểm tra tự động theo đúng sản phẩm.
      </div>

      <button class="btn-primary" style="padding:12px;font-size:13px;" onclick="App.launchShopeeSession(true)">
        Mở Shopee &amp; Bật theo dõi đơn ↗
      </button>
      <button class="btn-secondary" style="margin-top:7px;padding:9px;font-size:11.5px;" onclick="App.closeSheet()">
        Quay lại dán link cụ thể
      </button>
    `);
  }

  /* ================= F2 LAYER 1: PRODUCT-LEVEL PRE-CHECK SHEET ================= */
  function openF2CheckSheet(sc) {
    S.activeScenario = sc;
    S.cartConfirmed = false;
    track('f2_precheck_opened', {
      scenario: sc.key,
      is_real_url: !!sc.isRealUrl,
      verdict: sc.verdict,
      mode: S.demoMode,
    });

    // CONTROL MODE (Test 5.1 Baseline — exact old MoMo sheet)
    if (S.demoMode === 'control') {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:14.5px;font-weight:800;">Dán link sản phẩm</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
        </div>

        <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
          <div style="width:56px;height:56px;border-radius:12px;background:${sc.bg};display:flex;align-items:center;justify-content:center;font-size:28px;flex:none;">${sc.emoji}</div>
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
            • <b>Không thêm sẵn sản phẩm vào giỏ hàng.</b><br/>
            • <b>Không mua qua Livestream/Video.</b><br/>
            • <b>Mẹo nhỏ:</b> Hãy tách thành nhiều đơn hàng để tối ưu hóa số tiền hoàn được nhận.
          </div>
        </div>

        <button class="btn-primary" style="padding:12px;font-size:14px;" onclick="App.proceedToShopee()">Mua ngay</button>
      `);
      return;
    }

    // DEAL-SAFE MINIMALIST MOMO SHEET
    const vIcon = sc.verdict === 'ok' ? '✅' : sc.verdict === 'warn' ? '⚠️' : '🚫';
    const estRangeText = sc.verdict === 'no' ? '0đ (Không hoàn)' : `${vnd(sc.estMin)} – ${vnd(sc.estMax)}`;

    const shortlinkConfirmHtml = sc.needsSourceConfirm
      ? `<div style="display:flex;flex-direction:column;gap:7px;margin-bottom:10px;">
          <button class="btn-primary" style="padding:10px;font-size:12px;" onclick="App.confirmShortlinkSource('product')">
            🛍️ Đây là link Trang sản phẩm thường
          </button>
          <button class="btn-secondary" style="padding:10px;font-size:12px;background:#fef2f2;border-color:#fca5a5;color:#b91c1c;" onclick="App.confirmShortlinkSource('video')">
            🎬 Link này lấy từ Shopee Video / Live / Flash Sale
          </button>
        </div>`
      : '';

    const priceBarHtml =
      sc.isRealUrl && sc.verdict === 'ok'
        ? `<div class="price-quick-bar">
            <span style="font-size:10.5px;color:#64748b;font-weight:700;">Giá món:</span>
            ${[50000, 150000, 300000, 500000, 1000000]
              .map((p) => `<button class="price-chip ${sc.price === p ? 'active' : ''}" onclick="App.updateRealPrice(${p})">${p >= 1000000 ? '1tr' : p / 1000 + 'k'}</button>`)
              .join('')}
          </div>`
        : '';

    openSheet(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-size:10px;font-weight:800;background:#fce7f3;color:#a50064;padding:3px 8px;border-radius:99px;">KIỂM TRA TRƯỚC KHI MUA</span>
        <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
      </div>

      <div style="display:flex;gap:10px;align-items:center;margin-bottom:9px;">
        <div style="width:50px;height:50px;border-radius:12px;background:${sc.bg};display:flex;align-items:center;justify-content:center;font-size:25px;flex:none;border:1px solid #f1f5f9;">${sc.emoji}</div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:12.5px;font-weight:800;color:#111827;line-height:1.3;">${esc(sc.title)}</div>
          <div style="font-size:11.5px;color:#64748b;margin-top:2px;">
            ${sc.price ? `Giá: <b style="color:#111827;">${vnd(sc.price)}</b>` : esc(sc.platform)}
            ${sc.voucherDiscount ? ` · Sau voucher: <b style="color:#ee4d2d;">${vnd(sc.netPrice)}</b>` : ''}
          </div>
        </div>
      </div>

      <div class="f2-verdict ${sc.verdict}">
        <span class="f2-v-ico">${vIcon}</span>
        <div>
          <b>${esc(sc.verdictTitle)}</b>
          <p>${esc(sc.verdictDesc)}</p>
        </div>
      </div>

      ${shortlinkConfirmHtml}

      <div class="f2-est-box">
        <div class="f2-est-row">
          <span style="font-size:12px;font-weight:700;color:#475569;">Hoàn ước tính về Ví MoMo:</span>
          <span class="f2-est-amt ${sc.verdict === 'no' ? 'no' : ''}">${estRangeText}</span>
        </div>
        <div class="f2-est-note">${esc(sc.rateLabel)} · Không tính phí ship · Chỉ áp dụng khi mở qua MoMo trước khi đặt.</div>
        ${priceBarHtml}
      </div>

      <div class="f2-rules-card">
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

      ${
        sc.verdict === 'ok'
          ? `<div class="f2-confirm-check" id="cartConfirmBox" onclick="App.toggleCartConfirm()">
              <span id="cartConfirmIco" style="font-size:15px;">⬜</span>
              <span>Xác nhận <b>giỏ hàng chưa có sẵn món này</b> &amp; đặt riêng 1 đơn trong 20–30 phút.</span>
            </div>`
          : ''
      }

      ${
        sc.needsSourceConfirm
          ? `<button class="btn-secondary" style="padding:9px;font-size:11.5px;" onclick="App.closeSheet()">Đóng lại</button>`
          : sc.verdict === 'no'
          ? `<button class="btn-primary" style="background:#1f2937;padding:11.5px;font-size:12.5px;" onclick="${sc.realUrl ? 'App.openDirectExternalShopee()' : 'App.chooseDirectShopee()'}">
              Chốt thẳng trên Shopee để giữ ưu đãi →
            </button>`
          : sc.isRealUrl
          ? `<button class="btn-primary" style="padding:12px;font-size:13px;" onclick="App.openRealShopeeAndTrack()">
              Mở Shopee mua ngay ↗
            </button>`
          : `<button class="btn-primary" style="padding:12px;font-size:13px;" onclick="App.proceedToShopee()">
              Mở Shopee &amp; Bật theo dõi đơn →
            </button>
            <button class="btn-secondary" style="margin-top:7px;padding:9px;font-size:11.5px;" onclick="App.chooseDirectShopee()">
              Bỏ qua hoàn tiền · Mua thẳng Shopee
            </button>`
      }
    `);
  }

  /* ================= SILENT INCOMING SHARE HANDLER (?share_url=) ================= */
  function handleIncomingSharePayload(rawShareText, sourceLabel = 'share') {
    const sc = verifyRealShopeeInput(rawShareText, null, sourceLabel);
    S.root = 'htms';
    S.htmsTab = 'home';
    track('share_received', { source: sourceLabel, verdict: sc.verdict, is_real: !!sc.isRealUrl });
    render();
    openF2CheckSheet(sc);
    pushMoMoNotification(
      sc.verdict === 'no' ? 'Cảnh báo hoàn tiền Shopee' : 'MoMo đã nhận liên kết Shopee',
      sc.verdict === 'no' ? sc.verdictTitle : `${sc.title.slice(0, 48)} · Ước tính hoàn ${vnd(sc.estMin)} – ${vnd(sc.estMax)}.`,
      null,
      sc.verdict === 'no' ? 'fail' : 'ok',
      6500,
      true
    );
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
    } else if (S.root === 'notifs') {
      rootEl.innerHTML = renderNotifsScreen();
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
      track('tab_viewed', { tab });
      render();
    },

    openNotifCenter() {
      closeSheet();
      hideOsToast();
      S.root = 'notifs';
      S.notifications.forEach((n) => (n.unread = false));
      saveState();
      track('notif_center_opened');
      render();
    },

    openShopeeSessionPrecheck() {
      if (S.root !== 'htms') {
        S.root = 'htms';
        S.htmsTab = 'home';
        render();
      }
      openShopeeSessionPrecheckSheet();
    },

    launchShopeeSession(openExternal = true) {
      closeSheet();
      track('choice_via_momo_clicked', { scenario: 'shopee_session_direct' });

      const newId = '#261214' + Math.random().toString(36).slice(2, 7).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã phiên: ${newId}`,
        productName: 'Phiên mua sắm Shopee (mở trực tiếp từ MoMo)',
        sub: 'Shopee',
        sourceUrl: 'https://shopee.vn/',
        cb: 12000,
        estLabel: '1% – 6,6% (tính theo giá trị đơn)',
        status: 'tracking',
        step: 1,
        fast48h: true,
        buyTime: nowFormatted(),
        timeline: [
          { step: 1, title: 'Đã mở phiên mua sắm Shopee từ MoMo', time: 'Vừa xong · ' + timeHHMM(), push: S.pushPrefs.onLinkOpen ? 'Thông báo bật phiên theo dõi' : null, done: true },
          { step: 2, title: 'Đang chờ Shopee đồng bộ mã đơn sau khi thanh toán (≤ 48 giờ)', time: 'Chờ thanh toán trên Shopee', push: null, done: false },
        ],
      });
      S.selectedOrderId = newId;
      S.root = 'order-detail';
      saveState();
      render();

      if (S.demoMode === 'mvp' && S.pushPrefs.onLinkOpen) {
        pushMoMoNotification(
          'MoMo đã bật phiên theo dõi Shopee',
          `Phiên ${newId} đang chạy · Chốt riêng 1 đơn liền mạch (không vào Live/Video) để nhận hoàn nhanh 48H.`,
          newId,
          'ok',
          6500,
          true
        );
      }
      if (openExternal) {
        window.open('https://shopee.vn/', '_blank', 'noopener,noreferrer');
      }
    },

    async requestNativeNotifications() {
      if (typeof Notification === 'undefined') {
        pushMoMoNotification('Không hỗ trợ trên trình duyệt này', 'Trên iPhone (iOS 16.4+), hãy thêm trang vào Màn hình chính rồi mở lại để bật thông báo đẩy.', null, 'warn', 6000, false);
        return;
      }
      try {
        const res = await Notification.requestPermission();
        track('f3_native_notif_permission', { result: res });
        render();
        if (res === 'granted') {
          pushMoMoNotification('Đã bật thông báo hoàn tiền', 'MoMo sẽ báo ngay mỗi khi đơn Shopee cập nhật trạng thái hoặc tiền về Ví.', null, 'ok', 5500, true);
        }
      } catch (_) {}
    },

    testNativeNotification() {
      pushMoMoNotification(
        'Tiền hoàn +1.947đ đã về Túi Thần Tài',
        'Đơn Shopee #2612054AUJX16S đã hoàn nhanh trong 48H.',
        '#2612054AUJX16S',
        'ok',
        6000,
        true
      );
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
    },

    toggleCartConfirm() {
      S.cartConfirmed = !S.cartConfirmed;
      const box = document.getElementById('cartConfirmBox');
      const ico = document.getElementById('cartConfirmIco');
      if (box) box.className = 'f2-confirm-check' + (S.cartConfirmed ? ' checked' : '');
      if (ico) ico.textContent = S.cartConfirmed ? '✅' : '⬜';
      track('f2_cart_rule_confirmed', { checked: S.cartConfirmed });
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
          verdictTitle: 'KHÔNG ĐƯỢC HOÀN · LINK SHOPEE VIDEO / LIVE',
          verdictDesc: 'Đơn từ Shopee Video/Live (kể cả link rút gọn vn.shp.ee) bị loại trừ hoàn tiền theo thể lệ vì hoa hồng thuộc về kênh Video/Live.',
          estMin: 0,
          estMax: 0,
          estMid: 0,
          rateLabel: '0đ (Kênh Shopee Video / Live bị loại trừ)',
          emoji: '🎬',
          bg: '#fef2f2',
          fast48h: false,
          rules: [
            { state: 'fail', title: 'Vi phạm Quy định 01 · Shopee Video / Live', desc: 'Không áp dụng hoàn tiền cho đơn mua từ Shopee Video, Live hoặc Flash Sale.' },
            { state: 'pass', title: 'Gợi ý tối ưu', desc: 'Chốt thẳng trên Shopee để giữ trọn mã giảm Video/Live.' },
          ],
        });
      } else {
        openF2CheckSheet({
          ...sc,
          key: 'real_shortlink_product',
          needsSourceConfirm: false,
          verdict: 'ok',
          verdictTitle: 'HỢP LỆ · ĐỦ ĐIỀU KIỆN HOÀN TIỀN',
          verdictDesc: 'Đã xác nhận link trang sản phẩm thường. Cộng dồn Freeship & Voucher Shop (không tính phí ship · mở qua MoMo trước khi đặt).',
          emoji: '🛍️',
          bg: '#fff7ed',
          rules: [
            { state: 'pass', title: 'Tài khoản MoMo đã định danh (eKYC) & liên kết ngân hàng', desc: 'Đủ điều kiện nhận hoàn tiền về Ví / Túi Thần Tài.' },
            { state: 'pass', title: 'Nguồn link sản phẩm Shopee hợp lệ', desc: 'Không thuộc Shopee Video / Live / Flash Sale.' },
            { state: 'pass', title: 'Cộng dồn Freeship & Voucher sàn', desc: 'Tính trên giá sau giảm (không tính phí ship).' },
            { state: 'warn', title: 'Giỏ trống · 01 đơn riêng · Thanh toán trong 20–30 phút', desc: 'Không gộp nhiều shop hay bấm link KOC/quảng cáo khác.' },
          ],
        });
      }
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
      this.goHTMS('home');
      if (val) setTimeout(() => this.parseAndVerifyUrl(val), 80);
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
        pushMoMoNotification('Chưa có đường dẫn', 'Hãy dán 1 link sản phẩm Shopee vào ô trên để kiểm tra.', null, 'info', 4000, false);
        return;
      }
      this.parseAndVerifyUrl(val);
    },

    parseAndVerifyUrl(raw) {
      openF2CheckSheet(verifyRealShopeeInput(raw));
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
      if (sc && sc.realUrl) window.open(sc.realUrl, '_blank', 'noopener,noreferrer');
    },

    chooseDirectShopee() {
      const sc = S.activeScenario;
      closeSheet();
      track('choice_direct_shopee', { scenario: sc ? sc.key : 'unknown' });
      pushMoMoNotification('Đã ghi nhận lựa chọn', 'Bạn chọn mua thẳng trên Shopee để giữ trọn ưu đãi sàn.', null, 'info', 4500, false);
    },

    openRealShopeeAndTrack() {
      const sc = S.activeScenario;
      if (!sc || !sc.realUrl) {
        this.proceedToShopee();
        return;
      }
      closeSheet();
      track('choice_via_momo_clicked', { scenario: sc.key, is_real_url: true, cart_confirmed: S.cartConfirmed, cb_bucket: cbBucket(sc.estMid) });

      const newId = '#261214' + Math.random().toString(36).slice(2, 7).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã phiên: ${newId}`,
        productName: `${sc.title} (${vnd(sc.netPrice)})`,
        sub: 'Shopee',
        sourceUrl: sc.realUrl,
        cb: sc.estMid,
        estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)} (ước tính)`,
        status: 'tracking',
        step: 1,
        fast48h: true,
        buyTime: nowFormatted(),
        timeline: [
          { step: 1, title: 'Đã mở link Shopee từ MoMo', time: 'Vừa xong · ' + timeHHMM(), push: S.pushPrefs.onLinkOpen ? 'Thông báo bật phiên theo dõi' : null, done: true },
          { step: 2, title: 'Đang chờ Shopee đồng bộ mã đơn (≤ 48 giờ)', time: 'Chờ thanh toán trên Shopee', push: null, done: false },
        ],
      });
      S.selectedOrderId = newId;
      S.root = 'order-detail';
      saveState();
      render();

      if (S.pushPrefs.onLinkOpen) {
        pushMoMoNotification(
          'MoMo đã bật phiên theo dõi Shopee',
          `Phiên ${newId} đang chạy · Ước tính hoàn ${vnd(sc.estMin)} – ${vnd(sc.estMax)}.`,
          newId,
          'ok',
          6500,
          true
        );
      }
      window.open(sc.realUrl, '_blank', 'noopener,noreferrer');
    },

    proceedToShopee() {
      const sc = S.activeScenario || SCENARIOS.valid_300k;
      closeSheet();
      track('choice_via_momo_clicked', { scenario: sc.key, cart_confirmed: S.cartConfirmed, cb_bucket: cbBucket(sc.estMid) });

      const newId = '#261214' + Math.random().toString(36).slice(2, 7).toUpperCase();
      S.orders.unshift({
        id: newId,
        title: `Mã đơn: ${newId}`,
        productName: `${sc.title} (${vnd(sc.netPrice)})`,
        sub: 'Shopee',
        cb: sc.estMid,
        estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)} (ước tính)`,
        status: 'tracking',
        step: 1,
        fast48h: true,
        buyTime: nowFormatted(),
        timeline: [
          { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: 'Vừa xong · ' + timeHHMM(), push: S.demoMode === 'mvp' && S.pushPrefs.onLinkOpen ? 'Thông báo bật phiên' : null, done: true },
          { step: 2, title: 'Đang chờ Shopee ghi nhận đơn (≤ 48 giờ)', time: 'Chờ đồng bộ từ sàn', push: null, done: false },
        ],
      });
      S.selectedOrderId = newId;
      S.ecomVoucherApplied = true;
      S.root = 'ecom-sim';
      saveState();
      render();

      if (S.demoMode === 'mvp' && S.pushPrefs.onLinkOpen) {
        pushMoMoNotification('MoMo đã ghi nhận lượt mở link Shopee', `Phiên ${newId} đang theo dõi · Ước tính hoàn ${vnd(sc.estMin)} – ${vnd(sc.estMax)}.`, newId, 'info', 6000, true);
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
      pushMoMoNotification('Đã đặt hàng trên Shopee · Đang theo dõi', `Phiên ${S.selectedOrderId} đã lưu trong Lịch sử hoàn. MoMo sẽ báo ngay khi Shopee ghi nhận đơn.`, S.selectedOrderId, 'info', 6000, true);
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
          cb: sc.estMid,
          estLabel: `${vnd(sc.estMin)} – ${vnd(sc.estMax)} (ước tính)`,
          status: 'tracking',
          step: 1,
          fast48h: true,
          buyTime: nowFormatted(),
          timeline: [
            { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: 'Vừa xong · ' + timeHHMM(), push: 'Thông báo bật phiên', done: true },
            { step: 2, title: 'Đang chờ Shopee ghi nhận đơn (≤ 48 giờ)', time: 'Chờ đồng bộ từ sàn', push: null, done: false },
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
        o.timeline[1] = { step: 2, title: `Shopee đã ghi nhận đơn ${o.id}`, time: 'Sau 4 giờ · ' + timeHHMM(), push: S.pushPrefs.onShopeeRecorded ? 'Thông báo sàn ghi nhận' : null, done: true };
        o.timeline.push({ step: 3, title: 'Đang đối soát Hoàn Nhanh 48H', time: 'Đang xử lý', push: null, done: false });
        track('f3_milestone_reached', { step: 2, status: 'shopee_recorded' });
        saveState();
        render();
        if (S.pushPrefs.onShopeeRecorded) {
          pushMoMoNotification(`Shopee đã ghi nhận đơn ${o.id}`, `Dự kiến hoàn ~${vnd(o.cb)} (Hoàn Nhanh 48H).`, o.id, 'info', 6000, true);
        }
      } else if (o.step === 2) {
        o.step = 3;
        o.timeline[2] = { step: 3, title: 'Đang đối soát Hoàn Nhanh 48H', time: 'Ngày +1 · ' + timeHHMM(), push: null, done: true };
        o.timeline.push({ step: 4, title: 'Chờ cộng tiền về Ví / Túi Thần Tài', time: 'Dự kiến vài giờ tới', push: null, done: false });
        track('f3_milestone_reached', { step: 3, status: 'reconciling' });
        saveState();
        render();
      } else if (o.step === 3) {
        o.step = 4;
        o.status = 'done';
        o.timeline[3] = { step: 4, title: `Tiền hoàn +${vnd(o.cb)} đã về ${S.autoTui ? 'Túi Thần Tài' : 'Ví MoMo'}`, time: 'Trong 48H · ' + timeHHMM(), push: S.pushPrefs.onPayoutDone ? 'Thông báo tiền về Ví' : null, done: true };
        track('f3_milestone_reached', { step: 4, status: 'payout_done', cb_bucket: cbBucket(o.cb) });
        saveState();
        render();
        if (S.pushPrefs.onPayoutDone) {
          pushMoMoNotification(`Tiền hoàn +${vnd(o.cb)} đã về ${S.autoTui ? 'Túi Thần Tài' : 'Ví MoMo'}`, `Đơn ${o.id} đã hoàn tất Hoàn Nhanh 48H.`, o.id, 'ok', 6500, true);
        }
      }
    },

    simulateRevokeOrder(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o) return;
      o.status = 'revoked';
      o.step = 4;
      o.reasonTitle = 'Shopee ghi nhận Trả hàng / Hoàn tiền 1 phần';
      o.reasonDetail = `Đơn ${o.id} phát sinh Trả hàng/Hoàn tiền sau khi nhận hàng nên Shopee hủy hoa hồng và MoMo thu hồi ${vnd(o.cb)}.`;
      o.reasonRule = 'Quy định Mục 5 · Chính sách Hoàn Tiền Mua Sắm MoMo × Shopee.';
      o.reasonTip = 'Nếu bạn không hủy/trả hàng, bấm "Gửi tra soát ngay" để MoMo kiểm tra lại trong 24 giờ.';
      o.disputed = false;
      o.timeline = [
        { step: 1, title: 'Đã ghi nhận lượt mở link Shopee', time: o.buyTime, push: 'Thông báo bật phiên', done: true },
        { step: 2, title: `Shopee ghi nhận đơn ${o.id}`, time: 'Sau 4 giờ', push: 'Thông báo sàn ghi nhận', done: true },
        { step: 3, title: `Tạm ứng Hoàn Nhanh 48H (+${vnd(o.cb)})`, time: 'Trong 48H', push: 'Thông báo tiền về Ví', done: true },
        { step: 4, title: `Bị thu hồi (-${vnd(o.cb)}) · Có lý do cụ thể`, time: 'Vừa xong · ' + timeHHMM(), push: 'Thông báo kèm lý do', fail: true },
      ];
      track('f3_revoke_reason_viewed', { reason_code: 'partial_return' });
      saveState();
      render();
      if (S.pushPrefs.onRejectedReason) {
        pushMoMoNotification(`Đơn ${o.id} bị thu hồi (-${vnd(o.cb)})`, 'Lý do: Shopee ghi nhận Trả hàng/Hoàn tiền 1 phần. Chạm để xem chi tiết.', o.id, 'fail', 6500, true);
      }
    },

    disputeOrder(id) {
      const o = S.orders.find((x) => x.id === id);
      if (!o) return;
      o.disputed = true;
      saveState();
      track('f3_dispute_submitted', { status: o.status });
      render();
      pushMoMoNotification('Đã tiếp nhận tra soát ' + id, 'MoMo sẽ đối chiếu với Shopee và phản hồi trong 24 giờ.', id, 'info', 5000, true);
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

    openOtherBrand(name) {
      openSheet(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h3 style="font-size:15px;font-weight:800;">${esc(name)}</h3>
          <button onclick="App.closeSheet()" style="background:none;border:0;font-size:18px;color:#374151;cursor:pointer;">✕</button>
        </div>
        <p style="font-size:12.5px;color:#475569;line-height:1.48;margin-bottom:12px;">
          Tính năng kiểm tra điều kiện hoàn tiền tự động hiện đang hỗ trợ <b>Shopee</b> và sẽ sớm mở rộng sang <b>${esc(name)}</b>.
        </p>
        <button class="btn-primary" onclick="App.openShopeeSessionPrecheck()">Mua sắm trên Shopee ngay</button>
      `);
    },

    copyText(txt) {
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
      pushMoMoNotification('Đã sao chép', `Đã sao chép ${txt}.`, null, 'info', 2500, false);
    },

    copyLogs() {
      const json = JSON.stringify(S.logs, null, 2);
      if (navigator.clipboard) navigator.clipboard.writeText(json).catch(() => {});
      pushMoMoNotification('Đã sao chép Event Log', `${S.logs.length} sự kiện (Zero PII).`, null, 'info', 3000, false);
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

  /* ================= BOOT ================= */
  track('mvp_session_started', { version: 'minimal_momo_v3' });

  const qs = new URLSearchParams(window.location.search);
  const incomingShare = [qs.get('share_title'), qs.get('share_text'), qs.get('share_url'), qs.get('url'), qs.get('text')]
    .filter(Boolean)
    .join(' ')
    .trim();
  const demoParam = qs.get('demo');

  if (incomingShare) {
    try {
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (_) {}
    handleIncomingSharePayload(incomingShare, qs.get('source') || 'share');
  } else if (demoParam === 'home') {
    S.root = 'momo-home';
    render();
  } else if (demoParam === 'htms') {
    S.root = 'htms';
    S.htmsTab = 'home';
    render();
  } else if (demoParam === 'f2_valid') {
    window.App.openScenario('valid_300k');
  } else if (demoParam === 'f2_cart') {
    window.App.openScenario('cart_1m');
  } else if (demoParam === 'f2_session') {
    window.App.openShopeeSessionPrecheck();
  } else if (demoParam === 'f3_revoke') {
    window.App.openOrderDetail('#2612089REV01');
  } else if (demoParam === 'history') {
    window.App.goHTMS('history');
  } else if (demoParam === 'utils') {
    window.App.goHTMS('utils');
  } else {
    render();
  }
})();
