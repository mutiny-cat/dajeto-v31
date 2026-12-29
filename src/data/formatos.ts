export interface Formato {
  id: string;
  nombre: string;
}

export const formatos: Formato[] = [
  { id: "tapa-dura", nombre: "Tapa dura" },
  { id: "tapa-blanda", nombre: "Tapa blanda" },
  { id: "ebook", nombre: "Ebook" },
  { id: "audiolibro", nombre: "Audiolibro" },
];
