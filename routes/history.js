const express = require('express');
const router = express.Router();
const { db, cruiseRecommendations } = require('../db');
const { eq, desc } = require('drizzle-orm');
const { generateCruiseRecommendation } = require('../services/gemini');

// 과거 추천 기록 조회 (최근 50개)
router.get('/history', async (req, res) => {
    try {
        const records = await db.select({
            id: cruiseRecommendations.id,
            sessionId: cruiseRecommendations.sessionId,
            region: cruiseRecommendations.region,
            people: cruiseRecommendations.people,
            gender: cruiseRecommendations.gender,
            age: cruiseRecommendations.age,
            style: cruiseRecommendations.style,
            days: cruiseRecommendations.days,
            budget: cruiseRecommendations.budget,
            additional: cruiseRecommendations.additional,
            createdAt: cruiseRecommendations.createdAt
        })
        .from(cruiseRecommendations)
        .orderBy(desc(cruiseRecommendations.createdAt))
        .limit(50);

        res.json({
            success: true,
            data: records
        });
    } catch (error) {
        console.error('기록 조회 오류:', error);
        res.status(500).json({
            success: false,
            error: '기록을 조회하는데 실패했습니다.'
        });
    }
});

// 특정 추천 기록 상세 조회
router.get('/history/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: '잘못된 ID입니다.'
            });
        }

        const record = await db.select()
            .from(cruiseRecommendations)
            .where(eq(cruiseRecommendations.id, id))
            .limit(1);

        if (record.length === 0) {
            return res.status(404).json({
                success: false,
                error: '해당 기록을 찾을 수 없습니다.'
            });
        }

        res.json({
            success: true,
            data: record[0]
        });
    } catch (error) {
        console.error('기록 상세 조회 오류:', error);
        res.status(500).json({
            success: false,
            error: '기록을 조회하는데 실패했습니다.'
        });
    }
});

// 추천 기록 수정 (사용자 입력 변경 후 재생성)
router.put('/history/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: '잘못된 ID입니다.'
            });
        }

        const userInput = req.body;

        // 입력 데이터 검증
        if (!userInput.region || !userInput.people || !userInput.gender || 
            !userInput.age || !userInput.style || !userInput.days || !userInput.budget) {
            return res.status(400).json({
                success: false,
                error: '모든 필수 정보를 입력해주세요.'
            });
        }

        // 기존 기록 확인
        const existingRecord = await db.select()
            .from(cruiseRecommendations)
            .where(eq(cruiseRecommendations.id, id))
            .limit(1);

        if (existingRecord.length === 0) {
            return res.status(404).json({
                success: false,
                error: '해당 기록을 찾을 수 없습니다.'
            });
        }

        console.log('크루즈 추천 수정 요청:', userInput);

        // 새로운 추천 생성
        const newRecommendation = await generateCruiseRecommendation(userInput);

        console.log('새로운 추천 생성 완료:', newRecommendation);

        // 데이터베이스 업데이트
        await db.update(cruiseRecommendations)
            .set({
                region: userInput.region,
                people: userInput.people.toString(),
                gender: userInput.gender,
                age: userInput.age,
                style: userInput.style,
                days: userInput.days,
                budget: userInput.budget,
                additional: userInput.additional || '',
                recommendation: newRecommendation
            })
            .where(eq(cruiseRecommendations.id, id));

        console.log('데이터베이스 업데이트 완료:', id);

        res.json({
            success: true,
            data: newRecommendation
        });

    } catch (error) {
        console.error('추천 수정 오류:', error);
        res.status(500).json({
            success: false,
            error: error.message || '추천을 수정하는데 실패했습니다.'
        });
    }
});

// 추천 기록 삭제
router.delete('/history/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: '잘못된 ID입니다.'
            });
        }

        // 기존 기록 확인
        const existingRecord = await db.select()
            .from(cruiseRecommendations)
            .where(eq(cruiseRecommendations.id, id))
            .limit(1);

        if (existingRecord.length === 0) {
            return res.status(404).json({
                success: false,
                error: '해당 기록을 찾을 수 없습니다.'
            });
        }

        // 기록 삭제
        await db.delete(cruiseRecommendations)
            .where(eq(cruiseRecommendations.id, id));

        console.log('기록 삭제 완료:', id);

        res.json({
            success: true,
            message: '기록이 삭제되었습니다.'
        });

    } catch (error) {
        console.error('기록 삭제 오류:', error);
        res.status(500).json({
            success: false,
            error: '기록을 삭제하는데 실패했습니다.'
        });
    }
});

module.exports = router;