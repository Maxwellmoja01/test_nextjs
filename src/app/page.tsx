import { prisma } from "@/lib/prisma";
import { ProduitsCrud } from "@/components/produits-crud";
import type { ProduitDto } from "@/types/produit";

export const dynamic = "force-dynamic";

export default async function Home() {
  let initialProduits: ProduitDto[] = [];

  try {
    const produits = await prisma.produit.findMany({
      orderBy: { createdAt: "desc" },
    });

    initialProduits = produits.map((produit) => ({
      id: produit.id,
      nom: produit.nom,
      description: produit.description,
      prix: produit.prix.toNumber(),
      stock: produit.stock,
      createdAt: produit.createdAt.toISOString(),
      updatedAt: produit.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error("Erreur de connexion SQL Server au chargement initial:", error);
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <ProduitsCrud initialProduits={initialProduits} />
    </main>
  );
}
