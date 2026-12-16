import type { ReactNode } from 'react';
import { useGetIdentity } from '@refinedev/core';
import { BackgroundChecks } from '@activitypods/refine-antd';
import type { Identity } from '@activitypods/refine-providers';

/** Wraps every authenticated route in `BackgroundChecks`, which refuses to render the app while the
 *  agent is offline, sends the user back through the consent screen when the app's access needs
 *  changed, and checks the agent is listening to the user's inbox (recommendations, see
 *  `endorsement.service.ts`) and outbox (new skills, see `experience.service.ts`). */
const AppGuard = ({ children }: { children: ReactNode }) => {
  const { data: identity } = useGetIdentity<Identity>();

  // Empty until the identity is loaded; the checks re-run once it is.
  const listeningTo = [identity?.webIdData?.inbox, identity?.webIdData?.outbox].filter((uri): uri is string => !!uri);

  return <BackgroundChecks listeningTo={listeningTo}>{children}</BackgroundChecks>;
};

export default AppGuard;
