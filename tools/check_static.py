#!/usr/bin/env python3
"""Static, Guardrail & Privacy Checks for MoMo HTMS Deal-Safe Live PWA (F1 + F2 + F3)."""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ["index.html", "styles.css", "app.js", "manifest.json", "sw.js"]
TRACKING = os.path.join(ROOT, "TRACKING_PLAN.md")
PRIVACY = os.path.join(ROOT, "PRIVACY.md")

errors = []

for fn in FILES:
    p = os.path.join(ROOT, "app", fn)
    if not os.path.exists(p):
        errors.append(f"Missing required file: {p}")

for path in (TRACKING, PRIVACY):
    if not os.path.exists(path):
        errors.append(f"Missing required file: {path}")

if errors:
    for e in errors:
        print("FAIL:", e)
    sys.exit(1)

html = open(os.path.join(ROOT, "app", "index.html"), encoding="utf-8").read()
css = open(os.path.join(ROOT, "app", "styles.css"), encoding="utf-8").read()
js = open(os.path.join(ROOT, "app", "app.js"), encoding="utf-8").read()
manifest = open(os.path.join(ROOT, "app", "manifest.json"), encoding="utf-8").read()
sw = open(os.path.join(ROOT, "app", "sw.js"), encoding="utf-8").read()

# 1. Required F1 + F2 + F3 + PWA markers
required_markers = [
    ("MoMo Splash Banner", "Biết Chắc Trước Khi Mua", js),
    ("MoMo Home Wallet Strip", "Tiền hoàn HTMS", js),
    ("PWA Web Share Target", "share_target", manifest),
    ("Service Worker OS Notification", "SHOW_NOTIFICATION", sw),
    ("Service Worker Notification Click", "notificationclick", sw),
    ("F1 Real Incoming Share Receiver", "handleIncomingSharePayload", js),
    ("F1 Watchlist & Setup Tab", "renderHTMSWatchlistTab", js),
    ("F1 .ics Calendar Export", "downloadICS", js),
    ("F2 Real Shopee URL Verifier", "verifyRealShopeeInput", js),
    ("F2 Real External Shopee Launch", "openRealShopeeAndTrack", js),
    ("F2 5-Rule Verification UI", "f2-rules-card", js + css),
    ("F3 Real OS Notification Engine", "fireNativeOSNotification", js),
    ("F3 4-Step Order Detail", "renderOrderDetail", js),
    ("F3 Revoked/Rejected Reason Card", "reason-alert-box", js + css),
    ("Test 5.1 Control vs MVP toggle", "syncPresenterModeUI", js),
]
for label, marker, haystack in required_markers:
    if marker not in haystack:
        errors.append(f"Missing feature marker [{label}]: {marker}")

# 2. Required Zero-PII analytics events fired in app.js
required_events = [
    "mvp_session_started",
    "splash_viewed",
    "splash_cta_clicked",
    "test_mode_switched",
    "f1_share_received",
    "f1_watchlist_saved",
    "f1_sale_reminder_fired",
    "f2_precheck_opened",
    "f2_cart_rule_confirmed",
    "choice_via_momo_clicked",
    "choice_direct_shopee",
    "shopee_order_placed_sim",
    "f3_order_detail_opened",
    "f3_milestone_reached",
    "f3_revoke_reason_viewed",
    "f3_dispute_submitted",
    "f3_push_pref_toggled",
    "f3_native_notif_permission",
    "tab_viewed",
]
for ev in required_events:
    if f"track('{ev}'" not in js:
        errors.append(f"Analytics event missing in app.js: {ev}")

# 3. Project Guardrail check: no prohibited X2 cashback / cashback rate hike messaging
for forbidden in ["Nhân đôi hoàn tiền", "X2 đơn đầu", "x2 hoàn tiền"]:
    if forbidden.lower() in (html + js).lower():
        errors.append(f"Guardrail violation: prohibited cashback hike string found: {forbidden}")

# 4. Privacy check: ensure no rawUrl / realUrl passed to track()
if re.search(r"track\([^)]*(rawUrl|realUrl|cleanUrl)", js):
    errors.append("Privacy violation: raw URL passed into track()!")

# 5. No leaked API keys / secrets
if re.search(r"(sk-ant-|AIza[0-9A-Za-z_-]{20,})", js + html):
    errors.append("Security violation: Hardcoded API key detected!")

if errors:
    print("❌ STATIC CHECKS FAILED:")
    for e in errors:
        print("  -", e)
    sys.exit(1)

print(
    f"✔ Static checks passed ({len(required_markers)} Live F1/F2/F3 markers, "
    f"{len(required_events)} Zero-PII events, guardrails & privacy OK)"
)
