import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, Smartphone, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../services/api';
import { pickText } from '../i18n/translations';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, loginWithToken, lang } = useApp();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  if (!authModalOpen) return null;

  const sendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setStatusMsg('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/otp/send', {
        method: 'POST',
        body: JSON.stringify({ phone: phone.trim() }),
      });
      setOtp('');
      setStep('otp');
      setResendIn(30);
      setStatusMsg(
        res.realSmsSent
          ? pickText(
              lang,
              `+91-${phone.trim()} पर SMS द्वारा 6 अंकों का OTP भेजा गया है।`,
              `A 6-digit OTP has been sent via SMS to +91-${phone.trim()}.`
            )
          : pickText(
              lang,
              `+91-${phone.trim()} के लिए OTP जनरेट किया गया है।`,
              `OTP generated for +91-${phone.trim()}.`
            )
      );
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/otp/verify', {
        method: 'POST',
        body: JSON.stringify({
          phone: phone.trim(),
          otp: otp.trim(),
          name: name.trim() || undefined,
          preferredLang: lang,
        }),
      });
      loginWithToken(res.token, res.user);
      setStep('phone');
      setOtp('');
      setStatusMsg('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl bg-[#fffdf8] p-6 shadow-2xl border border-[#dfd8c9] animate-rise">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-[#f2ece0]"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-[#efeae0] p-2.5 text-[#0c3322]">
            <Smartphone className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0c3322]">
              {pickText(lang, 'मोबाइल OTP लॉग-इन', 'Mobile OTP Login')}
            </h2>
            <p className="text-xs text-[#525d56]">
              {pickText(lang, 'आपके फोन पर 6 अंकों का SMS OTP भेजा जाएगा', 'A 6-digit OTP will be sent to your phone via SMS')}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800 leading-relaxed">
            {error}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={sendOtp} className="space-y-3.5">
            <div>
              <label className="bhu-label">{pickText(lang, '10 अंकों का मोबाइल नंबर', '10-digit Mobile Number')}</label>
              <div className="flex items-center gap-2">
                <span className="flex min-h-[46px] items-center rounded-xl border-[1.5px] border-[#d5cfc0] bg-[#f4efe5] px-3 text-sm font-bold text-[#0c3322]">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="bhu-input text-base tracking-wider font-semibold"
                />
              </div>
            </div>
            <div>
              <label className="bhu-label">{pickText(lang, 'आपका नाम (नए खाते के लिए)', 'Your Name (for new users)')}</label>
              <input
                type="text"
                placeholder={pickText(lang, 'जैसे: राम प्रसाद यादव', 'e.g. Ram Prasad Yadav')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bhu-input"
              />
            </div>
            <button type="submit" disabled={loading || phone.length !== 10} className="bhu-btn-primary w-full">
              {loading ? pickText(lang, 'भेजा जा रहा है...', 'Sending OTP...') : pickText(lang, 'फोन पर OTP भेजें', 'Send OTP via SMS')}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="space-y-3.5">
            {statusMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-[#b9d4c2] bg-[#edf5ef] p-3 text-xs font-semibold text-[#0c3322]">
                <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#165237]" />
                <span>{statusMsg}</span>
              </div>
            )}
            <div>
              <label className="bhu-label">{pickText(lang, '6 अंकों का OTP दर्ज करें', 'Enter 6-digit OTP from SMS')}</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                placeholder="• • • • • •"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="bhu-input text-center text-2xl font-bold tracking-[0.4em]"
              />
            </div>
            <button type="submit" disabled={loading || otp.length !== 6} className="bhu-btn-primary w-full">
              <ShieldCheck className="h-4 w-4" />
              <span>{loading ? pickText(lang, 'जाँच हो रही है...', 'Verifying...') : pickText(lang, 'सत्यापित करें और आगे बढ़ें', 'Verify & Continue')}</span>
            </button>
            <div className="flex items-center justify-between pt-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => { setStep('phone'); setOtp(''); setError(''); setStatusMsg(''); }}
                className="text-[#0c3322] hover:underline"
              >
                {pickText(lang, 'मोबाइल नंबर बदलें', 'Change number')}
              </button>
              <button
                type="button"
                disabled={resendIn > 0 || loading}
                onClick={() => sendOtp()}
                className="inline-flex items-center gap-1 text-[#b85d1e] hover:underline disabled:opacity-50 disabled:no-underline"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {resendIn > 0
                  ? pickText(lang, `दोबारा भेजें (${resendIn}s)`, `Resend (${resendIn}s)`)
                  : pickText(lang, 'OTP दोबारा भेजें', 'Resend OTP')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
