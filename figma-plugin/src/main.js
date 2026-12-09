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
