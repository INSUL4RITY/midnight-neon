import {
  buffer,
  clamp,
  dt,
  exp,
  length,
  max,
  picture,
  pointers,
  shader,
  values,
  vec2,
  vec3,
  vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// The glow that follows the pointer, drawn over the day's gradient: a soft
// light under the pointer, a wake where it has been, and one ring a click.

// The day's two neon colours: the wake takes the first, a click's ring the second.
const tint = values({
  r: [0, 1],
  g: [0, 1],
  b: [0, 1],
  r2: [0, 1],
  g2: [0, 1],
  b2: [0, 1],
})

/** How wide the wake is, in points. */
const WAKE = 70
/** How fast a ring grows, in points a second. */
const SPEED = 260

// Where the pointer has been: each frame the light fades, and the pointer adds its own.
const wake: Buffer = buffer({ scale: 0.25, float: 16 }, p => {
  let light = wake.sample(p.uv).r * exp(-dt * 2.5)

  for (const one of pointers) {
    const far = length(vec2(p.point - one.at))
    const here = exp(-(far * far) / (WAKE * WAKE)) * (1 - clamp(one.gone * 2, 0, 1))
    light = max(light, here)
  }

  return vec4(light, 0, 0, 1)
})

const glow = picture(p => {
  const trail = wake.sample(p.uv).r
  let near = 0
  let ring = 0

  for (const one of pointers) {
    const far = length(vec2(p.point - one.at))
    near = max(near, exp(-(far * far) / (48 * 48)) * (1 - clamp(one.gone * 2, 0, 1)))

    // One ring a press, gone within a second.
    const edge = far - one.age * SPEED
    const band = exp(-(edge * edge) / (14 * 14))
    ring = max(ring, one.down * band * clamp(1 - one.age * 1.2, 0, 1))
  }

  // Kept low, so the words over it stay easy to read.
  const soft = clamp(trail * 0.22 + near * 0.08, 0, 0.3)
  const bold = ring * 0.3
  const color = vec3(vec3(tint.r, tint.g, tint.b) * soft + vec3(tint.r2, tint.g2, tint.b2) * bold)

  return vec4(color, clamp(soft + bold, 0, 1))
})

export default shader({ fps: 30, passes: [wake, glow] })
