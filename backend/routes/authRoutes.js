const express = require('express')
const router = express.Router()
const { register, login, updateName, updatePassword, checkDeleteEligibility, deleteAccount } = require('../controllers/authController')
const { protect } = require('../middleware/authMiddleware')

router.post('/register', register)
router.post('/login', login)
router.put('/updatename', protect, updateName)
router.put('/updatepassword', protect, updatePassword)
router.get('/check-delete', protect, checkDeleteEligibility)
router.delete('/deleteaccount', protect, deleteAccount)

module.exports = router