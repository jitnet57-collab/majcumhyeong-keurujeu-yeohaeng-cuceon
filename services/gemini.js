const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

async function generateCruiseRecommendation(userInput) {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `
당신은 전문 크루즈 여행 컨설턴트입니다. 다음 정보를 바탕으로 맞춤형 크루즈 여행을 추천해주세요.

고객 정보:
- 여행 지역: ${userInput.region}
- 인원수: ${userInput.people}명
- 성별 구성: ${userInput.gender}
- 평균 나이대: ${userInput.age}
- 여행 스타일: ${userInput.style}
- 여행 기간: ${userInput.days}
- 예산 (1인당): ${userInput.budget}

**중요: 현재 날짜는 2025년 1월 28일입니다. 이후 출발하는 크루즈 스케줄을 기준으로 실제 예약 가능한 날짜를 제시해주세요.**

다음 형식으로 JSON 응답을 제공해주세요 - **최소 2개의 서로 다른 크루즈 옵션을 제공하세요**:

{
    "cruiseOptions": [
        {
            "cruiseInfo": {
                "line": "추천 크루즈 라인명",
                "ship": "선박명",
                "duration": "실제 여행 기간",
                "cost": "예상 총 비용 (1인 기준, 세금 포함)",
                "reason": "이 크루즈를 추천하는 상세한 이유",
                "departureDate": "추천 출발 날짜 (YYYY-MM-DD 형식)",
                "returnDate": "귀국 날짜 (YYYY-MM-DD 형식)",
                "bookingTips": "예약 관련 팁 및 주의사항"
            },
            "itinerary": [
                {
                    "day": "1일차",
                    "date": "구체적인 날짜 (MM/DD)",
                    "location": "출발/도착 위치",
                    "activities": "주요 활동 및 볼거리",
                    "highlights": "하이라이트"
                }
                // **최대 2개 일정만 포함하여 간결하게 작성**
            ],
            "bookingInfo": {
                "bestBookingTime": "최적 예약 시기",
                "earlyBirdDiscount": "조기 예약 할인 정보",
                "lastMinuteDeals": "막판 특가 정보",
                "cruiseDirectBenefits": "CruiseDirect 예약 시 혜택",
                "directBookingUrl": "https://www.dpbolvw.net/3o98biroiq5767AFCAE657BB9AC9F에서 바로 검색 및 예약 가능"
            },
            "additionalInfo": "추가 팁이나 주의사항"
        }
        // **최소 2개의 서로 다른 크루즈 옵션 제공**
    ]
}

**필수 요구사항:**
1. **최소 2개의 서로 다른 크루즈 옵션을 제공** (다른 크루즈 라인 또는 다른 일정)
2. 실제 존재하는 크루즈 라인과 선박을 기반으로 추천
3. 2025년 2월 이후 출발 가능한 현실적인 일정 제시
4. 각 일차별로 구체적인 날짜 포함
5. 예산에 맞는 현실적인 가격대 제시
6. 각 크루즈마다 CruiseDirect를 통한 직접 예약 안내 포함
7. **각 크루즈의 일정(itinerary)은 최대 2개의 주요 일정만 간결하게 작성**
8. 한국어로 작성

실제 크루즈 스케줄을 고려하여 현실적이고 예약 가능한 일정을 제안해주세요.
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        try {
            // JSON 파싱 시도
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            } else {
                // JSON 형식이 아닌 경우 전체 텍스트 반환
                return {
                    fullRecommendation: text
                };
            }
        } catch (parseError) {
            console.warn('JSON 파싱 실패, 전체 텍스트 반환:', parseError);
            return {
                fullRecommendation: text
            };
        }

    } catch (error) {
        console.error('Gemini API 오류:', error);
        throw new Error('크루즈 추천을 생성하는데 실패했습니다. ' + error.message);
    }
}

module.exports = {
    generateCruiseRecommendation
};
