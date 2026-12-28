# Astro Starter Kit: Minimal

```sh
pnpm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `pnpm install`             | Installs dependencies                            |
| `pnpm dev`             | Starts local dev server at `localhost:4321`      |
| `pnpm build`           | Build your production site to `./dist/`          |
| `pnpm preview`         | Preview your build locally, before deploying     |
| `pnpm astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `pnpm astro -- --help` | Get help using the Astro CLI                     |

## Imágenes de las obras

El script local `.scripts/crear-imagenes-libros.mjs` sustituye a los tres
generadores de books, fondos y pósteres. Lee `.sources/images/libros/` y crea:

| Carpeta | Resultado |
| :--- | :--- |
| `src/assets/images/books/` | `book-*.png`: mockup en perspectiva con fondo transparente |
| `src/assets/images/fondos/` | `bg-*.png`: 2560 × 1440, ajuste cover centrado |
| `src/assets/images/posters/` | `poster-*.png`: portada optimizada con dimensiones originales |

- `pnpm images`: genera las tres variantes de las obras nuevas o modificadas.
- `pnpm images --force`: reprocesa todas las obras.
- `pnpm images --only nombre.png`: procesa una sola obra.
- `pnpm images:watch`: vigila los originales y el mockup sin iniciar Astro.
- `pnpm images:test`: ejecuta las pruebas del generador y de la vigilancia.

Al iniciar el servidor con `pnpm dev --background`, la vigilancia se activa
automáticamente y se detiene junto con el servidor. No hace falta ejecutar
también `images:watch`. Las imágenes añadidas mientras no hay ningún vigilante
activo se procesan en el siguiente arranque o con `pnpm images`.

La caché está en `.astro/image-pipeline/`. Se comprueba el contenido de los
originales, el mockup y las salidas; las obras sin cambios no se regeneran.
La vigilancia espera a que terminen las ráfagas de escritura y reintenta errores
transitorios de copia. Los cambios se procesan en serie y cada PNG se publica
mediante un renombrado atómico, para evitar archivos escritos a medias.

Los originales no se modifican. Borrar o renombrar un original **no elimina**
las salidas anteriores. `.scripts/` y `.sources/` siguen excluidas de Git:
sin esas carpetas, el servidor omite la generación local y utiliza las imágenes
ya guardadas en `src/assets/images/`. La compilación no depende de los másteres.

## Favicons

`pnpm favicons` genera los iconos a partir de `.sources/favicon/djt.svg`, sin
modificar el original:

- `public/favicon.svg`: versión vectorial optimizada y escalable.
- `public/favicon.ico`: resoluciones de 16, 32 y 48 px con transparencia.
- `public/favicons/favicon-16x16.png`, `favicon-32x32.png` y `favicon-48x48.png`.
- `public/favicons/apple-touch-icon.png`: 180 × 180 px, fondo blanco opaco.

Están enlazados desde el `<head>` de la página. `pnpm favicons:test` verifica
dimensiones, transparencia y estructura del ICO. Estos son tamaños habituales
de compatibilidad, no un conjunto obligatorio universal de W3C.
`apple-touch-icon` es una convención de Apple.

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
