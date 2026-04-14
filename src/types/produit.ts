export type ProduitDto = {
  id: number;
  nom: string;
  description: string | null;
  prix: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
};

export type ProduitPayload = {
  nom: string;
  description?: string;
  prix: number;
  stock: number;
};
