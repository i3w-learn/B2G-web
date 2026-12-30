# B2G website

The B2G site for i3w.ai. It reads as one story: a scroll-driven hero with a
3D "B2G", then four chapters (a department asks, we build, people use it, we
stay on call). The Projects sit in chapter 2 and the support flow in chapter 4.

## Run it

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Where things live

| File | What it holds |
|---|---|
| `app/content.ts` | Every word on the site. Edit projects, flow steps and the contact email here |
| `app/page.tsx` | The sections, in order |
| `app/globals.css` | Colours and the few custom styles |
| `components/Hero.tsx` | The pinned sky: day, dusk and night, clouds, hill |
| `components/LogoScene.tsx` | The 3D "B2G" (Three.js) |
| `components/Parallax.tsx` | Moves anything at its own speed while you scroll |
| `components/SmoothScroll.tsx` | Smooth scrolling and menu colour changes |

## Built with

Next.js, Three.js (React Three Fiber), GSAP ScrollTrigger, Lenis, Tailwind CSS.
