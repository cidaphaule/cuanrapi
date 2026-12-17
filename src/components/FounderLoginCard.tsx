import { useState, type FormEvent } from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import type { FounderSession } from '../types';

export const FOUNDER_NAMES = [
  'M. Jafar Armansyah',
  'Davina Alegra Saragih',
  'Nadya Shavira Maulida',
  'Annisa Zami',
];

interface FounderLoginCardProps {
  onFounderAuthenticated: (session: FounderSession) => void;
}

export function FounderLoginCard({ onFounderAuthenticated }: FounderLoginCardProps) {
  const [founderName, setFounderName] = useState<string>(FOUNDER_NAMES[0]);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/founder/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ founderName, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login Founder gagal.');
        return;
      }
      onFounderAuthenticated({
        token: data.token,
        founderName: data.founderName,
        roleTitle: data.roleTitle,
      });
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-lg rounded-2xl border border-[#0a2472]/15 dark:border-white/15 bg-[#eaf1ff] dark:bg-[#051650]/85 p-6 md:p-8 space-y-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0a2472] text-white dark:bg-[#5eaf73] dark:text-[#00072d]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold text-[#00072d] dark:text-white">
            Masuk Akun Founder Cuanrapi
          </h2>
          <p className="mt-1 text-xs text-[#051650]/75 dark:text-[#eef3ff]/75">
            Akses khusus tim pendiri untuk menyetujui janji temu (ACC), memantau ruang konsultasi, melihat statistik pengguna web, dan memulai panggilan 2 arah.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-950/50 px-4 py-3 text-xs text-red-700 dark:text-red-200">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1.5">
          Pilih Nama Founder
        </label>
        <select
          value={founderName}
          onChange={(e) => setFounderName(e.target.value)}
          className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-4 py-2.5 text-sm font-medium text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
        >
          {FOUNDER_NAMES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-[#00072d] dark:text-white mb-1.5">
          Password Founder
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan password tim founder..."
          className="w-full rounded-xl border border-[#0a2472]/20 dark:border-white/20 bg-white dark:bg-[#00072d] px-4 py-2.5 text-sm text-[#00072d] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#123499]"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0a2472] hover:bg-[#123499] dark:bg-[#5eaf73] dark:hover:bg-[#4e9961] py-3 text-sm font-semibold text-white dark:text-[#00072d] transition-colors cursor-pointer disabled:opacity-60"
      >
        <KeyRound className="h-4 w-4" />
        <span>{loading ? 'Memverifikasi...' : 'Masuk ke Portal Founder'}</span>
      </button>
    </form>
  );
}
