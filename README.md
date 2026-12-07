# bayareahomelander.github.io

Paco Sun's personal website, live at https://bayareahomelander.github.io. Built with [Liquid Glass UI](https://liquidglass.onemorethink.dev) (MIT).

```sh
npm install
npm run dev
```

A Vite multi-page build: each page has an HTML file, an entry in `src/entries/`, a component in `src/pages/` and its words in `src/content/`.

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).
