# charles-portfolio

Hugo portfolio site. Cards over an animated full-page canvas background (`assets/js/background.js`),
styles in `assets/css/main.css`. Colour pairs are checked against WCAG 2.1 AA; the background has a
pause button and starts paused under `prefers-reduced-motion`.

`samples/` holds standalone effect prototypes (open the HTML directly); they are not part of the build.

```sh
hugo server        # preview at http://localhost:1313
hugo server -D     # include drafts
```

Projects are `content/projects/*.md`. Add `repo:` to a project's front matter to link its
source (only public repos — private ones would 404 for visitors).

## Sensitive-info check

`scripts/check_sensitive.py` blocks contact details, keys, private IPs, GPS-tagged images and private terms. It runs in the deploy workflow (source and built site) and in local git hooks; enable those after cloning with `git config core.hooksPath scripts/hooks`. Private terms live in the untracked `sensitive-terms.local` and the `SENSITIVE_TERMS` repo secret.
