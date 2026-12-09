/**
 * Build: sinh toàn bộ output từ src/engine.js
 *
 *   node build.js                  # preset mặc định
 *   node build.js --preset a1Nhw   # preset bất kỳ (copy từ nút "--preset …" trong plugin)
 *
 * Output:
 *   globals.css                    Tailwind v4 + shadcn theming (copy vào app/globals.css)
 *   klassi-tokens-studio.json    Tokens Studio (set Global / Light / Dark)
 *   klassi-variables-dtcg.json   W3C DTCG (Style Dictionary, Variables Import Export…)
 *   figma-plugin/ui.html           UI plugin (= ui.template.html + engine inline), mở được trực tiếp trên trình duyệt
 *   themes.css                     Class .theme-market, .theme-foundation… (theme theo ngữ cảnh)
 *   dev-docs.html                  Docs cho dev (= docs/dev.template.html): cài đặt, bảng token, migrate, recipe
 *   huong-dan.html                 Hướng dẫn sử dụng (= docs/huong-dan.template.html, bảng token theo preset)
 */
const fs = require('fs');
const path = require('path');
const E = require('./src/engine.js');

const arg = process.argv.indexOf('--preset');
let preset = E.DEFAULT_PRESET;
if (arg > -1) {
  preset = E.decodePreset(process.argv[arg + 1]);
  if (!preset) { console.error('Mã preset không hợp lệ:', process.argv[arg + 1]); process.exit(1); }
}

const out = (file, text) => { fs.writeFileSync(path.join(__dirname, file), text); console.log('  ✓', file); };
const json = (o) => JSON.stringify(o, null, 2) + '\n';

console.log('Preset', E.encodePreset(preset), E.normalize(preset));
out('globals.css', E.toCss(preset));
out('themes.css', E.toThemesCss(preset));
out('klassi-tokens-studio.json', json(E.toTokensStudio(preset)));
out('klassi-variables-dtcg.json', json(E.toDtcg(preset)));

const tpl = fs.readFileSync(path.join(__dirname, 'figma-plugin/ui.template.html'), 'utf8');
const engine = fs.readFileSync(path.join(__dirname, 'src/engine.js'), 'utf8');
out('figma-plugin/ui.html', tpl.replace('/*__ENGINE__*/', () => engine));
// plugin main thread: engine (catalog) + icons + components + main -> code.js
const src = (f) => fs.readFileSync(path.join(__dirname, 'figma-plugin/src', f), 'utf8');
out('figma-plugin/code.js', [
  '/* SINH TỰ ĐỘNG bởi build.js từ figma-plugin/src/*.js + src/engine.js — đừng sửa trực tiếp */',
  'const KlassiTokens = (function () { const module = { exports: {} };',
  engine,
  'return module.exports; })();',
  src('icons.js'), src('components.js'), src('main.js'),
].join('\n'));
const guide = fs.readFileSync(path.join(__dirname, 'docs/huong-dan.template.html'), 'utf8');
out('huong-dan.html', guide.replace('/*__ENGINE__*/', () => engine).replace('__PRESET__', E.encodePreset(preset)));
const dev = fs.readFileSync(path.join(__dirname, 'docs/dev.template.html'), 'utf8');
out('dev-docs.html', dev.replace('/*__ENGINE__*/', () => engine).replace('__PRESET__', E.encodePreset(preset)));

// verify: mọi alias Semantic phải trỏ tới primitive tồn tại
const fig = E.toFigma(preset);
const errs = [];
for (const [k, v] of Object.entries(fig.semantic))
  for (const m of ['light', 'dark']) if (v[m][0] !== '#' && !fig.primitives[v[m]]) errs.push(`${k}.${m} -> ${v[m]}`);
for (const s of fig.textStyles) for (const k of ['sizeVar', 'lineVar', 'familyVar']) if (!fig.primitives[s[k]]) errs.push(`${s.name}.${k}`);
console.log(`Global ${Object.keys(fig.primitives).length} · Semantic ${Object.keys(fig.semantic).length} × 2 mode · Text styles ${fig.textStyles.length} · Lỗi alias ${errs.length}`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
