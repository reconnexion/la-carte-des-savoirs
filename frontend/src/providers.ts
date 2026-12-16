import { authProvider as apAuthProvider, dataProvider as apDataProvider } from '@activitypods/refine-providers';
import { clientId } from 'virtual:app-manifest';
import { JSON_CONTEXT } from './config/jsonld';

/** Served by the agent (see app-manifest.json) */
export const CLIENT_ID = clientId;

/** When set, the login page offers this single Pod provider instead of the public list. */
export const DEFAULT_POD_PROVIDER = import.meta.env.VITE_POD_PROVIDER_URL as string | undefined;

const SHAPE_REPOSITORY_URL = 'https://shapes.activitypods.org/';

export const authProvider = apAuthProvider({
  clientId: CLIENT_ID,
  // `BackgroundChecks` (see `components/AppGuard.tsx`) already polls the app status and
  // covers the re-consent case, no need for the auth provider's own poll on top of it.
  appStatusCheckInterval: false
});

export const dataProvider = apDataProvider({
  authProvider,
  jsonContext: JSON_CONTEXT,
  resources: {
    // A declared skill: pair:ExperienceAssociation.
    experiences: {
      shapeTreeUri: `${SHAPE_REPOSITORY_URL}shapetrees/pair/ExperienceAssociation`
    },
    // The connected user's own profile, and (via getList) every profile they can currently read
    // (themselves + their contacts, natively enforced by the Pod provider).
    profile: {
      shapeTreeUri: `${SHAPE_REPOSITORY_URL}shapetrees/as/Profile`
    },
    location: {
      shapeTreeUri: `${SHAPE_REPOSITORY_URL}shapetrees/vcard/Location`
    }
  }
});
