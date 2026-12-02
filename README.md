# Shruti Singh — Portfolio

Personal site of **Shruti Singh**, Backend & AI Engineer in Bengaluru. I build production LLM agents, RAG pipelines and secure multi-tenant backends.

**Live:** https://shruti8302.github.io/portfolio-shruti-singh/

## What's inside

- **Interactive agent trace.** The hero terminal streams an agent working a ticket through *diagnose → fix → validate*, then pauses so you can approve or reject the change: human-in-the-loop, in miniature.
- **Animated project diagrams.** Each project has a small live visual: an approval-gated agent flow, a RAG retrieval funnel, tenant-isolated secrets, and plain English turning into SQL.
- **A hidden terminal.** Press <kbd>`</kbd> anywhere on the site, or click <kbd>&gt;_</kbd> in the nav, and try `help`, `whoami`, `projects` or `sudo hire-me`.
- **Embedding-space background.** A canvas of drifting points that reacts to your cursor.
- **Light and dark themes**, with dark as the default.

## Built with

Plain **HTML, CSS and vanilla JavaScript**. No framework, no build step, no dependencies, no trackers.
Fonts: Bricolage Grotesque, DM Sans and JetBrains Mono (Google Fonts).

```
index.html    page content and structure
styles.css    design tokens, layout, themes, animations
script.js     interactions: canvas, trace demo, SQL demo, scroll effects, terminal
favicon.svg   site icon
.nojekyll     tells GitHub Pages to serve the files as-is
```

## Accessibility and performance

- Respects **prefers-reduced-motion**: animations switch off and every element shows in its final state.
- Semantic HTML with a skip link, visible focus styles and keyboard support, including Esc to close the terminal.
- Animations pause when off-screen or when the tab is hidden.
- Responsive from 320px phones up to wide desktops.

## Run locally

```bash
git clone https://github.com/shruti8302/portfolio-shruti-singh.git
cd portfolio-shruti-singh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

**GitHub Pages:** go to **Settings → Pages → Deploy from a branch**, then choose `main` and `/ (root)`.
**Vercel / Netlify:** import the repo with no build command and `/` as the output directory.

## Contact

- Email: shrutisingh8302@gmail.com
- LinkedIn: [linkedin.com/in/shr83](https://www.linkedin.com/in/shr83)

## License

The code is free to learn from and adapt. The personal content (text, project descriptions and branding) is © Shruti Singh; please don't reuse it as your own.
