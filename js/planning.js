// 여행 계획 관련 전역 변수
let currentStep = 1;
let selectedDestination = '';
let travelData = {
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
    interests: [],
    accommodation: '',
    transportation: ''
};

// 모달 열기 함수
function openPlanModal() {
    const modal = document.getElementById('planModal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // 배경 스크롤 방지
    
    // 첫 번째 단계 활성화
    showStep(1);
    
    // 모달 외부 클릭 시 닫기
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closePlanModal();
        }
    });
}

// 모달 닫기 함수
function closePlanModal() {
    const modal = document.getElementById('planModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto'; // 배경 스크롤 복원
    
    // 모달 상태 초기화
    resetModal();
}

// 모달 상태 초기화
function resetModal() {
    currentStep = 1;
    selectedDestination = '';
    travelData = {
        destination: '',
        startDate: '',
        endDate: '',
        budget: '',
        interests: [],
        accommodation: '',
        transportation: ''
    };
    
    // 폼 필드 초기화
    const formInputs = document.querySelectorAll('#planModal input, #planModal select');
    formInputs.forEach(input => {
        if (input.type === 'checkbox') {
            input.checked = false;
        } else {
            input.value = '';
        }
    });
    
    // 입력 필드 초기화
    const destinationInput = document.getElementById('destinationInput');
    const customRequirements = document.getElementById('customRequirements');
    if (destinationInput) {
        destinationInput.value = '';
    }
    if (customRequirements) {
        customRequirements.value = '';
    }
    
    showStep(1);
}

// 단계 표시 함수
function showStep(stepNumber) {
    const steps = document.querySelectorAll('.step');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    // 모든 단계 숨기기
    steps.forEach(step => step.classList.remove('active'));
    
    // 현재 단계 활성화
    const currentStepElement = document.getElementById(`step${stepNumber}`);
    if (currentStepElement) {
        currentStepElement.classList.add('active');
    }
    
    // 버튼 상태 업데이트
    if (stepNumber === 1) {
        prevBtn.style.display = 'none';
        nextBtn.textContent = '다음';
    } else if (stepNumber === 2) {
        prevBtn.style.display = 'inline-flex';
        nextBtn.textContent = 'AI 계획 생성';
    } else if (stepNumber === 3) {
        prevBtn.style.display = 'inline-flex';
        nextBtn.textContent = '계획 완료';
        nextBtn.disabled = true;
    }
    
    currentStep = stepNumber;
}

// 다음 단계로 이동
function nextStep() {
    if (currentStep === 1) {
        if (validateStep1()) {
            showStep(2);
        }
    } else if (currentStep === 2) {
        if (validateStep2()) {
            showStep(3);
            generateAIPlan();
        }
    } else if (currentStep === 3) {
        // 계획 완료 처리
        completePlan();
    }
}

// 이전 단계로 이동
function prevStep() {
    if (currentStep > 1) {
        showStep(currentStep - 1);
    }
}

// 1단계 유효성 검사
function validateStep1() {
    const destinationInput = document.getElementById('destinationInput');
    const customRequirements = document.getElementById('customRequirements');
    
    if (!destinationInput || !destinationInput.value.trim()) {
        showNotification('여행하고 싶은 도시/국가를 입력해주세요.', 'error');
        return false;
    }
    
    travelData.destination = destinationInput.value.trim();
    travelData.customRequirements = customRequirements ? customRequirements.value.trim() : '';
    
    return true;
}

// 2단계 유효성 검사
function validateStep2() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const budget = document.getElementById('budget').value;
    const accommodation = document.getElementById('accommodation').value;
    const transportation = document.getElementById('transportation').value;
    
    if (!startDate || !endDate) {
        showNotification('여행 기간을 선택해주세요.', 'error');
        return false;
    }
    
    if (!budget) {
        showNotification('예산 범위를 선택해주세요.', 'error');
        return false;
    }
    
    if (!accommodation) {
        showNotification('숙박 스타일을 선택해주세요.', 'error');
        return false;
    }
    
    if (!transportation) {
        showNotification('이동 수단을 선택해주세요.', 'error');
        return false;
    }
    
    // 선택된 관심사 확인
    const selectedInterests = document.querySelectorAll('.style-option input[type="checkbox"]:checked');
    if (selectedInterests.length === 0) {
        showNotification('최소 하나의 여행 스타일을 선택해주세요.', 'error');
        return false;
    }
    
    // 데이터 저장
    travelData.startDate = startDate;
    travelData.endDate = endDate;
    travelData.budget = budget;
    travelData.accommodation = accommodation;
    travelData.transportation = transportation;
    travelData.interests = Array.from(selectedInterests).map(cb => cb.value);
    
    return true;
}

