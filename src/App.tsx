/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Dropzone } from './components/Dropzone';
import { Preview3D } from './components/Preview3D';
import { Controls } from './components/Controls';
import { Header } from './components/Header';
import { ThemePicker } from './components/ThemePicker';
import { useStore } from './store/useStore';
import { cn } from './lib/utils';

export default function App() {
  const colorTheme = useStore((state) => state.colorTheme);
  
  const themeClasses = {
    indigo: "selection:bg-indigo-500/30",
    rose: "selection:bg-rose-500/30",
    emerald: "selection:bg-emerald-500/30",
    amber: "selection:bg-amber-500/30",
    cyan: "selection:bg-cyan-500/30",
  };
  
  const bgGlowClasses = {
    indigo: "bg-indigo-500/10",
    rose: "bg-rose-500/10",
    emerald: "bg-emerald-500/10",
    amber: "bg-amber-500/10",
    cyan: "bg-cyan-500/10",
  };

  return (
    <div className={cn("min-h-screen bg-[#050505] text-white overflow-x-hidden font-sans pb-20 transition-colors duration-700", themeClasses[colorTheme])}>
      <ThemePicker />
      <div className={cn("absolute top-0 inset-x-0 h-[500px] blur-[120px] rounded-full pointer-events-none -translate-y-1/2 transition-colors duration-1000", bgGlowClasses[colorTheme])} />
      
      <main className="container mx-auto px-6 relative z-10">
        <Header />
        
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
          <Dropzone />
          
          <div className="w-full relative mt-8">
            <Preview3D />
          </div>
          
          <Controls />
        </div>
      </main>
    </div>
  );
}

