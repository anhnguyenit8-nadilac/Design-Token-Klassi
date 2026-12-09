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
