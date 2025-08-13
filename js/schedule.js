// ChatGPT API 설정 (config.js에서 가져옴)
const CHATGPT_API_KEY = CONFIG.CHATGPT.API_KEY;
const CHATGPT_API_URL = CONFIG.CHATGPT.API_URL; // 서버 프록시 사용

// 일정 데이터 구조
let scheduleData = {
    destination: '',
    startDate: '',
    endDate: '',
    days: [],
    mapMarkers: [],
    routePath: []
};

// 일정 생성 함수
async function generateSchedule() {
    const container = getPlanContainer();
    
    // 로딩 상태 표시
    if (container) {
        container.innerHTML = `
        <div class="schedule-loading">
            <i class="fas fa-route"></i>
            <h4>AI가 상세한 여행 일정을 생성하고 있습니다...</h4>
            <p>여행지 정보를 분석하고 최적의 루트를 설계하고 있습니다.</p>
        </div>
        `;
    }

    try {
        // ChatGPT API 호출
        const schedule = await generateScheduleWithChatGPT();
        
        // 일정 데이터 저장
        scheduleData = schedule;
        
        // 일정표와 지도 표시
        displayScheduleAndMap();
        
        showNotification('여행 일정이 성공적으로 생성되었습니다!', 'success');
        
    } catch (error) {
        console.error('일정 생성 오류:', error);
        showNotification('일정 생성 중 오류가 발생했습니다. 다시 시도해주세요.', 'error');
        
        // 에러 상태 표시
        if (container) {
            container.innerHTML = `
            <div class="schedule-loading">
                <i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i>
                <h4>일정 생성 실패</h4>
                <p>일시적인 오류가 발생했습니다. 다시 시도해주세요.</p>
                <button class="btn btn-primary" onclick="generateSchedule()">
                    <i class="fas fa-redo"></i>
                    다시 시도
                </button>
            </div>
            `;
        }
    }
}

// 결과 렌더 컨테이너 선택 (인라인 우선, 없으면 모달 바디)
function getPlanContainer() {
    return document.getElementById('planResult') || document.querySelector('.modal-body');
}

