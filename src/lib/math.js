export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1)
export const sm = (t) => t * t * t * (t * (t * 6 - 15) + 10) // smootherstep
export const lerp = (a, b, t) => a + (b - a) * t
export const tau = 2 * Math.PI
