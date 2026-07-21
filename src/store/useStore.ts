import { create } from 'zustand';

export type DimensionMode = '1D' | '2D' | '3D';

interface AppState {
  file: File | null;
  imageUrl: string | null;
  status: 'idle' | 'uploading' | 'converting' | 'success' | 'error';
  depthScale: number;
  dimensionMode: DimensionMode;
  smoothness: number;
  colorTheme: 'indigo' | 'rose' | 'emerald' | 'amber' | 'cyan';
  setFile: (file: File | null) => void;
  setStatus: (status: AppState['status']) => void;
  setDepthScale: (scale: number) => void;
  setDimensionMode: (mode: DimensionMode) => void;
  setSmoothness: (val: number) => void;
  setColorTheme: (theme: AppState['colorTheme']) => void;
  reset: () => void;
}

export const useStore = create<AppState>((set) => ({
  file: null,
  imageUrl: null,
  status: 'idle',
  depthScale: 2,
  dimensionMode: '3D',
  smoothness: 1,
  colorTheme: 'indigo',
  setFile: (file) => {
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      set({ file, imageUrl, status: 'converting' });
      // Simulate conversion delay for premium feel
      setTimeout(() => {
        set({ status: 'success' });
      }, 1500);
    } else {
      set({ file: null, imageUrl: null, status: 'idle' });
    }
  },
  setStatus: (status) => set({ status }),
  setDepthScale: (depthScale) => set({ depthScale }),
  setDimensionMode: (dimensionMode) => set({ dimensionMode }),
  setSmoothness: (smoothness) => set({ smoothness }),
  setColorTheme: (colorTheme) => set({ colorTheme }),
  reset: () => set({ file: null, imageUrl: null, status: 'idle', depthScale: 2, dimensionMode: '3D', smoothness: 1 }),
}));
