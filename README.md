# Aether CRM

[**Explore the live demo**](https://djordje3002.github.io/Aether-CRM/) · [Try the controls](#controls) · [Run locally](#run-locally)

![Aether CRM — a field of luminous company data clusters on a sunset landscape](preview.jpg)

Aether is an interactive CRM design study. Its **Company Brain** places contacts, opportunities, projects, and shared knowledge on a rotating map. Each cluster is a collection of records. Light moves along the connections while labels follow the camera.

This is a front-end prototype. All records, messages, and agent activity are simulated. Nothing is sent to a customer, and refreshing the page resets the workspace.

## A quick tour

1. Drag the map to change the camera angle. Zoom in and select **Sales Pipeline** to inspect the group.
2. Follow a connection to **Contacts**, then close the panel and switch from **Orbit** to **List** or **Board** to browse the same groups.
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
