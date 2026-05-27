const mongoose = require('mongoose')

const deletedAccountSchema = new mongoose.Schema({
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    reason: { type: String, required: true },
    filesDeleted: { type: Number, default: 0 },
    sharesDeleted: { type: Number, default: 0 },
    deletedAt: { type: Date, default: Date.now }
}, { timestamps: true })

module.exports = mongoose.model('DeletedAccount', deletedAccountSchema)