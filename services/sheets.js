const { GoogleAuth } = require('google-auth-library');
const { google } = require('googleapis');

class SheetsService {
    constructor() {
        this.auth = new GoogleAuth({
            keyFile: process.env.GOOGLE_SHEETS_KEY_FILE,
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });
        this.sheets = google.sheets({ version: 'v4' });
        this.spreadsheetId = process.env.GOOGLE_SHEETS_ID;
    }

    async saveRecommendation(userInput, recommendation) {
        try {
            const authClient = await this.auth.getClient();
            const timestamp = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
            
            // 추천 결과를 문자열로 변환
            let recommendationText = '';
            if (recommendation.fullRecommendation) {
                recommendationText = recommendation.fullRecommendation;
            } else if (recommendation.cruiseInfo) {
                recommendationText = `크루즈: ${recommendation.cruiseInfo.line} - ${recommendation.cruiseInfo.ship}\n`;
                recommendationText += `기간: ${recommendation.cruiseInfo.duration}\n`;
                recommendationText += `비용: ${recommendation.cruiseInfo.cost}\n`;
                recommendationText += `추천 이유: ${recommendation.cruiseInfo.reason}\n\n`;
                
                if (recommendation.itinerary) {
                    recommendationText += '일정:\n';
                    recommendation.itinerary.forEach(day => {
                        recommendationText += `${day.day}: ${day.location} - ${day.activities}\n`;
                    });
                }
            }

            const values = [
                [
                    timestamp,
                    userInput.region,
                    userInput.people,
                    userInput.gender,
                    userInput.age,
                    userInput.style,
                    userInput.days,
                    userInput.budget,
                    recommendationText,
                    recommendation.cruiseInfo?.line || '',
                    recommendation.cruiseInfo?.ship || '',
                    recommendation.cruiseInfo?.cost || ''
                ]
            ];

            const request = {
                spreadsheetId: this.spreadsheetId,
                range: '기록!A:L',  // A열부터 L열까지
                valueInputOption: 'RAW',
                resource: {
                    values: values,
                },
                auth: authClient,
            };

            const response = await this.sheets.spreadsheets.values.append(request);
            console.log('Google Sheets에 데이터 저장 완료:', response.data);
            return response.data;

        } catch (error) {
            console.error('Google Sheets 저장 오류:', error);
            // 시트 저장 실패해도 추천 결과는 반환
            throw new Error('결과를 시트에 저장하는데 실패했습니다: ' + error.message);
        }
    }

    async initializeSheet() {
        try {
            const authClient = await this.auth.getClient();
            
            // 헤더 행 설정
            const headers = [
                '시간',
                '지역',
                '인원수',
                '성별구성',
                '나이대',
                '여행스타일',
                '여행일수',
                '예산',
                '추천결과',
                '크루즈라인',
                '선박명',
                '예상비용'
            ];

            const request = {
                spreadsheetId: this.spreadsheetId,
                range: '기록!A1:L1',
                valueInputOption: 'RAW',
                resource: {
                    values: [headers],
                },
                auth: authClient,
            };

            await this.sheets.spreadsheets.values.update(request);
            console.log('Google Sheets 헤더 초기화 완료');

        } catch (error) {
            console.error('Google Sheets 초기화 오류:', error);
        }
    }
}

module.exports = SheetsService;
