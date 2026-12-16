import { describe, expect, it } from 'vitest'
import { ApEdition } from '../src/lib/core/flag/flag'
import { chatVisibility } from '../src/lib/agent/chat-visibility'

describe('chatVisibility.resolveChatEnabled', () => {
    it('follows the plan flag on Community', () => {
        expect(chatVisibility.resolveChatEnabled({ edition: ApEdition.COMMUNITY, isEmbedded: false, planChatEnabled: true })).toBe(true)
        expect(chatVisibility.resolveChatEnabled({ edition: ApEdition.COMMUNITY, isEmbedded: false, planChatEnabled: false })).toBe(false)
    })

    it('hides chat for embedded users on every edition', () => {
        for (const edition of [ApEdition.COMMUNITY, ApEdition.ENTERPRISE, ApEdition.CLOUD]) {
            expect(chatVisibility.resolveChatEnabled({ edition, isEmbedded: true, planChatEnabled: true })).toBe(false)
        }
    })

    it('follows the plan flag on every edition', () => {
        for (const edition of [ApEdition.ENTERPRISE, ApEdition.CLOUD]) {
            expect(chatVisibility.resolveChatEnabled({ edition, isEmbedded: false, planChatEnabled: true })).toBe(true)
            expect(chatVisibility.resolveChatEnabled({ edition, isEmbedded: false, planChatEnabled: false })).toBe(false)
        }
    })
})
