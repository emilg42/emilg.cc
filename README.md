# emilg.cc

Personal portfolio, built as a static [Astro](https://astro.build) site and deployed to GitHub Pages.

## Commands

| Command              | Action                                                          |
| -------------------- | --------------------------------------------------------------- |
| `npm install`        | Install dependencies                                            |
| `npm run dev`        | Start the dev server at `localhost:4321`                        |
| `npm run new "Name"` | Add a project, as a draft                                       |
| `npm run photos`     | Make photos ready for the site (remove places, convert, shrink) |
| `npm run build`      | Build the site to `dist/`                                       |
| `npm run preview`    | Serve the build locally                                         |
| `npm run demo`       | Open design proposals side by side                              |

## Projects

Every project is a folder in `src/content/projects/`: the text in `index.md`, its pictures next to it. The folder's name
is the address.

1. `npm run new "Pan/Tilt Camera Head"` makes the folder and a text to start with, as a draft
2. Write the text and add the pictures; `npm run dev` shows drafts too
3. `npm run photos` removes the place from photos, makes JPEGs of HEIC and shrinks what is larger than 2400px. Run it
   before the first commit: what is in the history of a public repository stays there. The originals are kept in
   `originals/`, which is not in git
4. Take out `draft: true` and push

The facts on top of `index.md`:

| Field                   | What it does                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| `title`, `description`  | Always needed                                                                             |
| `date`                  | Always needed: `2019`, `2019-09` or `2019-09-14`                                          |
| `tags`                  | The filters on the projects page: `[C, Robotics]`                                         |
| `featured`              | `true` puts it on the start page, newest first; a number is its place there               |
| `cover`                 | Its picture there: `./cover.jpg`, or one per theme: `{ dark: ./a.webp, light: ./b.webp }` |
| `repo`, `lang`, `stars` | Left out if there are none                                                                |
| `draft`                 | `true` only shows it in `npm run dev`                                                     |

A mistake in there stops the build, a featured project without a picture too, and a photo that says where it was taken.

What a text can have besides plain Markdown:

```md
![What it shows](./a.jpg "A caption")

![Side by side](./a.jpg) ![and equally high](./b.jpg)

![One picture](./a-dark.png) ![with a file per theme](./a-light.png)

![A video, as MP4 next to the text](./a.mp4 "It plays without sound while it is in view")

> [!NOTE]
> As on GitHub, also TIP, IMPORTANT, WARNING and CAUTION.
```

A quote on the very first line of a text is set larger, with who said it small below:

```md
> The quote.
>
> Who said it, _where_
```

A screen recording becomes such an MP4, without sound and without where and when it was made, with
`ffmpeg -i a.mov -c:v libx264 -crf 24 -movflags +faststart -an -map_metadata -1 a.mp4`.

The same text in German goes into `index.de.md` next to `index.md`, with its own `description` on top (and `title`, if
it is not the same). The language key in the header then switches between the two.

## Structure

```
src/
├── assets/      images and SVG icons (imported, optimized at build time)
├── components/  page sections
├── content/     projects and legal pages, in Markdown
├── layouts/     page shell: head, theme colors, global styles
├── lib/         helpers for projects, Markdown, photos and animations
└── pages/       routes (index.astro → /)
public/          served as-is (fonts, favicons)
scripts/         npm run new and npm run photos
demo/            design proposals, never built or deployed (npm run demo)
```

## Deployment

Every push to `main` builds and deploys the site via [.github/workflows/deploy.yml](.github/workflows/deploy.yml).
In the repository settings, set **Pages → Source** to **GitHub Actions** and add the custom domain there.

The street and postcode in the imprint are not in this repository. The build takes them from `IMPRINT_STREET` and
`IMPRINT_POSTCODE`, on GitHub from the repository secrets of these names, locally from a `.env` file, and stops if
one is missing.
