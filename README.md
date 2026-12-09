# Klassi Design Tokens — Tailwind v4 + shadcn/ui

Design token cho **Klassi**, brand lấy từ [staging-klassi.sargonlab.space](https://staging-klassi.sargonlab.space/):
xanh `#2A7959`, nền canvas ấm `#FAF7F2`, chữ `#22201C`, font **Be Vietnam Pro**, bo góc control 10px · button/card 18px · panel 28px.

**Xem online:** [Dev handoff](https://anhnguyenit8-nadilac.github.io/Design-Token-Klassi/dev-docs.html) · [Hướng dẫn](https://anhnguyenit8-nadilac.github.io/Design-Token-Klassi/huong-dan.html) · [Preset builder](https://anhnguyenit8-nadilac.github.io/Design-Token-Klassi/figma-plugin/ui.html) (GitHub Pages, tự cập nhật sau mỗi lần push `main`)

Tên biến, màu và bo góc theo [shadcn/ui theming](https://ui.shadcn.com/docs/theming). Có **preset** giống
[ui.shadcn.com/create](https://ui.shadcn.com/create): chọn Base Color / Theme / Chart Color / Heading / Font / Radius,
cả cấu hình được nén thành một mã ngắn (`--preset a3Xry`) để chia sẻ, mở lại hoặc build.

| File | Dùng cho |
|---|---|
| `src/engine.js` | Nguồn duy nhất: palette, preset, mapping shadcn, xuất CSS/JSON/Figma |
| `build.js` | Sinh tất cả file bên dưới |
| `globals.css` | Tailwind v4 — copy vào `app/globals.css` của project shadcn (kèm palette `bg-klassi-*`, `text-warm-*`…) |
| `themes.css` | Theme theo ngữ cảnh: `.theme-market`, `.theme-foundation`… (thay `.tutor-directory-theme`, `.center-theme-*`) |
| `dev-docs.html` | **Docs cho dev** — cài đặt, bảng token, chuyển từ biến cũ của app, recipe component (sinh từ `docs/dev.template.html`) |
| `klassi-tokens-studio.json` | Tokens Studio for Figma (set `Global` / `Light` / `Dark`) |
| `klassi-variables-dtcg.json` | W3C DTCG (Style Dictionary, Variables Import Export…) |
| `figma-plugin/` | Plugin Figma có UI chọn preset + nút Apply (variables, text styles, toàn bộ component shadcn) |
| `huong-dan.html` | **Hướng dẫn sử dụng** đầy đủ — mở bằng trình duyệt (sinh từ `docs/huong-dan.template.html`) |

## Build

```bash
node build.js                  # preset mặc định a3Xry (Warm · Klassi · Klassi Brand chart · Be Vietnam Pro · Default radius)
node build.js --preset <mã>    # preset bất kỳ
```

Sửa `figma-plugin/ui.template.html` hoặc `src/engine.js` → chạy lại `node build.js` (ui.html được sinh từ template).

## Preset builder

- **Figma:** Plugins → Development → Import plugin from manifest… → `figma-plugin/manifest.json`, chạy **Klassi Design Tokens**
- **Trình duyệt:** mở thẳng `figma-plugin/ui.html` (URL tự cập nhật `?preset=…` để chia sẻ)

| Nút | Chức năng |
|---|---|
| `--preset xxxx` | Bấm để copy mã preset |
| Open Preset | Dán mã (`a3Xry`, `--preset a3Xry`, hoặc URL có `?preset=`) |
| Shuffle | Random toàn bộ lựa chọn |
| Get Code | Xem / copy / tải `globals.css`, Tokens Studio, DTCG của preset đang chọn |
| Apply to Figma | (chỉ trong Figma) ghi variables + text styles + components; tuỳ chọn tạo lại component, xoá variable cũ |

Mã preset = index từng lựa chọn → số nguyên → base62, tiền tố `a` là version. **Chỉ thêm lựa chọn mới vào cuối
mảng** trong `engine.js`, không chèn giữa/xoá, nếu không mã cũ sẽ mở ra cấu hình khác.

## Biến màu (shadcn)

`background` `foreground` · `card` `card-foreground` · `popover` `popover-foreground` · `primary` `primary-foreground` ·
`secondary` `secondary-foreground` · `muted` `muted-foreground` · `accent` `accent-foreground` · `destructive` ·
`border` `input` `ring` · `chart-1…5` · `sidebar` `sidebar-foreground` `sidebar-primary` `sidebar-primary-foreground`
`sidebar-accent` `sidebar-accent-foreground` `sidebar-border` `sidebar-ring`

Mở rộng thêm (cùng quy ước): `success` `success-foreground` `warning` `warning-foreground` · riêng Klassi: `market` `market-foreground` (xanh tìm giáo viên) · `ai` `ai-foreground` (tím AI).

### Palette Klassi (Global)

| Palette | Neo từ site | Dùng cho |
|---|---|---|
| `klassi` | 600 `#2A7959` · 700 `#1F5C43` · 50 `#EDF8F3` · 100 `#D4EDE3` | primary, hover, soft, accent |
| `warm` (base) | 50 `#FAF7F2` · 200 `#E3E0D9` · 600 `#57544C` · 900 `#22201C` · 950 `#161514` | nền, viền, chữ phụ, chữ, nền dark |
| `market` | 500 `#1CB0F6` · 600 `#0B9EE0` · 800 `#0369A1` | tutor directory / chart |
| `ai` | 500 `#7C64C4` · 800 `#4D388A` · 100 `#EFEBF9` | tính năng AI |
| `danger` / `warning` | `#D04D39` / `#EEA62B` | destructive / warning |
| `foundation` `heritage` `sunrise` `spectrum` `horizon` `atelier` | primary của `center-theme-*` | Theme trang trung tâm |

Các step không có trên site được nội suy theo OKLCH (giữ hue, giảm chroma ở hai đầu).

### Mapping Klassi (khác shadcn mặc định)

- Light: `background` = base-50 (canvas ấm), `card` / `popover` / `sidebar` = trắng, `muted-foreground` = base-600, `accent` = theme-50 / chữ theme-700 (hover ám xanh như app).
- Dark: viền = base-700 (`#3F3E3A`) thay vì trắng 10%, `muted-foreground` = base-300, `accent` = theme-900 / chữ theme-200, primary giữ `#2A7959`.
- Shadow: `shadow-card`, `shadow-elevated` (dark = none) như app Klassi.
- Component Figma: Button bo `radius/button`, input/select bo `radius/control`, Card/Chart bo `radius/card`, Dialog bo `radius/panel`.

CSS xuất ra `oklch()` như shadcn; Figma dùng hex/alias. Mọi màu semantic đều alias vào Global (kể cả viền dark mode).
Dùng trong Tailwind: `bg-primary text-primary-foreground`, `border-border`, `ring-ring/50`, `bg-chart-1`…

## Bo góc

`--radius` gốc (None 0 · Small 0.375rem · **Default 0.625rem** · Medium 0.875rem · Large 1.25rem), scale theo shadcn:

| Token | Công thức | Default |
|---|---|--:|
| `rounded-sm` | `--radius × 0.6` | 6px |
| `rounded-md` | `× 0.8` | 8px |
| `rounded-lg` | `= --radius` | 10px |
| `rounded-xl` | `× 1.4` | 14px |
| `rounded-2xl / 3xl / 4xl` | `× 1.8 / 2.2 / 2.6` | 18 / 22 / 26px |
| `rounded-control` | `= --radius` | 10px — input, select, textarea |
| `rounded-button` `rounded-card` | `× 1.8` | 18px — button, card, chart |
| `rounded-panel` | `× 2.8` | 28px — dialog, panel lớn |

## Typography

Thang chữ Klassi (app dùng nhiều weight 600), giữ tên utility Tailwind (`--text-*` kèm line-height + weight):

| Tailwind | Figma style | Size/Line | Weight |
|---|---|--:|---|
| `text-h1` `text-h2` `text-h3` `text-h5` | Heading/H1…H5 | 48/56 · 40/48 · 30/36 · 24/32 | Bold (H5 SemiBold), `font-heading` |
| `text-s1` `text-s2` | Subtitle/S1, S2 | 18/28 · 16/24 | SemiBold |
| `text-b1` … `text-b4` | Body/B1…B4 | 16/24 · 14/20 · 12/16 · 10/14 | Regular |
| `text-label-giant` … `text-label-tiny` | Label/Giant…Tiny | 18/24 · 16/20 · 14/16 · 12/16 · 10/12 | SemiBold |

Font: `font-sans` (Font) và `font-heading` (Heading, mặc định Inherit = dùng chung font body).

## Figma

- **Global** (1 mode): `color/<palette>/<step>`, `color/white|black`, `radius/base|sm…4xl` (scope Corner radius),
  `font/sans|heading`, `text/<tên>/size|line-height`. Chỉ tạo palette mà preset dùng tới.
- **Semantic** (mode **Light** / **Dark**): đúng tên shadcn ở trên, alias vào Global.
- Mỗi variable có **code syntax WEB** = `var(--primary)`, `var(--radius-lg)`… → Dev Mode hiện đúng biến CSS.
- Text style bind size / line-height / font family vào variable. Máy chưa cài font → fallback Inter + cảnh báo.
- Plugin nhớ preset đã Apply trong file Figma, lần sau mở lại đúng cấu hình.
- Gói Figma Starter (Free) chỉ cho 1 mode / collection (`Limited to 1 modes only`): plugin tự ghi Light vào `Semantic`
  và Dark vào collection riêng `Semantic Dark`. Gói Professional trở lên mới có 2 mode Light / Dark trong `Semantic`.
- Collection `Global` / `Semantic` đã có được **update tại chỗ**; biến không còn trong preset (vd. palette của theme cũ)
  vẫn còn cho đến khi tick *Xoá variable cũ không còn dùng* — kiểm tra layer còn bind biến đó trước khi xoá.
- Nên dùng file Figma riêng cho Klassi: plugin ghi vào collection tên `Global` / `Semantic`.

## Components (trang "Components" trong Figma)

Toàn bộ component theo [ui.shadcn.com/docs/components](https://ui.shadcn.com/docs/components) — 68 mục chia 6 nhóm:
Building blocks (Icon, Kbd, Menu Item, Tabs Trigger…), Form, Data display, Feedback, Overlay, Navigation & layout.
Mỗi nhóm nằm trong một frame nền trắng `Section / <nhóm>` (tiêu đề, mô tả, nhãn tên từng component), các section xếp dọc trên nền xám; cuối trang có 2 frame `Preview / Light` và `Preview / Dark`. Bố cục được sắp lại mỗi lần Apply, component cũ nằm lỏng trên nền được gom vào section. Mọi màu và bo góc gắn vào variable; icon đổi qua property **Icon** (instance swap).
Component đã có được giữ nguyên để không làm hỏng instance; tick *Tạo lại component đã có* nếu muốn vẽ lại.
Danh sách + properties: `huong-dan.html` mục 5 (sinh từ `COMPONENTS` trong `src/engine.js`).

Mã plugin nằm ở `figma-plugin/src/` (`main.js`, `components.js`, `icons.js`); `code.js` do `build.js` ghép — đừng sửa trực tiếp.

## Tokens Studio

Load `klassi-tokens-studio.json` → bật theme **Light** hoặc **Dark** (Global là source) → Export to Figma → Variables.
