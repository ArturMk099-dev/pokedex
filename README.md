# Pokédex

A responsive Pokémon explorer built with React 18, TypeScript 5, Vite, and React Router 6. The interface is in English.

Live site: [Pokédex](https://pokedex-silk-iota.vercel.app)

Pokémon data and sprites come from [PokéAPI](https://pokeapi.co/).

## Features

- Browse up to 20 Pokémon per page.
- Search by name across the full Pokémon list and filter by type.
- Sort by ID, ascending or descending, or by name, A–Z or Z–A.
- Preserve search, type, sort order, and page in the URL for refreshes, shared links, and browser Back/Forward navigation.
- Use custom dropdowns with keyboard navigation and menus that adapt to the available screen space.
- Open detail pages with types, abilities, height, weight, and base stats.
- Explore branching evolution chains with sprites, links to detail pages, and a marker for the current species.
- Show a 404 page for unknown routes and missing Pokémon.
- Handle loading, empty results, and request failures with retry buttons.
- Adapt the layout to desktop and mobile screens using plain CSS.

## Run locally

Developed with Node.js 24.14.1.

From the project folder, install dependencies and start the development server:

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal.

## Build and preview

```sh
npm run build
npm run preview
```

The build command checks TypeScript and creates production files in `dist`.
The preview command serves that build locally.

## Implementation decisions

- Use the browser Fetch API without an additional HTTP library.
- Load the full index of Pokémon names and URLs to support global search and sorting.
- Apply filtering and sorting before selecting a page of results.
- Fetch details for the current page with `Promise.all`.
- Store API data and request states in React state; manage filters and pagination through React Router search parameters.
- Share the URL-to-ID helper between sorting and evolution links.
- Follow the Pokémon's species URL to load its evolution chain and render branches recursively.
- Use a request counter stored in `useRef` so outdated responses cannot update the current state.
- Convert API height and weight values to meters and kilograms.

## Current limitations

- Search has no debounce.
- Effect cleanup invalidates earlier requests but does not cancel network requests.
- The “Back to Pokémon list” link opens the default list. Browser Back restores the previous list URL when navigating from the list to a detail page.
- Evolution cards show species and link to their default Pokémon varieties. Evolution requirements and variety-specific rules are not displayed.

## Deployment

The project is deployed on Vercel. The rewrite in `vercel.json` serves `index.html` for client-side routes, allowing direct links and refreshes on detail pages.