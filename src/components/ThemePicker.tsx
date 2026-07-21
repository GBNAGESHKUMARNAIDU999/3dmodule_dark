import { motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';
import { Palette } from 'lucide-react';

const themes = [
  { id: 'indigo', color: 'bg-indigo-500' },
  { id: 'rose', color: 'bg-rose-500' },
  { id: 'emerald', color: 'bg-emerald-500' },
  { id: 'amber', color: 'bg-amber-500' },
  { id: 'cyan', color: 'bg-cyan-500' },
] as const;

export function ThemePicker() {
  const colorTheme = useStore((state) => state.colorTheme);
  const setColorTheme = useStore((state) => state.setColorTheme);

  return (
    <div className="absolute top-6 right-6 flex items-center gap-3 bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 z-50">
      <Palette className="w-4 h-4 text-gray-400" />
      <div className="flex gap-2">
        {themes.map((theme) => (
          <button
            key={theme.id}
            onClick={() => setColorTheme(theme.id)}
            className={cn(
              "w-6 h-6 rounded-full transition-all duration-300 relative",
              theme.color,
              colorTheme === theme.id ? "scale-110 shadow-[0_0_15px_rgba(255,255,255,0.3)] ring-2 ring-white/50" : "opacity-50 hover:opacity-100 hover:scale-105"
            )}
          >
            {colorTheme === theme.id && (
              <motion.div
                layoutId="activeTheme"
                className="absolute inset-0 border-2 border-white rounded-full"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
