@echo off
setlocal

set ACTION=%1

if "%ACTION%"=="" goto help
if "%ACTION%"=="help" goto help
if "%ACTION%"=="up" goto up
if "%ACTION%"=="infra" goto infra
if "%ACTION%"=="down" goto down
if "%ACTION%"=="build" goto build
if "%ACTION%"=="rebuild-be" goto rebuild_be
if "%ACTION%"=="rebuild-web" goto rebuild_web
if "%ACTION%"=="logs" goto logs
if "%ACTION%"=="logs-be" goto logs_be
if "%ACTION%"=="ps" goto ps
if "%ACTION%"=="psql" goto psql
if "%ACTION%"=="redis" goto redis
if "%ACTION%"=="clean" goto clean

:up
echo [Docker] Dang khoi dong toan bo he thong...
docker compose up -d
docker compose ps
goto end

:infra
echo [Docker] Dang bat ha tang Postgres (5432) va Redis (6379)...
docker compose up -d postgres redis
docker compose ps
goto end

:down
echo [Docker] Dang dung toan bo container...
docker compose down
goto end

:build
echo [Docker] Dang build lai toan bo images...
docker compose up -d --build
docker compose ps
goto end

:rebuild_be
echo [Docker] Dang build lai Backend Spring Boot...
docker compose up -d --build backend
goto end

:rebuild_web
echo [Docker] Dang build lai Frontend Next.js...
docker compose up -d --build web
goto end

:logs
docker compose logs -f
goto end

:logs_be
docker compose logs -f backend
goto end

:ps
docker compose ps
goto end

:psql
echo [PostgreSQL] Dang ket noi vao psql... (Go \q de thoat)
docker exec -it sep-postgres psql -U postgres -d securitygate_db
goto end

:redis
echo [Redis] Dang ket noi vao redis-cli... (Go exit de thoat)
docker exec -it sep-redis redis-cli
goto end

:clean
echo [Canh bao] Thao tac nay se xoa toan bo Database & Volume!
set /p CONFIRM="Ban co chac chan muon xoa khong? (y/N): "
if /i "%CONFIRM%"=="y" (
    docker compose down -v
    echo Da don dep sach container va volume!
) else (
    echo Da huy thao tac.
)
goto end

:help
echo ========================================================
echo  SECURITY GATE - DOCKER HELPER SCRIPT
echo ========================================================
echo Cu phap: docker-manage.bat [action]
echo.
echo   infra       : Bat chi Postgres + Redis (dung khi dev may that)
echo   up          : Bat toan bo he thong (Postgres, Redis, BE, FE)
echo   down        : Tat toan bo
echo   build       : Build lai toan bo images va khoi chay
echo   rebuild-be  : Chi build lai Backend Spring Boot
echo   rebuild-web : Chi build lai Frontend Web Next.js
echo   logs        : Xem log tat ca
echo   logs-be     : Xem log Backend
echo   ps          : Kiem tra trang thai container
echo   psql        : Mo PostgreSQL CLI
echo   redis       : Mo Redis CLI
echo   clean       : Xoa sach container va du lieu volume
echo ========================================================

:end
endlocal