// ChatGPT API를 통한 일정 생성
async function generateScheduleWithChatGPT() {
    try {
        console.log('🚀 일정 생성 API 호출 시작...');
        console.log('API URL:', CHATGPT_API_URL);
        console.log('여행 데이터:', travelData);

        // 1) 프록시 서버를 통해 일정 생성 (가능하면 우선 사용)
        if (CHATGPT_API_URL === CONFIG.CHATGPT.API_URL) {
            try {
                const response = await fetch(CHATGPT_API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        destination: travelData.destination,
                        customRequirements: travelData.customRequirements || '',
                        startDate: travelData.startDate,
                        endDate: travelData.endDate,
                        budget: travelData.budget,
                        interests: travelData.interests
                    })
                });

                console.log('프록시 응답 상태:', response.status);

                if (response.ok) {
                    const schedule = await response.json();
                    console.log('✅ 프록시 일정 데이터 수신:', schedule);
                    return validateAndEnhanceSchedule(schedule);
                }

                // 프록시 실패 시 직접 호출로 폴백
                const errorData = await response.json().catch(() => ({}));
                console.warn('프록시 실패, 직접 호출로 폴백:', errorData);
            } catch (proxyError) {
                console.warn('프록시 네트워크 오류, 직접 호출로 폴백:', proxyError);
            }
        }

        // 2) 직접 OpenAI API 호출 (폴백)
        const prompt = createSchedulePrompt();
        const requestBody = {
            model: CONFIG.CHATGPT.MODEL,
            messages: [
                {
                    role: 'system',
                    content: `당신은 전문 여행 플래너입니다. 사용자가 입력한 여행지에 대해 정확하고 실용적인 여행 일정을 JSON 형식으로 제공해주세요.

반드시 다음 JSON 형식으로만 응답하고, 다른 설명은 포함하지 마세요:

{
    "destination": "여행지명",
    "startDate": "시작일",
    "endDate": "종료일",
    "days": [
        {
            "day": 1,
            "title": "첫째 날",
            "date": "YYYY-MM-DD",
            "items": [
                {
                    "type": "attraction",
                    "time": "09:00",
                    "title": "관광지명",
                    "description": "상세 설명",
                    "location": "정확한 위치",
                    "duration": "2시간",
                    "cost": "예상 비용",
                    "coordinates": {"lat": 위도, "lng": 경도}
                }
            ]
        }
    ]
}`
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: CONFIG.CHATGPT.TEMPERATURE,
            max_tokens: CONFIG.CHATGPT.MAX_TOKENS,
            response_format: { type: 'json_object' }
        };

        const response = await fetch(CONFIG.CHATGPT.DIRECT_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${CHATGPT_API_KEY}`
            },
            body: JSON.stringify(requestBody),
            mode: 'cors'
        });

        console.log('직접 호출 응답 상태:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('직접 호출 오류 상세:', errorData);
            throw new Error(`OpenAI API 오류: ${response.status} - ${errorData.error?.message || '알 수 없는 오류'}`);
        }

        const data = await response.json();
        const scheduleText = data.choices[0].message.content;
        const schedule = parseScheduleResponse(scheduleText);
        return validateAndEnhanceSchedule(schedule);

    } catch (error) {
        console.error('❌ 일정 생성 오류:', error);
        showNotification(`API 오류: ${error.message}`, 'error');
        showNotification('AI 서비스 연결에 실패하여 기본 일정을 생성합니다.', 'warning');
        return generateDefaultSchedule();
    }
}

// 일정 응답 파싱
function parseScheduleResponse(responseText) {
    try {
        // JSON 추출 시도 (```json으로 감싸진 경우 처리)
        let jsonText = responseText.trim();
        
        if (jsonText.includes('```json')) {
            const start = jsonText.indexOf('```json') + 7;
            const end = jsonText.lastIndexOf('```');
            jsonText = jsonText.substring(start, end).trim();
        } else if (jsonText.includes('```')) {
            const start = jsonText.indexOf('```') + 3;
            const end = jsonText.lastIndexOf('```');
            jsonText = jsonText.substring(start, end).trim();
        }
        
        return JSON.parse(jsonText);
    } catch (parseError) {
        console.error('JSON 파싱 오류:', parseError);
        console.log('원본 응답:', responseText);
        throw new Error('일정 데이터 형식이 올바르지 않습니다.');
    }
}

// 일정 데이터 검증 및 보완
function validateAndEnhanceSchedule(schedule) {
    if (!schedule || !schedule.days || !Array.isArray(schedule.days)) {
        throw new Error('일정 데이터가 올바르지 않습니다.');
    }
    
    // 누락된 좌표 보완
    schedule.days.forEach(day => {
        if (day.items) {
            day.items.forEach(item => {
                if (!item.coordinates) {
                    item.coordinates = CONFIG.DESTINATIONS[travelData.destination] || CONFIG.DESTINATIONS['도쿄'];
                }
            });
        }
    });
    
    // 마커와 경로 데이터 생성
    schedule.mapMarkers = generateMapMarkers(schedule.days);
    schedule.routePath = generateRoutePath(schedule.mapMarkers);
    
    return schedule;
}

