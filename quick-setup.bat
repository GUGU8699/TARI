@echo off
echo 🔑 Cursor API 키를 TRAI 여행 플래너에 연결합니다
echo.

REM Node.js 확인
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js가 설치되어 있지 않습니다.
    echo https://nodejs.org 에서 Node.js를 설치해주세요.
    pause
    exit /b 1
)

echo ✅ Node.js 확인 완료
echo.

echo 📋 Cursor에서 API 키 복사 방법:
echo    1. Cursor에서 Ctrl+, (설정 열기)
echo    2. "openai" 검색  
echo    3. "OpenAI API Key" 항목의 값 복사
echo.

REM API 키 설정 스크립트 실행
node setup-api-key.js

echo.
echo 🎉 설정 완료! 이제 여행 플래너를 실행하세요:
echo    start.bat 더블클릭 또는 node simple-server.js
echo.
pause