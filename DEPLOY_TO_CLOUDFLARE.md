# Cloudflare Frontend Deployment

## Architecture cible

Le projet se deploie en deux parties:

- frontend React/Vite servi par Cloudflare Worker
- backend Express deploye sur Render

Le worker Cloudflare sert les assets statiques et relaie tous les appels `/api/*` vers le backend public configure.
Le backend Render ne sert plus aucun asset frontend en production.

## Prerequis

- compte Cloudflare connecte a `wrangler`
- backend Render deja deploye ou au moins URL backend connue
- build frontend qui passe localement avec `npm run build`

## Variables Cloudflare

Le worker attend la variable suivante:

- `BACKEND_ORIGIN`: URL d'origine du backend Render, par exemple `https://ma-boutique.onrender.com`

Important:

- ne pas definir `VITE_API_BASE_URL` vers Render pour le frontend Cloudflare
- laisser le frontend appeler `/api/*` sur son domaine public afin que le worker proxyfie les requetes
- configurer Google OAuth avec le callback frontend `${APP_URL}/api/auth/google/callback`

Configuration de la variable:

```bash
wrangler secret put BACKEND_ORIGIN
```

## Deploiement

1. construire le projet:

```bash
npm run build:frontend
```

2. verifier que `wrangler.toml` pointe bien vers les bons domaines Cloudflare et `./dist/public`

3. publier le worker:

```bash
wrangler deploy
```

## Verification

- le site principal charge bien les assets statiques
- un appel `GET /api/products` depuis le domaine Cloudflare atteint bien le backend Render
- l'authentification et le checkout utilisent bien l'API backend publique

## Rappels importants

- `BACKEND_ORIGIN` sert au worker Cloudflare uniquement
- `APP_URL` doit etre le domaine public du frontend Cloudflare
- `BACKEND_URL` doit etre le domaine public du backend Express
- `VITE_API_BASE_URL` doit rester vide ou non defini pour utiliser le proxy `/api` via Cloudflare
- `CORS_ALLOWED_ORIGINS` doit inclure le domaine frontend Cloudflare si l'API est sur un autre domaine