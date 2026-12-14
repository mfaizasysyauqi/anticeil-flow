import { authenticationSession } from '@/lib/authentication-session';
import { AIProviderName, isNil } from '@activepieces/core-utils';
import { ModelOptionsSurface } from '@activepieces/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { aiProviderApi } from '@/features/platform-admin/api/ai-provider-api';

export const aiModelHooks = {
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
  useListProviders: () =>
    useQuery({
      queryKey: ['ai-provider-list'],
      queryFn: () => aiProviderApi.listConfigs(),
    }),

  useGetModelsForProvider: (provider?: AIProviderName, configId?: string) => {
    const projectId = authenticationSession.getProjectId();
    return useQuery({
      queryKey: ['ai-provider-models', provider, projectId, configId],
      queryFn: () =>
        aiProviderApi.listModelsForProvider(provider ?? '', projectId ?? '', configId),
      enabled: !isNil(provider) && !isNil(projectId),
    });
  },

};
