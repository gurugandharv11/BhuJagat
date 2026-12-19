import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');

export type SmsProvider = 'none' | 'msg91' | 'fast2sms' | 'twilio';

const rawProvider = String(process.env.SMS_PROVIDER || 'none').toLowerCase() as SmsProvider;
const smsProvider: SmsProvider = ['msg91', 'fast2sms', 'twilio'].includes(rawProvider) ? rawProvider : 'none';

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 4000),
  JWT_SECRET: process.env.JWT_SECRET || 'bhujagat-dev-jwt-secret-change-in-production-min-32-chars',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  DB_PATH: process.env.DB_PATH || path.join(rootDir, 'data', 'bhujagat.sqlite'),
  UPLOAD_DIR: process.env.UPLOAD_DIR || path.join(rootDir, 'uploads'),
  FRONTEND_ORIGIN: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  // Real SMS OTP Configuration
  SMS_PROVIDER: smsProvider,
  MSG91_AUTH_KEY: process.env.MSG91_AUTH_KEY || '',
  MSG91_TEMPLATE_ID: process.env.MSG91_TEMPLATE_ID || '',
  FAST2SMS_API_KEY: process.env.FAST2SMS_API_KEY || '',
  FAST2SMS_SENDER_ID: process.env.FAST2SMS_SENDER_ID || '',
  FAST2SMS_MESSAGE_ID: process.env.FAST2SMS_MESSAGE_ID || '',
  TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID || '',
  TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN || '',
  TWILIO_FROM_NUMBER: process.env.TWILIO_FROM_NUMBER || '',
  // Only allow demo OTP if explicitly enabled AND no real SMS provider is configured
  OTP_DEMO_MODE: process.env.OTP_DEMO_MODE === 'true' && smsProvider === 'none',
  // External integration flags
  UP_BHULEKH_API_ENABLED: process.env.UP_BHULEKH_API_ENABLED === 'true',
  UP_BHUNAKSHA_API_ENABLED: process.env.UP_BHUNAKSHA_API_ENABLED === 'true',
  BIHAR_BHUMI_API_ENABLED: process.env.BIHAR_BHUMI_API_ENABLED === 'true',
  BIHAR_BHUABHILEKH_API_ENABLED: process.env.BIHAR_BHUABHILEKH_API_ENABLED === 'true',
  GIS_LAND_DNA_API_ENABLED: process.env.GIS_LAND_DNA_API_ENABLED === 'true',
  AI_FUTURE_VISION_URL: process.env.AI_FUTURE_VISION_URL || '',
  RAZORPAY_ENABLED: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
  KYC_PROVIDER_ENABLED: Boolean(process.env.KYC_PROVIDER_API_KEY),
};
