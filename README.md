# CRUD Produit - Next.js 15 + Prisma + MySQL

Projet complet App Router pour gerer une table `Produit` (create, read, update, delete) avec une API REST et une interface moderne en React.

## Stack

- Next.js 15 (App Router)
- TypeScript
- Prisma ORM
- MySQL (XAMPP)
- Tailwind CSS
- Zod pour la validation

## 1) Installation

```bash
npm install
```

## 2) Configuration base de donnees

Dupliquer `.env.example` en `.env` puis ajuster `DATABASE_URL` avec vos informations MySQL XAMPP :

```env
DATABASE_URL="mysql://root:password@127.0.0.1:3306/CrudProduitsDb"
```

Si vous utilisez l'utilisateur par défaut XAMPP sans mot de passe, remplacez `password` par une chaîne vide :

```env
DATABASE_URL="mysql://root:@127.0.0.1:3306/CrudProduitsDb"
```

## 3) Creer la table avec Prisma

```bash
npm run prisma:generate
npm run db:push
```

Option SQL brute disponible dans `prisma/produit.sql` :

```sql
CREATE TABLE Produit (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    prix DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 4) Lancer le projet

```bash
npm run dev
```

Application disponible sur `http://localhost:3000`.

## API REST

- `GET /api/produits` -> lister les produits
- `POST /api/produits` -> creer un produit
- `PUT /api/produits/:id` -> modifier un produit
- `DELETE /api/produits/:id` -> supprimer un produit

## Structure principale

- `prisma/schema.prisma` : modele Prisma SQL Server
- `src/lib/prisma.ts` : singleton PrismaClient
- `src/lib/validations/produit.ts` : validation Zod
- `src/app/api/produits` : routes API CRUD
- `src/components/produits-crud.tsx` : interface client CRUD
- `src/app/page.tsx` : page principale
