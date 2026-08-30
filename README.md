# Orbit

Orbit is an interactive music-composition tool inspired by the circle of fifths. It turns harmonic relationships into a tactile visual workspace where musicians can explore keys, audition diatonic chords, arrange a progression, and hear the result at different tempos.

## Features

- Interactive major-key and relative-minor circle of fifths
- Automatic diatonic chord palette for every selected key
- Browser-based chord previews using the Web Audio API
- Eight-step progression strip with playback highlighting
- Adjustable tempo and three quick-start progression shapes
- Copyable text summary for moving chord ideas into another tool
- Responsive layout and reduced-motion support

## Technology

- TanStack Start and TanStack Router
- React 19 and TypeScript
- Vite with Tailwind CSS 4
- Lucide React icons
- Netlify deployment adapter

## Run Locally

```bash
pnpm install
pnpm dev
```

The development server starts on the port configured by the Vite script. Audio begins only after a chord or playback control is clicked, matching browser autoplay requirements.

## Production

```bash
pnpm build
```

Netlify uses the configuration in `netlify.toml` to build and serve the TanStack Start application.
