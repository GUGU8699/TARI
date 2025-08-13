// TRAI AI 여행 플래너 설정 파일
const CONFIG = {
    // ChatGPT API 설정
    CHATGPT: {
		API_KEY: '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',
        API_URL: '/api/generate-schedule', // 서버 프록시를 통한 호출
        DIRECT_API_URL: 'https://api.openai.com/v1/chat/completions', // 직접 호출용
        MODEL: 'gpt-4o-mini',
        MAX_TOKENS: 3000,
        TEMPERATURE: 0.7
    },
    
    // 지도 API 설정 (Google Maps)
    MAPS: {
        API_KEY: 'your-google-maps-api-key-here', // 실제 API 키로 교체 필요
        DEFAULT_CENTER: { lat: 35.6762, lng: 139.6503 }, // 도쿄 중심
        DEFAULT_ZOOM: 12
    },
    
    // 여행지별 기본 좌표
    DESTINATIONS: {
        '도쿄': { lat: 35.6762, lng: 139.6503 },
        '파리': { lat: 48.8566, lng: 2.3522 },
        '뉴욕': { lat: 40.7128, lng: -74.0060 },
        '방콕': { lat: 13.7563, lng: 100.5018 },
        '로마': { lat: 41.9028, lng: 12.4964 },
        '시드니': { lat: -33.8688, lng: 151.2093 }
    },
    
    // 관광지 데이터베이스
    ATTRACTIONS: {
        '도쿄': {
            culture: [
                {
                    name: '도쿄 국립박물관',
                    description: '일본의 역사와 문화를 한눈에 볼 수 있는 박물관',
                    location: '우에노',
                    cost: '1,000엔',
                    coordinates: { lat: 35.7189, lng: 139.7756 },
                    visitDuration: '2시간',
                    bestTime: '오전',
                    tips: '월요일 휴관, 사전 예약 권장'
                },
                {
                    name: '센소지',
                    description: '도쿄에서 가장 오래된 사원',
                    location: '아사쿠사',
                    cost: '무료',
                    coordinates: { lat: 35.7148, lng: 139.7967 },
                    visitDuration: '1.5시간',
                    bestTime: '오전',
                    tips: '이른 아침이 가장 한적함'
                },
                {
                    name: '메이지 신궁',
                    description: '도쿄 중심부의 평화로운 신사',
                    location: '하라주쿠',
                    cost: '무료',
                    coordinates: { lat: 35.6702, lng: 139.7016 },
                    visitDuration: '1시간',
                    bestTime: '오전',
                    tips: '신년에는 매우 혼잡함'
                }
            ],
            food: [
                {
                    name: '츠키지 외부시장',
                    description: '신선한 해산물과 일본 전통 음식을 즐길 수 있는 시장',
                    location: '츠키지',
                    cost: '5,000엔',
                    coordinates: { lat: 35.6654, lng: 139.7704 },
                    visitDuration: '2시간',
                    bestTime: '오전',
                    tips: '이른 아침에 방문하면 신선한 해산물을 구매할 수 있음'
                },
                {
                    name: '라멘 거리',
                    description: '다양한 라멘을 맛볼 수 있는 거리',
                    location: '신주쿠',
                    cost: '1,200엔',
                    coordinates: { lat: 35.6895, lng: 139.6917 },
                    visitDuration: '1시간',
                    bestTime: '점심/저녁',
                    tips: '점심시간에는 줄이 길 수 있음'
                },
                {
                    name: '스시로',
                    description: '고급 스시 레스토랑',
                    location: '긴자',
                    cost: '15,000엔',
                    coordinates: { lat: 35.6714, lng: 139.7673 },
                    visitDuration: '1.5시간',
                    bestTime: '저녁',
                    tips: '사전 예약 필수'
                }
            ],
            shopping: [
                {
                    name: '시부야 109',
                    description: '젊은이들의 쇼핑 명소',
                    location: '시부야',
                    cost: '0원',
                    coordinates: { lat: 35.6591, lng: 139.7034 },
                    visitDuration: '2시간',
                    bestTime: '오후',
                    tips: '10층까지 다양한 매장이 있음'
                },
                {
                    name: '하라주쿠',
                    description: '일본의 트렌디한 쇼핑 거리',
                    location: '하라주쿠',
                    cost: '0원',
                    coordinates: { lat: 35.6702, lng: 139.7016 },
                    visitDuration: '3시간',
                    bestTime: '오후',
                    tips: '일요일 오후가 가장 활기참'
                },
                {
                    name: '긴자',
                    description: '고급 쇼핑과 엔터테인먼트',
                    location: '긴자',
                    cost: '0원',
                    coordinates: { lat: 35.6714, lng: 139.7673 },
                    visitDuration: '2시간',
                    bestTime: '오후/저녁',
                    tips: '고급 브랜드 매장이 많음'
                }
            ],
            nature: [
                {
                    name: '요요기 공원',
                    description: '도시 속 녹지 공간',
                    location: '시부야',
                    cost: '무료',
                    coordinates: { lat: 35.6714, lng: 139.6970 },
                    visitDuration: '1.5시간',
                    bestTime: '오전/오후',
                    tips: '벚꽃 시즌에는 매우 아름다움'
                },
                {
                    name: '우에노 공원',
                    description: '벚꽃 명소로 유명한 공원',
                    location: '우에노',
                    cost: '무료',
                    coordinates: { lat: 35.7148, lng: 139.7717 },
                    visitDuration: '2시간',
                    bestTime: '오전',
                    tips: '벚꽃 시즌(3-4월)에 방문하면 좋음'
                },
                {
                    name: '신주쿠 어번',
                    description: '도시 속 야생 동물원',
                    location: '신주쿠',
                    cost: '600엔',
                    coordinates: { lat: 35.6895, lng: 139.6917 },
                    visitDuration: '2시간',
                    bestTime: '오전',
                    tips: '동물들이 가장 활발한 시간'
                }
            ]
        }
    },
    
    // 예산별 추천 옵션
    BUDGET_OPTIONS: {
        low: {
            accommodation: ['호스텔', '게스트하우스', '캡슐호텔'],
            transportation: ['지하철', '버스', '도보'],
            food: ['편의점', '가정식', '라멘'],
            activities: ['무료 관광지', '공원', '시장']
        },
        medium: {
            accommodation: ['비즈니스 호텔', '에어비앤비'],
            transportation: ['지하철', '버스', '택시'],
            food: ['일반 레스토랑', '패밀리 레스토랑'],
            activities: ['박물관', '테마파크', '쇼핑']
        },
        high: {
            accommodation: ['고급 호텔', '리조트'],
            transportation: ['전용 차량', '헬리콥터'],
            food: ['고급 레스토랑', '미슐랭 스타'],
            activities: ['프라이빗 투어', '고급 쇼핑']
        }
    },
    
    // 계절별 추천
    SEASONAL_RECOMMENDATIONS: {
        spring: ['벚꽃 감상', '봄 축제', '야외 활동'],
        summer: ['여름 축제', '해변', '수영'],
        autumn: ['단풍 감상', '가을 축제', '트레킹'],
        winter: ['온천', '스키', '겨울 축제']
    },
    
    // 앱 설정
    APP: {
        name: 'TRAI',
        version: '2.0.0',
        debug: false,
        language: 'ko',
        currency: 'KRW',
        timezone: 'Asia/Seoul'
    }
};

// 설정 유효성 검사
function validateConfig() {
    const requiredKeys = ['CHATGPT.API_KEY'];
    const missingKeys = [];
    
    requiredKeys.forEach(key => {
        const keys = key.split('.');
        let value = CONFIG;
        keys.forEach(k => {
            value = value[k];
        });
        
        if (!value || value === 'your-openai-api-key-here') {
            missingKeys.push(key);
        }
    });
    
    if (missingKeys.length > 0) {
        console.warn('⚠️ 다음 설정이 필요합니다:', missingKeys);
        console.warn('config.js 파일에서 API 키를 설정해주세요.');
        return false;
    }
    
    return true;
}

// 설정 내보내기
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, validateConfig };
} 