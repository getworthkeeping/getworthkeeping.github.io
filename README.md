# Worth Keeping

The essentials, retained.

Static site for GitHub Pages. No build step, no database.

## Files

- `index.html`: page structure
- `styles.css`: premium editorial design, light and dark, mobile first
- `app.js`: search, filters, collapsible chapters, rendering
- `data.json`: all content. This is the only file to edit for new reels.
- `favicon.svg`: gold ring on black

## Add a new reel

1. Add one object per content item to `items` in `data.json`, in the right `section`, with `title`, full `details`, `tags`, `sharedOn`, `creator`, and source `url`.
2. If the topic already exists, merge the new details and tags into that item instead of adding a duplicate.
3. Commit and push. GitHub Pages redeploys automatically.

Item shape:

```json
{
  "id": 17,
  "section": "Money",
  "title": "Example",
  "details": "Full details as shared in chat.",
  "tags": ["budgeting"],
  "sharedOn": "2026-12-13",
  "creator": "@example",
  "url": "https://www.instagram.com/reel/EXAMPLE/",
  "sortOrder": 3
}
```

## Publish on GitHub Pages

1. Create a GitHub repository, for example `worth-keeping`.
   - Public repo: GitHub Pages is free, anyone can view the site.
   - Private repo: GitHub Pages needs a paid plan.
2. Push these files to the repository root on the `main` branch.
3. In the repo, open Settings, then Pages.
4. Under Build and deployment, choose Deploy from a branch, branch `main`, folder `/ (root)`, then Save.
5. Wait for the Pages deployment, then open the URL GitHub shows, usually `https://<username>.github.io/worth-keeping/`.

## Run locally

```bash
cd worth-keeping-pages
python3 -m http.server 8000
```

Open http://localhost:8000 . Opening `index.html` as a `file://` page will not load `data.json` in most browsers.
