import type { EngineInterface, Register, ThemeSetArgs, ThemeSound } from 'claude-code'

import { makeColors } from './make-colors.js'

// Midnight Neon: a near-black look whose colour changes each day. Every colour
// is a dark one: the page stays almost black, tinted with the day's hue, under
// a dark gradient, and the neon shows only in accents, borders and glows.

type Palette = {
  name: string
  /** The day's hue, in degrees. */
  hue: number
  /** The hue the gradient drifts toward. */
  drift: number
}

export const PALETTES: readonly Palette[] = [
  // One colour, drifting to a near neighbour.
  { name: 'Violet', hue: 270, drift: 305 },
  { name: 'Crimson', hue: 350, drift: 320 },
  { name: 'Cobalt', hue: 222, drift: 258 },
  { name: 'Teal', hue: 186, drift: 218 },
  { name: 'Magenta', hue: 315, drift: 278 },
  { name: 'Emerald', hue: 152, drift: 184 },
  { name: 'Indigo', hue: 245, drift: 282 },
  { name: 'Ember', hue: 14, drift: 345 },
  // Two colours that meet: the page takes the first, the glow the second.
  { name: 'Synthwave', hue: 300, drift: 190 },
  { name: 'Aurora', hue: 160, drift: 280 },
  { name: 'Sunset', hue: 330, drift: 25 },
  { name: 'Toxic', hue: 95, drift: 170 },
  { name: 'Plasma', hue: 285, drift: 20 },
  { name: 'Lagoon', hue: 175, drift: 255 },
  { name: 'Blood Moon', hue: 0, drift: 275 },
  { name: 'Voltage', hue: 210, drift: 295 },
  { name: 'Nebula', hue: 250, drift: 330 },
  { name: 'Rose Gold', hue: 340, drift: 40 },
  { name: 'Arcade', hue: 55, drift: 310 },
  { name: 'Deep Sea', hue: 200, drift: 150 },
  { name: 'Orchid', hue: 290, drift: 345 },
  { name: 'Glacier', hue: 195, drift: 240 },
  { name: 'Wildfire', hue: 28, drift: 300 },
  { name: 'Mint Noir', hue: 165, drift: 320 },
]

/** The font of messages: 'sans', 'serif', 'mono', 'code' or 'cursive'. */
const FONT = 'mono' as const

/** The moving backdrop's name: the day's gradient under a glow that follows the pointer. */
const SCENE = 'glow'

// Short, quiet synth cues, so a finished turn or a waiting question can be heard
// without watching the window. The app plays them once the person presses the
// speaker in the chat's title bar. No cue for tool calls: they come too often.
const SOUND: ThemeSound = {
  cues: {
    // A message went out: one small rising blip.
    send: { layers: [{ wave: 'sine', notes: ['E5'], glide: 5, release: 0.16, gain: 0.22 }] },
    // Claude finished: three rising notes that ring a little.
    done: {
      layers: [
        { wave: 'bell', notes: ['A4', 'E5', 'A5'], step: 0.11, release: 0.9, gain: 0.5 },
        { wave: 'sine', notes: ['A3'], attack: 0.02, release: 0.7, gain: 0.18 },
      ],
      reverb: 0.3,
    },
    // Claude is waiting on an answer: two notes, asked twice.
    ask: {
      layers: [
        { wave: 'triangle', notes: ['D5', 'G5', 0, 'D5', 'G5'], step: 0.13, release: 0.35, gain: 0.5 },
      ],
      reverb: 0.2,
    },
    // The turn failed: one low note that falls.
    error: {
      layers: [
        {
          wave: 'saw',
          notes: ['E3'],
          glide: -5,
          attack: 0.01,
          release: 0.5,
          gain: 0.3,
          filter: { type: 'lowpass', hz: 900 },
        },
      ],
    },
  },
}

function hex(h: number, s: number, l: number): `#${string}` {
  const sat = s / 100
  const light = l / 100
  const chroma = sat * Math.min(light, 1 - light)
  const channel = (n: number): string => {
    const k = (n + h / 30) % 12
    const value = light - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1))

    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
  }

  return `#${channel(0)}${channel(8)}${channel(4)}`
}

