// @ts-check
import icon from "astro-icon";
import { defineConfig, fontProviders } from "astro/config";
import { existsSync } from "node:fs";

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
        watcher = await watchImages({ logger });
      },
      "astro:server:done": async () => {
        // Cerrar la vigilancia y esperar a que termine el trabajo pendiente.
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
