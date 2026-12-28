# Pulse Event Group

Site événementiel sous Next.js 16 (App Router), React 19 et TypeScript strict. Utiliser Node.js 22 ou 24 et npm.

## Démarrage

Installer les dépendances avec `npm ci`. Si le fichier `.env` est absent, copier `.env.example` dans `.env`. Pour tester sans envoyer de courriels, définir `MAIL_DRY_RUN=1`.

```bash
npm run dev
```

Ouvrir http://localhost:3000. Le site et l’API de devis utilisent le même serveur.

## Architecture

- `src/app/` contient les routes, les métadonnées, la mise en page commune et les styles globaux. Les pages légales sont générées à la compilation. L’accueil et les réalisations lisent les contenus publiés à chaque requête.
- `src/features/` regroupe les composants par fonctionnalité (accueil, devis, mentions légales et réalisations).
- `src/components/` contient les composants partagés. Les points d’entrée interactifs utilisent la directive `'use client'`.
- `src/server/` gère la validation et les courriels de la route `POST /api/devis`.
- `content/` fournit les données de démonstration de la galerie et de la FAQ en l’absence de configuration MySQL. Les coordonnées et les études de cas figurent dans `src/data.ts`. Les choix et les longueurs maximales du formulaire sont dans `src/features/devis/options.ts`. Les textes légaux figurent dans `src/legal.ts`.

## Gestion du contenu du site

La migration `002_site_content.sql` importe la galerie, le diaporama et la FAQ d’origine. Une fois MySQL configuré, les changements se font avec un compte administrateur.

- `/admin/photos` permet d’ajouter ou de remplacer les clichés de la galerie et de modifier leur catégorie et leur texte alternatif. Les huit premières photos publiées forment la mosaïque. Les clichés au-delà de la spirale apparaissent dans la grille. Les adresses des réalisations restent stables lors du classement ou du changement de catégorie.
- `/admin/photos?zone=hero` gère le diaporama d’accueil indépendamment de la galerie. Conserver au moins une photo publiée dans chaque section photo.
- `/admin/faq` gère les questions et les réponses en texte simple. La section publique disparaît si aucune question n’est publiée.

Un ajout reste en brouillon sauf si « Publier immédiatement » est coché. Modifier une fiche publiée met le site à jour dès l’enregistrement. Pour préparer une modification en privé, masquer la fiche avant de la modifier. Les flèches changent l’ordre. La suppression est définitive et nécessite une confirmation.

Les fichiers JPEG, PNG et WebP fixes sont limités à 4 Mo et 40 mégapixels. Le serveur redimensionne chaque photo à 2 000 pixels maximum sur le grand côté et conserve la version WebP dans MySQL. Inclure les données binaires dans les sauvegardes. Conserver séparément les originaux haute définition. Le retrait d’une publication ne supprime pas les copies déjà téléchargées ou conservées en cache.

## Images statiques

Les images initiales restent dans `public/` pour préserver les liens existants. `next/image` produit les tailles adaptées à la demande.

Les icônes restent dans `public/`. Next.js génère l’aperçu de partage de 1200 × 630 pixels avec `src/app/opengraph-image.tsx` et les photos de `public/hero/`. L’ancien aperçu reste accessible à `/og-image.jpg`.

## Vérifications et protection des devis

- `npm run typecheck` génère les types des routes et vérifie le projet avec TypeScript strict.
- `npm test` teste le traitement des devis avec les envois désactivés.
- `POST /api/devis` accepte les formulaires multipart et URL-encodés jusqu’à 32 Kio. Le serveur vérifie les champs et refuse les fichiers, les champs en double et les requêtes provenant d’un autre site.
- Chaque instance accepte au maximum 3 demandes par adresse de destination et 30 demandes au total sur 60 secondes. Les compteurs en mémoire sont réinitialisés au redémarrage. Pour une limite commune à plusieurs instances, utiliser un compteur partagé ou une règle chez l’hébergeur.
- Les contrôles de cette API concernent le point d’envoi local. Un service de formulaire externe applique ses propres contrôles.
- Conserver les identifiants SMTP dans les variables du serveur. Le mode de simulation prépare les messages sans les envoyer ni afficher leur contenu. En production, utiliser un serveur SMTP compatible TLS.

