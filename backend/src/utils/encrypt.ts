import crypto from 'crypto';

// Use a 32-byte key (AES-256) and 16-byte IV
const SECRET_KEY = process.env.ENCRYPTION_KEY || '12345678901234567890123456789012'; // 32 chars
const IV = crypto.randomBytes(16);

// Encrypt card details
export function encryptCard(cardNumber: string, cvv: string): string {
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(SECRET_KEY), IV);
  let encrypted = cipher.update(`${cardNumber}|${cvv}`, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  // Prepend IV to use for decryption
  return IV.toString('hex') + ':' + encrypted;
}

// Decrypt card details
export function decryptCard(data: string): { cardNumber: string; cvv: string } {
  const [ivHex, encrypted] = data.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(SECRET_KEY), iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  const [cardNumber, cvv] = decrypted.split('|');
  return { cardNumber, cvv };
}
