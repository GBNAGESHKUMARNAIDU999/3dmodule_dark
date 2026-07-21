import { useState, useCallback } from 'react';
import { UploadCloud, FileImage, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store/useStore';
import { cn } from '../lib/utils';

export function Dropzone() {
  const [isDragActive, setIsDragActive] = useState(false);
  const setFile = useStore((state) => state.setFile);
  const status = useStore((state) => state.status);
  const colorTheme = useStore((state) => state.colorTheme);

  const themeBorderMap = {
    indigo: "border-indigo-500/50 bg-indigo-500/10 shadow-[0_0_50px_-12px_rgba(99,102,241,0.5)]",
    rose: "border-rose-500/50 bg-rose-500/10 shadow-[0_0_50px_-12px_rgba(244,63,94,0.5)]",
    emerald: "border-emerald-500/50 bg-emerald-500/10 shadow-[0_0_50px_-12px_rgba(16,185,129,0.5)]",
    amber: "border-amber-500/50 bg-amber-500/10 shadow-[0_0_50px_-12px_rgba(245,158,11,0.5)]",
    cyan: "border-cyan-500/50 bg-cyan-500/10 shadow-[0_0_50px_-12px_rgba(6,182,212,0.5)]",
  };

  const themeIconColorMap = {
    indigo: "text-indigo-400",
    rose: "text-rose-400",
    emerald: "text-emerald-400",
    amber: "text-amber-400",
    cyan: "text-cyan-400",
  };
  
  const themeGradientMap = {
    indigo: "from-indigo-500/10 to-indigo-700/10",
    rose: "from-rose-500/10 to-rose-700/10",
    emerald: "from-emerald-500/10 to-emerald-700/10",
    amber: "from-amber-500/10 to-amber-700/10",
    cyan: "from-cyan-500/10 to-cyan-700/10",
  };

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragActive(false);
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const file = e.dataTransfer.files[0];
        if (file.type.startsWith('image/')) {
          setFile(file);
        }
      }
    },
    [setFile]
  );

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        const file = e.target.files[0];
        if (file.type.startsWith('image/')) {
          setFile(file);
        }
      }
    },
    [setFile]
  );

  if (status !== 'idle') return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-2xl mx-auto"
    >
      <label
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          "relative flex flex-col items-center justify-center w-full h-80 rounded-3xl cursor-pointer overflow-hidden transition-all duration-500",
          "border border-white/10 bg-white/5 backdrop-blur-md",
          "hover:bg-white/10 hover:border-white/20",
          isDragActive && themeBorderMap[colorTheme]
        )}
      >
        <div className={cn("absolute inset-0 bg-gradient-to-br via-transparent opacity-50 transition-colors duration-700", themeGradientMap[colorTheme])} />
        
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center z-10 px-6">
          <motion.div 
            animate={{ y: isDragActive ? -10 : 0, scale: isDragActive ? 1.1 : 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="mb-6 p-4 rounded-full bg-white/5 border border-white/10 shadow-xl"
          >
            <UploadCloud className={cn("w-10 h-10 transition-colors duration-500", themeIconColorMap[colorTheme])} />
          </motion.div>
          <h3 className="mb-2 text-2xl font-semibold text-white tracking-tight">
            Upload source image
          </h3>
          <p className="mb-4 text-sm text-gray-400 max-w-sm">
            Drag and drop your image here, or click to browse. We'll instantly convert it into a 3D dimensional relief model.
          </p>
          <div className="flex items-center gap-2 text-xs text-gray-500 font-mono bg-black/40 px-3 py-1.5 rounded-full border border-white/5">
            <FileImage className="w-4 h-4" />
            <span>Supports JPG, PNG, WEBP</span>
          </div>
        </div>
        <input 
          id="dropzone-file" 
          type="file" 
          className="hidden" 
          accept="image/*"
          onChange={onFileChange} 
        />
      </label>
    </motion.div>
  );
}