// 일정 생성 프롬프트 생성
function createSchedulePrompt() {
    const days = calculateDays();
    const interests = travelData.interests.join(', ');
    const customRequirements = travelData.customRequirements || '';
    
    return `
다음 정보를 바탕으로 ${travelData.destination}의 상세한 여행 일정을 JSON 형식으로 생성해주세요:

여행지: ${travelData.destination}
여행 기간: ${travelData.startDate} ~ ${travelData.endDate} (${days}일)
예산: ${getBudgetText(travelData.budget)}
관심사: ${interests}
숙박 스타일: ${travelData.accommodation}
이동 수단: ${travelData.transportation}
${customRequirements ? `특별한 요구사항: ${customRequirements}` : ''}

${travelData.destination}의 실제 관광지, 맛집, 숙박시설을 포함하여 다음 JSON 형식으로 응답해주세요:

{
    "destination": "${travelData.destination}",
    "startDate": "${travelData.startDate}",
    "endDate": "${travelData.endDate}",
    "days": [
        {
            "day": 1,
            "date": "YYYY-MM-DD",
            "title": "첫째 날",
            "items": [
                {
                    "type": "accommodation",
                    "time": "14:00",
                    "title": "호텔 체크인",
                    "description": "숙소에 도착하여 체크인을 완료합니다.",
                    "location": "호텔명",
                    "duration": "30분",
                    "cost": "0원",
                    "coordinates": {"lat": 위도, "lng": 경도}
                },
                {
                    "type": "attraction",
                    "time": "15:00",
                    "title": "관광지명",
                    "description": "실제 관광지에 대한 상세한 설명",
                    "location": "정확한 위치",
                    "duration": "2시간",
                    "cost": "입장료",
                    "coordinates": {"lat": 위도, "lng": 경도}
                },
                {
                    "type": "food",
                    "time": "18:00",
                    "title": "맛집명",
                    "description": "현지 맛집에 대한 설명",
                    "location": "정확한 위치",
                    "duration": "1시간",
                    "cost": "예상 비용",
                    "coordinates": {"lat": 위도, "lng": 경도}
                }
            ]
        }
    ]
}

주의사항:
1. ${travelData.destination}의 실제 관광지, 맛집, 숙박시설명을 사용해주세요
2. 각 장소의 실제 위도/경도 좌표를 포함해주세요
3. 예산과 관심사에 맞는 장소들을 선택해주세요
4. 여행 기간(${days}일)에 맞게 일정을 조정해주세요:
   - 1-2일: 핵심 관광지만 선별하여 빠른 템포로 구성
   - 3-4일: 주요 관광지와 여유 시간을 적절히 배분
   - 5일 이상: 다양한 관광지와 충분한 여유 시간 포함
5. 이동 시간과 체류 시간을 현실적으로 설정해주세요
${customRequirements ? `6. 사용자의 특별한 요구사항을 반드시 고려해주세요: ${customRequirements}` : '6. 사용자의 선호도를 최대한 반영해주세요'}
7. 반드시 JSON 형식으로만 응답하고 다른 설명은 포함하지 마세요
`;
}

// 기본 일정 생성 (API 실패 시)
function generateDefaultSchedule() {
    const days = calculateDays();
    const destination = travelData.destination;
    
    const schedule = {
        destination: destination,
        startDate: travelData.startDate,
        endDate: travelData.endDate,
        days: []
    };
    
    for (let i = 1; i <= days; i++) {
        const date = new Date(travelData.startDate);
        date.setDate(date.getDate() + i - 1);
        
        schedule.days.push({
            day: i,
            title: `${i}일차`,
            date: date.toISOString().split('T')[0],
            items: generateDefaultDayItems(i, date.toISOString().split('T')[0])
        });
    }
    
    // 지도 마커와 경로 생성
    schedule.mapMarkers = generateMapMarkers(schedule.days);
    schedule.routePath = generateRoutePath(schedule.mapMarkers);
    
    return schedule;
}

