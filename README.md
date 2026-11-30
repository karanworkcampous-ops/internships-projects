# Internship Projects

A collection of frontend development internship tasks built with **HTML5, CSS3, and JavaScript**.

## Projects

| Task | Project | Main file |
|---|---|---|
| 01 | Calculator (CalcPro) | `Task-01-Calculator/calculator.html` |
| 02 | Interactive Image Gallery | `Task-02-Gallery/gallery.html` |
| 03 | PulseTune Music Player | `Task-03-Music-Player/player.html` |
| — | Master Showcase | `index.html` or `Showcase/index.html` |

## Technologies

- HTML5 — page structure
- CSS3 — styling and layout
- JavaScript — interactive functionality

## Repository Structure

```text
Internship-Projects/
├── README.md
├── index.html
├── Task-01-Calculator/
│   ├── calculator.html
│   ├── calculator.css
│   └── calculator.js
├── Task-02-Gallery/
│   ├── gallery.html
│   ├── gallery.css
│   └── gallery.js
├── Task-03-Music-Player/
│   ├── player.html
│   ├── player.css
│   └── player.js
└── Showcase/
    └── index.html
```

## Run Locally

1. Download or clone this repository.
2. Open `index.html` in a browser to view the Master Showcase.
3. Open an individual task's HTML file to run that project.

No build command or package installation is required for these plain HTML, CSS, and JavaScript projects.

## Deploy with Netlify

### Deploy the complete repository as one site
- Connect this GitHub repository to Netlify.
- Build command: leave blank.
- Publish directory: `.` (repository root).
- The root `index.html` opens the Master Showcase, and its cards link to the three task folders.

### Deploy each task as a separate Netlify site
Create a separate Netlify site for each task using the same GitHub repository:

| Site | Publish directory |
|---|---|
| Calculator | `Task-01-Calculator` |
| Image Gallery | `Task-02-Gallery` |
| Music Player | `Task-03-Music-Player` |
| Showcase | `.` |

For the separate Showcase site, use the repository root (`.`) so its project-card links can reach all three task folders. If you prefer to publish only the `Showcase` folder, its links will need the three deployed task URLs instead.

## Notes

- Keep each HTML, CSS, and JavaScript file together in its project folder.
- The Showcase is available at both the repository root (`index.html`) and `Showcase/index.html`.
- Update this README with your live Netlify URLs after deployment.
