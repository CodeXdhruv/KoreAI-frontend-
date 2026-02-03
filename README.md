# HabitCity Frontend

React/Next.js frontend with Three.js isometric city visualization.

## Quick Start

```bash
# Install dependencies
npm install

# Set backend URL (optional, defaults to localhost:8000)
cp .env.local.example .env.local

# Run development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Design Language

**Retro 8-bit × Clash of Clans Hybrid:**
- Isometric 45° camera
- Low-poly voxel geometry
- Pixel fonts & chunky buttons
- 8fps frame-stepped animations
- Calm, pastel colors

## Architecture

```
src/
├── app/              # Next.js app router
├── components/
│   ├── canvas/       # Three.js scene & buildings
│   ├── effects/      # Glow, fog, idle animations
│   └── ui/           # HUD, buttons
├── stores/           # Zustand state
├── hooks/            # useAPI, useWarmup
└── lib/              # API client
```

## Latency-Hiding UX

1. User taps habit button
2. Idle animation starts **immediately**
3. API request sent in background
4. Visual effect transitions smoothly when response arrives

This makes network latency feel like intentional pacing.
