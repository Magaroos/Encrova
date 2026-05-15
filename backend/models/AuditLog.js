const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    fileId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'File',
        required: true
    },
    fileName: {
        type: String,
        required: true
    },
    accessedBy: {
        type: String,
        required: true
    },
    accessedAt: {
        type: Date,
        default: Date.now
    },
    ipAddress: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['success', 'failed'],
        required: true
    },
    failReason: {
        type: String,
        enum: ['expired', 'wrong password', 'limit reached', 'unauthorized', null],
        default: null
    }
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);