import { env } from '../config/env.js';
/**
 * Real SMS OTP delivery adapter for India (+91).
 * Supports MSG91 (DLT OTP), Fast2SMS (OTP route), and Twilio.
 * Uses Node.js built-in fetch (no extra packages needed).
 */
export async function sendRealSmsOtp(phone10, otp) {
    const provider = env.SMS_PROVIDER;
    if (provider === 'msg91') {
        if (!env.MSG91_AUTH_KEY || !env.MSG91_TEMPLATE_ID) {
            return {
                sent: false,
                provider: 'msg91',
                error: 'MSG91 credentials missing. Set MSG91_AUTH_KEY and MSG91_TEMPLATE_ID in backend/.env.',
            };
        }
        const url = `https://control.msg91.com/api/v5/otp?template_id=${encodeURIComponent(env.MSG91_TEMPLATE_ID)}&mobile=91${phone10}&otp=${encodeURIComponent(otp)}`;
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                authkey: env.MSG91_AUTH_KEY,
                'Content-Type': 'application/json',
            },
        });
        const data = (await res.json().catch(() => ({})));
        if (!res.ok || data.type === 'error') {
            return {
                sent: false,
                provider: 'msg91',
                error: String(data.message || `MSG91 returned status ${res.status}`),
            };
        }
        return { sent: true, provider: 'msg91', providerMessageId: String(data.request_id || '') };
    }
    if (provider === 'fast2sms') {
        if (!env.FAST2SMS_API_KEY) {
            return {
                sent: false,
                provider: 'fast2sms',
                error: 'Fast2SMS API key missing. Set FAST2SMS_API_KEY in backend/.env.',
            };
        }
        const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
            method: 'POST',
            headers: {
                authorization: env.FAST2SMS_API_KEY,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                route: 'otp',
                variables_values: otp,
                numbers: phone10,
            }),
        });
        const data = (await res.json().catch(() => ({})));
        if (!res.ok || data.return === false) {
            return {
                sent: false,
                provider: 'fast2sms',
                error: String(data.message || `Fast2SMS returned status ${res.status}`),
            };
        }
        return { sent: true, provider: 'fast2sms', providerMessageId: String(data.request_id || '') };
    }
    if (provider === 'twilio') {
        if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN || !env.TWILIO_FROM_NUMBER) {
            return {
                sent: false,
                provider: 'twilio',
                error: 'Twilio credentials missing. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM_NUMBER in backend/.env.',
            };
        }
        const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(env.TWILIO_ACCOUNT_SID)}/Messages.json`;
        const body = new URLSearchParams({
            To: `+91${phone10}`,
            From: env.TWILIO_FROM_NUMBER,
            Body: `Your BhuJagat verification OTP is ${otp}. Valid for 10 minutes. Do not share this code with anyone.`,
        });
        const basic = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString('base64');
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: {
                Authorization: `Basic ${basic}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
        });
        const data = (await res.json().catch(() => ({})));
        if (!res.ok) {
            return {
                sent: false,
                provider: 'twilio',
                error: String(data.message || `Twilio returned status ${res.status}`),
            };
        }
        return { sent: true, provider: 'twilio', providerMessageId: String(data.sid || '') };
    }
    return {
        sent: false,
        provider: 'none',
        error: 'No real SMS provider is configured. Set SMS_PROVIDER (msg91, fast2sms, or twilio) and its API credentials in backend/.env.',
    };
}
//# sourceMappingURL=smsService.js.map