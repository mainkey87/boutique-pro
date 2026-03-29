# LUXE - Deployment Guide

Guide de deploiement pour la boutique LUXE avec frontend React, backend Express, authentification, base PostgreSQL et paiement Stripe.

## Fonctions principales

- Catalogue produits et collections
- Compte client avec authentification locale et Google
- Panier et tunnel de commande
- Profil de livraison obligatoire avant paiement
- Paiement Stripe Checkout
- Avis clients reserves aux commandes payees
- Pages legales et gestion du consentement cookies

## Stack technique

- Frontend: React 18 + TypeScript + Vite
- Backend: Express + TypeScript
- Base de donnees: PostgreSQL via Neon + Drizzle ORM
- Paiement: Stripe Checkout + webhook Stripe
- Sessions et auth: express-session, passport, Google OAuth
- UI: Tailwind CSS + Radix UI + Framer Motion

## Variables d'environnement requises

Copier `.env.example` vers `.env` puis renseigner les vraies valeurs.

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `DATABASE_URL`
- `SESSION_SECRET`
- `APP_URL`
- `BACKEND_URL`
- `CORS_ALLOWED_ORIGINS` (recommande si frontend et backend ont des origines publiques differentes)
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `RESEND_FROM_NAME`
- `RESEND_REPLY_TO` (optionnel)

Points importants:

- `APP_URL` doit correspondre exactement a l'URL publique du frontend, utilisee par le navigateur.
- `BACKEND_URL` doit correspondre a l'URL publique du backend Express, par exemple `https://send.nixyah.com`.
- `CORS_ALLOWED_ORIGINS` doit lister les origines frontend autorisees, separees par des virgules, par exemple `https://nixyah.com,https://www.nixyah.com`.
- `VITE_API_BASE_URL` est optionnelle. Pour une publication via Cloudflare Worker, laisse-la vide afin que le frontend utilise `/api/*` sur son propre domaine public.
- `STRIPE_WEBHOOK_SECRET` est obligatoire si tu veux que les commandes passent de `pending_payment` a `paid` automatiquement.
- `STRIPE_WEBHOOK_SECRET` doit contenir la cle Stripe `whsec_...`, jamais l'URL du webhook.
- `RESEND_API_KEY` et `RESEND_FROM_EMAIL` sont necessaires pour envoyer les emails de reinitialisation de mot de passe.
- L'email legal public dans `client/src/lib/legal-profile.ts` doit etre remplace avant mise en ligne.

## Demarrage local

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5000`

3. **Type-check**:
   ```bash
   npm run check
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## Stripe webhook

Le backend expose l'endpoint suivant:

```bash
POST /api/stripe/webhook
```

Evenement attendu actuellement:

- `checkout.session.completed`

Effet:

- la commande correspondante passe en statut `paid`
- les avis clients reserves aux commandes payees deviennent disponibles

Exemple de forwarding local avec Stripe CLI:

```bash
stripe listen --forward-to http://localhost:5000/api/stripe/webhook
```

Recuperer ensuite le `whsec_...` fourni par Stripe CLI et le placer dans `STRIPE_WEBHOOK_SECRET`.

## Structure du projet

```
├── client/                 # React frontend
│   └── src/
│       ├── components/    # React components
│       ├── pages/         # Page components
│       ├── hooks/         # Custom React hooks
│       ├── lib/           # Utilities and config
│       └── i18n.ts        # i18next configuration
├── server/                # Express backend (optional)
├── shared/                # Shared types and routes
├── server/               # Backend Express
├── shared/               # Schemas et contrats partages
└── script/               # Build scripts
```

## Deploiement

Le projet repose sur deux briques distinctes:

- un frontend statique construit par Vite et servi via Cloudflare Worker
- un backend Express deploye separement sur Render avec acces PostgreSQL, Stripe et Resend

### Render

Le depot inclut maintenant un fichier `render.yaml` pour eviter une mauvaise detection des commandes par Render.

Parametres attendus pour le service Web:

- Build Command: `npm ci --include=dev && npm run build:server`
- Start Command: `NODE_ENV=production npm start`
- Health Check Path: `/api/health`
- Runtime: `Node 20`

Pourquoi cette config:

- le build depend de `tsx` et `esbuild`, qui sont en `devDependencies`
- si Render installe uniquement les dependances de production pendant le build, `npm run build:server` echoue
- le backend Render ne sert plus le frontend compile et ne depend plus de `dist/public`
- le backend Render ne doit servir aucun fichier statique, y compris le favicon; toute requete non API doit rester hors du service Express

Avant de mettre en ligne:

1. configurer toutes les variables d'environnement cote hebergeur
2. renseigner l'URL publique finale du frontend dans `APP_URL`
3. renseigner l'URL publique du backend dans `BACKEND_URL` et `VITE_API_BASE_URL`
3. renseigner l'URL publique du backend dans `BACKEND_URL`
4. renseigner `CORS_ALLOWED_ORIGINS` avec le ou les domaines frontend publics si l'API tourne sur un domaine distinct
5. configurer Google OAuth avec le callback frontend `${APP_URL}/api/auth/google/callback`
6. declarer le webhook Stripe public sur `${BACKEND_URL}/api/stripe/webhook`
7. remplacer l'email legal placeholder dans `client/src/lib/legal-profile.ts`

### Cloudflare Worker

Le fichier `wrangler.toml` sert le frontend compile depuis `dist/public` et proxyfie les appels `/api/*` vers le backend Render defini par `BACKEND_ORIGIN`.

Variables et parametres utiles cote Cloudflare:

- `BACKEND_ORIGIN`: origine publique du backend Render, par exemple `https://ma-boutique.onrender.com`
- routes Cloudflare configurees dans `wrangler.toml`
- assets statiques servis depuis `./dist/public`

Commandes utiles:

```bash
npm run build:frontend
wrangler secret put BACKEND_ORIGIN
wrangler deploy
```

Points d'attention:

- `BACKEND_ORIGIN` est utilise uniquement par le worker Cloudflare pour relayer `/api/*`
- `BACKEND_URL` doit rester l'URL publique de l'API utilisee par le serveur
- `VITE_API_BASE_URL` doit rester vide ou non definie pour laisser le frontend passer par le proxy `/api`
- si le worker sert `https://nixyah.com`, alors `APP_URL` doit valoir `https://nixyah.com`
- le backend doit autoriser l'origine frontend via `CORS_ALLOWED_ORIGINS`
- si une requete arrive sur Render hors `/api/*`, le backend doit repondre en 404 et ne jamais tenter de servir le storefront

## API principales

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/products`
- `GET /api/collections`
- `POST /api/checkout/session`
- `POST /api/stripe/webhook`
- `GET /api/testimonials`
- `POST /api/testimonials`

## Environnement cible

- Node.js 20+
- npm 10+
- PostgreSQL accessible depuis le serveur

## Verification avant lancement

- `npm run check`
- creation de compte locale
- connexion Google
- saisie de l'adresse de livraison
- paiement Stripe test
- reception de l'evenement webhook
- passage d'une commande en `paid`
- publication d'un avis client lie a une commande payee

## Navigateurs

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Support

Mettre a jour les pages legales avec les coordonnees publiques definitives avant ouverture commerciale.
