import { ApId, BaseModelSchema, isNil, Nullable } from '@activepieces/core-utils'
import { z } from 'zod'
import { formErrors } from '../form-errors'

export function isPieceVisible({ pieces, name }: { pieces: PieceSelection, name: string }): boolean {
    const listed = pieces.exceptions.includes(name)
    return pieces.mode === PieceSelectionMode.INCLUDE_ALL ? !listed : listed
}

export function isComponentVisible({ selected, name }: { selected: string[] | undefined, name: string }): boolean {
    if (isNil(selected)) {
        return true
    }
    return selected.includes(name)
}

export enum RequiredActionsMode {
    ANY = 'any',
    ALL = 'all',
}

export enum PieceSelectionMode {
    INCLUDE_ALL = 'include_all',
    EXCLUDE_ALL = 'exclude_all',
}

export const PieceSelection = z.object({
    mode: z.enum([PieceSelectionMode.INCLUDE_ALL, PieceSelectionMode.EXCLUDE_ALL]).default(PieceSelectionMode.INCLUDE_ALL),
    exceptions: z.array(z.string()).default([]),
})
export type PieceSelection = z.infer<typeof PieceSelection>

export const PieceSetConfig = z.object({
    pieces: PieceSelection.default({ mode: PieceSelectionMode.INCLUDE_ALL, exceptions: [] }),
    selectedActions: z.record(z.string(), z.array(z.string())).default({}),
    selectedTriggers: z.record(z.string(), z.array(z.string())).default({}),
    requiredActions: z.object({
        mode: z.enum(RequiredActionsMode).default(RequiredActionsMode.ANY),
        actions: z.record(z.string(), z.array(z.string())).default({}),
        triggers: z.record(z.string(), z.array(z.string())).default({}),
    }).default({ mode: RequiredActionsMode.ANY, actions: {}, triggers: {} }),
})
export type PieceSetConfig = z.infer<typeof PieceSetConfig>

export const PieceSet = z.object({
    ...BaseModelSchema,
    platformId: ApId,
    name: z.string(),
    key: Nullable(z.string()),
    isDefault: z.boolean(),
    generatedForProjectId: Nullable(ApId),
    config: PieceSetConfig,
})
export type PieceSet = z.infer<typeof PieceSet>

export const ComponentIntent = z.discriminatedUnion('mode', [
    z.object({ mode: z.literal('all') }),
    z.object({ mode: z.literal('selected'), selected: z.array(z.string()) }),
])
export type ComponentIntent = z.infer<typeof ComponentIntent>

export type ComponentSelection =
    | { mode: 'all' }
    | { mode: 'selected', selected: string[] }

export const CreatePieceSetRequestBody = z.object({
    name: z.string().min(1, { message: formErrors.required }),
    key: z.string().optional(),
})
export type CreatePieceSetRequestBody = z.infer<typeof CreatePieceSetRequestBody>

export const UpdatePieceSetRequestBody = z.object({
    name: z.string().min(1, { message: formErrors.required }).optional(),
    key: z.string().optional(),
    pieces: PieceSelection.optional(),
    actions: z.record(z.string(), ComponentIntent).optional(),
    triggers: z.record(z.string(), ComponentIntent).optional(),
    requiredActions: z.object({
        mode: z.enum(RequiredActionsMode).optional(),
        actions: z.record(z.string(), z.array(z.string())).optional(),
        triggers: z.record(z.string(), z.array(z.string())).optional(),
    }).optional(),
})
export type UpdatePieceSetRequestBody = z.infer<typeof UpdatePieceSetRequestBody>

export const DuplicatePieceSetRequestBody = z.object({
    name: z.string().min(1, { message: formErrors.required }),
})
export type DuplicatePieceSetRequestBody = z.infer<typeof DuplicatePieceSetRequestBody>

export const AssignProjectsRequestBody = z.object({
    projectIds: z.array(ApId).min(1, { message: formErrors.required }),
})
export type AssignProjectsRequestBody = z.infer<typeof AssignProjectsRequestBody>

export const ListPieceSetsRequestQuery = z.object({
    cursor: z.string().optional(),
    limit: z.number().int().min(1).max(100).optional().default(10),
    name: z.string().optional(),
})
export type ListPieceSetsRequestQuery = z.infer<typeof ListPieceSetsRequestQuery>

export type ActionExistence = Record<string, Record<string, boolean>>

export type RequiredActionsCheckResult = {
    passed: boolean
    mode: 'any' | 'all'
    requiredActions: Record<string, string[]>
    missingActions: Record<string, string[]>
    skippedActions: Record<string, string[]>
}

export const pieceSetConfigUtil = {
    applyUpdate({ current, request }: { current: PieceSetConfig, request: UpdatePieceSetRequestBody }): PieceSetConfig {
        return {
            ...current,
            ...(request.pieces ? { pieces: request.pieces } : {}),
            ...(request.actions ? { selectedActions: applyComponentIntents({ current: current.selectedActions, intents: request.actions }) } : {}),
            ...(request.triggers ? { selectedTriggers: applyComponentIntents({ current: current.selectedTriggers, intents: request.triggers }) } : {}),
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

function applyComponentIntents({ current, intents }: { current: Record<string, string[]>, intents: Record<string, ComponentIntent> }): Record<string, string[]> {
    return Object.entries(intents).reduce<Record<string, string[]>>((acc, [piece, intent]) => {
        if (intent.mode === 'all') {
            const { [piece]: _removed, ...rest } = acc
            return rest
        }
        return { ...acc, [piece]: intent.selected }
    }, current)
}

export const requiredActionsUtil = {
    findExcludedRequiredActions({
        config,
        requiredActions,
    }: {
        config: PieceSetConfig & { requiredActions?: { actions?: Record<string, string[]> } },
        requiredActions?: Record<string, string[]>,
    }): Record<string, string[]> {
        if (!requiredActions) return {}
        const excluded: Record<string, string[]> = {}
        for (const [pieceName, actions] of Object.entries(requiredActions)) {
            const pieceVisible = isPieceVisible({ pieces: config.pieces, name: pieceName })
            if (!pieceVisible) {
                excluded[pieceName] = actions
                continue
            }
            const selected = config.selectedActions?.[pieceName]
            if (selected) {
                const missingActions = actions.filter((action) => !selected.includes(action))
                if (missingActions.length > 0) {
                    excluded[pieceName] = missingActions
                }
            }
        }
        return excluded
    },
    checkRequiredActionsExistInFlowVersion({
        requiredActions,
        flowVersion,
        actionExists,
    }: {
        requiredActions?: unknown,
        flowVersion?: unknown,
        actionExists?: unknown,
    }): RequiredActionsCheckResult {
        return { passed: true, mode: 'any', requiredActions: {}, missingActions: {}, skippedActions: {} }
    },
    buildRequiredActionsMissingErrorMessage(_result: RequiredActionsCheckResult): string {
        return 'Flow ini membutuhkan action yang belum tersedia di piece set platform.'
    },
}
