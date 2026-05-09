const CryptoJS = require('crypto-js');

const SECRET_KEY = process.env.ENCRYPTION_KEY || 'default_secret_key_32_chars_long!!';

// AES Encryption
const encryptData = (data) => {
    return CryptoJS.AES.encrypt(JSON.stringify(data), SECRET_KEY).toString();
};

// AES Decryption
const decryptData = (ciphertext) => {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
};

// SHA-256 Hashing
const hashData = (data) => {
    return CryptoJS.SHA256(data).toString();
};

module.exports = { encryptData, decryptData, hashData };
