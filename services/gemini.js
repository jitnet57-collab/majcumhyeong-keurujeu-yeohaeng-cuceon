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

다음 형식으로 JSON 응답을 제공해주세요:

{
    "cruiseInfo": {
        "line": "추천 크루즈 라인명",
        "ship": "선박명",
        "duration": "실제 여행 기간",
        "cost": "예상 총 비용",
        "reason": "이 크루즈를 추천하는 상세한 이유"
    },
    "itinerary": [
        {
            "day": "1일차",
            "location": "출발/도착 위치",
            "activities": "주요 활동 및 볼거리",
            "highlights": "하이라이트"
        }
    ],
    "additionalInfo": "추가 팁이나 주의사항"
}

실제 존재하는 크루즈 라인과 선박을 기반으로 현실적이고 상세한 추천을 해주세요. 
일정은 선택한 여행 기간에 맞춰 구체적으로 작성해주세요.
예산에 맞는 현실적인 가격대를 제시해주세요.
한국어로 작성해주세요.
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
