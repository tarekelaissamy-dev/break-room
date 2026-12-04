import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { BreakState } from '../types'
import { makeColors } from './make-colors.js'

const PANE = 'break-room'
const SCENE_PREFIX = 'brk-'

const state = atom({ plugin: 'break-room', key: 'state' } as const, { isOn: false, endsAt: 0, now: 0, look: 0 } as BreakState, {
  shape: 'break-2',
})

// ---------- Every break gets its own look ----------
// A counter kept across sessions picks the look. The hue steps by the golden
// angle (137.5 degrees), so no two breaks share a hue and neighbours are far
// apart. The music key walks the circle of fifths, and the mood, lead
// instrument and pace each cycle on their own period, so the full
// combination doesn't come back for hundreds of breaks, and the hue never does.

const GOLDEN = 137.508

const hueOf = (n: number): number => (n * GOLDEN + 40) % 360

const hex = (h: number, s: number, l: number): `#${string}` => {
  const hh = ((h % 360) + 360) % 360
  const ss = s / 100
  const ll = l / 100
  const k = (n: number) => (n + hh / 30) % 12
  const a = ss * Math.min(ll, 1 - ll)
  const f = (n: number) => ll - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  const to = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0')

  return `#${to(f(0))}${to(f(8))}${to(f(4))}`
}

// Soft on the eyes: low saturation, dark surfaces, warm off-white text.
function paletteFor(n: number) {
  const h = hueOf(n)
  const sat = 14 + (n % 4) * 4

  return makeColors({
    label: `Break ${n}`,
    only: 'dark',
    roles: {
      accent: hex(h + 160, 45, 70),
      danger: hex(8, 45, 66),
      success: hex(120, 30, 64),
      warning: hex(42, 50, 62),
      pro: hex(h + 220, 35, 72),
    },
    dark: {
      gray: {
        anchors: {
          'surface-0': hex(h, sat, 10),
          'surface-1': hex(h, sat, 12.5),
          'surface-2': hex(h, sat, 15),
          'surface-3': hex(h, sat, 16.5),
          'text-primary': hex(h + 30, 22, 89),
          'text-secondary': hex(h + 30, 14, 78),
          'text-muted': hex(h + 30, 10, 66),
        },
      },
    },
  })
}

