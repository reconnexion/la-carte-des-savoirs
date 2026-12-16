import rdf from '@rdfjs/data-model';
import type { Context, ServiceSchema } from 'moleculer';
import { PodResourcesHandlerMixin } from '@activitypods/agent';
import { EXPERIENCE_SHAPE_TREE, JSON_CONTEXT, getId } from '../config.ts';

const HAS_EXPERIENCE = rdf.namedNode('http://virtual-assembly.org/ontologies/pair#hasExperience');

const ExperienceService: ServiceSchema = {
  name: 'experience',
  mixins: [PodResourcesHandlerMixin],
  settings: {
    shapeTreeUri: EXPERIENCE_SHAPE_TREE,
    jsonContext: JSON_CONTEXT
  },
  methods: {
    // Skills are public, so that they don't need to be shared again each time the contacts change.
    // Contacts find them through the profile, which is only readable by them.
    async onCreate(ctx: Context, resource: any, webId: string) {
      const resourceUri = getId(resource)!;

      await ctx.call('pod-permissions.add', {
        uri: resourceUri,
        agentPredicate: 'acl:agentClass',
        agentUri: 'http://xmlns.com/foaf/0.1/Agent',
        mode: 'acl:Read',
        webId
      });

      const profileUri = await this.getProfileUri(ctx, webId);
      if (!profileUri) {
        this.logger.warn(`Could not find the profile of ${webId}`);
        return;
      }
      await ctx.call('pod-resources.patch', {
        resourceUri: profileUri,
        triplesToAdd: [rdf.quad(rdf.namedNode(profileUri), HAS_EXPERIENCE, rdf.namedNode(resourceUri))],
        webId
      });
    },
    async onDelete(ctx: Context, resourceUri: string, webId: string) {
      const profileUri = await this.getProfileUri(ctx, webId);
      if (!profileUri) return;
      await ctx.call('pod-resources.patch', {
        resourceUri: profileUri,
        triplesToRemove: [rdf.quad(rdf.namedNode(profileUri), HAS_EXPERIENCE, rdf.namedNode(resourceUri))],
        webId
      });
    },
    async getProfileUri(ctx: Context, webId: string): Promise<string | undefined> {
      const actor: any = await ctx.call('pod-resources.get', { resourceUri: webId, jsonContext: JSON_CONTEXT, webId });
      return getId(actor?.url);
    }
  }
};

export default ExperienceService;
