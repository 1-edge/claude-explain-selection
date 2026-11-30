export type Explanation = {
  /** The selected text being explained; empty before the first request. */
  text: string
  status: 'idle' | 'loading' | 'done' | 'error'
  /** The model's markdown answer, when `status` is `done`. */
  answer?: string
  /** What to tell the person, when `status` is `error`. */
  error?: string
}

declare module 'claude-code' {
  interface PluginState {
    'explain-selection': { entry: Shaped<Explanation> }
  }
}
