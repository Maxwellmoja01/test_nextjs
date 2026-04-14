# CRUD Produit - Next.js 15 + Prisma + SQL Server

Projet complet App Router pour gerer une table `Produit` (create, read, update, delete) avec une API REST et une interface moderne en React.

## Stack

- Next.js 15 (App Router)
- TypeScript
- Prisma ORM
- Microsoft SQL Server
- Tailwind CSS
- Zod pour la validation

## 1) Installation

```bash
npm install
```

## 2) Configuration base de donnees

Dupliquer `.env.example` en `.env` puis ajuster `DATABASE_URL` :

```env
DATABASE_URL="sqlserver://localhost:1433;database=CrudProduitsDb;user=sa;password=YourStrong!Passw0rd;trustServerCertificate=true"
```

## 3) Creer la table avec Prisma

```bash
npm run prisma:generate
npm run db:push
```

Option SQL brute disponible dans `prisma/produit.sql` :

```sql
CREATE TABLE Produit (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nom NVARCHAR(100) NOT NULL,
    description NVARCHAR(500),
    prix DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    createdAt DATETIME DEFAULT GETDATE(),
    updatedAt DATETIME DEFAULT GETDATE()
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
