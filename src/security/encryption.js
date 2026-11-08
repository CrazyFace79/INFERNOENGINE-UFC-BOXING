import { SecurityConfig } from '@/config/security';

/**
 * @fileoverview Basic client-side data encryption for obfuscation.
 * WARNING: This is NOT a substitute for proper server-side security.
 * The key is exposed in the client-side bundle.
 */

const key = SecurityConfig.ENCRYPTION_KEY;

/**
 * A simple XOR-based encryption function to obfuscate strings.
 * @param {string} str - The string to encrypt.
 * @returns {string} The encrypted string, Base64 encoded.
 */
export const encryptData = (str) => {
  if (typeof str !== 'string' || !str) return null;
  try {
    const textEncoder = new TextEncoder();
    const keyEncoder = new TextEncoder();
    const strBytes = textEncoder.encode(str);
    const keyBytes = keyEncoder.encode(key);
    
    const encryptedBytes = strBytes.map((byte, i) => byte ^ keyBytes[i % keyBytes.length]);
    
    return btoa(String.fromCharCode.apply(null, encryptedBytes));
  } catch (e) {
    console.error('Encryption failed:', e);
    return null;
  }
};

/**
 * Decrypts a string that was encrypted with `encryptData`.
 * @param {string} encryptedStr - The Base64 encoded encrypted string.
 * @returns {string} The decrypted string.
 */
export const decryptData = (encryptedStr) => {
  if (typeof encryptedStr !== 'string' || !encryptedStr) return null;
  try {
    const encryptedBytes = atob(encryptedStr).split('').map(c => c.charCodeAt(0));
    const keyEncoder = new TextEncoder();
    const keyBytes = keyEncoder.encode(key);

    const decryptedBytes = encryptedBytes.map((byte, i) => byte ^ keyBytes[i % keyBytes.length]);
    
    const textDecoder = new TextDecoder();
    return textDecoder.decode(new Uint8Array(decryptedBytes));
  } catch (e) {
    console.error('Decryption failed:', e);
    return null;
  }
};