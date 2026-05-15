const express = require('express')
const router = express.Router()
const { chatbot, passwordStrength } = require('../controllers/aiController')
const jwt = require('jsonwebtoken')

// ✅ Optional auth — manually decodes token without blocking if missing/invalid
const optionalAuth = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1]
            const decoded = jwt.verify(token, process.env.JWT_SECRET)
            req.user = decoded // attach user to request
        }
    } catch (err) {
        // invalid token — just continue as guest, don't block
    }
    next()
}

// ✅ Works for guests AND logged-in users
// Guest → general Encrova questions only
// Logged in → fetches real DB data and answers personal questions
router.post('/chat', optionalAuth, chatbot)

// ✅ Public — no login needed
router.post('/passwordstrength', passwordStrength)

module.exports = router