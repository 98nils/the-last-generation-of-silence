"use client";

import { useState } from "react";
import { cabinForest } from "@/scenes/environments/cabinForest";
import { KEYFRAMES } from "@/data/chapter01";
import { rasterizeToAscii } from "./asciiRaster";
import styles from "./AsciiFallback.module.css";

function renderArt(): string {
  const small = window.innerWidth < 700;
  const cloud = cabinForest.build(14000, 1977);
  return rasterizeToAscii(cloud, KEYFRAMES[2].camera, small ? 72 : 150, small ? 44 : 58);
}

/**
 * Static ASCII composition shown when WebGL is unavailable or the context is lost.
 * Only ever mounted client-side (after the WebGL check), so it can read `window`.
 */
export function AsciiFallback() {
  const [art] = useState(renderArt);
  return (
    <pre className={styles.art} aria-hidden="true">
      {art}
    </pre>
  );
}
