<#
.SYNOPSIS
    Script điều khiển Docker cho dự án Security Gate (SEP490).
.DESCRIPTION
    Hỗ trợ chạy nhanh các tác vụ Docker Compose trên Windows PowerShell.
.EXAMPLE
    .\docker-manage.ps1 up          # Bật toàn bộ hệ thống
    .\docker-manage.ps1 infra       # Chỉ bật Postgres + Redis phục vụ dev local
    .\docker-manage.ps1 down        # Tắt toàn bộ
    .\docker-manage.ps1 build       # Build lại và bật
    .\docker-manage.ps1 logs        # Xem log tất cả
    .\docker-manage.ps1 psql        # Mở psql console
    .\docker-manage.ps1 redis       # Mở redis-cli console
#>

param (
    [Parameter(Position = 0)]
    [ValidateSet("up", "infra", "down", "restart", "build", "rebuild-be", "rebuild-web", "logs", "logs-be", "ps", "psql", "redis", "clean", "help")]
    [string]$Action = "help"
)

switch ($Action) {
    "up" {
        Write-Host "🚀 Đang khởi động toàn bộ hệ thống Security Gate (Postgres, Redis, Backend, Web)..." -ForegroundColor Cyan
        docker compose up -d
        docker compose ps
    }
    "infra" {
        Write-Host "📦 Đang khởi động hạ tầng phục vụ Dev Local (PostgreSQL 5432 & Redis 6379)..." -ForegroundColor Green
        docker compose up -d postgres redis
        docker compose ps
    }
    "down" {
        Write-Host "🛑 Đang dừng toàn bộ các container..." -ForegroundColor Yellow
        docker compose down
    }
    "restart" {
        Write-Host "🔄 Đang khởi động lại hệ thống..." -ForegroundColor Cyan
        docker compose restart
    }
    "build" {
        Write-Host "🔨 Đang biên dịch lại toàn bộ Images và khởi chạy..." -ForegroundColor Magenta
        docker compose up -d --build
        docker compose ps
    }
    "rebuild-be" {
        Write-Host "🔨 Đang biên dịch lại Backend Spring Boot..." -ForegroundColor Magenta
        docker compose up -d --build backend
    }
    "rebuild-web" {
        Write-Host "🔨 Đang biên dịch lại Frontend Next.js..." -ForegroundColor Magenta
        docker compose up -d --build web
    }
    "logs" {
        Write-Host "📋 Đang theo dõi log toàn bộ hệ thống (Ctrl + C để thoát)..." -ForegroundColor Gray
        docker compose logs -f
    }
    "logs-be" {
        Write-Host "📋 Đang theo dõi log Backend Spring Boot (Ctrl + C để thoát)..." -ForegroundColor Gray
        docker compose logs -f backend
    }
    "ps" {
        docker compose ps
    }
    "psql" {
        Write-Host "🐘 Đang kết nối vào PostgreSQL CLI (gõ \q để thoát)..." -ForegroundColor Green
        docker exec -it sep-postgres psql -U postgres -d securitygate_db
    }
    "redis" {
        Write-Host "⚡ Đang kết nối vào Redis CLI (gõ exit để thoát)..." -ForegroundColor Red
        docker exec -it sep-redis redis-cli
    }
    "clean" {
        $confirm = Read-Host "⚠️ CẢNH BÁO: Thao tác này sẽ xóa sạch dữ liệu trong Database và Redis Volume. Bạn có chắc không? (y/N)"
        if ($confirm -eq "y" -or $confirm -eq "Y") {
            docker compose down -v
            Write-Host "✅ Đã dọn dẹp sạch toàn bộ container và volume!" -ForegroundColor Green
        } else {
            Write-Host "Đã hủy thao tác." -ForegroundColor Yellow
        }
    }
    Default {
        Write-Host "==========================================================" -ForegroundColor Cyan
        Write-Host " 🛡️ SECURITY GATE - DOCKER CLI HELPER" -ForegroundColor Cyan
        Write-Host "==========================================================" -ForegroundColor Cyan
        Write-Host "Cú pháp: .\docker-manage.ps1 <lệnh>"
        Write-Host ""
        Write-Host "  infra        : Chỉ bật Postgres + Redis (Khuyên dùng khi dev máy thật)" -ForegroundColor Green
        Write-Host "  up           : Bật toàn bộ hệ thống (Postgres, Redis, BE, FE)" -ForegroundColor Cyan
        Write-Host "  down         : Tắt toàn bộ container" -ForegroundColor Yellow
        Write-Host "  build        : Build lại toàn bộ và khởi chạy" -ForegroundColor Magenta
        Write-Host "  rebuild-be   : Chỉ build lại Backend Spring Boot"
        Write-Host "  rebuild-web  : Chỉ build lại Frontend Web Next.js"
        Write-Host "  logs         : Xem log tất cả các container"
        Write-Host "  logs-be      : Xem log riêng của Backend"
        Write-Host "  ps           : Kiểm tra trạng thái các container"
        Write-Host "  psql         : Mở dòng lệnh truy vấn PostgreSQL"
        Write-Host "  redis        : Mở dòng lệnh Redis CLI"
        Write-Host "  clean        : Xóa toàn bộ container và dữ liệu DB (Reset trắng)" -ForegroundColor Red
        Write-Host "=========================================================="
    }
}
