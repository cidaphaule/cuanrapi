import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { FounderLoginCard } from './FounderLoginCard';
import type { TranslationDict } from '../i18n/translations';
import type { FounderSession, UserProfile } from '../types';

interface AuthViewProps {
  t: TranslationDict;
  onAuthenticated: (token: string, user: UserProfile, isNewRegistration?: boolean) => void;
  onFounderAuthenticated: (session: FounderSession) => void;
}

const CHAR_ROTATIONS = ['-rotate-6', 'rotate-3', '-rotate-3', 'rotate-6', '-rotate-2', 'rotate-4'];
const CHAR_COLORS = [
  'text-[#0a2472] dark:text-[#93c5fd]',
  'text-[#123499] dark:text-[#fde047]',
  'text-[#051650] dark:text-[#5eaf73]',
  'text-[#1e3a8a] dark:text-white',
  'text-[#0f766e] dark:text-[#6ee7b7]',
  'text-[#1d4ed8] dark:text-[#facc15]',
];

export function AuthView({ t, onAuthenticated, onFounderAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'founder' | 'forgot'>('login');
  const [error, setError] = useState('');
  const [successNotice, setSuccessNotice] = useState('');
  const [loading, setLoading] = useState(false);

  // Login states (Nama Perusahaan / Akun + Password + Preview + CAPTCHA)
  const [loginAccount, setLoginAccount] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [captchaId, setCaptchaId] = useState('');
  const [captchaChallenge, setCaptchaChallenge] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);

  // Forgot Password states (Email -> 6-digit OTP -> New Password)
  const [forgotStep, setForgotStep] = useState<'email' | 'code' | 'reset'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [forgotPreviewCode, setForgotPreviewCode] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotNewPassword, setShowForgotNewPassword] = useState(false);
  const [showForgotConfirmPassword, setShowForgotConfirmPassword] = useState(false);

  // Register states
  const [ownerName, setOwnerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [personalPhone, setPersonalPhone] = useState('');
  const [officePhone, setOfficePhone] = useState('');
  const [address, setAddress] = useState('');
  const [selectedBusinessType, setSelectedBusinessType] = useState('');
  const [customBusinessType, setCustomBusinessType] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  const isOtherSelected =
    selectedBusinessType === 'Lain-lain' ||
    selectedBusinessType === 'Other' ||
    selectedBusinessType === '其他';

  const [captchaError, setCaptchaError] = useState(false);
  const captchaFetchSeqRef = useRef(0);

  const fetchCaptcha = useCallback(async (retryCount = 0) => {
    const seq = ++captchaFetchSeqRef.current;
    setCaptchaLoading(true);
    setCaptchaError(false);
    try {
      const res = await fetch(`/api/auth/captcha?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('captcha_http_error');
      const data = (await res.json()) as { captchaId?: string; challenge?: string };
      if (seq !== captchaFetchSeqRef.current) return;
      if (data.captchaId && data.challenge) {
        setCaptchaId(data.captchaId);
        setCaptchaChallenge(String(data.challenge));
        setCaptchaInput('');
        setCaptchaError(false);
      } else {
        throw new Error('captcha_invalid_payload');
      }
    } catch {
      if (seq !== captchaFetchSeqRef.current) return;
      if (retryCount < 2) {
        window.setTimeout(() => {
          void fetchCaptcha(retryCount + 1);
        }, 450);
        return;
      }
      setCaptchaError(true);
    } finally {
      if (seq === captchaFetchSeqRef.current) {
        setCaptchaLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (mode === 'login') {
      void fetchCaptcha();
    }
  }, [mode, fetchCaptcha]);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessNotice('');

    const normalizedInput = captchaInput.trim().toUpperCase();
    const normalizedExpected = captchaChallenge.trim().toUpperCase();
    if (!captchaId || !normalizedExpected || normalizedInput !== normalizedExpected) {
      setError(t.auth.captchaMismatch);
      void fetchCaptcha();
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountIdentifier: loginAccount,
          companyName: loginAccount,
          password: loginPassword,
          captchaId,
          captchaInput: normalizedInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login gagal.');
        void fetchCaptcha();
        return;
      }
      onAuthenticated(data.token, data.user, false);
    } catch {
      setError('Gagal terhubung ke server.');
      void fetchCaptcha();
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSendCode = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setSuccessNotice('');
    const cleanEmail = forgotEmail.trim();
    if (!cleanEmail) return;

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        previewCode?: string;
      };
      if (!res.ok) {
        setError(data.error || 'Gagal mengirim kode verifikasi.');
        return;
      }
      setForgotPreviewCode(data.previewCode || '');
      setForgotStep('code');
      setForgotCode('');
      setSuccessNotice(
        data.message || `Kode verifikasi 6 digit telah dikirim ke ${cleanEmail}.`
      );
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotVerifyCode = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessNotice('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          code: forgotCode.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || 'Kode verifikasi tidak sesuai.');
        return;
      }
      setForgotStep('reset');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessNotice('');

    if (forgotNewPassword !== forgotConfirmPassword) {
      setError(t.auth.forgotPasswordMismatch);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          code: forgotCode.trim(),
          newPassword: forgotNewPassword,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; message?: string };
      if (!res.ok) {
        setError(data.error || 'Gagal memperbarui kata sandi.');
        return;
      }
      setLoginAccount(forgotEmail.trim());
      setLoginPassword('');
      setForgotStep('email');
      setForgotCode('');
      setForgotPreviewCode('');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
      setMode('login');
      setSuccessNotice(t.auth.forgotSuccessReset);
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessNotice('');
    const finalBusinessType = isOtherSelected
      ? customBusinessType.trim()
      : selectedBusinessType.trim();

    if (!finalBusinessType) {
      setError(t.auth.selectBusinessType);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerName,
          companyName,
          email,
          personalPhone,
          officePhone: officePhone.trim() || undefined,
          address,
          businessType: finalBusinessType,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Pendaftaran gagal.');
        return;
      }
      onAuthenticated(data.token, data.user, true);
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  const openForgotFlow = () => {
    setError('');
    setSuccessNotice('');
    setForgotStep('email');
    setForgotCode('');
    setForgotPreviewCode('');
    if (loginAccount.includes('@')) {
      setForgotEmail(loginAccount.trim());
    }
    setMode('forgot');
  };

  return (
    <div className="mx-auto w-full max-w-2xl py-4 sm:py-6 pb-14">
      <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-4 sm:p-6 md:p-8">
        {/* Segmented Auth Mode Tabs */}
        <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-[#f1f5ff] dark:bg-[#00072d] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg px-1.5 py-2 text-[11px] sm:text-sm font-semibold leading-tight text-center transition-colors cursor-pointer ${
              mode === 'login' || mode === 'forgot'
                ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                : 'text-[#051650] dark:text-[#eef3ff]/75 hover:text-[#00072d]'
            }`}
          >
            {t.auth.loginTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessNotice('');
            }}
            className={`rounded-lg px-1.5 py-2 text-[11px] sm:text-sm font-semibold leading-tight text-center transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[#0a2472] text-white dark:bg-[#1f47b2]'
                : 'text-[#051650] dark:text-[#eef3ff]/75 hover:text-[#00072d]'
            }`}
          >
            {t.auth.registerTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('founder');
              setError('');
              setSuccessNotice('');
            }}
            className={`rounded-lg px-1.5 py-2 text-[11px] sm:text-sm font-semibold leading-tight text-center transition-colors cursor-pointer ${
              mode === 'founder'
                ? 'bg-[#0a2472] text-white dark:bg-[#5eaf73] dark:text-[#00072d]'
                : 'text-[#051650] dark:text-[#eef3ff]/75 hover:text-[#00072d]'
            }`}
          >
            {t.auth.founderTab}
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/50 px-4 py-3 text-sm text-red-700 dark:text-red-200">
            {error}
          </div>
        )}

        {successNotice && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#5eaf73]/60 bg-[#5eaf73]/15 px-4 py-3 text-sm text-[#14532d] dark:text-[#bbf7d0]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#2d7a47] dark:text-[#5eaf73]" />
            <span>{successNotice}</span>
          </div>
        )}

        {mode === 'founder' ? (
          <FounderLoginCard onFounderAuthenticated={onFounderAuthenticated} />
        ) : mode === 'forgot' ? (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#00072d] dark:text-white">
                  {t.auth.forgotTitle}
                </h1>
                <p className="mt-1 text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
                  {t.auth.forgotSubtitle}
                </p>
              </div>
            </div>

            {forgotStep === 'email' && (
              <form onSubmit={handleForgotSendCode} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1.5">
                    {t.auth.forgotEmailLabel}
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#051650]/50 dark:text-white/50" />
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder={t.auth.forgotEmailPlaceholder}
                      className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] pl-10 pr-4 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] dark:hover:bg-[#062ee6] py-3 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Mail className="h-4 w-4" />
                  <span>{loading ? t.auth.forgotSendingBtn : t.auth.forgotSendCodeBtn}</span>
                </button>
              </form>
            )}

            {forgotStep === 'code' && (
              <form onSubmit={handleForgotVerifyCode} className="space-y-4">
                {forgotPreviewCode && (
                  <div className="rounded-xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
                    <span>{t.auth.forgotPreviewHint} </span>
                    <strong className="font-mono-num text-sm tracking-widest">
                      {forgotPreviewCode}
                    </strong>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="text-sm font-medium text-[#00072d] dark:text-white">
                      {t.auth.forgotCodeLabel}
                    </label>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void handleForgotSendCode()}
                      className="text-xs font-semibold text-[#123499] dark:text-[#5eaf73] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {t.auth.forgotResendBtn}
                    </button>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    required
                    value={forgotCode}
                    onChange={(e) => setForgotCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder={t.auth.forgotCodePlaceholder}
                    className="w-full font-mono-num rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-4 py-3 text-center text-lg font-bold tracking-[0.35em] text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || forgotCode.length !== 6}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] dark:hover:bg-[#062ee6] py-3 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{loading ? t.auth.forgotVerifyingBtn : t.auth.forgotVerifyBtn}</span>
                </button>
              </form>
            )}

            {forgotStep === 'reset' && (
              <form onSubmit={handleForgotResetSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1.5">
                    {t.auth.forgotNewPasswordLabel}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showForgotNewPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] pl-4 pr-11 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotNewPassword((prev) => !prev)}
                      aria-label={
                        showForgotNewPassword ? t.auth.hidePasswordLabel : t.auth.showPasswordLabel
                      }
                      className="absolute right-3 inline-flex items-center justify-center rounded-md p-1 text-[#051650]/65 hover:text-[#0a2472] dark:text-white/65 dark:hover:text-white cursor-pointer"
                    >
                      {showForgotNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1.5">
                    {t.auth.forgotConfirmPasswordLabel}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showForgotConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={forgotConfirmPassword}
                      onChange={(e) => setForgotConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] pl-4 pr-11 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotConfirmPassword((prev) => !prev)}
                      aria-label={
                        showForgotConfirmPassword
                          ? t.auth.hidePasswordLabel
                          : t.auth.showPasswordLabel
                      }
                      className="absolute right-3 inline-flex items-center justify-center rounded-md p-1 text-[#051650]/65 hover:text-[#0a2472] dark:text-white/65 dark:hover:text-white cursor-pointer"
                    >
                      {showForgotConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5eaf73] hover:bg-[#4e9961] py-3 text-sm font-semibold text-[#00072d] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>{loading ? t.auth.forgotSavingBtn : t.auth.forgotSaveBtn}</span>
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessNotice('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123499] dark:text-[#93c5fd] hover:underline cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.auth.forgotBackToLogin}</span>
            </button>
          </div>
        ) : mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#00072d] dark:text-white">
                {t.auth.loginTitle}
              </h1>
              <p className="mt-1 text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
                {t.auth.loginSubtitle}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1.5">
                {t.auth.loginIdentifierLabel}
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={loginAccount}
                onChange={(e) => setLoginAccount(e.target.value)}
                placeholder={t.auth.accountPlaceholder}
                className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-4 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="text-sm font-medium text-[#00072d] dark:text-white">
                  {t.auth.password}
                </label>
                <button
                  type="button"
                  onClick={openForgotFlow}
                  className="text-xs font-semibold text-[#123499] dark:text-[#5eaf73] hover:underline cursor-pointer"
                >
                  {t.auth.forgotPasswordLink}
                </button>
              </div>
              <div className="relative flex items-center">
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] pl-4 pr-11 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={
                    showLoginPassword ? t.auth.hidePasswordLabel : t.auth.showPasswordLabel
                  }
                  className="absolute right-3 inline-flex items-center justify-center rounded-md p-1 text-[#051650]/65 hover:text-[#0a2472] dark:text-white/65 dark:hover:text-white cursor-pointer"
                >
                  {showLoginPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Numeric CAPTCHA Challenge + Refresh */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-medium text-[#00072d] dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#123499] dark:text-[#5eaf73] shrink-0" />
                  <span>{t.auth.captchaLabel}</span>
                </label>
                <button
                  type="button"
                  onClick={() => void fetchCaptcha(0)}
                  disabled={captchaLoading}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#123499] dark:text-[#5eaf73] hover:underline cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${captchaLoading ? 'animate-spin' : ''}`} />
                  <span>{t.auth.captchaRefresh}</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* High-Contrast Numeric CAPTCHA Box */}
                <div
                  aria-label="CAPTCHA"
                  className="relative flex h-14 w-full sm:w-auto sm:min-w-[196px] items-center justify-center overflow-hidden rounded-xl border-2 border-[#0a2472]/30 dark:border-white/30 bg-gradient-to-r from-[#dbe7ff] via-white to-[#dbe7ff] dark:from-[#00072d] dark:via-[#0b1f66] dark:to-[#00072d] px-4 select-none shrink-0"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 48"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
                  >
                    <path
                      d="M0 14 Q45 4 90 20 T180 12"
                      fill="none"
                      stroke="#123499"
                      strokeWidth="1.25"
                    />
                    <path
                      d="M0 36 Q50 44 100 24 T180 34"
                      fill="none"
                      stroke="#5eaf73"
                      strokeWidth="1.25"
                    />
                    <line x1="18" y1="0" x2="152" y2="48" stroke="#FFC700" strokeWidth="1" />
                  </svg>

                  {captchaChallenge ? (
                    <div className="relative z-10 flex items-center justify-center gap-2.5 font-mono-num text-2xl font-black tracking-widest drop-shadow-xs">
                      {captchaChallenge.split('').map((ch, idx) => (
                        <span
                          key={`${ch}-${idx}`}
                          className={`inline-block ${CHAR_ROTATIONS[idx % CHAR_ROTATIONS.length]} ${
                            CHAR_COLORS[idx % CHAR_COLORS.length]
                          }`}
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                  ) : captchaError ? (
                    <button
                      type="button"
                      onClick={() => void fetchCaptcha(0)}
                      className="relative z-10 text-xs font-semibold text-red-700 dark:text-amber-300 underline cursor-pointer"
                    >
                      {t.auth.captchaRefresh}
                    </button>
                  ) : (
                    <span className="relative z-10 text-xs font-medium text-[#051650]/70 dark:text-white/70">
                      {t.auth.captchaLoading}
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  required
                  autoComplete="off"
                  maxLength={6}
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder={t.auth.captchaPlaceholder}
                  className="min-w-0 w-full flex-1 font-mono-num rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-4 py-3 text-base font-bold tracking-widest text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !captchaChallenge}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] dark:hover:bg-[#062ee6] py-3 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" />
              <span>{t.auth.loginBtn}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#00072d] dark:text-white">
                {t.auth.registerTitle}
              </h1>
              <p className="mt-1 text-sm text-[#051650]/75 dark:text-[#eef3ff]/75">
                {t.auth.registerSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1">
                  {t.auth.ownerName}
                </label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1">
                  {t.auth.companyName}
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1">
                  {t.auth.email}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1">
                  {t.auth.password}
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] pl-3.5 pr-10 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((prev) => !prev)}
                    aria-label={
                      showRegPassword ? t.auth.hidePasswordLabel : t.auth.showPasswordLabel
                    }
                    className="absolute right-3 inline-flex items-center justify-center rounded-md p-1 text-[#051650]/65 hover:text-[#0a2472] dark:text-white/65 dark:hover:text-white cursor-pointer"
                  >
                    {showRegPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1">
                  {t.auth.personalPhone}
                </label>
                <input
                  type="tel"
                  required
                  value={personalPhone}
                  onChange={(e) => setPersonalPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1">
                  {t.auth.officePhone}{' '}
                  <span className="text-xs font-normal text-[#051650]/60 dark:text-[#eef3ff]/60">
                    ({t.auth.officePhoneOptional})
                  </span>
                </label>
                <input
                  type="tel"
                  value={officePhone}
                  onChange={(e) => setOfficePhone(e.target.value)}
                  placeholder="021-xxxxxxx"
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1">
                {t.auth.address}
              </label>
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1">
                {t.auth.businessType}
              </label>
              <select
                required
                value={selectedBusinessType}
                onChange={(e) => setSelectedBusinessType(e.target.value)}
                className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
              >
                <option value="">{t.auth.selectBusinessType}</option>
                {t.businessTypes.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </div>

            {isOtherSelected && (
              <div>
                <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1">
                  {t.auth.customBusinessType}
                </label>
                <input
                  type="text"
                  required
                  value={customBusinessType}
                  onChange={(e) => setCustomBusinessType(e.target.value)}
                  placeholder="Contoh: Pet Shop / Laundry Sepatu / Percetakan"
                  className="w-full rounded-xl border border-[#123499] bg-[#f4f7ff] dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#1f47b2] dark:hover:bg-[#062ee6] py-3 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60"
            >
              {t.auth.registerBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
