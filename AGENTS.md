# Hidro-Tan

Reply in Serbian using the Latin alphabet. Keep responses brief and direct. When the user asks about code, answer the question. When they request a change, implement it and verify the result.

## Components

- Use Astro, TypeScript, and Tailwind CSS 4. Check `src/components/` before adding a component. Keep shared components in `src/components/shared/` and group page-specific components by page under `src/components/`.
- Use simple, explicit props. Pass separately styled text fragments as separate props. For statistics, use `value={15} suffix="+"`. Omit the optional `suffix` when unnecessary. Avoid regular expressions and parsing display text when you control the input.

## Styling and typography

- Use 200ms for all transitions except `HeroCard` hover transitions, which use `motion-safe:duration-300` for the background, text, suffix, and icon. Use Tailwind’s `transition` or a property-specific transition utility. They inherit the equivalent of `duration-200` from `--default-transition-duration` in `src/styles/styles.css`. Keep reduced-motion preferences intact.
- Reuse the colors and typography defined in `@theme` in `src/styles/styles.css`. Define new reusable values there.
- Use `text-lead` for introductory text below headings, `text-body` for paragraphs, and `text-caption` for short descriptions. Use `text-muted` for secondary text on light backgrounds.
- When the user provides a visual reference, match its proportions, spacing, and hierarchy while following the user's placement instructions. Adapt the layout for mobile screens.

## Images and icons

- Look for suitable assets in `public/` first. Use `Image` from `astro:assets` for images and SVG illustrations. Set appropriate `width`, `height`, and `alt` attributes. Use `alt=""` for decorative images. Reference files in `public/` from the site root, as in `/icons/stats/dam.svg`.
- Use Lucide icons from `@iconify-json/lucide` for the interface. Set `aria-hidden="true"` on decorative inline SVG icons alongside text.

## Buttons and navigation

- Use `src/components/shared/button.astro` for calls to action. Pass `type="anchor"` and `href` for links. Use a button for actions. The optional `icon` prop accepts a Lucide icon name. Use `phone` for Contact in the hero and both navigation menus, and `award` for References.
- Keep common styles in the `Button` component. Preserve `shadow-md`, `active:scale-95`, and the transition. For `ghost` and `ghostDark`, use `outline-2` instead of a border and keep keyboard focus visible.
- Use paths and translations from `src/i18n/routes.ts` and `src/i18n/navigation.ts`. Normalize trailing slashes before comparing the current path with a link's path. Set `aria-current="page"` on the active link.
- On desktop, keep the active link underlined when the pointer moves away. On mobile, keep its background highlighted. When changing navigation, check both layouts before and after scrolling.

## Hero section

- Center the three `HeroCard` components with the dam, transmission tower, and medal illustrations in a row near the bottom of the hero. Leave `5svh` of space below them. Stack them vertically on narrow screens. Keep the content clear of the fixed navigation.

## Verification

After code changes, run `npm run build` and `git diff --check`. For visual changes, check desktop and mobile layouts in a browser when available. Report what you verified and what remains unverified.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using images and SVGs](https://docs.astro.build/en/guides/images/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
