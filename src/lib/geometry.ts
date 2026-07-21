import * as THREE from 'three';
import { DimensionMode } from '../store/useStore';

export async function createModelGeometry(
  imageUrl: string,
  depthScale: number,
  mode: DimensionMode,
  smoothness: number = 1
): Promise<THREE.BufferGeometry> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Limit resolution for performance while keeping detail high enough for a good mesh
      const MAX_SIZE = 400; // Increased resolution
      let width = img.width;
      let height = img.height;
      
      if (width > height && width > MAX_SIZE) {
        height *= MAX_SIZE / width;
        width = MAX_SIZE;
      } else if (height > MAX_SIZE) {
        width *= MAX_SIZE / height;
        height = MAX_SIZE;
      }
      
      canvas.width = Math.floor(width);
      canvas.height = Math.floor(height);
      
      if (!ctx) return reject('Could not get canvas context');
      
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Create base luminance map
      const cw = canvas.width;
      const ch = canvas.height;
      const luminanceMap = new Float32Array(cw * ch);
      
      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
          const idx = (y * cw + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          luminanceMap[y * cw + x] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        }
      }

      // Apply smoothing passes based on smoothness parameter
      let currentMap = luminanceMap;
      for (let pass = 0; pass < Math.floor(smoothness); pass++) {
        const nextMap = new Float32Array(cw * ch);
        for (let y = 0; y < ch; y++) {
          for (let x = 0; x < cw; x++) {
            let sum = 0;
            let count = 0;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const nx = x + dx;
                const ny = y + dy;
                if (nx >= 0 && nx < cw && ny >= 0 && ny < ch) {
                  sum += currentMap[ny * cw + nx];
                  count++;
                }
              }
            }
            nextMap[y * cw + x] = sum / count;
          }
        }
        currentMap = nextMap;
      }

      const aspect = canvas.width / canvas.height;
      const planeWidth = aspect > 1 ? 10 : 10 * aspect;
      const planeHeight = aspect > 1 ? 10 / aspect : 10;
      
      let geometry: THREE.BufferGeometry;
      
      if (mode === '3D') {
        const maxDisplacement = Math.abs(depthScale);
        const thickness = Math.max(0.5, maxDisplacement + 1); // Ensure it's thick enough to not intersect
        geometry = new THREE.BoxGeometry(planeWidth, planeHeight, thickness, canvas.width - 1, canvas.height - 1, 1);
      } else {
        geometry = new THREE.PlaneGeometry(planeWidth, planeHeight, canvas.width - 1, canvas.height - 1);
      }

      const positions = geometry.attributes.position.array;

      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];

        // For BoxGeometry, only displace the front face (z > 0)
        // For PlaneGeometry, displace everything (z is 0)
        if ((mode === '3D' && z > 0) || mode !== '3D') {
          // Calculate UV mapping manually based on vertex position
          const u = (x + planeWidth / 2) / planeWidth;
          const v = 1 - ((y + planeHeight / 2) / planeHeight);

          let px = Math.floor(u * (canvas.width - 1));
          let py = Math.floor(v * (canvas.height - 1));
          
          px = Math.max(0, Math.min(canvas.width - 1, px));
          py = Math.max(0, Math.min(canvas.height - 1, py));
          
          const luminance = currentMap[py * canvas.width + px];
          
          if (mode === '2D') {
            positions[i + 2] = z; // Keep flat
          } else {
            positions[i + 2] = z + luminance * depthScale; // Displace
          }
        }
      }

      geometry.computeVertexNormals();
      resolve(geometry);
    };
    img.onerror = reject;
    img.src = imageUrl;
  });
}
