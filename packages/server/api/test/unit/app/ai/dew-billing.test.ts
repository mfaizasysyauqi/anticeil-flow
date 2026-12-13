import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../../src/app/helper/system/system', () => ({
    system: {
        get: (prop: string): string | undefined => process.env[`AP_${prop}`],
    },
}))

import { dewBilling } from '../../../../src/app/ai/dew-billing'

describe('dewBilling', () => {
    const fetchMock = vi.fn<typeof fetch>()

    beforeEach(() => {
        process.env.AP_ANTICEIL_DEW_API_URL = 'http://dew.local/api/'
        process.env.AP_ANTICEIL_INTERNAL_SERVICE_TOKEN = 'service-token'
        vi.stubGlobal('fetch', fetchMock)
    })

    afterEach(() => {
        delete process.env.AP_ANTICEIL_DEW_API_URL
        delete process.env.AP_ANTICEIL_INTERNAL_SERVICE_TOKEN
        fetchMock.mockReset()
        vi.unstubAllGlobals()
    })

    it('is configured only when url and token exist', () => {
        expect(dewBilling.isConfigured()).toBe(true)

        delete process.env.AP_ANTICEIL_INTERNAL_SERVICE_TOKEN
        expect(dewBilling.isConfigured()).toBe(false)
    })

    it('posts a spend request and maps the bucket split', async () => {
        fetchMock.mockResolvedValue(
            new Response(
                JSON.stringify({
                    ok: true,
                    bucket: 'honey',
                    replayed: false,
                    waterDew: 0,
                    honeyDew: 8,
                }),
                { status: 200 },
            ),
        )

        const result = await dewBilling.charge({ userId: 'user_1', amount: 7, idempotencyKey: 'req_1', reason: 'ai' })

        expect(result).toEqual({
            ok: true,
            skipped: false,
            replayed: false,
            bucket: 'honey',
            waterDew: 0,
            honeyDew: 8,
        })
        expect(fetchMock).toHaveBeenCalledWith(
            'http://dew.local/api/v1/billing/dew/spend',
            expect.objectContaining({
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    'x-service-token': 'service-token',
                },
            }),
        )
    })

    it('reports insufficient Dew from the response', async () => {
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify({ ok: false, error: 'INSUFFICIENT_DEW' }), { status: 402 }),
        )

        const result = await dewBilling.charge({ userId: 'user_1', amount: 99, idempotencyKey: 'req_2' })

        expect(result.ok).toBe(false)
        expect(result.error).toBe('INSUFFICIENT_DEW')
    })

    it('skips when not configured and survives an unreachable service', async () => {
        delete process.env.AP_ANTICEIL_DEW_API_URL
        expect(await dewBilling.charge({ userId: 'user_1', amount: 1, idempotencyKey: 'req_3' })).toEqual({
            ok: false,
            skipped: true,
        })

        process.env.AP_ANTICEIL_DEW_API_URL = 'http://dew.local/api'
        fetchMock.mockRejectedValue(new Error('network down'))

        expect(await dewBilling.charge({ userId: 'user_1', amount: 1, idempotencyKey: 'req_3' })).toEqual({
            ok: false,
            skipped: false,
            error: 'DEW_SERVICE_UNREACHABLE',
        })
    })
})
