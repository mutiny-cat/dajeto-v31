import { z } from "astro/zod";

import { formatos } from "@data/formatos";
import { tiendas } from "@data/tiendas";
import { fechaPublicacionSchema } from "@utils/frontmatter-libros.mjs";

/** Tipos de obra admitidos. */
const tiposDeLibro = ["novela", "novela-corta", "relato", "manual"] as const;
/** Públicos admitidos, exclusivos de los relatos. */
const publicos = ["adulto", "infantil"] as const;

// Identificadores obtenidos dinámicamente de los catálogos, sin duplicar enumeraciones.
const idsDeTiendas = tiendas.map((tienda) => tienda.id) as [string, ...string[]];
const idsDeFormatos = formatos.map((formato) => formato.id) as [string, ...string[]];

const tiendaSchema = z.enum(idsDeTiendas);
const formatoSchema = z.enum(idsDeFormatos);

/** URL absoluta HTTPS. No se realizan peticiones HTTP: solo se valida la forma. */
const urlHttps = z.string().refine(
  (value) => {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  },
  { message: "debe ser una URL absoluta HTTPS" },
);

/** Un enlace comercial: tienda, formato y URL. Rechaza propiedades adicionales. */
const enlaceSchema = z
  .object({
    tienda: tiendaSchema,
    formato: formatoSchema,
    url: urlHttps,
  })
  .strict();

/** Array de enlaces; rechaza combinaciones duplicadas de tienda y formato. */
const enlacesSchema = z.array(enlaceSchema).superRefine((enlaces, ctx) => {
  const vistos = new Set<string>();
  enlaces.forEach((enlace, indice) => {
    const clave = `${enlace.tienda}|${enlace.formato}`;
    if (vistos.has(clave)) {
      ctx.addIssue({
        code: "custom",
        message: `combinación duplicada de tienda y formato: ${enlace.tienda}/${enlace.formato}`,
        path: [indice],
      });
    }
    vistos.add(clave);
  });
});

/** Juego interactivo opcional: título y exactamente dos versiones, corta y completa. */
const juegoSchema = z
  .object({
    titulo: z.string().trim().min(1, { message: "titulo no puede estar vacío" }),
    versiones: z
      .array(
        z
          .object({
            nombre: z.enum(["corta", "completa"]),
            url: urlHttps,
          })
          .strict(),
      )
      .length(2),
  })
  .strict()
  .superRefine((juego, ctx) => {
    const nombres = juego.versiones.map((version) => version.nombre);
    if (nombres[0] === nombres[1]) {
      ctx.addIssue({
        code: "custom",
        message: "debe incluir exactamente una versión corta y una completa",
        path: ["versiones"],
      });
    }
    const urls = juego.versiones.map((version) => version.url);
    if (urls[0] === urls[1]) {
      ctx.addIssue({
        code: "custom",
        message: "las URLs de las dos versiones deben ser distintas",
        path: ["versiones"],
      });
    }
  });

/**
 * Texto libre que, si está presente y es una cadena vacía o solo espacios,
 * se normaliza como ausente. Conserva los saltos de línea interiores.
 */
const textoLibre = () =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().trim().optional(),
  );

/** `fraseHero` debe ocupar una única línea. */
const fraseHeroSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z
    .string()
    .trim()
    .refine((value) => !value.includes("\n"), { message: "debe ocupar una única línea" })
    .optional(),
);

/**
 * Esquema de la Content Collection `libros`.
 * Rechaza propiedades desconocidas en el objeto principal y en los anidados.
 */
export const librosSchema = z
  .object({
    titulo: z.string().trim().min(1, { message: "titulo no puede estar vacío" }),
    tipo: z.enum(tiposDeLibro),
    publico: z.enum(publicos).optional(),
    fechaPublicacion: fechaPublicacionSchema.optional(),
    publicado: z.boolean().default(false),
    fraseHero: fraseHeroSchema,
    cita: textoLibre(),
    sinopsis: textoLibre(),
    paginas: z.number().int().positive({ message: "paginas debe ser un entero positivo" }).optional(),
    editorial: z.string().trim().min(1, { message: "editorial no puede estar vacía" }).optional(),
    enlaces: enlacesSchema.optional(),
    juegoInteractivo: juegoSchema.optional(),
  })
  .strict()
  .superRefine((libro, ctx) => {
    // `publico` es obligatorio únicamente para los relatos y está prohibido en el resto.
    if (libro.tipo === "relato") {
      if (libro.publico === undefined) {
        ctx.addIssue({ code: "custom", message: "publico es obligatorio para los relatos", path: ["publico"] });
      }
    } else if (libro.publico !== undefined) {
      ctx.addIssue({ code: "custom", message: "publico solo está permitido para los relatos", path: ["publico"] });
    }

    // Una obra publicada exige los campos editoriales completos y no vacíos.
    if (libro.publicado) {
      const obligatorios: Array<[string, unknown]> = [
        ["fechaPublicacion", libro.fechaPublicacion],
        ["fraseHero", libro.fraseHero],
        ["cita", libro.cita],
        ["sinopsis", libro.sinopsis],
        ["paginas", libro.paginas],
        ["editorial", libro.editorial],
        ["enlaces", libro.enlaces],
      ];
      for (const [campo, valor] of obligatorios) {
        if (valor === undefined || valor === null) {
          ctx.addIssue({
            code: "custom",
            message: `${campo} es obligatorio para una obra publicada`,
            path: [campo],
          });
        }
      }
    }
  });

/** Tipo inferido de una entrada de la colección `libros`. */
export type Libro = z.infer<typeof librosSchema>;