// 기본 일정 아이템 생성
function generateDefaultDayItems(day, date) {
    const items = [];
    const destination = travelData.destination;
    const totalDays = calculateDays();
    
    // 여행지별 기본 좌표 가져오기
    const defaultCoords = CONFIG.DESTINATIONS[destination] || CONFIG.DESTINATIONS['도쿄'];
    
    // 숙박 체크인/아웃
    if (day === 1) {
        items.push({
            type: 'accommodation',
            time: '14:00',
            title: `${destination} 호텔 체크인`,
            description: `${destination}의 숙소에 도착하여 체크인을 완료합니다.`,
            location: `${destination} 호텔`,
            duration: '30분',
            cost: '0원',
            coordinates: defaultCoords
        });
    }
    
    if (day === totalDays) {
        items.push({
            type: 'accommodation',
            time: '11:00',
            title: '호텔 체크아웃',
            description: '숙소에서 체크아웃을 완료합니다.',
            location: `${destination} 호텔`,
            duration: '30분',
            cost: '0원',
            coordinates: defaultCoords
        });
    }

    // 여행 기간에 따른 관광지 분배
    const defaultAttractions = getDefaultAttractions(destination);
    const attractionsPerDay = Math.ceil(defaultAttractions.length / totalDays);
    const startIndex = (day - 1) * attractionsPerDay;
    const endIndex = Math.min(startIndex + attractionsPerDay, defaultAttractions.length);
    const dayAttractions = defaultAttractions.slice(startIndex, endIndex);
    
    // 관광지 방문 시간 조정 (여행 기간에 따라)
    dayAttractions.forEach((attraction, index) => {
        let visitTime;
        if (totalDays <= 2) {
            // 1-2일 여행: 빠른 템포
            visitTime = `${9 + index * 2}:00`;
        } else if (totalDays <= 4) {
            // 3-4일 여행: 보통 템포
            visitTime = `${9 + index * 3}:00`;
        } else {
            // 5일 이상: 여유로운 템포
            visitTime = `${10 + index * 3}:00`;
        }
        
        items.push({
            type: 'attraction',
            time: visitTime,
            title: attraction.name,
            description: attraction.description,
            location: attraction.location,
            duration: getVisitDuration(totalDays, attraction),
            cost: attraction.cost,
            coordinates: attraction.coordinates
        });
    });

    // 식사 시간 조정 (여행 기간에 따라)
    const meals = ['아침', '점심', '저녁'];
    meals.forEach((meal, index) => {
        let mealTime;
        if (totalDays <= 2) {
            // 1-2일 여행: 빠른 식사
            mealTime = `${7 + index * 5}:00`;
        } else if (totalDays <= 4) {
            // 3-4일 여행: 보통 식사
            mealTime = `${7 + index * 6}:00`;
        } else {
            // 5일 이상: 여유로운 식사
            mealTime = `${8 + index * 6}:00`;
        }
        
        items.push({
            type: 'food',
            time: mealTime,
            title: `${meal} 식사`,
            description: `${destination}의 ${meal} 식사를 즐깁니다.`,
            location: `${destination} 레스토랑`,
            duration: '1시간',
            cost: getMealCost(travelData.budget),
            coordinates: defaultCoords
        });
    });

    // 이동 시간 조정 (여행 기간에 따라)
    if (day > 1) {
        let transportTime;
        if (totalDays <= 2) {
            transportTime = '08:00';
        } else if (totalDays <= 4) {
            transportTime = '08:30';
        } else {
            transportTime = '09:00';
        }
        
        items.push({
            type: 'transportation',
            time: transportTime,
            title: '대중교통 이용',
            description: `${destination}의 지하철이나 버스를 이용하여 이동합니다.`,
            location: '지하철역/버스정류장',
            duration: '30분',
            cost: getTransportCost(travelData.budget),
            coordinates: defaultCoords
        });
    }

    // 시간순 정렬
    return items.sort((a, b) => {
        const timeA = parseInt(a.time.split(':')[0]);
        const timeB = parseInt(b.time.split(':')[0]);
        return timeA - timeB;
    });
}

// 여행 기간에 따른 방문 시간 계산
function getVisitDuration(totalDays, attraction) {
    if (totalDays <= 2) {
        // 1-2일 여행: 빠른 관광
        return '1.5시간';
    } else if (totalDays <= 4) {
        // 3-4일 여행: 보통 관광
        return '2시간';
    } else {
        // 5일 이상: 여유로운 관광
        return '2.5시간';
    }
}

// 예산에 따른 식사 비용 계산
function getMealCost(budget) {
    switch (budget) {
        case 'low':
            return '8,000원';
        case 'medium':
            return '15,000원';
        case 'high':
            return '25,000원';
        default:
            return '15,000원';
    }
}

