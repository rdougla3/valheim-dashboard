# Valheim Shogun dashboard

A read-only world chronicle for a Valheim server, combining live activity,
world progression and historical statistics in a responsive web interface.

**Live dashboard:** https://observalabs.link/shogun/

## Features

- Live server activity and player presence.
- World progression, player statistics and ranked views.
- Historical data collected from world saves, journals and observer telemetry.
- Responsive layouts and bundled, self-hosted fonts.
- Automatic refresh with connection-interruption feedback and retries.

## Architecture

Cloudflare Worker `shogun-dashboard-frontend` serves the HTML, CSS, JavaScript and
fonts. Requests to `/shogun/api/dashboard` pass through Cloudflare Tunnel to a
Python collector/API on the local server. Live API responses are never cached.

The game server and dashboard backend run in separate containers. Coordinated
startup waits for a healthy game observer before the collector starts, while each
container retains independent failure recovery. World saves, raw telemetry and
SQLite history remain on the server.

```mermaid
flowchart TD
    Repo["GitHub: rdougla3/valheim-dashboard"] -->|"push main"| Builds["Cloudflare Workers Builds"]
    Builds -->|"build and deploy"| Worker["Worker: shogun-dashboard-frontend"]
    Browser["Browser: observalabs.link/shogun/"] --> Worker

    subgraph Cloudflare["Cloudflare"]
        Worker -->|"HTML, CSS, JavaScript and fonts"| Assets["Worker Static Assets"]
        Worker -->|"GET /shogun/api/dashboard; no-store"| Tunnel["Cloudflare Tunnel"]
    end

    subgraph Server["Local server: two application containers"]
        Tunnel --> API["shogun-dashboard container: Python collector and API"]
        Game["valheim container: game server and observer plugin"] --> Data["World saves, journals and observer telemetry"]
        Data -->|"read-only collection"| API
        API --> History["Persistent SQLite history"]
        Control["Coordinated game and collector lifecycle"] -.-> Game
        Control -.-> API
    end
```

Frontend deployments do not restart the game or collector. The interface remains
available when the backend is offline and resumes loading statistics when the
connection returns. This repository contains the frontend only.

## Source structure

| Path | Purpose |
| --- | --- |
| `static/index.html` | Dashboard structure |
| `static/app.js` | Data loading, navigation and dashboard presentation |
| `static/style.css` | Responsive dashboard styling |
| `static/fonts/` | Self-hosted fonts and their licenses |
| `build.mjs` | Static asset generation with content-versioned CSS/JS filenames |
| `cloudflare/` | Worker API routing and static response headers |
| `wrangler.json` | Worker and static asset configuration |

The frontend uses Node.js 22 and npm. Cloudflare Workers Builds generates and
deploys the dashboard from `main` independently of the Python backend.
