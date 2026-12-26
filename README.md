# antonashraf.com

Portfolio of Anton Ashraf. GitHub Pages builds it from this repository, so there is nothing to install: edit a file on github.com, commit to `main`, and the site updates in a minute or two.

## Add a project

Create one file in `_projects/`, for example `_projects/my-project.md`. The file name becomes the address: `/projects/my-project/`. A full template is in `templates/project.md`.

```yaml
---
title: My project
year: 2026
type: Vision and AI
summary: One or two sentences on what it does and what you built.
repo: https://github.com/AntonAshraf/my-project
tech:
  Python: What Python does in this project
  OpenCV: What OpenCV does in this project
---

How it works, in Markdown.
```

It then appears by itself in the project list, the filters, the skill counts and the sitemap.

- `type` can be an existing group (Vision and AI, Robotics and hardware, Web and software, Mobile, Games and VR, Systems) or a new one.
- **Picture on the card:** put `my-project.webp` (900 x 600, same name as the file) in `assets/img/cards/`. Without one, the card shows an icon.
- `role`, `team`, `result` and `highlights` fill the quick facts. Add `award: true` if the result is a prize.
- `featured: 7` also shows it on the home page, in that position. It then needs an `image`, placed in `assets/img/`.
- `why` is one sentence on why the project matters.
- Buttons: `repo` (Code on GitHub), `app`, `design` and `download`, with `download_note` for its size. If the code is private, say so in `code_note`.
- Small links: `video`, `post` (LinkedIn post), `live` (website), `certificates` (titles from `_data/certificates.yml`) and `links` for anything else.
- **Preview on LinkedIn:** a `my-project.jpg` (1200 x 630) in `assets/img/share/` is the picture shown when the page is shared.
- `media` adds images or `.mp4` recordings, placed in `assets/media/`. `prints` shows sample output of a program.
- `won`, `steps` and `related` add a prize list, a step-by-step with short clips, and links to other projects. See `_projects/ducky-cart.md`.
- `demo` and `model` connect a project to an interactive demo or a 3D model (see below).

## Change anything else

| To change | Edit |
| --- | --- |
| Name, headline, About text, email, links, résumé PDF | `_data/profile.yml` |
| Jobs and leadership | `_data/experience.yml` |
| Competitions (their page, the home page and the résumé's text version) | `_data/awards.yml` |
| Skills | `_data/skills.yml` |
| The "At a glance" strip | `glance` in `_data/profile.yml` |
| Contributors, commits and languages on project pages | `_data/repos.yml` |
| Technology icons | `_data/icons.yml`, names from `assets/img/tech.svg` |
| Certificates | `_data/certificates.yml`, with the image in `assets/img/certs/` |
| Words in the opening film | `_includes/film.html` |
| Colors and layout | `assets/css/site.css` |

Each data file starts with a short note on its fields. A skill links to its projects when its name matches a name under `tech`.

## How it is made

- **Pages:** Jekyll templates in `_layouts/` and `_includes/`.
- **Opening film:** real-time 3D with three.js, in `assets/js/film/`. The aircraft, underwater robot and cart are built in code. It pauses off screen, lowers its resolution on slow devices, and becomes a still image for visitors who prefer reduced motion.
- **Demos:** one small file each in `assets/js/demos/`. They play by themselves until the visitor takes over, with matching markup in `_includes/demos/`. A project uses one through `demo: name`.
- **3D models to take apart:** `model:` in a project file picks the aircraft (`uav`), robot (`rov`), cart (`cart`) or circuit board (`pcb`) and lists its parts. See `_projects/rov-camera-streaming.md` for an example; the text of each part can be edited there.

To preview on your computer: `gem install jekyll -v 3.10.0`, then `jekyll serve`.

## Credits

[three.js](https://threejs.org) (MIT), [Bootstrap Icons](https://icons.getbootstrap.com) (MIT), [Simple Icons](https://simpleicons.org) (CC0) and the [Archivo](https://github.com/Omnibus-Type/Archivo) typeface (OFL).
