# ⚡ Frontend Turborepo Monorepo

Frontend monorepo quản lý toàn bộ các ứng dụng giao diện (Web Admin, Mobile App) và các thư viện dùng chung (Shared Packages) của hệ thống **SecurityGate (SEP490)** bằng **Turborepo**.

---

## 📂 Cấu Trúc Thư Mục

```text
frontend/
├── package.json              # Root npm workspace & script Turborepo + Design System
├── turbo.json                # Pipeline tasks orchestration (build, lint, test, dev)
├── .gitignore                # Bỏ qua node_modules, .turbo, .next, build/
├── assets/                   # Nguồn tài nguyên thiết kế dùng chung (Brand, Fonts, Illustrations, Textures)
│   ├── brand/                # SVG thương hiệu Rural-Safe (rural-safe-mark.svg, rural-safe-wordmark.svg; giữ tạm bản cũ logo.svg/logo-text.svg/footer.svg chờ archive)
│   ├── fonts/                # Font chữ gốc (Extenda-30-Deca.otf)
│   ├── illustrations/        # Tài nguyên minh họa runtime (status-phone.webp & 9 feature-*.svg tách từ graphic-design.svg)
│   ├── textures/             # Pattern / Texture nền seamless (halftone-grid.svg)
│   └── references/           # File mockup/spec Canva tham khảo nội bộ (404.svg, design.svg, desktop-only.svg, graphic-design.svg, texture.svg)
├── tokens/                   # Pure JSON Design Tokens 3 tầng (Single Source of Truth)
│   ├── primitives/           # Tầng 1: màu sắc, typography, spacing, radius, border, breakpoints
│   ├── semantic/             # Tầng 2: biến ngữ nghĩa Light/Dark & Responsive
│   └── components/           # Tầng 3: 1 file JSON/component (button, badge, input, card, table, expand-card, outline-minimap, site-header, site-footer)
├── docs/                     # Tài liệu kiến trúc & quy trình CI/CD frontend
│   └── ci-deployment-flow.md # Luồng CI/Deployment (Lint, Typecheck, Unit Test, Build, E2E & Deploy)
├── scripts/                  # Công cụ biên dịch tokens & đồng bộ assets
│   ├── build-tokens.mjs      # Biên dịch JSON tokens -> src/generated/tokens.css & tokens-data.ts (--check để kiểm tra drift)
│   ├── check-css-tokens.mjs  # Kiểm tra biến var(--...) trong CSS khớp 100% với tokens.css
│   └── sync-assets.mjs       # Đồng bộ fonts, brand SVG, illustrations & textures -> public/
├── apps/
│   ├── web/                  # Ứng dụng Web Quản trị / Giám sát cổng an ninh (Next.js 14)
│   │   ├── Dockerfile        # Đóng gói standalone container phục vụ triển khai
│   │   ├── vercel.json       # Cấu hình build/install/ignore monorepo khi deploy Vercel
│   │   ├── playwright.config.ts # Cấu hình kiểm thử responsive & overflow smoke tests
│   │   ├── e2e/              # Playwright smoke tests (viewport × light/dark × stress mode)
│   │   ├── package.json
│   │   ├── public/           # Static assets phục vụ qua HTTP (/brand, /fonts, /illustrations, /textures)
│   │   └── src/
│   │       ├── app/          # Next.js App Router (/, /dev/tokens, /dev/components, error, not-found)
│   │       ├── components/   # Component theo domain (brand, dev, status, theme)
│   │       ├── generated/    # File auto-generated từ tokens/ (tokens.css, tokens-data.ts)
│   │       └── styles/       # Custom CSS thủ công (dev-tokens.css)
│   └── mobile/               # Ứng dụng Di động Client & Bảo vệ trực chốt (Flutter 3.24)
│       ├── Dockerfile        # Build release APK
│       ├── Dockerfile.web    # Build Flutter Web phục vụ qua Nginx
│       └── package.json      # Script wrapper tích hợp luồng lệnh Turborepo
└── packages/
    ├── ui/                   # Thư viện React UI Component dùng chung (@repo/ui — CSS Modules + --comp-*)
    ├── eslint-config/        # Bộ cấu hình ESLint chuẩn hóa (@repo/eslint-config)
    └── typescript-config/    # Bộ cấu hình TypeScript kế thừa (@repo/typescript-config)
```

