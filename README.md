# AquilaEdge AI website

Static marketing site for AquilaEdge AI: automated visual inspection, counting and data annotation services. Plain HTML, CSS and JavaScript, with no build step.

## Structure

```
public/                 deployable site root
  index.html            home: all three services, inspection/counting demos
  data-annotation.html  data annotation service page
  404.html
  assets/css/style.css
  assets/js/main.js        nav, reveal, tabs, contact form (WhatsApp / email)
  assets/js/hero-feed.js   hero inspection camera animation
  assets/js/scenes.js      use-case tab animations
  assets/js/annotate.js    labeling tool demo animation
  favicon.svg, site.webmanifest, robots.txt, sitemap.xml
netlify.toml            Netlify config
vercel.json             Vercel config
Dockerfile, nginx.conf  self-hosting on any VPS
```

## Run locally

Requires Node.js. The site uses root-relative paths (`/assets/...`) and clean URLs (`/data-annotation`), so serve it over HTTP rather than opening the file directly.

```
npm start
```

Then open http://localhost:3000.

## Deploy

**Netlify:** connect the repo (or drag the `public` folder into the Netlify dashboard). `netlify.toml` sets the publish directory.

**Vercel:** import the repo, framework preset "Other". `vercel.json` sets the output directory and clean URLs.

**Cloudflare Pages:** build command empty, output directory `public`.

**VPS / Docker:**

```
docker build -t aquilaedge-web .
docker run -d -p 80:80 --name aquilaedge-web aquilaedge-web
```

## Before going live

- Replace `https://aquilaedge.ai` with your real domain in both HTML files (`canonical`, `og:url`, JSON-LD), `robots.txt` and `sitemap.xml`.
- The WhatsApp number and contact email are set at the top of `public/assets/js/main.js`.
