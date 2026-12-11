'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Percent, X } from 'lucide-react';

const BLACK_FRIDAY = new Date('2026-11-27T00:00:00+04:00');
const CAMPAIGN_END = new Date('2026-11-30T23:59:59+04:00');
const DISMISSED_KEY = 'black-friday-2026-card-dismissed';

export default function ExpoRegistrationCard() {
  const [visible, setVisible] = useState(false);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const current = new Date();
    setNow(current.getTime());

    if (current > CAMPAIGN_END || window.sessionStorage.getItem(DISMISSED_KEY) === '1') {
      return;
    }

    const timer = window.setTimeout(() => setVisible(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  const countdown = (() => {
    if (!now) return null;
    const days = Math.ceil((BLACK_FRIDAY.getTime() - now) / 86_400_000);
    if (days > 1) return `Black Friday-მდე ${days} დღე`;
    if (days === 1) return 'Black Friday ხვალაა';
    if (now <= CAMPAIGN_END.getTime()) return 'შეთავაზებები აქტიურია';
    return null;
  })();

  const dismiss = () => {
    window.sessionStorage.setItem(DISMISSED_KEY, '1');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Black Friday 2026 შეთავაზებები"
      aria-live="polite"
      className="fixed bottom-32 left-4 right-4 z-[110] overflow-hidden rounded-3xl border border-white/15 bg-neutral-950 text-white shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] sm:left-6 sm:right-auto sm:w-[390px] md:bottom-6"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(225,29,46,0.5),_transparent_42%),radial-gradient(circle_at_bottom_left,_rgba(127,29,29,0.32),_transparent_42%)]" />
      <div className="relative p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-red-600 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em]">
                BLACK FRIDAY 2026
              </span>
              {countdown ? <span className="text-[11px] font-bold text-red-200">{countdown}</span> : null}
            </div>
            <h2 className="text-xl font-black leading-tight sm:text-2xl">
              სპეციალური ფასები სტომატოლოგიურ აპარატურაზე
            </h2>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="დახურვა"
            className="shrink-0 rounded-full border border-white/15 bg-white/10 p-2 text-slate-300 transition hover:bg-white/20 hover:text-white"
          >
            <X size={17} />
          </button>
        </div>

        <div className="mt-4 grid gap-2 text-sm font-semibold text-slate-300">
          <p className="flex items-center gap-2">
            <CalendarDays size={16} className="text-red-300" /> შეთავაზებები შეზღუდული დროით
          </p>
          <p className="flex items-center gap-2">
            <Percent size={16} className="text-red-300" /> პერსონალური ფასი · შეზღუდული რაოდენობა
          </p>
        </div>

        <div className="mt-5">
          <Link
            href="/black-friday"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-black transition hover:bg-red-500 active:scale-[0.98]"
          >
            შეთავაზებების ნახვა <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </aside>
  );
}