/** A colour's red, green and blue, each 0 to 1. */
function channels(color: string): [number, number, number] {
  const n = parseInt(color.slice(1), 16)

  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

type Scene = {
  /** The day's gradient as a drawing: what shows where the glow doesn't play. */
  svg: string
  /** The glow's two colours, as the shader file's `values`. */
  glow: { r: number; g: number; b: number; r2: number; g2: number; b2: number }
}

export function buildLook(palette: Palette): {
  /** The whole look: colours, the glow scene, the message style and the sounds. */
  look: ThemeSetArgs
  /** The look without its sounds, for a build that takes none. */
  quiet: ThemeSetArgs
  /** Colours and the still gradient alone. */
  plain: ThemeSetArgs
  scene: Scene
  problems: string[]
} {
  const { hue, drift, name } = palette
  const neon = hex(hue, 100, 66)
  const neonDrift = hex(drift, 100, 66)
  const { theme, problems } = makeColors({
    label: `Midnight Neon: ${name}`,
    only: 'dark',
    roles: { accent: neon, danger: '#e5484d', success: '#3fb950', warning: '#d29922', pro: '#a371f7' },
    dark: {
      gray: {
        anchors: {
          'surface-0': hex(hue, 45, 3),
          'surface-1': hex(hue, 40, 5.5),
          'surface-2': hex(hue, 36, 8),
          'surface-3': hex(hue, 32, 10.5),
          'text-primary': hex(hue, 30, 95),
          'text-secondary': hex(hue, 18, 80),
          'text-muted': hex(hue, 12, 67),
        },
      },
    },
  })

  // Black at the top, the day's colour rising from the bottom corner.
  const stops = [
    { at: 0, color: '#000000' },
    { at: 0.45, color: hex(hue, 60, 4) },
    { at: 0.8, color: hex(hue, 70, 10) },
    { at: 1, color: hex(drift, 75, 15) },
  ] as const

  // The still look: the gradient as a ground, with nothing that moves.
  const plain: ThemeSetArgs = {
    colors: theme,
    backdrop: { gradient: { angle: 155, stops } },
  }

  // The same gradient as a drawing, for the glow to play over.
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">' +
    '<defs><linearGradient id="day" x1="0.28" y1="0" x2="0.72" y2="1">' +
    stops.map(stop => `<stop offset="${stop.at}" stop-color="${stop.color}"/>`).join('') +
    '</linearGradient></defs>' +
    '<rect x="0" y="0" width="1600" height="1000" fill="url(#day)"/>' +
    '</svg>'
  const [r, g, b] = channels(neon)
  const [r2, g2, b2] = channels(neonDrift)
  const scene: Scene = { svg, glow: { r, g, b, r2, g2, b2 } }

  const quiet: ThemeSetArgs = {
    colors: theme,
    backdrop: { scene: SCENE },
    style: {
      Text: { fontFamily: [FONT], fontSize: 14, lineHeight: 23 },
      Heading: { fontFamily: [FONT], fontWeight: 'bold', letterSpacing: 0.5, color: 'text-accent' },
      UserMessage: {
        color: hex(hue, 40, 96),
        backgroundColor: hex(hue, 55, 11),
        fill: { gradient: { angle: 120, stops: [hex(hue, 60, 13), hex(drift, 60, 9)] } },
        borderColor: neon,
        borderWidth: 1,
        radius: 16,
        paddingX: 16,
        paddingY: 10,
        shadow: { blur: 18, color: `${neonDrift}55` },
      },
      ToolUse: { fontFamily: [FONT] },
    },
  }

  return { look: { ...quiet, sound: SOUND }, quiet, plain, scene, problems }
}

/** The local day as a number, so one day always gives one colour. */
export function dayOf(ms: number): number {
  const date = new Date(ms)

  return Math.floor((ms - date.getTimezoneOffset() * 60_000) / 86_400_000)
}

function scramble(day: number): number {
  let x = (day ^ 0x9e3779b9) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0

  return (x ^ (x >>> 16)) >>> 0
}

/** One run through every colour, in an order of its own. */
function shuffled(cycle: number): number[] {
  const order = PALETTES.map((_, index) => index)

  for (let i = order.length - 1; i > 0; i--) {
    const j = scramble(cycle * 31 + i) % (i + 1)
    const held = order[i]!
    order[i] = order[j]!
    order[j] = held
  }

  return order
}

/**
 * A colour picked by the date. The days run through every colour in a shuffled
 * order before any comes back, and no colour shows two days running.
 */
export function paletteFor(day: number): number {
  const count = PALETTES.length
  const cycle = Math.floor(day / count)
  const order = shuffled(cycle)
  const before = shuffled(cycle - 1)

  if (order[0] === before[count - 1]) {
    order[0] = order[1]!
    order[1] = before[count - 1]!
  }

  return order[day % count]!
}

// The colour showing, the day it was picked for, and whether /neon chose it.
let shown = -1
let shownDay = -1
let isPinned = false
// What the backdrop draws for the colour showing.
let drawn: Scene | undefined

async function show($: EngineInterface, index: number): Promise<string> {
  const palette = PALETTES[index]

  if (palette === undefined) {
    return 'No such colour.'
  }
  const { look, quiet, plain, scene, problems } = buildLook(palette)
  const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) {
    $.ui.toast(unpainted)
  }
  let set
  drawn = scene

  // The whole look first; then what an older build takes: no sounds, then no
  // scene or style either.
  try {
    set = await $.theme.set(look)
  } catch (error) {
    $.ui.log(`Midnight Neon set without its sounds: ${String(error)}`)

    try {
      set = await $.theme.set(quiet)
    } catch (again) {
      $.ui.log(`Midnight Neon set as colours and a still gradient: ${String(again)}`)
      set = await $.theme.set(plain)
    }
  }
  shown = index
  $.ui.invalidate('ui.render')

  // The colour of the day, under the prompt.
  $.ui.status(set.isDrawn ? `Midnight Neon · ${palette.name}` : set.reason)

  return `Midnight Neon: ${palette.name}`
}

