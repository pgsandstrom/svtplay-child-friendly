# CLAUDE.md

## Project Overview

A kid-friendly front end for SVT Play, hosted locally. React 19, TypeScript, Vite, SCSS, wouter. Uses pnpm.

## Project Structure

- `src/svt/` - **All SVT API access.** Pure TypeScript, no React. Maps SVT's responses to our own small types.
- `src/player/` - Pure playback logic (e.g. the autoplay countdown), unit tested.
- `src/fe/` - **Display logic only.** React components and hooks.

## SVT APIs (undocumented, may change)

- GraphQL: `POST https://api.svt.se/contento/graphql?ua=svtplaywebb-play-render-prod-client`. Introspection is enabled, so explore the schema with `__type(name: "...")`.
- Video: `GET https://api.svt.se/video/<videoSvtId>` returns HLS/DASH stream URLs (no DRM, geo-blocked to Sweden).
- Images: `https://www.svtstatic.se/image/custom/<width>/<image.id>/<image.changed>`.
- Both APIs allow CORS from any origin. The GraphQL API returns 403 for Node's default `node` User-Agent; browsers are fine.

## Code Patterns

- Use `import type { X }` for type-only imports (verbatimModuleSyntax enabled).
- Always throw errors for unexpected/invalid states over silently discarding or using fallbacks.
- Files read top-down: the main export goes first, and every function goes below the functions that call it.
- Don't add redundant type assertions — trust TypeScript's inference and narrowing.
- Comments are short and add what the code can't say.
- React components should only do very basic calculations; move anything more advanced to a util function.

## AI Work Rules

- Don't run mutating git commands (commit, push, checkout, reset, …). The user does those.
- Run `npm run lint -- --fix` after changes to fix trivial issues. Then `npm run validate` to validate.
