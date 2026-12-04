# Luồng CI & Triển Khai Frontend (`frontend/`)

Tài liệu mô tả **toàn bộ trình tự kiểm tra tự động (CI)** khi đẩy code (`push`) hoặc mở Pull Request (`pull_request`) vào nhánh `main`, cùng **luồng triển khai (Deployment)** cho ứng dụng Web (`apps/web`).

---

## 1. Sơ đồ luồng tổng quan (Push / PR → CI → Deploy)

```mermaid
flowchart TD
    A["Push / Pull Request vào nhánh main\n(hoặc workflow_dispatch)"] --> B{"Path filter khớp?\nfrontend/** & !frontend/apps/mobile/**\nhoặc .github/workflows/frontend.yml"}
    B -- "Không" --> Z1["Bỏ qua Frontend CI"]
    B -- "Có" --> C["Concurrency: hủy run cũ trên cùng ref"]

    C --> J1["Job 1: static-checks\n(Lint, Tokens & Typecheck)"]
    C --> J2["Job 2: unit-tests\n(Vitest + Testing Library + Coverage)"]

    J1 -->|"npm run lint\nnpm run typecheck"| G{"Cả 2 job đều PASS?"}
    J2 -->|"npm run test:coverage\nUpload artifact coverage"| G

    G -- "Fail" --> FAIL["Chặn merge / báo lỗi CI"]
    G -- "Pass" --> J3["Job 3: build-and-e2e\n(Build, Layout Smoke & WCAG A11y)"]

    J3 -->|"1. npm run build -- --filter=web\n2. Install Playwright Chromium\n3. npm run test:ui"| E2E{"E2E & A11y PASS?"}
    E2E -- "Fail" --> ART["Upload playwright-report (7 ngày)\n& chặn merge"]
    E2E -- "Pass" --> MERGE["Sẵn sàng Merge vào main"]

    MERGE --> D1["Deploy Vercel\n(apps/web/vercel.json)"]
    MERGE --> D2["Deploy Container\n(apps/web/Dockerfile)"]
```

---

## 2. Điều kiện kích hoạt & Môi trường CI

Workflow được định nghĩa tại [.github/workflows/frontend.yml](../../.github/workflows/frontend.yml):

- **Sự kiện kích hoạt (`on`):**
  - `push` vào `main` và `pull_request` nhắm vào `main` khi có thay đổi trong `frontend/**` (loại trừ `frontend/apps/mobile/**`, do mobile có workflow riêng) hoặc chính file `.github/workflows/frontend.yml`.
  - `workflow_dispatch`: cho phép kích hoạt chạy tay trên GitHub Actions UI.
- **Chống chạy chồng (`concurrency`):** `group: frontend-ci-${{ github.ref }}` với `cancel-in-progress: true` — khi push commit mới lên cùng nhánh/PR, job đang chạy của commit cũ tự động bị hủy.
- **Môi trường chuẩn cho cả 3 job:**
  - Runner: `ubuntu-latest`
  - Thư mục làm việc: `./frontend`
  - Node.js: `22` (cache npm theo `frontend/package-lock.json`)
  - Cài đặt thư viện: `npm ci` (đảm bảo khớp lockfile, không tự nâng version).

---

## 3. Trình tự kiểm tra chi tiết từng Job trong CI

### Giai đoạn 1 (Chạy song song): `static-checks` & `unit-tests`

#### Job 1 — `static-checks` (`Lint, Tokens & Typecheck`)
Chạy kiểm tra tĩnh trước khi tốn tài nguyên build hoặc mở trình duyệt:

1. **`npm run lint`** *(chạy tuần tự 3 lớp kiểm tra)*:
   - **ESLint (`turbo run lint --filter=!mobile`):**
     - `@repo/ui`: `eslint src --ext .ts,.tsx --max-warnings 0` (cảnh báo cũng bị coi là fail).
     - `web`: `next lint` — chặn hardcode mã màu trong inline `style` và cảnh báo thẻ HTML thô (`<button>`, `<input>`, `<select>`) trong `src/app/**`.
   - **Stylelint (`npm run lint:css`):** quét toàn bộ CSS trong `apps/web/src/**/*.css` và `packages/ui/src/**/*.css` theo [.stylelintrc.cjs](../.stylelintrc.cjs), chặn `#hex`, `rgb/hsl`, biến Tier 1 `--color-*`, `px/rem/em` hardcode ở spacing/radius và `!important`.
   - **Design Tokens Check (`npm run tokens:check`):**
     - `node scripts/build-tokens.mjs --check`: bắt lỗi sửa JSON trong `tokens/` nhưng quên chạy `npm run tokens:build`.
     - `node scripts/check-css-tokens.mjs`: đối chiếu toàn bộ `var(--...)` trong CSS với `apps/web/src/generated/tokens.css`, chặn gọi sai tên hoặc biến không tồn tại.
     - `node scripts/check-token-purpose.mjs --strict-p0`: phân tích PostCSS AST theo rule `TC1–TC4`, chặn mọi vi phạm mức `P0` (dùng sai phân tầng token hoặc khai báo Tier 3 trong JSON nhưng chưa bind vào CSS).
