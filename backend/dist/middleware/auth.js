import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getDb } from '../db/database.js';
export function signToken(user) {
    return jwt.sign({ sub: user.id, role: user.role, phone: user.phone }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}
function resolveUser(header) {
    if (!header || !header.startsWith('Bearer '))
        return undefined;
    const token = header.slice(7).trim();
    if (!token)
        return undefined;
    try {
        const payload = jwt.verify(token, env.JWT_SECRET);
        const db = getDb();
        const row = db.prepare(`
      SELECT id, phone, name, role, kyc_status, preferred_lang, is_active
      FROM users WHERE id = ?
    `).get(payload.sub);
        if (!row || !row.is_active)
            return undefined;
        return {
            id: String(row.id),
            phone: String(row.phone),
            name: String(row.name),
            role: String(row.role),
            kycStatus: String(row.kyc_status),
            preferredLang: String(row.preferred_lang),
        };
    }
    catch {
        return undefined;
    }
}
export function optionalAuth(req, _res, next) {
    req.user = resolveUser(req.headers.authorization);
    next();
}
export function requireAuth(req, res, next) {
    const user = resolveUser(req.headers.authorization);
    if (!user) {
        res.status(401).json({ error: 'Authentication required. Please log in with OTP.' });
        return;
    }
    req.user = user;
    next();
}
export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required.' });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({ error: 'You do not have permission to perform this action.' });
            return;
        }
        next();
    };
}
//# sourceMappingURL=auth.js.map