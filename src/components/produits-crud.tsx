"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ProduitDto, ProduitPayload } from "@/types/produit";

type FormState = {
  nom: string;
  description: string;
  prix: string;
  stock: string;
};

const emptyForm: FormState = {
  nom: "",
  description: "",
  prix: "",
  stock: "0",
};

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

function toPayload(form: FormState): ProduitPayload {
  return {
    nom: form.nom.trim(),
    description: form.description.trim() || "",
    prix: Number(form.prix),
    stock: Number(form.stock),
  };
}

export function ProduitsCrud({ initialProduits }: { initialProduits: ProduitDto[] }) {
  const [produits, setProduits] = useState<ProduitDto[]>(initialProduits);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const editingProduit = useMemo(
    () => (editingId ? produits.find((produit) => produit.id === editingId) ?? null : null),
    [editingId, produits],
  );

  async function refreshProduits() {
    const response = await fetch("/api/produits", { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Impossible de charger la liste des produits.");
    }

    const data: ProduitDto[] = await response.json();
    setProduits(data);
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSaving(true);

    try {
      const payload = toPayload(form);
      const endpoint = editingId ? `/api/produits/${editingId}` : "/api/produits";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const responseBody = await response.json();

      if (!response.ok) {
        throw new Error(responseBody.error || "Echec de l'enregistrement.");
      }

      await refreshProduits();
      setSuccess(editingId ? "Produit mis a jour avec succes." : "Produit cree avec succes.");
      resetForm();
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Erreur lors de l'enregistrement."));
    } finally {
      setIsSaving(false);
    }
  }

  function startEdit(produit: ProduitDto) {
    setEditingId(produit.id);
    setForm({
      nom: produit.nom,
      description: produit.description ?? "",
      prix: produit.prix.toString(),
      stock: produit.stock.toString(),
    });
    setError(null);
    setSuccess(null);
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("Supprimer ce produit ?");
    if (!confirmed) return;

    setError(null);
    setSuccess(null);
    setIsSaving(true);

    try {
      const response = await fetch(`/api/produits/${id}`, { method: "DELETE" });
      const responseBody = await response.json();

      if (!response.ok) {
        throw new Error(responseBody.error || "Impossible de supprimer le produit.");
      }

      await refreshProduits();
      if (editingId === id) resetForm();
      setSuccess("Produit supprime avec succes.");
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Erreur lors de la suppression."));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">CRUD Produits - Next.js 15 + MSSQL</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Application complete avec App Router, Prisma ORM et SQL Server.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mb-8 rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">{editingProduit ? "Modifier un produit" : "Ajouter un produit"}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-medium">
            Nom
            <input
              value={form.nom}
              onChange={(event) => setForm((prev) => ({ ...prev, nom: event.target.value }))}
              className="rounded-md border px-3 py-2 outline-none ring-indigo-200 focus:ring-2"
              placeholder="Ex: Clavier mecanique"
              required
              maxLength={100}
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium">
            Prix
            <input
              type="number"
              value={form.prix}
              onChange={(event) => setForm((prev) => ({ ...prev, prix: event.target.value }))}
              className="rounded-md border px-3 py-2 outline-none ring-indigo-200 focus:ring-2"
              placeholder="Ex: 49.99"
              step="0.01"
              min="0"
              required
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium">
            Stock
            <input
              type="number"
              value={form.stock}
              onChange={(event) => setForm((prev) => ({ ...prev, stock: event.target.value }))}
              className="rounded-md border px-3 py-2 outline-none ring-indigo-200 focus:ring-2"
              min="0"
              required
            />
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium md:col-span-2">
            Description
            <textarea
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              className="min-h-24 rounded-md border px-3 py-2 outline-none ring-indigo-200 focus:ring-2"
              placeholder="Description optionnelle du produit"
              maxLength={500}
            />
          </label>
        </div>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
        {success ? <p className="mt-3 text-sm text-emerald-700">{success}</p> : null}

        <div className="mt-4 flex items-center gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Enregistrement..." : editingProduit ? "Mettre a jour" : "Ajouter"}
          </button>

          {editingProduit ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-md border px-4 py-2 text-sm font-medium transition hover:bg-zinc-100"
            >
              Annuler
            </button>
          ) : null}
        </div>
      </form>

      <section className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-zinc-50">
              <tr>
                <th className="px-4 py-3 font-semibold">ID</th>
                <th className="px-4 py-3 font-semibold">Nom</th>
                <th className="px-4 py-3 font-semibold">Prix</th>
                <th className="px-4 py-3 font-semibold">Stock</th>
                <th className="px-4 py-3 font-semibold">Description</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {produits.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-zinc-500" colSpan={6}>
                    Aucun produit pour le moment.
                  </td>
                </tr>
              ) : (
                produits.map((produit) => (
                  <tr key={produit.id} className="border-t">
                    <td className="px-4 py-3">{produit.id}</td>
                    <td className="px-4 py-3 font-medium">{produit.nom}</td>
                    <td className="px-4 py-3">{produit.prix.toFixed(2)} EUR</td>
                    <td className="px-4 py-3">{produit.stock}</td>
                    <td className="max-w-[280px] truncate px-4 py-3 text-zinc-600">
                      {produit.description || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(produit)}
                          className="rounded-md border px-3 py-1.5 text-xs font-medium transition hover:bg-zinc-100"
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(produit.id)}
                          className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
