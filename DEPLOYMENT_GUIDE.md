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
- `VITE_API_BASE_URL`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `RESEND_FROM_NAME`
- `RESEND_REPLY_TO` (optionnel)

Points importants:

- `APP_URL` doit correspondre exactement a l'URL publique du frontend, utilisee par le navigateur.
- `BACKEND_URL` doit correspondre a l'URL publique du backend Express, par exemple `https://send.nixyah.com`.
- `VITE_API_BASE_URL` doit pointer vers le backend public et doit generalement avoir la meme valeur que `BACKEND_URL`.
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

Le projet depend d'un backend Express et d'une base PostgreSQL. Un deploiement purement statique ou base uniquement sur de fausses Netlify Functions ne correspond plus a l'etat reel de l'application.

### Render

Le depot inclut maintenant un fichier `render.yaml` pour eviter une mauvaise detection des commandes par Render.

Parametres attendus pour le service Web:

- Build Command: `npm ci --include=dev && npm run build`
- Start Command: `NODE_ENV=production npm start`
- Health Check Path: `/api/products`
- Runtime: `Node 20`

Pourquoi cette config:

- le build depend de `tsx`, `vite` et `esbuild`, qui sont en `devDependencies`
- si Render installe uniquement les dependances de production pendant le build, `npm run build` echoue
- le start force `NODE_ENV=production` pour servir `dist/public` et ne pas tenter de lancer Vite cote serveur

Avant de mettre en ligne:

1. configurer toutes les variables d'environnement cote hebergeur
2. renseigner l'URL publique finale du frontend dans `APP_URL`
3. renseigner l'URL publique du backend dans `BACKEND_URL` et `VITE_API_BASE_URL`
4. configurer Google OAuth avec le callback backend `${BACKEND_URL}/api/auth/google/callback`
5. declarer le webhook Stripe public sur `${BACKEND_URL}/api/stripe/webhook`
6. remplacer l'email legal placeholder dans `client/src/lib/legal-profile.ts`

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
