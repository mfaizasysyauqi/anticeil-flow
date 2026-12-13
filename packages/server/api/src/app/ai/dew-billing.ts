import { isNil } from '@activepieces/core-utils'
import { FastifyBaseLogger } from 'fastify'
import { system } from '../helper/system/system'
import { AppSystemProp } from '../helper/system/system-props'

const DEW_SPEND_PATH = '/v1/billing/dew/spend'

export const dewBilling = {
    isConfigured(): boolean {
        return !isNil(dewApiUrl()) && !isNil(serviceToken())
    },

    async charge(input: {
        userId: string
        amount: number
        idempotencyKey: string
        reason?: string
    }): Promise<DewChargeResult> {
        const baseUrl = dewApiUrl()
        const token = serviceToken()
        if (isNil(baseUrl) || isNil(token)) {
            return { ok: false, skipped: true }
        }

        try {
            const response = await fetch(`${baseUrl}${DEW_SPEND_PATH}`, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    'x-service-token': token,
                },
                body: JSON.stringify({
                    userId: input.userId,
                    amount: input.amount,
                    idempotencyKey: input.idempotencyKey,
                    reason: input.reason,
                }),
            })

            const body = await response.json().catch(() => ({}))
            if (!response.ok) {
                return { ok: false, skipped: false, error: body?.error ?? `HTTP ${response.status}` }
            }

            return {
                ok: true,
                skipped: false,
                replayed: body?.replayed === true,
                bucket: body?.bucket === 'water' || body?.bucket === 'honey' ? body.bucket : undefined,
                waterDew: numberOrUndefined(body?.waterDew),
                honeyDew: numberOrUndefined(body?.honeyDew),
            }
        }
        catch {
            return { ok: false, skipped: false, error: 'DEW_SERVICE_UNREACHABLE' }
        }
    },
}

export function logDewCharge({ log, result }: { log: FastifyBaseLogger, result: DewChargeResult }): void {
    if (result.skipped) {
        return
    }
    if (!result.ok) {
        log.warn({ dew: { error: result.error } }, '[dewBilling] Could not charge Dew')
    }
}

function dewApiUrl(): string | null {
    const raw = system.get(AppSystemProp.ANTICEIL_DEW_API_URL)
    return isNil(raw) || raw.trim() === '' ? null : raw.trim().replace(/\/+$/, '')
}

function serviceToken(): string | null {
    const raw = system.get(AppSystemProp.ANTICEIL_INTERNAL_SERVICE_TOKEN)
    return isNil(raw) || raw.trim() === '' ? null : raw.trim()
}

function numberOrUndefined(value: unknown): number | undefined {
    return typeof value === 'number' ? value : undefined
}

export type DewChargeResult = {
    ok: boolean
    skipped: boolean
    error?: string
    replayed?: boolean
    bucket?: 'water' | 'honey'
    waterDew?: number
    honeyDew?: number
}
