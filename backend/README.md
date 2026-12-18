# Moveo — API REST

API Node.js 20 + Express + **MongoDB** (Mongoose) — backend du MVP Moveo Group.

## Prérequis

- Node.js ≥ 20
- MongoDB ≥ 6 local **ou** une URI MongoDB Atlas (gratuit)

## Démarrage local

```bash
# 1. Variables d'environnement
cp .env.example .env
# remplir MONGODB_URI, JWT_*_SECRET, SENDGRID_API_KEY…

# 2. Dépendances
npm install

# 3. Lancer en dev (connexion MongoDB automatique au démarrage)
npm run dev
# → http://localhost:4000
```

Healthcheck : `GET /health`

> Pas de migration manuelle — Mongoose crée automatiquement les collections
> et indexes au premier démarrage.

## Endpoints — préfixe `/api/v1`

| Méthode | Route                       | Auth | Description                              |
| ------- | --------------------------- | :--: | ---------------------------------------- |
| POST    | `/auth/register`            |  —   | Inscription → tokens                     |
| POST    | `/auth/login`               |  —   | Connexion → tokens                       |
| POST    | `/auth/refresh`             |  —   | Renouvelle l'access token                |
| POST    | `/bookings/estimate`        | oui  | Estimation tarifaire (4 véhicules)       |
| POST    | `/bookings`                 |  ✓   | Crée une réservation + email             |
| GET     | `/bookings`                 |  ✓   | Historique du client connecté            |
| PATCH   | `/bookings/:id/cancel`      |  ✓   | Annule une réservation                   |
| GET     | `/users/me`                 |  ✓   | Profil du client connecté                |
| PATCH   | `/users/me`                 |  ✓   | Modifie `firstName` / `phone`            |

## Sécurité

- Mots de passe : `bcryptjs` (10 rounds)
- JWT : access 15 min · refresh 7 jours
- Headers HTTP durcis via `helmet`
- Schémas d'entrée validés par `zod` sur chaque route

## Déploiement

Compatible Railway.app / Render.com / Fly.io + **MongoDB Atlas** (gratuit 512 Mo).  
Définir `MONGODB_URI` (URI Atlas) + secrets JWT en variables d'environnement.

## Réservations et devis

Déployer ensemble le client et l’API. L’estimation exige une session. Seuls les véhicules compatibles sont proposés, avec un maximum de 7 voyageurs. L’application utilise l’heure du téléphone et les courriels affichent l’heure de Bruxelles.

- Configurer `GOOGLE_ROUTES_API_KEY` côté serveur pour Google Routes API, avec facturation, restriction à Routes et quotas. Les adresses de trajet sont envoyées à Google. Valider les tarifs de `src/utils/pricing.ts` avec Moveo avant activation.
- Sans distance exploitable ou pour une mise à disposition, le prix vaut `null` et le dossier reste en attente. L’équipe doit traiter le devis manuellement. Aucun espace administrateur ne modifie son statut dans cette version.
- Le serveur recalcule le prix à la création. Une différence avec `expectedPrice` produit une réponse 409. Revenir au choix du véhicule pour actualiser.
- Définir `SENDGRID_API_KEY` et un expéditeur vérifié dans `EMAIL_FROM`. Configurer `BOOKINGS_EMAIL` avec la boîte interne chargée des réservations, devis et annulations. Vérifier la réception des deux côtés avant ouverture. Les envois sont asynchrones sans relance automatique.
- En production, utiliser deux secrets JWT distincts et aléatoires de 32 caractères ou plus, et une API HTTPS.

## Tests

Depuis backend, lancer `npm test` avec MongoDB local sur le port 27017. Le test crée et supprime sa propre base temporaire, simule Routes et désactive la livraison SMTP réelle.
