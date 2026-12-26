/*
 * app.js
 * =====================================================================
 * المنطق التفاعلي للموقع دون مكتبات خارجية ودون خطوة بناء ودون fetch.
 * يدعم: خانات فئات قابلة للطي + خدمات قابلة للطي + بحث فوري ذكي +
 * حالة مفتوح/مغلق بتوقيت Africa/Algiers + عدّادات الآجال + تصدير/استيراد JSON.
 * لا توجد أي بيانات خاصة بمكتب معين داخل هذا الملف.
 * =====================================================================
 */
(function () {
  "use strict";

  var PREVIEW_STORAGE_KEY = "service_office_json_preview_v1";
  var CHECKLIST_STORAGE_KEY = "service_office_checklist_v1";
  var DEFAULT_TIMEZONE = "Africa/Algiers";

  var ORDERED_DAYS = [6, 0, 1, 2, 3, 4, 5];
  var DAY_NAMES = {
    0: "الأحد",
    1: "الإثنين",
    2: "الثلاثاء",
    3: "الأربعاء",
    4: "الخميس",
    5: "الجمعة",
    6: "السبت"
  };

  var WEEKDAY_MAP = {
    Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6
  };

  var MONTHS_AR = [
    "جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان",
    "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];

  var MODES = ["عن بُعد", "حضوري", "مختلط"];

  var basePrivate = cloneObject(window.PRIVATE_CONFIG || {});
  var baseCatalog = cloneObject(window.PUBLIC_CATALOG || {});

  var state = {
    privateConfig: cloneObject(basePrivate),
    catalog: cloneObject(baseCatalog),
    isPreview: false,
    query: "",
    mode: "all",
    // افتراضياً أول فئة مفتوحة وبقية الفئات مطوية ("خانات تنطوي")
    openCategoryIds: { popular: true },
    openServiceIds: {},
    checklist: loadChecklist()
  };

  var toastTimer = null;

  // ===================== أيقونات SVG نظيفة وموحدة =====================

  function iconSvg(name, size) {
    var s = size || 20;
    var paths = {
      popular: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
      auto: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
      admin: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
      education: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
      calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
      pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
      clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
      phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
      wa: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
      send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
      card: '<rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>',
      home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
      users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      briefcase: '<rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
      printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
      ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>',
      shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'
    };
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (paths[name] || paths.admin) +
      "</svg>"
    );
  }

  function serviceIconName(svc) {
    var id = svc.id || "";
    if (id.indexOf("edahabia") !== -1) return "card";
    if (id.indexOf("aadl") !== -1) return "home";
    if (id.indexOf("awlya") !== -1) return "users";
    if (id.indexOf("concours") !== -1) return "briefcase";
    if (id.indexOf("allocation") !== -1) return "card";
    if (id.indexOf("print") !== -1) return "printer";
    if (id.indexOf("ticket") !== -1) return "ticket";
    if (id.indexOf("casier") !== -1 || id.indexOf("cnas") !== -1) return "shield";
    if (svc.category === "auto") return "auto";
    if (svc.category === "education") return "education";
    if (svc.category === "popular") return "popular";
    return "admin";
  }

  // ===================== أدوات مساعدة عامة =====================

  function cloneObject(obj) {
    try { return JSON.parse(JSON.stringify(obj)); } catch (e) { return {}; }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isSafeUrl(url) {
    if (!url || typeof url !== "string") return false;
    return /^(https?:\/\/|tel:|mailto:|\.\/|\/(?!\/))/i.test(url.trim());
  }

  function cleanStr(val) {
    return typeof val === "string" ? val.trim() : "";
  }

  function getTimezone() {
    return cleanStr(state.privateConfig.timezone) || DEFAULT_TIMEZONE;
  }

  function normalizeText(input) {
    if (!input) return "";
    return String(input)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var matrix = [];
    for (var i = 0; i <= b.length; i++) matrix[i] = [i];
    for (var j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (var r = 1; r <= b.length; r++) {
      for (var c = 1; c <= a.length; c++) {
        var cost = b.charAt(r - 1) === a.charAt(c - 1) ? 0 : 1;
        matrix[r][c] = Math.min(
          matrix[r - 1][c] + 1,
          matrix[r][c - 1] + 1,
          matrix[r - 1][c - 1] + cost
        );
      }
    }
    return matrix[b.length][a.length];
  }

  function getBrandDisplay() {
    var b = state.privateConfig.brand || {};
    return cleanStr(b.nameAr) || cleanStr(b.nameLat) || "مكتب الخدمات";
  }

  function getLocationString() {
    var loc = state.privateConfig.location || {};
    return [cleanStr(loc.wilaya), cleanStr(loc.commune), cleanStr(loc.address)].filter(Boolean).join(" — ");
  }

  function getWhatsappDigits() {
    var c = state.privateConfig.contact || {};
    return cleanStr(c.whatsapp).replace(/[^\d]/g, "");
  }

  function buildWhatsappUrl(message) {
    var digits = getWhatsappDigits();
    if (!digits) return "";
    return "https://wa.me/" + digits + (message ? "?text=" + encodeURIComponent(message) : "");
  }

  function buildTelegramUrl() {
    var c = state.privateConfig.contact || {};
    var raw = cleanStr(c.telegram);
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw)) return raw;
    var cleaned = raw.replace(/\s+/g, "");
    if (cleaned.charAt(0) === "@") return "https://t.me/" + cleaned.slice(1);
    if (/^\+?\d+$/.test(cleaned)) return "https://t.me/" + (cleaned.charAt(0) === "+" ? cleaned : "+" + cleaned);
    return "https://t.me/" + cleaned;
  }

  function buildPhoneUrl() {
    var c = state.privateConfig.contact || {};
    var raw = cleanStr(c.phone);
    return raw ? "tel:" + raw.replace(/[^\d+]/g, "") : "";
  }

  function inlineBrandFallbackSvg() {
    return (
      '<svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect width="36" height="36" rx="10" fill="#0F3D91"/>' +
      '<path d="M11 18L16 23L25 13" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  // ===================== وقت الجزائر والآجال =====================

  function getNowInAlgiers(refDate) {
    var date = refDate || new Date();
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: getTimezone(),
      weekday: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    }).formatToParts(date);

    var map = {};
    for (var i = 0; i < parts.length; i++) map[parts[i].type] = parts[i].value;
    var hour = parseInt(map.hour, 10);
    if (hour === 24) hour = 0;
    var minute = parseInt(map.minute, 10);

    return {
      year: parseInt(map.year, 10),
      month: parseInt(map.month, 10),
      day: parseInt(map.day, 10),
      hour: hour,
      minute: minute,
      second: parseInt(map.second, 10),
      weekday: typeof WEEKDAY_MAP[map.weekday] === "number" ? WEEKDAY_MAP[map.weekday] : 0,
      minutesOfDay: hour * 60 + minute
    };
  }

  function algiersDateTimeToMs(dateStr, hour, minute, second) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cleanStr(dateStr));
    if (!m) return NaN;
    var guessUtc = Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10), hour, minute, second || 0);
    var info = getNowInAlgiers(new Date(guessUtc));
    var algiersAsUtc = Date.UTC(info.year, info.month - 1, info.day, info.hour, info.minute, info.second);
    return guessUtc - (algiersAsUtc - guessUtc);
  }

  function parseMinutes(hhmm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(cleanStr(hhmm));
    return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : NaN;
  }

  function computeOfficeStatus() {
    var hours = state.privateConfig.hours || {};
    var now = getNowInAlgiers();
    var todayPeriods = Array.isArray(hours[now.weekday]) ? hours[now.weekday] : [];
    var sortedToday = todayPeriods
      .map(function (p) {
        return { open: cleanStr(p.open), close: cleanStr(p.close), openMin: parseMinutes(p.open), closeMin: parseMinutes(p.close) };
      })
      .filter(function (p) { return !isNaN(p.openMin) && !isNaN(p.closeMin) && p.closeMin > p.openMin; })
      .sort(function (a, b) { return a.openMin - b.openMin; });

    for (var i = 0; i < sortedToday.length; i++) {
      if (now.minutesOfDay >= sortedToday[i].openMin && now.minutesOfDay < sortedToday[i].closeMin) {
        return { isOpen: true, label: "مفتوح الآن", detail: "يغلق على " + sortedToday[i].close };
      }
    }
    for (var j = 0; j < sortedToday.length; j++) {
      if (sortedToday[j].openMin > now.minutesOfDay) {
        return { isOpen: false, label: "مغلق الآن", detail: "يفتح اليوم على " + sortedToday[j].open };
      }
    }
    for (var offset = 1; offset <= 7; offset++) {
      var nextDay = (now.weekday + offset) % 7;
      var nextPeriods = Array.isArray(hours[nextDay]) ? hours[nextDay] : [];
      var sortedNext = nextPeriods
        .map(function (p) { return { open: cleanStr(p.open), openMin: parseMinutes(p.open) }; })
        .filter(function (p) { return !isNaN(p.openMin); })
        .sort(function (a, b) { return a.openMin - b.openMin; });
      if (sortedNext.length > 0) {
        var dayLabel = offset === 1 ? "غداً" : DAY_NAMES[nextDay];
        return { isOpen: false, label: "مغلق الآن", detail: "يفتح " + dayLabel + " على " + sortedNext[0].open };
      }
    }
    return { isOpen: false, label: "مغلق الآن", detail: "تحقّق من الجدول" };
  }

  function formatDateAr(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(cleanStr(dateStr));
    if (!m) return cleanStr(dateStr);
    return parseInt(m[3], 10) + " " + (MONTHS_AR[parseInt(m[2], 10) - 1] || m[2]) + " " + m[1];
  }

  function evaluateDeadline(deadline, nowMs) {
    var startMs = deadline.from ? algiersDateTimeToMs(deadline.from, 0, 0, 0) : NaN;
    var endMs = deadline.to ? algiersDateTimeToMs(deadline.to, 23, 59, 59) : NaN;

    if (!isNaN(startMs) && nowMs < startMs) {
      var daysToStart = Math.ceil((startMs - nowMs) / 86400000);
      return {
        status: "soon",
        label: "يبدأ قريباً",
        cssClass: "is-soon",
        sortGroup: 2,
        sortTime: startMs,
        countdown: "يبدأ في " + formatDateAr(deadline.from) + (daysToStart > 1 ? " (بعد " + daysToStart + " أيام)" : "")
      };
    }
    if (!isNaN(endMs) && nowMs > endMs) {
      return {
        status: "expired",
        label: "منتهٍ",
        cssClass: "is-expired",
        sortGroup: 3,
        sortTime: -endMs,
        countdown: "انتهى الأجل"
      };
    }
    if (!isNaN(endMs)) {
      var remMs = endMs - nowMs;
      var totalHours = Math.floor(remMs / 3600000);
      var days = Math.floor(totalHours / 24);
      var hours = totalHours % 24;
      var isEnding = remMs <= 7 * 86400000;
      var countdownText = days >= 1
        ? "متبقي " + days + (days <= 10 && days >= 3 ? " أيام" : " يوم")
        : hours >= 1
          ? "متبقي " + hours + " ساعة"
          : "متبقي " + Math.max(1, Math.floor(remMs / 60000)) + " دقيقة";

      return {
        status: isEnding ? "ending" : "open",
        label: isEnding ? "قريب الانتهاء" : "مفتوح",
        cssClass: isEnding ? "is-ending" : "is-open",
        sortGroup: isEnding ? 0 : 1,
        sortTime: endMs,
        countdown: countdownText
      };
    }
    return { status: "open", label: "مفتوح", cssClass: "is-open", sortGroup: 1, sortTime: Infinity, countdown: "" };
  }

  function findDeadlineById(id) {
    if (!id) return null;
    var list = state.catalog.deadlines || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function getCategoryLabel(catId) {
    var cats = state.catalog.categories || [];
    for (var i = 0; i < cats.length; i++) if (cats[i].id === catId) return cats[i].label;
    return catId || "";
  }

  // ===================== التخزين المحلي =====================

  function loadChecklist() {
    try { return JSON.parse(window.localStorage.getItem(CHECKLIST_STORAGE_KEY) || "{}"); } catch (e) { return {}; }
  }

  function saveChecklist() {
    try { window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(state.checklist)); } catch (e) {}
  }

  function loadPreviewFromStorage() {
    try {
      var raw = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.privateConfig) state.privateConfig = parsed.privateConfig;
        if (parsed.catalog) state.catalog = parsed.catalog;
        state.isPreview = true;
        return true;
      }
    } catch (e) {}
    return false;
  }

  function savePreviewToStorage() {
    try {
      window.localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify({ privateConfig: state.privateConfig, catalog: state.catalog }));
    } catch (e) {}
  }

  function clearPreview() {
    try { window.localStorage.removeItem(PREVIEW_STORAGE_KEY); } catch (e) {}
    state.privateConfig = cloneObject(basePrivate);
    state.catalog = cloneObject(baseCatalog);
    state.isPreview = false;
    resetAllFilters();
    renderAll();
    showToast("تم الرجوع إلى الملفات الأصلية.");
  }

  // ===================== الإشعار والنسخ =====================

  function showToast(message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  function copyText(text, successMsg) {
    if (!text) return;
    var msg = successMsg || "تم النسخ.";
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { showToast(msg); }, function () { fallbackCopy(text, msg); });
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showToast(msg); } catch (e) { showToast("تعذّر النسخ تلقائياً."); }
    document.body.removeChild(ta);
  }

  function applyCustomColors() {
    var colors = state.privateConfig.colors || {};
    var root = document.documentElement;
    var map = { primary: "--primary", accent: "--accent", secondary: "--secondary" };
    Object.keys(map).forEach(function (k) {
      var val = cleanStr(colors[k]);
      if (val && /^#[0-9a-fA-F]{3,8}$/.test(val)) root.style.setProperty(map[k], val);
      else root.style.removeProperty(map[k]);
    });
  }

  // ===================== الرأس والبانر والشريط السفلي =====================

  function renderHeaderAndHero() {
    var brand = state.privateConfig.brand || {};
    var brandName = getBrandDisplay();
    var logoPath = cleanStr(brand.logoPath);
    var tagline = cleanStr(brand.tagline);
    var locationText = getLocationString();
    var waUrl = buildWhatsappUrl("السلام عليكم، أريد الاستفسار عن خدماتكم.");
    var phoneUrl = buildPhoneUrl();

    var hName = document.getElementById("header-brand-name");
    if (hName) hName.textContent = brandName;

    var hSub = document.getElementById("header-brand-sub");
    if (hSub) {
      var subText = locationText || tagline;
      hSub.textContent = subText;
      hSub.hidden = !subText;
    }

    var hLogo = document.getElementById("header-logo");
    if (hLogo) {
      if (logoPath && isSafeUrl(logoPath)) {
        hLogo.innerHTML = '<img src="' + escapeHtml(logoPath) + '" alt="' + escapeHtml(brandName) + '" referrerpolicy="no-referrer" />';
        var img = hLogo.querySelector("img");
        if (img) img.addEventListener("error", function () { hLogo.innerHTML = inlineBrandFallbackSvg(); });
      } else {
        hLogo.innerHTML = inlineBrandFallbackSvg();
      }
    }

    var heroLogoWrap = document.getElementById("hero-logo-wrap");
    if (heroLogoWrap) {
      if (logoPath && isSafeUrl(logoPath)) {
        heroLogoWrap.innerHTML = '<img src="' + escapeHtml(logoPath) + '" alt="' + escapeHtml(brandName) + '" referrerpolicy="no-referrer" />';
        heroLogoWrap.hidden = false;
        var hImg = heroLogoWrap.querySelector("img");
        if (hImg) hImg.addEventListener("error", function () { heroLogoWrap.hidden = true; heroLogoWrap.innerHTML = ""; });
      } else {
        heroLogoWrap.hidden = true;
        heroLogoWrap.innerHTML = "";
      }
    }

    if (logoPath && isSafeUrl(logoPath)) {
      var fav = document.querySelector('link[rel="icon"]');
      if (fav) fav.setAttribute("href", logoPath);
    }

    var hCta = document.getElementById("header-cta-zone");
    if (hCta) {
      if (waUrl) {
        hCta.innerHTML = '<a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">واتساب</a>';
      } else if (phoneUrl) {
        hCta.innerHTML = '<a href="' + escapeHtml(phoneUrl) + '" class="btn btn-accent btn-sm">اتصال</a>';
      } else {
        hCta.innerHTML = "";
      }
    }

    var heroChip = document.getElementById("hero-brand-chip");
    if (heroChip) {
      if (tagline && tagline !== brandName && !(logoPath && isSafeUrl(logoPath))) {
        heroChip.textContent = tagline;
        heroChip.hidden = false;
      } else {
        heroChip.hidden = true;
      }
    }

    var heroActions = document.getElementById("hero-actions");
    if (heroActions) {
      var btns = ['<a href="#services" class="btn btn-accent">تصفّح الخدمات</a>'];
      if (phoneUrl) {
        btns.push('<a href="' + escapeHtml(phoneUrl) + '" class="btn btn-glass">اتصل بنا</a>');
      } else if (waUrl) {
        btns.push('<a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-glass">راسلنا</a>');
      }
      heroActions.innerHTML = btns.join("");
    }

    var fName = document.getElementById("footer-brand-name");
    if (fName) fName.textContent = brandName;
    var fLoc = document.getElementById("footer-location");
    if (fLoc) fLoc.textContent = locationText || "خدمات وتسجيلات";

    renderStickyBar();
  }

  function renderStickyBar() {
    var bar = document.getElementById("mobile-wa-bar");
    if (!bar) return;
    var c = state.privateConfig.contact || {};
    var waUrl = buildWhatsappUrl("السلام عليكم، أريد الاستفسار عن خدماتكم.");
    var waDisplay = cleanStr(c.whatsappDisplay) || cleanStr(c.phone);
    var phoneUrl = buildPhoneUrl();

    if (!waUrl && !phoneUrl) {
      bar.hidden = true;
      bar.innerHTML = "";
      document.body.classList.remove("has-mobile-wa");
      return;
    }

    var primaryUrl = waUrl || phoneUrl;
    var isExternal = Boolean(waUrl);

    bar.innerHTML =
      '<div class="sticky-wa-inner">' +
        '<a href="' + escapeHtml(primaryUrl) + '"' + (isExternal ? ' target="_blank" rel="noopener noreferrer"' : "") + ' class="sticky-wa-link">' +
          '<span class="sticky-wa-icon">' + iconSvg(isExternal ? "wa" : "phone", 20) + "</span>" +
          '<span class="sticky-wa-text">' + (isExternal ? "راسلنا على واتساب" : "اتصل بنا") + "</span>" +
          (waDisplay ? '<span class="sticky-wa-num ltr-inline tabular-nums">' + escapeHtml(waDisplay) + "</span>" : "") +
        "</a>" +
        '<a href="' + escapeHtml(primaryUrl) + '"' + (isExternal ? ' target="_blank" rel="noopener noreferrer"' : "") + ' class="btn btn-wa btn-sm sticky-wa-cta">' +
          (isExternal ? "مراسلة سريعة" : "اتصال الآن") +
        "</a>" +
      "</div>";

    bar.hidden = false;
    document.body.classList.add("has-mobile-wa");
  }

  function renderLiveStatus() {
    var st = computeOfficeStatus();
    var el = document.getElementById("hero-status");
    if (!el) return;
    el.innerHTML =
      '<span class="hero-status-state ' + (st.isOpen ? "is-open" : "is-closed") + '">' +
      escapeHtml(st.label) +
      "</span>" +
      '<span aria-hidden="true">—</span>' +
      '<span class="tabular-nums">' + escapeHtml(st.detail) + "</span>";
  }

  // ===================== الآجال القادمة =====================

  function renderDeadlines() {
    var container = document.getElementById("deadlines-list");
    if (!container) return;
    var nowMs = Date.now();

    var evaluated = (state.catalog.deadlines || []).map(function (item) {
      return { item: item, meta: evaluateDeadline(item, nowMs) };
    });

    evaluated.sort(function (a, b) {
      return a.meta.sortGroup !== b.meta.sortGroup
        ? a.meta.sortGroup - b.meta.sortGroup
        : a.meta.sortTime - b.meta.sortTime;
    });

    if (evaluated.length === 0) {
      container.innerHTML = '<p class="section-subtitle">لا توجد آجال مضافة حالياً.</p>';
      return;
    }

    container.innerHTML = evaluated
      .map(function (entry) {
        var d = entry.item;
        var m = entry.meta;
        var dateLabel = d.from && d.to
          ? "من " + formatDateAr(d.from) + " إلى " + formatDateAr(d.to)
          : d.to
            ? "آخر أجل: " + formatDateAr(d.to)
            : "";
        var docs = Array.isArray(d.docs) ? d.docs : [];
        var waMsg = "السلام عليكم، أريد الاستفسار عن: " + d.title + (d.to ? " (آخر أجل: " + formatDateAr(d.to) + ")" : "") + ".";
        var waUrl = buildWhatsappUrl(waMsg);

        return (
          '<article class="deadline-card ' + escapeHtml(m.cssClass) + '">' +
            '<div class="deadline-top">' +
              (dateLabel
                ? '<span class="deadline-date-badge tabular-nums">' + iconSvg("calendar", 15) + "<span>" + escapeHtml(dateLabel) + "</span></span>"
                : "") +
              '<span class="deadline-status-text ' + escapeHtml(m.cssClass) + '">' + escapeHtml(m.label) + "</span>" +
            "</div>" +
            '<h3 class="deadline-title">' + escapeHtml(d.title) + "</h3>" +
            (m.countdown ? '<span class="deadline-countdown tabular-nums">' + escapeHtml(m.countdown) + "</span>" : "") +
            (docs.length > 0
              ? '<div class="deadline-docs-wrap">' +
                  '<span class="deadline-docs-label">الوثائق المطلوبة:</span>' +
                  '<div class="deadline-docs-inline">' +
                    docs.map(function (doc) {
                      return '<span class="deadline-doc-item"><span class="check-dot" aria-hidden="true">✓</span><span>' + escapeHtml(doc) + "</span></span>";
                    }).join("") +
                  "</div>" +
                "</div>"
              : d.verified === false
                ? '<div class="verify-note">تأكد معنا قبل التنقل</div>'
                : "") +
            (d.source ? '<div class="deadline-source">المصدر: ' + escapeHtml(d.source) + "</div>" : "") +
            '<div class="deadline-actions">' +
              (waUrl && m.status !== "expired"
                ? '<a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-dark btn-sm">' + iconSvg("wa", 16) + "<span>راسلنا في واتساب</span></a>"
                : "") +
              (d.serviceId
                ? '<button type="button" class="btn btn-outline btn-sm" data-open-service="' + escapeHtml(d.serviceId) + '">التفاصيل</button>'
                : "") +
            "</div>" +
          "</article>"
        );
      })
      .join("");

    container.querySelectorAll("[data-open-service]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = btn.getAttribute("data-open-service");
        var services = state.catalog.services || [];
        var found = null;
        for (var i = 0; i < services.length; i++) if (services[i].id === sid) found = services[i];
        state.query = "";
        state.mode = "all";
        var searchEl = document.getElementById("search-input");
        if (searchEl) searchEl.value = "";
        if (found) state.openCategoryIds[found.category] = true;
        state.openServiceIds[sid] = true;
        renderModeFilters();
        renderServices();
        var card = document.getElementById("svc-" + sid);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
  }

  // ===================== شريط التنبيه المختصر =====================

  function renderNoticeStrip() {
    var el = document.getElementById("notice-strip");
    if (!el) return;
    el.innerHTML =
      '<span class="notice-icon" aria-hidden="true">!</span>' +
      "<span><strong>قبل أن تبدأ:</strong> الوثائق والآجال قد تتغير حسب الإعلانات الرسمية — تأكد معنا قبل التنقل، ولا ترسل أبداً كلمات السر أو رموز التأكيد عبر الرسائل.</span>";
  }

  // ===================== الفلاتر وخانات الفئات القابلة للطي =====================

  function renderModeFilters() {
    var wrap = document.getElementById("mode-filters");
    var resetBtn = document.getElementById("reset-filters-btn");
    if (wrap) {
      var modes = ["all"].concat(MODES);
      wrap.innerHTML = modes
        .map(function (m) {
          var active = state.mode === m;
          var label = m === "all" ? "الكل" : m;
          return (
            '<button type="button" class="seg-btn' + (active ? " is-active" : "") + '" data-mode="' + escapeHtml(m) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
            escapeHtml(label) +
            "</button>"
          );
        })
        .join("");

      wrap.querySelectorAll("[data-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.mode = btn.getAttribute("data-mode") || "all";
          renderModeFilters();
          renderServices();
        });
      });
    }
    if (resetBtn) {
      resetBtn.hidden = !(state.mode !== "all" || state.query.trim() !== "");
    }
  }

  function serviceSearchHaystack(service) {
    var parts = [service.name, service.shortDesc, service.longDesc, service.mode, service.source, getCategoryLabel(service.category)];
    if (Array.isArray(service.aliases)) parts = parts.concat(service.aliases);
    if (Array.isArray(service.docs)) parts = parts.concat(service.docs);
    return normalizeText(parts.join(" "));
  }

  function filterServices() {
    var normQ = normalizeText(state.query);
    var tokens = normQ ? normQ.split(" ").filter(Boolean) : [];
    return (state.catalog.services || []).filter(function (svc) {
      if (state.mode !== "all" && svc.mode !== state.mode) return false;
      if (tokens.length === 0) return true;
      var hay = serviceSearchHaystack(svc);
      for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) === -1) return false;
      return true;
    });
  }

  function getClosestSuggestions(query, maxCount) {
    var normQ = normalizeText(query);
    var services = state.catalog.services || [];
    if (!normQ) return services.slice(0, maxCount);

    var scored = services.map(function (svc) {
      var targets = [normalizeText(svc.name)].concat((svc.aliases || []).map(normalizeText));
      var best = Infinity;
      var hay = serviceSearchHaystack(svc);
      var qTokens = normQ.split(" ").filter(Boolean);
      for (var i = 0; i < targets.length; i++) {
        var t = targets[i];
        if (!t) continue;
        if (t.indexOf(normQ) !== -1 || normQ.indexOf(t) !== -1) best = Math.min(best, 0);
        best = Math.min(best, (levenshtein(normQ, t) / Math.max(normQ.length, t.length, 1)) * 10);
      }
      for (var k = 0; k < qTokens.length; k++) {
        if (qTokens[k].length >= 2 && hay.indexOf(qTokens[k]) !== -1) best -= 2.5;
      }
      return { service: svc, score: best };
    });

    scored.sort(function (a, b) { return a.score - b.score; });
    return scored.slice(0, maxCount).map(function (x) { return x.service; });
  }

  function renderServices() {
    var container = document.getElementById("services-list");
    var emptyEl = document.getElementById("services-empty");
    var countEl = document.getElementById("search-count");
    var clearBtn = document.getElementById("search-clear-btn");

    var results = filterServices();
    var hasFilter = state.query.trim() !== "" || state.mode !== "all";

    if (clearBtn) clearBtn.hidden = state.query.trim() === "";
    if (countEl) {
      if (hasFilter) {
        countEl.textContent = "تم العثور على " + results.length + " خدمة";
        countEl.hidden = false;
      } else {
        countEl.hidden = true;
      }
    }

    if (!container || !emptyEl) return;

    if (results.length === 0) {
      container.innerHTML = "";
      emptyEl.hidden = false;

      var suggWrap = document.getElementById("suggestions-list");
      var emptyActions = document.getElementById("empty-actions");
      var suggestions = getClosestSuggestions(state.query, 4);

      if (suggWrap) {
        suggWrap.innerHTML = suggestions
          .map(function (s) {
            return '<button type="button" class="btn btn-soft btn-sm" data-suggest-id="' + escapeHtml(s.id) + '">' + escapeHtml(s.name) + "</button>";
          })
          .join("");
        suggWrap.querySelectorAll("[data-suggest-id]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var sid = btn.getAttribute("data-suggest-id");
            var targetSvc = null;
            (state.catalog.services || []).forEach(function (x) { if (x.id === sid) targetSvc = x; });
            state.query = "";
            state.mode = "all";
            var searchEl = document.getElementById("search-input");
            if (searchEl) searchEl.value = "";
            if (targetSvc) state.openCategoryIds[targetSvc.category] = true;
            state.openServiceIds[sid] = true;
            renderModeFilters();
            renderServices();
          });
        });
      }

      if (emptyActions) {
        var waUrl = buildWhatsappUrl("السلام عليكم، بحثت عن «" + state.query.trim() + "» ولم أجدها، هل تتوفر لديكم؟");
        var btns = [];
        if (waUrl) btns.push('<a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">تواصل معنا في واتساب</a>');
        btns.push('<button type="button" class="btn btn-outline btn-sm" id="empty-reset-btn">عرض كل الخدمات</button>');
        emptyActions.innerHTML = btns.join("");
        var er = document.getElementById("empty-reset-btn");
        if (er) er.addEventListener("click", resetAllFilters);
      }
      return;
    }

    emptyEl.hidden = true;
    var nowMs = Date.now();
    var categories = state.catalog.categories || [];

    var html = categories
      .map(function (cat) {
        var catServices = results.filter(function (s) { return s.category === cat.id; });
        if (catServices.length === 0) return "";

        // عند البحث أو الفلترة تنفتح الفئات المطابقة تلقائياً
        var isCatOpen = hasFilter ? true : Boolean(state.openCategoryIds[cat.id]);

        var serviceCardsHtml = catServices
          .map(function (svc) {
            var isOpen = Boolean(state.openServiceIds[svc.id]);
            var docs = Array.isArray(svc.docs) ? svc.docs : [];
            var linkedDeadline = findDeadlineById(svc.deadlineId);
            var dMeta = linkedDeadline ? evaluateDeadline(linkedDeadline, nowMs) : null;

            var waMsg = cleanStr(svc.whatsappMessage) || "السلام عليكم، أريد الاستفسار عن: " + svc.name + ".";
            if (linkedDeadline) {
              waMsg += " (الأجل: " + linkedDeadline.title + (linkedDeadline.to ? " — إلى " + formatDateAr(linkedDeadline.to) : "") + ")";
            }
            var waUrl = buildWhatsappUrl(waMsg);

            var checklistHtml = docs.length > 0
              ? '<div><h4 class="checklist-title">قائمة التحقق للوثائق</h4><ul class="checklist">' +
                  docs.map(function (doc, idx) {
                    var key = svc.id + "::" + idx;
                    var checked = Boolean(state.checklist[key]);
                    return (
                      '<li class="checklist-item' + (checked ? " is-checked" : "") + '">' +
                        '<label><input type="checkbox" data-check-key="' + escapeHtml(key) + '"' + (checked ? " checked" : "") + " />" +
                        "<span>" + escapeHtml(doc) + "</span></label>" +
                      "</li>"
                    );
                  }).join("") +
                "</ul></div>"
              : "";

            var verifyNoteHtml = !svc.verified || docs.length === 0
              ? '<div class="verify-note">تأكد معنا قبل التنقل — راسلنا لنؤكد لك الوثائق المطلوبة حسب وضعيتك.</div>'
              : "";

            var deadlineHtml = linkedDeadline && dMeta
              ? '<div class="service-meta-line tabular-nums">الأجل المرتبط: <strong>' + escapeHtml(linkedDeadline.title) + "</strong> — " + escapeHtml(dMeta.label) + (linkedDeadline.to ? " (إلى " + escapeHtml(formatDateAr(linkedDeadline.to)) + ")" : "") + "</div>"
              : "";

            return (
              '<div class="service-item' + (isOpen ? " is-open" : "") + '" id="svc-' + escapeHtml(svc.id) + '">' +
                '<button type="button" class="service-trigger" data-toggle-svc="' + escapeHtml(svc.id) + '" aria-expanded="' + (isOpen ? "true" : "false") + '" aria-controls="svc-body-' + escapeHtml(svc.id) + '">' +
                  '<span class="service-trigger-left">' +
                    '<span class="service-mini-icon">' + iconSvg(serviceIconName(svc), 18) + "</span>" +
                    "<span>" +
                      '<span class="service-name">' + escapeHtml(svc.name) + "</span>" +
                      '<span class="service-mode-sub">' + escapeHtml(svc.mode || "") + "</span>" +
                    "</span>" +
                  "</span>" +
                  '<span class="service-plus" aria-hidden="true">' + (isOpen ? "−" : "+") + "</span>" +
                "</button>" +
                '<div class="service-body" id="svc-body-' + escapeHtml(svc.id) + '"' + (isOpen ? "" : " hidden") + ">" +
                  (svc.longDesc ? '<p class="service-desc">' + escapeHtml(svc.longDesc) + "</p>" : "") +
                  deadlineHtml +
                  verifyNoteHtml +
                  checklistHtml +
                  '<div class="service-actions">' +
                    (waUrl ? '<a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">' + iconSvg("wa", 16) + "<span>راسلنا في واتساب</span></a>" : "") +
                    (docs.length > 0 ? '<button type="button" class="btn btn-outline btn-sm" data-copy-docs="' + escapeHtml(svc.id) + '">نسخ الوثائق</button>' : "") +
                  "</div>" +
                "</div>" +
              "</div>"
            );
          })
          .join("");

        return (
          '<section class="cat-accordion' + (isCatOpen ? " is-open" : "") + '" data-cat="' + escapeHtml(cat.id) + '">' +
            '<button type="button" class="cat-accordion-trigger" data-toggle-cat="' + escapeHtml(cat.id) + '" aria-expanded="' + (isCatOpen ? "true" : "false") + '">' +
              '<span class="cat-trigger-info">' +
                '<span class="cat-icon-box">' + iconSvg(cat.id, 22) + "</span>" +
                '<span class="cat-title-wrap">' +
                  '<span class="cat-title">' + escapeHtml(cat.label) + "</span>" +
                  '<span class="cat-count tabular-nums">' + catServices.length + (catServices.length >= 3 && catServices.length <= 10 ? " خدمات" : " خدمة") + "</span>" +
                "</span>" +
              "</span>" +
              '<span class="cat-arrow" aria-hidden="true">▾</span>' +
            "</button>" +
            '<div class="cat-body"' + (isCatOpen ? "" : " hidden") + ">" +
              '<div class="services-grid">' + serviceCardsHtml + "</div>" +
            "</div>" +
          "</section>"
        );
      })
      .join("");

    container.innerHTML = html;

    // طي / فتح الفئات
    container.querySelectorAll("[data-toggle-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-toggle-cat");
        state.openCategoryIds[cid] = !state.openCategoryIds[cid];
        renderServices();
        var updated = container.querySelector('[data-toggle-cat="' + cid + '"]');
        if (updated) updated.focus({ preventScroll: true });
      });
    });

    // طي / فتح كل خدمة
    container.querySelectorAll("[data-toggle-svc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = btn.getAttribute("data-toggle-svc");
        state.openServiceIds[sid] = !state.openServiceIds[sid];
        renderServices();
        var updated = container.querySelector('[data-toggle-svc="' + sid + '"]');
        if (updated) updated.focus({ preventScroll: true });
      });
    });

    // مربعات التحقق
    container.querySelectorAll("[data-check-key]").forEach(function (input) {
      input.addEventListener("change", function () {
        var key = input.getAttribute("data-check-key");
        state.checklist[key] = input.checked;
        saveChecklist();
        var li = input.closest(".checklist-item");
        if (li) li.classList.toggle("is-checked", input.checked);
      });
    });

    // نسخ الوثائق
    container.querySelectorAll("[data-copy-docs]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = btn.getAttribute("data-copy-docs");
        var found = null;
        (state.catalog.services || []).forEach(function (x) { if (x.id === sid) found = x; });
        if (!found || !Array.isArray(found.docs) || found.docs.length === 0) return;
        copyText(
          found.name + "\nالوثائق:\n" + found.docs.map(function (d) { return "- " + d; }).join("\n"),
          "تم نسخ وثائق «" + found.name + "»."
        );
      });
    });
  }

  function resetAllFilters() {
    state.query = "";
    state.mode = "all";
    var searchEl = document.getElementById("search-input");
    if (searchEl) searchEl.value = "";
    renderModeFilters();
    renderServices();
  }

  // ===================== بطاقة التواصل والعنوان الموحدة =====================

  function summarizeHours() {
    var hours = state.privateConfig.hours || {};
    var openDays = [];
    var closedDays = [];
    ORDERED_DAYS.forEach(function (d) {
      var list = Array.isArray(hours[d]) ? hours[d].filter(function (p) { return cleanStr(p.open) && cleanStr(p.close); }) : [];
      if (list.length > 0) {
        openDays.push({ day: DAY_NAMES[d], range: list.map(function (p) { return p.open + " – " + p.close; }).join(" / ") });
      } else {
        closedDays.push(DAY_NAMES[d]);
      }
    });
    if (openDays.length === 0) return "";
    var uniqueRanges = {};
    openDays.forEach(function (x) { uniqueRanges[x.range] = true; });
    if (Object.keys(uniqueRanges).length === 1) {
      var text = "من " + openDays[0].day + " إلى " + openDays[openDays.length - 1].day + ": " + openDays[0].range;
      if (closedDays.length > 0) text += " | مغلق: " + closedDays.join("، ");
      return text;
    }
    return "مفتوح " + openDays.length + " أيام في الأسبوع (اضغط لعرض التفاصيل)";
  }

  function renderContactCard() {
    var card = document.getElementById("contact-card");
    var teamBlock = document.getElementById("team-block");
    var teamList = document.getElementById("team-list");
    if (!card) return;

    var loc = state.privateConfig.location || {};
    var c = state.privateConfig.contact || {};
    var locationText = getLocationString();
    var landmarks = cleanStr(loc.landmarks);
    var mapsUrl = cleanStr(loc.mapsUrl);
    var phone = cleanStr(c.phone);
    var waDisplay = cleanStr(c.whatsappDisplay) || getWhatsappDigits();
    var waUrl = buildWhatsappUrl("السلام عليكم، أريد الاستفسار عن خدماتكم.");
    var tgDisplay = cleanStr(c.telegramDisplay) || cleanStr(c.telegram);
    var tgUrl = buildTelegramUrl();
    var hoursSummary = summarizeHours();
    var hours = state.privateConfig.hours || {};
    var nowInfo = getNowInAlgiers();

    var bigBtns = [];
    if (waUrl) {
      bigBtns.push(
        '<div class="contact-big-btn is-wa">' +
          '<a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer" class="contact-big-main">' +
            '<span class="contact-big-label">واتساب</span>' +
            '<span class="contact-big-value ltr-inline tabular-nums">' + escapeHtml(waDisplay) + "</span>" +
          "</a>" +
          '<button type="button" class="contact-copy-btn" data-copy-val="' + escapeHtml(waDisplay) + '" data-copy-msg="تم نسخ رقم واتساب.">نسخ</button>' +
        "</div>"
      );
    }
    if (phone) {
      bigBtns.push(
        '<div class="contact-big-btn">' +
          '<a href="' + escapeHtml(buildPhoneUrl()) + '" class="contact-big-main">' +
            '<span class="contact-big-label">اتصال مباشر</span>' +
            '<span class="contact-big-value ltr-inline tabular-nums">' + escapeHtml(phone) + "</span>" +
          "</a>" +
          '<button type="button" class="contact-copy-btn" data-copy-val="' + escapeHtml(phone) + '" data-copy-msg="تم نسخ رقم الهاتف.">نسخ</button>' +
        "</div>"
      );
    }
    if (tgUrl) {
      bigBtns.push(
        '<div class="contact-big-btn is-tg">' +
          '<a href="' + escapeHtml(tgUrl) + '" target="_blank" rel="noopener noreferrer" class="contact-big-main">' +
            '<span class="contact-big-label">تليغرام</span>' +
            '<span class="contact-big-value ltr-inline tabular-nums">' + escapeHtml(tgDisplay) + "</span>" +
          "</a>" +
          '<button type="button" class="contact-copy-btn" data-copy-val="' + escapeHtml(tgDisplay) + '" data-copy-msg="تم نسخ رقم تليغرام.">نسخ</button>' +
        "</div>"
      );
    }

    var hoursRows = ORDERED_DAYS.map(function (dayIdx) {
      var periods = Array.isArray(hours[dayIdx]) ? hours[dayIdx].filter(function (p) { return cleanStr(p.open) && cleanStr(p.close); }) : [];
      var isToday = nowInfo.weekday === dayIdx;
      var isClosed = periods.length === 0;
      var t = isClosed ? "مغلق" : periods.map(function (p) { return p.open + " – " + p.close; }).join(" / ");
      return (
        '<li class="hours-row' + (isToday ? " is-today" : "") + (isClosed ? " is-closed" : "") + '">' +
          "<span>" + escapeHtml(DAY_NAMES[dayIdx]) + (isToday ? " (اليوم)" : "") + "</span>" +
          '<span class="hours-time tabular-nums' + (isClosed ? "" : " ltr-inline") + '">' + escapeHtml(t) + "</span>" +
        "</li>"
      );
    }).join("");

    card.innerHTML =
      '<div class="contact-card-head">' +
        '<span class="contact-icon-circle">' + iconSvg("pin", 22) + "</span>" +
        "<div>" +
          '<h2 id="location-title" class="section-title" style="margin:0">تواصل <span class="title-accent">وعنوان</span></h2>' +
        "</div>" +
      "</div>" +
      '<span class="title-bar" aria-hidden="true"></span>' +
      (locationText
        ? "<div>" +
            '<p class="contact-address">' + escapeHtml(locationText) + "</p>" +
            (landmarks ? '<p class="contact-landmark">بالقرب من: ' + escapeHtml(landmarks) + "</p>" : "") +
          "</div>"
        : "") +
      (hoursSummary
        ? '<p class="contact-hours-summary">' + escapeHtml(hoursSummary) + "</p>"
        : "") +
      '<details class="contact-hours-details">' +
        "<summary><span>عرض جدول أوقات العمل بالتفصيل (توقيت الجزائر)</span><span aria-hidden='true'>▾</span></summary>" +
        '<ul class="hours-list">' + hoursRows + "</ul>" +
      "</details>" +
      (bigBtns.length > 0 ? '<div class="contact-buttons-grid">' + bigBtns.join("") + "</div>" : "") +
      (mapsUrl && isSafeUrl(mapsUrl)
        ? '<a href="' + escapeHtml(mapsUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-accent directions-full-btn">' +
            iconSvg("pin", 18) + "<span>الاتجاهات على الخريطة</span></a>"
        : "");

    card.querySelectorAll("[data-copy-val]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        copyText(btn.getAttribute("data-copy-val"), btn.getAttribute("data-copy-msg"));
      });
    });

    // الفريق (يُخفى تلقائياً إذا كانت القائمة فارغة)
    var team = Array.isArray(state.privateConfig.team) ? state.privateConfig.team : [];
    if (teamBlock && teamList) {
      teamBlock.hidden = team.length === 0;
      teamList.innerHTML = team.map(function (m) {
        return '<div class="team-card"><p class="team-name">' + escapeHtml(m.name || "") + "</p>" + (m.role ? '<p class="team-role">' + escapeHtml(m.role) + "</p>" : "") + "</div>";
      }).join("");
    }
  }

  // ===================== الموارد والروابط المفيدة =====================

  function resourceTypeMeta(type) {
    var t = cleanStr(type);
    if (t === "دليل") return { label: "دليل", cls: "is-guide" };
    if (t === "نموذج") return { label: "نموذج", cls: "is-form" };
    if (t === "معلومة") return { label: "معلومة", cls: "is-note" };
    return { label: t || "رابط", cls: "is-link" };
  }

  function renderResources() {
    var section = document.getElementById("resources");
    var listEl = document.getElementById("resources-list");
    var navLink = document.getElementById("nav-resources-link");
    if (!section || !listEl) return;

    var resources = Array.isArray(state.catalog.resources) ? state.catalog.resources : [];
    if (resources.length === 0) {
      section.hidden = true;
      if (navLink) navLink.hidden = true;
      listEl.innerHTML = "";
      return;
    }

    section.hidden = false;
    if (navLink) navLink.hidden = false;

    listEl.innerHTML = resources
      .map(function (r) {
        var meta = resourceTypeMeta(r.type);
        var url = cleanStr(r.url);
        var safeUrl = url && isSafeUrl(url) ? url : "";
        var isExternal = safeUrl && /^https?:\/\//i.test(safeUrl);
        return (
          '<article class="resource-card ' + escapeHtml(meta.cls) + '">' +
            '<div class="resource-top">' +
              '<span class="resource-type">' + escapeHtml(meta.label) + "</span>" +
              (cleanStr(r.category) ? '<span class="resource-cat">' + escapeHtml(r.category) + "</span>" : "") +
            "</div>" +
            '<h3 class="resource-title">' + escapeHtml(r.title || "") + "</h3>" +
            (cleanStr(r.description) ? '<p class="resource-desc">' + escapeHtml(r.description) + "</p>" : "") +
            (safeUrl
              ? '<div class="resource-actions">' +
                  '<a href="' + escapeHtml(safeUrl) + '"' + (isExternal ? ' target="_blank" rel="noopener noreferrer"' : "") + ' class="btn btn-primary btn-sm">فتح المورد</a>' +
                "</div>"
              : "") +
          "</article>"
        );
      })
      .join("");
  }

  // ===================== الأسئلة الشائعة القابلة للطي =====================

  function renderFaq() {
    var el = document.getElementById("faq-list");
    if (!el) return;
    el.innerHTML = (state.catalog.faq || [])
      .map(function (item) {
        return (
          '<details class="faq-item">' +
            '<summary><span>' + escapeHtml(item.q) + '</span><span class="faq-plus" aria-hidden="true">+</span></summary>' +
            '<p class="faq-answer">' + escapeHtml(item.a) + "</p>" +
          "</details>"
        );
      })
      .join("");
  }

  // ===================== تصدير واستيراد JSON =====================

  function downloadTextFile(content, filename, mimeType) {
    var blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("تم تحميل " + filename);
  }

  function downloadJson(data, filename) {
    downloadTextFile(JSON.stringify(data, null, 2), filename, "application/json;charset=utf-8");
  }

  function exportJsConfig(varName, obj, headerComment, filename) {
    var content = headerComment + "window." + varName + " = " + JSON.stringify(obj, null, 2) + ";\n";
    downloadTextFile(content, filename, "text/javascript;charset=utf-8");
  }

  function downloadCatalogJs() {
    var header =
      "/*\n" +
      " * catalog.public.js\n" +
      " * ملف البيانات العامة (الخدمات، الموارد، الآجال، الفئات، الأسئلة).\n" +
      " * استبدل به الملف الأصلي في مجلد الموقع لنشر التعديلات.\n" +
      " */\n";
    exportJsConfig("PUBLIC_CATALOG", state.catalog, header, "catalog.public.js");
  }

  function downloadPrivateJs() {
    var header =
      "/*\n" +
      " * config.private.js\n" +
      " * ملف الإعدادات الخاصة بالمكتب.\n" +
      " * استبدل به الملف الأصلي في مجلد الموقع لنشر التعديلات.\n" +
      " */\n";
    exportJsConfig("PRIVATE_CONFIG", state.privateConfig, header, "config.private.js");
  }

  function updatePreviewUi() {
    var banner = document.getElementById("preview-banner");
    var clearBtn = document.getElementById("clear-preview-btn");
    if (banner) banner.hidden = !state.isPreview;
    if (clearBtn) clearBtn.hidden = !state.isPreview;
  }

  function handleImportFile(file) {
    var feedback = document.getElementById("data-feedback");
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || typeof parsed !== "object") throw new Error("invalid");
        var updated = false;
        if (parsed.privateConfig) { state.privateConfig = parsed.privateConfig; updated = true; }
        if (parsed.publicCatalog) { state.catalog = parsed.publicCatalog; updated = true; }
        if (!updated && (parsed.brand || parsed.contact || parsed.hours || parsed.location)) { state.privateConfig = parsed; updated = true; }
        if (!updated && (Array.isArray(parsed.services) || Array.isArray(parsed.deadlines))) { state.catalog = parsed; updated = true; }
        if (!updated) {
          if (feedback) feedback.textContent = "صيغة ملف JSON غير متوافقة.";
          return;
        }
        state.isPreview = true;
        savePreviewToStorage();
        renderAll();
        if (feedback) feedback.textContent = "تم تحميل المعاينة المحلية داخل متصفحك فقط (لا تُنشر للزوار).";
        showToast("تم تفعيل المعاينة المحلية.");
      } catch (e) {
        if (feedback) feedback.textContent = "تعذّرت قراءة ملف JSON.";
      }
    };
    reader.readAsText(file, "UTF-8");
  }

  // ===================== لوحة إدارة المحتوى والموارد =====================

  var editorState = {
    tab: "services",
    editingIndex: null // null = list view, -1 = create new, >=0 = edit existing index
  };

  function slugifyId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function splitLines(text) {
    return String(text || "")
      .split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
  }

  function splitComma(text) {
    return String(text || "")
      .split(/[,،]+/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
  }

  function persistEditorChange(msg) {
    state.isPreview = true;
    savePreviewToStorage();
    renderAll();
    showToast(msg || "تم الحفظ للمعاينة المحلية.");
  }

  function openEditorModal(initialTab) {
    var backdrop = document.getElementById("editor-backdrop");
    if (!backdrop) return;
    if (initialTab) editorState.tab = initialTab;
    editorState.editingIndex = null;
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    renderEditorTabs();
    renderEditorBody();
    var closeBtn = document.getElementById("editor-close-btn");
    if (closeBtn) closeBtn.focus();
  }

  function closeEditorModal() {
    var backdrop = document.getElementById("editor-backdrop");
    if (!backdrop) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
  }

  function renderEditorTabs() {
    document.querySelectorAll("[data-editor-tab]").forEach(function (btn) {
      var active = btn.getAttribute("data-editor-tab") === editorState.tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function ensureCatalogArrays() {
    if (!Array.isArray(state.catalog.categories)) state.catalog.categories = [];
    if (!Array.isArray(state.catalog.resources)) state.catalog.resources = [];
    if (!Array.isArray(state.catalog.deadlines)) state.catalog.deadlines = [];
    if (!Array.isArray(state.catalog.services)) state.catalog.services = [];
    if (!Array.isArray(state.catalog.faq)) state.catalog.faq = [];
  }

  function renderEditorBody() {
    var body = document.getElementById("editor-body");
    if (!body) return;
    ensureCatalogArrays();

    var tab = editorState.tab;
    if (tab === "office") {
      renderEditorOfficeForm(body);
      return;
    }

    if (editorState.editingIndex !== null) {
      if (tab === "services") renderEditorServiceForm(body, editorState.editingIndex);
      else if (tab === "resources") renderEditorResourceForm(body, editorState.editingIndex);
      else if (tab === "deadlines") renderEditorDeadlineForm(body, editorState.editingIndex);
      else if (tab === "categories") renderEditorCategoryForm(body, editorState.editingIndex);
      else if (tab === "faq") renderEditorFaqForm(body, editorState.editingIndex);
      return;
    }

    renderEditorList(body, tab);
  }

  function renderEditorList(body, tab) {
    var items = state.catalog[tab] || [];
    var labels = {
      services: { add: "+ إضافة خدمة جديدة", empty: "لا توجد خدمات حالياً.", count: "خدمة" },
      resources: { add: "+ إضافة مورد جديد", empty: "لا توجد موارد حالياً. أضف روابط أو أدلة أو نماذج لتظهر في الموقع تلقائياً.", count: "مورد" },
      deadlines: { add: "+ إضافة أجل جديد", empty: "لا توجد آجال حالياً.", count: "أجل" },
      categories: { add: "+ إضافة فئة جديدة", empty: "لا توجد فئات حالياً.", count: "فئة" },
      faq: { add: "+ إضافة سؤال جديد", empty: "لا توجد أسئلة حالياً.", count: "سؤال" }
    };
    var cfg = labels[tab] || labels.services;

    var rowsHtml = items.length === 0
      ? '<div class="editor-empty">' + escapeHtml(cfg.empty) + "</div>"
      : '<div class="editor-list">' +
          items.map(function (item, idx) {
            var title = "";
            var meta = "";
            if (tab === "services") {
              title = item.name || "خدمة بدون اسم";
              meta = [getCategoryLabel(item.category), item.mode, item.verified ? "موثقة" : "غير مؤكدة الوثائق"].filter(Boolean).join(" • ");
            } else if (tab === "resources") {
              title = item.title || "مورد بدون عنوان";
              meta = [item.type || "رابط", item.category, item.url].filter(Boolean).join(" • ");
            } else if (tab === "deadlines") {
              title = item.title || "أجل بدون عنوان";
              meta = [item.from ? "من " + item.from : "", item.to ? "إلى " + item.to : "", item.source].filter(Boolean).join(" • ");
            } else if (tab === "categories") {
              var usedCount = (state.catalog.services || []).filter(function (s) { return s.category === item.id; }).length;
              title = item.label || item.id || "فئة";
              meta = "المعرّف: " + (item.id || "") + " • " + usedCount + " خدمة";
            } else if (tab === "faq") {
              title = item.q || "سؤال";
              meta = (item.a || "").slice(0, 90);
            }
            return (
              '<div class="editor-row">' +
                '<div class="editor-row-main">' +
                  '<p class="editor-row-title">' + escapeHtml(title) + "</p>" +
                  (meta ? '<p class="editor-row-meta">' + escapeHtml(meta) + "</p>" : "") +
                "</div>" +
                '<div class="editor-row-actions">' +
                  '<button type="button" class="btn btn-soft btn-sm" data-editor-edit="' + idx + '">تعديل</button>' +
                  '<button type="button" class="editor-danger-btn" data-editor-delete="' + idx + '">حذف</button>' +
                "</div>" +
              "</div>"
            );
          }).join("") +
        "</div>";

    body.innerHTML =
      '<div class="editor-toolbar">' +
        '<span class="editor-count tabular-nums">العدد: ' + items.length + " " + escapeHtml(cfg.count) + "</span>" +
        '<button type="button" class="btn btn-accent btn-sm" id="editor-add-btn">' + escapeHtml(cfg.add) + "</button>" +
      "</div>" +
      rowsHtml;

    var addBtn = document.getElementById("editor-add-btn");
    if (addBtn) {
      addBtn.addEventListener("click", function () {
        editorState.editingIndex = -1;
        renderEditorBody();
      });
    }

    body.querySelectorAll("[data-editor-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        editorState.editingIndex = parseInt(btn.getAttribute("data-editor-edit"), 10);
        renderEditorBody();
      });
    });

    body.querySelectorAll("[data-editor-delete]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-editor-delete"), 10);
        handleEditorDelete(tab, idx);
      });
    });
  }

  function handleEditorDelete(tab, idx) {
    var list = state.catalog[tab] || [];
    if (idx < 0 || idx >= list.length) return;
    if (tab === "categories") {
      var cat = list[idx];
      var used = (state.catalog.services || []).filter(function (s) { return s.category === cat.id; }).length;
      if (used > 0) {
        showToast("لا يمكن حذف الفئة لأن هناك " + used + " خدمة مرتبطة بها.");
        return;
      }
    }
    list.splice(idx, 1);
    persistEditorChange("تم الحذف للمعاينة المحلية.");
    renderEditorBody();
  }

  function bindFormCancel(body) {
    var cancelBtn = body.querySelector("#editor-cancel-btn");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", function () {
        editorState.editingIndex = null;
        renderEditorBody();
      });
    }
  }

  function renderEditorServiceForm(body, idx) {
    var isNew = idx < 0;
    var existing = isNew ? {} : (state.catalog.services[idx] || {});
    var cats = state.catalog.categories || [];
    var deadlines = state.catalog.deadlines || [];

    var catOptions = cats.map(function (c) {
      return '<option value="' + escapeHtml(c.id) + '"' + (existing.category === c.id ? " selected" : "") + ">" + escapeHtml(c.label) + "</option>";
    }).join("");

    var dlOptions = '<option value="">— بدون أجل مرتبط —</option>' +
      deadlines.map(function (d) {
        return '<option value="' + escapeHtml(d.id) + '"' + (existing.deadlineId === d.id ? " selected" : "") + ">" + escapeHtml(d.title) + "</option>";
      }).join("");

    var modeOptions = MODES.map(function (m) {
      return '<option value="' + escapeHtml(m) + '"' + ((existing.mode || "عن بُعد") === m ? " selected" : "") + ">" + escapeHtml(m) + "</option>";
    }).join("");

    body.innerHTML =
      '<form class="editor-form" id="editor-item-form">' +
        '<h3 class="editor-form-title">' + (isNew ? "إضافة خدمة جديدة" : "تعديل الخدمة") + "</h3>" +
        '<div class="editor-grid-2">' +
          '<div class="editor-field"><label for="ed-svc-name">اسم الخدمة *</label><input id="ed-svc-name" type="text" required value="' + escapeHtml(existing.name || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-svc-cat">الفئة *</label><select id="ed-svc-cat" required>' + catOptions + "</select></div>" +
          '<div class="editor-field"><label for="ed-svc-mode">نمط الإنجاز</label><select id="ed-svc-mode">' + modeOptions + "</select></div>" +
          '<div class="editor-field"><label for="ed-svc-dl">الأجل المرتبط (اختياري)</label><select id="ed-svc-dl">' + dlOptions + "</select></div>" +
        "</div>" +
        '<div class="editor-field"><label for="ed-svc-short">وصف مختصر</label><input id="ed-svc-short" type="text" value="' + escapeHtml(existing.shortDesc || "") + '" /></div>' +
        '<div class="editor-field"><label for="ed-svc-long">وصف تفصيلي</label><textarea id="ed-svc-long">' + escapeHtml(existing.longDesc || "") + "</textarea></div>" +
        '<div class="editor-field"><label for="ed-svc-aliases">كلمات بحث مرادفة (مفصولة بفاصلة)</label><input id="ed-svc-aliases" type="text" value="' + escapeHtml(Array.isArray(existing.aliases) ? existing.aliases.join("، ") : "") + '" /></div>' +
        '<div class="editor-field"><label for="ed-svc-docs">الوثائق المطلوبة (سطر لكل وثيقة)</label><textarea id="ed-svc-docs">' + escapeHtml(Array.isArray(existing.docs) ? existing.docs.join("\n") : "") + '</textarea><span class="editor-field-hint">اتركها فارغة إن لم تكن الوثائق مؤكدة بعد.</span></div>' +
        '<div class="editor-grid-2">' +
          '<div class="editor-field"><label for="ed-svc-source">المصدر الرسمي (اختياري)</label><input id="ed-svc-source" type="text" value="' + escapeHtml(existing.source || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-svc-wa">رسالة واتساب افتراضية</label><input id="ed-svc-wa" type="text" value="' + escapeHtml(existing.whatsappMessage || "") + '" /></div>' +
        "</div>" +
        '<label class="editor-checkbox-row"><input id="ed-svc-verified" type="checkbox"' + (existing.verified ? " checked" : "") + " /><span>الوثائق والمعلومات مؤكدة من مصدر رسمي</span></label>" +
        '<div class="editor-form-actions">' +
          '<button type="submit" class="btn btn-accent btn-sm">حفظ الخدمة</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="editor-cancel-btn">إلغاء</button>' +
        "</div>" +
      "</form>";

    bindFormCancel(body);
    var form = document.getElementById("editor-item-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = cleanStr(document.getElementById("ed-svc-name").value);
        if (!name) return;
        var docs = splitLines(document.getElementById("ed-svc-docs").value);
        var updated = {
          id: isNew ? slugifyId("svc") : (existing.id || slugifyId("svc")),
          category: cleanStr(document.getElementById("ed-svc-cat").value) || (cats[0] ? cats[0].id : "admin"),
          name: name,
          aliases: splitComma(document.getElementById("ed-svc-aliases").value),
          mode: cleanStr(document.getElementById("ed-svc-mode").value) || "عن بُعد",
          shortDesc: cleanStr(document.getElementById("ed-svc-short").value),
          longDesc: cleanStr(document.getElementById("ed-svc-long").value),
          docs: docs,
          prepare: Array.isArray(existing.prepare) ? existing.prepare : [],
          commonMistakes: Array.isArray(existing.commonMistakes) ? existing.commonMistakes : [],
          source: cleanStr(document.getElementById("ed-svc-source").value),
          updatedAt: new Date().toISOString().slice(0, 10),
          verified: Boolean(document.getElementById("ed-svc-verified").checked) && docs.length > 0,
          whatsappMessage: cleanStr(document.getElementById("ed-svc-wa").value)
        };
        var dlId = cleanStr(document.getElementById("ed-svc-dl").value);
        if (dlId) updated.deadlineId = dlId;

        if (isNew) state.catalog.services.push(updated);
        else state.catalog.services[idx] = updated;

        state.openCategoryIds[updated.category] = true;
        editorState.editingIndex = null;
        persistEditorChange(isNew ? "تمت إضافة الخدمة." : "تم تحديث الخدمة.");
        renderEditorBody();
      });
    }
  }

  function renderEditorResourceForm(body, idx) {
    var isNew = idx < 0;
    var existing = isNew ? {} : (state.catalog.resources[idx] || {});
    var types = ["رابط", "دليل", "نموذج", "معلومة"];
    var typeOptions = types.map(function (t) {
      return '<option value="' + escapeHtml(t) + '"' + ((existing.type || "رابط") === t ? " selected" : "") + ">" + escapeHtml(t) + "</option>";
    }).join("");

    body.innerHTML =
      '<form class="editor-form" id="editor-item-form">' +
        '<h3 class="editor-form-title">' + (isNew ? "إضافة مورد جديد" : "تعديل المورد") + "</h3>" +
        '<div class="editor-grid-2">' +
          '<div class="editor-field"><label for="ed-res-title">عنوان المورد *</label><input id="ed-res-title" type="text" required value="' + escapeHtml(existing.title || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-res-type">النوع</label><select id="ed-res-type">' + typeOptions + "</select></div>" +
        "</div>" +
        '<div class="editor-field"><label for="ed-res-desc">وصف قصير</label><textarea id="ed-res-desc">' + escapeHtml(existing.description || "") + "</textarea></div>" +
        '<div class="editor-grid-2">' +
          '<div class="editor-field"><label for="ed-res-url">الرابط (اختياري)</label><input id="ed-res-url" type="url" dir="ltr" placeholder="https://..." value="' + escapeHtml(existing.url || "") + '" /><span class="editor-field-hint">يُقبل فقط رابط يبدأ بـ https:// أو http:// أو مسار محلي.</span></div>' +
          '<div class="editor-field"><label for="ed-res-cat">وسم أو فئة (اختياري)</label><input id="ed-res-cat" type="text" placeholder="مثال: تعليم، سيارات" value="' + escapeHtml(existing.category || "") + '" /></div>' +
        "</div>" +
        '<div class="editor-form-actions">' +
          '<button type="submit" class="btn btn-accent btn-sm">حفظ المورد</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="editor-cancel-btn">إلغاء</button>' +
        "</div>" +
      "</form>";

    bindFormCancel(body);
    var form = document.getElementById("editor-item-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var title = cleanStr(document.getElementById("ed-res-title").value);
        if (!title) return;
        var rawUrl = cleanStr(document.getElementById("ed-res-url").value);
        if (rawUrl && !isSafeUrl(rawUrl)) {
          showToast("الرابط غير صالح؛ استخدم https:// أو http://.");
          return;
        }
        var updated = {
          id: isNew ? slugifyId("res") : (existing.id || slugifyId("res")),
          title: title,
          type: cleanStr(document.getElementById("ed-res-type").value) || "رابط",
          description: cleanStr(document.getElementById("ed-res-desc").value),
          url: rawUrl,
          category: cleanStr(document.getElementById("ed-res-cat").value)
        };
        if (isNew) state.catalog.resources.push(updated);
        else state.catalog.resources[idx] = updated;

        editorState.editingIndex = null;
        persistEditorChange(isNew ? "تمت إضافة المورد." : "تم تحديث المورد.");
        renderEditorBody();
      });
    }
  }

  function renderEditorDeadlineForm(body, idx) {
    var isNew = idx < 0;
    var existing = isNew ? {} : (state.catalog.deadlines[idx] || {});
    var svcOptions = '<option value="">— بدون ربط بخدمة —</option>' +
      (state.catalog.services || []).map(function (s) {
        return '<option value="' + escapeHtml(s.id) + '"' + (existing.serviceId === s.id ? " selected" : "") + ">" + escapeHtml(s.name) + "</option>";
      }).join("");

    body.innerHTML =
      '<form class="editor-form" id="editor-item-form">' +
        '<h3 class="editor-form-title">' + (isNew ? "إضافة أجل جديد" : "تعديل الأجل") + "</h3>" +
        '<div class="editor-grid-2">' +
          '<div class="editor-field"><label for="ed-dl-title">عنوان الأجل *</label><input id="ed-dl-title" type="text" required value="' + escapeHtml(existing.title || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-dl-source">المصدر الرسمي</label><input id="ed-dl-source" type="text" value="' + escapeHtml(existing.source || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-dl-from">تاريخ البداية (اختياري)</label><input id="ed-dl-from" type="date" dir="ltr" value="' + escapeHtml(existing.from || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-dl-to">تاريخ النهاية (23:59 الجزائر)</label><input id="ed-dl-to" type="date" dir="ltr" value="' + escapeHtml(existing.to || "") + '" /></div>' +
        "</div>" +
        '<div class="editor-field"><label for="ed-dl-svc">الخدمة المرتبطة (اختياري)</label><select id="ed-dl-svc">' + svcOptions + "</select></div>" +
        '<div class="editor-field"><label for="ed-dl-docs">الوثائق المطلوبة (سطر لكل وثيقة)</label><textarea id="ed-dl-docs">' + escapeHtml(Array.isArray(existing.docs) ? existing.docs.join("\n") : "") + "</textarea></div>" +
        '<label class="editor-checkbox-row"><input id="ed-dl-verified" type="checkbox"' + (existing.verified !== false ? " checked" : "") + " /><span>أجل مؤكد من إعلان رسمي</span></label>" +
        '<div class="editor-form-actions">' +
          '<button type="submit" class="btn btn-accent btn-sm">حفظ الأجل</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="editor-cancel-btn">إلغاء</button>' +
        "</div>" +
      "</form>";

    bindFormCancel(body);
    var form = document.getElementById("editor-item-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var title = cleanStr(document.getElementById("ed-dl-title").value);
        if (!title) return;
        var updated = {
          id: isNew ? slugifyId("dl") : (existing.id || slugifyId("dl")),
          title: title,
          from: cleanStr(document.getElementById("ed-dl-from").value),
          to: cleanStr(document.getElementById("ed-dl-to").value),
          docs: splitLines(document.getElementById("ed-dl-docs").value),
          source: cleanStr(document.getElementById("ed-dl-source").value),
          updatedAt: new Date().toISOString().slice(0, 10),
          verified: Boolean(document.getElementById("ed-dl-verified").checked),
          serviceId: cleanStr(document.getElementById("ed-dl-svc").value)
        };
        if (isNew) state.catalog.deadlines.push(updated);
        else state.catalog.deadlines[idx] = updated;

        editorState.editingIndex = null;
        persistEditorChange(isNew ? "تمت إضافة الأجل." : "تم تحديث الأجل.");
        renderEditorBody();
      });
    }
  }

  function renderEditorCategoryForm(body, idx) {
    var isNew = idx < 0;
    var existing = isNew ? {} : (state.catalog.categories[idx] || {});

    body.innerHTML =
      '<form class="editor-form" id="editor-item-form">' +
        '<h3 class="editor-form-title">' + (isNew ? "إضافة فئة جديدة" : "تعديل الفئة") + "</h3>" +
        '<div class="editor-field"><label for="ed-cat-label">اسم الفئة *</label><input id="ed-cat-label" type="text" required value="' + escapeHtml(existing.label || "") + '" /></div>' +
        '<div class="editor-field"><label for="ed-cat-id">المعرّف (إنجليزي بدون مسافات)</label><input id="ed-cat-id" type="text" dir="ltr"' + (isNew ? ' placeholder="مثال: travel"' : " readonly") + ' value="' + escapeHtml(existing.id || "") + '" /><span class="editor-field-hint">يُترك فارغاً عند الإضافة لتوليده تلقائياً.</span></div>' +
        '<div class="editor-form-actions">' +
          '<button type="submit" class="btn btn-accent btn-sm">حفظ الفئة</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="editor-cancel-btn">إلغاء</button>' +
        "</div>" +
      "</form>";

    bindFormCancel(body);
    var form = document.getElementById("editor-item-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var label = cleanStr(document.getElementById("ed-cat-label").value);
        if (!label) return;
        var rawId = cleanStr(document.getElementById("ed-cat-id").value).toLowerCase().replace(/[^a-z0-9_-]/g, "");
        var finalId = isNew ? (rawId || slugifyId("cat")) : existing.id;
        if (isNew && (state.catalog.categories || []).some(function (c) { return c.id === finalId; })) {
          showToast("هذا المعرّف موجود مسبقاً.");
          return;
        }
        var updated = { id: finalId, label: label };
        if (isNew) state.catalog.categories.push(updated);
        else state.catalog.categories[idx] = updated;

        editorState.editingIndex = null;
        persistEditorChange(isNew ? "تمت إضافة الفئة." : "تم تحديث الفئة.");
        renderEditorBody();
      });
    }
  }

  function renderEditorFaqForm(body, idx) {
    var isNew = idx < 0;
    var existing = isNew ? {} : (state.catalog.faq[idx] || {});

    body.innerHTML =
      '<form class="editor-form" id="editor-item-form">' +
        '<h3 class="editor-form-title">' + (isNew ? "إضافة سؤال جديد" : "تعديل السؤال") + "</h3>" +
        '<div class="editor-field"><label for="ed-faq-q">السؤال *</label><input id="ed-faq-q" type="text" required value="' + escapeHtml(existing.q || "") + '" /></div>' +
        '<div class="editor-field"><label for="ed-faq-a">الإجابة *</label><textarea id="ed-faq-a" required>' + escapeHtml(existing.a || "") + "</textarea></div>" +
        '<div class="editor-form-actions">' +
          '<button type="submit" class="btn btn-accent btn-sm">حفظ السؤال</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="editor-cancel-btn">إلغاء</button>' +
        "</div>" +
      "</form>";

    bindFormCancel(body);
    var form = document.getElementById("editor-item-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = cleanStr(document.getElementById("ed-faq-q").value);
        var a = cleanStr(document.getElementById("ed-faq-a").value);
        if (!q || !a) return;
        var updated = {
          id: isNew ? slugifyId("faq") : (existing.id || slugifyId("faq")),
          q: q,
          a: a
        };
        if (isNew) state.catalog.faq.push(updated);
        else state.catalog.faq[idx] = updated;

        editorState.editingIndex = null;
        persistEditorChange(isNew ? "تمت إضافة السؤال." : "تم تحديث السؤال.");
        renderEditorBody();
      });
    }
  }

  function renderEditorOfficeForm(body) {
    var pc = state.privateConfig || {};
    var brand = pc.brand || {};
    var loc = pc.location || {};
    var contact = pc.contact || {};
    var colors = pc.colors || {};
    var hours = pc.hours || {};

    var hoursHtml = ORDERED_DAYS.map(function (dayIdx) {
      var list = Array.isArray(hours[dayIdx]) ? hours[dayIdx] : [];
      var first = list[0] || {};
      var closed = !(cleanStr(first.open) && cleanStr(first.close));
      return (
        '<div class="editor-hour-row" data-hour-day="' + dayIdx + '">' +
          '<span class="editor-hour-day">' + escapeHtml(DAY_NAMES[dayIdx]) + "</span>" +
          '<label class="editor-hour-closed"><input type="checkbox" data-hour-closed="' + dayIdx + '"' + (closed ? " checked" : "") + " /><span>مغلق</span></label>" +
          '<input type="time" data-hour-open="' + dayIdx + '" value="' + escapeHtml(first.open || "09:00") + '"' + (closed ? " disabled" : "") + " aria-label=\"وقت الفتح\" />" +
          '<input type="time" data-hour-close="' + dayIdx + '" value="' + escapeHtml(first.close || "22:00") + '"' + (closed ? " disabled" : "") + " aria-label=\"وقت الإغلاق\" />" +
        "</div>"
      );
    }).join("");

    body.innerHTML =
      '<form class="editor-form" id="editor-office-form">' +
        '<h3 class="editor-form-title">بيانات المكتب (config.private.js)</h3>' +
        '<div class="editor-grid-2">' +
          '<div class="editor-field"><label for="ed-off-nameAr">اسم العلامة (عربي)</label><input id="ed-off-nameAr" type="text" value="' + escapeHtml(brand.nameAr || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-nameLat">اسم العلامة (لاتيني)</label><input id="ed-off-nameLat" type="text" dir="ltr" value="' + escapeHtml(brand.nameLat || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-tagline">الشعار النصي القصير</label><input id="ed-off-tagline" type="text" value="' + escapeHtml(brand.tagline || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-logo">مسار الشعار (اختياري)</label><input id="ed-off-logo" type="text" dir="ltr" value="' + escapeHtml(brand.logoPath || "") + '" /></div>' +
        "</div>" +
        '<h4 class="editor-form-section-title">الموقع الجغرافي</h4>' +
        '<div class="editor-grid-2">' +
          '<div class="editor-field"><label for="ed-off-wilaya">الولاية</label><input id="ed-off-wilaya" type="text" value="' + escapeHtml(loc.wilaya || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-commune">البلدية</label><input id="ed-off-commune" type="text" value="' + escapeHtml(loc.commune || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-address">العنوان</label><input id="ed-off-address" type="text" value="' + escapeHtml(loc.address || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-landmarks">معالم قريبة</label><input id="ed-off-landmarks" type="text" value="' + escapeHtml(loc.landmarks || "") + '" /></div>' +
        "</div>" +
        '<div class="editor-field"><label for="ed-off-maps">رابط الخرائط (Google Maps)</label><input id="ed-off-maps" type="url" dir="ltr" value="' + escapeHtml(loc.mapsUrl || "") + '" /></div>' +
        '<h4 class="editor-form-section-title">وسائل التواصل</h4>' +
        '<div class="editor-grid-2">' +
          '<div class="editor-field"><label for="ed-off-phone">هاتف الاتصال</label><input id="ed-off-phone" type="text" dir="ltr" value="' + escapeHtml(contact.phone || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-email">البريد الإلكتروني (اختياري)</label><input id="ed-off-email" type="email" dir="ltr" value="' + escapeHtml(contact.email || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-wa">واتساب (صيغة دولية بدون +)</label><input id="ed-off-wa" type="text" dir="ltr" placeholder="2135XXXXXXXX" value="' + escapeHtml(contact.whatsapp || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-waDisp">واتساب للعرض</label><input id="ed-off-waDisp" type="text" dir="ltr" placeholder="05XXXXXXXX" value="' + escapeHtml(contact.whatsappDisplay || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-tg">تليغرام (رقم دولي أو @اسم)</label><input id="ed-off-tg" type="text" dir="ltr" value="' + escapeHtml(contact.telegram || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-tgDisp">تليغرام للعرض</label><input id="ed-off-tgDisp" type="text" dir="ltr" value="' + escapeHtml(contact.telegramDisplay || "") + '" /></div>' +
        "</div>" +
        '<h4 class="editor-form-section-title">ألوان مخصصة (اختياري — Hex)</h4>' +
        '<div class="editor-grid-2">' +
          '<div class="editor-field"><label for="ed-off-cPrimary">اللون الرئيسي</label><input id="ed-off-cPrimary" type="text" dir="ltr" placeholder="#0f3d91" value="' + escapeHtml(colors.primary || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-cAccent">اللون البارز</label><input id="ed-off-cAccent" type="text" dir="ltr" placeholder="#e11d6d" value="' + escapeHtml(colors.accent || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-cSecondary">اللون الثانوي</label><input id="ed-off-cSecondary" type="text" dir="ltr" placeholder="#0284c7" value="' + escapeHtml(colors.secondary || "") + '" /></div>' +
          '<div class="editor-field"><label for="ed-off-hoursNote">ملاحظة أوقات العمل (اختياري)</label><input id="ed-off-hoursNote" type="text" value="' + escapeHtml(pc.hoursNote || "") + '" /></div>' +
        "</div>" +
        '<div class="editor-field"><label for="ed-off-adminCode">رمز فتح لوحة الإدارة عبر خانة البحث</label><input id="ed-off-adminCode" type="password" dir="ltr" autocomplete="new-password" value="' + escapeHtml(pc.adminCode || "") + '" /><span class="editor-field-hint">اكتبه في خانة البحث لفتح هذه اللوحة السرية؛ اتركه فارغاً لتعطيل الفتح عبر البحث.</span></div>' +
        '<h4 class="editor-form-section-title">أوقات العمل (بتوقيت الجزائر)</h4>' +
        '<div class="editor-hours-list">' + hoursHtml + "</div>" +
        '<div class="editor-form-actions">' +
          '<button type="submit" class="btn btn-accent btn-sm">حفظ بيانات المكتب</button>' +
        "</div>" +
      "</form>";

    body.querySelectorAll("[data-hour-closed]").forEach(function (chk) {
      chk.addEventListener("change", function () {
        var day = chk.getAttribute("data-hour-closed");
        var openIn = body.querySelector('[data-hour-open="' + day + '"]');
        var closeIn = body.querySelector('[data-hour-close="' + day + '"]');
        if (openIn) openIn.disabled = chk.checked;
        if (closeIn) closeIn.disabled = chk.checked;
      });
    });

    var form = document.getElementById("editor-office-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var mapsVal = cleanStr(document.getElementById("ed-off-maps").value);
        if (mapsVal && !isSafeUrl(mapsVal)) {
          showToast("رابط الخرائط غير صالح؛ استخدم https://.");
          return;
        }
        var newHours = {};
        ORDERED_DAYS.forEach(function (dayIdx) {
          var chk = body.querySelector('[data-hour-closed="' + dayIdx + '"]');
          var openIn = body.querySelector('[data-hour-open="' + dayIdx + '"]');
          var closeIn = body.querySelector('[data-hour-close="' + dayIdx + '"]');
          if (chk && chk.checked) {
            newHours[dayIdx] = [];
          } else {
            var o = cleanStr(openIn && openIn.value);
            var cl = cleanStr(closeIn && closeIn.value);
            newHours[dayIdx] = (o && cl) ? [{ open: o, close: cl }] : [];
          }
        });

        state.privateConfig = {
          brand: {
            nameAr: cleanStr(document.getElementById("ed-off-nameAr").value),
            nameLat: cleanStr(document.getElementById("ed-off-nameLat").value),
            tagline: cleanStr(document.getElementById("ed-off-tagline").value),
            logoPath: cleanStr(document.getElementById("ed-off-logo").value),
            officeImagePath: cleanStr(brand.officeImagePath),
            ogImagePath: cleanStr(brand.ogImagePath)
          },
          colors: {
            primary: cleanStr(document.getElementById("ed-off-cPrimary").value),
            accent: cleanStr(document.getElementById("ed-off-cAccent").value),
            secondary: cleanStr(document.getElementById("ed-off-cSecondary").value)
          },
          team: Array.isArray(pc.team) ? pc.team : [],
          location: {
            wilaya: cleanStr(document.getElementById("ed-off-wilaya").value),
            commune: cleanStr(document.getElementById("ed-off-commune").value),
            address: cleanStr(document.getElementById("ed-off-address").value),
            landmarks: cleanStr(document.getElementById("ed-off-landmarks").value),
            mapsUrl: mapsVal
          },
          contact: {
            whatsapp: cleanStr(document.getElementById("ed-off-wa").value).replace(/[^\d]/g, ""),
            whatsappDisplay: cleanStr(document.getElementById("ed-off-waDisp").value),
            telegram: cleanStr(document.getElementById("ed-off-tg").value),
            telegramDisplay: cleanStr(document.getElementById("ed-off-tgDisp").value),
            phone: cleanStr(document.getElementById("ed-off-phone").value),
            email: cleanStr(document.getElementById("ed-off-email").value)
          },
          timezone: cleanStr(pc.timezone) || DEFAULT_TIMEZONE,
          hours: newHours,
          hoursNote: cleanStr(document.getElementById("ed-off-hoursNote").value),
          adminCode: cleanStr((document.getElementById("ed-off-adminCode") || {}).value)
        };

        persistEditorChange("تم حفظ بيانات المكتب للمعاينة المحلية.");
      });
    }
  }

  // ===================== التهيئة =====================

  function renderAll() {
    applyCustomColors();
    updatePreviewUi();
    renderHeaderAndHero();
    renderLiveStatus();
    renderDeadlines();
    renderNoticeStrip();
    renderModeFilters();
    renderServices();
    renderResources();
    renderContactCard();
    renderFaq();
  }

  function bindEvents() {
    var searchInput = document.getElementById("search-input");
    var searchClear = document.getElementById("search-clear-btn");
    var resetBtn = document.getElementById("reset-filters-btn");
    var previewReset = document.getElementById("preview-reset-btn");
    var clearPreviewBtn = document.getElementById("clear-preview-btn");
    var exportPrivate = document.getElementById("export-private-btn");
    var exportCatalog = document.getElementById("export-catalog-btn");
    var exportAll = document.getElementById("export-all-btn");
    var quickDlCatalog = document.getElementById("quick-dl-catalog-js-btn");
    var quickDlPrivate = document.getElementById("quick-dl-private-js-btn");
    var importInput = document.getElementById("import-json-input");

    var openEditorBtn = document.getElementById("open-editor-btn");
    var editorBackdrop = document.getElementById("editor-backdrop");
    var editorCloseBtn = document.getElementById("editor-close-btn");
    var editorDlCatalog = document.getElementById("editor-dl-catalog-btn");
    var editorDlPrivate = document.getElementById("editor-dl-private-btn");
    var editorExportJson = document.getElementById("editor-export-json-btn");
    var editorResetBtn = document.getElementById("editor-reset-btn");

    function tryOpenHiddenAdmin(rawValue) {
      var secretCode = cleanStr(state.privateConfig.adminCode);
      if (!secretCode) return false;
      if (cleanStr(rawValue) === secretCode) {
        if (searchInput) searchInput.value = "";
        state.query = "";
        renderModeFilters();
        renderServices();
        openEditorModal("services");
        return true;
      }
      return false;
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        if (tryOpenHiddenAdmin(searchInput.value)) return;
        state.query = searchInput.value;
        renderModeFilters();
        renderServices();
      });
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          if (tryOpenHiddenAdmin(searchInput.value)) return;
          var target = document.getElementById("services");
          if (target) target.scrollIntoView({ behavior: "smooth" });
        } else if (e.key === "Escape" && searchInput.value) {
          state.query = "";
          searchInput.value = "";
          renderModeFilters();
          renderServices();
        }
      });
    }

    if (searchClear) {
      searchClear.addEventListener("click", function () {
        state.query = "";
        if (searchInput) { searchInput.value = ""; searchInput.focus(); }
        renderModeFilters();
        renderServices();
      });
    }

    if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
    if (previewReset) previewReset.addEventListener("click", clearPreview);
    if (clearPreviewBtn) clearPreviewBtn.addEventListener("click", clearPreview);
    if (quickDlCatalog) quickDlCatalog.addEventListener("click", downloadCatalogJs);
    if (quickDlPrivate) quickDlPrivate.addEventListener("click", downloadPrivateJs);
    if (exportPrivate) exportPrivate.addEventListener("click", function () { downloadJson(state.privateConfig, "config.private.json"); });
    if (exportCatalog) exportCatalog.addEventListener("click", function () { downloadJson(state.catalog, "catalog.public.json"); });
    if (exportAll) exportAll.addEventListener("click", function () { downloadJson({ privateConfig: state.privateConfig, publicCatalog: state.catalog }, "office-backup.json"); });
    if (importInput) {
      importInput.addEventListener("change", function () {
        var f = importInput.files && importInput.files[0];
        if (f) handleImportFile(f);
        importInput.value = "";
      });
    }

    // أحداث لوحة إدارة المحتوى والموارد
    if (openEditorBtn) openEditorBtn.addEventListener("click", function () { openEditorModal("services"); });
    if (editorCloseBtn) editorCloseBtn.addEventListener("click", closeEditorModal);
    if (editorDlCatalog) editorDlCatalog.addEventListener("click", downloadCatalogJs);
    if (editorDlPrivate) editorDlPrivate.addEventListener("click", downloadPrivateJs);
    if (editorExportJson) {
      editorExportJson.addEventListener("click", function () {
        downloadJson({ privateConfig: state.privateConfig, publicCatalog: state.catalog }, "office-backup.json");
      });
    }
    if (editorResetBtn) {
      editorResetBtn.addEventListener("click", function () {
        clearPreview();
        editorState.editingIndex = null;
        renderEditorBody();
      });
    }
    if (editorBackdrop) {
      editorBackdrop.addEventListener("click", function (e) {
        if (e.target === editorBackdrop) closeEditorModal();
      });
    }
    document.querySelectorAll("[data-editor-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        editorState.tab = btn.getAttribute("data-editor-tab") || "services";
        editorState.editingIndex = null;
        renderEditorTabs();
        renderEditorBody();
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && editorBackdrop && !editorBackdrop.hidden) {
        closeEditorModal();
      }
    });
  }

  // ===================== شات بوت صغير (المساعد السريع) =====================

  var chatInitialized = false;

  function openServiceFromChat(serviceId) {
    var services = state.catalog.services || [];
    var target = null;
    for (var i = 0; i < services.length; i++) {
      if (services[i].id === serviceId) target = services[i];
    }
    if (!target) return;
    state.query = "";
    state.mode = "all";
    var searchEl = document.getElementById("search-input");
    if (searchEl) searchEl.value = "";
    state.openCategoryIds[target.category] = true;
    state.openServiceIds[serviceId] = true;
    renderModeFilters();
    renderServices();
    toggleChat(false);
    var card = document.getElementById("svc-" + serviceId);
    if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function appendChatBubble(sender, textLines, opts) {
    var list = document.getElementById("chat-messages");
    if (!list) return;
    var options = opts || {};
    var bubble = document.createElement("div");
    bubble.className = "chat-bubble " + (sender === "user" ? "is-user" : "is-bot");

    (textLines || []).forEach(function (line) {
      var p = document.createElement("p");
      p.textContent = line;
      bubble.appendChild(p);
    });

    if (Array.isArray(options.bullets) && options.bullets.length > 0) {
      var ul = document.createElement("ul");
      options.bullets.forEach(function (b) {
        var li = document.createElement("li");
        li.textContent = b;
        ul.appendChild(li);
      });
      bubble.appendChild(ul);
    }

    if (Array.isArray(options.actions) && options.actions.length > 0) {
      var actWrap = document.createElement("div");
      actWrap.className = "chat-bubble-actions";
      options.actions.forEach(function (act) {
        if (act.href && isSafeUrl(act.href)) {
          var a = document.createElement("a");
          a.className = "chat-action-btn" + (act.wa ? " is-wa" : "");
          a.href = act.href;
          if (/^https?:\/\//i.test(act.href)) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
          }
          a.textContent = act.label;
          actWrap.appendChild(a);
        } else if (typeof act.onClick === "function") {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "chat-action-btn";
          btn.textContent = act.label;
          btn.addEventListener("click", act.onClick);
          actWrap.appendChild(btn);
        }
      });
      bubble.appendChild(actWrap);
    }

    list.appendChild(bubble);
    list.scrollTop = list.scrollHeight;
  }

  function hasAnyKeyword(normText, keywords) {
    for (var i = 0; i < keywords.length; i++) {
      if (normText.indexOf(normalizeText(keywords[i])) !== -1) return true;
    }
    return false;
  }

  function buildBotReply(question) {
    var norm = normalizeText(question);
    var c = state.privateConfig.contact || {};
    var loc = state.privateConfig.location || {};
    var waDefault = buildWhatsappUrl("السلام عليكم، لدي سؤال: " + question);
    var mapsUrl = cleanStr(loc.mapsUrl);
    var phoneUrl = buildPhoneUrl();
    var locationText = getLocationString();

    if (!norm) {
      return { lines: ["اكتب سؤالك عن أي خدمة أو أجل أو أوقات العمل وسأجيبك فوراً."] };
    }

    // تحية
    if (hasAnyKeyword(norm, ["سلام", "مرحبا", "اهلا", "مساء", "صباح", "salut", "bonjour", "slm", "salam", "saha"])) {
      return {
        lines: [
          "وعليكم السلام! مرحباً بك في " + getBrandDisplay() + ".",
          "كيف أساعدك اليوم؟ يمكنك سؤالي عن أي خدمة، الوثائق المطلوبة، الآجال، العنوان، أو أوقات العمل."
        ]
      };
    }

    // أمان وكلمات السر
    if (hasAnyKeyword(norm, ["كلمه السر", "باسورد", "رمز", "كود", "otp", "password", "mot de passe", "secret"])) {
      return {
        lines: [
          "تنبيه أمان مهم: لا ترسل أبداً كلمات السر أو رموز التأكيد (OTP) عبر الرسائل أو لأي شخص.",
          "احتفظ بها لنفسك دائماً ولا تستعملها إلا مباشرة عند حضورك أو في المنصة الرسمية."
        ]
      };
    }

    // أوقات العمل وحالة مفتوح/مغلق
    if (hasAnyKeyword(norm, ["مفتوح", "مغلق", "محلول", "مبلع", "وقتاش", "اوقات", "ساعات", "دوام", "الجمعه", "الساعه", "horaire", "ouvert", "ferme", "heures"])) {
      var st = computeOfficeStatus();
      var summary = summarizeHours();
      var replyLines = [
        "الحالة الآن (بتوقيت الجزائر): " + st.label + " — " + st.detail + "."
      ];
      if (summary) replyLines.push(summary);
      var actions = [];
      if (mapsUrl && isSafeUrl(mapsUrl)) actions.push({ label: "الاتجاهات", href: mapsUrl });
      if (waDefault) actions.push({ label: "راسلنا في واتساب", href: waDefault, wa: true });
      return { lines: replyLines, actions: actions };
    }

    // العنوان والموقع
    if (hasAnyKeyword(norm, ["وين", "عنوان", "موقع", "بلاصه", "مكان", "خريطه", "طريق", "معلم", "adresse", "localisation", "maps", "position"])) {
      var locLines = [
        locationText ? "العنوان: " + locationText : "يمكنك مراجعة قسم التواصل للموقع."
      ];
      if (cleanStr(loc.landmarks)) locLines.push("معلم قريب: " + cleanStr(loc.landmarks));
      var locActs = [];
      if (mapsUrl && isSafeUrl(mapsUrl)) locActs.push({ label: "فتح الخريطة", href: mapsUrl });
      if (phoneUrl) locActs.push({ label: "اتصل بنا", href: phoneUrl });
      return { lines: locLines, actions: locActs };
    }

    // وسائل التواصل
    if (hasAnyKeyword(norm, ["رقم", "هاتف", "تليفون", "واتساب", "تليغرام", "تواصل", "نعيط", "whatsapp", "telegram", "tel", "numero", "contact"])) {
      var cLines = ["يمكنك التواصل معنا مباشرة عبر:"];
      var cBullets = [];
      if (cleanStr(c.phone)) cBullets.push("الهاتف: " + cleanStr(c.phone));
      if (cleanStr(c.whatsappDisplay) || getWhatsappDigits()) cBullets.push("واتساب: " + (cleanStr(c.whatsappDisplay) || getWhatsappDigits()));
      if (cleanStr(c.telegramDisplay) || cleanStr(c.telegram)) cBullets.push("تليغرام: " + (cleanStr(c.telegramDisplay) || cleanStr(c.telegram)));
      var cActs = [];
      if (waDefault) cActs.push({ label: "فتح واتساب", href: waDefault, wa: true });
      if (phoneUrl) cActs.push({ label: "اتصال مباشر", href: phoneUrl });
      var tgUrl = buildTelegramUrl();
      if (tgUrl) cActs.push({ label: "تليغرام", href: tgUrl });
      return { lines: cLines, bullets: cBullets, actions: cActs };
    }

    // سؤال عام عن الخدمة عن بُعد
    if (hasAnyKeyword(norm, ["عن بعد", "اونلاين", "بلا ما نجي", "لازم نجي", "حضوري", "distance", "online"])) {
      return {
        lines: [
          "الخدمات المصنّفة «عن بُعد» يمكن متابعتها دون تنقل، والخدمات «المختلطة» يُنجز جزء منها عن بُعد، بينما «الحضورية» مثل الطباعة والتصوير تتم في المكتب.",
          "يمكنك تصفية الخدمات حسب النمط من أزرار الفلترة في أعلى دليل الخدمات."
        ],
        actions: waDefault ? [{ label: "استفسر عن حالتك", href: waDefault, wa: true }] : []
      };
    }

    // البحث أولاً عن أجل مطابق مباشرة
    var nowMs = Date.now();
    var deadlines = state.catalog.deadlines || [];
    for (var di = 0; di < deadlines.length; di++) {
      var dl = deadlines[di];
      var dlNorm = normalizeText(dl.title + " " + (dl.source || ""));
      if (norm.length >= 3 && (dlNorm.indexOf(norm) !== -1 || (hasAnyKeyword(norm, ["فرض", "مراقبه", "cc1"]) && dl.id === "onefd-cc1") || (hasAnyKeyword(norm, ["مراسله", "onefd", "اونافد"]) && dl.id === "onefd-reg") || (hasAnyKeyword(norm, ["باك", "بيام", "احرار", "بكالوريا"]) && dl.id === "bac-bem-libre"))) {
        var meta = evaluateDeadline(dl, nowMs);
        var dLines = [
          dl.title + " (" + meta.label + ")."
        ];
        if (dl.from && dl.to) dLines.push("الفترة: من " + formatDateAr(dl.from) + " إلى " + formatDateAr(dl.to) + " (23:59).");
        else if (dl.to) dLines.push("آخر أجل: " + formatDateAr(dl.to) + " (23:59 بتوقيت الجزائر).");
        if (meta.countdown) dLines.push(meta.countdown + ".");
        if (dl.source) dLines.push("المصدر: " + dl.source + ".");
        var dActs = [];
        if (dl.serviceId) {
          dActs.push({ label: "عرض الخدمة", onClick: (function (sid) { return function () { openServiceFromChat(sid); }; })(dl.serviceId) });
        }
        var dlWa = buildWhatsappUrl("السلام عليكم، أريد الاستفسار عن: " + dl.title + (dl.to ? " (آخر أجل: " + formatDateAr(dl.to) + ")" : "") + ".");
        if (dlWa) dActs.push({ label: "راسلنا في واتساب", href: dlWa, wa: true });
        return {
          lines: dLines,
          bullets: Array.isArray(dl.docs) && dl.docs.length > 0 ? dl.docs : [],
          actions: dActs
        };
      }
    }

    // سؤال عام عن كل الآجال
    if (hasAnyKeyword(norm, ["اجل", "اجال", "اخر اجل", "تسجيلات", "وقتاش تبدا", "وقتاش تكمل", "delai", "date"])) {
      var activeList = deadlines
        .map(function (item) { return { item: item, meta: evaluateDeadline(item, nowMs) }; })
        .filter(function (x) { return x.meta.status !== "expired"; });
      if (activeList.length === 0) {
        return { lines: ["لا توجد آجال نشطة مضافة حالياً."], actions: waDefault ? [{ label: "اسألنا في واتساب", href: waDefault, wa: true }] : [] };
      }
      return {
        lines: ["الآجال النشطة والقادمة حالياً (بتوقيت الجزائر):"],
        bullets: activeList.map(function (x) {
          return x.item.title + " — " + x.meta.label + (x.item.to ? " (إلى " + formatDateAr(x.item.to) + ")" : "");
        }),
        actions: waDefault ? [{ label: "استفسر عبر واتساب", href: waDefault, wa: true }] : []
      };
    }

    // البحث عن خدمة مطابقة (بالعربية أو الدارجة أو الفرنسية)
    var qTokens = norm.split(" ").filter(function (w) { return w.length >= 2; });
    var services = state.catalog.services || [];
    var matchedService = null;
    var bestMatchScore = 0;

    for (var si = 0; si < services.length; si++) {
      var svc = services[si];
      var hay = serviceSearchHaystack(svc);
      var nameNorm = normalizeText(svc.name);
      var score = 0;
      if (nameNorm.indexOf(norm) !== -1 || (norm.length >= 4 && hay.indexOf(norm) !== -1)) {
        score += 10;
      }
      for (var tk = 0; tk < qTokens.length; tk++) {
        if (hay.indexOf(qTokens[tk]) !== -1) score += 2;
      }
      if (Array.isArray(svc.aliases)) {
        for (var ai = 0; ai < svc.aliases.length; ai++) {
          var al = normalizeText(svc.aliases[ai]);
          if (al && norm.indexOf(al) !== -1 && al.length >= 3) score += 6;
        }
      }
      if (score > bestMatchScore) {
        bestMatchScore = score;
        matchedService = svc;
      }
    }

    if (matchedService && bestMatchScore >= 2) {
      var sLines = [
        matchedService.name + " (" + (matchedService.mode || "") + ").",
        matchedService.shortDesc || ""
      ].filter(Boolean);
      var sDocs = Array.isArray(matchedService.docs) ? matchedService.docs : [];
      var sLinked = findDeadlineById(matchedService.deadlineId);
      if (sLinked) {
        var sMeta = evaluateDeadline(sLinked, nowMs);
        sLines.push("الأجل المرتبط: " + sLinked.title + " — " + sMeta.label + (sLinked.to ? " (إلى " + formatDateAr(sLinked.to) + ")" : "") + ".");
      }
      if (!matchedService.verified || sDocs.length === 0) {
        sLines.push("تأكد معنا قبل التنقل — لم تُضف قائمة وثائق نهائية مؤكدة لهذه الخدمة بعد.");
      } else {
        sLines.push("الوثائق المطلوبة:");
      }
      var sWaMsg = cleanStr(matchedService.whatsappMessage) || "السلام عليكم، أريد الاستفسار عن خدمة: " + matchedService.name + ".";
      var sWa = buildWhatsappUrl(sWaMsg);
      var sActs = [
        { label: "فتح بطاقة الخدمة", onClick: (function (id) { return function () { openServiceFromChat(id); }; })(matchedService.id) }
      ];
      if (sWa) sActs.push({ label: "راسلنا في واتساب", href: sWa, wa: true });
      return { lines: sLines, bullets: sDocs, actions: sActs };
    }

    // البحث في الموارد والروابط المفيدة
    var resources = Array.isArray(state.catalog.resources) ? state.catalog.resources : [];
    for (var ri = 0; ri < resources.length; ri++) {
      var res = resources[ri];
      var resHay = normalizeText([res.title, res.type, res.description, res.category].join(" "));
      if (norm.length >= 3 && (resHay.indexOf(norm) !== -1 || qTokens.some(function (t) { return t.length >= 3 && resHay.indexOf(t) !== -1; }))) {
        var rLines = [res.title + (res.type ? " (" + res.type + ")" : "") + "."];
        if (res.description) rLines.push(res.description);
        var rActs = [];
        if (res.url && isSafeUrl(res.url)) rActs.push({ label: "فتح المورد", href: res.url });
        if (waDefault) rActs.push({ label: "اسألنا في واتساب", href: waDefault, wa: true });
        return { lines: rLines, actions: rActs };
      }
    }

    // رد افتراضي ذكي مع اقتراح أقرب الخدمات
    var near = getClosestSuggestions(question, 2);
    var fallbackActs = near.map(function (s) {
      return { label: s.name, onClick: (function (id) { return function () { openServiceFromChat(id); }; })(s.id) };
    });
    if (waDefault) fallbackActs.push({ label: "اسألنا في واتساب", href: waDefault, wa: true });
    return {
      lines: [
        "لم أجد إجابة مؤكدة لهذا السؤال في القائمة الحالية.",
        "يمكنك اختيار خدمة قريبة أو مراسلتنا مباشرة على واتساب لنساعدك بدقة."
      ],
      actions: fallbackActs
    };
  }

  function renderChatChips() {
    var wrap = document.getElementById("chat-quick-chips");
    if (!wrap) return;
    var chips = [
      "هل أنتم مفتوحون الآن؟",
      "ما هي الآجال القادمة؟",
      "أين يقع المكتب؟",
      "تسجيلات المراسلة"
    ];
    wrap.innerHTML = chips
      .map(function (label) {
        return '<button type="button" class="chat-chip" data-chip="' + escapeHtml(label) + '">' + escapeHtml(label) + "</button>";
      })
      .join("");
    wrap.querySelectorAll("[data-chip]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        sendChatQuestion(btn.getAttribute("data-chip") || "");
      });
    });
  }

  var chatHistory = [];
  var chatSending = false;

  function setChatBusy(busy) {
    chatSending = busy;
    var input = document.getElementById("chat-input");
    var sendBtn = document.querySelector(".chat-send");
    if (input) input.disabled = busy;
    if (sendBtn) sendBtn.disabled = busy;
  }

  function appendLoadingBubble() {
    var list = document.getElementById("chat-messages");
    if (!list) return null;
    var bubble = document.createElement("div");
    bubble.className = "chat-bubble is-bot is-loading";
    bubble.textContent = "جارٍ الإجابة...";
    list.appendChild(bubble);
    list.scrollTop = list.scrollHeight;
    return bubble;
  }

  function appendErrorBubble(message, originalQuestion) {
    var list = document.getElementById("chat-messages");
    if (!list) return;
    var bubble = document.createElement("div");
    bubble.className = "chat-bubble is-bot is-error";
    var p = document.createElement("p");
    p.textContent = message;
    bubble.appendChild(p);

    var waUrl = buildWhatsappUrl("السلام عليكم، لدي سؤال: " + originalQuestion);
    if (waUrl) {
      var actWrap = document.createElement("div");
      actWrap.className = "chat-bubble-actions";
      var a = document.createElement("a");
      a.className = "chat-action-btn is-wa";
      a.href = waUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "راسلنا في واتساب";
      actWrap.appendChild(a);
      bubble.appendChild(actWrap);
    }
    list.appendChild(bubble);
    list.scrollTop = list.scrollHeight;
  }

  function recordChatTurn(role, text) {
    chatHistory.push({ role: role, text: text });
    if (chatHistory.length > 6) chatHistory = chatHistory.slice(-6);
  }

  function sendChatQuestion(text) {
    var clean = String(text || "").trim();
    if (!clean || chatSending) return;
    appendChatBubble("user", [clean]);

    // عند فتح index.html مباشرة من الجهاز (file://) دون خادم، يعمل المساعد المحلي تلقائياً
    if (window.location.protocol === "file:") {
      var localReply = buildBotReply(clean);
      appendChatBubble("bot", localReply.lines, { bullets: localReply.bullets, actions: localReply.actions });
      return;
    }

    var loadingEl = appendLoadingBubble();
    setChatBusy(true);

    var payload = {
      message: clean,
      history: chatHistory.slice(-6)
    };
    recordChatTurn("user", clean);

    fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { ok: res.ok, status: res.status, data: data || {} };
        });
      })
      .then(function (result) {
        if (loadingEl && loadingEl.parentNode) loadingEl.parentNode.removeChild(loadingEl);
        setChatBusy(false);

        if (!result.ok) {
          appendErrorBubble(
            result.data.message || "تعذّر الحصول على رد الآن. يرجى المحاولة مجدداً.",
            clean
          );
          return;
        }

        var replyText = String(result.data.reply || "").trim();
        if (!replyText) {
          appendErrorBubble("لم يصل رد نصي الآن. يرجى إعادة المحاولة.", clean);
          return;
        }

        recordChatTurn("bot", replyText);
        var lines = replyText.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
        var waUrl = buildWhatsappUrl("السلام عليكم، أريد التأكد بخصوص: " + clean);
        var actions = waUrl ? [{ label: "متابعة عبر واتساب", href: waUrl, wa: true }] : [];
        appendChatBubble("bot", lines, { actions: actions });
      })
      .catch(function () {
        if (loadingEl && loadingEl.parentNode) loadingEl.parentNode.removeChild(loadingEl);
        setChatBusy(false);
        appendErrorBubble(
          "تعذّر الاتصال بخادم المساعد الآن. تحقق من الاتصال أو تواصل معنا عبر واتساب.",
          clean
        );
      });
  }

  function resetChatMessages() {
    var list = document.getElementById("chat-messages");
    if (list) list.innerHTML = "";
    chatHistory = [];
    appendChatBubble("bot", [
      "أهلاً! اسألني عن أي خدمة أو أجل أو أوقات العمل."
    ]);
  }

  function toggleChat(forceOpen) {
    var widget = document.getElementById("chat-widget");
    var fab = document.getElementById("chat-toggle-btn");
    var input = document.getElementById("chat-input");
    if (!widget || !fab) return;
    var isOpen = typeof forceOpen === "boolean" ? forceOpen : widget.hidden;
    widget.hidden = !isOpen;
    fab.setAttribute("aria-expanded", isOpen ? "true" : "false");

    if (isOpen && !chatInitialized) {
      chatInitialized = true;
      var titleEl = document.getElementById("chat-title");
      if (titleEl) titleEl.textContent = "مساعد " + getBrandDisplay();
      resetChatMessages();
      renderChatChips();
    }
    if (isOpen && input) {
      setTimeout(function () { input.focus(); }, 60);
    }
  }

  function bindChatEvents() {
    var fab = document.getElementById("chat-toggle-btn");
    var closeBtn = document.getElementById("chat-close-btn");
    var clearBtn = document.getElementById("chat-clear-btn");
    var form = document.getElementById("chat-form");
    var input = document.getElementById("chat-input");
    var widget = document.getElementById("chat-widget");

    if (fab) {
      fab.addEventListener("click", function () { toggleChat(); });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        toggleChat(false);
        if (fab) fab.focus();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        resetChatMessages();
        if (input) input.focus();
      });
    }
    if (form && input) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = input.value;
        input.value = "";
        sendChatQuestion(q);
      });
    }
    if (widget && fab) {
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !widget.hidden) {
          toggleChat(false);
          fab.focus();
        }
      });
      // إغلاق تلقائي عند الضغط خارج نافذة الشات
      document.addEventListener("click", function (e) {
        if (widget.hidden) return;
        var target = e.target;
        if (!widget.contains(target) && !fab.contains(target)) {
          toggleChat(false);
        }
      });
    }
  }

  function init() {
    loadPreviewFromStorage();
    bindEvents();
    bindChatEvents();
    renderAll();
    setInterval(function () {
      renderLiveStatus();
      renderDeadlines();
    }, 30000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
