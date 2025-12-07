import express, { Request, Response } from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import crypto from "crypto";

dotenv.config();

const app = express();
app.use(express.json());
app.use(helmet());
app.use(cors());

// -------------------
// In-memory database
// -------------------
const users: any[] = [];
const savedCards: any[] = [];   // store user cards
const tokens: any[] = [];       // store tokenized cards

// -------------------
// Register
// -------------------
app.post("/api/register", (req: Request, res: Response) => {
  const { email, password, name } = req.body;

  if (!email || !password)
    return res.json({ success: false, message: "Email & password required" });

  const exists = users.find(u => u.email === email);
  if (exists)
    return res.json({ success: false, message: "User already exists" });

  const newUser = {
    userId: crypto.randomUUID(),
    email,
    password,
    name,
  };

  users.push(newUser);

  return res.json({
    success: true,
    userId: newUser.userId,
    message: "User registered",
  });
});

// -------------------
// Login
// -------------------
app.post("/api/login", (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (!user)
    return res.json({ success: false, message: "Invalid email or password" });

  return res.json({ success: true, userId: user.userId });
});

// -----------------------------
// Add Card (Tokenize First Time)
// -----------------------------
app.post("/api/tokenize-card", (req: Request, res: Response) => {
  const { userId, cardNumber, expiryMonth, expiryYear, cvv } = req.body;

  if (!userId || !cardNumber || !expiryMonth || !expiryYear || !cvv) {
    return res.status(400).json({ success: false, message: "Missing fields" });
  }

  const cardId = crypto.randomUUID();
  const last4 = cardNumber.slice(-4);

  savedCards.push({
    cardId,
    userId,
    last4,
    expiryMonth,
    expiryYear,
  });

  return res.json({
    success: true,
    cardId,
    tokenId: "tok_" + crypto.randomUUID(),
    message: "Card saved successfully",
  });
});

// -----------------------------
// Get User Cards
// -----------------------------
app.get("/api/cards/:userId", (req: Request, res: Response) => {
  const { userId } = req.params;

  const cards = savedCards.filter(c => c.userId === userId);

  return res.json({
    success: true,
    cards
  });
});

// -----------------------------
// Tokenize a saved card (Use This Card button)
// -----------------------------
app.post("/api/tokenize", (req: Request, res: Response) => {
  const { cardId, userId } = req.body;

  const card = savedCards.find(c => c.cardId === cardId && c.userId === userId);

  if (!card) {
    return res.status(404).json({ success: false, message: "Card not found" });
  }

  const tokenId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 30 * 1000); // 30 sec

  tokens.push({
    tokenId,
    userId,
    cardId,
    last4: card.last4,
    expiresAt,
    used: false,
    status: "ACTIVE"
  });

  return res.json({
    success: true,
    tokenId,
    last4: card.last4,
    expiresAt
  });
});

// -----------------------------
// Pay With Token
// -----------------------------
app.post("/api/payment", (req: Request, res: Response) => {
  const { tokenId, amount, receiver } = req.body;

  const token = tokens.find(t => t.tokenId === tokenId);

  if (!token)
    return res.json({ success: false, message: "Token not found" });

  if (token.used)
    return res.json({ success: false, message: "Token already used" });

  if (token.expiresAt < new Date())
    return res.json({ success: false, message: "Token expired" });

  token.used = true;
  token.status = "USED";

  return res.json({
    success: true,
    message: `Payment of ₹${amount} to ${receiver} successful`
  });
});

// -------------------
// Start Server
// -------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
