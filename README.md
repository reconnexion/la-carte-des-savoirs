[![ActivityPods](https://badgen.net/badge/Powered%20by/ActivityPods/28CDFB)](https://activitypods.org)

# La Carte des Savoirs

Partagez vos savoirs avec votre réseau, sur une carte géographique. Chacun déclare
les savoirs qu'il maîtrise (avec son niveau — "Débutant" y compris, c'est important !) et
apparaît sur la carte pour ses contacts.

Réécriture complète de l'application originale (react-admin / ActivityPods 1.x, conservée sur la
branche [`0.1.x`](../../tree/0.1.x)) pour ActivityPods 2.x, avec :

- [Refine](https://refine.dev/) + [Ant Design](https://ant.design/) côté frontend, via les paquets
  `@activitypods/refine-*` d'[ActivityPods](https://github.com/activitypods/activitypods)
- [Mapbox GL](https://docs.mapbox.com/mapbox-gl-js/) pour la carte
- [PAIR](https://virtual-assembly.org/ontologies/pair-2021-summer/index-en.html) comme ontologie
  pour les savoirs (`pair:ExperienceAssociation`, `pair:Skill`, `pair:Grade`)
- un agent ([`@activitypods/agent`](https://github.com/activitypods/activitypods)) qui sert le
  frontend, le client ID et les catalogues de savoirs/niveaux, et qui réagit aux savoirs créés et
  aux recommandations reçues. Il ne stocke aucune donnée, seulement sa clé et les utilisateurs
  qui ont installé l'app (dans `data/`)

L'application dépend de fonctionnalités disponibles uniquement sur la branche `next`
d'ActivityPods (versions `2.4.0-next.*`).

## Architecture

```
agent/      @activitypods/agent
frontend/   Vite + React + TypeScript + Refine + Antd + @activitypods/refine-*
```

Deux choix d'architecture notables, détaillés dans les commentaires du code (voir notamment
`agent/src/services/experience.service.ts` et `frontend/src/hooks/useNetworkSkills.ts`) :

- Les savoirs (et l'adresse, une fois consentie) sont **publics en lecture** plutôt que
  partagés individuellement par contact via le mécanisme SAI habituel — ça évite d'avoir à
  ré-partager automatiquement à chaque nouveau contact. La confidentialité pratique vient du fait
  que l'application ne présente jamais que les contacts de l'utilisateur connecté.
- Les savoirs d'un contact sont retrouvés via `getList('profile')` (qui reflète nativement
  les profils visibles par l'utilisateur connecté) puis le prédicat `pair:hasExperience` posé sur
  chaque profil — sans service d'agrégation/miroir dédié côté backend.

## Prérequis

- Un token d'accès Mapbox : <https://docs.mapbox.com/help/getting-started/access-tokens/>

Le shape tree `pair:ExperienceAssociation` est déployé sur
<https://shapes.activitypods.org/shapetrees/pair/ExperienceAssociation> (voir la PR mergée dans
[`activitypods/shapes`](https://github.com/activitypods/shapes)) — rien à lancer localement pour
ça.

## Développement

```bash
cp .env.example .env
docker compose up -d   # Pod provider ActivityPods next sur http://localhost:3000 (frontend sur :5000)
yarn install
yarn dev
```

L'application est disponible sur <http://localhost:4007>. Toujours utiliser cette URL, pas le port
de Vite : l'agent sert le client ID (`/app.json`) et le frontend.

Pour tester le réseau (savoirs visibles entre contacts), créez un deuxième compte sur le pod
provider local, mettez les deux comptes en contact via son interface ("Mon réseau"), puis
connectez-vous avec chacun dans deux navigateurs (ou fenêtres de navigation privée) différents.

## Déploiement

`Dockerfile` construit une image unique (frontend + agent, port 4000). Les variables `VITE_*` et
`PUBLIC_URL` sont lues au build ; `BANNER_MESSAGE` au démarrage. Le dossier `/data` doit être
conservé dans un volume : la clé de l'agent et les inscriptions y sont stockées.

## Modèle de données

- `pair:Skill` : catalogue de savoirs (catégories + savoirs précis, hiérarchie à 2
  niveaux via `skos:broader`), servi publiquement par l'agent depuis
  `agent/src/catalogs/skills-fr.json`, aux mêmes URI que l'ancien backend (`/api/<slug>`).
- `pair:Grade` : les 4 niveaux (Débutant, Intermédiaire, Confirmé, Expert), même mécanisme.
- `pair:ExperienceAssociation` : un savoir déclaré par un utilisateur dans son propre Pod
  (`pair:experienceSkill` + `pair:experienceGrade`, tous deux des références vers les catalogues
  ci-dessus, + `as:summary` optionnel). Rendue publique en lecture à la création, et référencée
  depuis le profil de l'utilisateur (`pair:hasExperience`) pour que ses contacts puissent la
  retrouver — voir `agent/src/services/experience.service.ts`.
- `vcard:Location` : l'adresse du domicile, ajoutée/modifiée directement dans l'app (voir
  `frontend/src/components/AddressEditor.tsx`) — visible aussi depuis le gestionnaire de
  porte-données. Contrairement aux savoirs, cette ressource reste **privée** (ses détails —
  rue, code postal... — ne sont jamais exposés par l'application) : seule sa position géographique
  (`vcard:hasGeo`) est recopiée sur le profil de l'utilisateur, déjà visible nativement par ses
  contacts, sans action de partage supplémentaire. Cette recopie est gérée nativement par le pod
  provider lui-même (hook `before.put` sur le profil, voir `pod-provider/backend/services/profiles/
  profile.ts` dans le dépôt ActivityPods) dès que le profil est mis à jour (PUT) avec
  `vcard:hasAddress` renseigné — l'app n'a donc aucun code spécifique à écrire pour ça. Le
  consentement est demandé une seule fois, avant la première saisie.

## Licence

Apache-2.0