## Production

Définir `SITE_URL` avec le domaine public avant de compiler. Configurer les variables SMTP et MAIL décrites dans `.env.example` sur le serveur. Pour activer les envois réels, définir `MAIL_DRY_RUN=0`.

Après `npm run db:migrate`, un administrateur peut modifier le nom et l’adresse d’expédition dans **Administration → Paramètres**. Les deux messages de devis utilisent `MAIL_FROM_NAME` et `MAIL_FROM` jusqu’au premier enregistrement. Choisir une adresse autorisée par le compte SMTP. `MAIL_TO` reste la destination des notifications et des réponses des clients.

`FORM_ENDPOINT` désigne l’adresse publique du formulaire. Par défaut, le site utilise `/api/devis`. Une valeur vide ouvre la messagerie du visiteur. Les anciens noms `VITE_FORM_ENDPOINT` et `VITE_SITE_URL` restent acceptés pour la migration des pages.

```bash
npm run build
npm start
```

Sur Vercel, choisir Next.js et conserver le répertoire de sortie par défaut. La commande de compilation est `npm run build`. Recompiler après modification des variables utilisées par les pages statiques. Les publications depuis le back-office ne demandent aucune compilation.

## Back-office de l’agence

Le serveur MySQL 8.4 est externe à l’application. Les requêtes SQL utilisent le pilote `mysql2`. La base doit être créée avant la migration, avec le jeu de caractères `utf8mb4`.

1. Renseigner `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` et `DB_PASSWORD` dans `.env`. Pour une connexion locale par socket, renseigner `DB_SOCKET`. Réserver les droits de création de tables au compte de migration. Le compte applicatif doit pouvoir lire et modifier les données.
2. Exécuter `npm run db:check` pour contrôler la cible et `npm run db:migrate` pour appliquer les fichiers de `database/migrations/`. La table `schema_versions` conserve les migrations effectuées. Ajouter un nouveau fichier numéroté pour toute évolution.
3. Créer le premier compte avec `npm run db:user -- adresse@example.com "Prénom Nom" admin`, en remplaçant l’adresse et le nom. Le terminal demande le mot de passe deux fois, en saisie masquée. Les rôles acceptés sont `admin`, `commercial` et `operations`.
4. Relancer Next.js et ouvrir `/admin`. L’administration utilise des sessions de huit heures. En production, utiliser HTTPS.

### Protection anti-robot de la connexion

Le formulaire de connexion utilise Cloudflare Turnstile. Créer un widget dans le tableau de bord Cloudflare (Turnstile → Add widget), y autoriser le domaine du site, puis renseigner `TURNSTILE_SITE_KEY` et `TURNSTILE_SECRET_KEY` sur le serveur et le redémarrer. Sans ces deux variables, la vérification est désactivée. Si une seule est renseignée, ou si Cloudflare est injoignable, la connexion est refusée. Des clés de test pour le développement figurent dans `.env.example`.

Le profil commercial gère les prospects. Le profil opérations gère les réservations et la maintenance. Les deux peuvent consulter et créer des clients et des événements. Le journal est réservé aux administrateurs. Les horaires des prestations sont saisis en heure locale de Paris. Les budgets prévisionnels sont enregistrés en centimes.

Lorsque MySQL est configuré, les demandes de `/api/devis` sont enregistrées avant l’envoi des courriels. Un échec de notification est indiqué sur la fiche du prospect. Une panne de la base entraîne une réponse 503. Sans configuration MySQL, seul l’envoi par courriel est utilisé. Le mode `MAIL_DRY_RUN=1` simule les courriels mais conserve les demandes dans le CRM si MySQL est actif.

`npm run db:verify` teste la conversion en client, les conflits de planning et la maintenance dans une transaction annulée. Les compteurs de clés automatiques peuvent avancer. `npm test` ne nécessite aucune connexion MySQL.
