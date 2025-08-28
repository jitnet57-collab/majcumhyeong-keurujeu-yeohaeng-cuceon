const express = require('express');
const cors = require('cors');
const path = require('path');
const recommendRoute = require('./routes/recommend');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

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
