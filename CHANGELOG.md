# Changelog

Every released version of the Skutally Storefront Template, newest first.

To bring a release into your own store, run `pnpm sync` and follow what it
prints. Your branding is never touched: a release does not change the values
you committed in `app/brand.config.ts`.

## v1.0.0

The first release of the template in its current shape. Earlier numbers were
used while the template was still being built, and are not comparable to this
one — version numbering restarts here.

**Setting your store up**

- `pnpm quickstart` asks six questions: your company name, your logo, your
  favicon, a banner line, and your storefront key and signing secret. It works
  the rest out. The name your store deploys under on Cloudflare is your company
  name in lowercase with dashes for spaces, and the API address is taken from
  your environment, so neither is asked for.
- One logo, not two. Your store opens in dark mode, so that is the one it has to
  read on, and the same file is used on a light header until you set a separate
  one in `app/brand.config.ts`.
- Your credentials are checked against the live API **before** anything is
  written, so a wrong key is caught while it can still be fixed.

**Putting it online**

- Connect Cloudflare to your repository once, and every push to your
  `production` branch builds and deploys itself.
- The walkthrough, with a screenshot of every screen, is in the Skutally
  documentation: **Documentation → API Docs → Storefront REST → Deployment**.

**Storefront**

- Catalog with search, filters by make and model, and infinite scrolling that
  keeps its place when you come back from a product.
- Cart, checkout, card payment through North or Stripe, order history, saved
  addresses and saved cards.
- Payment links, so an order raised in the backoffice can be paid without
  signing in.
- Light and dark mode throughout, on your brand's colors.

**Fixes in this release**

- The quantity dropdown opens straight away however much stock a product has.
  It used to list every single unit, so a product with thousands in stock took
  several seconds to open. It now loads as you scroll, and you can type the
  number you want instead of scrolling to it.
- Sign in, create account and the code screen show your dark-mode logo on a
  dark page. They were showing the light one in both.
- A pickup or delivery address too long to fit can be read by tapping it on a
  phone, and reads as one tidy block rather than widely spaced lines.
- A payment link opened in a second browser or after signing in no longer
  refuses the payment for 24 hours.
- Sign-up could silently fail to render its reCAPTCHA on a slow connection,
  leaving a form that would not submit.
- Money reads the same everywhere: one weight for an amount, bold for the total,
  and figures that line up on their decimal point.
- On a phone: the cart no longer scrolls sideways on a long total, a cut-short
  product name can be read by tapping it, and the card form has room to breathe.
