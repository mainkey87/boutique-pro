# Deployment Readiness

## Etat reel du projet

Le projet n'est plus une simple vitrine statique. Il depend maintenant d'un backend, d'une base de donnees, d'une authentification et de Stripe.

Deja en place:

- authentification locale et Google
- profil client et adresse de livraison obligatoire avant paiement
- checkout Stripe
- webhook Stripe cote serveur
- pages legales et consentement cookies
- avis clients reserves aux commandes payees

---

## Ce qu'il reste avant mise en ligne

Blocants actuels:

- remplacer l'email placeholder dans `client/src/lib/legal-profile.ts`
- definir `STRIPE_WEBHOOK_SECRET` chez l'hebergeur avec la valeur `whsec_...` fournie par Stripe
- definir `RESEND_API_KEY` et `RESEND_FROM_EMAIL` chez l'hebergeur
- configurer le webhook Stripe public vers `/api/stripe/webhook`
- verifier que `APP_URL` pointe vers le vrai domaine public
- renseigner `CORS_ALLOWED_ORIGINS` si le frontend public n'appelle pas l'API sur exactement la meme origine
- aligner Google OAuth avec le domaine final
- deployer Render avec `render.yaml` ou reprendre exactement ces commandes:
	- build: `npm ci --include=dev && npm run build`
	- start: `NODE_ENV=production npm start`
	- health check: `/api/health`

Un fichier `.env.example` est maintenant attendu comme modele de configuration locale et de deploiement.

## Verification minimale

```bash
npm run check
```

Puis tester ce parcours complet:

- inscription
- connexion
- saisie adresse + telephone
- paiement Stripe test
- webhook recu
- commande marquee `paid`
- depot d'un avis client

---

## Note importante

Le deploiement cible du projet est desormais:

- frontend via Cloudflare Worker
- backend Express via Render

Le worker Cloudflare doit recevoir `BACKEND_ORIGIN`, tandis que le backend Render doit recevoir les variables serveur classiques (`DATABASE_URL`, `SESSION_SECRET`, `APP_URL`, `BACKEND_URL`, `CORS_ALLOWED_ORIGINS`, `STRIPE_*`, `RESEND_*`, `GOOGLE_*`).
