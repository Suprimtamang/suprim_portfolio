# Suprim Tamang — Portfolio

A claymation-led, scroll-driven portfolio built with React 19, TypeScript and Vite, deployed as static assets on Cloudflare Workers.

## Develop

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build into dist/
npm run lint      # oxlint
npx wrangler deploy   # publish dist/ to Cloudflare
```

## Configuration

`.env` holds `VITE_SITE_URL`, the public URL of the deployed site (no trailing slash). It feeds the canonical link, Open Graph / Twitter tags and JSON-LD in `index.html`. The build warns while it is still the placeholder.

## Structure

| Path | What it is |
| --- | --- |
| `src/components/ScrollytellingPortfolio.tsx` | The whole page: content data at the top (projects, milestones, endorsements), then sections. Edit copy here. |
| `src/components/LightSwitchOverlay.tsx` | The pull-cord intro overlay. |
| `src/lib/video.ts` | Primes scrub-only videos so they render on iOS Safari. |
| `src/hooks/useDialog.ts` | Focus trap, scroll lock and focus restore for overlays. |
| `public/media/` | Clay videos. `*-matte.mp4` are alpha mattes composited onto a canvas. |
| `public/img/` | WebP images. |

## Media pipeline

Videos that are scrubbed by scroll position need short keyframe intervals. They were encoded with:

```bash
# hero (desktop 720p and mobile 360p)
ffmpeg -i in.mp4 -c:v libx264 -pix_fmt yuv420p -an -movflags +faststart -tune animation \
  -vf scale=1280:720 -g 8 -keyint_min 8 -sc_threshold 0 -crf 25 public/media/clay-720.mp4
# character + matte pairs: same settings at 640x360 (-g 6 for scrubbed, -g 24 for looping)
```

Images: `magick in.png -resize 1600x\> -strip tmp.png && cwebp -q 80 tmp.png -o public/img/name.webp`.