async function showToday($: EngineInterface): Promise<string> {
  const day = dayOf(await $.clock.now())
  shownDay = day
  isPinned = false

  return show($, paletteFor(day))
}

/** Waits for the next local midnight, then shows the new day's colour. */
async function watchMidnight($: EngineInterface): Promise<void> {
  const now = await $.clock.now()
  const offset = new Date(now).getTimezoneOffset() * 60_000
  const midnight = (dayOf(now) + 1) * 86_400_000 + offset

  $.clock.after(Math.max(1_000, midnight - now + 1_000), () => {
    void (async () => {
      // A colour picked with /neon holds until /neon daily.
      if (!isPinned) {
        await showToday($)
      }
      await watchMidnight($)
    })()
  })
}

/** A colour's name as typed: letters alone, so "deep sea" and "deepsea" match. */
function plainName(name: string): string {
  return name.toLowerCase().replace(/[^a-z]/g, '')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await showToday($)
    await watchMidnight($)
    await $.command.register({
      name: 'neon',
      description: 'Midnight Neon: next colour, a colour by name, or "daily" for today\'s',
    })

    return next(e)
  })

  // The backdrop: the day's gradient, and over it the glow that follows the pointer.
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || drawn === undefined) {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)

    return (
      <Shader module="./glow.ts" values={drawn.glow}>
        <Svg source={drawn.svg} alt="A dark gradient, with a soft glow that follows the pointer" />
      </Shader>
    )
  })

  // The midnight timer's backstop, for a computer that slept through it.
  on('prompt.submit', async ($, e, next) => {
    if (!isPinned && shownDay !== -1 && dayOf(await $.clock.now()) !== shownDay) {
      await showToday($)
    }

    return next(e)
  })

  on('command.run', { command: 'neon' }, async ($, e) => {
    const wanted = plainName(e.args)

    if (wanted === 'daily' || wanted === 'today') {
      return { text: `${await showToday($)} (today's colour)` }
    }
    const names = PALETTES.map(palette => palette.name).join(', ')
    let index = (shown + 1) % PALETTES.length

    if (wanted !== '' && wanted !== 'next') {
      index = PALETTES.findIndex(palette => plainName(palette.name) === wanted)

      if (index === -1) {
        return { text: `No colour called "${e.args.trim()}". Try: ${names}, or "daily".` }
      }
    }
    isPinned = true

    return { text: `${await show($, index)}. /neon daily goes back to today's colour.` }
  })
}
