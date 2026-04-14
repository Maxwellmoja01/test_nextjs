import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { produitSchema } from "@/lib/validations/produit";

function toProduitResponse(produit: {
  id: number;
  nom: string;
  description: string | null;
  prix: Prisma.Decimal;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...produit,
    prix: produit.prix.toNumber(),
    createdAt: produit.createdAt.toISOString(),
    updatedAt: produit.updatedAt.toISOString(),
  };
}

export async function GET() {
  try {
    const produits = await prisma.produit.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(produits.map(toProduitResponse));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Impossible de recuperer les produits." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = produitSchema.safeParse(json);

    if (!payload.success) {
      return NextResponse.json(
        {
          error: "Donnees invalides.",
          details: payload.error.flatten(),
        },
        { status: 400 },
      );
    }

    const produit = await prisma.produit.create({
      data: {
        nom: payload.data.nom,
        description: payload.data.description || null,
        prix: new Prisma.Decimal(payload.data.prix),
        stock: payload.data.stock,
      },
    });

    return NextResponse.json(toProduitResponse(produit), { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Impossible de creer le produit." }, { status: 500 });
  }
}
