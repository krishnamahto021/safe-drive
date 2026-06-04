import { G } from "./constants";

export function ms2ToG(ms2: number): number {
  return ms2 / G;
}

export function degPerSecToRadPerSec(degPerSec: number): number {
  return (degPerSec * Math.PI) / 180;
}

export function magnitudeG(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z) / G;
}
