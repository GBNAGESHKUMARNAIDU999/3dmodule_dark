import { Box } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

export function Header() {
  const colorTheme = useStore((state) => state.colorTheme);

  const themeIconBgMap = {
    indigo: "from-indigo-600 to-indigo-400 shadow-[0_0_50px_-10px_rgba(99,102,241,0.6)]",
    rose: "from-rose-600 to-rose-400 shadow-[0_0_50px_-10px_rgba(244,63,94,0.6)]",
    emerald: "from-emerald-600 to-emerald-400 shadow-[0_0_50px_-10px_rgba(16,185,129,0.6)]",
    amber: "from-amber-600 to-amber-400 shadow-[0_0_50px_-10px_rgba(245,158,11,0.6)]",
    cyan: "from-cyan-600 to-cyan-400 shadow-[0_0_50px_-10px_rgba(6,182,212,0.6)]",
  };

  const themeText3dMap = {
    indigo: "text-3d-indigo",
    rose: "text-3d-rose",
    emerald: "text-3d-emerald",
    amber: "text-3d-amber",
    cyan: "text-3d-cyan",
  };

  return (
    <header className="w-full pt-12 pb-8 flex flex-col items-center justify-center text-center">
      <motion.div 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className={cn("w-20 h-20 bg-gradient-to-tr rounded-2xl flex items-center justify-center mb-8 border border-white/20 transition-all duration-700", themeIconBgMap[colorTheme])}
      >
        <Box className="w-10 h-10 text-white" strokeWidth={1.5} />
      </motion.div>
      <motion.h1 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className={cn("text-7xl md:text-8xl font-black tracking-tighter mb-6 transition-all duration-700", themeText3dMap[colorTheme])}
      >
        DARK
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-gray-400 max-w-lg mx-auto text-lg leading-relaxed"
      >
        Transform any 2D image into a dimensional 3D object instantly. 
        Export to standard formats for your favorite modeling software.
      </motion.p>
    </header>
  );
}
