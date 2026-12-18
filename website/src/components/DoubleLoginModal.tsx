import React, { useState } from 'react';
import { ShieldCheck, Lock, X, RefreshCw } from 'lucide-react';
import type { StaffAccount } from '../lib/portalStore';

interface DoubleLoginModalProps {
  open: boolean;
  actionTitle: string;
  activeStaff: StaffAccount | null;
  isAdmin: boolean;
  onClose: () => void;
  onVerified: () => void;
  onNeedPrimaryLogin: () => void;
}

function makeMathCheck() {
  const a = Math.floor(12 + Math.random() * 18);
  const b = Math.floor(4 + Math.random() * 9);
  return { a, b, ans: String(a + b) };
}

export const DoubleLoginModal: React.FC<DoubleLoginModalProps> = ({
  open,
  actionTitle,
  activeStaff,
  isAdmin,
  onClose,
  onVerified,
  onNeedPrimaryLogin,
}) => {
  const [confirmSecret, setConfirmSecret] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [math, setMath] = useState(makeMathCheck);
  const [error, setError] = useState('');

  if (!open) return null;

  const hasPrimary = Boolean(activeStaff || isAdmin);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!hasPrimary) {
      onNeedPrimaryLogin();
      return;
    }
    const expectedPwd = isAdmin ? '123456' : activeStaff?.password || '123456';
    if (confirmSecret.trim() !== expectedPwd) {
      setError('Step 2 Password / Security Code does not match your account password.');
      return;
    }
    if (captchaInput.trim() !== math.ans) {
      setError('Security CAPTCHA sum is incorrect.');
      setMath(makeMathCheck());
      setCaptchaInput('');
      return;
    }
    setConfirmSecret('');
    setCaptchaInput('');
    onVerified();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-slate-700 p-6 shadow-2xl space-y-4 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black">Double-Login Security Verification</h3>
              <p className="text-[11px] text-slate-500">Required to open: {actionTitle}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        {!hasPrimary ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 p-4 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <div>
                <p className="font-extrabold">Step 1 Login Required First</p>
                <p className="mt-1">
                  To protect confidential pricing, brochures, Excel sheets, order forms, and channel partner records, please sign in with your Sales Designation or Channel Partner account first.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNeedPrimaryLogin();
              }}
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700"
            >
              Proceed to Step 1 Sales / Partner Login →
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2.5 text-xs">
              Step 1 Verified: <strong>{isAdmin ? 'Master Admin' : `${activeStaff?.name} (${activeStaff?.role})`}</strong>
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">
                Step 2 Confirmation: Re-enter Account Password
              </label>
              <input
                type="password"
                required
                value={confirmSecret}
                onChange={(e) => setConfirmSecret(e.target.value)}
                placeholder="Confirm your password to unlock..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold mb-1">Human Security Check</label>
              <div className="flex items-center gap-2">
                <div className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 font-mono font-black text-indigo-800 dark:text-indigo-300 text-sm">
                  {math.a} + {math.b} = ?
                </div>
                <input
                  type="text"
                  required
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  placeholder="Answer"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold outline-none"
                />
                <button
                  type="button"
                  onClick={() => setMath(makeMathCheck())}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {error && <p className="text-xs font-bold text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700"
            >
              Verify Double Login &amp; Unlock Access
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
