// Cursor API 키를 여행 플래너에 연결하는 스크립트

console.log('🔑 Cursor API 키를 여행 플래너에 연결합니다...');
console.log('');

// Cursor 설정에서 API 키 가져오기 (수동으로 복사 필요)
console.log('📋 다음 단계를 따라주세요:');
console.log('');
console.log('1. Cursor에서 Ctrl+, (설정 열기)');
console.log('2. "openai" 검색');
console.log('3. API Key 값 복사');
console.log('4. 아래 prompt에 붙여넣기');
console.log('');

const readline = require('readline');
const fs = require('fs');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('🔑 Cursor에서 복사한 OpenAI API 키를 붙여넣어주세요: ', (apiKey) => {
    if (!apiKey || !apiKey.startsWith('sk-')) {
        console.log('❌ 유효하지 않은 API 키입니다. sk-로 시작하는 키를 입력해주세요.');
        rl.close();
        return;
    }
    
    // config.js 파일 읽기
    let configContent;
    try {
        configContent = fs.readFileSync('config.js', 'utf8');
    } catch (error) {
        console.log('❌ config.js 파일을 찾을 수 없습니다.');
        rl.close();
        return;
    }
    
    // API 키 교체
    const oldApiKeyPattern = /API_KEY: '[^']*'/;
    const newConfigContent = configContent.replace(oldApiKeyPattern, `API_KEY: '${apiKey}'`);
    
    // 파일 저장
    try {
        fs.writeFileSync('config.js', newConfigContent);
        console.log('✅ API 키가 성공적으로 설정되었습니다!');
        console.log('');
        console.log('🚀 이제 여행 플래너를 실행해보세요:');
        console.log('   1. start.bat 더블클릭');
        console.log('   2. 브라우저에서 http://localhost:8000 접속');
        console.log('   3. 여행지 입력하여 AI 분석 확인');
        console.log('');
    } catch (error) {
        console.log('❌ 파일 저장 중 오류가 발생했습니다:', error.message);
    }
    
    rl.close();
});