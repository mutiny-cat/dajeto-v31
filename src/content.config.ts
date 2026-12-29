import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { readFileSync } from "node:fs";

import { librosSchema } from "@schemas/libros";
import { leerFrontmatterLibro } from "@utils/frontmatter-libros.mjs";

const libros = defineCollection({
  loader: glob({
    base: "./src/content/libros",
    pattern: "**/*.md",
    // El identificador se deriva exclusivamente del nombre del archivo,
    // sin extensión y sin directorios: `novela/el-canto-del-gallo.md` → `el-canto-del-gallo`.
    generateId: ({ entry, base, data }) => {
      const source = new URL(`./${entry.split("/").map(encodeURIComponent).join("/")}`, base);
      const original = leerFrontmatterLibro(readFileSync(source, "utf8"));
      // Reponer el valor original antes de que Zod reciba la fecha normalizada por YAML.
      if (original.fechaPublicacion !== undefined) {
        data.fechaPublicacion = original.fechaPublicacion;
      }
      const segmentos = entry.split(/[\\/]/);
      const nombre = segmentos[segmentos.length - 1] ?? entry;
      return nombre.replace(/\.md$/i, "");
    },
  }),
  schema: librosSchema,
});

export const collections = { libros };
