@echo off
echo 🚀 TRAI 여행 플래너 시작하는 중...
echo.

REM 스크립트 위치로 이동 (어디서 실행해도 프로젝트 폴더로 진입)
cd /d "%~dp0"

REM 현재 디렉토리 확인
echo 📁 현재 위치: %CD%
echo.

REM 필수 파일 확인
if not exist index.html (
    echo ❌ index.html 파일을 찾을 수 없습니다.
    echo 올바른 프로젝트 폴더에서 실행해주세요.
    pause
    exit /b 1
)

if not exist server.js (
    echo ❌ server.js 파일을 찾을 수 없습니다.
    echo 프로젝트가 손상되었을 수 있습니다.
    pause
    exit /b 1
)

echo ✅ 파일 확인 완료!
echo.

REM Node.js 확인
node --version >nul 2>&1
if not %errorlevel%==0 (
    echo ⚠️ Node.js가 설치되어 있지 않습니다.
    echo 설치 후 다시 실행해주세요: https://nodejs.org
    pause
    exit /b 1
)

REM 의존성 설치 (필요 시)
if exist package.json (
    echo 📦 필요한 의존성을 확인 중...
    npm install >nul 2>&1
)

REM 서버 시작 (프록시 + 정적 파일 제공)
echo 🚀 서버를 시작합니다...
echo 📱 브라우저에서 http://localhost:3000 접속
echo 🛑 서버 중지: Ctrl+C
echo.
node server.js