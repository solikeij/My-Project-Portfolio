# keij — King James De Matta

A responsive, one-page personal portfolio inspired by the industrial frames and collectible cards in the supplied Zenless Zone Zero reference. Built in plain HTML, CSS, and JavaScript with no build step or external runtime dependencies.

## Run locally

Open `dist/index.html` directly in a browser, or run `node server.mjs` from this folder and visit http://127.0.0.1:4173 (recommended for live camera access and video byte-range seeking).

## Project structure

```text
keij/
├── server.mjs                      # Local static preview server with byte-range video support
├── README.md
└── dist/
    ├── index.html                  # Main one-page portfolio markup
    ├── projects.html               # Legacy URL redirect to index.html#projects
    ├── assets/                     # Bundled fonts, icons, photos, video, and certificates
    ├── css/
    │   ├── main.css                # Master stylesheet entry point (imports in cascade order)
    │   ├── base/
    │   │   ├── fonts.css           # Self-hosted Barlow, Barlow Condensed, and Space Mono
    │   │   ├── tokens.css          # Palette, typography, radii, and easing custom properties
    │   │   └── reset.css           # Resets, focus-visible styles, and shared heading defaults
    │   ├── layout/
    │   │   ├── shell.css           # Machine frame, header, navigation, motion switch, dividers
    │   │   └── footer.css          # Contact footer, social links, and email block
    │   ├── components/
    │   │   ├── buttons.css         # Tactile buttons, screws, corner brackets, and pagers
    │   │   ├── cursor.css          # Custom industrial reticle cursor & click signal pulse
    │   │   ├── dialogs.css         # Shared modal chrome
    │   │   ├── motion.css          # Keyframes, ambient animations, and reduced-motion rules
    │   │   └── opening.css         # Full-screen opening title sequence
    │   └── sections/
    │       ├── hero.css            # Hero housing, hardware tab, portrait, and sticker
    │       ├── about.css           # About bio, badges, studio row, and 3D flip cards
    │       ├── pixel-camera.css    # 8-bit Pixel Camera studio & Local Storage archive
    │       ├── video.css           # Work callout & video showcase
    │       ├── toolkit.css         # Tech stack grid & filters
    │       ├── projects.css        # Project cards, filters, and screenshot gallery dialog
    │       └── certificates.css    # Certificates grid & lightbox preview
    └── js/
        ├── main.js                 # Application entry point wiring all features
        ├── core/
        │   ├── dom.js              # DOM helpers, orientation detection, and pointer motion
        │   ├── url.js              # Safe web & media URL validation
        │   ├── storage.js          # Safe localStorage helpers
        │   ├── motion.js           # Motion toggle, OS reduced-motion sync, and WAAPI wrapper
        │   ├── dialog.js           # Shared accessible <dialog> controller
        │   └── pager.js            # Shared pagination bar for toolkit, projects, certificates
        ├── data/
        │   ├── content.js          # Editable videos, projects, and certificates content
        │   ├── tools.js            # 37 tools & technologies data
        │   └── camera-palettes.js  # Pixel art camera palettes, resolutions, and Bayer matrix
        └── features/
            ├── opening.js          # Opening sequence controller
            ├── cursor.js           # Tactical reticle custom cursor
            ├── navigation.js       # Rolling nav labels & scroll-spy active links
            ├── hero.js             # Hero entrance, text decoder scramble, and photo parallax
            ├── reveals.js          # IntersectionObserver scroll reveals
            ├── identity-cards.js   # 3D card flip & pointer tilt
            ├── pixel-camera.js     # Real-time ordered-dither pixel art camera & local archive
            ├── video-showcase.js   # Featured video player & playback status
            ├── toolkit.js          # Filterable, paginated tech stack gallery
            ├── projects.js         # Filterable, paginated projects & screenshot modal
            └── certificates.js     # Paginated certificates & lightbox modal
```

## Key features

- **Pixel Art Camera Studio (`#about`)**: Live webcam or uploaded photo rendered in real time through a 4×4 Bayer ordered-dithering pixel art engine with six color tone palettes (`KEIJ BLUE`, `GAMEBOY`, `CYBER CRT`, `AMBER`, `NOIR B&W`, `8-BIT RGB`) and adjustable pixel resolution (`FINE`, `MED`, `CHUNKY`). Chosen tone/settings and up to 6 captured pixel-art snapshots persist automatically in `localStorage`, with one-click preview, crisp upscaled PNG download, and individual/bulk clearing.
- **Custom Tactical Reticle Cursor**: Matches the portfolio's industrial corner-bracket design with an instant precision diamond core, spring-lagged 4-corner reticle, contextual `Space Mono` hover badges (`FLIP ↶`, `INSPECT ↗`, `SNAP ◉`, etc.), and click signal pulse ripples. Automatically disables on touch devices and switches to a static themed crosshair when `MOTION OFF` or OS reduced motion is active.
- **Accessibility & Motion Controls**: Animations follow the OS `prefers-reduced-motion` preference by default, with an explicit header toggle persisted in `localStorage`. Motion pauses automatically in hidden tabs. Identity cards support mouse, touch, Enter, Space, and Escape.

## Edit content

- **Video showcase**: Edit `videos` in `dist/js/data/content.js` and place replacement MP4/WebM files in `dist/assets/video/`.
- **Projects**: Edit `projects` in `dist/js/data/content.js`. Categories are `Website`, `Application`, or `Design`.
- **Certificates**: Edit `certificates` in `dist/js/data/content.js` and place images under `dist/assets/Certifications/`.
- **Tech stack**: Edit `items` in `dist/js/data/tools.js`.
- **Camera color tones**: Edit `palettes` in `dist/js/data/camera-palettes.js`.
