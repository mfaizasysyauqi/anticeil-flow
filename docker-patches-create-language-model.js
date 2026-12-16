"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createLanguageModel = createLanguageModel;
exports.createImageModel = createImageModel;
exports.buildOpenAICompatibleHeaders = buildOpenAICompatibleHeaders;
const core_utils_1 = require("@activepieces/core-utils");
const core_piece_types_1 = require("@activepieces/core-piece-types");
const amazon_bedrock_1 = require("@ai-sdk/amazon-bedrock");
const google_vertex_1 = require("@ai-sdk/google-vertex");
const anthropic_1 = require("@ai-sdk/google-vertex/anthropic");
const maas_1 = require("@ai-sdk/google-vertex/maas");
const anthropic_2 = require("@ai-sdk/anthropic");
const azure_1 = require("@ai-sdk/azure");
const google_1 = require("@ai-sdk/google");
const openai_1 = require("@ai-sdk/openai");
const openai_compatible_1 = require("@ai-sdk/openai-compatible");
const ai_sdk_provider_1 = require("@openrouter/ai-sdk-provider");
const VERTEX_MAAS_SUFFIX = '-maas';
const VERTEX_ANTHROPIC_PREFIX = 'claude';
const MISTRAL_BASE_URL = 'https://api.mistral.ai/v1';
const AUTHORIZATION_HEADER = 'authorization';
function createLanguageModel({ credentials, modelId, options = {} }) {
    const observed = (0, core_utils_1.spreadIfDefined)('fetch', (0, core_utils_1.observedProviderFetch)(options.onOutcome));
    switch (credentials.provider) {
        case core_utils_1.AIProviderName.OPENAI: {
            const { apiKey } = credentials.auth;
            const client = (0, openai_1.createOpenAI)(Object.assign({ apiKey }, observed));
            return options.openaiResponsesModel ? client.responses(modelId) : client.chat(modelId);
        }
        case core_utils_1.AIProviderName.ANTHROPIC: {
            const { apiKey } = credentials.auth;
            return (0, anthropic_2.createAnthropic)(Object.assign({ apiKey }, observed))(modelId);
        }
        case core_utils_1.AIProviderName.GOOGLE: {
            const { apiKey } = credentials.auth;
            return (0, google_1.createGoogleGenerativeAI)(Object.assign({ apiKey }, observed))(modelId);
        }
        case core_utils_1.AIProviderName.AZURE: {
            const { apiKey } = credentials.auth;
            const { resourceName, apiVersion } = credentials.config;
            return (0, azure_1.createAzure)(Object.assign({ resourceName, apiKey, apiVersion }, observed)).chat(modelId);
        }
        case core_utils_1.AIProviderName.BEDROCK: {
            const { accessKeyId, secretAccessKey, sessionToken } = credentials.auth;
            const { region } = credentials.config;
            return (0, amazon_bedrock_1.createAmazonBedrock)(Object.assign({ region, accessKeyId, secretAccessKey, sessionToken }, observed))(modelId);
        }
        case core_utils_1.AIProviderName.VERTEX: {
            const { serviceAccountJson } = credentials.auth;
            const { project, region } = credentials.config;
            const vertexSettings = Object.assign({ project, location: region, googleAuthOptions: { credentials: parseServiceAccount(serviceAccountJson !== null && serviceAccountJson !== void 0 ? serviceAccountJson : '') } }, observed);
            return vertexClientFor({ modelId })(vertexSettings)(modelId);
        }
        case core_utils_1.AIProviderName.CUSTOM: {
            const { apiKey } = credentials.auth;
            const { apiKeyHeader, baseUrl, defaultHeaders, apiStyle } = credentials.config;
            const headers = buildOpenAICompatibleHeaders({ apiKeyHeader: apiKeyHeader !== null && apiKeyHeader !== void 0 ? apiKeyHeader : AUTHORIZATION_HEADER, apiKey: apiKey !== null && apiKey !== void 0 ? apiKey : '', defaultHeaders, extraHeaders: options.extraHeaders });
            if (apiStyle === 'responses') {
                return (0, openai_1.createOpenAI)(Object.assign(Object.assign({ baseURL: baseUrl, apiKey: apiKey !== null && apiKey !== void 0 ? apiKey : '', headers }, observed), (0, core_utils_1.spreadIfDefined)('fetch', stripDefaultAuthorization({
                    headers,
                    delegate: (0, core_utils_1.observedProviderFetch)(options.onOutcome),
                })))).responses(modelId);
            }
            return (0, openai_compatible_1.createOpenAICompatible)(Object.assign({ name: 'openai-compatible', baseURL: baseUrl !== null && baseUrl !== void 0 ? baseUrl : '', headers }, observed)).chatModel(modelId);
        }
        case core_utils_1.AIProviderName.MISTRAL: {
            const { apiKey } = credentials.auth;
            if (options.mistralViaOpenRouter) {
                return createOpenRouterChatModel({ apiKey, modelId, options });
            }
            return (0, openai_compatible_1.createOpenAICompatible)(Object.assign({ name: 'mistral', baseURL: MISTRAL_BASE_URL, apiKey: apiKey !== null && apiKey !== void 0 ? apiKey : '' }, observed)).chatModel(modelId);
        }
        case core_utils_1.AIProviderName.XAI:
        case core_utils_1.AIProviderName.DEEPSEEK:
        case core_utils_1.AIProviderName.ZAI:
        case core_utils_1.AIProviderName.QWEN:
        case core_utils_1.AIProviderName.MINIMAX:
        case core_utils_1.AIProviderName.MOONSHOT: {
            const { apiKey } = credentials.auth;
            return (0, openai_compatible_1.createOpenAICompatible)(Object.assign({ name: credentials.provider, baseURL: core_piece_types_1.OPENAI_COMPATIBLE_VENDOR_BASE_URLS[credentials.provider], apiKey: apiKey !== null && apiKey !== void 0 ? apiKey : '' }, observed)).chatModel(modelId);
        }
        case core_utils_1.AIProviderName.OPENROUTER:
        case core_utils_1.AIProviderName.ACTIVEPIECES: {
            const { apiKey } = credentials.auth;
            return createOpenRouterChatModel({ apiKey, modelId, options });
        }
        case core_utils_1.AIProviderName.CLOUDFLARE_GATEWAY:
            throw new Error('Cloudflare Gateway routing is caller-specific and is not handled by the shared language-model factory');
        default: {
            const exhaustiveCheck = credentials;
            throw new Error(`Unsupported provider: ${exhaustiveCheck}`);
        }
    }
}
function createImageModel({ credentials, modelId, options = {} }) {
    const observed = (0, core_utils_1.spreadIfDefined)('fetch', (0, core_utils_1.observedProviderFetch)(options.onOutcome));
    switch (credentials.provider) {
        case core_utils_1.AIProviderName.OPENAI: {
            const { apiKey } = credentials.auth;
            return (0, openai_1.createOpenAI)(Object.assign({ apiKey }, observed)).imageModel(modelId);
        }
        case core_utils_1.AIProviderName.AZURE: {
            const { apiKey } = credentials.auth;
            const { resourceName, apiVersion } = credentials.config;
            return (0, azure_1.createAzure)(Object.assign({ resourceName, apiKey, apiVersion }, observed)).imageModel(modelId);
        }
        case core_utils_1.AIProviderName.BEDROCK: {
            const { accessKeyId, secretAccessKey, sessionToken } = credentials.auth;
            const { region } = credentials.config;
            return (0, amazon_bedrock_1.createAmazonBedrock)(Object.assign({ region, accessKeyId, secretAccessKey, sessionToken }, observed)).imageModel(modelId);
        }
        case core_utils_1.AIProviderName.VERTEX: {
            const { serviceAccountJson } = credentials.auth;
            const { project, region } = credentials.config;
            return (0, google_vertex_1.createVertex)(Object.assign({ project, location: region, googleAuthOptions: { credentials: parseServiceAccount(serviceAccountJson !== null && serviceAccountJson !== void 0 ? serviceAccountJson : '') } }, observed)).imageModel(modelId);
        }
        case core_utils_1.AIProviderName.CUSTOM: {
            const { apiKey } = credentials.auth;
            const { apiKeyHeader, baseUrl, defaultHeaders } = credentials.config;
            return (0, openai_compatible_1.createOpenAICompatible)(Object.assign({ name: 'openai-compatible', baseURL: baseUrl !== null && baseUrl !== void 0 ? baseUrl : '', headers: buildOpenAICompatibleHeaders({ apiKeyHeader: apiKeyHeader !== null && apiKeyHeader !== void 0 ? apiKeyHeader : AUTHORIZATION_HEADER, apiKey: apiKey !== null && apiKey !== void 0 ? apiKey : '', defaultHeaders, extraHeaders: options.extraHeaders }) }, observed)).imageModel(modelId);
        }
        default:
            return undefined;
    }
}
function vertexClientFor({ modelId }) {
    if (modelId.includes('/') || modelId.endsWith(VERTEX_MAAS_SUFFIX)) {
        return maas_1.createVertexMaas;
    }
    if (modelId.toLowerCase().startsWith(VERTEX_ANTHROPIC_PREFIX)) {
        return anthropic_1.createVertexAnthropic;
    }
    return google_vertex_1.createVertex;
}
function parseServiceAccount(serviceAccountJson) {
    const parsed = JSON.parse(serviceAccountJson);
    const fields = typeof parsed === 'object' && parsed !== null ? Object.assign({}, parsed) : {};
    const clientEmail = fields['client_email'];
    const privateKey = fields['private_key'];
    return {
        client_email: typeof clientEmail === 'string' ? clientEmail : undefined,
        private_key: typeof privateKey === 'string' ? privateKey.replace(/\\n/g, '\n') : undefined,
    };
}
function stripDefaultAuthorization({ headers, delegate }) {
    const carriesAuthorization = Object.keys(headers).some((key) => key.trim().toLowerCase() === AUTHORIZATION_HEADER);
    if (carriesAuthorization) {
        return undefined;
    }
    return (input, init) => {
        const sent = new Headers(init === null || init === void 0 ? void 0 : init.headers);
        sent.delete(AUTHORIZATION_HEADER);
        return (delegate !== null && delegate !== void 0 ? delegate : globalThis.fetch)(input, Object.assign(Object.assign({}, init), { headers: sent }));
    };
}
function createOpenRouterChatModel({ apiKey, modelId, options }) {
    return (0, ai_sdk_provider_1.createOpenRouter)(Object.assign(Object.assign(Object.assign({ apiKey: apiKey !== null && apiKey !== void 0 ? apiKey : '' }, (0, core_utils_1.spreadIfDefined)('baseURL', omnirouteBaseUrl())), (0, core_utils_1.spreadIfDefined)('headers', options.extraHeaders)), (0, core_utils_1.spreadIfDefined)('fetch', (0, core_utils_1.observedProviderFetch)(options.onOutcome)))).chat(modelId, options.openRouterSettings);
}
function omnirouteBaseUrl() {
    var _a;
    const raw = process.env.AP_OMNIROUTE_BASE_URL;
    const trimmed = (_a = raw === null || raw === void 0 ? void 0 : raw.trim().replace(/\/+$/, '')) !== null && _a !== void 0 ? _a : '';
    return trimmed === '' ? undefined : trimmed;
}
function buildOpenAICompatibleHeaders({ apiKeyHeader, apiKey, defaultHeaders, extraHeaders }) {
    return Object.assign(Object.assign(Object.assign({}, (extraHeaders !== null && extraHeaders !== void 0 ? extraHeaders : {})), (defaultHeaders !== null && defaultHeaders !== void 0 ? defaultHeaders : {})), { [apiKeyHeader]: apiKey });
}
//# sourceMappingURL=create-language-model.js.map