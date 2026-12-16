import rdf from '@rdfjs/data-model';
import type { Context, ServiceSchema } from 'moleculer';
import { arrayOf, matchActivity, PodActivitiesHandlerMixin, type Fetcher } from '@activitypods/agent';
import { JSON_CONTEXT, getId, getLiteral, withContext } from '../config.ts';

const RECOMMENDED_BY = rdf.namedNode('http://activitypods.org/ns/core#recommendedBy');

// Same handle as the /network/:webfingerId route of the Pod provider, read by the /user/:handle route
const webIdToHandle = (webId: string) => {
  const url = new URL(webId);
  return `@${url.pathname.split('/')[1]}@${url.host}`;
};

// The type is compared with the context of the app, the Pod provider may not know the apods prefix
const isEndorse = async (object: any, fetcher: Fetcher) => {
  if (typeof object === 'string') object = await fetcher(object);
  if (!object) return undefined;
  object = await withContext(object);
  return arrayOf(object.type).includes('apods:Endorse') ? object : undefined;
};

const EndorsementService: ServiceSchema = {
  name: 'endorsement',
  mixins: [PodActivitiesHandlerMixin],
  activities: {
    endorse: {
      async match(activity: any, fetcher: Fetcher) {
        const endorse = await isEndorse(activity, fetcher);
        return { match: !!endorse, dereferencedActivity: endorse ?? activity };
      },
      // The recipient may only be cc'd: the experience is then not in their Pod, and the patch fails
      async onReceive(this: any, ctx: Context, activity: any, webId: string) {
        const experienceUri = getId(activity.object);
        if (!experienceUri) return;

        try {
          await ctx.call('pod-resources.patch', {
            resourceUri: experienceUri,
            triplesToAdd: [rdf.quad(rdf.namedNode(experienceUri), RECOMMENDED_BY, rdf.namedNode(activity.id))],
            webId
          });
        } catch (e) {
          this.logger.info(`${webId} doesn't own ${experienceUri}, the recommendation is not linked`);
        }

        await ctx.call('pod-notifications.send', {
          template: {
            title: {
              fr: '{{#if skillLabel}}{{{emitterProfile.vcard:given-name}}} a recommandé votre savoir « {{{skillLabel}}} »{{else}}{{{emitterProfile.vcard:given-name}}} a recommandé un de vos savoirs{{/if}}',
              en: '{{#if skillLabel}}{{{emitterProfile.vcard:given-name}}} recommended your skill "{{{skillLabel}}}"{{else}}{{{emitterProfile.vcard:given-name}}} recommended one of your skills{{/if}}'
            },
            content: '{{activity.content}}',
            actions: [{ caption: { fr: 'Voir', en: 'View' }, link: `/user/${webIdToHandle(webId)}` }]
          },
          activity,
          skillLabel: await this.getSkillLabel(ctx, experienceUri, webId),
          recipientUri: webId,
          context: activity.id
        });
      }
    },
    undoEndorse: {
      async match(activity: any, fetcher: Fetcher) {
        const result = await matchActivity({ type: 'Undo' }, activity, fetcher);
        if (!result.match) return result;
        const endorse = await isEndorse(result.dereferencedActivity.object, fetcher);
        return {
          match: !!endorse,
          dereferencedActivity: { ...result.dereferencedActivity, object: endorse }
        };
      },
      async onReceive(this: any, ctx: Context, activity: any, webId: string) {
        const experienceUri = getId(activity.object?.object);
        const endorseUri = getId(activity.object);
        if (!experienceUri || !endorseUri) return;
        try {
          await ctx.call('pod-resources.patch', {
            resourceUri: experienceUri,
            triplesToRemove: [rdf.quad(rdf.namedNode(experienceUri), RECOMMENDED_BY, rdf.namedNode(endorseUri))],
            webId
          });
        } catch (e) {
          this.logger.info(`${webId} doesn't own ${experienceUri}, no recommendation to unlink`);
        }
      }
    }
  },
  methods: {
    // Only for the title of the notification. The skills are public, but they may be on another server.
    async getSkillLabel(ctx: Context, experienceUri: string, webId: string) {
      try {
        const experience: any = await ctx.call('pod-resources.get', {
          resourceUri: experienceUri,
          jsonContext: JSON_CONTEXT,
          webId
        });
        const skillUri = getId(arrayOf(experience['pair:experienceSkill'])[0]);
        if (!skillUri) return undefined;
        const res = await fetch(skillUri, { headers: { Accept: 'application/ld+json' } });
        if (!res.ok) return undefined;
        const skill = await withContext(await res.json());
        return getLiteral(skill['rdfs:label']);
      } catch (e) {
        this.logger.info(`Could not get the skill label of ${experienceUri}: ${(e as Error).message}`);
        return undefined;
      }
    }
  }
};

export default EndorsementService;
