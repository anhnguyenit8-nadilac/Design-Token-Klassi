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
