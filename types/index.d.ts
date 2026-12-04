export type BreakState = {
  /** True while a break is on. */
  isOn: boolean
  /** When the break ends, ms since the epoch; 0 for an open-ended break. */
  endsAt: number
  /** Ms since the epoch at the last tick, so the pane redraws each second. */
  now: number
  /** Which look this break wears (the break counter); 0 before the first. */
  look: number
}

declare module 'claude-code' {
  interface PluginState {
    'break-room': { state: Shaped<BreakState> }
  }
}