2. **`npm run typecheck`** (`turbo run typecheck --filter=!mobile`):
   - Chạy `tsc --noEmit` ở chế độ strict cho cả `@repo/ui` và `web`, kiểm tra đồng thời code ứng dụng lẫn các file unit test `*.test.ts(x)`.

#### Job 2 — `unit-tests` (`Unit & Component Tests`)
Chạy song song với `static-checks`:

1. **`npm run test:coverage`** (`turbo run test:coverage --filter=!mobile`):
   - Chạy **Vitest + React Testing Library + `jsdom`** cho toàn bộ file `*.test.ts` / `*.test.tsx` nằm cạnh từng component:
     - `packages/ui/src/**/*.test.{ts,tsx}` ([vitest.config.ts](../packages/ui/vitest.config.ts)): kiểm thử hành vi primitive (`Button` loading/disabled chặn `onClick`, `Input`/`Select` `aria-invalid` + `role="alert"`, `Table` scroll region/alignment, `Badge`, `Card`, `Text`, `Layout`, `cx`).
     - `apps/web/src/**/*.test.{ts,tsx}` ([vitest.config.ts](../apps/web/vitest.config.ts)): kiểm thử logic & tương tác component domain (`SiteHeader` mega-menu/keyboard `ArrowRight`/`Escape`/popover/mobile drawer, `ThemeToggle` đồng bộ `localStorage` & event, `DesktopOnlyGate`).
   - Xuất báo cáo V8 coverage (`text`, `html`, `lcov`).
2. **Upload Artifact (`if: always()`):** lưu `frontend/packages/ui/coverage` và `frontend/apps/web/coverage` vào artifact `frontend-unit-coverage` trong 7 ngày.

---

### Giai đoạn 2 (Chờ Job 1 & 2 PASS): `build-and-e2e`

Job này chỉ chạy khi `needs: [static-checks, unit-tests]` đều thành công:

1. **`npm run build -- --filter=web`:**
   - Truyền `NEXT_PUBLIC_API_URL` (mặc định `http://localhost:8080` nếu chưa cấu hình secret).
   - Biên dịch Next.js 14 production bundle (kiểm tra lỗi SSR/RSC, bundling, static prerender các route).
2. **`npx --workspace=web playwright install --with-deps chromium`:**
   - Cài đặt trình duyệt Chromium headless cùng system dependencies trên runner Ubuntu.
3. **`npm run test:ui`** (`playwright test` cấu hình tại [playwright.config.ts](../apps/web/playwright.config.ts)):
   Playwright tự khởi động Next.js server (`http://127.0.0.1:3100`) và chạy 2 bộ kiểm thử E2E:
   - **[layout-smoke.spec.ts](../apps/web/e2e/layout-smoke.spec.ts):**
     - Quét ma trận `ROUTES` (`/`, `/dev/components`, `/dev/tokens`, `/khong-ton-tai`) × 3 viewport (`375×812`, `768×1024`, `1440×900`) × 2 theme (`light`, `dark`).
     - Kiểm tra Stress Mode & Token Purpose Audit trên `/dev/components`, `DesktopOnlyGate` trên `/dev/tokens`, mega-menu/sticky scroll/notification/mobile drawer của `SiteHeader`, và căn thẳng hàng lưới 12 cột giữa `SiteHeader` và `SiteFooter`.
     - Bắt lỗi: `pageerror`, `console.error`, sai `data-theme`, tràn ngang (`scrollWidth > innerWidth + 1` hoặc phần tử tràn khung), ảnh vỡ (`naturalWidth === 0`).
   - **[accessibility.spec.ts](../apps/web/e2e/accessibility.spec.ts):**
     - Chạy `@axe-core/playwright` theo chuẩn **WCAG 2.0 / 2.1 Level A & AA** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) trên tất cả route desktop (`light`/`dark`), trang chủ mobile (`light`/`dark`), và trạng thái đang mở mega-menu (`light`/`dark`).
     - Bắt lỗi tương phản màu, thiếu/lệch `aria-label` (SC 2.5.3), cấu trúc landmark/heading và label form.
4. **Upload Artifact khi lỗi (`if: failure()`):** lưu `frontend/apps/web/playwright-report` (kèm trace/snapshot) vào artifact `playwright-report` trong 7 ngày để debug trực tiếp.

---

## 4. Luồng Deployment sau khi code qua CI

