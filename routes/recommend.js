const express = require('express');
const router = express.Router();
const { generateCruiseRecommendation } = require('../services/gemini');
const SheetsService = require('../services/sheets');
const { storage } = require('../server/storage');
const htmlToDocx = require('html-to-docx');

// 크루즈다이렉트 링크 생성 함수
function generateCruiseDirectLink(recommendation) {
    try {
        const baseUrl = 'https://www.dpbolvw.net/3o98biroiq5767AFCAE657BB9AC9F';
        
        // 추천 데이터에서 크루즈 정보 추출
        let searchTerms = [];
        
        if (recommendation.cruiseInfo) {
            if (recommendation.cruiseInfo.line) {
                searchTerms.push(recommendation.cruiseInfo.line);
            }
            if (recommendation.cruiseInfo.ship) {
                searchTerms.push(recommendation.cruiseInfo.ship);
            }
        }
        
        // 일정에서 주요 목적지 추출
        if (recommendation.itinerary && Array.isArray(recommendation.itinerary)) {
            const destinations = recommendation.itinerary
                .map(day => day.location)
                .filter(location => location && location !== 'N/A' && !location.includes('해상'))
                .slice(0, 3) // 최대 3개 목적지만
                .map(location => {
                    // 한국어를 영어로 변환
                    const locationMap = {
                        '바르셀로나': 'Barcelona',
                        '로마': 'Rome',
                        '시빌타베키아': 'Civitavecchia',
                        '팔레르모': 'Palermo',
                        '팔마 데 마요르카': 'Palma Mallorca',
                        '시애틀': 'Seattle',
                        '주노': 'Juneau',
                        '스캐그웨이': 'Skagway',
                        '케치칸': 'Ketchikan',
                        '빅토리아': 'Victoria',
                        '알래스카': 'Alaska'
                    };
                    
                    for (const [korean, english] of Object.entries(locationMap)) {
                        if (location.includes(korean)) {
                            return english;
                        }
                    }
                    return location;
                });
            
            searchTerms.push(...destinations);
        }
        
        if (searchTerms.length === 0) {
            searchTerms.push('cruise');
        }
        
        const searchQuery = searchTerms.join(' ');
        const encodedQuery = encodeURIComponent(searchQuery);
        
        return `${baseUrl}?search=${encodedQuery}`;
    } catch (error) {
        console.error('크루즈 링크 생성 오류:', error);
        return 'https://www.dpbolvw.net/3o98biroiq5767AFCAE657BB9AC9F';
    }
}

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

        // 데이터베이스에 저장
        const sessionId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        const userIp = req.ip || req.connection.remoteAddress || 'unknown';
        let savedRecommendation = null;
        
        try {
            const recommendationData = {
                userId: req.session && req.session.userId ? req.session.userId : null,
                sessionId: sessionId,
                userIp: userIp,
                region: userInput.region,
                people: userInput.people.toString(),
                gender: userInput.gender,
                age: userInput.age,
                style: userInput.style,
                days: userInput.days,
                budget: userInput.budget,
                additional: userInput.additional || '',
                recommendation: recommendation
            };

            savedRecommendation = await storage.saveCruiseRecommendation(recommendationData);
            console.log('데이터베이스 저장 완료:', sessionId);
        } catch (dbError) {
            console.error('데이터베이스 저장 실패:', dbError);
        }

        // 크루즈 링크 생성
        let cruiseLink = null;
        try {
            cruiseLink = generateCruiseDirectLink(recommendation);
            console.log('크루즈 링크 생성:', cruiseLink);
            
            // 생성된 링크를 데이터베이스에 저장
            if (cruiseLink && savedRecommendation) {
                await storage.updateCruiseLink(savedRecommendation.id, cruiseLink);
                console.log('크루즈 링크 데이터베이스 저장 완료');
            }
        } catch (linkError) {
            console.error('크루즈 링크 생성 실패:', linkError);
        }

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
            data: recommendation,
            sessionId: sessionId,
            recommendationId: savedRecommendation ? savedRecommendation.id : null,
            cruiseLink: cruiseLink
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

// Word 파일 다운로드 엔드포인트
router.post('/download-word', async (req, res) => {
    try {
        const { content } = req.body;
        
        if (!content) {
            return res.status(400).json({
                success: false,
                error: '다운로드할 내용이 없습니다.'
            });
        }

        const docxBuffer = await htmlToDocx(content, {
            table: { row: { cantSplit: true } },
            footer: true,
            pageNumber: true,
        });

        res.setHeader('Content-Disposition', 'attachment; filename="cruise-recommendation.docx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.send(docxBuffer);

    } catch (error) {
        console.error('Word 파일 생성 오류:', error);
        res.status(500).json({
            success: false,
            error: 'Word 파일 생성에 실패했습니다.'
        });
    }
});

// 크루즈 링크 업데이트 엔드포인트
router.post('/update-cruise-link', async (req, res) => {
    try {
        const { recommendationId, cruiseLink } = req.body;
        
        if (!recommendationId || !cruiseLink) {
            return res.status(400).json({
                success: false,
                error: '추천 ID와 크루즈 링크가 필요합니다.'
            });
        }

        await storage.updateCruiseLink(recommendationId, cruiseLink);
        console.log('크루즈 링크 업데이트 완료:', recommendationId, cruiseLink);

        res.json({
            success: true,
            message: '크루즈 링크가 업데이트되었습니다.'
        });

    } catch (error) {
        console.error('크루즈 링크 업데이트 오류:', error);
        res.status(500).json({
            success: false,
            error: '크루즈 링크 업데이트에 실패했습니다.'
        });
    }
});

module.exports = router;
