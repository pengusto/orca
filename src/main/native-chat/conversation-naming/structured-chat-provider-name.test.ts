import { describe, expect, it, vi } from 'vitest'
import { createStructuredChatProviderNamer } from './structured-chat-provider-name'
import type { AgentSessionRecord } from '../../../shared/agent-session/lifecycle/agent-session-record'

function setup(isBotHomeChat: (record: AgentSessionRecord) => boolean) {
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the namer reads only sessionId and location.workspaceId.
  const record = {
    sessionId: 'side-chat',
    location: { workspaceId: 'folder:bot-home' }
  } as AgentSessionRecord
  const compareAndSetConversationName = vi.fn(async () => record)
  const namer = createStructuredChatProviderNamer(
    {
      // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the namer calls only these two store methods.
      getStore: () => ({ getRecord: () => record, compareAndSetConversationName }) as never,
      // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the namer reads only nativeChatAutoName.
      getSettings: () => ({ nativeChatAutoName: true }) as never,
      workerTaskTitle: () => null,
      isBotHomeChat
    },
    vi.fn(),
    vi.fn()
  )
  return { namer, compareAndSetConversationName }
}

describe('createStructuredChatProviderNamer', () => {
  it('adopts the provider title for a side chat in a bot home workspace', async () => {
    const { namer, compareAndSetConversationName } = setup(() => false)
    await expect(namer('side-chat', 'Fix flaky login test')).resolves.toBe(true)
    expect(compareAndSetConversationName).toHaveBeenCalledOnce()
  })

  it("keeps the bot's own Home chat unnamed", async () => {
    const { namer, compareAndSetConversationName } = setup(() => true)
    await expect(namer('side-chat', 'Fix flaky login test')).resolves.toBe(false)
    expect(compareAndSetConversationName).not.toHaveBeenCalled()
  })
})
