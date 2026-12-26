<h1 align="center">Aether CRM</h1>

<p align="center">Explore contacts, deals and projects as a map of connected groups, then open the same records in a list.</p>

<p align="center"><a href="https://djordje3002.github.io/Aether-CRM/"><strong>Explore the workspace ↗</strong></a> &nbsp; · &nbsp; Canvas · HTML controls · Data visualization</p>

[![Company data clusters connected over the Aether workspace](preview.jpg)](https://djordje3002.github.io/Aether-CRM/)

[Deal flow](https://djordje3002.github.io/Aether-CRM/#relay) · [Account globe](https://djordje3002.github.io/Aether-CRM/#atlas) · [Map renderer](#how-the-map-works) · [Run locally](#run-locally)

## Find a contact two ways

Select **Sales Pipeline** on the map and follow its connection to **Contacts**. Open [List](https://djordje3002.github.io/Aether-CRM/#list) and find the same groups by name. The map helps you discover a relationship. The list gets you back to a record you know.

The canvas draws particles and connections. HTML buttons handle focus and selection as their labels move with the camera. [scene.js](scene.js) checks for overlapping labels, and [visuals.js](visuals.js) drives the other animated views.

This front-end prototype uses simulated records, messages and agent activity. Refreshing resets the workspace. No messages are sent.

## Visual workspace

Open any view directly. Use **Shuffle** to change the colors and preset of a visualization.

| View | What to try |
| --- | --- |
| [Memory](https://djordje3002.github.io/Aether-CRM/) | Switch between the original overview, ordered particle orbits, and pan mode. Use Sections to fly between groups. |
| [Orbs](https://djordje3002.github.io/Aether-CRM/#orbs) | Drag the agent sculpture, then tap it to morph between Halo, Knot, and Bloom. |
| [Relay](https://djordje3002.github.io/Aether-CRM/#relay) | Trace eight accounts through the sales stages. Choose Open or Won to isolate a set of deals. |
| [Studio](https://djordje3002.github.io/Aether-CRM/#studio) | Scrub the revenue waves and compare the seven-day, thirty-day, and annual series. |
| [Atlas](https://djordje3002.github.io/Aether-CRM/#atlas) | Spin the globe and select a city to inspect its account. The coastlines and routes are illustrative. |
| [Board](https://djordje3002.github.io/Aether-CRM/#board) and [List](https://djordje3002.github.io/Aether-CRM/#list) | Browse the workspace without the spatial animation. |

The upper tabs switch between agent activity, skill scores, and an interactive org chart. Each agent opens a short sample briefing. The settings panel controls the background and ambient animation.

## A quick tour

1. Drag the map to change the camera angle. Zoom in and select **Sales Pipeline** to inspect the group.
2. Follow a connection to **Contacts**, then close the panel and switch from **Memory** to **List** or **Board** to browse the same groups.
3. Open **Pipeline** in the sidebar. Select a deal to see the account, deal value, and latest message.
4. Select **Sales Scout** for a sample agent update. Open **Settings** to adjust the glass opacity, background brightness, or motion.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Rotate and tilt | Drag the map or use the arrow keys with the map focused | Drag with one finger |
| Zoom | Scroll, use the zoom buttons, or press + / − with the map focused | Pinch or use the zoom buttons |
| Inspect a group | Click its label | Tap its label |
| Search | Press ⌘ K or Ctrl K | Open the sidebar and tap Search |
| Focus the map | Use the expand control | Tap the expand control |
| Reset the camera | Use the circular reset control | Tap the circular reset control |

The pause control stops automatic rotation. **Settings → Ambient motion** controls the wider scene animation. Aether also reads the device’s reduced-motion preference at startup. On smaller screens, swipe horizontally through agent cards and open the sidebar with the panel button.

## How the map works

The renderer projects 3D coordinates onto an HTML canvas. Each group has a position, a color, a particle radius, and a set of related records. A seeded particle distribution gives the map a consistent shape on reload. Pre-rendered glow sprites, curved connections, and moving rings create the light effects. The group labels are HTML buttons positioned over the canvas, with collision checks to keep them readable.

The orbit is a visual composition. Cluster distances and link counts are illustrative. No inference, account scoring, or real-time synchronization runs behind the interface.

## Run locally

Clone the repository and open `index.html` in a modern browser. No package installation, build step, API keys, or database are required.

```sh
git clone https://github.com/Djordje3002/Aether-CRM.git
cd Aether-CRM
python3 -m http.server 8080
```

If you use the optional local server above, visit [localhost:8080](http://localhost:8080).

## Project files

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Dashboard structure, navigation, and accessible controls |
| [style.css](style.css) | Glass panels, agent orbs, typography, and responsive layout |
| [scene.js](scene.js) | Particle renderer, camera movement, gestures, and label placement |
| [visuals.js](visuals.js) | Shared animation controller, globe projection, revenue waves, deal streams, and particle morphs |
| [app.js](app.js) | Sample records, search, filters, agent updates, and view switching |
| [icons.js](icons.js) | Local SVG icon paths |
| [arcadia.jpg](arcadia.jpg) | Original AI-generated landscape used as the wallpaper |
| [inter.woff2](inter.woff2) | Locally hosted Inter variable font |
| [preview.jpg](preview.jpg) | Repository cover made with the map renderer |

## Customize

- Edit the `agents`, `groups`, and `accounts` arrays in [app.js](app.js) to change the sample workspace. Keep group order stable because the demo links use array indices.
- Adjust the camera and particle distribution in [scene.js](scene.js). For a quick rendering check, rotate the map, select a label, reset the camera, and try a narrow viewport.
- Replace the wallpaper or change the CSS variables at the top of [style.css](style.css) to restyle the dashboard.

## Deployment

The root directory is the complete static site. Asset paths are relative so the same files work at a domain root or under a repository subpath.

- **GitHub Pages** — publish the root of the `main` branch.
- **Vercel** — import this repository as a static project with the **Other** preset. Use the repository root and leave the build command empty.

## Credits

Designed for [Djordje3002](https://github.com/Djordje3002). Typography uses [Inter](https://rsms.me/inter/), and the interface uses [Lucide](https://lucide.dev/) icons. Their license notices are included in [licenses.txt](licenses.txt).

[Explore the workspace ↗](https://djordje3002.github.io/Aether-CRM/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
