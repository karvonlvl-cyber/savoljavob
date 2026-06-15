// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB-ga ulanish (Mahalliy yoki MongoDB Atlas havolasi)
mongoose.connect('mongodb://localhost:27017/quizmaster', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("MongoDB-ga muvaffaqiyatli ulandi"))
  .catch(err => console.error("Ma'lumotlar bazasiga ulanishda xatolik:", err));

// 1. FOYDALANUVCHI PROGRESSI UCHUN SCHEMA
const UserProgressSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    totalScore: { type: Number, default: 0 },
    quizzesTaken: { type: Number, default: 0 },
    highestPercent: { type: Number, default: 0 },
    subjectLogs: { type: Map, of: Object, default: {} }
});
const Progress = mongoose.model('Progress', UserProgressSchema);

// 2. SAVOLLAR UCHUN SCHEMA
const QuestionSchema = new mongoose.Schema({
    subject: String,
    difficulty: String,
    question: { en: String, uz: String, ru: String, ar: String },
    options: [String],
    answer: String
});
const Question = mongoose.model('Question', QuestionSchema);

// ---- API ENDPOINTLARI ----

// Foydalanuvchi progressini yuklash
app.get('/api/progress/:userId', async (req, res) => {
    try {
        let progress = await Progress.findOne({ userId: req.params.userId });
        if (!progress) {
            progress = new Progress({ userId: req.params.userId });
            await progress.save();
        }
        res.json(progress);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Foydalanuvchi progressini yangilash (Saqlash)
app.post('/api/progress/:userId', async (req, res) => {
    try {
        const { totalScore, quizzesTaken, highestPercent, subjectLogs } = req.body;
        const progress = await Progress.findOneAndUpdate(
            { userId: req.params.userId },
            { totalScore, quizzesTaken, highestPercent, subjectLogs },
            { new: true, upsert: true }
        );
        res.json(progress);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Fan va qiyinchilik darajasiga qarab savollarni bazadan olish
app.get('/api/questions/:subject/:difficulty', async (req, res) => {
    try {
        const { subject, difficulty } = req.params;
        const questions = await Question.find({ subject, difficulty });
        res.json(questions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// AI Tutor uchun so'rovlarni qabul qilish
app.post('/api/tutor/chat', async (req, res) => {
    try {
        const { message, lang } = req.body;
        
        // Bu yerga xohlasangiz OpenAI yoki boshqa haqiqiy AI API-ni ulashingiz mumkin.
        // Hozircha backend orqali aqlli javob qaytarish logikasi:
        let reply = `Backend received: "${message}". AI analysis pending setup.`;
        
        // Simulyatsiya qilingan javob qaytarish mexanizmi (Backend darajasida)
        if(message.toLowerCase().includes('3x')) {
            reply = lang === 'uz' ? "**Backend yechimi:** `3x + 7 = 22` -> `3x = 15` -> `x = 5`." : "Solution for `3x + 7 = 22` is `x = 5`.";
        } else if(message.toLowerCase().includes('grammar') || message.toLowerCase().includes('perfect')) {
            reply = lang === 'uz' ? "Present Perfect hozirgi zamon bilan bog'liq natijani ko'rsatadi." : "Present Perfect links past actions to the present.";
        } else {
            reply = lang === 'uz' ? "Savolingiz qabul qilindi. Bu backend tizimidan qaytgan avtomatik javob." : "Question received by the server node.";
        }

        res.json({ reply });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Serverni ishga tushirish
const PORT = 5000;
app.listen(PORT, () => console.log(`Server hovzirda http://localhost:${PORT} portida ishlamoqda`));