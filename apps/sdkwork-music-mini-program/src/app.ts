import { createMusicMpRuntime } from "./bootstrap/runtimeBundle";
/** Authored app entry (TypeScript). scripts/build-runtime.mjs generates the
 * platform src/app.js that calls App(); hand-authored platform JS is forbidden. */
export function createMusicMiniProgramApp(): { onLaunch: () => void } {
  return { onLaunch: () => { createMusicMpRuntime(); } };
}
