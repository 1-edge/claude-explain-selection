import type { SessionMessage } from 'claude-code'
import { expect, test } from 'claude-code/testing'

const MENU = {
  plugin: 'explain-selection',
  surface: 'desktop',
  component: 'ContextMenu',
} as const

const PANE = {
  plugin: 'explain-selection',
  surface: 'desktop',
  component: 'Pane',
  requestId: 'explain',
  props: {
    title: '자세히 알아보기',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

const USAGE = {
  input_tokens: 1,
  output_tokens: 1,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
}

const ROWS: SessionMessage[] = [
  { role: 'user', text: 'first question', toolUses: [] },
  { role: 'assistant', text: 'The **hot reload** applies edits.', toolUses: [] },
  { role: 'user', text: 'second question', toolUses: [] },
  { role: 'assistant', text: 'An unrelated last reply.', toolUses: [] },
]

type Body = Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>

const explain = async (
  $: Parameters<Body>[0],
  text: string,
) => {
  const menu = await $.ui.mount({ ...MENU, props: { selection: { text } } })
  await menu.press({ key: 'explain' })
  await menu.unmount()
}

test('Haiku explains from the reply holding the selection', async ($, on) => {
  const asked: { model: string; effort?: string; prompt: string }[] = []
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.messages', () => ({ value: ROWS }))
  on('model.complete', (_, e) => {
    asked.push({ model: e.model, effort: e.effort, prompt: String(e.prompt) })

    return {
      value: { isAnswered: true, text: '### 한 줄 정의\n뜻', usage: USAGE },
    }
  })

  await explain($, 'hot reload applies')

  expect(asked.length).toBe(1)
  expect(asked[0]?.model).toBe('haiku')
  expect(asked[0]?.effort).toBe('low')
  expect(asked[0]?.prompt).toContain('<user_message>\nfirst question\n')
  expect(asked[0]?.prompt).toContain('The **hot reload** applies edits.')
  expect(asked[0]?.prompt).not.toContain('second question')
  expect(asked[0]?.prompt).not.toContain('unrelated')
  expect(asked[0]?.prompt).toContain(
    '<selected_text>\nhot reload applies\n</selected_text>',
  )

  const pane = await $.ui.mount(PANE)
  expect((await pane.find({ key: 'quote' }))?.text).toBe('> hot reload applies')
  expect((await pane.find({ key: 'answer' }))?.text).toBe('### 한 줄 정의\n뜻')
  await pane.unmount()
})

test('a selection no reply holds falls back to the last reply', async ($, on) => {
  const prompts: string[] = []
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.messages', () => ({ value: ROWS }))
  on('model.complete', (_, e) => {
    prompts.push(String(e.prompt))

    return { value: { isAnswered: true, text: 'ok', usage: USAGE } }
  })

  await explain($, 'not in any reply')

  expect(prompts[0]).toContain('<user_message>\nsecond question\n')
  expect(prompts[0]).toContain('An unrelated last reply.')
  expect(prompts[0]).not.toContain('first question')
})

test('a failed call says so in the pane', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.messages', () => ({ value: [] }))
  on('model.complete', () => ({
    value: { isAnswered: false, reason: 'empty-reply', usage: USAGE },
  }))

  await explain($, 'x')

  const pane = await $.ui.mount(PANE)
  expect(
    (await pane.find({ type: 'Text', text: /빈 응답/ }))?.text,
  ).toBeDefined()
  await pane.unmount()
})

test('no selection gets no row', async $ => {
  const menu = await $.ui.mount({
    ...MENU,
    props: { link: { href: 'https://example.com' } },
  })

  expect(await menu.find({ type: 'Button' })).toBeUndefined()
  await menu.unmount()
})
