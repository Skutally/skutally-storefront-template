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

**Keeping it up to date**

- `pnpm sync` brings the newest release into your store. `pnpm sync --list`
  shows every release, marks the ones you already have and the one you are on,
  and `pnpm sync --version v1.1.0` updates to exactly that release and no
  further — so you can take updates one step at a time.

**Storefront**

- Catalog with search, filters by make and model, and infinite scrolling that
  keeps its place when you come back from a product.
- Cart, checkout, card payment through North or Stripe, order history, saved
  addresses and saved cards.
- Payment links, so an order raised in the backoffice can be paid without
  signing in.
- Light and dark mode throughout, on your brand's colors.

**Fixes in this release**

- A typo in a `pnpm quickstart` answer can be corrected: backspace and the
  arrow keys now edit the line instead of leaving the old characters on screen.
- `pnpm sync` follows a release tag that was published again, instead of
  refusing to fetch with a message that blamed the connection.
- `pnpm quickstart` fills the storefront API address in for you, so a fresh
  store reaches the credential check with nothing extra to type.
- The card fields at checkout no longer show two stray vertical lines down
  their sides when the form takes keyboard focus.
- The store starts clean: it opts into React Router's next-version behavior
  ahead of time, so startup no longer prints upgrade warnings.
- The cart on a phone uses the same spacing as the product listing: the
  items sit on the same left line as the Shipping/Pickup box, with less dead
  air inside each row and between them.
- A long promotion name stays on its own line instead of spilling over the
  add-to-cart controls, and can be read in full by tapping it on a phone.
- Opening the make, model, year or any other filter puts the cursor straight in
  its search box, so on a phone the keyboard comes up by itself.
- On a phone the products page fits more in: an even rhythm between the search
  box, the filters and the cards, a smaller page heading, and tighter card
  corners — so the first products appear higher on the screen.
- The minus, quantity and plus controls on a card are the same height as the
  Add to Cart button they replace, so nothing jumps when an item goes in.
- A discounted price with four figures no longer loses its last digit on a
  phone.
- Related products on a product page use the same layout as the main catalog;
  they had slightly different widths and gaps.
- A store with a separate dark-mode logo now shows it in the phone header too,
  which was showing the light one on a dark bar.
- The bottom navigation sits tighter to the bottom edge and shows a visible
  response when tapped.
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
