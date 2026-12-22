import { useList, useGetIdentity } from '@refinedev/core';
import type { Identity } from '@activitypods/refine-providers';

const asId = (value: unknown): string | undefined => {
  if (!value) return undefined;
  if (typeof value === 'string') return value;
  if (typeof value === 'object') return (value as any).id || (value as any)['@id'];
  return undefined;
};

/** The profile linked from the WebID, which is shared with the contacts. A user may have other
 * profiles (e.g. for a group), but the app (and its agent) only use this one. */
export const getMainProfileUri = (identity?: Identity | null): string | undefined => asId(identity?.webIdData?.url);

/** The connected user's own profile, found among every profile they can currently read (their
 * own + their contacts' — see useNetworkSkills for why getList('profile') already covers this). */
export const useOwnProfile = () => {
  const { data: identity, isLoading: identityLoading } = useGetIdentity<Identity>();
  const { result, query } = useList({ resource: 'profile', pagination: { pageSize: 200 } });
  const mainProfileUri = getMainProfileUri(identity);
  const profile = mainProfileUri ? result.data.find((record: any) => record.id === mainProfileUri) : undefined;

  return { profile, isLoading: identityLoading || query.isLoading, refetch: query.refetch };
};
