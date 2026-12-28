// @ts-check
import { existsSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import icon from 'astro-icon';

/** @returns {import('astro').AstroIntegration} */
function localBookImages() {
  /** @type {{ close: () => Promise<void> } | undefined} */
  let watcher;
  return {
    name: 'local-book-images',
    hooks: {
      'astro:server:setup': async ({ logger }) => {
        const script = new URL('./.scripts/crear-imagenes-libros.mjs', import.meta.url);
        const input = new URL('./.sources/images/libros/', import.meta.url);
        const mockup = new URL('./.sources/mockups/mockup-book.png', import.meta.url);
        // Los scripts y los másteres son locales e intencionadamente no están en Git.
        if (![script, input, mockup].every(url => existsSync(url))) {
          logger.warn('Generación local de imágenes desactivada: faltan scripts o másteres.');
          return;
        }
        const { watchImages } = await import(script.href);
        watcher = await watchImages({ logger });
      },
      'astro:server:done': async () => {
        await watcher?.close();
        watcher = undefined;
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  integrations: [icon(), localBookImages()],
});
