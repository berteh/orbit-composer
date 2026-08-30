# Orbit Project Guide

## Overview

Orbit is a browser-based harmonic sketchbook built around the circle of fifths. It helps musicians choose a key, understand nearby harmonic relationships, audition diatonic chords, and assemble a short progression without needing a MIDI device or account.

## Architecture

- `src/routes/__root.tsx` defines the document shell, global metadata, and stylesheet loading.
- `src/routes/index.tsx` renders the single-page composition workspace.
- `src/components/FifthComposer.tsx` contains the music theory data, Web Audio playback, progression state, and all workspace UI.
- `src/styles.css` contains the complete responsive visual system and component styling.
- `public/` contains static assets served directly by Netlify.
- `netlify.toml` and `vite.config.ts` configure TanStack Start for Netlify deployment.

## Technology

- TanStack Start and TanStack Router
- React 19 with TypeScript
- Vite and Tailwind CSS 4
- Lucide React icons
- Native Web Audio API for chord previews

## Conventions

- Use PascalCase for React components and camelCase for functions and local state.
- Keep music theory constants close to the component until they are reused elsewhere.
- Keep playback browser-only and trigger it from user gestures so browser audio policies are respected.
- Prefer semantic HTML, explicit button labels, visible focus states, and reduced-motion fallbacks.
- Maintain the warm print-studio visual language through the CSS tokens in `src/styles.css`.
- Do not add persistent storage unless the product explicitly needs saved projects; use Netlify platform primitives if that requirement is introduced.

## Non-obvious Decisions

- Progressions intentionally reset to `I–V–vi–IV` in major or `i–V–VI–iv` in minor when the tonic changes so the sequence remains harmonically valid.
- Chord audio uses short synthesized triads rather than audio files, keeping the app fast and self-contained.
- The wheel shows major keys on the outer orbit and their relative minors on the inner orbit; each ring selects its own mode-aware chord palette.
- Progressions are capped at eight chords to preserve the compact sketching workflow and layout.

## Local Development

- Install dependencies with `pnpm install`.
- Run locally with `pnpm dev`.
- Create a production build with `pnpm build`.
