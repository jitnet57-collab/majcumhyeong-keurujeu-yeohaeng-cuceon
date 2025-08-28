const session = require('express-session');
const connectPg = require('connect-pg-simple');
const { storage } = require('./storage');

// 세션 설정
function setupCustomAuth(app) {
    const PostgresSessionStore = connectPg(session);
    
    const sessionSettings = {
        secret: process.env.SESSION_SECRET || 'cruise-app-secret-key-2024',
        resave: false,
        saveUninitialized: false,
        store: new PostgresSessionStore({
            conString: process.env.DATABASE_URL,
            createTableIfMissing: false, // 테이블이 이미 존재하므로 생성하지 않음
            tableName: 'sessions'
        }),
        cookie: {
            secure: false, // development에서는 false
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000 // 24시간
        }
    };

    app.use(session(sessionSettings));

    // 회원가입 엔드포인트
    app.post('/api/auth/register', async (req, res) => {
        try {
            const { phone, countryCode, email, firstName, lastName } = req.body;

            // 입력 검증
            if (!phone || !countryCode || !email) {
                return res.status(400).json({
                    success: false,
                    error: '핸드폰 번호, 국가 코드, 이메일은 필수입니다.'
                });
            }

            // 이메일 형식 검증
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return res.status(400).json({
                    success: false,
                    error: '올바른 이메일 형식을 입력해주세요.'
                });
            }

            // 핸드폰 번호 중복 확인
            const existingUser = await storage.getUserByPhone(phone);
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    error: '이미 가입된 핸드폰 번호입니다.'
                });
            }

            // 사용자 생성
            const userData = {
                phone,
                countryCode,
                email,
                firstName: firstName || null,
                lastName: lastName || null
            };

            const user = await storage.createUser(userData);

            // 세션에 사용자 정보 저장
            req.session.userId = user.id;
            req.session.user = {
                id: user.id,
                phone: user.phone,
                countryCode: user.countryCode,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName
            };

            res.status(201).json({
                success: true,
                message: '회원가입이 완료되었습니다.',
                user: {
                    id: user.id,
                    phone: user.phone,
                    countryCode: user.countryCode,
                    firstName: user.firstName,
                    lastName: user.lastName
                }
            });

        } catch (error) {
            console.error('회원가입 오류:', error);
            res.status(500).json({
                success: false,
                error: '회원가입 중 오류가 발생했습니다.'
            });
        }
    });

    // 로그인 엔드포인트
    app.post('/api/auth/login', async (req, res) => {
        try {
            const { phone, countryCode, email } = req.body;

            // 입력 검증
            if (!phone || !countryCode || !email) {
                return res.status(400).json({
                    success: false,
                    error: '핸드폰 번호, 국가 코드, 이메일을 모두 입력해주세요.'
                });
            }

            // 사용자 조회
            const user = await storage.getUserByPhone(phone);
            if (!user) {
                return res.status(401).json({
                    success: false,
                    error: '가입되지 않은 핸드폰 번호입니다.'
                });
            }

            // 국가 코드와 이메일 확인
            if (user.countryCode !== countryCode || user.email !== email) {
                return res.status(401).json({
                    success: false,
                    error: '국가 코드 또는 이메일이 일치하지 않습니다.'
                });
            }

            // 세션에 사용자 정보 저장
            req.session.userId = user.id;
            req.session.user = {
                id: user.id,
                phone: user.phone,
                countryCode: user.countryCode,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName
            };

            res.json({
                success: true,
                message: '로그인되었습니다.',
                user: {
                    id: user.id,
                    phone: user.phone,
                    countryCode: user.countryCode,
                    firstName: user.firstName,
                    lastName: user.lastName
                }
            });

        } catch (error) {
            console.error('로그인 오류:', error);
            res.status(500).json({
                success: false,
                error: '로그인 중 오류가 발생했습니다.'
            });
        }
    });

    // 로그아웃 엔드포인트
    app.post('/api/auth/logout', (req, res) => {
        req.session.destroy((err) => {
            if (err) {
                console.error('로그아웃 오류:', err);
                return res.status(500).json({
                    success: false,
                    error: '로그아웃 중 오류가 발생했습니다.'
                });
            }
            res.clearCookie('connect.sid');
            res.json({
                success: true,
                message: '로그아웃되었습니다.'
            });
        });
    });

    // 현재 사용자 정보 조회
    app.get('/api/auth/user', (req, res) => {
        if (req.session && req.session.userId) {
            res.json(req.session.user);
        } else {
            res.status(401).json({ message: 'Unauthorized' });
        }
    });

    console.log('Custom authentication system initialized');
}

// 인증 미들웨어
function requireAuth(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    } else {
        return res.status(401).json({ 
            success: false, 
            error: '로그인이 필요합니다.' 
        });
    }
}

// 인증 상태 확인 함수
function isAuthenticated(req) {
    return req.session && req.session.userId;
}

module.exports = {
    setupCustomAuth,
    requireAuth,
    isAuthenticated
};