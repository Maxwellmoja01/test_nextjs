import { z } from "zod";

export const produitSchema = z.object({
  nom: z
    .string()
    .trim()
    .min(1, "Le nom est requis.")
    .max(100, "Le nom ne doit pas depasser 100 caracteres."),
  description: z
    .string()
    .trim()
    .max(500, "La description ne doit pas depasser 500 caracteres.")
    .optional()
    .or(z.literal("")),
  prix: z.coerce.number().finite().positive("Le prix doit etre superieur a 0."),
  stock: z.coerce.number().int("Le stock doit etre un entier.").min(0, "Le stock ne peut pas etre negatif."),
});

export type ProduitInput = z.infer<typeof produitSchema>;
