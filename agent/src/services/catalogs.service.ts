import { readFileSync } from 'node:fs';
import { Errors, type ServiceSchema } from 'moleculer';

interface CatalogEntry {
  slug: string;
  label: string;
  parent?: string;
  position?: number;
}

const CONTEXT = [
  'https://www.w3.org/ns/activitystreams',
  {
    ldp: 'http://www.w3.org/ns/ldp#',
    pair: 'http://virtual-assembly.org/ontologies/pair#',
    rdfs: 'http://www.w3.org/2000/01/rdf-schema#',
    schema: 'http://schema.org/',
    skos: 'http://www.w3.org/2004/02/skos/core#',
    'skos:broader': { '@type': '@id' }
  }
];

/**
 * Read-only catalogs of the skills and grades, at the URIs of the previous app backend (`<app>/api/<slug>`),
 * which are referenced by the experiences (pair:experienceSkill, pair:experienceGrade).
 */
const CatalogsService: ServiceSchema = {
  name: 'catalogs',
  dependencies: ['api'],
  created() {
    const lang = process.env.VITE_APP_LANG || 'fr';
    const baseUrl = new URL('api/', this.broker.metadata.publicUrl).href;
    const load = (name: string): CatalogEntry[] =>
      JSON.parse(readFileSync(new URL(`../catalogs/${name}-${lang}.json`, import.meta.url), 'utf8'));

    const skills = load('skills').map(({ slug, label, parent }) => ({
      id: new URL(slug, baseUrl).href,
      type: 'pair:Skill',
      'rdfs:label': label,
      'skos:broader': parent ? new URL(parent, baseUrl).href : undefined
    }));
    const grades = load('grades').map(({ slug, label, position }) => ({
      id: new URL(slug, baseUrl).href,
      type: 'pair:Grade',
      'rdfs:label': label,
      'schema:position': position
    }));

    this.containers = {
      skill: { id: new URL('pair/skill', baseUrl).href, items: skills },
      grade: { id: new URL('pair/grade', baseUrl).href, items: grades }
    };
    this.resources = new Map([...skills, ...grades].map(item => [item.id.slice(baseUrl.length), item]));
  },
  async started() {
    await this.broker.call('api.addRoute', {
      route: {
        name: 'catalogs',
        path: '/api',
        mappingPolicy: 'restrict',
        aliases: {
          'GET /pair/:container': 'catalogs.list',
          'GET /:slug': 'catalogs.get'
        },
        onAfterCall(_ctx: any, _route: any, _req: any, res: any, data: any) {
          res.setHeader('Access-Control-Allow-Origin', '*');
          return data;
        }
      }
    });
  },
  actions: {
    list(ctx) {
      const container = this.containers[ctx.params.container];
      if (!container) throw new Errors.MoleculerClientError('Not found', 404, 'NOT_FOUND');
      ctx.meta.$responseType = 'application/ld+json';
      return {
        '@context': CONTEXT,
        id: container.id,
        type: ['ldp:Container', 'ldp:BasicContainer'],
        'ldp:contains': container.items
      };
    },
    get(ctx) {
      const resource = this.resources.get(ctx.params.slug);
      if (!resource) throw new Errors.MoleculerClientError('Not found', 404, 'NOT_FOUND');
      ctx.meta.$responseType = 'application/ld+json';
      return { '@context': CONTEXT, ...resource };
    }
  }
};

export default CatalogsService;
