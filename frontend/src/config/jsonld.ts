/** Context of what is posted to the Pods and of what is read from them */
export const JSON_CONTEXT = [
  'https://www.w3.org/ns/activitystreams',
  {
    apods: 'http://activitypods.org/ns/core#',
    dc: 'http://purl.org/dc/terms/',
    foaf: 'http://xmlns.com/foaf/0.1/',
    pair: 'http://virtual-assembly.org/ontologies/pair#',
    vcard: 'http://www.w3.org/2006/vcard/ns#',
    xsd: 'http://www.w3.org/2001/XMLSchema#',
    'apods:recommendedBy': { '@type': '@id' },
    'pair:hasExperience': { '@type': '@id' },
    'pair:experienceSkill': { '@type': '@id' },
    'pair:experienceGrade': { '@type': '@id' },
    'dc:created': { '@type': 'xsd:dateTime' },
    'vcard:hasAddress': { '@type': '@id' },
    'vcard:photo': { '@type': '@id' }
  }
];

export const AS_PUBLIC = 'https://www.w3.org/ns/activitystreams#Public';