// 예산에 따른 교통비 계산
function getTransportCost(budget) {
    switch (budget) {
        case 'low':
            return '1,200원';
        case 'medium':
            return '1,500원';
        case 'high':
            return '3,000원';
        default:
            return '1,500원';
    }
}

// 여행 기간에 따른 텍스트 생성
function getDurationText(totalDays) {
    if (totalDays <= 2) {
        return '단기 여행';
    } else if (totalDays <= 4) {
        return '중기 여행';
    } else if (totalDays <= 7) {
        return '장기 여행';
    } else {
        return '연장 여행';
    }
}

// 여행지별 기본 관광지 정보
function getDefaultAttractions(destination) {
    const attractions = {
        '도쿄': [
            { name: '도쿄 타워', description: '도쿄의 상징적인 타워', location: '미나토구', cost: '3,000엔', coordinates: { lat: 35.6586, lng: 139.7454 } },
            { name: '시부야 교차로', description: '세계에서 가장 붐비는 교차로', location: '시부야구', cost: '무료', coordinates: { lat: 35.6595, lng: 139.7004 } },
            { name: '하라주쿠', description: '일본의 트렌디한 쇼핑 거리', location: '시부야구', cost: '무료', coordinates: { lat: 35.6702, lng: 139.7016 } },
            { name: '우에노 공원', description: '벚꽃 명소로 유명한 공원', location: '다이토구', cost: '무료', coordinates: { lat: 35.7148, lng: 139.7717 } },
            { name: '도쿄 스카이트리', description: '도쿄의 새로운 랜드마크', location: '스미다구', cost: '2,100엔', coordinates: { lat: 35.7100, lng: 139.8107 } },
            { name: '츠키지 외부시장', description: '신선한 해산물 시장', location: '츄오구', cost: '무료', coordinates: { lat: 35.6654, lng: 139.7704 } }
        ],
        '파리': [
            { name: '에펠탑', description: '파리의 상징적인 랜드마크', location: '7구', cost: '26유로', coordinates: { lat: 48.8584, lng: 2.2945 } },
            { name: '루브르 박물관', description: '세계 최대의 미술관', location: '1구', cost: '17유로', coordinates: { lat: 48.8606, lng: 2.3376 } },
            { name: '노트르담 대성당', description: '고딕 건축의 걸작', location: '4구', cost: '무료', coordinates: { lat: 48.8530, lng: 2.3499 } },
            { name: '샹젤리제 거리', description: '세계에서 가장 아름다운 거리', location: '8구', cost: '무료', coordinates: { lat: 48.8698, lng: 2.3077 } },
            { name: '몽마르트 언덕', description: '예술가들의 거리', location: '18구', cost: '무료', coordinates: { lat: 48.8867, lng: 2.3431 } },
            { name: '오르세 미술관', description: '인상주의 작품 전시', location: '7구', cost: '16유로', coordinates: { lat: 48.8600, lng: 2.3266 } }
        ],
        '뉴욕': [
            { name: '자유의 여신상', description: '미국의 상징', location: '맨해튼', cost: '24달러', coordinates: { lat: 40.6892, lng: -74.0445 } },
            { name: '타임스퀘어', description: '세계의 교차로', location: '맨해튼', cost: '무료', coordinates: { lat: 40.7580, lng: -73.9855 } },
            { name: '센트럴 파크', description: '도시 속 녹지', location: '맨해튼', cost: '무료', coordinates: { lat: 40.7829, lng: -73.9654 } },
            { name: '엠파이어 스테이트 빌딩', description: '뉴욕의 랜드마크', location: '맨해튼', cost: '44달러', coordinates: { lat: 40.7484, lng: -73.9857 } },
            { name: '브로드웨이', description: '뮤지컬의 성지', location: '맨해튼', cost: '무료', coordinates: { lat: 40.7589, lng: -73.9851 } },
            { name: '메트로폴리탄 미술관', description: '세계 최대 미술관', location: '맨해튼', cost: '25달러', coordinates: { lat: 40.7794, lng: -73.9632 } }
        ],
        '방콕': [
            { name: '왓 프라 케오', description: '에메랄드 부처 사원', location: '라타나코신', cost: '500바트', coordinates: { lat: 13.7500, lng: 100.4913 } },
            { name: '왓 아룬', description: '새벽 사원', location: '타이완', cost: '100바트', coordinates: { lat: 13.7436, lng: 100.4888 } },
            { name: '차오프라야 강', description: '태국의 생명선', location: '방콕', cost: '무료', coordinates: { lat: 13.7563, lng: 100.5018 } },
            { name: '시암 파라곤', description: '고급 쇼핑몰', location: '파툼완', cost: '무료', coordinates: { lat: 13.7466, lng: 100.5347 } },
            { name: '카오산 로드', description: '백패커 거리', location: '방콕', cost: '무료', coordinates: { lat: 13.7563, lng: 100.5018 } },
            { name: '짐 톰슨 하우스', description: '태국 전통 가옥', location: '파툼완', cost: '200바트', coordinates: { lat: 13.7466, lng: 100.5347 } }
        ]
    };
    
    return attractions[destination] || attractions['도쿄'];
}

