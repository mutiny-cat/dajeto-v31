import { createRequire } from "node:module";
import { extractFrontmatter } from "astro/markdown";
import { z } from "astro/zod";

// Reutilizar el parser que ya depende de Astro, sin instalar otra dependencia.
const requireAstro = createRequire(import.meta.resolve("astro/package.json"));
const { parse } = requireAstro("yaml");

/** Fecha civil estricta; medianoche UTC para no depender de la zona del proceso. */
export const fechaPublicacionSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "debe tener formato YYYY-MM-DD")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, "fecha de calendario no válida")
  .transform((value) => new Date(`${value}T00:00:00.000Z`));

/**
 * YAML core conserva las fechas como cadenas (también sin comillas).
 * No permite que YAML 1.1 normalice una fecha imposible antes de validarla.
 * @param {string} text
 * @returns {Record<string, unknown>}
 */
export function leerFrontmatterLibro(text) {
  const data = parse(extractFrontmatter(text) ?? "", { schema: "core" }) ?? {};
  if (typeof data !== "object" || Array.isArray(data)) {
    throw new Error("El frontmatter debe ser un objeto.");
  }
  if (data.fechaPublicacion !== undefined) {
    fechaPublicacionSchema.parse(data.fechaPublicacion);
  }
  return data;
}