// 여행지 선택 함수
function selectDestination(destination) {
    selectedDestination = destination;
    
    // 선택된 여행지 시각적 표시
    const destinationCards = document.querySelectorAll('.destination-card');
    destinationCards.forEach(card => {
        card.style.border = '2px solid transparent';
        const cardTitle = card.querySelector('h5').textContent;
        if (cardTitle === destination) {
            card.style.border = '2px solid #007bff';
            card.style.transform = 'scale(1.05)';
        }
    });
    
    // 여행지 입력 필드 업데이트
    const destinationInput = document.getElementById('destinationInput');
    if (destinationInput) {
        destinationInput.value = destination;
        // 즉시 분석 실행
        analyzeDestination(destination);
    }
    
    showNotification(`${destination} 여행지가 선택되었습니다!`, 'success');
}

// 여행지 분석 함수
let analysisTimeout;
async function analyzeDestination(destination) {
    // 기존 타이머 제거
    if (analysisTimeout) {
        clearTimeout(analysisTimeout);
    }
    
    const analysisDiv = document.getElementById('destinationAnalysis');
    const resultDiv = document.getElementById('analysisResult');
    
    if (!destination || destination.length < 2) {
        analysisDiv.style.display = 'none';
        return;
    }
    
    // 500ms 후에 분석 실행 (타이핑 완료 대기)
    analysisTimeout = setTimeout(async () => {
        analysisDiv.style.display = 'block';
        resultDiv.innerHTML = '<div class="loading">🔍 여행지 정보를 분석하고 있습니다...</div>';
        
        try {
            const analysis = await getDestinationAnalysis(destination);
            resultDiv.innerHTML = analysis;
        } catch (error) {
            console.error('여행지 분석 오류:', error);
            resultDiv.innerHTML = `
                <div class="error">
                    <p>여행지 정보를 가져오는 중 오류가 발생했습니다.</p>
                    <p><small>${error.message}</small></p>
                </div>
            `;
        }
    }, 500);
}

