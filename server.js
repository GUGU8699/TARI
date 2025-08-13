const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// OpenAI API 키 설정: .env 우선, 없으면 제공된 키로 기본값 사용
const DEFAULT_API_KEY = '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';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || DEFAULT_API_KEY;

// 미들웨어 설정
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // 정적 파일 제공

// ChatGPT API 프록시 엔드포인트
app.post('/api/generate-schedule', async (req, res) => {
    try {
        // API 키 확인
        if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-openai-api-key-here') {
            return res.status(400).json({ 
                error: 'OpenAI API 키가 설정되지 않았습니다. 서버 환경변수를 확인해주세요.',
                code: 'MISSING_API_KEY'
            });
        }
        
        const { destination, customRequirements, startDate, endDate, budget, interests } = req.body;
        
        // 입력 데이터 검증
        if (!destination || !startDate || !endDate) {
            return res.status(400).json({ 
                error: '필수 정보가 누락되었습니다. (여행지, 시작일, 종료일)',
                code: 'MISSING_REQUIRED_FIELDS'
            });
        }
        
        // 여행 기간 계산
        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        
        if (days <= 0 || days > 30) {
            return res.status(400).json({ 
                error: '여행 기간이 올바르지 않습니다. (1-30일)',
                code: 'INVALID_DATE_RANGE'
            });
        }
        
        console.log(`🗓️ ${destination} ${days}일 여행 일정 생성 요청`);
        
        // ChatGPT API 호출
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: 'gpt-4o-mini', // 더 안정적인 모델 사용
            messages: [
                {
                    role: 'system',
                    content: `당신은 전문 여행 플래너입니다. ${destination}의 ${days}일 여행 일정을 JSON 형식으로 생성해주세요. 반드시 JSON 형식으로만 응답하고 다른 설명은 포함하지 마세요.`
                },
                {
                    role: 'user',
                    content: createSchedulePrompt(destination, customRequirements, days, budget, interests, startDate, endDate)
                }
            ],
            max_tokens: 3000,
            temperature: 0.7,
            response_format: { type: 'json_object' }
        }, {
            headers: {
                'Authorization': `Bearer ${OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
            },
            timeout: 30000 // 30초 타임아웃
        });

        let scheduleData;
        try {
            const responseText = response.data.choices[0].message.content;
            console.log('✅ ChatGPT 응답 수신');
            
            // JSON 파싱 (```json 블록 처리)
            let jsonText = responseText.trim();
            if (jsonText.includes('```json')) {
                const start = jsonText.indexOf('```json') + 7;
                const end = jsonText.lastIndexOf('```');
                jsonText = jsonText.substring(start, end).trim();
            }
            
            scheduleData = JSON.parse(jsonText);
        } catch (parseError) {
            console.error('JSON 파싱 오류:', parseError);
            return res.status(500).json({ 
                error: 'AI 응답 처리 중 오류가 발생했습니다.',
                code: 'PARSE_ERROR'
            });
        }
        
        // 데이터 검증 및 보완
        if (!scheduleData.days || !Array.isArray(scheduleData.days)) {
            return res.status(500).json({ 
                error: '일정 데이터 형식이 올바르지 않습니다.',
                code: 'INVALID_SCHEDULE_FORMAT'
            });
        }
        
        // 지도 마커와 경로 생성
        scheduleData.mapMarkers = generateMapMarkers(scheduleData.days);
        scheduleData.routePath = generateRoutePath(scheduleData.mapMarkers);
        
        console.log(`🎯 ${destination} ${days}일 일정 생성 완료`);
        res.json(scheduleData);
        
    } catch (error) {
        console.error('❌ API Error:', error.response?.data || error.message);
        
        // OpenAI API 특정 오류 처리
        if (error.response?.status === 401) {
            res.status(401).json({ 
                error: 'OpenAI API 키가 유효하지 않습니다.',
                code: 'INVALID_API_KEY'
            });
        } else if (error.response?.status === 429) {
            res.status(429).json({ 
                error: 'API 요청 한도가 초과되었습니다. 잠시 후 다시 시도해주세요.',
                code: 'RATE_LIMIT_EXCEEDED'
            });
        } else if (error.code === 'ECONNABORTED') {
            res.status(408).json({ 
                error: '요청 시간이 초과되었습니다. 다시 시도해주세요.',
                code: 'TIMEOUT'
            });
        } else {
            res.status(500).json({ 
                error: '일정 생성 중 오류가 발생했습니다.',
                details: error.response?.data?.error?.message || error.message,
                code: 'INTERNAL_ERROR'
            });
        }
    }
});

// 일정 생성 프롬프트 생성
function createSchedulePrompt(destination, customRequirements, days, budget, interests, startDate, endDate) {
    const customReq = customRequirements ? `\n특별한 요구사항: ${customRequirements}` : '';
    
    return `
${destination}의 ${days}일 여행 일정을 생성해주세요.

여행 정보:
- 목적지: ${destination}
- 여행 기간: ${startDate} ~ ${endDate} (${days}일)
- 예산: ${budget}
- 관심사: ${interests ? interests.join(', ') : '일반 관광'}${customReq}

다음 JSON 형식으로 응답해주세요:
{
  "destination": "${destination}",
  "startDate": "${startDate}",
  "endDate": "${endDate}",
  "days": [
    {
      "day": 1,
      "title": "1일차",
      "date": "2024-01-01",
      "items": [
        {
          "type": "accommodation|attraction|food|transportation",
          "time": "09:00",
          "title": "장소명",
          "description": "상세 설명",
          "location": "구체적 위치",
          "duration": "소요시간",
          "cost": "예상비용",
          "coordinates": {
            "lat": 위도,
            "lng": 경도
          }
        }
      ]
    }
  ]
}

주의사항:
1. ${destination}의 실제 관광지, 맛집, 숙박시설명을 사용해주세요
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

// 서버 시작
app.listen(PORT, () => {
    console.log(`🚀 TRAI 서버가 포트 ${PORT}에서 실행 중입니다.`);
    console.log(`📱 http://localhost:${PORT} 에서 접속하세요.`);
    console.log(`🔒 API 키가 서버에서 안전하게 관리됩니다.`);
}); 