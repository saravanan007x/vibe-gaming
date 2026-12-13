# Vibe Gaming

A React and TypeScript site for a gaming entertainment center. Vite builds the site as static files.

## Local development

```sh
npm ci
npm run dev
```

Run `npm run lint` and `npm run build` to check the project. Use `npm run preview` to serve the production output locally.

## Venue information

The site works without venue contact information. In that state, the session form prepares a draft the visitor can copy or download. Draft contents stay in the current page unless the visitor takes an explicit sharing action.

For verified contact and social links, set any of the following variables in `.env.local` and rebuild.

```dotenv
VITE_BOOKING_EMAIL=
VITE_INSTAGRAM_URL=
VITE_DISCORD_URL=
```

A configured email adds an option to open the draft in the visitor's email client. The website does not transmit the form or confirm a reservation. Prices, address, phone number and hours require venue-supplied information. Photography is illustrative. Source links and licenses are listed in [asset credits](public/asset-credits.html).

The hero loads an optimized CC BY 4.0 DualSense GLB, with the original creator, adaptation and changes listed in the asset credits. Reduced-motion users, data-saver devices and browsers without WebGL receive a static render of the same model.

The PC and PlayStation titles in `src/gameMenu.ts` are featured examples. The menu links to official game listings and uses their published artwork and gameplay screenshots. Venue availability requires confirmation.
