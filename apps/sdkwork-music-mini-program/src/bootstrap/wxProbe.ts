/** Existence probe for the wx runtime, isolated so other bootstrap files stay platform-free. */
export function getWxForPort(): unknown {
  const candidate = (globalThis as { wx?: unknown }).wx;
  return candidate;
}
