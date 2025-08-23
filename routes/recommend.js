const express = require('express');
const router = express.Router();
const { generateCruiseRecommendation } = require('../services/gemini');
const SheetsService = require('../services/sheets');

const sheetsService = new SheetsService();

router.post('/recommend', async (req, res) => {
    try {
        const userInput = req.body;

        // 입력 데이터 검증
        if (!userInput.region || !userInput.people || !userInput.gender || 
            !userInput.age || !userInput.style || !userInput.days || !userInput.budget) {
            return res.status(400).json({
                success: false,
                error: '모든 필수 정보를 입력해주세요.'
            });
        }

        console.log('크루즈 추천 요청:', userInput);

        // Gemini API를 통한 추천 생성
        const recommendation = await generateCruiseRecommendation(userInput);

        console.log('추천 생성 완료:', recommendation);

        // Google Sheets에 저장 (비동기로 처리하여 응답 속도 향상)
        if (process.env.GOOGLE_SHEETS_ID && process.env.GOOGLE_SHEETS_KEY_FILE) {
            sheetsService.saveRecommendation(userInput, recommendation)
                .then(() => {
                    console.log('Google Sheets 저장 완료');
                })
                .catch((error) => {
                    console.error('Google Sheets 저장 실패:', error);
                });
        } else {
            console.warn('Google Sheets 설정이 없어 저장을 건너뜁니다.');
        }

        res.json({
            success: true,
            data: recommendation
        });

    } catch (error) {
        console.error('추천 생성 오류:', error);
        res.status(500).json({
            success: false,
            error: error.message || '크루즈 추천을 생성하는데 실패했습니다.'
        });
    }
});

// Google Sheets 초기화 엔드포인트 (선택사항)
router.post('/init-sheets', async (req, res) => {
    try {
        await sheetsService.initializeSheet();
        res.json({
            success: true,
            message: 'Google Sheets가 초기화되었습니다.'
        });
    } catch (error) {
        console.error('Sheets 초기화 오류:', error);
        res.status(500).json({
            success: false,
            error: 'Sheets 초기화에 실패했습니다.'
        });
    }
});

module.exports = router;
