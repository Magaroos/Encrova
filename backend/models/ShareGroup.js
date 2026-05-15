const mongoose = require('mongoose');

const shareGroupSchema = new mongoose.Schema({
    files: [{
        fileId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'File',
            required: true
        },
        fileName: {
            type: String,
            required: true
        }
    }],
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sharedWith: {
        type: String,
        required: true
    },
    sharePassword: {
        type: String,
        required: true
    },
    expiryDate: {
        type: Date,
        default: null
    },
    isOneTimeDownload: {
        type: Boolean,
        default: false
    },
    downloadCount: {
        type: Number,
        default: 0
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

module.exports = mongoose.model('ShareGroup', shareGroupSchema)