// GPT를 통한 여행지 분석
async function getDestinationAnalysis(destination) {
    const prompt = `다음 여행지에 대한 간단한 정보를 제공해주세요: ${destination}

다음 형식으로 응답해주세요:
- 🌡️ 기후: 
- 🏛️ 주요 관광지: 
- 🍽️ 대표 음식: 
- 💰 예상 경비: 
- ✈️ 추천 여행 기간: 
- 💡 여행 팁: 

간결하고 실용적인 정보로 작성해주세요.`;

    try {
        const response = await fetch(CONFIG.CHATGPT.DIRECT_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${CONFIG.CHATGPT.API_KEY}`
            },
            mode: 'cors',
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: '당신은 여행 전문가입니다. 여행지에 대한 핵심 정보를 간결하고 유용하게 제공해주세요.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 500
            })
        });

        if (!response.ok) {
            throw new Error(`API 오류: ${response.status}`);
        }

        const data = await response.json();
        const analysisText = data.choices[0].message.content;
        
        return `<div class="analysis-text">${analysisText.replace(/\n/g, '<br>')}</div>`;
        
    } catch (error) {
        console.error('GPT 분석 오류:', error);
        
        // API 실패 시 기본 정보 제공
        const defaultInfo = getDefaultDestinationInfo(destination);
        return defaultInfo;
    }
}

// 기본 여행지 정보 (API 실패 시)
function getDefaultDestinationInfo(destination) {
    const defaultData = {
        '도쿄': {
            climate: '온대 기후, 4계절 뚜렷',
            attractions: '도쿄타워, 스카이트리, 센소지, 시부야 교차로',
            food: '스시, 라멘, 텐푸라, 야키토리',
            budget: '1일 15-20만원 (중급)',
            duration: '3-5일',
            tips: '지하철 패스 구매, 현금 준비 필수'
        },
        '파리': {
            climate: '온대 해양성 기후',
            attractions: '에펠탑, 루브르, 노트르담, 샹젤리제',
            food: '크루아상, 마카롱, 에스카르고, 와인',
            budget: '1일 20-25만원 (중급)',
            duration: '4-6일',
            tips: '박물관 패스 추천, 팁 문화 주의'
        },
        '뉴욕': {
            climate: '습윤 대륙성 기후',
            attractions: '자유의 여신상, 타임스퀘어, 센트럴파크',
            food: '핫도그, 피자, 베이글, 스테이크',
            budget: '1일 25-30만원 (중급)',
            duration: '4-7일',
            tips: '메트로카드 구매, 팁 20% 필수'
        }
    };
    
    const info = defaultData[destination] || {
        climate: '정보 없음',
        attractions: '현지에서 확인 필요',
        food: '현지 특색 음식 탐방',
        budget: '예산 계획 필요',
        duration: '3-5일 추천',
        tips: '사전 정보 수집 권장'
    };
    
    return `
        <div class="analysis-text">
            🌡️ 기후: ${info.climate}<br>
            🏛️ 주요 관광지: ${info.attractions}<br>
            🍽️ 대표 음식: ${info.food}<br>
            💰 예상 경비: ${info.budget}<br>
            ✈️ 추천 여행 기간: ${info.duration}<br>
            💡 여행 팁: ${info.tips}
        </div>
    `;
}

// AI 계획 생성 함수
function generateAIPlan() {
    const aiGenerating = document.querySelector('.ai-generating');
    
    // 인라인 UI(모달 없음)에서는 바로 일정 생성만 수행
    if (!aiGenerating) {
        generateSchedule().catch((error) => {
            console.error('일정 생성 실패:', error);
        });
        return;
    }
    
    const loadingTexts = [
        `${travelData.destination} 정보를 분석하고 있습니다...`,
        'ChatGPT가 최적의 루트를 설계하고 있습니다...',
        '예산에 맞는 옵션을 찾고 있습니다...',
        '개인화된 추천을 생성하고 있습니다...',
        '최종 계획을 완성하고 있습니다...'
    ];
    
    let textIndex = 0;
    const loadingText = aiGenerating.querySelector('p');
    
    const textInterval = setInterval(() => {
        if (textIndex < loadingTexts.length) {
            if (loadingText) loadingText.textContent = loadingTexts[textIndex];
            textIndex++;
        } else {
            clearInterval(textInterval);
        }
    }, 2000);
    
    generateSchedule().then(() => {
        clearInterval(textInterval);
        completeAIGeneration();
    }).catch((error) => {
        clearInterval(textInterval);
        console.error('일정 생성 실패:', error);
        completeAIGeneration();
    });
}

// AI 생성 완료 처리
function completeAIGeneration() {
    const aiGenerating = document.querySelector('.ai-generating');
    const nextBtn = document.getElementById('nextBtn');

    // 일정 렌더링 과정에서 모달 내용이 교체되면 해당 요소들이 없을 수 있으므로 안전 처리
    if (aiGenerating) {
        aiGenerating.innerHTML = `
            <div class="loading-animation">
                <div class="ai-robot" style="color: #28a745;">
                    <i class="fas fa-check-circle"></i>
                </div>
            </div>
            <h4>AI 여행 계획이 완성되었습니다!</h4>
            <p>개인화된 여행 계획을 확인해보세요</p>
        `;
    }

    if (nextBtn) {
        nextBtn.disabled = false;
        nextBtn.textContent = '계획 확인하기';
    }

    showNotification('AI 여행 계획이 성공적으로 생성되었습니다!', 'success');
}

// 계획 완료 처리
function completePlan() {
    // 상세 일정 생성 시작
    generateSchedule();
}

// 날짜 포맷팅
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// 예산 텍스트 변환
function getBudgetText(budget) {
    const budgetMap = {
        'low': '저예산 (50만원 이하)',
        'medium': '중간예산 (50-150만원)',
        'high': '고예산 (150만원 이상)'
    };
    return budgetMap[budget] || budget;
}

// 관심사 텍스트 변환
function getInterestText(interest) {
    const interestMap = {
        'culture': '문화/역사',
        'food': '음식/맛집',
        'nature': '자연/풍경',
        'shopping': '쇼핑',
        'adventure': '액티비티',
        'relax': '휴양'
    };
    return interestMap[interest] || interest;
}

// 계획 다운로드
function downloadPlan() {
    const planData = {
        destination: travelData.destination,
        period: `${travelData.startDate} ~ ${travelData.endDate}`,
        budget: getBudgetText(travelData.budget),
        interests: travelData.interests.map(interest => getInterestText(interest)),
        accommodation: travelData.accommodation,
        transportation: travelData.transportation,
        generatedAt: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(planData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${travelData.destination}_여행계획.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    showNotification('여행 계획이 다운로드되었습니다!', 'success');
}

// 계획 공유
function sharePlan() {
    const shareText = `TRAI AI가 설계한 ${travelData.destination} 여행 계획을 확인해보세요!`;
    const shareUrl = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: 'TRAI 여행 계획',
            text: shareText,
            url: shareUrl
        });
    } else {
        // 클립보드에 복사
        navigator.clipboard.writeText(`${shareText}\n${shareUrl}`).then(() => {
            showNotification('링크가 클립보드에 복사되었습니다!', 'success');
        });
    }
}

// 알림 표시 함수
function showNotification(message, type = 'info') {
    // 기존 알림 제거
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // 새 알림 생성
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // 스타일 적용
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 1rem;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // 5초 후 자동 제거
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// 알림 아이콘 반환
function getNotificationIcon(type) {
    const icons = {
        'success': 'fa-check-circle',
        'error': 'fa-exclamation-circle',
        'warning': 'fa-exclamation-triangle',
        'info': 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

// 알림 색상 반환
function getNotificationColor(type) {
    const colors = {
        'success': '#28a745',
        'error': '#dc3545',
        'warning': '#ffc107',
        'info': '#007bff'
    };
    return colors[type] || colors.info;
}

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .plan-result {
        text-align: center;
        padding: 2rem 0;
    }
    
    .result-header h3 {
        color: #333;
        margin-bottom: 0.5rem;
        font-size: 1.8rem;
    }
    
    .result-header p {
        color: #666;
        margin-bottom: 2rem;
    }
    
    .plan-summary {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
    }
    
    .summary-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        background: #f8f9fa;
        border-radius: 10px;
        text-align: left;
    }
    
    .summary-item i {
        font-size: 1.5rem;
        color: #007bff;
        width: 30px;
    }
    
    .summary-item strong {
        display: block;
        color: #333;
        margin-bottom: 0.25rem;
    }
    
    .summary-item p {
        margin: 0;
        color: #666;
        font-size: 0.9rem;
    }
    
    .plan-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 0;
        font-size: 1rem;
    }
    
    .notification-close:hover {
        opacity: 0.8;
    }
`;
document.head.appendChild(style); 