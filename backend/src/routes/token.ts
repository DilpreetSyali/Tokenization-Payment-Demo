import express from 'express';
import crypto from 'crypto';
import Token from '../models/Token';

const router = express.Router();

router.post('/tokenize', async (req, res) => {
  try {
    const {
      cardNumber,
      expiryMonth,
      expiryYear,
      cvv,
      userId,          // this will be stored as createdBy
    } = req.body;

    if (!cardNumber || !expiryMonth || !expiryYear || !cvv || !userId) {
      return res
        .status(400)
        .json({ success: false, message: 'Missing card fields' });
    }

    const tokenId = crypto.randomUUID();
    const cardLast4 = String(cardNumber).slice(-4);

    // demo encryption placeholder – you should replace with your real encrypt() util
    const encryptedCard = {
      iv: 'demo-iv',
      encryptedData: 'demo-data',
      authTag: 'demo-tag',
    };

    const expiresAt = new Date(Date.now() + 30 * 1000); // 30 seconds

    const doc = await Token.create({
      tokenId,
      cardLast4,
      expiryMonth,
      expiryYear,
      encryptedCard,
      status: 'ACTIVE',
      createdBy: userId,
      used: false,
      expiresAt,
    });

    return res.json({
      success: true,
      tokenId: doc.tokenId,
      cardLast4: doc.cardLast4,
      expiresAt: doc.expiresAt,
    });
  } catch (e) {
    console.error('tokenize error:', e);
    return res
      .status(500)
      .json({ success: false, message: 'Server error while tokenizing' });
  }
});

export default router;
