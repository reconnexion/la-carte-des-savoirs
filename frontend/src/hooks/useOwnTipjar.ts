import { useGetIdentity } from '@refinedev/core';
import type { Identity } from '@activitypods/refine-providers';

/** `foaf:tipjar` may come back as a bare node reference, a plain string, or (rarely, e.g. stale
 *  data from before PorteJunes started overwriting rather than accumulating it) an array of
 *  either -- true as long as at least one value is actually present. */
const hasTipjarValue = (value: unknown): boolean => (Array.isArray(value) ? value.length > 0 : Boolean(value));

/** Whether the connected user has a Ğ1 wallet linked to their WebID (`foaf:tipjar`, set by
 *  PorteJunes on wallet creation) -- gates the "Envoyer des Ğ1" handoff button in MemberPanel,
 *  since sending someone there without a wallet of their own would just be a dead end. */
export const useOwnTipjar = () => {
  const { data: identity, isLoading } = useGetIdentity<Identity>();
  const webIdData = identity?.webIdData;
  return {
    hasWallet: hasTipjarValue(webIdData?.['foaf:tipjar'] ?? webIdData?.['http://xmlns.com/foaf/0.1/tipjar']),
    isLoading
  };
};
