import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { KeyRound, RefreshCw, ShieldCheck } from 'lucide-react';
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
  const [mode, setMode] = useState<'login' | 'register' | 'founder'>('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Login states (Nama Perusahaan / Akun + Password + CAPTCHA)
  const [loginAccount, setLoginAccount] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const [captchaChallenge, setCaptchaChallenge] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);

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

  const isOtherSelected =
    selectedBusinessType === 'Lain-lain' ||
    selectedBusinessType === 'Other' ||
    selectedBusinessType === '其他';

  const fetchCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const res = await fetch('/api/auth/captcha');
      if (!res.ok) return;
      const data = (await res.json()) as { captchaId?: string; challenge?: string };
      if (data.captchaId && data.challenge) {
        setCaptchaId(data.captchaId);
        setCaptchaChallenge(data.challenge);
        setCaptchaInput('');
      }
    } catch {
      // Ignore transient load errors
    } finally {
      setCaptchaLoading(false);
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

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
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

  return (
    <div className="mx-auto max-w-2xl py-6 pb-14">
      <div className="rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/80 p-6 md:p-8">
        {/* Segmented Auth Mode Tabs */}
        <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-[#f1f5ff] dark:bg-[#00072d] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'login'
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
            }}
            className={`rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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
            }}
            className={`rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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

        {mode === 'founder' ? (
          <FounderLoginCard onFounderAuthenticated={onFounderAuthenticated} />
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
                value={loginAccount}
                onChange={(e) => setLoginAccount(e.target.value)}
                placeholder={t.auth.accountPlaceholder}
                className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-4 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1.5">
                {t.auth.password}
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-4 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
              />
            </div>

            {/* Alphanumeric CAPTCHA Challenge + Refresh */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-[#00072d] dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#123499] dark:text-[#5eaf73]" />
                  <span>{t.auth.captchaLabel}</span>
                </label>
                <button
                  type="button"
                  onClick={() => void fetchCaptcha()}
                  disabled={captchaLoading}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#123499] dark:text-[#5eaf73] hover:underline cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${captchaLoading ? 'animate-spin' : ''}`} />
                  <span>{t.auth.captchaRefresh}</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Stylized Non-Selectable CAPTCHA Canvas Box */}
                <div
                  aria-label="CAPTCHA"
                  className="relative flex h-12 min-w-[170px] items-center justify-center overflow-hidden rounded-xl border border-[#0a2472]/25 dark:border-white/25 bg-gradient-to-r from-[#dbe7ff] via-white to-[#dbe7ff] dark:from-[#00072d] dark:via-[#0b1f66] dark:to-[#00072d] px-4 select-none shrink-0"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 48"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                  >
                    <path
                      d="M0 14 Q45 4 90 20 T180 12"
                      fill="none"
                      stroke="#123499"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M0 36 Q50 44 100 24 T180 34"
                      fill="none"
                      stroke="#5eaf73"
                      strokeWidth="1.5"
                    />
                    <line x1="18" y1="0" x2="152" y2="48" stroke="#FFC700" strokeWidth="1" />
                  </svg>

                  {captchaChallenge ? (
                    <div className="relative z-10 flex items-center gap-2 font-mono-num text-xl font-extrabold tracking-widest">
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
                  ) : (
                    <span className="relative z-10 text-xs font-medium text-[#051650]/70 dark:text-white/70">
                      {t.auth.captchaLoading}
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  required
                  autoComplete="off"
                  maxLength={8}
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                  placeholder={t.auth.captchaPlaceholder}
                  className="flex-1 font-mono-num rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-4 py-2.5 text-sm font-bold uppercase tracking-widest text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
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
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-3.5 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
                />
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
