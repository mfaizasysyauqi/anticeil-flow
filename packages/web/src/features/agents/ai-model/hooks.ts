import { AIProviderName } from '@activepieces/core-utils';
import { ModelOptionsSurface } from '@activepieces/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { aiProviderApi } from '@/features/platform-admin/api/ai-provider-api';
import { aiProviderQueries } from '@/features/platform-admin/hooks/ai-provider-hooks';

export const aiModelHooks = {
  useListProviders: () => aiProviderQueries.useAiProviderConfigs(),
  useGetModelsForProvider: (
    _provider: AIProviderName | undefined,
    configId?: string,
  ) => aiProviderQueries.useConfigModels(configId),
  useModelOptions: ({
    projectId,
    surface,
    tierId,
    enabled = true,
  }: {
    projectId?: string;
    surface: ModelOptionsSurface;
    tierId?: string;
    enabled?: boolean;
  }) =>
    useQuery({
      enabled,
      queryKey: ['ai-model-options', projectId ?? 'platform', surface, tierId],
      queryFn: () =>
        projectId === undefined
          ? aiProviderApi.listPlatformModelOptions({ surface })
          : aiProviderApi.listModelOptions({ projectId, surface, tierId }),
      placeholderData: keepPreviousData,
    }),
};
