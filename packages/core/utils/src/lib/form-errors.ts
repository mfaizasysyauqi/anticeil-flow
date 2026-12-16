// formErrors values are translation keys, but they reach the UI as Zod messages, not as t('...') calls.
// i18n:extract (packages/web/i18next-parser.config.js) treats translationKey('...') like t('...'),
// so it adds every key here to translation.json instead of deleting it. Keep each value wrapped.
function translationKey<K extends string>(key: K): K {
    return key
}

export const formErrors = {
    required: 'required',
    batchSizeMustBeAWholeNumber: 'batchSizeMustBeAWholeNumber',
    batchSizeMustBeAtLeastOne: 'batchSizeMustBeAtLeastOne',
    batchTimeoutMustBeAWholeNumber: 'batchTimeoutMustBeAWholeNumber',
    batchTimeoutMustBeAtLeastOneHour: 'batchTimeoutMustBeAtLeastOneHour',
    invalidGitRepoSlug: 'invalidGitRepoSlug',
    invalidGitRepoBranch: 'invalidGitRepoBranch',
    invalidGitRepoRemoteUrl: 'invalidGitRepoRemoteUrl',
    invalidExternalId: 'invalidExternalId',
    invalidFileName: 'invalidFileName',
    messageRequiresContentOrFiles: 'messageRequiresContentOrFiles',
    agentConfigTooLarge: 'agentConfigTooLarge',
    invalidGcpResourceId: 'invalidGcpResourceId',
} as const

export const SAFE_EXTERNAL_ID_PATTERN = /^(?!\.{1,2}$)[A-Za-z0-9._-]{1,128}$/