### Tùy chọn A — Deploy lên Vercel ([apps/web/vercel.json](../apps/web/vercel.json))
Khi merge vào nhánh được Vercel theo dõi:
1. **`ignoreCommand`**: kiểm tra `git diff HEAD^ HEAD --quiet` trên `apps/web`, `packages/`, `tokens/`, `assets/`, `scripts/`, `package.json`, `package-lock.json`, `turbo.json` — bỏ qua build nếu không có thay đổi liên quan tới web.
2. **`installCommand`**: `cd ../.. && npm install` từ root `frontend/`.
3. **`buildCommand`**: `cd ../.. && npm run design:sync && npx turbo run build --filter=web` (đồng bộ lại tokens + assets rồi build Next.js; khi biến môi trường `VERCEL` được bật, [next.config.mjs](../apps/web/next.config.mjs) dùng output mặc định của Vercel thay vì `standalone`).
4. **Cấu hình bắt buộc trên Vercel Project Settings:**
   - Root Directory: `frontend/apps/web` (bật **Include source files outside the Root Directory in the Build Step**).
   - Node.js Version: `22.x` (hoặc `20.x`).
   - Environment Variable: `NEXT_PUBLIC_API_URL`.

### Tùy chọn B — Deploy Docker Standalone ([apps/web/Dockerfile](../apps/web/Dockerfile))
Đóng gói multi-stage container chạy Node server độc lập trên cổng `3000`:
1. **Stage `deps` (`node:20-alpine`):** copy `package.json` / `package-lock.json*` và chạy `npm ci`.
2. **Stage `builder` (`node:20-alpine`):** nhận `ARG NEXT_PUBLIC_API_URL`, chạy `npm run build` để sinh `.next/standalone` (do [next.config.mjs](../apps/web/next.config.mjs) bật `output: "standalone"` khi không chạy trên Vercel).
3. **Stage `runner` (`node:20-alpine`):** chạy dưới user non-root `nextjs` (UID `1001`), chỉ copy `public/`, `.next/standalone/` và `.next/static/`, giới hạn V8 heap `384MB`, khởi động bằng `node server.js`.

---

## 5. Chạy tái hiện CI ở Local & Xử lý lỗi thường gặp

Từ thư mục `frontend/`, có thể chạy toàn bộ 5 gate giống hệt CI bằng một lệnh:

```bash
npm run ci
```

Hoặc chạy riêng từng gate để khoanh vùng nhanh:

| Lệnh | Tương ứng trên CI | Mục đích kiểm tra |
| :--- | :--- | :--- |
| `npm run lint` | `static-checks` | ESLint (`--max-warnings 0`), Stylelint, đồng bộ & mục đích token (`--strict-p0`) |
| `npm run typecheck` | `static-checks` | Kiểm tra TypeScript strict (`tsc --noEmit`) cho source & unit test |
| `npm test` / `npm run test:coverage` | `unit-tests` | Chạy Vitest + Testing Library cho từng component (kèm coverage V8) |
| `npm run build -- --filter=web` | `build-and-e2e` | Build Next.js production |
| `npm run test:ui` | `build-and-e2e` | Chạy Playwright Layout Smoke + `@axe-core/playwright` WCAG AA |

### Xử lý nhanh khi một bước bị Fail

- **`tokens:check` báo drift:** vừa sửa JSON trong `tokens/` nhưng chưa build lại → chạy `npm run tokens:build` (hoặc `npm run design:sync` nếu có thêm/sửa `assets/`) rồi commit các file trong `apps/web/src/generated/`.
- **`tokens:purpose --strict-p0` báo lỗi P0:** dùng biến `--comp-*` chéo giữa các component `@repo/ui`, đọc `--comp-*` trong CSS của page, sai nhóm `role`/`allowedProps`, hoặc khai báo token Tier 3 trong `tokens/components/*.json` nhưng chưa bind trong CSS.
- **Stylelint / ESLint fail:** thay màu `#hex`/`rgb()` bằng semantic token, dùng token spacing/radius thay `px`/`rem`, và thay thẻ thô `<button>`/`<input>`/`<select>` trong `src/app/**` bằng component từ `@repo/ui`.
- **`accessibility.spec.ts` báo lỗi WCAG:** đọc JSON chi tiết rule (`id`, `targets`) từ output Playwright; các lỗi thường gặp là tương phản màu hoặc `label-content-name-mismatch` (khi `aria-label` không chứa phần chữ/số đang hiển thị trên nút).

### Quy tắc để code mới tự động được CI bảo vệ
- **Thêm component mới trong `apps/web/src/components/<nhóm>/<Name>/` hoặc `packages/ui/src/components/<Name>/`:** giữ chuẩn **1 component = 1 thư mục** gồm `<Name>.tsx`, `<Name>.module.css` (nếu có), `<Name>.test.tsx` và file data đi kèm — Vitest và token audit sẽ tự động quét.
- **Thêm route mới trong `apps/web/src/app/<route>/page.tsx`:** đăng ký route vào `ROUTES` trong [layout-smoke.spec.ts](../apps/web/e2e/layout-smoke.spec.ts) và `DESKTOP_ROUTES` trong [accessibility.spec.ts](../apps/web/e2e/accessibility.spec.ts).

