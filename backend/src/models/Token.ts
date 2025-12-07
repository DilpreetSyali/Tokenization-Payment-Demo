import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEncryptedCard {
  iv: string;
  encryptedData: string;
  authTag: string;
}

export interface IToken extends Document {
  tokenId: string;
  cardLast4: string;
  expiryMonth: number;
  expiryYear: number;
  encryptedCard: IEncryptedCard;
  status: 'ACTIVE' | 'USED' | 'EXPIRED';
  createdBy: string;
  used: boolean;
  expiresAt: Date;
}

const TokenSchema: Schema<IToken> = new Schema(
  {
    tokenId: { type: String, required: true, unique: true },
    cardLast4: { type: String, required: true },
    expiryMonth: { type: Number, required: true },
    expiryYear: { type: Number, required: true },
    encryptedCard: {
      iv: { type: String, required: true },
      encryptedData: { type: String, required: true },
      authTag: { type: String, required: true }
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'USED', 'EXPIRED'],
      default: 'ACTIVE'
    },
    createdBy: { type: String, required: true },
    used: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true }
  },
  { timestamps: true }
);

const Token: Model<IToken> = mongoose.model<IToken>('Token', TokenSchema);

export default Token;
