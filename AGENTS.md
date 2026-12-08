# Repository Guidelines

## Project Structure & Module Organization

`Frontend-кейс «Контакты».pdf` defines the Contacts Registry assignment. Use `frontend/` for the Vite app and `backend/` for the Node.js API. In `frontend/src/`, start with the FSD layers `app`, `pages`, `entities`, and `shared`. Put page composition in `pages/contacts`, contact queries in `entities/contact/api`, and reusable controls in `shared/ui`. Keep styles and imported assets near their consumers. Import from lower layers through their public APIs and use relative imports inside each slice. Create additional layers when they have a clear responsibility. In-memory API storage satisfies the brief.

## Build, Test, and Development Commands

Use npm. Once the packages are scaffolded, commit the `package-lock.json` file and document the actual scripts and local API URL in `README.md`. Run scripts from the package that defines them.

- `npm install` installs dependencies.
- `npm run dev` starts the development server.
- `npm run build` creates the production build.
- `npm run typecheck` checks TypeScript separately from the Vite build when configured.
- `npm test` runs automated tests when configured.

## Coding Style & Naming Conventions

Use strict TypeScript, two-space indentation, PascalCase components (`StatusPicker.tsx`), and camelCase hooks (`useContacts`). Follow ESLint and Prettier once configured. The assignment excludes UI libraries such as MUI and Ant Design. Build the status picker and other controls with React and CSS or SCSS.

Use TanStack Query for server state, React Hook Form and Zod for forms, and the router for the open contact ID. Persist create and record-specific edit drafts under separate `localStorage` keys. Reserve Zustand for shared client state that needs a store.

## Testing Guidelines

Automated tests are optional in the brief. Use Vitest for colocated `*.test.ts` or `*.test.tsx` files and React Testing Library for component interactions. Prioritize draft isolation, form validation, and browser Back behavior for an open contact card.

## Commit & Pull Request Guidelines

The current history consists of `first commit`. Use short, imperative subjects such as `Add contact draft persistence`. In a pull request, summarize the behavior change and how you verified it. Link a relevant issue when available and include a screenshot for visible UI changes.
