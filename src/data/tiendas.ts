import type { ImageMetadata } from "astro";

import amazon from "@assets/tiendas/amazon.png";
import casaDelLibro from "@assets/tiendas/casa-del-libro.png";
import fnac from "@assets/tiendas/fnac.png";
import elCorteIngles from "@assets/tiendas/el-corte-ingles.png";
import kobo from "@assets/tiendas/kobo.png";
import nextory from "@assets/tiendas/nextory.png";
import googlePlay from "@assets/tiendas/google-play.png";
import appleBooks from "@assets/tiendas/apple-books.png";
import audible from "@assets/tiendas/audible.png";

export interface Tienda {
  id: string;
  nombre: string;
  logotipo: ImageMetadata;
}

export const tiendas: Tienda[] = [
  { id: "amazon", nombre: "Amazon", logotipo: amazon },
  { id: "casa-del-libro", nombre: "Casa del Libro", logotipo: casaDelLibro },
  { id: "fnac", nombre: "FNAC", logotipo: fnac },
  { id: "el-corte-ingles", nombre: "El Corte Inglés", logotipo: elCorteIngles },
  { id: "kobo", nombre: "Kobo", logotipo: kobo },
  { id: "nextory", nombre: "Nextory", logotipo: nextory },
  { id: "google-play", nombre: "Google Play", logotipo: googlePlay },
  { id: "apple-books", nombre: "Apple Books", logotipo: appleBooks },
  { id: "audible", nombre: "Audible", logotipo: audible },
];
