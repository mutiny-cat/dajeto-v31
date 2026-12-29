import { getCollection, getEntry, type CollectionEntry } from "astro:content";

import { formatos, type Formato } from "@data/formatos";
import { tiendas, type Tienda } from "@data/tiendas";
import type { Libro } from "@schemas/libros";

/** Entrada de la colección `libros`. */
export type LibroEntry = CollectionEntry<"libros">;
/** Tipo de obra, inferido del esquema. */
export type TipoLibro = Libro["tipo"];
/** Enlace comercial, inferido del esquema. */
export type Enlace = NonNullable<Libro["enlaces"]>[number];

/** Ruta pública raíz de cada tipo de obra, sin prefijos de idioma. */
const RUTAS_POR_TIPO: Record<TipoLibro, string> = {
  novela: "/novela/",
  "novela-corta": "/novela-corta/",
  relato: "/relatos/",
  manual: "/manuales/",
};

/**
 * Decide si una entrada es visible: en desarrollo se muestran publicadas y
 * borradores; en producción solo las publicadas. Independiente de la fecha.
 */
function esVisible(entrada: LibroEntry): boolean {
  return import.meta.env.DEV || entrada.data.publicado;
}

/**
 * Ordena sin mutar el array original: por `fechaPublicacion` descendente,
 * con los borradores sin fecha al final y desempate determinista por `id`.
 */
function ordenar(entradas: LibroEntry[]): LibroEntry[] {
  return [...entradas].sort((a, b) => {
    const fechaA = a.data.fechaPublicacion?.valueOf();
    const fechaB = b.data.fechaPublicacion?.valueOf();
    if (fechaA !== undefined && fechaB !== undefined && fechaA !== fechaB) {
      return fechaB - fechaA;
    }
    if (fechaA !== undefined && fechaB === undefined) return -1;
    if (fechaA === undefined && fechaB !== undefined) return 1;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/** Devuelve todos los libros visibles, ordenados cronológicamente. */
export async function getLibros(): Promise<LibroEntry[]> {
  const entradas = await getCollection("libros");
  return ordenar(entradas.filter(esVisible));
}

/** Devuelve los libros visibles de un tipo concreto. */
export async function getLibrosPorTipo(tipo: TipoLibro): Promise<LibroEntry[]> {
  const entradas = await getCollection("libros");
  return ordenar(entradas.filter((entrada) => entrada.data.tipo === tipo && esVisible(entrada)));
}

/** Devuelve los relatos visibles según su público. */
export async function getRelatosPorPublico(publico: "adulto" | "infantil"): Promise<LibroEntry[]> {
  const entradas = await getCollection("libros");
  return ordenar(
    entradas.filter(
      (entrada) => entrada.data.tipo === "relato" && entrada.data.publico === publico && esVisible(entrada),
    ),
  );
}

/** Devuelve una obra por su identificador, o `undefined` si no existe o no es visible. */
export async function getLibroPorId(id: string): Promise<LibroEntry | undefined> {
  const entrada = await getEntry("libros", id);
  return entrada && esVisible(entrada) ? entrada : undefined;
}

/** Devuelve las últimas publicaciones visibles, en orden cronológico descendente. */
export async function getUltimasPublicaciones(limite = 10): Promise<LibroEntry[]> {
  const entradas = await getCollection("libros");
  return ordenar(entradas.filter(esVisible)).slice(0, limite);
}

/** Devuelve las obras visibles que disponen de juego interactivo. */
export async function getLibrosConJuego(): Promise<LibroEntry[]> {
  const entradas = await getCollection("libros");
  return ordenar(
    entradas.filter((entrada) => entrada.data.juegoInteractivo !== undefined && esVisible(entrada)),
  );
}

/** Devuelve la URL pública de una obra, terminada en barra. */
export function urlPublicaDeLibro(entrada: LibroEntry): string {
  return `${RUTAS_POR_TIPO[entrada.data.tipo]}${entrada.id}/`;
}

/** Agrupa los enlaces comerciales de una obra por identificador de formato. */
export function agruparEnlacesPorFormato(entrada: LibroEntry): Map<string, Enlace[]> {
  const agrupados = new Map<string, Enlace[]>();
  for (const enlace of entrada.data.enlaces ?? []) {
    const existentes = agrupados.get(enlace.formato) ?? [];
    existentes.push(enlace);
    agrupados.set(enlace.formato, existentes);
  }
  return agrupados;
}

/** Resuelve una tienda a partir de su identificador. */
export function resolverTienda(id: string): Tienda | undefined {
  return tiendas.find((tienda) => tienda.id === id);
}

/** Resuelve un formato a partir de su identificador. */
export function resolverFormato(id: string): Formato | undefined {
  return formatos.find((formato) => formato.id === id);
}
