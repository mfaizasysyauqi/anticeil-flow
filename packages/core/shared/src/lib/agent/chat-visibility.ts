import { ApEdition } from '../core/flag/flag'

function resolveChatEnabled({ isEmbedded, planChatEnabled }: ResolveChatEnabledParams): boolean {
    return !isEmbedded && planChatEnabled
}

export const chatVisibility = {
    resolveChatEnabled,
}

export type ResolveChatEnabledParams = {
    edition: ApEdition
    isEmbedded: boolean
    planChatEnabled: boolean
}
