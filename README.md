# Andrew B. Sheriff — Technology Portfolio

A responsive, dark navy-blue personal portfolio website built with HTML, CSS, and JavaScript.

## Run locally

1. Open this folder in Visual Studio Code.
2. Open `index.html` in a browser, or use the VS Code Live Server extension.

## Project structure

```text
andrew-portfolio/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    └── js/
        └── script.js
```

## Personalization notes

- The content describes current study and interests without claiming uncompleted projects or unearned skills.
- Add real project cards as projects are completed.
- Certificate names and dates are based on the information supplied for this portfolio.


## Projects section
The website includes a Projects section with clear status labels. Planned projects are examples of work to build next, not claims of completed experience. Update each card as you complete the work, and add links to repositories, reports, or demonstrations when they are ready.


## Profile photograph
The homepage portrait is stored at `assets/images/andrew-sheriff.webp`. Replace this file with an updated photograph using the same filename if you want to change it later.


## Visual experience
- Cinematic signal intro with a skip control; displayed once per browser tab session.
- Subtle animated starfield and signal streaks behind the content.
- Existing circular portrait and animated network communication illustration are retained.
- Responsive glass navigation and redesigned contact links.
- Motion respects the visitor's reduced-motion accessibility preference.

## Publish updates
After making changes, save files, commit them with GitHub Desktop, and push to the `main` branch. GitHub Pages will redeploy the site.

## Signal atmosphere and optional audio
- A deep-blue fixed starfield remains behind the page while visitors scroll; stars drift and twinkle, with occasional signal-like light streaks and subtle blue nebula movement.
- The opening animation uses a bright blue telecommunications waveform and expanding signal rings rather than a literal thunderbolt.
- A short synthetic signal-crackle effect is available from the intro's **Play signal sound** button. Audio is muted unless the visitor clicks that button, because browsers restrict sound autoplay.
- Section titles, content panels, and cards reveal gently as they enter view. Visitors who prefer reduced motion receive a simplified experience.
- The existing portrait, profile frame, network diagram, content, theme selector, and responsive layout are preserved.


## Content management (Pages CMS)

This portfolio uses Pages CMS to edit content stored in the `content/` JSON files. The `.pages.yml` file at the repository root defines the dashboard forms.

### Managed sections
- Profile & About
- Website Settings
- Contact & Social Links
- Areas of Interest
- Technical Skills
- Projects (including images, galleries, source/demo links and PDF documentation)
- Certificates (including certificate images, PDF files and verification links)
- Experience & Activities
- Learning Updates & Articles

### How publishing works
1. Open the connected repository in Pages CMS.
2. Select a content section and edit or add an entry.
3. Save. Pages CMS commits the edited JSON and uploaded media to the repository.
4. GitHub Pages rebuilds the static portfolio from the updated repository.

Uploads are stored in `assets/uploads/images/` and `assets/uploads/documents/`. Keep uploads appropriately sized; use an external video host for large video demonstrations and add the video URL to the project entry.

For local testing, run the site through VS Code Live Server so the browser can fetch the JSON files from `content/`.