---

## 🛠️ Hướng Dẫn Phát Triển

### 1. Cài đặt Dependencies
Từ thư mục `frontend/`:
```bash
npm install
```

### 2. Đồng Bộ Design Tokens & Assets
Khi chỉnh sửa JSON trong `tokens/` hoặc file gốc trong `assets/`, chạy từ thư mục `frontend/`:
```bash
# Biên dịch Design Tokens + đồng bộ toàn bộ assets
npm run design:sync

# Hoặc chạy riêng lẻ từng bước:
npm run tokens:build   # Chỉ biên dịch tokens/*.json -> apps/web/src/generated/
npm run assets:sync    # Chỉ đồng bộ assets/ -> apps/web/public/
```

### 3. Chạy Môi Trường Dev Toàn Bộ Ứng Dụng
```bash
npm run dev
```
Hoặc chỉ chạy riêng ứng dụng Web:
```bash
npm run dev --filter=web
```

### 4. Build Toàn Bộ
```bash
npm run build
```

### 5. Kiểm Tra Toàn Bộ Pipeline CI Tại Local
```bash
npm run ci             # Chạy trọn bộ 5 gate giống CI: lint -> typecheck -> test -> build -> test:ui

# Hoặc chạy từng bước lẻ:
npm run lint           # ESLint (@repo/ui + web), Stylelint (.stylelintrc.cjs) và kiểm tra tokens (--strict-p0)
npm run lint:css       # Chỉ chạy Stylelint trên apps/web/src và packages/ui/src
npm run tokens:check   # Kiểm tra drift tokens (--check), var(--...) và token purpose P0
npm run tokens:purpose # Báo cáo đầy đủ Token Purpose Check (TC1–TC4) qua PostCSS AST
npm run typecheck      # Kiểm tra TypeScript strict (tsc --noEmit) cho @repo/ui và web
npm test               # Chạy Vitest + Testing Library unit/component tests (kèm test:coverage)
npm run test:ui        # Chạy Playwright layout smoke + @axe-core/playwright WCAG AA
```

> **Tài liệu chi tiết:** Xem [docs/ci-deployment-flow.md](./docs/ci-deployment-flow.md) để nắm đầy đủ luồng **Push/PR → CI (3 jobs / 5 gates) → Deploy (Vercel / Docker)**.
>
> **Trang hỗ trợ Dev UI:**
> - `/dev/tokens`: Bảng tra cứu 3 tầng Design Tokens (chỉ dành cho Desktop).
> - `/dev/components`: Component Workbench cho `@repo/ui` — hỗ trợ đổi độ rộng khung xem (`360px`/`768px`/`1024px`/`Full`), Sáng/Tối, **Stress Mode** và bảng **Token Purpose Check** (`TC1–TC4`, đồng bộ từ `npm run tokens:purpose`).
>
> Lần đầu chạy `npm run test:ui` trên máy mới, cài trình duyệt Chromium bằng:
> ```bash
> npx --workspace=web playwright install chromium
> ```

---

## 🚀 Deploy Lên Vercel

Cấu hình monorepo (`framework`, `installCommand`, `buildCommand`, `ignoreCommand`) đã được khai báo sẵn trong `apps/web/vercel.json`.

Trên **Vercel Project Settings**, chỉ cần thiết lập thêm:
- **Root Directory**: `frontend/apps/web`
- **Include source files outside the Root Directory in the Build Step**: **Enabled** *(Settings → General → Root Directory)*
- **Node.js Version**: `22.x` *(hoặc `20.x`)*
- **Environment Variables**: `NEXT_PUBLIC_API_URL` *(URL backend khi kết nối API)*

