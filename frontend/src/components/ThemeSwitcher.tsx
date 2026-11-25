import React, { useEffect, useRef, useState } from 'react';
import { Check, Moon, Monitor, Sun } from 'lucide-react';
import type { ThemeMode } from '../contexts/ThemeContext';
import { useTheme } from '../contexts/ThemeContext';

const OPTIONS: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { mode: 'light', label: 'Light', icon: <Sun className="w-4 h-4" /> },
  { mode: 'dark', label: 'Dark', icon: <Moon className="w-4 h-4" /> },
  { mode: 'system', label: 'System', icon: <Monitor className="w-4 h-4" /> },
];

export const ThemeSwitcher: React.FC = () => {
  const { themeMode, resolvedTheme, setThemeMode } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Theme selector"
        aria-expanded={open}
        title={`Theme: ${themeMode.charAt(0).toUpperCase() + themeMode.slice(1)}`}
        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/10 transition cursor-pointer"
      >
        {resolvedTheme === 'dark' ? (
          <Moon className="w-4 h-4 text-[#93C5FD]" />
        ) : (
          <Sun className="w-4 h-4 text-[#FBBF24]" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#0B192C] text-white border border-white/15 shadow-2xl shadow-black/50 p-1.5 z-50"
        >
          <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
            THEME
          </div>

          <div className="space-y-0.5">
            {OPTIONS.map((opt) => {
              const active = themeMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setThemeMode(opt.mode);
                    setOpen(false);
                  }}
                  className={
                    'w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2.5 transition cursor-pointer ' +
                    (active
                      ? 'bg-[#13294B] text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white')
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <span className={active ? 'text-[#60A5FA]' : 'text-slate-400'}>
                      {opt.icon}
                    </span>
                    <span>{opt.label}</span>
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};