import { arrayOf, compactJson } from '@activitypods/agent';

export const SHAPE_REPOSITORY_URL = 'https://shapes.activitypods.org/';

export const EXPERIENCE_SHAPE_TREE = new URL('shapetrees/pair/ExperienceAssociation', SHAPE_REPOSITORY_URL).href;

// Takes precedence over the context of the Pod provider, which may not know these prefixes
export const JSON_CONTEXT = [
  'https://www.w3.org/ns/activitystreams',
  {
    apods: 'http://activitypods.org/ns/core#',
    pair: 'http://virtual-assembly.org/ontologies/pair#',
    rdfs: 'http://www.w3.org/2000/01/rdf-schema#',
    'apods:recommendedBy': { '@type': '@id' },
    'pair:experienceSkill': { '@type': '@id' },
    'pair:hasExperience': { '@type': '@id' }
  }
];

export const getId = (value: any): string | undefined =>
  typeof value === 'string' ? value : (value?.id ?? value?.['@id']);

export const withContext = (resource: any) => compactJson(resource, JSON_CONTEXT);

export const getLiteral = (value: any): string | undefined => {
  const first = arrayOf(value)[0];
  return typeof first === 'object' ? first?.['@value'] : first;
};
