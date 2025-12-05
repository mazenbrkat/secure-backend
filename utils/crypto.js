// backend/utils/crypto.js
const CryptoJS = require("crypto-js");
const AES_SECRET = process.env.AES_SECRET;

function encrypt(text) {
  return CryptoJS.AES.encrypt(text, AES_SECRET).toString();
}

function decrypt(cipherText) {
  const bytes = CryptoJS.AES.decrypt(cipherText, AES_SECRET);
  return bytes.toString(CryptoJS.enc.Utf8);
}

module.exports = { encrypt, decrypt };