// 일정표와 지도 표시
function displayScheduleAndMap() {
    const container = getPlanContainer();
    const totalDays = scheduleData.days.length;
    const durationText = getDurationText(totalDays);
    
    if (!container) return;
    container.innerHTML = `
        <div class="schedule-container">
            <!-- 일정표 -->
            <div class="schedule-timeline">
                <div class="schedule-header">
                    <h3>📅 여행 일정표</h3>
                    <div class="schedule-duration">
                        ${totalDays}일 여행 (${durationText})
                    </div>
                </div>
                <div class="schedule-content">
                    ${generateScheduleTimeline()}
                </div>
            </div>
            
            <!-- 지도 -->
            <div class="schedule-map">
                <div class="map-header">
                    <h3>🗺️ 여행 지도</h3>
                    <div class="map-controls">
                        <button class="btn btn-secondary" onclick="toggleMapView()">
                            <i class="fas fa-map"></i>
                            지도 보기
                        </button>
                        <button class="btn btn-secondary" onclick="showRoute()">
                            <i class="fas fa-route"></i>
                            경로 보기
                        </button>
                    </div>
                </div>
                <div class="map-container" id="mapContainer">
                    <div class="map-placeholder">
                        <i class="fas fa-map-marked-alt"></i>
                        <p>지도가 여기에 표시됩니다</p>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- 액션 버튼 -->
        <div class="schedule-actions">
            <button class="btn btn-primary" onclick="exportSchedule()">
                <i class="fas fa-download"></i>
                일정 다운로드
            </button>
            <button class="btn btn-secondary" onclick="toggleEditMode()">
                <i class="fas fa-edit"></i>
                일정 편집
            </button>
            <button class="btn btn-secondary" onclick="optimizeSchedule()">
                <i class="fas fa-magic"></i>
                AI 재최적화
            </button>
        </div>
    `;
    
    // 지도 초기화
    initializeMap();
}

// 일정 타임라인 생성
function generateScheduleTimeline() {
    return scheduleData.days.map(day => `
        <div class="day-schedule">
            <div class="day-header">
                <h4>${day.title}</h4>
                <span class="day-date">${formatDate(day.date)}</span>
            </div>
            <div class="day-items">
                ${day.items.map(item => generateScheduleItem(item)).join('')}
            </div>
        </div>
    `).join('');
}

// 일정 아이템 생성
function generateScheduleItem(item) {
    const typeIcon = {
        accommodation: '🏨',
        attraction: '🏛️',
        food: '🍽️',
        transportation: '🚇'
    };
    
    return `
        <div class="schedule-item ${item.type}">
            <div class="item-time">${item.time}</div>
            <div class="item-icon">${typeIcon[item.type] || '📍'}</div>
            <div class="item-content">
                <h5>${item.title}</h5>
                <p class="item-description">${item.description}</p>
                <div class="item-details">
                    <span class="item-location">📍 ${item.location}</span>
                    <span class="item-duration">⏱️ ${item.duration}</span>
                    <span class="item-cost">💰 ${item.cost}</span>
                </div>
            </div>
        </div>
    `;
}

