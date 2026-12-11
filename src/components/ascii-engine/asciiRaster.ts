import * as THREE from "three";
import type { CameraPose, PointCloud } from "@/types";
import { GLYPHS } from "@/scenes/particles/glyphs";

/**
 * CPU rasteriser: projects a PointCloud into a character grid using the
 * nearest particle per cell. Used as the no-WebGL fallback, so the static
 * composition is built from the very same environment data.
 */
export function rasterizeToAscii(cloud: PointCloud, pose: CameraPose, cols: number, rows: number, charAspect = 0.55): string {
  const aspect = (cols * charAspect) / rows;
  const cam = new THREE.PerspectiveCamera(35, aspect, 0.1, 100);
  cam.position.set(...pose.position);
  cam.lookAt(new THREE.Vector3(...pose.target));
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();

  const depth = new Float32Array(cols * rows).fill(Infinity);
  const chars: string[] = new Array(cols * rows).fill(" ");
  const v = new THREE.Vector3();
  const view = new THREE.Vector3();

  for (let i = 0; i < cloud.count; i++) {
    v.set(cloud.positions[i * 3], cloud.positions[i * 3 + 1], cloud.positions[i * 3 + 2]);
    view.copy(v).applyMatrix4(cam.matrixWorldInverse);
    const d = -view.z;
    if (d <= 0.1) continue;
    v.project(cam);
    const cx = Math.floor((v.x * 0.5 + 0.5) * cols);
    const cy = Math.floor((1 - (v.y * 0.5 + 0.5)) * rows);
    if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) continue;
    const k = cy * cols + cx;
    if (d < depth[k]) {
      depth[k] = d;
      chars[k] = GLYPHS[cloud.glyphs[i]] ?? ".";
    }
  }
  const lines: string[] = [];
  for (let r = 0; r < rows; r++) lines.push(chars.slice(r * cols, (r + 1) * cols).join(""));
  return lines.join("\n");
}
