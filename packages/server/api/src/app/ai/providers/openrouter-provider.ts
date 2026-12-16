import { isNil } from '@activepieces/core-utils'
import { httpClient, HttpMethod } from '@activepieces/pieces-common'
import { AIProviderModel, AIProviderModelType, OpenRouterProviderAuthConfig, OpenRouterProviderConfig } from '@activepieces/shared'
import { FastifyBaseLogger } from 'fastify'
import { system } from '../../helper/system/system'
import { AppSystemProp } from '../../helper/system/system-props'
import { AIProviderStrategy, MODEL_LIST_TIMEOUT_MS } from './ai-provider'

export const openRouterProvider: AIProviderStrategy<OpenRouterProviderAuthConfig, OpenRouterProviderConfig> = {
    name: 'OpenRouter',
    async validateConnection(authConfig: OpenRouterProviderAuthConfig, _config: OpenRouterProviderConfig, _log: FastifyBaseLogger): Promise<void> {
        await httpClient.sendRequest({
            url: isOmniroute() ? `${apiBaseUrl()}/models` : `${OPENROUTER_BASE_URL}/auth/key`,
            method: HttpMethod.GET,
            headers: authHeaders(authConfig),
        })
    },
    async listModels(authConfig: OpenRouterProviderAuthConfig, _config: OpenRouterProviderConfig): Promise<AIProviderModel[]> {
        const res = await httpClient.sendRequest<{ data: OpenRouterModel[] }>({
            url: `${apiBaseUrl()}/models`,
            method: HttpMethod.GET,
            timeout: MODEL_LIST_TIMEOUT_MS,
            headers: authHeaders(authConfig),
        })

        const { data } = res.body

        return data.map((model: OpenRouterModel) => ({
            id: model.id,
            name: model.name,
            type: model.architecture.output_modalities.includes('image') ? AIProviderModelType.IMAGE : AIProviderModelType.TEXT,
        }))
    },
}

function apiBaseUrl(): string {
    const configured = system.get(AppSystemProp.OMNIROUTE_BASE_URL)
    const base = isNil(configured) || configured.trim() === '' ? OPENROUTER_BASE_URL : configured.trim()
    return base.replace(/\/+$/, '')
}

function isOmniroute(): boolean {
    const configured = system.get(AppSystemProp.OMNIROUTE_BASE_URL)
    return !isNil(configured) && configured.trim() !== ''
}

function authHeaders(authConfig: OpenRouterProviderAuthConfig): Record<string, string> {
    return {
        'Authorization': `Bearer ${authConfig.apiKey}`,
        'Content-Type': 'application/json',
    }
}

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1'

type OpenRouterModel = {
    id: string
    name: string
    architecture: {
        output_modalities: string[]
    }
}
