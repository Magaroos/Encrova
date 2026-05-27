const cron = require('node-cron');
const File = require('./models/File');
const cloudinary = require('./config/cloudinary');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const fileRoutes = require('./routes/fileRoutes');
const { protect } = require('./middleware/authMiddleware');
const ShareGroup = require('./models/ShareGroup')
const aiRoutes = require('./routes/aiRoutes')

dotenv.config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
    origin: ['http://localhost:5173', 'https://your-frontend.vercel.app'],
    credentials: true
}));
app.use(express.json());


// Connect to MongoDB
connectDB();
// Run cleanup once on server start
const runCleanup = async () => {
    try {
        const expiredFiles = await File.find({ expiryDate: { $lt: new Date() } })
        for (const file of expiredFiles) {
            await cloudinary.uploader.destroy(file.cloudinaryPublicId, { resource_type: 'raw' })
            await File.findByIdAndDelete(file._id)
            console.log(`Deleted expired file on startup: ${file.originalName}`)
        }
    } catch (error) {
        console.log('Startup cleanup error:', error)
    }
}
runCleanup()

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/ai', aiRoutes)

// Test protected route
app.get('/api/test', protect, (req, res) => {
    res.json({ message: 'You are authorized', user: req.user });
});

// Test route
app.get('/', (req, res) => {
    res.json({ message: 'Encrova API is running' });
});
// Auto delete expired files every hour
cron.schedule('* * * * *', async () => {
    try {
        const expiredFiles = await File.find({
            expiryDate: { $lt: new Date() }
        })

        for (const file of expiredFiles) {
            await cloudinary.uploader.destroy(file.cloudinaryPublicId, {
                resource_type: 'raw'
            })
            await File.findByIdAndDelete(file._id)
            console.log(`Deleted expired file: ${file.originalName}`)
        }

        // Also delete expired ShareGroups
        const expiredGroups = await ShareGroup.find({
            expiryDate: { $lt: new Date() }
        })

        for (const group of expiredGroups) {
            await ShareGroup.findByIdAndDelete(group._id)
            console.log(`Deleted expired group`)
        }

    } catch (error) {
        console.log('Cron job error:', error)
    }
})
// Start server
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});