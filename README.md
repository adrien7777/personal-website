# personal site

A small Next.js personal website. Minimal, monospace accents, numbered sections, light/dark theme.

## Run it

```
npm install
npm run dev      # open http://localhost:3000
```

## Where to edit

| I want to change…              | Edit this file                  |
| ------------------------------ | ------------------------------- |
| name, links, about, experience | `content/site.ts` (top half)    |
| projects                       | `content/site.ts` (`projects`)  |
| colors / dark theme            | `app/globals.css` (top)         |
| page layout / section order    | `app/page.tsx`                  |
| header / nav                   | `app/components/Header.tsx`     |
| a project's own page layout    | `app/projects/[slug]/page.tsx`  |

Images and files (e.g. `resume.pdf`, `projects/robot.jpg`) go in `public/`.

## Deploy on Vercel

1. Push this folder to a new GitHub repo.
2. Go to vercel.com → sign in with GitHub → **Add New… → Project** → import the repo.
3. Leave every setting on its default (Vercel detects Next.js) and click **Deploy**.

You get a `your-site.vercel.app` URL. After that, every `git push` to `main`
redeploys automatically, and pushes to other branches get their own preview URL.
To use your own domain: Project → Settings → Domains.

Check it builds before pushing with `npm run build`.
