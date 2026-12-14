import { apId, isNil, unique } from '@activepieces/core-utils'
import { ComponentIntent, PieceSelectionMode, PieceSetConfig, RequiredActionsMode, UpdatePieceSetRequestBody } from '@activepieces/shared'

export const pieceSetConfig = {
    buildDefaultSet(platformId: string) {
        return {
            id: apId(),
            platformId,
            name: 'Default',
            key: 'default',
            isDefault: true,
            generatedForProjectId: null,
            config: emptyConfig(),
        }
    },

    emptyConfig,

    applyUpdate({ current, request }: { current: PieceSetConfig, request: UpdatePieceSetRequestBody }): PieceSetConfig {
        return {
            ...current,
            pieces: request.pieces ?? current.pieces,
            selectedActions: applyComponentIntents({ current: current.selectedActions, intents: request.actions }),
            selectedTriggers: applyComponentIntents({ current: current.selectedTriggers, intents: request.triggers }),
            ...(request.requiredActions
                ? {
                    requiredActions: {
                        mode: request.requiredActions.mode ?? current.requiredActions.mode,
                        actions: request.requiredActions.actions ?? current.requiredActions.actions,
                        triggers: request.requiredActions.triggers ?? current.requiredActions.triggers,
                    },
                }
                : {}),
        }
    },
}

function emptyConfig(): PieceSetConfig {
    return {
        pieces: { mode: PieceSelectionMode.INCLUDE_ALL, exceptions: [] },
        selectedActions: {},
        selectedTriggers: {},
        requiredActions: { mode: RequiredActionsMode.ANY, actions: {}, triggers: {} },
    }
}

function applyComponentIntents({ current, intents }: { current: ComponentMap, intents: Record<string, ComponentIntent> | undefined }): ComponentMap {
    if (isNil(intents)) {
        return current
    }
    return Object.entries(intents).reduce<ComponentMap>((acc, [piece, intent]) => {
        if (intent.mode === 'all') {
            return Object.fromEntries(Object.entries(acc).filter(([key]) => key !== piece))
        }
        return { ...acc, [piece]: unique(intent.selected) }
    }, current)
}

type ComponentMap = Record<string, string[]>
