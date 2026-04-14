import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { produitSchema } from "@/lib/validations/produit";

type Params = {
  params: Promise<{ id: string }>;
};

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

async function getNumericId(paramsPromise: Params["params"]) {
  const { id } = await paramsPromise;
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  return numericId;
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const numericId = await getNumericId(params);
    if (!numericId) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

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

    const produit = await prisma.produit.update({
      where: { id: numericId },
      data: {
        nom: payload.data.nom,
        description: payload.data.description || null,
        prix: new Prisma.Decimal(payload.data.prix),
        stock: payload.data.stock,
      },
    });

    return NextResponse.json(toProduitResponse(produit));
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
    }

    console.error(error);
    return NextResponse.json({ error: "Impossible de mettre a jour le produit." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const numericId = await getNumericId(params);
    if (!numericId) {
      return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    }

    await prisma.produit.delete({
      where: { id: numericId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
    }

    console.error(error);
    return NextResponse.json({ error: "Impossible de supprimer le produit." }, { status: 500 });
  }
}
