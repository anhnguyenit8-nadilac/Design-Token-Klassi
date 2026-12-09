/* SINH TỰ ĐỘNG bởi build.js từ figma-plugin/src/*.js + src/engine.js — đừng sửa trực tiếp */
const KlassiTokens = (function () { const module = { exports: {} };
/**
 * Klassi Design Tokens — engine dùng chung (Node build + Figma plugin UI + trình duyệt)
 *
 * Đặt tên theo shadcn/ui theming: background / foreground, card, popover, primary, secondary,
 * muted, accent, destructive, border, input, ring, chart-1..5, sidebar-*  + --radius.
 * https://ui.shadcn.com/docs/theming
 *
 * Preset = tổ hợp lựa chọn (base color, theme, chart, heading font, font, radius)
 * được nén thành mã ngắn base62, ví dụ "a1b2C3" — giống ui.shadcn.com/create?preset=...
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KlassiTokens = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 1. PALETTES (hex sRGB, thang 50..950 kiểu Tailwind)                 */
  /* ------------------------------------------------------------------ */
  const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
  const P = (s) => s.split(' ').reduce((o, hex, i) => ((o[STEPS[i]] = '#' + hex), o), {});

  const PALETTES = {
    // brand Klassi — lấy từ staging-klassi.sargonlab.space (globals Tailwind của app)
    // klassi/600 = #2A7959 primary · 700 = primary-hover · 50 = primary-soft · 100 = surface-hover · 200/300 = accent dark
    klassi:  P('EDF8F3 D4EDE3 B2DCCB 86C6AC 5AAE8C 38946F 2A7959 1F5C43 184A36 143E2D 0B2419'),
    // market (tutor directory) — 500 = #1CB0F6, 600 = hover, 100 = soft, 800 = ink
    market:  P('F0F9FF E0F4FE C2E7FE 9ED8FE 62C4FE 1CB0F6 0B9EE0 0773A4 0369A1 013E5B 00263A'),
    // ai — 500 = #7C64C4, 800 = hover/text, 100 = soft, 300 = text dark, 950 = badge
    ai:      P('F7F6FF EFEBF9 D5CEFC C6BAE8 9A86DF 7C64C4 6B52B0 5A4498 4D388A 3C2D67 2D224F'),
    // trạng thái Klassi
    danger:  P('FEF5F3 FCEBE9 FEC8BD E8998C EB735F D04D39 B63D2B 933325 821F12 68180D 430C05'),
    warning: P('FDF3E3 FFEED8 FEDCAF FDC473 EEA62B CB8903 A77005 A56F12 674401 4F3300 311E01'),
    // theme trung tâm (center-theme-*) — primary của từng theme đặt ở step 700 (atelier: 600)
    foundation: P('F1FAF5 E6F3EC C2E4D1 9DD3B5 71B894 4D9E77 32845E 1F6B4A 17553B 0C412B 143E2D'),
    heritage:   P('FEF5F5 F6E8EB FBCDD1 F4AFB6 DA8690 BD636F 9C4653 7A2E3B 5E232D 501B24 3A1C22'),
    sunrise:    P('FFF8F0 FDECDC FFCFBA FEAE8B F88B5B E77038 D15C21 B84F18 933E13 6F2902 5C3218'),
    spectrum:   P('F4F8FE E6EBF8 C9DBFF A6C4FF 7CA1EC 5A81D2 3F64B2 2A4A8F 1F3870 182E5D 1A2D55'),
    horizon:    P('F2F8FF E5EEF6 C4DEFA A1C8F3 74A6DC 4F86C0 3168A0 1B4D7E 143C63 0E3152 12243C'),
    atelier:    P('FAF7F2 F3EBE3 E6D8C8 D5C0A8 BCA283 A38765 8A6F4E 6F583C 5B472E 463621 2C2113'),
    // base colors — warm = neutral ấm của Klassi (50 canvas · 200 border · 600 muted text · 900 foreground · 950 nền dark)
    warm:    P('FAF7F2 F1EEE9 E3E0D9 C4BFB6 A39E94 787368 57544C 3F3E3A 2E2D2A 22201C 161514'),
    neutral: P('FAFAFA F5F5F5 E5E5E5 D4D4D4 A3A3A3 737373 525252 404040 262626 171717 0A0A0A'),
    zinc:    P('FAFAFA F4F4F5 E4E4E7 D4D4D8 A1A1AA 71717A 52525B 3F3F46 27272A 18181B 09090B'),
    slate:   P('F8FAFC F1F5F9 E2E8F0 CBD5E1 94A3B8 64748B 475569 334155 1E293B 0F172A 020617'),
    gray:    P('F9FAFB F3F4F6 E5E7EB D1D5DB 9CA3AF 6B7280 4B5563 374151 1F2937 111827 030712'),
    stone:   P('FAFAF9 F5F5F4 E7E5E4 D6D3D1 A8A29E 78716C 57534E 44403C 292524 1C1917 0C0A09'),
    // accent colors
    red:     P('FEF2F2 FEE2E2 FECACA FCA5A5 F87171 EF4444 DC2626 B91C1C 991B1B 7F1D1D 450A0A'),
    orange:  P('FFF7ED FFEDD5 FED7AA FDBA74 FB923C F97316 EA580C C2410C 9A3412 7C2D12 431407'),
    amber:   P('FFFBEB FEF3C7 FDE68A FCD34D FBBF24 F59E0B D97706 B45309 92400E 78350F 451A03'),
    yellow:  P('FEFCE8 FEF9C3 FEF08A FDE047 FACC15 EAB308 CA8A04 A16207 854D0E 713F12 422006'),
    lime:    P('F7FEE7 ECFCCB D9F99D BEF264 A3E635 84CC16 65A30D 4D7C0F 3F6212 365314 1A2E05'),
    green:   P('F0FDF4 DCFCE7 BBF7D0 86EFAC 4ADE80 22C55E 16A34A 15803D 166534 14532D 052E16'),
    emerald: P('ECFDF5 D1FAE5 A7F3D0 6EE7B7 34D399 10B981 059669 047857 065F46 064E3B 022C22'),
    teal:    P('F0FDFA CCFBF1 99F6E4 5EEAD4 2DD4BF 14B8A6 0D9488 0F766E 115E59 134E4A 042F2E'),
    cyan:    P('ECFEFF CFFAFE A5F3FC 67E8F9 22D3EE 06B6D4 0891B2 0E7490 155E75 164E63 083344'),
    sky:     P('F0F9FF E0F2FE BAE6FD 7DD3FC 38BDF8 0EA5E9 0284C7 0369A1 075985 0C4A6E 082F49'),
    blue:    P('EFF6FF DBEAFE BFDBFE 93C5FD 60A5FA 3B82F6 2563EB 1D4ED8 1E40AF 1E3A8A 172554'),
    indigo:  P('EEF2FF E0E7FF C7D2FE A5B4FC 818CF8 6366F1 4F46E5 4338CA 3730A3 312E81 1E1B4B'),
    violet:  P('F5F3FF EDE9FE DDD6FE C4B5FD A78BFA 8B5CF6 7C3AED 6D28D9 5B21B6 4C1D95 2E1065'),
    purple:  P('FAF5FF F3E8FF E9D5FF D8B4FE C084FC A855F7 9333EA 7E22CE 6B21A8 581C87 3B0764'),
    fuchsia: P('FDF4FF FAE8FF F5D0FE F0ABFC E879F9 D946EF C026D3 A21CAF 86198F 701A75 4A044E'),
    pink:    P('FDF2F8 FCE7F3 FBCFE8 F9A8D4 F472B6 EC4899 DB2777 BE185D 9D174D 831843 500724'),
    rose:    P('FFF1F2 FFE4E6 FECDD3 FDA4AF FB7185 F43F5E E11D48 BE123C 9F1239 881337 4C0519'),
  };

  /* ------------------------------------------------------------------ */
  /* 2. OPTIONS — thứ tự KHÔNG được đổi (mã preset dựa vào index)        */
  /*    Thêm lựa chọn mới -> chỉ append vào cuối mảng.                   */
  /* ------------------------------------------------------------------ */
  const BASE_COLORS = ['warm', 'neutral', 'zinc', 'slate', 'gray', 'stone'];

  // light/dark: step dùng cho primary ở từng mode. 'base' = primary lấy chính base color (shadcn mặc định)
  const THEMES = [
    { id: 'klassi',     label: 'Klassi',     light: '600', dark: '600' },
    { id: 'base',       label: 'Base',       light: '900', dark: '200' },
    { id: 'market',     label: 'Market',     light: '600', dark: '500' },
    { id: 'ai',         label: 'AI',         light: '500', dark: '400' },
    { id: 'foundation', label: 'Foundation', light: '700', dark: '500' },
    { id: 'heritage',   label: 'Heritage',   light: '700', dark: '400' },
    { id: 'sunrise',    label: 'Sunrise',    light: '700', dark: '500' },
    { id: 'spectrum',   label: 'Spectrum',   light: '700', dark: '400' },
    { id: 'horizon',    label: 'Horizon',    light: '700', dark: '400' },
    { id: 'atelier',    label: 'Atelier',    light: '600', dark: '400' },
    { id: 'blue',    label: 'Blue',     light: '600', dark: '500' },
    { id: 'sky',     label: 'Sky',      light: '600', dark: '400' },
    { id: 'cyan',    label: 'Cyan',     light: '700', dark: '500' },
    { id: 'teal',    label: 'Teal',     light: '600', dark: '500' },
    { id: 'emerald', label: 'Emerald',  light: '600', dark: '500' },
    { id: 'green',   label: 'Green',    light: '600', dark: '500' },
    { id: 'lime',    label: 'Lime',     light: '500', dark: '400' },
    { id: 'amber',   label: 'Amber',    light: '500', dark: '400' },
    { id: 'orange',  label: 'Orange',   light: '600', dark: '500' },
    { id: 'red',     label: 'Red',      light: '600', dark: '500' },
    { id: 'rose',    label: 'Rose',     light: '600', dark: '500' },
    { id: 'pink',    label: 'Pink',     light: '600', dark: '500' },
    { id: 'fuchsia', label: 'Fuchsia',  light: '600', dark: '500' },
    { id: 'purple',  label: 'Purple',   light: '600', dark: '500' },
    { id: 'violet',  label: 'Violet',   light: '600', dark: '500' },
    { id: 'indigo',  label: 'Indigo',   light: '600', dark: '500' },
  ];

  // 'brand' = 5 màu thương hiệu Klassi; 'multi' = bảng màu chart mặc định của shadcn; còn lại: 1 hue, 5 sắc độ
  const CHART_COLORS = ['brand', 'multi', 'klassi', 'market', 'ai', 'blue', 'sky', 'cyan', 'teal', 'emerald', 'green', 'lime',
    'amber', 'orange', 'red', 'rose', 'pink', 'purple', 'violet', 'indigo', 'base'];

  const FONTS = [
    { id: 'bt-beau-sans',   label: 'BT Beau Sans',   stack: '"BT Beau Sans", ui-sans-serif, system-ui, sans-serif', google: null },
    { id: 'inter',          label: 'Inter',          stack: '"Inter", ui-sans-serif, system-ui, sans-serif', google: 'Inter:wght@400;500;600;700' },
    { id: 'be-vietnam-pro', label: 'Be Vietnam Pro', stack: '"Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif', google: 'Be+Vietnam+Pro:wght@400;500;600;700' },
    { id: 'noto-sans',      label: 'Noto Sans',      stack: '"Noto Sans", ui-sans-serif, system-ui, sans-serif', google: 'Noto+Sans:wght@400;500;600;700' },
    { id: 'geist',          label: 'Geist',          stack: '"Geist", ui-sans-serif, system-ui, sans-serif', google: 'Geist:wght@400;500;600;700' },
    { id: 'roboto',         label: 'Roboto',         stack: '"Roboto", ui-sans-serif, system-ui, sans-serif', google: 'Roboto:wght@400;500;700' },
    { id: 'manrope',        label: 'Manrope',        stack: '"Manrope", ui-sans-serif, system-ui, sans-serif', google: 'Manrope:wght@400;500;600;700' },
    { id: 'plus-jakarta',   label: 'Plus Jakarta Sans', stack: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif', google: 'Plus+Jakarta+Sans:wght@400;500;600;700' },
    { id: 'eb-garamond',    label: 'EB Garamond',    stack: '"EB Garamond", ui-serif, Georgia, serif', google: 'EB+Garamond:wght@400;500;600;700' },
    { id: 'lora',           label: 'Lora',           stack: '"Lora", ui-serif, Georgia, serif', google: 'Lora:wght@400;500;600;700' },
    { id: 'jetbrains-mono', label: 'JetBrains Mono', stack: '"JetBrains Mono", ui-monospace, monospace', google: 'JetBrains+Mono:wght@400;500;700' },
  ];
  // heading: index 0 = "inherit" (dùng chung font body), sau đó là FONTS
  const HEADING_FONTS = [{ id: 'inherit', label: 'Inherit' }].concat(FONTS);

  // --radius gốc (rem). Scale sm..4xl tính theo hệ số giống shadcn
  const RADII = [
    { id: 'none',    label: 'None',    rem: 0 },
    { id: 'small',   label: 'Small',   rem: 0.375 },
    { id: 'default', label: 'Default', rem: 0.625 },
    { id: 'medium',  label: 'Medium',  rem: 0.875 },
    { id: 'large',   label: 'Large',   rem: 1.25 },
  ];
  // control / button / card / panel = tên bo góc riêng của Klassi (10 / 18 / 18 / 28px ở Default)
  const RADIUS_SCALE = { sm: 0.6, md: 0.8, lg: 1, xl: 1.4, '2xl': 1.8, '3xl': 2.2, '4xl': 2.6,
    control: 1, button: 1.8, card: 1.8, panel: 2.8 };

  const CHART_LABEL = { brand: 'Klassi Brand', multi: 'Multi', klassi: 'Klassi', ai: 'AI' };

  // Thứ tự field trong mã preset (mixed radix). Append-only.
  const FIELDS = [
    { key: 'baseColor',   label: 'Base Color',  options: BASE_COLORS.map((id) => ({ id, label: cap(id) })) },
    { key: 'theme',       label: 'Theme',       options: THEMES },
    { key: 'chartColor',  label: 'Chart Color', options: CHART_COLORS.map((id) => ({ id, label: CHART_LABEL[id] || cap(id) })) },
    { key: 'headingFont', label: 'Heading',     options: HEADING_FONTS },
    { key: 'font',        label: 'Font',        options: FONTS },
    { key: 'radius',      label: 'Radius',      options: RADII },
  ];

  const DEFAULT_PRESET = { baseColor: 'warm', theme: 'klassi', chartColor: 'brand', headingFont: 'inherit', font: 'be-vietnam-pro', radius: 'default' };

  /* ------------------------------------------------------------------ */
  /* 3. PRESET CODE  —  index các field -> số nguyên -> base62           */
  /* ------------------------------------------------------------------ */
  const VERSION = 'a';
  const B62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function normalize(preset) {
    const out = {};
    for (const f of FIELDS) {
      const want = preset && preset[f.key];
      out[f.key] = f.options.some((o) => o.id === want) ? want : DEFAULT_PRESET[f.key];
    }
    return out;
  }

  function encodePreset(preset) {
    const p = normalize(preset);
    let n = 0;
    for (let i = FIELDS.length - 1; i >= 0; i--) {
      const f = FIELDS[i];
      n = n * f.options.length + f.options.findIndex((o) => o.id === p[f.key]);
    }
    let s = '';
    do { s = B62[n % 62] + s; n = Math.floor(n / 62); } while (n > 0);
    return VERSION + s;
  }

  // trả về preset hoặc null nếu mã không hợp lệ. Chấp nhận "--preset xxx", URL "?preset=xxx"
  function decodePreset(input) {
    let code = String(input || '').trim();
    const m = code.match(/preset[=\s]+([0-9A-Za-z]+)/);
    if (m) code = m[1];
    if (!/^[0-9A-Za-z]+$/.test(code) || code[0] !== VERSION || code.length < 2) return null;
    let n = 0;
    for (const ch of code.slice(1)) n = n * 62 + B62.indexOf(ch);
    const out = {};
    for (const f of FIELDS) {
      out[f.key] = f.options[n % f.options.length].id;
      n = Math.floor(n / f.options.length);
    }
    return n === 0 ? out : null;
  }

  function shufflePreset(rand) {
    const r = rand || Math.random;
    const out = {};
    for (const f of FIELDS) out[f.key] = f.options[Math.floor(r() * f.options.length)].id;
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* 4. COLOR MATH  (hex <-> sRGB <-> OKLCH, contrast)                   */
  /* ------------------------------------------------------------------ */
  function hexToRgb(hex) {
    const h = String(hex).replace('#', '');
    return {
      r: parseInt(h.slice(0, 2), 16) / 255,
      g: parseInt(h.slice(2, 4), 16) / 255,
      b: parseInt(h.slice(4, 6), 16) / 255,
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

  function hexToOklch(hex) {
    const { r, g, b, a } = hexToRgb(hex);
    const R = lin(r), G = lin(g), B = lin(b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    const C = Math.sqrt(A * A + Bb * Bb);
    let H = (Math.atan2(Bb, A) * 180) / Math.PI;
    if (H < 0) H += 360;
    return { l: L, c: C, h: C < 0.002 ? 0 : H, a };
  }

  function oklchCss(hex) {
    const { l, c, h, a } = hexToOklch(hex);
    const r = (x, d) => +x.toFixed(d);
    const body = c < 0.002 ? `${r(l, 3)} 0 0` : `${r(l, 3)} ${r(c, 3)} ${r(h, 3)}`;
    return a < 1 ? `oklch(${body} / ${Math.round(a * 100)}%)` : `oklch(${body})`;
  }

  function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }
  function contrast(a, b) {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  }

  /* ------------------------------------------------------------------ */
  /* 5. RESOLVE  —  preset -> token tree                                 */
  /*    ref "color.blue.500" | "color.white" | raw "#FFFFFF1A"           */
  /* ------------------------------------------------------------------ */
  const WHITE = '#FFFFFF', BLACK = '#000000';

  function resolve(input) {
    const p = normalize(input);
    const base = p.baseColor;
    const theme = THEMES.find((t) => t.id === p.theme);
    const themePal = theme.id === 'base' ? base : theme.id;

    const ref = (pal, step) => `color.${pal}.${step}`;
    const primaryL = ref(themePal, theme.light);
    const primaryD = ref(themePal, theme.dark);
    // foreground cho nền primary: chọn trắng hoặc base-950 tùy độ tương phản
    const onColor = (pal, step) => {
      const bg = PALETTES[pal][step];
      return contrast(bg, WHITE) >= 3 ? 'color.white' : ref(base, '950');
    };

    // chart-1..5
    let chartL, chartD;
    if (p.chartColor === 'brand') {
      chartL = [ref('klassi', '600'), ref('market', '500'), ref('ai', '500'), ref('warning', '400'), ref('danger', '500')];
      chartD = [ref('klassi', '400'), ref('market', '400'), ref('ai', '400'), ref('warning', '300'), ref('danger', '400')];
    } else if (p.chartColor === 'multi') {
      chartL = [ref('orange', '600'), ref('teal', '600'), ref('cyan', '900'), ref('amber', '400'), ref('amber', '500')];
      chartD = [ref('blue', '700'), ref('emerald', '500'), ref('amber', '500'), ref('purple', '500'), ref('rose', '500')];
    } else {
      const cp = p.chartColor === 'base' ? base : p.chartColor;
      chartL = ['300', '500', '600', '700', '800'].map((s) => ref(cp, s));
      chartD = chartL;
    }

    const isBase = theme.id === 'base';
    const onPrimaryL = isBase ? ref(base, '50') : onColor(themePal, theme.light);
    const onPrimaryD = isBase ? ref(base, '900') : onColor(themePal, theme.dark);

    // Klassi: nền canvas ấm (base-50), card / popover / sidebar trắng; accent (hover) ám màu theme
    const light = {
      'background': ref(base, '50'),
      'foreground': ref(base, '900'),
      'card': 'color.white',
      'card-foreground': ref(base, '900'),
      'popover': 'color.white',
      'popover-foreground': ref(base, '900'),
      'primary': primaryL,
      'primary-foreground': onPrimaryL,
      'secondary': ref(base, '100'),
      'secondary-foreground': ref(base, '900'),
      'muted': ref(base, '100'),
      'muted-foreground': ref(base, '600'),
      'accent': isBase ? ref(base, '100') : ref(themePal, '50'),
      'accent-foreground': isBase ? ref(base, '900') : ref(themePal, '700'),
      'destructive': ref('danger', '500'),
      'success': ref('klassi', '500'),
      'success-foreground': 'color.white',
      'warning': ref('warning', '400'),
      'warning-foreground': ref(base, '900'),
      'market': ref('market', '500'),
      'market-foreground': ref(base, '950'),
      'ai': ref('ai', '500'),
      'ai-foreground': 'color.white',
      'border': ref(base, '200'),
      'input': ref(base, '200'),
      'ring': isBase ? ref(base, '400') : ref(themePal, '400'),
      'chart-1': chartL[0], 'chart-2': chartL[1], 'chart-3': chartL[2], 'chart-4': chartL[3], 'chart-5': chartL[4],
      'sidebar': 'color.white',
      'sidebar-foreground': ref(base, '900'),
      'sidebar-primary': primaryL,
      'sidebar-primary-foreground': onPrimaryL,
      'sidebar-accent': isBase ? ref(base, '100') : ref(themePal, '50'),
      'sidebar-accent-foreground': isBase ? ref(base, '900') : ref(themePal, '700'),
      'sidebar-border': ref(base, '200'),
      'sidebar-ring': isBase ? ref(base, '400') : ref(themePal, '400'),
    };

    const dark = {
      'background': ref(base, '950'),
      'foreground': ref(base, '50'),
      'card': ref(base, '900'),
      'card-foreground': ref(base, '50'),
      'popover': ref(base, '900'),
      'popover-foreground': ref(base, '50'),
      'primary': primaryD,
      'primary-foreground': onPrimaryD,
      'secondary': ref(base, '800'),
      'secondary-foreground': ref(base, '50'),
      'muted': ref(base, '800'),
      'muted-foreground': ref(base, '300'),
      'accent': isBase ? ref(base, '800') : ref(themePal, '900'),
      'accent-foreground': isBase ? ref(base, '50') : ref(themePal, '200'),
      'destructive': ref('danger', '500'),
      'success': ref('klassi', '600'),
      'success-foreground': ref(base, '50'),
      'warning': ref('warning', '400'),
      'warning-foreground': ref(base, '950'),
      'market': ref('market', '400'),
      'market-foreground': ref(base, '950'),
      'ai': ref('ai', '500'),
      'ai-foreground': 'color.white',
      'border': ref(base, '700'),
      'input': ref(base, '700'),
      'ring': isBase ? ref(base, '500') : ref(themePal, '500'),
      'chart-1': chartD[0], 'chart-2': chartD[1], 'chart-3': chartD[2], 'chart-4': chartD[3], 'chart-5': chartD[4],
      'sidebar': ref(base, '900'),
      'sidebar-foreground': ref(base, '50'),
      'sidebar-primary': primaryD,
      'sidebar-primary-foreground': onPrimaryD,
      'sidebar-accent': isBase ? ref(base, '800') : ref(themePal, '900'),
      'sidebar-accent-foreground': isBase ? ref(base, '50') : ref(themePal, '200'),
      'sidebar-border': ref(base, '700'),
      'sidebar-ring': isBase ? ref(base, '500') : ref(themePal, '500'),
    };

    // primitives: chỉ giữ các palette thực sự được tham chiếu
    const used = new Set();
    for (const v of Object.values(light).concat(Object.values(dark))) {
      const mm = /^color\.([a-z]+)\.\d+$/.exec(v);
      if (mm) used.add(mm[1]);
    }
    const colors = { white: WHITE, black: BLACK };
    for (const pal of Object.keys(PALETTES)) if (used.has(pal)) colors[pal] = PALETTES[pal];

    const radiusDef = RADII.find((r) => r.id === p.radius);
    const radius = { base: radiusDef.rem };
    for (const k in RADIUS_SCALE) radius[k] = +(radiusDef.rem * RADIUS_SCALE[k]).toFixed(4);

    const font = FONTS.find((f) => f.id === p.font);
    const heading = p.headingFont === 'inherit' ? font : FONTS.find((f) => f.id === p.headingFont);

    return { preset: p, code: encodePreset(p), colors, light, dark, radius, fonts: { sans: font, heading } };
  }

  function lookup(tokens, value) {
    if (value.charAt(0) === '#') return value;
    const parts = value.split('.');            // color.blue.500 | color.white
    return parts.length === 2 ? tokens.colors[parts[1]] : tokens.colors[parts[1]][parts[2]];
  }

  /* ------------------------------------------------------------------ */
  /* 6. TYPOGRAPHY (thang chữ Klassi, đặt tên kiểu Tailwind)             */
  /* ------------------------------------------------------------------ */
  // [tailwind name, figma style name, weight, size px, line px, heading?]
  const TYPE_SCALE = [
    ['h1', 'Heading/H1', 700, 48, 56, true],
    ['h2', 'Heading/H2', 700, 40, 48, true],
    ['h3', 'Heading/H3', 700, 30, 36, true],
    ['h5', 'Heading/H5', 600, 24, 32, true],
    ['s1', 'Subtitle/S1', 600, 18, 28, false],
    ['s2', 'Subtitle/S2', 600, 16, 24, false],
    ['b1', 'Body/B1', 400, 16, 24, false],
    ['b2', 'Body/B2', 400, 14, 20, false],
    ['b3', 'Body/B3', 400, 12, 16, false],
    ['b4', 'Body/B4', 400, 10, 14, false],
    ['label-giant', 'Label/Giant', 600, 18, 24, false],
    ['label-large', 'Label/Large', 600, 16, 20, false],
    ['label-medium', 'Label/Medium', 600, 14, 16, false],
    ['label-small', 'Label/Small', 600, 12, 16, false],
    ['label-tiny', 'Label/Tiny', 600, 10, 12, false],
  ];
  const WEIGHT_NAME = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' };
  const rem = (px) => +(px / 16).toFixed(4) + 'rem';

  /* ------------------------------------------------------------------ */
  /* 7. OUTPUT — Tailwind v4 globals.css (shadcn layout)                 */
  /* ------------------------------------------------------------------ */
  const shadowInk = (t) => lookup(t, t.light.foreground).toLowerCase();

  function toCss(input) {
    const t = resolve(input);
    const css = (v) => oklchCss(lookup(t, v));
    const block = (obj) => Object.keys(obj).map((k) => `  --${k}: ${css(obj[k])};`).join('\n');
    const names = Object.keys(t.light);
    const fontImports = [t.fonts.sans, t.fonts.heading].filter((f, i, a) => f.google && a.indexOf(f) === i)
      .map((f) => `@import url("https://fonts.googleapis.com/css2?family=${f.google}&display=swap");`);

    return [
      `/* Klassi design tokens — preset ${t.code}`,
      ` * Tailwind CSS v4 + shadcn/ui theming. Sinh tự động bởi build.js — đừng sửa tay. */`,
      ...fontImports,
      `@import "tailwindcss";`,
      `@import "tw-animate-css";`,
      ``,
      `@custom-variant dark (&:is(.dark *));`,
      ``,
      `:root {`,
      `  --radius: ${t.radius.base}rem;`,
      `  --shadow-card-value: 0 1px 2px ${shadowInk(t)}0f;`,
      `  --shadow-elevated-value: 0 4px 12px ${shadowInk(t)}14;`,
      block(t.light),
      `}`,
      ``,
      `.dark {`,
      `  --shadow-card-value: none;`,
      `  --shadow-elevated-value: none;`,
      block(t.dark),
      `}`,
      ``,
      `@theme inline {`,
      ...names.map((k) => `  --color-${k}: var(--${k});`),
      ``,
      ...Object.keys(RADIUS_SCALE).map((k) => `  --radius-${k}: ${RADIUS_SCALE[k] === 1 ? 'var(--radius)' : `calc(var(--radius) * ${RADIUS_SCALE[k]})`};`),
      ``,
      `  /* shadow Klassi (dark mode: none) */`,
      `  --shadow-card: var(--shadow-card-value);`,
      `  --shadow-elevated: var(--shadow-elevated-value);`,
      `}`,
      ``,
      `@theme {`,
      `  /* palette (Global) — bg-klassi-600, text-warm-600, border-danger-200… Ưu tiên token semantic ở trên */`,
      ...Object.keys(t.colors).filter((pal) => typeof t.colors[pal] !== 'string')
        .map((pal) => Object.keys(t.colors[pal]).map((st) => `  --color-${pal}-${st}: ${oklchCss(t.colors[pal][st])};`).join('\n')),
      ``,
      `  --font-sans: ${t.fonts.sans.stack};`,
      `  --font-heading: ${t.fonts.heading.stack};`,
      ``,
      `  /* text-h1 … text-label-tiny  (size / line-height / weight) */`,
      ...TYPE_SCALE.map(([n, , w, s, l]) =>
        `  --text-${n}: ${rem(s)};\n  --text-${n}--line-height: ${rem(l)};\n  --text-${n}--font-weight: ${w};`),
      `}`,
      ``,
      `@layer base {`,
      `  * {`,
      `    @apply border-border outline-ring/50;`,
      `  }`,
      `  body {`,
      `    @apply bg-background font-sans text-foreground;`,
      `  }`,
      `  h1, h2, h3, h4, h5, h6 {`,
      `    @apply font-heading;`,
      `  }`,
      `}`,
      ``,
    ].join('\n');
  }

  /* ------------------------------------------------------------------ */
  /* 7b. OUTPUT — theme theo ngữ cảnh (class .theme-<id>)                */
  /*     Chỉ ghi các biến khác preset gốc -> bọc 1 vùng (trang trung tâm, */
  /*     tutor directory…) bằng class là đổi primary / ring / accent…     */
  /* ------------------------------------------------------------------ */
  const SCOPED_THEMES = ['klassi', 'market', 'ai', 'foundation', 'heritage', 'sunrise', 'spectrum', 'horizon', 'atelier'];

  function scopedThemes(input) {
    const p = normalize(input);
    const baseT = resolve(p);
    return SCOPED_THEMES.filter((id) => id !== p.theme).map((id) => {
      const t = resolve(Object.assign({}, p, { theme: id }));
      const diff = (m) => Object.keys(t[m]).filter((k) => lookup(t, t[m][k]) !== lookup(baseT, baseT[m][k]))
        .map((k) => [k, lookup(t, t[m][k])]);
      return { id, label: THEMES.find((x) => x.id === id).label, light: diff('light'), dark: diff('dark') };
    });
  }

  function toThemesCss(input) {
    const code = encodePreset(input);
    const decl = (rows) => rows.map(([k, hex]) => `  --${k}: ${oklchCss(hex)};`).join('\n');
    return [
      `/* Klassi — theme theo ngữ cảnh (preset ${code}). Import SAU globals.css.`,
      ` * <section class="theme-market"> … </section>  ·  dark: đặt trong .dark hoặc cùng phần tử với .dark */`,
      ...scopedThemes(input).map((th) => [
        ``,
        `/* ${th.label} */`,
        `.theme-${th.id} {`, decl(th.light), `}`,
        `:is(.dark .theme-${th.id}, .dark.theme-${th.id}) {`, decl(th.dark), `}`,
      ].join('\n')),
      ``,
    ].join('\n');
  }

  /* ------------------------------------------------------------------ */
  /* 8. OUTPUT — Figma payload (plugin code.js)                          */
  /* ------------------------------------------------------------------ */
  function toFigma(input) {
    const t = resolve(input);
    const primitives = {};
    for (const pal in t.colors) {
      if (typeof t.colors[pal] === 'string') primitives[`color/${pal}`] = { kind: 'COLOR', value: t.colors[pal], css: `--color-${pal}` };
      else for (const s in t.colors[pal]) primitives[`color/${pal}/${s}`] = { kind: 'COLOR', value: t.colors[pal][s], css: `--color-${pal}-${s}` };
    }
    primitives['radius/base'] = { kind: 'FLOAT', value: t.radius.base * 16, css: '--radius', scope: 'CORNER_RADIUS' };
    for (const k in RADIUS_SCALE) primitives[`radius/${k}`] = { kind: 'FLOAT', value: t.radius[k] * 16, css: `--radius-${k}`, scope: 'CORNER_RADIUS' };
    primitives['font/sans'] = { kind: 'STRING', value: t.fonts.sans.label, css: '--font-sans', scope: 'FONT_FAMILY' };
    primitives['font/heading'] = { kind: 'STRING', value: t.fonts.heading.label, css: '--font-heading', scope: 'FONT_FAMILY' };
    for (const [n, , , s, l] of TYPE_SCALE) {
      primitives[`text/${n}/size`] = { kind: 'FLOAT', value: s, css: `--text-${n}`, scope: 'FONT_SIZE' };
      primitives[`text/${n}/line-height`] = { kind: 'FLOAT', value: l, css: `--text-${n}--line-height`, scope: 'LINE_HEIGHT' };
    }

    const toFig = (v) => (v.charAt(0) === '#' ? v : v.replace(/\./g, '/'));
    const semantic = {};
    for (const k in t.light) semantic[k] = { kind: 'COLOR', light: toFig(t.light[k]), dark: toFig(t.dark[k]), css: `--${k}` };

    const textStyles = TYPE_SCALE.map(([n, name, w, s, l, isHeading]) => ({
      name,
      family: (isHeading ? t.fonts.heading : t.fonts.sans).label,
      style: WEIGHT_NAME[w],
      size: s, line: l,
      sizeVar: `text/${n}/size`, lineVar: `text/${n}/line-height`,
      familyVar: isHeading ? 'font/heading' : 'font/sans',
      tailwind: `text-${n}`,
    }));

    return { code: t.code, primitives, semantic, textStyles };
  }

  /* ------------------------------------------------------------------ */
  /* 9. OUTPUT — Tokens Studio + W3C DTCG                                */
  /* ------------------------------------------------------------------ */
  function toTokenSets(input, dtcg) {
    const t = resolve(input);
    const V = dtcg ? '$value' : 'value', T = dtcg ? '$type' : 'type';
    const tok = (type, value) => ({ [V]: value, [T]: type });
    const aliasRoot = dtcg ? 'Global.' : '';
    const val = (v) => (v.charAt(0) === '#' ? rgba(v) : `{${aliasRoot}${v}}`);
    const rgba = (hex) => {
      const c = hexToRgb(hex);
      return c.a < 1 ? `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${+c.a.toFixed(2)})` : hex;
    };

    const color = {};
    for (const pal in t.colors) {
      if (typeof t.colors[pal] === 'string') color[pal] = tok('color', t.colors[pal]);
      else { color[pal] = {}; for (const s in t.colors[pal]) color[pal][s] = tok('color', t.colors[pal][s]); }
    }
    const radius = { DEFAULT: tok(dtcg ? 'dimension' : 'borderRadius', `${t.radius.base * 16}px`) };
    for (const k in RADIUS_SCALE) radius[k] = tok(dtcg ? 'dimension' : 'borderRadius', `${+(t.radius[k] * 16).toFixed(2)}px`);
    const font = {
      sans: tok(dtcg ? 'fontFamily' : 'fontFamilies', t.fonts.sans.label),
      heading: tok(dtcg ? 'fontFamily' : 'fontFamilies', t.fonts.heading.label),
    };
    const text = {};
    for (const [n, , w, s, l, isHeading] of TYPE_SCALE) {
      text[n] = tok('typography', {
        fontFamily: `{${aliasRoot}font.${isHeading ? 'heading' : 'sans'}}`,
        fontWeight: dtcg ? w : WEIGHT_NAME[w],
        fontSize: `${s}px`,
        lineHeight: `${l}px`,
        letterSpacing: dtcg ? '0px' : '0',
      });
    }
    const mode = (m) => { const o = {}; for (const k in m) o[k] = tok('color', val(m[k])); return o; };

    return { code: t.code, Global: { color, radius, font, text }, Light: mode(t.light), Dark: mode(t.dark) };
  }

  function toTokensStudio(input) {
    const s = toTokenSets(input, false);
    const theme = (id, name, set) => ({
      id, name, group: 'Mode',
      selectedTokenSets: { Global: 'source', [set]: 'enabled' },
      $figmaCollectionId: null, $figmaModeId: null, $figmaVariableReferences: {}, $figmaStyleReferences: {},
    });
    return {
      Global: s.Global, Light: s.Light, Dark: s.Dark,
      $themes: [theme('light', 'Light', 'Light'), theme('dark', 'Dark', 'Dark')],
      $metadata: { tokenSetOrder: ['Global', 'Light', 'Dark'], preset: s.code },
    };
  }

  function toDtcg(input) {
    const s = toTokenSets(input, true);
    return { $description: `Klassi tokens — preset ${s.code}`, Global: s.Global, Light: s.Light, Dark: s.Dark };
  }

  /* ------------------------------------------------------------------ */
  /* 10. COMPONENT CATALOG — thứ tự = thứ tự dựng trong Figma             */
  /*     [nhóm, tên Figma, slug ui.shadcn.com/docs/components/<slug>, properties] */
  /* ------------------------------------------------------------------ */
  const COMPONENTS = [
    ['Building blocks', 'Icon', null, 'Name: 42 icon Lucide — dùng làm instance swap'],
    ['Building blocks', 'Kbd', 'kbd', 'Key (text)'],
    ['Building blocks', 'Menu Item', 'dropdown-menu', 'State: Default, Highlighted, Disabled · Label, Shortcut · Show icon, Show shortcut · Icon (swap)'],
    ['Building blocks', 'Select Item', 'select', 'Selected: false/true · Highlighted: false/true · Label'],
    ['Building blocks', 'Tabs Trigger', 'tabs', 'State: Active, Inactive · Label'],
    ['Building blocks', 'Pagination Link', 'pagination', 'State: Default, Active · Label'],
    ['Building blocks', 'Accordion Item', 'accordion', 'State: Closed, Open · Title, Content'],
    ['Building blocks', 'Sidebar Menu Button', 'sidebar', 'State: Default, Active · Label · Icon (swap)'],
    ['Building blocks', 'Radio Group Item', 'radio-group', 'Checked: false/true'],

    ['Form', 'Button', 'button', 'Variant: Default, Secondary, Outline, Ghost, Destructive, Link · Size: default, sm, lg, icon · Label · Show icon · Icon (swap)'],
    ['Form', 'Button Group', 'button-group', 'Nhóm Outline button liền khối'],
    ['Form', 'Input', 'input', 'State: Default, Focus, Invalid, Disabled · Content: Placeholder, Value · Value'],
    ['Form', 'Input Group', 'input-group', 'Icon + input + addon (Kbd)'],
    ['Form', 'Input OTP', 'input-otp', '6 ô, 2 nhóm, ô đang nhập dùng --ring'],
    ['Form', 'Textarea', 'textarea', 'State: Default, Focus, Disabled · Value'],
    ['Form', 'Label', 'label', 'Text'],
    ['Form', 'Checkbox', 'checkbox', 'Checked: false/true'],
    ['Form', 'Radio Group', 'radio-group', '3 lựa chọn'],
    ['Form', 'Switch', 'switch', 'Checked: false/true'],
    ['Form', 'Slider', 'slider', 'Track muted, range primary'],
    ['Form', 'Select Trigger', 'select', 'State: Default, Focus, Disabled · Value'],
    ['Form', 'Select', 'select', 'Trigger (State, Value) + Content'],
    ['Form', 'Native Select', 'native-select', 'Value'],
    ['Form', 'Combobox', 'combobox', 'Trigger + danh sách có tìm kiếm'],
    ['Form', 'Calendar', 'calendar', 'Tháng, ngày chọn = primary, hôm nay = accent'],
    ['Form', 'Date Picker', 'date-picker', 'Trigger + Calendar'],
    ['Form', 'Toggle', 'toggle', 'Variant: Default, Outline · Pressed: false/true'],
    ['Form', 'Toggle Group', 'toggle-group', 'Bold / Italic / Underline'],
    ['Form', 'Field', 'field', 'Orientation: Vertical, Horizontal · State: Default, Invalid · Label, Description'],
    ['Form', 'Form', 'form', 'Field + Submit'],

    ['Data display', 'Avatar', 'avatar', 'Size: default, sm, lg · Initials'],
    ['Data display', 'Avatar Group', 'avatar', 'Avatar chồng nhau'],
    ['Data display', 'Badge', 'badge', 'Variant: Default, Secondary, Outline, Destructive, Success, Warning · Label'],
    ['Data display', 'Card', 'card', 'Title, Description · Show footer'],
    ['Data display', 'Item', 'item', 'Variant: Default, Outline, Muted · Title, Description'],
    ['Data display', 'Empty', 'empty', 'Title, Description'],
    ['Data display', 'Table', 'table', 'Header / rows / footer / caption'],
    ['Data display', 'Data Table', 'data-table', 'Filter, chọn dòng, sort, phân trang'],
    ['Data display', 'Chart', 'chart', 'Bar chart dùng --chart-1, --chart-2'],
    ['Data display', 'Carousel', 'carousel', 'Item + nút Previous / Next'],
    ['Data display', 'Aspect Ratio', 'aspect-ratio', '16:9'],
    ['Data display', 'Typography', 'typography', 'h1, h2, p, blockquote, list, inline code'],

    ['Feedback', 'Alert', 'alert', 'Variant: Default, Destructive · Title, Description'],
    ['Feedback', 'Toast', 'sonner', 'Variant: Default, Success, Error, Info · Title, Description'],
    ['Feedback', 'Progress', 'progress', 'Value: 25, 50, 75, 100'],
    ['Feedback', 'Skeleton', 'skeleton', 'Shape: Line, Circle, Card'],
    ['Feedback', 'Spinner', 'spinner', 'Loader'],
    ['Feedback', 'Tooltip', 'tooltip', 'Content'],

    ['Overlay', 'Dialog', 'dialog', 'Title, Description'],
    ['Overlay', 'Alert Dialog', 'alert-dialog', 'Title, Description'],
    ['Overlay', 'Sheet', 'sheet', 'Side: Right'],
    ['Overlay', 'Drawer', 'drawer', 'Bottom, có handle'],
    ['Overlay', 'Popover', 'popover', 'Form nhỏ trong popover'],
    ['Overlay', 'Hover Card', 'hover-card', 'Avatar + mô tả'],
    ['Overlay', 'Dropdown Menu', 'dropdown-menu', 'Label, item, shortcut, separator'],
    ['Overlay', 'Context Menu', 'context-menu', 'Vùng chuột phải + menu'],
    ['Overlay', 'Menubar', 'menubar', 'File / Edit / View / Profiles'],
    ['Overlay', 'Command', 'command', 'Tìm kiếm + nhóm lệnh'],

    ['Navigation & layout', 'Tabs', 'tabs', 'Tabs list + Card'],
    ['Navigation & layout', 'Accordion', 'accordion', '3 Accordion Item'],
    ['Navigation & layout', 'Collapsible', 'collapsible', 'Header + danh sách'],
    ['Navigation & layout', 'Breadcrumb', 'breadcrumb', 'Home / … / trang hiện tại'],
    ['Navigation & layout', 'Pagination', 'pagination', 'Previous, số trang, Next'],
    ['Navigation & layout', 'Navigation Menu', 'navigation-menu', 'Trigger + panel nội dung'],
    ['Navigation & layout', 'Sidebar', 'sidebar', 'Header, nhóm menu, footer user — dùng --sidebar-*'],
    ['Navigation & layout', 'Separator', 'separator', 'Orientation: Horizontal, Vertical'],
    ['Navigation & layout', 'Scroll Area', 'scroll-area', 'Danh sách có thanh cuộn'],
    ['Navigation & layout', 'Resizable', 'resizable', '3 panel + handle'],
  ].map(([group, name, slug, props]) => ({ group, name, slug, props,
    url: slug ? 'https://ui.shadcn.com/docs/components/' + slug : 'https://lucide.dev/icons' }));

  /* ------------------------------------------------------------------ */
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  return {
    PALETTES, FIELDS, FONTS, RADII, THEMES, TYPE_SCALE, DEFAULT_PRESET, COMPONENTS,
    normalize, encodePreset, decodePreset, shufflePreset,
    resolve, lookup, hexToOklch, oklchCss, contrast,
    toCss, toFigma, toTokensStudio, toDtcg, toThemesCss, scopedThemes, RADIUS_SCALE,
  };
});

return module.exports; })();
/* ---------------- icons (Lucide, viewBox 24, stroke 2) ----------------
 * Dùng làm component set "Icon" (Name=<tên>) -> instance swap trong Button, Menu Item, Sidebar…
 */
const ICONS = {
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'minus': '<path d="M5 12h14"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-up': '<path d="m18 15-6-6-6 6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'chevrons-up-down': '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
  'arrow-up-down': '<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>',
  'arrow-up-right': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'calendar': '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  'circle-alert': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'ellipsis': '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  'loader-circle': '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  'bold': '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/>',
  'italic': '<path d="M19 4h-9"/><path d="M14 20H5"/><path d="M15 4 9 20"/>',
  'underline': '<path d="M6 4v6a6 6 0 0 0 12 0V4"/><path d="M4 20h16"/>',
  'house': '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  'inbox': '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  'package': '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>',
  'truck': '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  'chart-bar': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16h8"/><path d="M7 11h12"/><path d="M7 6h3"/>',
  'settings': '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  'credit-card': '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  'smile': '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>',
  'terminal': '<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',
  'bell': '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  'folder': '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  'image': '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  'grip-vertical': '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
  'panel-left': '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
  'trending-up': '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  'circle': '<circle cx="12" cy="12" r="10"/>',
};

/* ---------------- components (shadcn/ui) ----------------
 * Dựng toàn bộ component theo https://ui.shadcn.com/docs/components trên trang "Components".
 * Mọi màu / bo góc bind vào variable -> đổi preset hoặc mode Light/Dark là component đổi theo.
 * Component đã có được giữ nguyên (không làm hỏng instance), trừ khi bật rebuild.
 * Danh mục + thứ tự dựng: KlassiTokens.COMPONENTS (src/engine.js).
 */
async function buildComponents(ctx) {
  const { sColl, modes, sVars, gVars, styleMap, rebuild, warnings } = ctx;
  const CATALOG = KlassiTokens.COMPONENTS;
  let created = 0, skipped = 0;

  await figma.loadAllPagesAsync();
  let page = figma.root.children.find((p) => p.name === 'Components');
  if (!page) { page = figma.createPage(); page.name = 'Components'; }
  await page.loadAsync();

  await figma.loadFontAsync({ family: FALLBACK_FAMILY, style: 'Regular' });
  for (const name in styleMap) {
    try { await figma.loadFontAsync(styleMap[name].fontName); } catch (e) { /* đã cảnh báo ở bước text style */ }
  }

  /* ================= kit ================= */
  const REG = {};                      // tên component -> ComponentNode | ComponentSetNode
  const pend = new Map();              // node.id -> { w, h, abs, x, y } áp dụng khi gắn vào cha

  // token màu: 'primary', 'color/white', 'muted@50' (= 50% opacity)
  function paint(token) {
    const [name, op] = String(token).split('@');
    const p = { type: 'SOLID', color: { r: 0, g: 0, b: 0 } };
    if (op) p.opacity = Number(op) / 100;
    const v = sVars[name] || gVars[name];
    if (!v) { warnings.push('Component: thiếu variable ' + name); return p; }
    return figma.variables.setBoundVariableForPaint(p, 'color', v);
  }
  const CORNERS = { tl: 'topLeftRadius', tr: 'topRightRadius', bl: 'bottomLeftRadius', br: 'bottomRightRadius' };
  function radius(node, r) {
    if (r == null) return;
    const map = typeof r === 'object' ? r : { tl: r, tr: r, bl: r, br: r };
    for (const k in CORNERS) {
      const val = map[k] == null ? 0 : map[k];
      if (typeof val === 'number') node[CORNERS[k]] = val;
      else if (val === 'full') node[CORNERS[k]] = 9999;
      else {
        const v = gVars['radius/' + val];
        if (v) node.setBoundVariable(CORNERS[k], v); else node[CORNERS[k]] = 8;
      }
    }
  }
  const sh = (y, blur, spread, a) => ({ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a }, offset: { x: 0, y },
    radius: blur, spread, visible: true, blendMode: 'NORMAL' });
  const SHADOW = {
    xs: [sh(1, 2, 0, 0.05)],
    sm: [sh(1, 3, 0, 0.1), sh(1, 2, -1, 0.1)],
    md: [sh(4, 6, -1, 0.1), sh(2, 4, -2, 0.1)],
    lg: [sh(10, 15, -3, 0.1), sh(4, 6, -4, 0.1)],
  };
  const MAIN = { start: 'MIN', center: 'CENTER', end: 'MAX', between: 'SPACE_BETWEEN' };
  const CROSS = { start: 'MIN', center: 'CENTER', end: 'MAX', baseline: 'BASELINE' };

  // p: name, dir 'H'|'V', gap, p (n | [y,x] | [t,r,b,l]), main, cross, wrap, minH, minW, fill, stroke, sw, sides {t,r,b,l},
  //    dash, radius, shadow, opacity, clip, w/h (số | 'fill'), abs, x, y
  function box(n, p) {
    if (p.name) n.name = p.name;
    if (p.dir) {
      n.layoutMode = p.dir === 'H' ? 'HORIZONTAL' : 'VERTICAL';
      n.itemSpacing = p.gap || 0;
      const pad = p.p == null ? [0, 0, 0, 0] : typeof p.p === 'number' ? [p.p, p.p, p.p, p.p]
        : p.p.length === 2 ? [p.p[0], p.p[1], p.p[0], p.p[1]] : p.p;
      [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft] = pad;
      n.primaryAxisAlignItems = MAIN[p.main || 'start'];
      n.counterAxisAlignItems = CROSS[p.cross || 'start'];
      if (p.wrap) { n.layoutWrap = 'WRAP'; n.counterAxisSpacing = p.gap || 0; }
      if (p.minH) n.minHeight = p.minH;
      if (p.minW) n.minWidth = p.minW;
    }
    n.fills = p.fill ? [paint(p.fill)] : [];
    if (p.stroke) {
      n.strokes = [paint(p.stroke)];
      n.strokeAlign = 'INSIDE';
      if (p.sides) {
        n.strokeTopWeight = p.sides.t || 0; n.strokeRightWeight = p.sides.r || 0;
        n.strokeBottomWeight = p.sides.b || 0; n.strokeLeftWeight = p.sides.l || 0;
      } else n.strokeWeight = p.sw || 1;
      if (p.dash) n.dashPattern = p.dash;
    }
    radius(n, p.radius);
    if (p.shadow) n.effects = SHADOW[p.shadow];
    if (p.opacity != null) n.opacity = p.opacity;
    n.clipsContent = !!p.clip;
    pend.set(n.id, { w: p.w, h: p.h, abs: p.abs, x: p.x, y: p.y });
    return n;
  }
  function size(n, inAL) {
    const s = pend.get(n.id) || {};
    const isAL = 'layoutMode' in n && n.layoutMode !== 'NONE';
    const num = (v) => typeof v === 'number';
    if (num(s.w) || num(s.h)) n.resize(num(s.w) ? s.w : n.width, num(s.h) ? s.h : n.height);
    if (inAL && s.abs) n.layoutPositioning = 'ABSOLUTE';
    if (inAL && !s.abs) {
      // instance không khai báo kích thước: giữ nguyên sizing của component gốc
      const keep = n.type === 'INSTANCE';
      if (s.w != null || !keep) n.layoutSizingHorizontal = s.w === 'fill' ? 'FILL' : num(s.w) ? 'FIXED' : (isAL || n.type === 'TEXT') ? 'HUG' : 'FIXED';
      if (s.h != null || !keep) n.layoutSizingVertical = s.h === 'fill' ? 'FILL' : num(s.h) ? 'FIXED' : (isAL || n.type === 'TEXT') ? 'HUG' : 'FIXED';
    } else if (isAL) {
      n.layoutSizingHorizontal = num(s.w) ? 'FIXED' : 'HUG';
      n.layoutSizingVertical = num(s.h) ? 'FIXED' : 'HUG';
    }
    if (s.x != null) n.x = s.x;
    if (s.y != null) n.y = s.y;
  }
  function add(parent, kids) {
    const inAL = parent.layoutMode && parent.layoutMode !== 'NONE';
    for (const k of kids) { if (!k) continue; parent.appendChild(k); size(k, inAL); }
    return parent;
  }
  const F = (p, kids) => add(box(figma.createFrame(), p || {}), kids || []);

  // text: style = tên text style Klassi; o: name, w, align, underline, truncate
  async function T(chars, style, color, o) {
    o = o || {};
    const t = figma.createText();
    const st = styleMap[style];
    if (st) await t.setTextStyleIdAsync(st.id);
    t.characters = String(chars);
    t.fills = [paint(color || 'foreground')];
    t.name = o.name || 'Text';
    if (o.align) t.textAlignHorizontal = o.align === 'center' ? 'CENTER' : o.align === 'right' ? 'RIGHT' : 'LEFT';
    if (o.underline) t.textDecoration = 'UNDERLINE';
    if (o.truncate) t.textTruncation = 'ENDING';
    pend.set(t.id, { w: o.w, h: o.h, abs: o.abs, x: o.x, y: o.y });
    return t;
  }
  // text style alias (thang chữ Klassi)
  const S = { xs: 'Body/B3', sm: 'Body/B2', base: 'Body/B1', smB: 'Label/Medium', xsB: 'Label/Small',
    md: 'Subtitle/S2', lg: 'Subtitle/S1', h5: 'Heading/H5', h3: 'Heading/H3', h2: 'Heading/H2', h1: 'Heading/H1' };

  // component đơn
  function C(name, p, kids) {
    const c = figma.createComponent();
    page.appendChild(c);
    box(c, Object.assign({}, p, { name }));
    add(c, kids || []);
    size(c, false);
    return c;
  }
  // component set: axes {Prop: [values]}; fn(values) -> [boxProps, kids]. Giá trị đầu của mỗi axis = default
  async function V(name, axes, fn, o) {
    o = o || {};
    const keys = Object.keys(axes);
    let combos = [{}];
    for (const k of keys) combos = [].concat.apply([], combos.map((c) => axes[k].map((v) => Object.assign({}, c, { [k]: v }))));
    const comps = [];
    for (const combo of combos) {
      const [p, kids] = await fn(combo);
      comps.push(C(keys.map((k) => k + '=' + combo[k]).join(', '), p, kids));
    }
    const set = makeSet(name, comps, o.cols || axes[keys[keys.length - 1]].length);
    props(set, o);
    return set;
  }
  // gắn property TEXT / BOOLEAN / INSTANCE_SWAP vào layer theo tên
  function props(node, o) {
    const targets = node.type === 'COMPONENT_SET' ? node.children : [node];
    // bỏ qua layer nằm trong instance lồng nhau (không gắn property được)
    const own = (n, root) => { for (let p = n.parent; p && p !== root; p = p.parent) if (p.type === 'INSTANCE') return false; return true; };
    const each = (layer, type, fn) => {
      for (const t of targets) for (const n of t.findAll((x) => x.name === layer && (!type || x.type === type))) if (own(n, t)) fn(n);
    };
    for (const [prop, def, layer] of o.text || []) {
      const key = node.addComponentProperty(prop, 'TEXT', def);
      each(layer, 'TEXT', (n) => { n.componentPropertyReferences = Object.assign({}, n.componentPropertyReferences, { characters: key }); });
    }
    for (const [prop, def, layer] of o.bool || []) {
      const key = node.addComponentProperty(prop, 'BOOLEAN', def);
      each(layer, null, (n) => { n.visible = def; n.componentPropertyReferences = Object.assign({}, n.componentPropertyReferences, { visible: key }); });
    }
    for (const [prop, def, layer] of o.swap || []) {
      try {
        const key = node.addComponentProperty(prop, 'INSTANCE_SWAP', icon(def).id);
        each(layer, 'INSTANCE', (n) => { n.componentPropertyReferences = Object.assign({}, n.componentPropertyReferences, { mainComponent: key }); });
      } catch (e) { warnings.push(node.name + ': không tạo được Icon swap (' + e.message + ')'); }
    }
  }

  function makeSet(name, comps, cols) {
    const gap = 24, pad = 32, colW = [], rowH = [];
    comps.forEach((c, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      colW[col] = Math.max(colW[col] || 0, c.width);
      rowH[row] = Math.max(rowH[row] || 0, c.height);
    });
    const pos = (c, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      c.x = pad + colW.slice(0, col).reduce((a, b) => a + b + gap, 0);
      c.y = pad + rowH.slice(0, row).reduce((a, b) => a + b + gap, 0);
    };
    comps.forEach(pos);
    for (const c of comps) if (c.parent !== page) page.appendChild(c);   // combineAsVariants đòi cùng trang
    const set = figma.combineAsVariants(comps, page);
    set.name = name;
    comps.forEach(pos);   // combineAsVariants có thể dời toạ độ
    set.resizeWithoutConstraints(
      pad * 2 + colW.reduce((a, b) => a + b, 0) + gap * (colW.length - 1),
      pad * 2 + rowH.reduce((a, b) => a + b, 0) + gap * (rowH.length - 1));
    set.strokes = [{ type: 'SOLID', color: { r: 0.592, g: 0.278, b: 1 } }];
    set.dashPattern = [10, 5];
    set.cornerRadius = 5;
    return set;
  }

  // instance: I('Button', { Variant: 'Outline', Label: 'Huỷ', Icon: { icon: 'plus' } }, { w: 'fill' })
  function I(name, values, o) {
    o = o || {};
    const src = REG[name];
    if (!src) { warnings.push('Component: chưa có ' + name); return F({ name: name + ' (thiếu)', w: 40, h: 20 }); }
    const inst = (src.type === 'COMPONENT_SET' ? src.defaultVariant : src).createInstance();
    const cp = inst.componentProperties, set = {};
    for (const k in values || {}) {
      const key = Object.keys(cp).find((x) => x === k || x.split('#')[0] === k);
      if (!key) { warnings.push(name + ': không có property ' + k); continue; }
      const v = values[k];
      set[key] = v && v.icon ? icon(v.icon).id : v;
    }
    if (Object.keys(set).length) inst.setProperties(set);
    if (o.name) inst.name = o.name;
    pend.set(inst.id, { w: o.w, h: o.h, abs: o.abs, x: o.x, y: o.y });
    return inst;
  }
  // đổi chữ layer không có property
  function setText(inst, layer, chars) {
    const t = inst.findOne((n) => n.type === 'TEXT' && n.name === layer);
    if (t) t.characters = chars;
  }
  function icon(name) {
    const set = REG.Icon;
    const c = set && set.children.find((n) => n.name === 'Name=' + name);
    if (!c) throw new Error('thiếu icon ' + name);
    return c;
  }
  // instance icon, đổi màu nét theo token
  function ic(name, color, sz, o) {
    o = o || {};
    let inst;
    try { inst = icon(name).createInstance(); }
    catch (e) { warnings.push(e.message); return F({ name: 'Icon', w: sz || 16, h: sz || 16 }); }
    inst.name = o.name || 'Icon';
    if (sz && sz !== 16) inst.rescale(sz / 16);
    if (color && color !== 'foreground') {
      for (const n of inst.findAll((x) => 'strokes' in x && x.strokes.length)) n.strokes = [paint(color)];
    }
    pend.set(inst.id, { abs: o.abs, x: o.x, y: o.y });
    return inst;
  }
  const sep = (dir, o) => F(Object.assign({ name: 'Separator', fill: 'border' },
    dir === 'V' ? { w: 1, h: 'fill' } : { w: 'fill', h: 1 }, o || {}));

  // Chiều cao control: hug theo nội dung + minHeight, để text style Klassi (line-height cao hơn shadcn) không bị ép.
  const CTRL = { sm: 36, md: 40, lg: 48, item: 36 };
  const FIELD_PAD = [10, 12];

  /* ================= components ================= */
  const B = {};

  B['Icon'] = async () => {
    const comps = [];
    for (const name in ICONS) {
      const svg = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>');
      // createNodeFromSvg tạo node ở figma.currentPage — chuyển sang trang Components trước khi combineAsVariants
      page.appendChild(svg);
      svg.rescale(16 / 24);
      const c = figma.createComponentFromNode(svg);
      c.name = 'Name=' + name;
      c.fills = [];
      for (const n of c.findAll((x) => 'strokes' in x && x.strokes.length)) {
        n.strokes = [paint('foreground')];
        n.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
      }
      comps.push(c);
    }
    return makeSet('Icon', comps, 11);
  };

  B['Kbd'] = async () => {
    const c = C('Kbd', { dir: 'H', p: [2, 6], minH: 22, minW: 22, main: 'center', cross: 'center', fill: 'muted', radius: 'sm' },
      [await T('⌘K', S.xsB, 'muted-foreground', { name: 'Key' })]);
    props(c, { text: [['Key', '⌘K', 'Key']] });
    return c;
  };

  B['Menu Item'] = () => V('Menu Item', { State: ['Default', 'Highlighted', 'Disabled'] }, async ({ State }) => {
    const fg = State === 'Highlighted' ? 'accent-foreground' : 'popover-foreground';
    return [{ dir: 'H', gap: 8, p: [8, 8], minH: CTRL.item, w: 208, cross: 'center', radius: 'sm',
      fill: State === 'Highlighted' ? 'accent' : null, opacity: State === 'Disabled' ? 0.5 : null }, [
      ic('user', 'muted-foreground'),
      await T('Profile', S.sm, fg, { name: 'Label', w: 'fill' }),
      await T('⇧⌘P', S.xs, 'muted-foreground', { name: 'Shortcut' }),
    ]];
  }, { cols: 1, text: [['Label', 'Profile', 'Label'], ['Shortcut', '⇧⌘P', 'Shortcut']],
    bool: [['Show icon', false, 'Icon'], ['Show shortcut', true, 'Shortcut']], swap: [['Icon', 'user', 'Icon']] });

  B['Select Item'] = () => V('Select Item', { Selected: ['false', 'true'], Highlighted: ['false', 'true'] }, async (v) => {
    const hi = v.Highlighted === 'true';
    const check = ic('check', hi ? 'accent-foreground' : 'popover-foreground', 16, { name: 'Check' });
    if (v.Selected !== 'true') check.visible = false;
    return [{ dir: 'H', gap: 8, p: [8, 8], minH: CTRL.item, w: 180, cross: 'center', main: 'between', radius: 'sm', fill: hi ? 'accent' : null }, [
      await T('Apple', S.sm, hi ? 'accent-foreground' : 'popover-foreground', { name: 'Label' }), check,
    ]];
  }, { text: [['Label', 'Apple', 'Label']] });

  B['Tabs Trigger'] = () => V('Tabs Trigger', { State: ['Active', 'Inactive'] }, async ({ State }) => {
    const on = State === 'Active';
    return [{ dir: 'H', p: [6, 12], minH: 32, main: 'center', cross: 'center', radius: 'md',
      fill: on ? 'background' : null, shadow: on ? 'sm' : null }, [
      await T('Account', S.smB, on ? 'foreground' : 'muted-foreground', { name: 'Label' }),
    ]];
  }, { text: [['Label', 'Account', 'Label']] });

  B['Pagination Link'] = () => V('Pagination Link', { State: ['Default', 'Active'] }, async ({ State }) => {
    const on = State === 'Active';
    return [{ dir: 'H', w: CTRL.md, h: CTRL.md, main: 'center', cross: 'center', radius: 'md',
      fill: on ? 'background' : null, stroke: on ? 'border' : null, shadow: on ? 'xs' : null }, [
      await T('1', S.smB, 'foreground', { name: 'Label' }),
    ]];
  }, { text: [['Label', '1', 'Label']] });

  B['Accordion Item'] = () => V('Accordion Item', { State: ['Closed', 'Open'] }, async ({ State }) => {
    const open = State === 'Open';
    return [{ dir: 'V', w: 400, stroke: 'border', sides: { b: 1 } }, [
      F({ name: 'Trigger', dir: 'H', p: [16, 0], gap: 16, w: 'fill', main: 'between', cross: 'center' }, [
        await T('Is it accessible?', S.smB, 'foreground', { name: 'Title', w: 'fill' }),
        ic(open ? 'chevron-up' : 'chevron-down', 'muted-foreground'),
      ]),
      open ? F({ name: 'Content', dir: 'V', p: [0, 0, 16, 0], w: 'fill' }, [
        await T('Yes. It adheres to the WAI-ARIA design pattern.', S.sm, 'foreground', { name: 'Content', w: 'fill' }),
      ]) : null,
    ]];
  }, { cols: 1, text: [['Title', 'Is it accessible?', 'Title'], ['Content', 'Yes. It adheres to the WAI-ARIA design pattern.', 'Content']] });

  B['Sidebar Menu Button'] = () => V('Sidebar Menu Button', { State: ['Default', 'Active'] }, async ({ State }) => {
    const on = State === 'Active';
    const fg = on ? 'sidebar-accent-foreground' : 'sidebar-foreground';
    return [{ dir: 'H', gap: 8, p: [8, 10], minH: CTRL.item, w: 239, cross: 'center', radius: 'md', fill: on ? 'sidebar-accent' : null }, [
      ic('house', fg), await T('Dashboard', on ? S.smB : S.sm, fg, { name: 'Label', w: 'fill', truncate: true }),
    ]];
  }, { cols: 1, text: [['Label', 'Dashboard', 'Label']], swap: [['Icon', 'house', 'Icon']] });

  B['Radio Group Item'] = () => V('Radio Group Item', { Checked: ['false', 'true'] }, async ({ Checked }) => {
    const on = Checked === 'true';
    return [{ dir: 'H', w: 16, h: 16, main: 'center', cross: 'center', radius: 'full', stroke: on ? 'primary' : 'input', shadow: 'xs' }, [
      on ? F({ name: 'Dot', w: 8, h: 8, radius: 'full', fill: 'primary' }) : null,
    ]];
  });

  /* ---------- Form ---------- */
  const BTN = {
    Default: ['primary', 'primary-foreground'], Secondary: ['secondary', 'secondary-foreground'],
    Outline: ['background', 'foreground', 'border'], Ghost: [null, 'foreground'],
    Destructive: ['destructive', 'color/white'], Link: [null, 'primary'],
  };
  // [minHeight, padding ngang, gap]
  const BTN_SIZE = { default: [CTRL.md, 16, 8], sm: [CTRL.sm, 12, 6], lg: [CTRL.lg, 24, 8], icon: [CTRL.md, 0, 0] };
  B['Button'] = () => V('Button', { Variant: Object.keys(BTN), Size: Object.keys(BTN_SIZE) }, async ({ Variant, Size }) => {
    const [bg, fg, border] = BTN[Variant], [h, px, gap] = BTN_SIZE[Size];
    const isIcon = Size === 'icon';
    return [{ dir: 'H', gap, p: [isIcon ? 0 : 8, px], minH: h, w: isIcon ? h : undefined, h: isIcon ? h : undefined, main: 'center', cross: 'center', radius: isIcon ? 'control' : 'button',
      fill: bg, stroke: border, shadow: border || Variant === 'Default' ? 'xs' : null }, [
      ic('plus', fg),
      isIcon ? null : await T('Button', S.smB, fg, { name: 'Label', underline: Variant === 'Link' }),
    ]];
  }, { cols: 4, text: [['Label', 'Button', 'Label']], bool: [['Show icon', false, 'Icon']], swap: [['Icon', 'plus', 'Icon']] })
    .then((set) => {
      // size icon: icon luôn hiện
      for (const v of set.children) if (v.name.indexOf('Size=icon') > -1) {
        const n = v.findOne((x) => x.name === 'Icon');
        const refs = Object.assign({}, n.componentPropertyReferences); delete refs.visible;
        n.componentPropertyReferences = refs; n.visible = true;
      }
      return set;
    });

  B['Button Group'] = async () => {
    const btns = ['Archive', 'Report', 'Snooze'].map((l) => I('Button', { Variant: 'Outline', Label: l }));
    btns.push(I('Button', { Variant: 'Outline', Size: 'icon', Icon: { icon: 'ellipsis' } }));
    const c = C('Button Group', { dir: 'H', gap: -1 }, btns);
    btns.forEach((b, i) => {
      if (i > 0) { b.topLeftRadius = 0; b.bottomLeftRadius = 0; }
      if (i < btns.length - 1) { b.topRightRadius = 0; b.bottomRightRadius = 0; }
    });
    return c;
  };

  const INPUT_STROKE = { Default: ['input', 1], Focus: ['ring', 2], Invalid: ['destructive', 2], Disabled: ['input', 1] };
  B['Input'] = () => V('Input', { State: Object.keys(INPUT_STROKE), Content: ['Placeholder', 'Value'] }, async ({ State, Content }) => [
    { dir: 'H', p: FIELD_PAD, w: 240, minH: CTRL.md, cross: 'center', radius: 'control', stroke: INPUT_STROKE[State][0], sw: INPUT_STROKE[State][1],
      shadow: 'xs', opacity: State === 'Disabled' ? 0.5 : null }, [
      await T(Content === 'Value' ? 'co.lan@klassi.vn' : 'Email', S.sm, Content === 'Value' ? 'foreground' : 'muted-foreground',
        { name: 'Value', w: 'fill', truncate: true }),
    ]], { cols: 2, text: [['Value', 'Email', 'Value']] });

  B['Input Group'] = async () => C('Input Group', { dir: 'H', gap: 8, p: FIELD_PAD, w: 300, minH: CTRL.md, cross: 'center', radius: 'control', stroke: 'input', shadow: 'xs' }, [
    ic('search', 'muted-foreground'),
    await T('Search...', S.sm, 'muted-foreground', { name: 'Value', w: 'fill' }),
    I('Kbd', { Key: '⌘K' }),
  ]);

  B['Input OTP'] = async () => {
    const slot = async (ch, i, n, active) => F({ name: 'Slot', dir: 'H', w: CTRL.md, h: CTRL.md, main: 'center', cross: 'center',
      stroke: active ? 'ring' : 'input', sw: active ? 2 : 1, fill: 'background',
      radius: { tl: i === 0 ? 'md' : 0, bl: i === 0 ? 'md' : 0, tr: i === n - 1 ? 'md' : 0, br: i === n - 1 ? 'md' : 0 } },
      [await T(ch, S.sm, 'foreground', { name: 'Char' })]);
    const group = async (chars, activeIdx) => {
      const kids = [];
      for (let i = 0; i < chars.length; i++) kids.push(await slot(chars[i], i, chars.length, i === activeIdx));
      return F({ name: 'Group', dir: 'H', gap: -1, shadow: 'xs' }, kids);
    };
    return C('Input OTP', { dir: 'H', gap: 8, cross: 'center' }, [
      await group(['1', '2', ' '], 2), ic('minus', 'muted-foreground'), await group([' ', ' ', ' '], -1),
    ]);
  };

  B['Textarea'] = () => V('Textarea', { State: ['Default', 'Focus', 'Disabled'] }, async ({ State }) => [
    { dir: 'V', p: FIELD_PAD, w: 320, h: 96, radius: 'control', stroke: INPUT_STROKE[State][0], sw: INPUT_STROKE[State][1],
      shadow: 'xs', opacity: State === 'Disabled' ? 0.5 : null }, [
      await T('Type your message here.', S.sm, 'muted-foreground', { name: 'Value', w: 'fill' }),
    ]], { text: [['Value', 'Type your message here.', 'Value']] });

  B['Label'] = async () => {
    const c = C('Label', { dir: 'H' }, [await T('Label', S.smB, 'foreground', { name: 'Text' })]);
    props(c, { text: [['Text', 'Label', 'Text']] });
    return c;
  };

  B['Checkbox'] = () => V('Checkbox', { Checked: ['false', 'true'] }, async ({ Checked }) => {
    const on = Checked === 'true';
    return [{ dir: 'H', w: 16, h: 16, main: 'center', cross: 'center', radius: 4, stroke: on ? 'primary' : 'input',
      fill: on ? 'primary' : null, shadow: 'xs' }, [on ? ic('check', 'primary-foreground', 14) : null]];
  });

  B['Radio Group'] = async () => {
    const rows = [];
    for (const [label, on] of [['Default', false], ['Comfortable', true], ['Compact', false]]) {
      rows.push(F({ name: 'Item', dir: 'H', gap: 8, cross: 'center' }, [
        I('Radio Group Item', { Checked: String(on) }), await T(label, S.smB, 'foreground', { name: 'Label' }),
      ]));
    }
    return C('Radio Group', { dir: 'V', gap: 12 }, rows);
  };

  B['Switch'] = () => V('Switch', { Checked: ['false', 'true'] }, async ({ Checked }) => {
    const on = Checked === 'true';
    return [{ dir: 'H', p: [0, 2], w: 36, h: 20, cross: 'center', main: on ? 'end' : 'start', radius: 'full', fill: on ? 'primary' : 'input', shadow: 'xs' },
      [F({ name: 'Thumb', w: 16, h: 16, radius: 'full', fill: 'background' })]];
  });

  B['Slider'] = async () => C('Slider', { w: 240, h: 16 }, [
    F({ name: 'Track', w: 240, h: 6, x: 0, y: 5, radius: 'full', fill: 'muted' }),
    F({ name: 'Range', w: 144, h: 6, x: 0, y: 5, radius: 'full', fill: 'primary' }),
    F({ name: 'Thumb', w: 16, h: 16, x: 136, y: 0, radius: 'full', fill: 'background', stroke: 'primary', shadow: 'sm' }),
  ]);

  B['Select Trigger'] = () => V('Select Trigger', { State: ['Default', 'Focus', 'Disabled'] }, async ({ State }) => [
    { dir: 'H', gap: 8, p: FIELD_PAD, w: 180, minH: CTRL.md, main: 'between', cross: 'center', radius: 'control',
      stroke: INPUT_STROKE[State][0], sw: INPUT_STROKE[State][1], shadow: 'xs', opacity: State === 'Disabled' ? 0.5 : null }, [
      await T('Select a fruit', S.sm, 'foreground', { name: 'Value', w: 'fill', truncate: true }),
      ic('chevron-down', 'muted-foreground'),
    ]], { text: [['Value', 'Select a fruit', 'Value']] });

  const popPanel = (p, kids) => F(Object.assign({ dir: 'V', p: 4, fill: 'popover', stroke: 'border', radius: 'md', shadow: 'md' }, p), kids);
  const menuLabel = async (text) => F({ name: 'Label', dir: 'H', p: [8, 8], w: 'fill' }, [await T(text, S.smB, 'popover-foreground')]);
  const menuSep = () => F({ name: 'Separator', dir: 'V', p: [4, 0], w: 'fill' }, [sep('H')]);

  B['Select'] = async () => {
    const items = [];
    for (const [l, i] of [['Apple', 0], ['Banana', 1], ['Blueberry', 2], ['Grapes', 3], ['Pineapple', 4]]) {
      items.push(I('Select Item', { Label: l, Selected: String(i === 0), Highlighted: String(i === 1) }, { w: 'fill' }));
    }
    return C('Select', { dir: 'V', gap: 4 }, [
      I('Select Trigger', { Value: 'Apple' }),
      popPanel({ name: 'Content', w: 180 }, [await menuLabel('Fruits')].concat(items)),
    ]);
  };

  B['Native Select'] = async () => C('Native Select', { dir: 'H', gap: 8, p: FIELD_PAD, w: 180, minH: CTRL.md, main: 'between', cross: 'center', radius: 'control', stroke: 'input', shadow: 'xs' }, [
    await T('Select status', S.sm, 'foreground', { name: 'Value', w: 'fill' }), ic('chevron-down', 'muted-foreground'),
  ]);

  const searchRow = async (placeholder) => F({ name: 'Search', dir: 'H', gap: 8, p: 12, minH: 44, w: 'fill', cross: 'center', stroke: 'border', sides: { b: 1 } }, [
    ic('search', 'muted-foreground'), await T(placeholder, S.sm, 'muted-foreground', { w: 'fill' }),
  ]);
  B['Combobox'] = async () => {
    const items = [];
    for (const [l, i] of [['Next.js', 0], ['SvelteKit', 1], ['Nuxt.js', 2], ['Remix', 3], ['Astro', 4]]) {
      items.push(I('Select Item', { Label: l, Selected: String(i === 0), Highlighted: String(i === 1) }, { w: 'fill' }));
    }
    return C('Combobox', { dir: 'V', gap: 4 }, [
      F({ name: 'Trigger', dir: 'H', gap: 8, p: FIELD_PAD, w: 220, minH: CTRL.md, main: 'between', cross: 'center', radius: 'control', stroke: 'border', fill: 'background', shadow: 'xs' }, [
        await T('Next.js', S.smB, 'foreground', { name: 'Value' }), ic('chevrons-up-down', 'muted-foreground'),
      ]),
      popPanel({ name: 'Content', w: 220, p: 0, clip: true }, [
        await searchRow('Search framework...'),
        F({ name: 'List', dir: 'V', p: 4, w: 'fill' }, items),
      ]),
    ]);
  };

  B['Calendar'] = async () => {
    const day = async (d, kind) => F({ name: 'Day', dir: 'H', w: CTRL.sm, h: CTRL.sm, main: 'center', cross: 'center', radius: 'md',
      fill: kind === 'selected' ? 'primary' : kind === 'today' ? 'accent' : null }, [
      await T(String(d), S.sm, kind === 'selected' ? 'primary-foreground' : kind === 'outside' ? 'muted-foreground' : kind === 'today' ? 'accent-foreground' : 'foreground', { align: 'center' }),
    ]);
    // Tháng 10/2026: ngày 1 là thứ Năm
    const cells = [27, 28, 29, 30].map((d) => [d, 'outside']);
    for (let d = 1; d <= 31; d++) cells.push([d, d === 15 ? 'selected' : d === 22 ? 'today' : '']);
    const rows = [];
    for (let r = 0; r < cells.length / 7; r++) {
      const kids = [];
      for (const [d, k] of cells.slice(r * 7, r * 7 + 7)) kids.push(await day(d, k));
      rows.push(F({ name: 'Week', dir: 'H' }, kids));
    }
    const head = [];
    for (const w of ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']) head.push(F({ dir: 'H', w: CTRL.sm, h: 28, main: 'center', cross: 'center' }, [await T(w, S.xs, 'muted-foreground')]));
    const nav = (name) => F({ name, dir: 'H', w: 32, h: 32, main: 'center', cross: 'center', radius: 'md' }, [ic(name === 'Previous' ? 'chevron-left' : 'chevron-right', 'foreground')]);
    return C('Calendar', { dir: 'V', gap: 12, p: 12, fill: 'background', stroke: 'border', radius: 'md', shadow: 'xs' }, [
      F({ name: 'Header', dir: 'H', w: 'fill', main: 'between', cross: 'center' }, [nav('Previous'), await T('October 2026', S.smB, 'foreground', { name: 'Caption' }), nav('Next')]),
      F({ name: 'Weekdays', dir: 'H' }, head),
      F({ name: 'Grid', dir: 'V', gap: 4 }, rows),
    ]);
  };

  B['Date Picker'] = async () => C('Date Picker', { dir: 'V', gap: 4 }, [
    F({ name: 'Trigger', dir: 'H', gap: 8, p: FIELD_PAD, w: 260, minH: CTRL.md, cross: 'center', radius: 'control', stroke: 'border', fill: 'background', shadow: 'xs' }, [
      ic('calendar', 'muted-foreground'), await T('Pick a date', S.sm, 'muted-foreground', { name: 'Value' }),
    ]),
    I('Calendar'),
  ]);

  B['Toggle'] = () => V('Toggle', { Variant: ['Default', 'Outline'], Pressed: ['false', 'true'] }, async ({ Variant, Pressed }) => {
    const on = Pressed === 'true';
    return [{ dir: 'H', w: CTRL.md, h: CTRL.md, main: 'center', cross: 'center', radius: 'md', fill: on ? 'accent' : null,
      stroke: Variant === 'Outline' ? 'input' : null, shadow: Variant === 'Outline' ? 'xs' : null },
      [ic('bold', on ? 'accent-foreground' : 'foreground')]];
  }, { swap: [['Icon', 'bold', 'Icon']] });

  B['Toggle Group'] = async () => {
    const cell = (name, on, last) => F({ name, dir: 'H', w: CTRL.md, h: CTRL.md, main: 'center', cross: 'center', fill: on ? 'accent' : null,
      stroke: last ? null : 'input', sides: { r: 1 } }, [ic(name, on ? 'accent-foreground' : 'foreground')]);
    return C('Toggle Group', { dir: 'H', stroke: 'input', radius: 'md', clip: true, shadow: 'xs' }, [
      cell('bold', true), cell('italic', false), cell('underline', false, true),
    ]);
  };

  B['Field'] = () => V('Field', { Orientation: ['Vertical', 'Horizontal'], State: ['Default', 'Invalid'] }, async ({ Orientation, State }) => {
    const bad = State === 'Invalid';
    const label = await T('Username', S.smB, bad ? 'destructive' : 'foreground', { name: 'Label' });
    const desc = await T(bad ? 'Username đã tồn tại.' : 'Tên hiển thị công khai.', S.sm, bad ? 'destructive' : 'muted-foreground', { name: 'Description', w: 'fill' });
    if (Orientation === 'Vertical') {
      return [{ dir: 'V', gap: 8, w: 320 }, [label, I('Input', { State: bad ? 'Invalid' : 'Default' }, { w: 'fill' }), desc]];
    }
    return [{ dir: 'H', gap: 12, w: 320, cross: 'center' }, [
      F({ name: 'Content', dir: 'V', gap: 4, w: 'fill' }, [label, desc]), I('Switch', { Checked: 'true' }),
    ]];
  }, { text: [['Label', 'Username', 'Label'], ['Description', 'Tên hiển thị công khai.', 'Description']] });

  B['Form'] = async () => C('Form', { dir: 'V', gap: 24, w: 360 }, [
    I('Field', { Label: 'Username', Description: 'Tên hiển thị công khai.' }, { w: 'fill' }),
    I('Field', { Label: 'Email', Description: 'Dùng để nhận thông báo đơn hàng.' }, { w: 'fill' }),
    I('Field', { Orientation: 'Horizontal', Label: 'Thông báo', Description: 'Nhận email khi có đơn mới.' }, { w: 'fill' }),
    I('Button', { Label: 'Submit' }),
  ]);

  /* ---------- Data display ---------- */
  B['Avatar'] = () => V('Avatar', { Size: ['default', 'sm', 'lg'] }, async ({ Size }) => {
    const d = { default: 32, sm: 24, lg: 40 }[Size];
    return [{ dir: 'H', w: d, h: d, main: 'center', cross: 'center', radius: 'full', fill: 'muted', clip: true },
      [await T('CN', Size === 'sm' ? S.xs : S.sm, 'foreground', { name: 'Initials' })]];
  }, { text: [['Initials', 'CN', 'Initials']] });

  B['Avatar Group'] = async () => {
    const avs = ['CN', 'LR', 'ER'].map((i) => I('Avatar', { Initials: i }));
    const c = C('Avatar Group', { dir: 'H', gap: -8 }, avs);
    for (const a of avs) { a.strokes = [paint('background')]; a.strokeWeight = 2; a.strokeAlign = 'OUTSIDE'; }
    return c;
  };

  const BADGE = {
    Default: ['primary', 'primary-foreground'], Secondary: ['secondary', 'secondary-foreground'],
    Outline: [null, 'foreground', 'border'], Destructive: ['destructive', 'color/white'],
    Success: ['success', 'success-foreground'], Warning: ['warning', 'warning-foreground'],
  };
  B['Badge'] = () => V('Badge', { Variant: Object.keys(BADGE) }, async ({ Variant }) => {
    const [bg, fg, border] = BADGE[Variant];
    return [{ dir: 'H', gap: 4, p: [4, 10], minH: 24, main: 'center', cross: 'center', radius: '4xl', fill: bg, stroke: border },
      [await T('Badge', S.xsB, fg, { name: 'Label' })]];
  }, { cols: 3, text: [['Label', 'Badge', 'Label']] });

  B['Card'] = async () => {
    const title = await T('Card Title', S.lg, 'card-foreground', { name: 'Title', w: 'fill' });
    const desc = await T('Card description', S.sm, 'muted-foreground', { name: 'Description', w: 'fill' });
    const c = C('Card', { dir: 'V', gap: 24, p: [24, 24], w: 360, fill: 'card', stroke: 'border', radius: 'card', shadow: 'sm' }, [
      F({ name: 'Header', dir: 'V', gap: 6, w: 'fill' }, [title, desc]),
      F({ name: 'Content', dir: 'V', p: [24, 12], w: 'fill', main: 'center', cross: 'center', stroke: 'border', dash: [4, 4], radius: 'md' },
        [await T('Content', S.sm, 'muted-foreground')]),
      F({ name: 'Footer', dir: 'H', gap: 8, w: 'fill', main: 'end' }, [I('Button', { Variant: 'Outline', Label: 'Huỷ' }), I('Button', { Label: 'Lưu' })]),
    ]);
    props(c, { text: [['Title', 'Card Title', 'Title'], ['Description', 'Card description', 'Description']], bool: [['Show footer', true, 'Footer']] });
    return c;
  };

  B['Item'] = () => V('Item', { Variant: ['Default', 'Outline', 'Muted'] }, async ({ Variant }) => [
    { dir: 'H', gap: 16, p: 16, w: 400, cross: 'center', radius: 'md',
      stroke: Variant === 'Outline' ? 'border' : null, fill: Variant === 'Muted' ? 'muted@50' : null }, [
      F({ name: 'Media', dir: 'H', w: 40, h: 40, main: 'center', cross: 'center', radius: 'sm', fill: 'muted' }, [ic('inbox', 'foreground')]),
      F({ name: 'Content', dir: 'V', gap: 4, w: 'fill' }, [
        await T('Basic Item', S.smB, 'foreground', { name: 'Title' }),
        await T('A simple item with title and description.', S.sm, 'muted-foreground', { name: 'Description', w: 'fill' }),
      ]),
      I('Button', { Variant: 'Outline', Size: 'sm', Label: 'Action' }),
    ]], { cols: 1, text: [['Title', 'Basic Item', 'Title'], ['Description', 'A simple item with title and description.', 'Description']] });

  B['Empty'] = async () => {
    const c = C('Empty', { dir: 'V', gap: 16, p: 40, w: 420, cross: 'center', stroke: 'border', dash: [6, 4], radius: 'lg' }, [
      F({ name: 'Media', dir: 'H', w: 40, h: 40, main: 'center', cross: 'center', radius: 'lg', fill: 'muted' }, [ic('folder', 'foreground', 20)]),
      await T('No Projects Yet', S.lg, 'foreground', { name: 'Title', align: 'center' }),
      await T('Bạn chưa có dự án nào. Bắt đầu bằng cách tạo dự án đầu tiên.', S.sm, 'muted-foreground', { name: 'Description', w: 'fill', align: 'center' }),
      F({ name: 'Actions', dir: 'H', gap: 8 }, [I('Button', { Label: 'Create Project' }), I('Button', { Variant: 'Outline', Label: 'Import Project' })]),
    ]);
    props(c, { text: [['Title', 'No Projects Yet', 'Title'], ['Description', 'Bạn chưa có dự án nào. Bắt đầu bằng cách tạo dự án đầu tiên.', 'Description']] });
    return c;
  };

  // bảng: cols [[tiêu đề, width, align]], rows [[...]]
  async function table(cols, rows, o) {
    o = o || {};
    const cell = async (v, [, w, align], head) => F({ name: 'Cell', dir: 'H', p: [10, 8], w, minH: head ? 44 : 52, cross: 'center', main: align === 'right' ? 'end' : 'start' },
      [typeof v === 'string' ? await T(v, head ? S.smB : S.sm, head ? 'foreground' : 'foreground') : v]);
    const row = async (vals, head, fill) => {
      const kids = [];
      for (let i = 0; i < cols.length; i++) kids.push(await cell(vals[i], cols[i], head));
      return F({ name: head ? 'Header' : 'Row', dir: 'H', stroke: 'border', sides: { b: 1 }, fill }, kids);
    };
    const kids = [await row(cols.map((c) => c[0]), true)];
    for (const r of rows) kids.push(await row(r, false, r.selected ? 'muted@50' : null));
    if (o.footer) kids.push(await row(o.footer, false, 'muted@50'));
    return kids;
  }
  B['Table'] = async () => {
    const cols = [['Invoice', 100], ['Status', 100], ['Method', 160], ['Amount', 120, 'right']];
    const rows = [['INV001', 'Paid', 'Credit Card', '$250.00'], ['INV002', 'Pending', 'PayPal', '$150.00'],
      ['INV003', 'Unpaid', 'Bank Transfer', '$350.00'], ['INV004', 'Paid', 'Credit Card', '$450.00'], ['INV005', 'Paid', 'PayPal', '$550.00']];
    return C('Table', { dir: 'V', gap: 16, cross: 'center' }, [
      F({ name: 'Table', dir: 'V' }, await table(cols, rows, { footer: ['Total', '', '', '$1,750.00'] })),
      await T('A list of your recent invoices.', S.sm, 'muted-foreground', { name: 'Caption' }),
    ]);
  };

  B['Data Table'] = async () => {
    const cols = [['', 40], ['Status', 120], ['Email', 260], ['Amount', 120, 'right'], ['', 56, 'right']];
    const data = [['success', 'ken99@example.com', '$316.00'], ['success', 'abe45@example.com', '$242.00'],
      ['processing', 'monserrat44@example.com', '$837.00', true], ['success', 'silas22@example.com', '$874.00'], ['failed', 'carmella@example.com', '$721.00']];
    const rows = [];
    for (const [st, mail, amt, sel] of data) {
      const r = [I('Checkbox', { Checked: String(!!sel) }), st, mail, amt,
        I('Button', { Variant: 'Ghost', Size: 'icon', Icon: { icon: 'ellipsis' } })];
      r.selected = sel;
      rows.push(r);
    }
    const head = await table(cols, rows);
    // header: checkbox + email có icon sort
    const hcells = head[0].children;
    hcells[0].children[0].remove(); hcells[0].appendChild(I('Checkbox'));
    hcells[2].itemSpacing = 6; hcells[2].appendChild(ic('arrow-up-down', 'muted-foreground', 14));
    return C('Data Table', { dir: 'V', gap: 16 }, [
      F({ name: 'Toolbar', dir: 'H', w: 'fill', main: 'between', cross: 'center' }, [
        I('Input', { Value: 'Filter emails...' }, { w: 280 }),
        I('Button', { Variant: 'Outline', Label: 'Columns', 'Show icon': true, Icon: { icon: 'chevron-down' } }),
      ]),
      F({ name: 'Table', dir: 'V', stroke: 'border', radius: 'md', clip: true }, head),
      F({ name: 'Footer', dir: 'H', w: 'fill', main: 'between', cross: 'center' }, [
        await T('1 of 5 row(s) selected.', S.sm, 'muted-foreground'),
        F({ dir: 'H', gap: 8 }, [I('Button', { Variant: 'Outline', Size: 'sm', Label: 'Previous' }), I('Button', { Variant: 'Outline', Size: 'sm', Label: 'Next' })]),
      ]),
    ]);
  };

  B['Chart'] = async () => {
    const data = [['Jan', 186, 80], ['Feb', 305, 200], ['Mar', 237, 120], ['Apr', 73, 190], ['May', 209, 130], ['Jun', 214, 140]];
    const groups = [];
    for (const [m, a, b] of data) {
      groups.push(F({ name: m, dir: 'V', gap: 8, w: 'fill', cross: 'center' }, [
        F({ name: 'Bars', dir: 'H', gap: 4, h: 170, cross: 'end' }, [
          F({ name: 'chart-1', w: 14, h: Math.round(a / 2), fill: 'chart-1', radius: { tl: 4, tr: 4 } }),
          F({ name: 'chart-2', w: 14, h: Math.round(b / 2), fill: 'chart-2', radius: { tl: 4, tr: 4 } }),
        ]),
        await T(m, S.xs, 'muted-foreground'),
      ]));
    }
    return C('Chart', { dir: 'V', gap: 24, p: 24, w: 420, fill: 'card', stroke: 'border', radius: 'card', shadow: 'sm' }, [
      F({ name: 'Header', dir: 'V', gap: 6, w: 'fill' }, [
        await T('Bar Chart - Multiple', S.lg, 'card-foreground'), await T('January - June 2026', S.sm, 'muted-foreground'),
      ]),
      F({ name: 'Plot', dir: 'H', gap: 8, w: 'fill', cross: 'end', stroke: 'border', sides: { b: 1 } }, groups),
      F({ name: 'Footer', dir: 'V', gap: 4, w: 'fill' }, [
        F({ dir: 'H', gap: 8, cross: 'center' }, [await T('Trending up by 5.2% this month', S.smB, 'foreground'), ic('trending-up', 'foreground')]),
        await T('Showing total visitors for the last 6 months', S.sm, 'muted-foreground'),
      ]),
    ]);
  };

  B['Carousel'] = async () => {
    const nav = (name, i) => F({ name, dir: 'H', w: CTRL.sm, h: CTRL.sm, main: 'center', cross: 'center', radius: 'full', stroke: 'border', fill: 'background', shadow: 'xs' }, [ic(i, 'foreground')]);
    return C('Carousel', { dir: 'H', gap: 16, cross: 'center' }, [
      nav('Previous', 'chevron-left'),
      F({ name: 'Item', dir: 'H', w: 220, h: 220, main: 'center', cross: 'center', fill: 'card', stroke: 'border', radius: 'card', shadow: 'sm' },
        [await T('1', S.h3, 'card-foreground', { name: 'Content' })]),
      nav('Next', 'chevron-right'),
    ]);
  };

  B['Aspect Ratio'] = async () => C('Aspect Ratio', { dir: 'H', w: 400, h: 225, main: 'center', cross: 'center', fill: 'muted', radius: 'md' },
    [ic('image', 'muted-foreground', 32)]);

  B['Typography'] = async () => C('Typography', { dir: 'V', gap: 20, w: 640 }, [
    await T('Taxing Laughter: The Joke Tax Chronicles', S.h1, 'foreground', { name: 'h1', w: 'fill' }),
    await T('Once upon a time, in a far-off land, there was a very lazy king who spent all day lounging on his throne.', S.base, 'muted-foreground', { name: 'lead', w: 'fill' }),
    F({ name: 'h2', dir: 'V', p: [0, 0, 8, 0], w: 'fill', stroke: 'border', sides: { b: 1 } }, [await T("The King's Plan", S.h2, 'foreground')]),
    await T('The king thought long and hard, and finally came up with a brilliant plan: he would tax the jokes in the kingdom.', S.base, 'foreground', { name: 'p', w: 'fill' }),
    F({ name: 'blockquote', dir: 'V', p: [0, 0, 0, 24], w: 'fill', stroke: 'border', sides: { l: 2 } },
      [await T('"After all," he said, "everyone enjoys a good joke, so it\'s only fair that they should pay for the privilege."', S.base, 'foreground', { w: 'fill' })]),
    F({ name: 'list', dir: 'V', gap: 8, p: [0, 0, 0, 24], w: 'fill' }, [
      await T('•  1st level of puns: 5 gold coins', S.base, 'foreground'), await T('•  2nd level of jokes: 10 gold coins', S.base, 'foreground'),
    ]),
    F({ name: 'inline code', dir: 'H', p: [3, 6], fill: 'muted', radius: 'sm' }, [await T('@radix-ui/react-alert-dialog', S.xsB, 'foreground')]),
  ]);

  /* ---------- Feedback ---------- */
  B['Alert'] = () => V('Alert', { Variant: ['Default', 'Destructive'] }, async ({ Variant }) => {
    const d = Variant === 'Destructive';
    return [{ dir: 'H', gap: 12, p: [12, 16], w: 420, fill: 'card', stroke: 'border', radius: 'lg' }, [
      ic(d ? 'circle-alert' : 'circle-check', d ? 'destructive' : 'card-foreground'),
      F({ name: 'Content', dir: 'V', gap: 4, w: 'fill' }, [
        await T(d ? 'Không thể xuất hoá đơn' : 'Đồng bộ thành công', S.smB, d ? 'destructive' : 'card-foreground', { name: 'Title', w: 'fill' }),
        await T(d ? 'Kiểm tra lại mã số thuế khách hàng.' : '128 SKU đã cập nhật tồn kho.', S.sm, d ? 'destructive@90' : 'muted-foreground', { name: 'Description', w: 'fill' }),
      ]),
    ]];
  }, { cols: 1, text: [['Title', 'Đồng bộ thành công', 'Title'], ['Description', '128 SKU đã cập nhật tồn kho.', 'Description']], swap: [['Icon', 'circle-check', 'Icon']] });

  const TOAST = { Default: [null], Success: ['circle-check', 'success'], Error: ['circle-alert', 'destructive'], Info: ['info', 'foreground'] };
  B['Toast'] = () => V('Toast', { Variant: Object.keys(TOAST) }, async ({ Variant }) => {
    const [i, col] = TOAST[Variant];
    return [{ dir: 'H', gap: 12, p: 16, w: 356, cross: 'center', fill: 'popover', stroke: 'border', radius: 'lg', shadow: 'lg' }, [
      i ? ic(i, col) : null,
      F({ name: 'Content', dir: 'V', gap: 2, w: 'fill' }, [
        await T('Event has been created', S.smB, 'popover-foreground', { name: 'Title', w: 'fill' }),
        await T('Sunday, December 03, 2023 at 9:00 AM', S.xs, 'muted-foreground', { name: 'Description', w: 'fill' }),
      ]),
      I('Button', { Size: 'sm', Label: 'Undo' }, { name: 'Action' }),
    ]];
  }, { cols: 1, text: [['Title', 'Event has been created', 'Title'], ['Description', 'Sunday, December 03, 2023 at 9:00 AM', 'Description']], bool: [['Show action', true, 'Action']] });

  B['Progress'] = () => V('Progress', { Value: ['25', '50', '75', '100'] }, async ({ Value }) => [
    { w: 240, h: 8, radius: 'full', fill: 'primary@20', clip: true },
    [F({ name: 'Indicator', w: 240 * Number(Value) / 100, h: 8, x: 0, y: 0, fill: 'primary' })]], { cols: 1 });

  B['Skeleton'] = () => V('Skeleton', { Shape: ['Line', 'Circle', 'Card'] }, async ({ Shape }) => {
    const line = (w) => F({ name: 'Line', w, h: 16, radius: 'md', fill: 'accent' });
    if (Shape === 'Line') return [{ dir: 'H' }, [line(250)]];
    if (Shape === 'Circle') return [{ dir: 'H' }, [F({ name: 'Circle', w: 48, h: 48, radius: 'full', fill: 'accent' })]];
    return [{ dir: 'H', gap: 16, cross: 'center' }, [F({ name: 'Circle', w: 48, h: 48, radius: 'full', fill: 'accent' }),
      F({ dir: 'V', gap: 8 }, [line(250), line(200)])]];
  }, { cols: 1 });

  B['Spinner'] = async () => C('Spinner', { dir: 'H', gap: 8, cross: 'center' }, [
    ic('loader-circle', 'muted-foreground'), await T('Loading...', S.sm, 'muted-foreground', { name: 'Label' }),
  ]);

  B['Tooltip'] = async () => {
    const c = C('Tooltip', { dir: 'H', p: [8, 12], fill: 'foreground', radius: 'md' }, [await T('Add to library', S.xs, 'background', { name: 'Content' })]);
    props(c, { text: [['Content', 'Add to library', 'Content']] });
    return c;
  };

  /* ---------- Overlay ---------- */
  const fieldRow = async (label, value) => F({ name: 'Field', dir: 'H', gap: 16, w: 'fill', cross: 'center' }, [
    await T(label, S.smB, 'foreground', { w: 96, align: 'right' }), I('Input', { Content: 'Value', Value: value }, { w: 'fill' }),
  ]);
  const fieldCol = async (label, value) => F({ name: 'Field', dir: 'V', gap: 8, w: 'fill' }, [
    await T(label, S.smB, 'foreground'), I('Input', { Content: 'Value', Value: value }, { w: 'fill' }),
  ]);
  const header = async (title, desc, align) => F({ name: 'Header', dir: 'V', gap: 8, w: 'fill', cross: align || 'start' }, [
    await T(title, S.lg, 'foreground', { name: 'Title', w: align ? undefined : 'fill', align }),
    await T(desc, S.sm, 'muted-foreground', { name: 'Description', w: 'fill', align }),
  ]);
  const closeX = (x) => F({ name: 'Close', dir: 'H', w: 16, h: 16, abs: true, x, y: 16, opacity: 0.7 }, [ic('x', 'foreground')]);

  B['Dialog'] = async () => {
    const c = C('Dialog', { dir: 'V', gap: 16, p: 24, w: 425, fill: 'background', stroke: 'border', radius: 'panel', shadow: 'lg' }, [
      await header('Edit profile', 'Chỉnh sửa thông tin cá nhân. Bấm Lưu khi hoàn tất.'),
      F({ name: 'Body', dir: 'V', gap: 12, w: 'fill', p: [8, 0] }, [await fieldRow('Name', 'Pedro Duarte'), await fieldRow('Username', '@peduarte')]),
      F({ name: 'Footer', dir: 'H', gap: 8, w: 'fill', main: 'end' }, [I('Button', { Variant: 'Outline', Label: 'Cancel' }), I('Button', { Label: 'Save changes' })]),
      closeX(425 - 32),
    ]);
    props(c, { text: [['Title', 'Edit profile', 'Title'], ['Description', 'Chỉnh sửa thông tin cá nhân. Bấm Lưu khi hoàn tất.', 'Description']] });
    return c;
  };

  B['Alert Dialog'] = async () => {
    const c = C('Alert Dialog', { dir: 'V', gap: 16, p: 24, w: 480, fill: 'background', stroke: 'border', radius: 'panel', shadow: 'lg' }, [
      await header('Are you absolutely sure?', 'Hành động này không thể hoàn tác. Tài khoản và dữ liệu sẽ bị xoá vĩnh viễn khỏi máy chủ.'),
      F({ name: 'Footer', dir: 'H', gap: 8, w: 'fill', main: 'end' }, [I('Button', { Variant: 'Outline', Label: 'Cancel' }), I('Button', { Label: 'Continue' })]),
    ]);
    props(c, { text: [['Title', 'Are you absolutely sure?', 'Title'], ['Description', 'Hành động này không thể hoàn tác. Tài khoản và dữ liệu sẽ bị xoá vĩnh viễn khỏi máy chủ.', 'Description']] });
    return c;
  };

  B['Sheet'] = async () => C('Sheet', { dir: 'V', gap: 16, p: 24, w: 384, h: 640, fill: 'background', stroke: 'border', sides: { l: 1 }, shadow: 'lg' }, [
    await header('Edit profile', 'Chỉnh sửa thông tin cá nhân. Bấm Lưu khi hoàn tất.'),
    F({ name: 'Body', dir: 'V', gap: 16, w: 'fill' }, [await fieldCol('Name', 'Pedro Duarte'), await fieldCol('Username', '@peduarte')]),
    F({ name: 'Spacer', w: 'fill', h: 'fill' }),
    F({ name: 'Footer', dir: 'V', gap: 8, w: 'fill' }, [I('Button', { Label: 'Save changes' }, { w: 'fill' }), I('Button', { Variant: 'Outline', Label: 'Close' }, { w: 'fill' })]),
    closeX(384 - 32),
  ]);

  B['Drawer'] = async () => {
    const round = (i) => F({ name: i, dir: 'H', w: CTRL.sm, h: CTRL.sm, main: 'center', cross: 'center', radius: 'full', stroke: 'border', fill: 'background', shadow: 'xs' }, [ic(i, 'foreground')]);
    return C('Drawer', { dir: 'V', gap: 16, p: [16, 24, 24, 24], w: 480, cross: 'center', fill: 'background', stroke: 'border', radius: { tl: 'lg', tr: 'lg' } }, [
      F({ name: 'Handle', w: 100, h: 8, radius: 'full', fill: 'muted' }),
      await header('Move Goal', 'Set your daily activity goal.', 'center'),
      F({ name: 'Content', dir: 'H', gap: 24, cross: 'center', p: [8, 0] }, [
        round('minus'),
        F({ dir: 'V', cross: 'center', gap: 4 }, [await T('350', S.h1, 'foreground'), await T('CALORIES/DAY', S.xs, 'muted-foreground')]),
        round('plus'),
      ]),
      F({ name: 'Footer', dir: 'V', gap: 8, w: 'fill' }, [I('Button', { Label: 'Submit' }, { w: 'fill' }), I('Button', { Variant: 'Outline', Label: 'Cancel' }, { w: 'fill' })]),
    ]);
  };

  B['Popover'] = async () => {
    const row = async (l, v) => F({ dir: 'H', gap: 16, w: 'fill', cross: 'center' }, [
      await T(l, S.smB, 'popover-foreground', { w: 80 }), I('Input', { Content: 'Value', Value: v }, { w: 'fill' }),
    ]);
    return C('Popover', { dir: 'V', gap: 16, p: 16, w: 320, fill: 'popover', stroke: 'border', radius: 'md', shadow: 'md' }, [
      F({ name: 'Header', dir: 'V', gap: 4, w: 'fill' }, [
        await T('Dimensions', S.smB, 'popover-foreground'), await T('Set the dimensions for the layer.', S.sm, 'muted-foreground', { w: 'fill' }),
      ]),
      F({ dir: 'V', gap: 8, w: 'fill' }, [await row('Width', '100%'), await row('Max. width', '300px'), await row('Height', '25px')]),
    ]);
  };

  B['Hover Card'] = async () => C('Hover Card', { dir: 'H', gap: 16, p: 16, w: 320, fill: 'popover', stroke: 'border', radius: 'md', shadow: 'md' }, [
    I('Avatar', { Size: 'lg', Initials: 'VC' }),
    F({ name: 'Content', dir: 'V', gap: 4, w: 'fill' }, [
      await T('@nextjs', S.smB, 'popover-foreground'),
      await T('The React Framework – created and maintained by @vercel.', S.sm, 'popover-foreground', { w: 'fill' }),
      F({ dir: 'H', gap: 6, cross: 'center', p: [4, 0, 0, 0] }, [ic('calendar', 'muted-foreground', 14), await T('Joined December 2021', S.xs, 'muted-foreground')]),
    ]),
  ]);

  const menuItem = (label, shortcut, o) => {
    o = o || {};
    const v = { Label: label, 'Show shortcut': !!shortcut };
    if (shortcut) v.Shortcut = shortcut;
    if (o.state) v.State = o.state;
    if (o.icon) { v['Show icon'] = true; v.Icon = { icon: o.icon }; }
    const inst = I('Menu Item', v, { w: 'fill' });
    if (o.iconColor) for (const n of inst.findOne((x) => x.name === 'Icon').findAll((x) => 'strokes' in x && x.strokes.length)) n.strokes = [paint(o.iconColor)];
    return inst;
  };
  B['Dropdown Menu'] = async () => C('Dropdown Menu', { dir: 'V', gap: 4 }, [
    I('Button', { Variant: 'Outline', Label: 'Open' }),
    popPanel({ name: 'Content', w: 224 }, [
      await menuLabel('My Account'), menuSep(),
      menuItem('Profile', '⇧⌘P', { icon: 'user' }), menuItem('Billing', '⌘B', { icon: 'credit-card', state: 'Highlighted' }),
      menuItem('Settings', '⌘S', { icon: 'settings' }), menuItem('Keyboard shortcuts', '⌘K', { icon: 'terminal' }),
      menuSep(), menuItem('Team', null, { icon: 'user' }), menuItem('Invite users', null, { icon: 'mail' }),
      menuSep(), menuItem('Support', null, { icon: 'info' }), menuItem('API', null, { icon: 'terminal', state: 'Disabled' }),
      menuSep(), menuItem('Log out', '⇧⌘Q', { icon: 'log-out' }),
    ]),
  ]);

  B['Context Menu'] = async () => C('Context Menu', { dir: 'V', gap: 8 }, [
    F({ name: 'Trigger', dir: 'H', w: 300, h: 150, main: 'center', cross: 'center', stroke: 'border', dash: [6, 4], radius: 'md' },
      [await T('Right click here', S.sm, 'foreground')]),
    popPanel({ name: 'Content', w: 256 }, [
      menuItem('Back', '⌘['), menuItem('Forward', '⌘]', { state: 'Disabled' }), menuItem('Reload', '⌘R', { state: 'Highlighted' }),
      menuSep(),
      menuItem('Show Bookmarks', '⌘⇧B', { icon: 'check' }), menuItem('Show Full URLs'),
      menuSep(), await menuLabel('People'), menuItem('Pedro Duarte', null, { icon: 'circle' }), menuItem('Colm Tuite'),
    ]),
  ]);

  B['Menubar'] = async () => {
    const trig = async (l, on) => F({ name: l, dir: 'H', p: [6, 10], radius: 'sm', fill: on ? 'accent' : null }, [await T(l, S.smB, on ? 'accent-foreground' : 'foreground')]);
    return C('Menubar', { dir: 'V', gap: 4 }, [
      F({ name: 'Bar', dir: 'H', gap: 4, p: 4, minH: 44, cross: 'center', fill: 'background', stroke: 'border', radius: 'md', shadow: 'xs' },
        [await trig('File', true), await trig('Edit'), await trig('View'), await trig('Profiles')]),
      popPanel({ name: 'Content', w: 224 }, [
        menuItem('New Tab', '⌘T', { state: 'Highlighted' }), menuItem('New Window', '⌘N'), menuItem('New Incognito Window', null, { state: 'Disabled' }),
        menuSep(), menuItem('Share'), menuSep(), menuItem('Print...', '⌘P'),
      ]),
    ]);
  };

  B['Command'] = async () => {
    const group = async (title, items) => F({ name: 'Group', dir: 'V', w: 'fill', p: [0, 4] }, [
      F({ dir: 'H', p: [8, 8] }, [await T(title, S.xs, 'muted-foreground')]),
    ].concat(items));
    return C('Command', { dir: 'V', w: 360, fill: 'popover', stroke: 'border', radius: 'lg', shadow: 'md', clip: true }, [
      await searchRow('Type a command or search...'),
      F({ name: 'List', dir: 'V', w: 'fill', p: [4, 0] }, [
        await group('Suggestions', [menuItem('Calendar', null, { icon: 'calendar', state: 'Highlighted' }), menuItem('Search Emoji', null, { icon: 'smile' }),
          menuItem('Calculator', null, { icon: 'terminal', state: 'Disabled' })]),
        menuSep(),
        await group('Settings', [menuItem('Profile', '⌘P', { icon: 'user' }), menuItem('Billing', '⌘B', { icon: 'credit-card' }), menuItem('Settings', '⌘S', { icon: 'settings' })]),
      ]),
    ]);
  };

  /* ---------- Navigation & layout ---------- */
  B['Tabs'] = async () => C('Tabs', { dir: 'V', gap: 8, w: 400 }, [
    F({ name: 'List', dir: 'H', p: 4, w: 'fill', minH: 44, cross: 'center', fill: 'muted', radius: 'lg' }, [
      I('Tabs Trigger', { Label: 'Account' }, { w: 'fill' }), I('Tabs Trigger', { State: 'Inactive', Label: 'Password' }, { w: 'fill' }),
    ]),
    I('Card', { Title: 'Account', Description: 'Thay đổi thông tin tài khoản. Bấm Lưu khi hoàn tất.' }, { w: 'fill' }),
  ]);

  B['Accordion'] = async () => C('Accordion', { dir: 'V', w: 400 }, [
    I('Accordion Item', { State: 'Open', Title: 'Is it accessible?', Content: 'Yes. It adheres to the WAI-ARIA design pattern.' }, { w: 'fill' }),
    I('Accordion Item', { Title: 'Is it styled?' }, { w: 'fill' }),
    I('Accordion Item', { Title: 'Is it animated?' }, { w: 'fill' }),
  ]);

  B['Collapsible'] = async () => {
    const repo = async (n) => F({ name: 'Item', dir: 'H', p: [8, 16], w: 'fill', stroke: 'border', radius: 'md', shadow: 'xs' }, [await T(n, S.sm, 'foreground')]);
    return C('Collapsible', { dir: 'V', gap: 8, w: 350 }, [
      F({ name: 'Header', dir: 'H', w: 'fill', main: 'between', cross: 'center', p: [0, 0, 0, 16] }, [
        await T('@peduarte starred 3 repositories', S.smB, 'foreground'),
        I('Button', { Variant: 'Ghost', Size: 'icon', Icon: { icon: 'chevrons-up-down' } }),
      ]),
      await repo('@radix-ui/primitives'), await repo('@radix-ui/colors'), await repo('@stitches/react'),
    ]);
  };

  B['Breadcrumb'] = async () => {
    const link = (t) => T(t, S.sm, 'muted-foreground');
    const chev = () => ic('chevron-right', 'muted-foreground', 14);
    return C('Breadcrumb', { dir: 'H', gap: 8, cross: 'center' }, [
      await link('Home'), chev(), ic('ellipsis', 'muted-foreground'), chev(), await link('Components'), chev(),
      await T('Breadcrumb', S.sm, 'foreground', { name: 'Current' }),
    ]);
  };

  B['Pagination'] = async () => {
    const nav = async (l, i, left) => F({ name: l, dir: 'H', gap: 4, p: [10, 12], minH: CTRL.md, cross: 'center', radius: 'md' },
      left ? [ic(i, 'foreground'), await T(l, S.smB, 'foreground')] : [await T(l, S.smB, 'foreground'), ic(i, 'foreground')]);
    const links = ['1', '2', '3'].map((n) => I('Pagination Link', { Label: n, State: n === '2' ? 'Active' : 'Default' }));
    return C('Pagination', { dir: 'H', gap: 4, cross: 'center' }, [await nav('Previous', 'chevron-left', true)].concat(links, [
      F({ name: 'Ellipsis', dir: 'H', w: CTRL.md, h: CTRL.md, main: 'center', cross: 'center' }, [ic('ellipsis', 'foreground')]),
      await nav('Next', 'chevron-right', false),
    ]));
  };

  B['Navigation Menu'] = async () => {
    const trig = async (l, open, chevron) => F({ name: l, dir: 'H', gap: 6, p: [10, 16], minH: CTRL.md, cross: 'center', radius: 'md', fill: open ? 'accent' : null },
      [await T(l, S.smB, open ? 'accent-foreground' : 'foreground'), chevron ? ic(open ? 'chevron-up' : 'chevron-down', 'foreground', 12) : null]);
    const link = async (t, d) => F({ name: t, dir: 'V', gap: 4, p: 12, w: 'fill', radius: 'md' }, [
      await T(t, S.smB, 'popover-foreground'), await T(d, S.sm, 'muted-foreground', { w: 'fill' }),
    ]);
    return C('Navigation Menu', { dir: 'V', gap: 6 }, [
      F({ name: 'List', dir: 'H', gap: 4 }, [await trig('Getting started', true, true), await trig('Components', false, true), await trig('Docs')]),
      popPanel({ name: 'Content', dir: 'H', gap: 12, p: 12, w: 520 }, [
        F({ name: 'Hero', dir: 'V', gap: 8, p: 16, w: 180, h: 'fill', main: 'end', fill: 'muted', radius: 'md' }, [
          await T('Klassi', S.lg, 'foreground'), await T('Quản lý lớp học tích hợp AI.', S.sm, 'muted-foreground', { w: 'fill' }),
        ]),
        F({ name: 'Links', dir: 'V', gap: 4, w: 'fill' }, [
          await link('Introduction', 'Re-usable components built using Radix UI and Tailwind CSS.'),
          await link('Installation', 'How to install dependencies and structure your app.'),
          await link('Typography', 'Styles for headings, paragraphs, lists...etc'),
        ]),
      ]),
    ]);
  };

  B['Sidebar'] = async () => {
    const nav = [['Dashboard', 'layout-dashboard'], ['Lớp học', 'folder'], ['Học sinh', 'user'], ['Học phí', 'credit-card'], ['Báo cáo', 'chart-bar'], ['Cài đặt', 'settings']];
    const items = nav.map(([l, i], idx) => I('Sidebar Menu Button', { Label: l, Icon: { icon: i }, State: idx === 0 ? 'Active' : 'Default' }, { w: 'fill' }));
    return C('Sidebar', { dir: 'V', w: 256, h: 640, fill: 'sidebar', stroke: 'sidebar-border', sides: { r: 1 } }, [
      F({ name: 'Header', dir: 'V', p: 8, w: 'fill' }, [
        F({ dir: 'H', gap: 8, p: 8, w: 'fill', cross: 'center', radius: 'md' }, [
          F({ name: 'Logo', dir: 'H', w: 32, h: 32, main: 'center', cross: 'center', radius: 'lg', fill: 'sidebar-primary' }, [ic('package', 'sidebar-primary-foreground')]),
          F({ dir: 'V', w: 'fill' }, [await T('Klassi', S.smB, 'sidebar-foreground'), await T('Trung tâm', S.xs, 'sidebar-foreground')]),
          ic('chevrons-up-down', 'sidebar-foreground'),
        ]),
      ]),
      F({ name: 'Content', dir: 'V', p: 8, gap: 4, w: 'fill', h: 'fill' }, [
        F({ name: 'Group Label', dir: 'H', p: [8, 10], minH: 32, cross: 'center' }, [await T('Platform', S.xs, 'sidebar-foreground@70')]),
      ].concat(items)),
      F({ name: 'Footer', dir: 'V', p: 8, w: 'fill' }, [
        F({ dir: 'H', gap: 8, p: 8, w: 'fill', cross: 'center', radius: 'md' }, [
          I('Avatar', { Initials: 'NL' }),
          F({ dir: 'V', w: 'fill' }, [await T('Cô Lan', S.smB, 'sidebar-foreground'), await T('co.lan@klassi.vn', S.xs, 'sidebar-foreground', { w: 'fill', truncate: true })]),
          ic('chevrons-up-down', 'sidebar-foreground'),
        ]),
      ]),
    ]);
  };

  B['Separator'] = () => V('Separator', { Orientation: ['Horizontal', 'Vertical'] }, async ({ Orientation }) =>
    [Orientation === 'Horizontal' ? { w: 240, h: 1, fill: 'border' } : { w: 1, h: 40, fill: 'border' }, []]);

  B['Scroll Area'] = async () => {
    const tags = [];
    for (let i = 50; i > 40; i--) { tags.push(await T('v1.2.0-beta.' + i, S.sm, 'foreground')); tags.push(sep('H', { h: 1 })); }
    return C('Scroll Area', { dir: 'V', gap: 8, p: 16, w: 192, h: 288, stroke: 'border', radius: 'md', clip: true }, [
      await T('Tags', S.smB, 'foreground'),
    ].concat(tags, [F({ name: 'Scrollbar', w: 6, h: 96, abs: true, x: 182, y: 6, radius: 'full', fill: 'border' })]));
  };

  B['Resizable'] = async () => {
    const panel = async (t, p) => F(Object.assign({ name: 'Panel', dir: 'H', main: 'center', cross: 'center', w: 'fill', h: 'fill' }, p), [await T(t, S.smB, 'foreground')]);
    const handle = (vertical) => F({ name: 'Handle', dir: vertical ? 'V' : 'H', main: 'center', cross: 'center', fill: 'border',
      w: vertical ? 1 : 'fill', h: vertical ? 'fill' : 1 }, vertical ? [
      F({ name: 'Grip', dir: 'H', w: 12, h: 16, main: 'center', cross: 'center', radius: 2, fill: 'border', stroke: 'border' }, [ic('grip-vertical', 'foreground', 10)]),
    ] : []);
    return C('Resizable', { dir: 'H', w: 420, h: 220, stroke: 'border', radius: 'lg', clip: true }, [
      await panel('One'), handle(true),
      F({ name: 'Panel', dir: 'V', w: 'fill', h: 'fill' }, [await panel('Two'), handle(false), await panel('Three')]),
    ]);
  };

  /* ================= build ================= */
  // tìm component đã có ở bất kỳ đâu trên trang (lỏng trên nền hoặc trong frame Section)
  const OLD = {};
  for (const n of page.findAll((n) => n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'))) {
    if (!OLD[n.name]) OLD[n.name] = n;
  }

  for (const item of CATALOG) {
    const old = OLD[item.name];
    if (old && !rebuild) { REG[item.name] = old; skipped++; continue; }
    let node;
    try { node = await B[item.name](); }
    catch (e) { warnings.push(item.name + ': ' + (e && e.message || e)); if (old) REG[item.name] = old; continue; }
    node.description = 'shadcn/ui ' + item.name + ' — ' + item.props;
    try { node.documentationLinks = [{ uri: item.url }]; } catch (e) { /* API cũ */ }
    if (old) old.remove();
    REG[item.name] = node;
    created++;
  }

  /* ================= bố cục trang =================
   * Mỗi nhóm = 1 frame nền trắng "Section / <nhóm>": tiêu đề + mô tả + đường kẻ, bên dưới là các component
   * (mỗi cái có nhãn tên), xếp hàng tự xuống dòng. Các section xếp dọc; 2 frame Preview ở cuối.
   * Bố cục được tính lại mỗi lần chạy, component cũ nằm lỏng trên nền cũng được gom vào section.
   */
  const SEC_PAD = 96, SEC_GAP = 160, ITEM_GAP_X = 80, ITEM_GAP_Y = 96, LABEL_GAP = 16, INNER = 2800;
  const isOurs = (n) => /^(Section|Preview) \/ /.test(n.name);
  // xoá tiêu đề section kiểu cũ (text nằm lỏng) và section frame cũ (component được gom lại bên dưới)
  for (const n of page.children.slice()) {
    if (n.type === 'TEXT' && /^Section \/ /.test(n.name)) n.remove();
  }
  try { page.backgrounds = [{ type: 'SOLID', color: { r: 0.945, g: 0.945, b: 0.953 } }]; } catch (e) { /* bỏ qua */ }

  const groups = [];
  for (const item of CATALOG) {
    if (!REG[item.name] || REG[item.name].removed) continue;
    let g = groups.find((x) => x.name === item.group);
    if (!g) groups.push(g = { name: item.group, items: [] });
    g.items.push(item);
  }
  const widest = groups.reduce((m, g) => Math.max(m, ...g.items.map((it) => REG[it.name].width)), 0);
  const innerW = Math.max(INNER, widest);

  let y = 0;
  for (const g of groups) {
    const name = 'Section / ' + g.name;
    const oldSec = page.children.find((n) => n.name === name && n.type === 'FRAME');
    const sec = F({ name, fill: 'background', stroke: 'border', radius: 32, w: innerW + SEC_PAD * 2, h: 100, clip: false });
    page.appendChild(sec);
    size(sec, false);
    try { sec.setExplicitVariableModeForCollection(sColl, modes.Light); } catch (e) { /* bỏ qua */ }

    // header
    const title = await T(g.name, S.h2, 'foreground', { name: 'Title' });
    sec.appendChild(title); title.x = SEC_PAD; title.y = SEC_PAD;
    const desc = await T(g.items.length + ' components · shadcn/ui · màu & bo góc gắn variable (Semantic / Global)',
      S.base, 'muted-foreground', { name: 'Description' });
    sec.appendChild(desc);
    desc.textAutoResize = 'HEIGHT'; desc.resize(innerW, desc.height);
    desc.x = SEC_PAD; desc.y = title.y + title.height + 12;
    const line = F({ name: 'Divider', fill: 'border', w: innerW, h: 1 });
    sec.appendChild(line); size(line, false);
    line.x = SEC_PAD; line.y = desc.y + desc.height + 48;

    // component: nhãn tên + component, xếp hàng
    let cx = 0, cy = line.y + 1 + 64, rowH = 0;
    for (const it of g.items) {
      const node = REG[it.name];
      const label = await T(it.name, S.smB, 'muted-foreground', { name: 'Label / ' + it.name });
      const w = Math.max(node.width, label.width), h = label.height + LABEL_GAP + node.height;
      if (cx > 0 && cx + w > innerW) { cy += rowH + ITEM_GAP_Y; cx = 0; rowH = 0; }
      sec.appendChild(label); label.x = SEC_PAD + cx; label.y = cy;
      sec.appendChild(node); node.x = SEC_PAD + cx; node.y = cy + label.height + LABEL_GAP;
      cx += w + ITEM_GAP_X; rowH = Math.max(rowH, h);
    }
    sec.resizeWithoutConstraints(innerW + SEC_PAD * 2, cy + rowH + SEC_PAD);

    if (oldSec) {
      // component lạ (không thuộc danh mục) trong section cũ: đưa ra ngoài trước khi xoá frame
      for (const n of oldSec.children.slice()) if (n.type === 'COMPONENT' || n.type === 'COMPONENT_SET') page.appendChild(n);
      oldSec.remove();
    }
    sec.x = 0; sec.y = y;
    y += sec.height + SEC_GAP;
  }

  /* --- Preview Light / Dark: instance mặc định của mỗi component, gán mode tường minh --- */
  for (const modeName of ['Light', 'Dark']) {
    const name = 'Preview / ' + modeName;
    const old = page.children.find((n) => n.name === name && n.type === 'FRAME');
    const pw = (innerW + SEC_PAD * 2 - SEC_GAP) / 2;
    if (old && created === 0) {
      old.x = modeName === 'Light' ? 0 : pw + SEC_GAP; old.y = y;
      continue;
    }
    const f = F({ name, dir: 'H', wrap: true, gap: 32, p: 64, w: pw, cross: 'start', fill: 'background', stroke: 'border', radius: 32 });
    page.appendChild(f);
    size(f, false);
    if (modes[modeName]) {
      try { f.setExplicitVariableModeForCollection(sColl, modes[modeName]); }
      catch (e) { warnings.push(name + ': không gán được mode (' + e.message + ')'); }
    } else warnings.push(name + ': file chỉ có 1 mode -> preview này vẫn hiển thị màu Light');
    add(f, [await T('Preview · ' + modeName, S.h2, 'foreground', { name: 'Title' }), F({ name: 'Break', w: pw - 128, h: 1 })]);
    for (const item of CATALOG) {
      if (item.group === 'Building blocks' || !REG[item.name]) continue;
      f.appendChild(I(item.name));
    }
    if (old) old.remove();
    f.x = modeName === 'Light' ? 0 : pw + SEC_GAP; f.y = y;
  }

  // các node khác của người dùng trên trang: đẩy xuống dưới để không bị đè
  let bottom = page.children.filter(isOurs).reduce((m, n) => Math.max(m, n.y + n.height), 0) + SEC_GAP;
  for (const n of page.children) {
    if (isOurs(n) || n.y >= bottom) continue;
    if (n.type === 'COMPONENT' || n.type === 'COMPONENT_SET' || n.type === 'TEXT' || n.type === 'FRAME' || n.type === 'INSTANCE') {
      n.y = bottom; bottom += n.height + 48;
    }
  }

  return { created, skipped };
}

/**
 * Klassi Design Tokens — Figma plugin
 *
 *  UI (ui.html)  : chọn preset (base color, theme, chart, font, radius) giống ui.shadcn.com/create
 *  Collection "Global"   : primitives — color/<palette>/<step>, radius/*, font/*, text/<name>/*
 *  Collection "Semantic" : tên shadcn (background, primary, muted-foreground, chart-1, sidebar-*...)
 *                          2 mode Light / Dark, alias trỏ vào Global
 *  Text Styles           : Heading/H1..H5, Subtitle/S1..S2, Body/B1..B4, Label/Giant..Tiny
 *  Trang "Components"    : toàn bộ component shadcn/ui (src/components.js)
 *
 * File này được ghép bởi build.js: engine + icons.js + components.js + main.js -> code.js (đừng sửa code.js).
 * Mỗi variable được gán code syntax WEB = var(--tên-css) để Dev Mode hiển thị đúng biến Tailwind.
 */

const FALLBACK_FAMILY = 'Inter';   // dùng khi máy chưa cài font của preset

figma.showUI(__html__, { width: 1040, height: 720, themeColors: true });

/* ---------------- helpers ---------------- */
function hexToRgba(hex) {
  const h = String(hex).replace('#', '').trim();
  return {
    r: parseInt(h.slice(0, 2), 16) / 255,
    g: parseInt(h.slice(2, 4), 16) / 255,
    b: parseInt(h.slice(4, 6), 16) / 255,
    a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
  };
}
function isHex(v) { return typeof v === 'string' && v.charAt(0) === '#'; }

async function getOrCreateCollection(name) {
  const list = await figma.variables.getLocalVariableCollectionsAsync();
  for (const c of list) if (c.name === name) return c;
  return figma.variables.createVariableCollection(name);
}
// đảm bảo collection có đúng các mode theo thứ tự, trả về { tên mode: modeId }
function ensureModes(collection, names) {
  const ids = {};
  names.forEach((name, i) => {
    let mode = collection.modes[i];
    if (!mode) { ids[name] = collection.addMode(name); return; }
    if (mode.name !== name) collection.renameMode(mode.modeId, name);
    ids[name] = mode.modeId;
  });
  return ids;
}
async function collectionVariables(collection) {
  const map = {};
  for (const id of collection.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    if (v) map[v.name] = v;
  }
  return map;
}
function setCodeSyntax(v, css) {
  if (!css) return;
  try { v.setVariableCodeSyntax('WEB', 'var(' + css + ')'); } catch (e) { /* API cũ */ }
}
function bindIfPossible(style, field, variable) {
  if (!variable) return;
  try { style.setBoundVariable(field, variable); } catch (e) { /* API cũ: giữ giá trị tĩnh */ }
}

/* ---------------- apply ---------------- */
async function apply(data, opts) {
  let created = 0, updated = 0, aliased = 0, removed = 0, styles = 0;
  const warnings = [];

  /* 1. GLOBAL — primitives */
  const gColl = await getOrCreateCollection('Global');
  const gMode = ensureModes(gColl, ['Value']).Value;
  const gVars = await collectionVariables(gColl);

  for (const name in data.primitives) {
    const d = data.primitives[name];
    let v = gVars[name];
    if (v && v.resolvedType !== d.kind) { warnings.push(name + ': sai kiểu (' + v.resolvedType + '), bỏ qua'); continue; }
    if (!v) { v = figma.variables.createVariable(name, gColl, d.kind); gVars[name] = v; created++; }
    else updated++;

    if (d.kind === 'COLOR') v.setValueForMode(gMode, hexToRgba(d.value));
    else if (d.kind === 'FLOAT') v.setValueForMode(gMode, Number(d.value));
    else v.setValueForMode(gMode, String(d.value));

    v.scopes = d.scope ? [d.scope] : ['ALL_SCOPES'];
    setCodeSyntax(v, d.css);
  }

  /* 2. SEMANTIC — Light / Dark, alias vào Global
   *    Gói Figma Starter (Free) chỉ cho 1 mode / collection -> addMode lỗi "Limited to 1 modes only".
   *    Khi đó: "Semantic" chỉ có mode Light (component bind vào đây), Dark ghi sang collection riêng "Semantic Dark". */
  const sColl = await getOrCreateCollection('Semantic');
  let modes, darkColl = null, darkMode = null;
  try {
    modes = ensureModes(sColl, ['Light', 'Dark']);
  } catch (e) {
    if (!/mode/i.test(String(e && e.message))) throw e;
    modes = ensureModes(sColl, ['Light']);
    darkColl = await getOrCreateCollection('Semantic Dark');
    darkMode = ensureModes(darkColl, ['Dark']).Dark;
    warnings.push('Gói Figma hiện tại chỉ cho 1 mode / collection: Dark được ghi vào collection "Semantic Dark" ' +
      '(không đổi mode Light/Dark trên layer được). Nâng lên gói Professional để có 2 mode trong "Semantic".');
  }
  const sVars = await collectionVariables(sColl);
  const dVars = darkColl ? await collectionVariables(darkColl) : null;

  const setMode = (v, modeId, val, label) => {
    if (isHex(val)) { v.setValueForMode(modeId, hexToRgba(val)); return; }
    const target = gVars[val];
    if (!target) { warnings.push(label + ' -> không tìm thấy ' + val); return; }
    v.setValueForMode(modeId, figma.variables.createVariableAlias(target));
    aliased++;
  };
  const upsert = (coll, map, name, kind) => {
    let v = map[name];
    if (v && v.resolvedType !== kind) { warnings.push(name + ': sai kiểu (' + v.resolvedType + '), bỏ qua'); return null; }
    if (!v) { v = figma.variables.createVariable(name, coll, kind); map[name] = v; created++; }
    else updated++;
    return v;
  };

  for (const name in data.semantic) {
    const d = data.semantic[name];
    const v = upsert(sColl, sVars, name, d.kind);
    if (!v) continue;
    setMode(v, modes.Light, d.light, name + ' (Light)');
    if (modes.Dark) setMode(v, modes.Dark, d.dark, name + ' (Dark)');
    v.scopes = ['ALL_SCOPES'];
    setCodeSyntax(v, d.css);

    if (darkColl) {
      const dv = upsert(darkColl, dVars, name, d.kind);
      if (!dv) continue;
      setMode(dv, darkMode, d.dark, name + ' (Dark)');
      dv.scopes = ['ALL_SCOPES'];
      setCodeSyntax(dv, d.css);
    }
  }

  /* 3. dọn biến không còn trong preset (tuỳ chọn) */
  if (opts && opts.prune) {
    // Semantic trước để không còn alias trỏ vào Global bị xoá
    for (const name in sVars) if (!data.semantic[name]) { sVars[name].remove(); removed++; }
    if (dVars) for (const name in dVars) if (!data.semantic[name]) { dVars[name].remove(); removed++; }
    for (const name in gVars) if (!data.primitives[name]) { gVars[name].remove(); removed++; }
  }

  /* 4. TEXT STYLES */
  const styleMap = {};
  for (const s of await figma.getLocalTextStylesAsync()) styleMap[s.name] = s;

  const familyOk = {};
  async function resolveFamily(family) {
    if (family in familyOk) return familyOk[family];
    try { await figma.loadFontAsync({ family: family, style: 'Regular' }); familyOk[family] = family; }
    catch (e) { warnings.push('Chưa cài font "' + family + '" -> dùng tạm ' + FALLBACK_FAMILY); familyOk[family] = FALLBACK_FAMILY; }
    return familyOk[family];
  }

  for (const t of data.textStyles) {
    const fontName = { family: await resolveFamily(t.family), style: t.style };
    try { await figma.loadFontAsync(fontName); }
    catch (e) {
      warnings.push(t.name + ': thiếu style "' + t.style + '" -> dùng Regular');
      fontName.style = 'Regular';
      try { await figma.loadFontAsync(fontName); } catch (e2) { warnings.push(t.name + ': bỏ qua'); continue; }
    }

    let st = styleMap[t.name];
    if (!st) { st = figma.createTextStyle(); st.name = t.name; styleMap[t.name] = st; }

    st.fontName      = fontName;
    st.fontSize      = t.size;
    st.lineHeight    = { value: t.line, unit: 'PIXELS' };
    st.letterSpacing = { value: 0, unit: 'PIXELS' };
    st.description   = t.family + ' · ' + t.style + ' · ' + t.size + '/' + t.line + ' · Tailwind: ' + t.tailwind;

    bindIfPossible(st, 'fontSize',   gVars[t.sizeVar]);
    bindIfPossible(st, 'lineHeight', gVars[t.lineVar]);
    if (fontName.family === t.family) bindIfPossible(st, 'fontFamily', gVars[t.familyVar]);
    styles++;
  }

  /* 5. COMPONENTS */
  let comp = null;
  if (!opts || opts.components !== false) {
    comp = await buildComponents({ sColl, modes, sVars, gVars, styleMap, rebuild: !!(opts && opts.rebuild), warnings });
  }

  figma.root.setPluginData('preset', data.code);

  const msg = 'Preset ' + data.code + ': ' + created + ' mới · ' + updated + ' cập nhật · ' + aliased + ' alias · ' +
              (removed ? removed + ' đã xoá · ' : '') + styles + ' text style' +
              (comp ? ' · ' + comp.created + ' component mới' + (comp.skipped ? ', ' + comp.skipped + ' đã có (giữ nguyên)' : '') : '') +
              (warnings.length ? ' — ' + warnings.length + ' cảnh báo (xem trong plugin)' : '');
  if (warnings.length) console.warn(warnings.join('\n'));
  figma.notify(msg, { timeout: 8000 });
  return { text: msg, warnings };
}

/* ---------------- messages ---------------- */
figma.ui.onmessage = async (msg) => {
  if (msg.type === 'apply') {
    try {
      const res = await apply(msg.data, msg.options);
      figma.ui.postMessage({ type: 'applied', text: res.text, warnings: res.warnings });
    } catch (e) {
      figma.notify('Lỗi: ' + e.message, { error: true });
      figma.ui.postMessage({ type: 'error', text: String(e.message || e) });
    }
  } else if (msg.type === 'notify') {
    figma.notify(msg.text);
  } else if (msg.type === 'close') {
    figma.closePlugin();
  }
};

// gửi preset đã áp lần trước (nếu có) để UI mở lại đúng cấu hình
figma.ui.postMessage({ type: 'init', preset: figma.root.getPluginData('preset') || null });
