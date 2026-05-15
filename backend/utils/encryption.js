const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';

// Encrypt file buffer
const encryptFile = (buffer) => {
    const key = crypto.randomBytes(32);
    const iv = crypto.randomBytes(16);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);

    return {
        encryptedBuffer: encrypted,
        encryptionKey: key.toString('hex'),
        iv: iv.toString('hex')
    };
};

// Decrypt file buffer
const decryptFile = (encryptedBuffer, encryptionKeyHex, ivHex) => {
    const key = Buffer.from(encryptionKeyHex, 'hex');
    const iv = Buffer.from(ivHex, 'hex');

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    const decrypted = Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);

    return decrypted;
};

module.exports = { encryptFile, decryptFile };