// 지도 초기화
function initializeMap() {
    // Google Maps API가 로드되면 실제 지도 구현
    if (typeof google !== 'undefined' && google.maps) {
        const mapContainer = document.getElementById('mapContainer');
        const map = new google.maps.Map(mapContainer, {
            center: CONFIG.DESTINATIONS[scheduleData.destination] || CONFIG.DESTINATIONS['도쿄'],
            zoom: 12
        });
        
        displayMapMarkers(map);
        displayRoutePath(map);
    }
}

// 지도 마커 표시
function displayMapMarkers(map) {
    scheduleData.mapMarkers.forEach(marker => {
        new google.maps.Marker({
            position: marker.position,
            map: map,
            title: marker.title,
            icon: getMarkerIcon(marker.type)
        });
    });
}

// 경로 표시
function displayRoutePath(map) {
    if (scheduleData.routePath.length > 1) {
        new google.maps.Polyline({
            path: scheduleData.routePath,
            geodesic: true,
            strokeColor: '#FF0000',
            strokeOpacity: 1.0,
            strokeWeight: 2,
            map: map
        });
    }
}

// 마커 아이콘 선택
function getMarkerIcon(type) {
    const icons = {
        accommodation: '🏨',
        attraction: '🏛️',
        food: '🍽️',
        transportation: '🚇'
    };
    return icons[type] || '📍';
}

// 지도 뷰 토글
function toggleMapView() {
    const mapContainer = document.getElementById('mapContainer');
    mapContainer.classList.toggle('map-active');
}

// 경로 표시
function showRoute() {
    console.log('경로 표시 기능');
}

// 지도 리셋
function resetMap() {
    console.log('지도 리셋 기능');
}

// 편집 모드 토글
function toggleEditMode() {
    console.log('편집 모드 토글');
}

// 일정 최적화
function optimizeSchedule() {
    console.log('일정 최적화');
}

// 일정 내보내기
function exportSchedule() {
    const text = generateScheduleText();
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${scheduleData.destination}_여행일정.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('일정이 다운로드되었습니다!', 'success');
}

// 일정 텍스트 생성
function generateScheduleText() {
    const totalDays = scheduleData.days.length;
    const durationText = getDurationText(totalDays);
    
    let text = `=== ${scheduleData.destination} ${totalDays}일 ${durationText} 일정 ===\n\n`;
    text += `여행 기간: ${scheduleData.startDate} ~ ${scheduleData.endDate}\n`;
    text += `총 ${totalDays}일간의 여행 일정입니다.\n\n`;
    
    scheduleData.days.forEach(day => {
        text += `[${day.title}] ${formatDate(day.date)}\n`;
        text += '='.repeat(30) + '\n\n';
        
        day.items.forEach(item => {
            text += `${item.time} - ${item.title}\n`;
            text += `위치: ${item.location}\n`;
            text += `소요시간: ${item.duration}\n`;
            text += `예상비용: ${item.cost}\n`;
            text += `설명: ${item.description}\n\n`;
        });
        
        text += '\n';
    });
    
    return text;
}

// 지도 마커 생성
function generateMapMarkers(days) {
    const markers = [];
    days.forEach(day => {
        day.items.forEach(item => {
            if (item.coordinates) {
                markers.push({
                    position: item.coordinates,
                    title: item.title,
                    type: item.type
                });
            }
        });
    });
    return markers;
}

// 경로 생성
function generateRoutePath(markers) {
    return markers.map(marker => marker.position);
}

// 여행 일수 계산
function calculateDays() {
    const start = new Date(travelData.startDate);
    const end = new Date(travelData.endDate);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

// 날짜 포맷팅
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    });
}

// 예산 텍스트 변환
function getBudgetText(budget) {
    const budgetTexts = {
        low: '저예산 (50만원 이하)',
        medium: '중간예산 (50-150만원)',
        high: '고예산 (150만원 이상)'
    };
    return budgetTexts[budget] || '미정';
} 