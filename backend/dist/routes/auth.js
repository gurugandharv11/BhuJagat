import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getDb } from '../db/database.js';
import { env } from '../config/env.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { writeAuditLog } from '../utils/audit.js';
import { sendRealSmsOtp } from '../services/smsService.js';
const router = Router();
const sendOtpSchema = z.object({
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
});
const verifyOtpSchema = z.object({
    phone: z.string().regex(/^[6-9]\d{9}$/),
    otp: z.string().regex(/^\d{6}$/, 'OTP must be 6 digits'),
    name: z.string().min(2).max(120).optional(),
    role: z.enum(['USER', 'SELLER', 'AGENT']).optional(),
    preferredLang: z.enum(['hi', 'hinglish', 'en']).optional(),
});
function hashOtp(phone, otp) {
    return crypto.createHash('sha256').update(`${phone}:${otp}:${env.JWT_SECRET}`).digest('hex');
}
router.post('/otp/send', async (req, res) => {
    const parsed = sendOtpSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Enter a valid 10-digit Indian mobile number' });
        return;
    }
    const db = getDb();
    const { phone } = parsed.data;
    // Throttle repeated sends: max 1 OTP per 30 seconds per number
    const recent = db.prepare(`
    SELECT created_at, expires_at FROM otp_challenges
    WHERE phone = ? ORDER BY created_at DESC LIMIT 1
  `).get(phone);
    if (recent?.expires_at && recent.expires_at > Date.now() + 9 * 60 * 1000 + 30 * 1000) {
        res.status(429).json({ error: 'Please wait 30 seconds before requesting another OTP.' });
        return;
    }
    const otp = String(100000 + crypto.randomInt(0, 899999));
    const otpHash = hashOtp(phone, otp);
    const expiresAt = Date.now() + 10 * 60 * 1000;
    if (env.SMS_PROVIDER !== 'none') {
        try {
            const smsResult = await sendRealSmsOtp(phone, otp);
            if (!smsResult.sent) {
                res.status(502).json({
                    error: smsResult.error || 'Failed to deliver SMS OTP. Please check SMS gateway settings.',
                    provider: smsResult.provider,
                });
                return;
            }
            db.prepare(`
        INSERT INTO otp_challenges (id, phone, otp_hash, expires_at)
        VALUES (?, ?, ?, ?)
      `).run(crypto.randomUUID(), phone, otpHash, expiresAt);
            res.json({
                ok: true,
                phone,
                expiresInSeconds: 600,
                provider: smsResult.provider,
                realSmsSent: true,
                message: 'OTP sent to your mobile phone via SMS.',
            });
            return;
        }
        catch (err) {
            res.status(502).json({ error: err?.message || 'Unable to reach SMS gateway.' });
            return;
        }
    }
    // No real SMS gateway configured: never silently fake delivery!
    if (!env.OTP_DEMO_MODE) {
        res.status(503).json({
            error: 'Real SMS gateway is not configured yet. Add SMS_PROVIDER (msg91 / fast2sms / twilio) and API key in backend/.env to deliver OTP to phones.',
            realSmsSent: false,
        });
        return;
    }
    // Explicit opt-in dev fallback only when OTP_DEMO_MODE=true
    db.prepare(`
    INSERT INTO otp_challenges (id, phone, otp_hash, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(crypto.randomUUID(), phone, otpHash, expiresAt);
    console.log(`[BhuJagat DEV OTP] Phone: ${phone} | OTP: ${otp}`);
    res.json({
        ok: true,
        phone,
        expiresInSeconds: 600,
        realSmsSent: false,
        message: 'OTP generated in explicit local OTP_DEMO_MODE.',
    });
});
router.post('/otp/verify', (req, res) => {
    const parsed = verifyOtpSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid OTP input' });
        return;
    }
    const db = getDb();
    const { phone, otp, name, role, preferredLang } = parsed.data;
    const challenge = db.prepare(`
    SELECT * FROM otp_challenges
    WHERE phone = ? AND consumed_at IS NULL
    ORDER BY created_at DESC LIMIT 1
  `).get(phone);
    if (!challenge) {
        res.status(400).json({ error: 'No active OTP found for this number. Please request a new OTP.' });
        return;
    }
    if (Number(challenge.expires_at) < Date.now()) {
        res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
        return;
    }
    if (Number(challenge.attempts) >= 5) {
        res.status(429).json({ error: 'Too many invalid attempts. Request a fresh OTP.' });
        return;
    }
    const matches = challenge.otp_hash === hashOtp(phone, otp);
    if (!matches) {
        db.prepare('UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = ?').run(String(challenge.id));
        res.status(400).json({ error: 'Incorrect OTP. Please try again.' });
        return;
    }
    db.prepare('UPDATE otp_challenges SET consumed_at = ? WHERE id = ?').run(Date.now(), String(challenge.id));
    let user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
    if (!user) {
        const id = crypto.randomUUID();
        const assignedRole = role || 'USER';
        db.prepare(`
      INSERT INTO users (id, phone, name, role, preferred_lang, is_phone_verified, consent_data_sharing)
      VALUES (?, ?, ?, ?, ?, 1, 0)
    `).run(id, phone, name || `Kisan User ${phone.slice(-4)}`, assignedRole, preferredLang || 'hi');
        user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
        writeAuditLog(db, {
            actorId: id,
            actorRole: assignedRole,
            action: 'USER_REGISTERED',
            targetType: 'USER',
            targetId: id,
            metadata: { phoneMasked: `******${phone.slice(-4)}` },
        });
    }
    else if (name || preferredLang) {
        db.prepare(`
      UPDATE users SET
        name = COALESCE(?, name),
        preferred_lang = COALESCE(?, preferred_lang),
        is_phone_verified = 1,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(name || null, preferredLang || null, String(user.id));
        user = db.prepare('SELECT * FROM users WHERE id = ?').get(String(user.id));
    }
    const authUser = {
        id: String(user.id),
        phone: String(user.phone),
        name: String(user.name),
        role: String(user.role),
        kycStatus: String(user.kyc_status),
        preferredLang: String(user.preferred_lang),
    };
    const token = signToken(authUser);
    res.json({
        token,
        user: {
            ...authUser,
            consentDataSharing: Boolean(user.consent_data_sharing),
            isPhoneVerified: Boolean(user.is_phone_verified),
        },
    });
});
// Quick demo persona login (ONLY enabled in OTP_DEMO_MODE so reviewers can explore Buyer / Seller / Admin flows)
router.post('/demo-login', (req, res) => {
    if (!env.OTP_DEMO_MODE) {
        res.status(403).json({ error: 'Demo login is disabled in production mode.' });
        return;
    }
    const phoneMap = {
        admin: '9000000001',
        verifier: '9000000002',
        seller: '9000000003',
        agent: '9000000004',
        buyer: '9000000005',
    };
    const persona = String(req.body?.persona || 'buyer');
    const phone = phoneMap[persona];
    if (!phone) {
        res.status(400).json({ error: 'Unknown demo persona.' });
        return;
    }
    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
    if (!user) {
        res.status(404).json({ error: 'Demo account missing.' });
        return;
    }
    const authUser = {
        id: String(user.id),
        phone: String(user.phone),
        name: String(user.name),
        role: String(user.role),
        kycStatus: String(user.kyc_status),
        preferredLang: String(user.preferred_lang),
    };
    res.json({
        token: signToken(authUser),
        demoLogin: true,
        user: { ...authUser, isPhoneVerified: true, consentDataSharing: Boolean(user.consent_data_sharing) },
    });
});
router.get('/me', requireAuth, (req, res) => {
    const db = getDb();
    const user = db.prepare('SELECT id, phone, name, email, role, preferred_lang, is_phone_verified, kyc_status, consent_data_sharing, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
    }
    res.json({ user });
});
router.patch('/me', requireAuth, (req, res) => {
    const schema = z.object({
        name: z.string().min(2).max(120).optional(),
        email: z.string().email().optional().or(z.literal('')),
        preferredLang: z.enum(['hi', 'hinglish', 'en']).optional(),
        consentDataSharing: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile update' });
        return;
    }
    const db = getDb();
    const d = parsed.data;
    db.prepare(`
    UPDATE users SET
      name = COALESCE(?, name),
      email = COALESCE(?, email),
      preferred_lang = COALESCE(?, preferred_lang),
      consent_data_sharing = COALESCE(?, consent_data_sharing),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(d.name ?? null, d.email !== undefined ? d.email : null, d.preferredLang ?? null, d.consentDataSharing !== undefined ? (d.consentDataSharing ? 1 : 0) : null, req.user.id);
    const updated = db.prepare('SELECT id, phone, name, email, role, preferred_lang, is_phone_verified, kyc_status, consent_data_sharing FROM users WHERE id = ?').get(req.user.id);
    res.json({ user: updated });
});
router.post('/kyc/request', requireAuth, (_req, res) => {
    res.json({
        ok: false,
        providerConnected: env.KYC_PROVIDER_ENABLED,
        message: env.KYC_PROVIDER_ENABLED
            ? 'KYC verification session initialized.'
            : 'Optional KYC provider is not configured in this environment. No Aadhaar/PAN data is collected here.',
    });
});
export default router;
//# sourceMappingURL=auth.js.map