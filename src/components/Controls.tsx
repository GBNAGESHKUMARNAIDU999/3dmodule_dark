import { Download, SlidersHorizontal, Trash2, Box, Layers, List } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore, DimensionMode } from '../store/useStore';
import { exportTo3D } from '../lib/export';
import { useState } from 'react';
import { cn } from '../lib/utils';

export function Controls() {
  const status = useStore((state) => state.status);
  const depthScale = useStore((state) => state.depthScale);
  const setDepthScale = useStore((state) => state.setDepthScale);
  const dimensionMode = useStore((state) => state.dimensionMode);
  const setDimensionMode = useStore((state) => state.setDimensionMode);
  const smoothness = useStore((state) => state.smoothness);
  const setSmoothness = useStore((state) => state.setSmoothness);
  const colorTheme = useStore((state) => state.colorTheme);
  const reset = useStore((state) => state.reset);
  const imageUrl = useStore((state) => state.imageUrl);
  
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<'obj' | 'stl' | 'gltf'>('obj');

  const themeBgMap = {
    indigo: "bg-indigo-500",
    rose: "bg-rose-500",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    cyan: "bg-cyan-500",
  };
  
  const themeTextMap = {
    indigo: "text-indigo-400",
    rose: "text-rose-400",
    emerald: "text-emerald-400",
    amber: "text-amber-400",
    cyan: "text-cyan-400",
  };
  
  const themeAccentBgMap = {
    indigo: "bg-indigo-500/10",
    rose: "bg-rose-500/10",
    emerald: "bg-emerald-500/10",
    amber: "bg-amber-500/10",
    cyan: "bg-cyan-500/10",
  };
  
  const themeInputAccentMap = {
    indigo: "accent-indigo-500",
    rose: "accent-rose-500",
    emerald: "accent-emerald-500",
    amber: "accent-amber-500",
    cyan: "accent-cyan-500",
  };
  
  const themeButtonMap = {
    indigo: "bg-indigo-600 hover:bg-indigo-500 shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)]",
    rose: "bg-rose-600 hover:bg-rose-500 shadow-[0_0_20px_-5px_rgba(244,63,94,0.5)]",
    emerald: "bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)]",
    amber: "bg-amber-600 hover:bg-amber-500 shadow-[0_0_20px_-5px_rgba(245,158,11,0.5)]",
    cyan: "bg-cyan-600 hover:bg-cyan-500 shadow-[0_0_20px_-5px_rgba(6,182,212,0.5)]",
  };
  
  const themeFocusMap = {
    indigo: "focus:border-indigo-500",
    rose: "focus:border-rose-500",
    emerald: "focus:border-emerald-500",
    amber: "focus:border-amber-500",
    cyan: "focus:border-cyan-500",
  };

  if (status !== 'success' || !imageUrl) return null;

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      await exportTo3D(imageUrl, depthScale, exportFormat, dimensionMode);
    } catch (err) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  const dimensions: { id: DimensionMode; label: string; icon: React.ReactNode }[] = [
    { id: '1D', label: '1D Wireframe', icon: <List className="w-4 h-4" /> },
    { id: '2D', label: '2D Plane', icon: <Layers className="w-4 h-4" /> },
    { id: '3D', label: '3D Solid', icon: <Box className="w-4 h-4" /> },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-4xl mx-auto mt-8 flex flex-col gap-6 p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl"
    >
      <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
        <div className="flex-1 w-full space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" />
              Extrusion Depth
            </label>
            <span className={cn("text-xs font-mono px-2 py-1 rounded transition-colors duration-500", themeTextMap[colorTheme], themeAccentBgMap[colorTheme])}>
              {depthScale.toFixed(1)}
            </span>
          </div>
          <input 
            type="range" 
            min="-10" 
            max="10" 
            step="0.1" 
            value={depthScale}
            onChange={(e) => setDepthScale(parseFloat(e.target.value))}
            disabled={dimensionMode === '2D'}
            className={cn(
              "w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer transition-colors duration-500",
              themeInputAccentMap[colorTheme],
              dimensionMode === '2D' && "opacity-50 cursor-not-allowed"
            )}
          />
        </div>
        
        <div className="flex-1 w-full space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <List className="w-4 h-4" />
              Mesh Smoothness
            </label>
            <span className={cn("text-xs font-mono px-2 py-1 rounded transition-colors duration-500", themeTextMap[colorTheme], themeAccentBgMap[colorTheme])}>
              {smoothness} Passes
            </span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="10" 
            step="1" 
            value={smoothness}
            onChange={(e) => setSmoothness(parseInt(e.target.value))}
            className={cn(
              "w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer transition-colors duration-500",
              themeInputAccentMap[colorTheme]
            )}
          />
        </div>

        <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/10 w-full md:w-auto">
          {dimensions.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setDimensionMode(mode.id)}
              className={cn(
                "relative flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
                dimensionMode === mode.id ? "text-white shadow-lg" : "text-gray-400 hover:text-white"
              )}
            >
              {dimensionMode === mode.id && (
                <motion.div
                  layoutId="active-dimension"
                  className={cn("absolute inset-0 rounded-xl", themeBgMap[colorTheme])}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {mode.icon}
                {mode.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          onClick={reset}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all flex items-center justify-center gap-2"
          title="Start Over"
        >
          <Trash2 className="w-4 h-4" />
          <span>Discard</span>
        </button>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as 'obj' | 'stl' | 'gltf')}
            className={cn("w-full sm:w-auto bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none cursor-pointer [&>option]:text-black transition-colors duration-500", themeFocusMap[colorTheme])}
          >
            <option value="obj">OBJ</option>
            <option value="stl">STL</option>
            <option value="gltf">GLTF / GLB</option>
          </select>

          <button
            onClick={handleDownload}
            disabled={isExporting}
            className={cn("w-full sm:w-auto px-6 py-2.5 rounded-xl text-white font-medium transition-all duration-500 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed", themeButtonMap[colorTheme])}
          >
            {isExporting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isExporting ? 'Exporting...' : 'Download Export'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
