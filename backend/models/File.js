const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
    originalName: {
        type: String,
        required: true
    },
    cloudinaryUrl: {
        type: String,
        required: true
    },
    cloudinaryPublicId: {
        type: String,
        required: true
    },
    encryptionKey: {
        type: String,
        required: true
    },
    iv: {
        type: String,
        required: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sharedWith: [
        {
            type: String
        }
    ],
    sharePassword: {
        type: String,
        default: null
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
    }
}, { timestamps: true });

module.exports = mongoose.model('File', fileSchema);