function sceneFor(n: number): string {
  const h = hueOf(n)
  const s = 22 + (n % 3) * 6
  const moonLeft = n % 2 === 1
  const moonX = moonLeft ? 260 : 1360
  const flyXs = moonLeft ? [1180, 1320, 1460, 1250, 1500] : [120, 200, 330, 260, 90]
  const grassX = moonLeft ? 1220 : 0
  const speed = 40 + (n % 5) * 6

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${hex(h, s, 9)}"/>
<stop offset="0.5" stop-color="${hex(h, s, 18)}"/>
<stop offset="1" stop-color="${hex(h + 20, s, 34)}"/>
</linearGradient>
<linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${hex(h + 35, s, 10)}"/>
<stop offset="0.5" stop-color="${hex(h + 35, s, 20)}"/>
<stop offset="1" stop-color="${hex(h + 70, s + 10, 40)}"/>
</linearGradient>
<linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${hex(h - 35, s, 10)}"/>
<stop offset="0.5" stop-color="${hex(h - 35, s, 19)}"/>
<stop offset="1" stop-color="${hex(h - 10, s, 32)}"/>
</linearGradient>
<linearGradient id="aur1" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="${hex(h + 120, 40, 65)}" stop-opacity="0"/>
<stop offset="0.5" stop-color="${hex(h + 120, 40, 65)}" stop-opacity="0.32"/>
<stop offset="1" stop-color="${hex(h + 120, 40, 65)}" stop-opacity="0"/>
</linearGradient>
<linearGradient id="aur2" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="${hex(h + 200, 35, 70)}" stop-opacity="0"/>
<stop offset="0.5" stop-color="${hex(h + 200, 35, 70)}" stop-opacity="0.2"/>
<stop offset="1" stop-color="${hex(h + 200, 35, 70)}" stop-opacity="0"/>
</linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${hex(h, s, 22)}"/>
<stop offset="1" stop-color="${hex(h, s, 9)}"/>
</linearGradient>
<radialGradient id="moon" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#f0e6c8" stop-opacity="0.42"/>
<stop offset="1" stop-color="#f0e6c8" stop-opacity="0"/>
</radialGradient>
<radialGradient id="fly" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="${hex(h + 60, 70, 78)}" stop-opacity="0.95"/>
<stop offset="1" stop-color="${hex(h + 60, 70, 78)}" stop-opacity="0"/>
</radialGradient>
</defs>
<style>
.skyB { animation: fadeB ${speed}s ease-in-out infinite; }
.skyC { animation: fadeC ${speed}s ease-in-out infinite; }
@keyframes fadeB { 0%, 100% { opacity: 0; } 33% { opacity: 1; } 66% { opacity: 0; } }
@keyframes fadeC { 0%, 33%, 100% { opacity: 0; } 66% { opacity: 1; } }
.a1 { animation: sway1 26s ease-in-out infinite; transform-origin: 800px 260px; }
.a2 { animation: sway2 34s ease-in-out infinite; transform-origin: 800px 320px; }
@keyframes sway1 { 0%, 100% { transform: translateX(-60px) skewX(-6deg); opacity: 0.7; } 50% { transform: translateX(80px) skewX(6deg); opacity: 1; } }
@keyframes sway2 { 0%, 100% { transform: translateX(70px) skewX(5deg); opacity: 1; } 50% { transform: translateX(-90px) skewX(-5deg); opacity: 0.6; } }
.star { fill: #ece4cc; animation: glow 9s ease-in-out infinite; }
.d2 { animation-delay: -3s; } .d3 { animation-delay: -6s; }
@keyframes glow { 0%, 100% { opacity: 0.7; } 50% { opacity: 0.3; } }
.fly { animation: float 18s ease-in-out infinite, pulse 5s ease-in-out infinite; }
.f2 { animation-delay: -4s, -1s; } .f3 { animation-delay: -8s, -2s; } .f4 { animation-delay: -12s, -3s; } .f5 { animation-delay: -15s, -4s; }
@keyframes float { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(30px, -24px); } 50% { transform: translate(-10px, -46px); } 75% { transform: translate(-34px, -14px); } }
@keyframes pulse { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.9; } }
.grass { animation: bend 7s ease-in-out infinite; }
.g2 { animation-delay: -2.3s; } .g3 { animation-delay: -4.6s; }
@keyframes bend { 0%, 100% { transform: skewX(-4deg); } 50% { transform: skewX(4deg); } }
.ripple { fill: none; stroke: ${hex(h + 20, 25, 70)}; stroke-width: 1.5; opacity: 0; animation: ring 12s ease-out infinite; transform-box: fill-box; transform-origin: center; }
.r2 { animation-delay: -4s; } .r3 { animation-delay: -8s; }
@keyframes ring { 0% { opacity: 0; transform: scale(0.3); } 15% { opacity: 0.35; } 100% { opacity: 0; transform: scale(2.4); } }
.shine { animation: shimmer 10s ease-in-out infinite; }
@keyframes shimmer { 0%, 100% { opacity: 0.16; } 50% { opacity: 0.3; } }
</style>
<rect width="1600" height="1000" fill="url(#skyA)"/>
<rect class="skyB" width="1600" height="1000" fill="url(#skyB)" opacity="0"/>
<rect class="skyC" width="1600" height="1000" fill="url(#skyC)" opacity="0"/>
<circle class="star" cx="160" cy="80" r="1.8"/>
<circle class="star d2" cx="420" cy="140" r="1.4"/>
<circle class="star d3" cx="700" cy="60" r="1.6"/>
<circle class="star" cx="980" cy="110" r="1.3"/>
<circle class="star d2" cx="1180" cy="50" r="1.5"/>
<circle class="star d3" cx="1520" cy="130" r="1.4"/>
<circle class="star" cx="300" cy="230" r="1.2"/>
<path class="a1" d="M-100 280 C 200 180 500 330 800 240 C 1100 150 1400 300 1700 210 L1700 300 C 1400 390 1100 240 800 330 C 500 420 200 270 -100 370 Z" fill="url(#aur1)"/>
<path class="a2" d="M-100 360 C 260 280 560 400 860 320 C 1160 240 1420 360 1700 300 L1700 350 C 1420 410 1160 290 860 370 C 560 450 260 330 -100 410 Z" fill="url(#aur2)"/>
<circle cx="${moonX}" cy="160" r="150" fill="url(#moon)"/>
<circle cx="${moonX}" cy="160" r="44" fill="#e9dfc2"/>
<path d="M0 640 C 200 590 380 600 560 630 C 760 664 960 600 1160 615 C 1340 628 1480 640 1600 630 L1600 700 L0 700 Z" fill="${hex(h, s, 15)}"/>
<rect y="690" width="1600" height="310" fill="url(#water)"/>
<ellipse class="shine" cx="${moonX}" cy="760" rx="60" ry="200" fill="#e9dfc2"/>
<ellipse class="ripple" cx="${moonX - 120}" cy="820" rx="70" ry="10"/>
<ellipse class="ripple r2" cx="${moonX + 80}" cy="880" rx="80" ry="11"/>
<ellipse class="ripple r3" cx="${moonX - 40}" cy="940" rx="90" ry="12"/>
<g transform="translate(${grassX} 0)">
<path d="M0 760 C 120 730 260 740 380 770 L380 1000 L0 1000 Z" fill="${hex(h, s, 7)}"/>
<g fill="${hex(h, s, 12)}">
<path class="grass" d="M40 790 Q 46 720 58 690 Q 54 740 52 790 Z"/>
<path class="grass g2" d="M80 790 Q 92 730 110 705 Q 100 750 96 790 Z"/>
<path class="grass g3" d="M130 785 Q 128 735 140 700 Q 146 745 146 785 Z"/>
<path class="grass" d="M190 790 Q 200 740 224 715 Q 212 755 206 790 Z"/>
<path class="grass g2" d="M250 795 Q 248 745 262 720 Q 268 760 266 795 Z"/>
<path class="grass g3" d="M310 800 Q 322 755 340 735 Q 330 770 326 800 Z"/>
</g>
</g>
<circle class="fly" cx="${flyXs[0]}" cy="640" r="12" fill="url(#fly)"/>
<circle class="fly f2" cx="${flyXs[1]}" cy="600" r="10" fill="url(#fly)"/>
<circle class="fly f3" cx="${flyXs[2]}" cy="560" r="9" fill="url(#fly)"/>
<circle class="fly f4" cx="${flyXs[3]}" cy="620" r="11" fill="url(#fly)"/>
<circle class="fly f5" cx="${flyXs[4]}" cy="660" r="9" fill="url(#fly)"/>
</svg>`
}

// Music: about 10% loudness in all. Semitone offsets from the key's root.
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const MOODS = [
  { name: 'bright', chord: [0, 7, 16], melody: [0, 2, 4, 7, 9, 12] },
  { name: 'gentle minor', chord: [0, 7, 15], melody: [0, 3, 5, 7, 10, 12] },
  { name: 'dreamy', chord: [0, 7, 14], melody: [0, 2, 7, 9, 11, 14] },
  { name: 'floating', chord: [0, 5, 10], melody: [0, 2, 5, 7, 10, 12] },
  { name: 'warm', chord: [0, 4, 11], melody: [0, 4, 7, 9, 11, 12] },
] as const
const LEADS = ['triangle', 'sine', 'bell'] as const

const noteName = (midi: number): string => `${NOTE_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`

function musicFor(n: number) {
  const root = (n * 7) % 12 // circle of fifths
  const mood = MOODS[n % MOODS.length]!
  const lead = LEADS[n % LEADS.length]!
  const pace = 0.2 + (n % 4) * 0.06
  const bass = 48 + root // around C3
  const top = 72 + root // around C5

  return {
    label: `${NOTE_NAMES[root]} ${mood.name}, ${lead}`,
    sound: {
      ambience: {
        layers: [
          {
            wave: 'sine' as const,
            notes: mood.chord.map(i => noteName(bass + i)),
            drone: true as const,
            gain: 0.07,
            filter: { type: 'lowpass' as const, hz: 650 + (n % 3) * 150, to: 1100 },
            tremolo: { hz: 0.06 + (n % 3) * 0.02, depth: 0.35 },
          },
          {
            wave: lead,
            notes: mood.melody.map(i => noteName(top + i - (lead === 'bell' ? 0 : 12))),
            scatter: pace,
            attack: lead === 'bell' ? 0.01 : 0.5,
            release: 3,
            gain: lead === 'bell' ? 0.035 : 0.06,
            pan: n % 2 === 0 ? -0.3 : 0.3,
            filter: { type: 'lowpass' as const, hz: 2200 },
          },
          { wave: n % 2 === 0 ? ('pink' as const) : ('brown' as const), drone: true as const, gain: 0.025, filter: { type: 'lowpass' as const, hz: 900 } },
        ],
        reverb: 0.45 + (n % 3) * 0.05,
      },
    },
  }
}

function lookFor(n: number): { look: ThemeSetArgs; label: string; unpainted?: string } {
  const { theme, problems } = paletteFor(n)
  const music = musicFor(n)
  const h = hueOf(n)

  return {
    look: {
      backdrop: { scene: `${SCENE_PREFIX}${n}`, glass: { blur: 20, tint: hex(h, 16, 10), opacity: 0.6 } },
      colors: theme,
      overrideColorScheme: 'dark',
      sound: music.sound,
    },
    label: music.label,
    unpainted: problems.find(line => line.startsWith("Desktop won't paint")),
  }
}

// ---------- The break itself ----------

const greeting = (now: number): string => {
  const hour = new Date(now).getHours()

  if (hour < 12) {
    return 'Good morning'
  }
  if (hour < 18) {
    return 'Good afternoon'
  }

  return 'Good evening'
}

const clockText = (now: number): string => {
  const d = new Date(now)

  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const leftText = (ms: number): string => {
  const total = Math.max(0, Math.ceil(ms / 1000))

  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

const IDEAS = ['Stand up and stretch', 'Refill your water', 'Look at something 6 metres away for 20 seconds', 'Three slow breaths']

let tick: { cancel: () => void } | undefined

function startTicking($: EngineInterface): void {
  tick?.cancel()
  tick = $.clock.every(1000, async () => {
    const now = await $.clock.now()
    const s = await read($, state)

    if (s.isOn && s.endsAt > 0 && now >= s.endsAt) {
      await update($, state, v => ({ ...v, endsAt: 0, now }))
      $.ui.toast("Break's over. Type /back when you're ready.")

      return
    }
    await update($, state, v => ({ ...v, now }))
  })
}

function stopTicking(): void {
  tick?.cancel()
  tick = undefined
}

async function applyLook($: EngineInterface, n: number): Promise<string> {
  const { look, label, unpainted } = lookFor(n)

  if (unpainted !== undefined) {
    $.ui.log(unpainted)
  }
  let set
  try {
    set = await $.theme.set(look)
  } catch {
    set = await $.theme.set({ ...look, sound: undefined })
  }

  if (!set.isDrawn) {
    $.ui.status(set.reason)
  }

  return label
}

// Takes the next look number from the store all sessions share.
async function nextLook($: EngineInterface): Promise<number> {
  for (let i = 0; i < 5; i++) {
    const held = await $.store.get('lookCount', { isVersioned: true })
    const n = Number(held.value ?? 0) + 1
    const { isSet } = await $.store.set('lookCount', n, { ifVersion: held.version })

    if (isSet) {
      return n
    }
  }

  return Math.floor((await $.clock.now()) / 1000) % 100000
}

async function startBreak($: EngineInterface, minutes: number): Promise<string> {
  const now = await $.clock.now()
  const s = await read($, state)
  // A new look for each new break; changing the timer mid-break keeps the look.
  const n = s.isOn && s.look > 0 ? s.look : await nextLook($)
  await update($, state, () => ({ isOn: true, endsAt: minutes > 0 ? now + minutes * 60_000 : 0, now, look: n }))
  const label = await applyLook($, n)
  await $.ui.open({ id: PANE, title: 'Break' })
  startTicking($)

  return label
}

async function endBreak($: EngineInterface): Promise<void> {
  stopTicking()
  await update($, state, v => ({ ...v, isOn: false, endsAt: 0 }))
  await $.theme.clear()
  await $.ui.close({ id: PANE })
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'break', description: 'Take a break: a new calm scene and soft music each time, with a timer (e.g. /break 10)' })
    await $.command.register({ name: 'back', description: 'End the break and return to the normal look' })

    // After a reload mid-break, bring the same look and the timer back.
    const s = await read($, state)

    if (s.isOn && s.look > 0) {
      await applyLook($, s.look).catch(() => undefined)
      startTicking($)
    }

    return next(e)
  })

  on('command.run', { command: 'break' }, async ($, e) => {
    const asked = parseInt(e.args.trim(), 10)
    const minutes = Number.isFinite(asked) && asked > 0 ? Math.min(asked, 120) : 10
    const label = await startBreak($, minutes)

    return { text: `Break started: ${minutes} minutes. Music: ${label}. Type /back to return to work.` }
  })

  on('command.run', { command: 'back' }, async $ => {
    await endBreak($)

    return { text: 'Welcome back.' }
  })

  on('ui.close', { id: PANE }, async ($, e, next) => {
    // Closing the pane by hand ends the break too.
    try {
      if (e.origin.kind === 'person' && (await read($, state)).isOn) {
        stopTicking()
        await update($, state, v => ({ ...v, isOn: false, endsAt: 0 }))
        await $.theme.clear()
      }
    } catch (error) {
      $.ui.log(String(error))
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const scene = e.props.scene

    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || !scene.startsWith(SCENE_PREFIX)) {
      return next(e)
    }
    const n = parseInt(scene.slice(SCENE_PREFIX.length), 10)

    if (!Number.isFinite(n)) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={sceneFor(n)} alt="A calm evening lake with slow aurora, fireflies and swaying grass" />
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const s = await read($, state)
    const now = s.now || (await $.clock.now())
    const left = s.endsAt > 0 ? s.endsAt - now : 0

    return (
      <Box flexDirection="column" gap={1} padding={1}>
        <Text bold>{greeting(now)}. Time to step away.</Text>
        <Text bold>{clockText(now)}</Text>
        {s.endsAt > 0 ? <Text>{leftText(left)} left on your break</Text> : <Text dimColor>No timer running</Text>}
        {s.look > 0 && (
          <Text dimColor>
            Break #{s.look} · {musicFor(s.look).label}
          </Text>
        )}
        <Box flexDirection="column">
          {IDEAS.map(idea => (
            <Text dimColor>· {idea}</Text>
          ))}
        </Box>
        <Box flexDirection="row" gap={1}>
          <Button onPress={() => startBreak($, 5)}>5 min</Button>
          <Button onPress={() => startBreak($, 10)}>10 min</Button>
          <Button onPress={() => startBreak($, 15)}>15 min</Button>
        </Box>
        <Button variant="primary" onPress={() => endBreak($)}>
          Back to work
        </Button>
      </Box>
    )
  })
}
