import * as THREE from 'three';
import { OBJExporter, STLExporter, GLTFExporter } from 'three-stdlib';
import { createModelGeometry } from './geometry';
import { DimensionMode } from '../store/useStore';

export async function exportTo3D(imageUrl: string, depthScale: number, format: 'obj' | 'stl' | 'gltf' = 'obj', mode: DimensionMode = '3D') {
  try {
    const geometry = await createModelGeometry(imageUrl, depthScale, mode);
    
    // Create a mesh just for exporting
    const material = new THREE.MeshStandardMaterial({
      roughness: 0.4,
      metalness: 0.1,
      wireframe: mode === '1D',
    });
    const mesh = new THREE.Mesh(geometry, material);
    
    let result: string | Blob | ArrayBuffer;
    let extension: string;
    
    if (format === 'stl') {
      const exporter = new STLExporter();
      result = exporter.parse(mesh, { binary: false });
      extension = 'stl';
    } else if (format === 'gltf') {
      const exporter = new GLTFExporter();
      result = await new Promise<string | ArrayBuffer>((resolve, reject) => {
        exporter.parse(
          mesh,
          (gltf) => {
            if (gltf instanceof ArrayBuffer) {
              resolve(gltf);
            } else {
              resolve(JSON.stringify(gltf));
            }
          },
          (error) => reject(error),
          { binary: true } // Export as GLB
        );
      });
      extension = 'glb';
    } else {
      const exporter = new OBJExporter();
      result = exporter.parse(mesh);
      extension = 'obj';
    }
    
    // Download
    const blob = new Blob([result], { type: format === 'gltf' ? 'application/octet-stream' : 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = url;
    link.download = `neural-mesh-export.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error('Error exporting 3D model:', error);
    throw error;
  }
}

