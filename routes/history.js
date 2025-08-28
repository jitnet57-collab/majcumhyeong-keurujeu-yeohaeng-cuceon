const express = require('express');
const router = express.Router();
const { storage } = require('../server/storage');
const { generateCruiseRecommendation } = require('../services/gemini');

// 과거 추천 기록 조회 (로그인한 사용자는 자신의 기록만, 게스트는 세션 기록)
router.get('/history', async (req, res) => {
    try {
        let records = [];
        
        if (req.isAuthenticated?.() && req.user?.claims?.sub) {
            // 로그인된 사용자의 기록
            const userId = req.user.claims.sub;
            records = await storage.getUserRecommendations(userId);
        } else {
            // 게스트 사용자의 세션 기록
            const sessionId = req.sessionID || req.query.sessionId;
            if (sessionId) {
                records = await storage.getGuestRecommendations(sessionId);
            }
        }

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

// 특정 추천 기록 상세 조회 (권한 확인 포함)
router.get('/history/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: '잘못된 ID입니다.'
            });
        }

        let record;
        
        if (req.isAuthenticated?.() && req.user?.claims?.sub) {
            // 로그인된 사용자 - 자신의 기록만 조회 가능
            const userId = req.user.claims.sub;
            const records = await storage.getUserRecommendations(userId);
            record = records.find(r => r.id === id);
        } else {
            // 게스트 사용자 - 세션 기록만 조회 가능
            const sessionId = req.sessionID || req.query.sessionId;
            if (sessionId) {
                const records = await storage.getGuestRecommendations(sessionId);
                record = records.find(r => r.id === id);
            }
        }

        if (!record) {
            return res.status(404).json({
                success: false,
                error: '해당 기록을 찾을 수 없거나 접근 권한이 없습니다.'
            });
        }

        res.json({
            success: true,
            data: record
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

        // HTML을 텍스트로 변환
        const { convert } = require('html-to-text');
        const textContent = convert(content, {
            wordwrap: 120,
            preserveNewlines: true
        });

        // Word 문서 생성
        const { Document, Packer, Paragraph, TextRun } = require('docx');

        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "크루즈 추천 정보",
                                bold: true,
                                size: 32
                            })
                        ]
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: "",
                                break: 1
                            })
                        ]
                    }),
                    ...textContent.split('\n').map(line => 
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: line || " "
                                })
                            ]
                        })
                    )
                ]
            }]
        });

        const buffer = await Packer.toBuffer(doc);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.setHeader('Content-Disposition', 'attachment; filename=cruise-recommendation.docx');
        res.send(buffer);

    } catch (error) {
        console.error('Word 파일 생성 오류:', error);
        res.status(500).json({
            success: false,
            error: 'Word 파일 생성 중 오류가 발생했습니다.'
        });
    }
});

module.exports = router;