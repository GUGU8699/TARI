# TRAI - AI 여행 플래너

![TRAI Logo](https://img.shields.io/badge/TRAI-AI%20Travel%20Planner-blue?style=for-the-badge&logo=plane)

TRAI는 AI 기술을 활용한 차세대 여행 플랫폼으로, 여행 계획 수립부터 현지 경험까지 전 과정을 지원하는 통합 서비스입니다.

## 🌟 주요 기능

### 🤖 AI 기반 맞춤형 여행 설계
- **개인화된 여행 루트 자동 생성**
- **사용자 선호도 기반 추천 시스템**
- **실시간 최적화 알고리즘**

### 🗺️ 여행지 선택 인터페이스
- **검색 기능**: 국가, 도시, 테마별 검색
- **추천 시스템**: 사용자 프로필 기반 여행지 추천
- **시각적 탐색**: 이미지 갤러리와 지도 기반 탐색

### 📊 AI 분석 엔진
- **입력 데이터 수집**:
  - 여행 기간 및 날짜
  - 예산 범위
  - 관심사 카테고리 (문화, 음식, 액티비티, 쇼핑 등)
  - 이동 수단 선호도
  - 숙박 스타일 선호도

### 🎯 루트 시각화 및 편집
- **지도 기반 시각화**:
  - 일자별 동선 표시
  - 장소 간 이동 경로 및 시간
  - 관광지 체류 시간 표시
- **일정 편집 기능**:
  - 드래그 앤 드롭으로 일정 수정
  - 장소 추가/삭제
  - 시간 조정
  - AI 재최적화 요청

### 🤖 ChatGPT API 연동
- **실시간 여행 정보**: ChatGPT API를 통한 최신 여행지 정보 제공
- **개인화된 일정**: 사용자 선호도 기반 맞춤형 일정 생성
- **상세한 추천**: 관광지, 맛집, 숙박, 교통 정보 제공
- **실용적인 팁**: 현지인만 아는 정보와 여행 팁 제공

### 📅 일정표 및 지도 네비게이션
- **상세 일정표**: 일자별, 시간별 상세한 여행 일정
- **지도 네비게이션**: 여행 루트를 지도에 시각화
- **실시간 편집**: 드래그 앤 드롭으로 일정 순서 변경
- **내보내기 기능**: 일정을 텍스트 파일로 다운로드

## 🚀 기술 스택

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **AI Integration**: OpenAI ChatGPT API
- **Design**: Glassmorphism, Modern UI/UX
- **Icons**: Font Awesome 6
- **Fonts**: Noto Sans KR (Google Fonts)
- **Responsive**: Mobile-first Design
- **Maps**: Google Maps API (준비됨)
- **Security**: API Key Management

## 📁 프로젝트 구조

```
TRAI/
├── index.html              # 메인 HTML 파일
├── config.js              # API 키 및 설정 파일
├── styles/
│   ├── main.css           # 메인 스타일시트
│   ├── components.css     # 컴포넌트별 스타일
│   └── schedule.css       # 일정표 및 지도 스타일
├── js/
│   ├── main.js           # 메인 JavaScript
│   ├── planning.js       # 여행 계획 관련 기능
│   └── schedule.js       # 일정표 및 ChatGPT API 연동
└── README.md             # 프로젝트 문서
```

## 🎨 디자인 특징

### Glassmorphism 디자인
- 반투명 배경과 블러 효과
- 현대적이고 세련된 UI
- 부드러운 애니메이션과 전환 효과

### 반응형 디자인
- 모바일, 태블릿, 데스크톱 최적화
- 터치 친화적 인터페이스
- 적응형 레이아웃

### 사용자 경험 (UX)
- 직관적인 네비게이션
- 단계별 진행 표시
- 실시간 피드백 시스템

## 🛠️ 설치 및 실행

### 1. 프로젝트 클론
```bash
git clone https://github.com/your-username/trai-travel-planner.git
cd trai-travel-planner
```

### 2. 로컬 서버 실행
```bash
# Python 3
python -m http.server 8000

# Node.js (http-server)
npx http-server

# PHP
php -S localhost:8000
```

### 3. 브라우저에서 접속
```
http://localhost:8000
```

## 🔒 보안

- **API 키 관리**: OpenAI API 키는 config.js 파일에서 관리됩니다
- **개발 환경**: 현재 개발용으로 API 키가 직접 설정되어 있습니다
- **운영 환경**: 실제 서비스에서는 서버 사이드에서 API 키를 관리하는 것을 권장합니다

## 📱 사용법

### 1. 여행 계획 시작
- 메인 페이지에서 "AI 여행 계획 시작" 버튼 클릭
- 또는 "여행지 둘러보기" 버튼으로 여행지 선택

### 2. 여행지 선택
- 검색창에 원하는 여행지 입력
- 인기 여행지 카드에서 선택
- 필터 기능으로 지역별 탐색

### 3. 여행 정보 입력
- 여행 기간 설정
- 예산 범위 선택
- 관심사 카테고리 선택
- 숙박 및 이동 수단 선택

### 4. AI 계획 생성
- 입력된 정보를 바탕으로 AI가 최적의 계획 생성
- 실시간 진행 상황 확인
- ChatGPT API를 통한 상세한 여행 정보 제공

### 5. 일정표 및 지도 확인
- 일자별 상세한 여행 일정표 확인
- 지도에서 여행 루트 시각화
- 드래그 앤 드롭으로 일정 편집
- 일정 내보내기 및 공유

## 🎯 주요 기능 상세

### AI 여행 계획 생성
```javascript
// 여행 데이터 수집
const travelData = {
    destination: '도쿄',
    startDate: '2024-06-01',
    endDate: '2024-06-07',
    budget: 'medium',
    interests: ['culture', 'food', 'shopping'],
    accommodation: 'hotel',
    transportation: 'public'
};

// AI 계획 생성
generateAIPlan(travelData);
```

### 여행지 필터링
```javascript
// 지역별 필터
filterDestinations('asia'); // 아시아
filterDestinations('europe'); // 유럽
filterDestinations('america'); // 아메리카
```

### 반응형 네비게이션
```javascript
// 모바일 메뉴 토글
toggleMobileMenu();

// 스무스 스크롤
scrollToSection('destinations');
```

## 🔧 커스터마이징

### 색상 테마 변경
```css
:root {
    --primary-color: #007bff;
    --secondary-color: #6c757d;
    --accent-color: #ffd700;
    --background-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

### 애니메이션 속도 조정
```css
.animation-duration {
    transition-duration: 0.3s; /* 기본값 */
}
```

## 📊 성능 최적화

- **이미지 최적화**: WebP 포맷 사용
- **CSS 최적화**: Critical CSS 인라인
- **JavaScript 최적화**: 코드 분할 및 지연 로딩
- **캐싱**: 브라우저 캐시 활용

## 🌐 브라우저 지원

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 📞 연락처

- **프로젝트 링크**: [https://github.com/your-username/trai-travel-planner](https://github.com/your-username/trai-travel-planner)
- **이메일**: contact@trai.com
- **웹사이트**: [https://trai.com](https://trai.com)

## 🙏 감사의 말

- [Font Awesome](https://fontawesome.com/) - 아이콘 제공
- [Google Fonts](https://fonts.google.com/) - 폰트 제공
- [Unsplash](https://unsplash.com/) - 이미지 제공

---

**TRAI** - AI와 함께하는 완벽한 여행 🚀✈️ 