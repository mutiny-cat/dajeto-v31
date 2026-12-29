// @ts-check
import icon from "astro-icon";
import { defineConfig, fontProviders } from "astro/config";
import { existsSync } from "node:fs";

/** @type {{ close: () => Promise<void>, ready: () => Promise<void> } | undefined} */
let bookImages;

/**
 * Genera y vigila las imágenes de las obras únicamente durante el desarrollo.
 * La compilación utiliza las imágenes ya generadas en src/assets/images/.
 * @returns {import('astro').AstroIntegration}
 */
function localBookImages() {
  /** @type {{ close: () => Promise<void> } | undefined} */
  let watcher;
  return {
    name: "local-book-images",
    hooks: {
      "astro:server:setup": async ({ logger }) => {
        // Resolver las rutas desde este archivo, no desde el directorio de ejecución.
        const script = new URL(
          "./.scripts/crear-imagenes-libros.mjs",
          import.meta.url,
        );
        const input = new URL("./.sources/images/libros/", import.meta.url);
        const mockup = new URL(
          "./.sources/mockups/mockup-book.png",
          import.meta.url,
        );
        // Los scripts y los másteres son locales e intencionadamente no están en Git.
        if (![script, input, mockup].every((url) => existsSync(url))) {
          logger.warn(
            "Generación local de imágenes desactivada: faltan scripts o másteres.",
          );
          return;
        }
        // Cargar el generador solo cuando están disponibles los archivos locales.
        const { watchImages } = await import(script.href);
        const { comprobarRecursosLibros } = await import("./.scripts/sync-libros.mjs");
        bookImages = await watchImages({
          logger,
          onGenerated: () => comprobarRecursosLibros({ logger }),
        });
        watcher = bookImages;
      },
      "astro:server:done": async () => {
        // Cerrar la vigilancia y esperar a que termine el trabajo pendiente.
        await watcher?.close();
        watcher = undefined;
        bookImages = undefined;
      },
    },
  };
}

/**
 * Sincroniza y vigila los Markdown de `.sources/info/libros/` únicamente
 * durante el desarrollo. La compilación usa el contenido ya sincronizado
 * en `src/content/libros/`.
 * @returns {import('astro').AstroIntegration}
 */
function localBookSync() {
  /** @type {{ close: () => Promise<void> } | undefined} */
  let watcher;
  return {
    name: "local-book-sync",
    hooks: {
      "astro:server:setup": async ({ logger }) => {
        const script = new URL("./.scripts/sync-libros.mjs", import.meta.url);
        const input = new URL("./.sources/info/libros/", import.meta.url);
        // Los scripts y las fuentes son locales e intencionadamente no están en Git.
        if (![script, input].every((url) => existsSync(url))) {
          logger.warn(
            "Sincronización local de libros desactivada: faltan scripts o fuentes.",
          );
          return;
        }
        const { watchLibros, comprobarRecursosLibros } = await import(script.href);
        watcher = await watchLibros({
          logger,
          validarRecursos: false,
          onSynced: async () => {
            if (bookImages) await bookImages.ready();
            else await comprobarRecursosLibros({ logger });
          },
        });
      },
      "astro:server:done": async () => {
        await watcher?.close();
        watcher = undefined;
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  // Puerto local del servidor de desarrollo y de la vista previa.
  server: { port: 54321 },
  integrations: [
    icon({
      // Los SVG de esta carpeta se referencian por su nombre en <Icon />.
      iconDir: "src/assets/icons",
    }),
    localBookImages(),
    localBookSync(),
  ],
  // Ocultar la barra de herramientas de Astro durante el desarrollo.
  devToolbar: { enabled: false },

  // Astro sirve las fuentes desde el propio sitio; remote: false impide recurrir a un CDN.
  // Cada peso registra Sans y Mono, en normal y cursiva, con sus respectivas variables CSS.
  // Un CSS por peso y estilo: el proveedor npm incluye todas las variantes
  // presentes en el archivo, aunque se solicite un subconjunto de pesos.
  fonts: [400, 500, 600, 700].flatMap((weight) => [
    // Fuente principal: texto general y elementos de interfaz.
    {
      name: "IBM Plex Sans",
      cssVariable: "--font-sans",
      provider: fontProviders.npm({ remote: false }),
      options: {
        package: "@fontsource/ibm-plex-sans",
        file: `latin-${weight}.css`,
      },
      weights: [weight],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
    // Misma familia y variable: Astro reúne la variante cursiva con la normal.
    {
      name: "IBM Plex Sans",
      cssVariable: "--font-sans",
      provider: fontProviders.npm({ remote: false }),
      options: {
        package: "@fontsource/ibm-plex-sans",
        file: `latin-${weight}-italic.css`,
      },
      weights: [weight],
      styles: ["italic"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
    // Fuente monoespaciada: código y otros elementos que usen --font-mono.
    {
      name: "IBM Plex Mono",
      cssVariable: "--font-mono",
      provider: fontProviders.npm({ remote: false }),
      options: {
        package: "@fontsource/ibm-plex-mono",
        file: `latin-${weight}.css`,
      },
      weights: [weight],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["monospace"],
    },
    // Cursiva real de la familia monoespaciada, sin inclinarla artificialmente.
    {
      name: "IBM Plex Mono",
      cssVariable: "--font-mono",
      provider: fontProviders.npm({ remote: false }),
      options: {
        package: "@fontsource/ibm-plex-mono",
        file: `latin-${weight}-italic.css`,
      },
      weights: [weight],
      styles: ["italic"],
      subsets: ["latin"],
      fallbacks: ["monospace"],
    },
  ]),
});
