const mongoose = require('mongoose');

const shareHistorySchema = new mongoose.Schema({
    fileId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'File',
        default: null
    },
    fileName: {
        type: String,
        required: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sharedWith: {
        type: String,
        required: true
    },
    sharedOn: {
        type: Date,
        default: Date.now
    },
    expiryDate: {
        type: Date,
        default: null
    },
    isOneTimeDownload: {
        type: Boolean,
        default: false
    },
    maxDownloads: {
        type: Number,
        default: null
    },
    isRevoked: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })

module.exports = mongoose.model('ShareHistory', shareHistorySchema)