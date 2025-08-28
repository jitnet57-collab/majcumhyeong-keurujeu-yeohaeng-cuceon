const express = require('express');
const cors = require('cors');
const path = require('path');
const { setupAuth, isAuthenticated } = require('./server/replitAuth');
const { storage } = require('./server/storage');
const recommendRoute = require('./routes/recommend');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize authentication
async function initializeServer() {
    try {
        await setupAuth(app);
        console.log('Authentication system initialized');
    } catch (error) {
        console.log('Authentication system skipped:', error.message);
    }

    // Auth routes
    app.get('/api/auth/user', isAuthenticated, async (req, res) => {
        try {
            const userId = req.user.claims.sub;
            const user = await storage.getUser(userId);
            res.json(user);
        } catch (error) {
            console.error("Error fetching user:", error);
            res.status(500).json({ message: "Failed to fetch user" });
        }
    });

    // Get user's cruise recommendations
    app.get('/api/recommendations', async (req, res) => {
        try {
            if (req.isAuthenticated?.() && req.user?.claims?.sub) {
                // 로그인된 사용자의 추천 내역
                const userId = req.user.claims.sub;
                const recommendations = await storage.getUserRecommendations(userId);
                res.json({ success: true, data: recommendations });
            } else {
                // 게스트 사용자의 추천 내역 (세션 기반)
                const sessionId = req.sessionID || req.query.sessionId;
                if (sessionId) {
                    const recommendations = await storage.getGuestRecommendations(sessionId);
                    res.json({ success: true, data: recommendations });
                } else {
                    res.json({ success: true, data: [] });
                }
            }
        } catch (error) {
            console.error("Error fetching recommendations:", error);
            res.status(500).json({ success: false, error: "Failed to fetch recommendations" });
        }
    });

    // Routes
    app.use('/api', recommendRoute);
    app.use('/api', require('./routes/history'));

    // Serve the main page
    app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });

    // Error handling middleware
    app.use((error, req, res, next) => {
        console.error('서버 오류:', error);
        res.status(500).json({ 
            success: false, 
            error: '서버 내부 오류가 발생했습니다.' 
        });
    });

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`서버가 http://0.0.0.0:${PORT}에서 실행 중입니다.`);
    });
}

initializeServer().catch(console.error);
