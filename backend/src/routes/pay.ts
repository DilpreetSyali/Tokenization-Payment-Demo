import express from "express";
import Token from "../models/Token";

const router = express.Router();

router.post("/pay", async (req, res) => {
  try {
    const { tokenId, amount, receiver } = req.body;
    if (!tokenId || !amount || !receiver) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const token = await Token.findOne({ tokenId });
    if (!token) return res.status(404).json({ success: false, message: "Token not found" });

    const now = new Date();
    if (token.expiresAt < now || token.status !== "ACTIVE") {
      return res.status(400).json({ success: false, message: "Token expired or already used" });
    }

    // ⚡ Mock payment processing
    console.log(`Processing ${amount} to ${receiver} using token ${tokenId}`);

    token.status = "USED";
    token.used = true;
    await token.save();

    return res.json({ success: true, message: `Payment of ${amount} to ${receiver} completed!` });
  } catch (err) {
    console.error("Payment error:", err);
    return res.status(500).json({ success: false, message: "Server error during payment" });
  }
});

export default router;
