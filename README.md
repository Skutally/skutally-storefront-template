# Skutally Storefront Template

An open-source, production-ready web storefront powered by the Skutally Storefront REST API.

Copy it, brand it, and deploy it as your own store. Or read it as a reference for building your own. It reads all product, cart, checkout and order data through the signed Skutally Storefront REST API and ships no business logic of its own — everything comes from your Skutally backoffice.

Built with React Router 7 (SSR), TypeScript and Tailwind CSS. MIT licensed.

**From nothing to a live store is four steps and about twenty minutes:**

| | | |
|---|---|---|
| **1** | [Set it up](#1-set-it-up) | one command asks for your brand and credentials |
| **2** | [Check it locally](#2-check-it-locally) | your catalog, your logo, on your machine |
| **3** | [Deploy to Cloudflare](#3-deploy-to-cloudflare) | your own account, your own domain |
| **4** | [Go live](#4-go-live) | the checklist before you tell customers |

---

## What you get

A web storefront connected to your Skutally account. It:

- reads your product catalog from all your store locations
- lets shoppers browse, search, add to a cart and check out
- sees inventory across your locations and ships from wherever stock is
- tracks orders with live status updates

This is **one way** to build a shopping experience on Skutally. You can also read the code to learn the API patterns and build your own, or lift the API client and components into a site you already have.

---

## Before you start

**1. Install the tools.** Node 24 or later, then `corepack enable` to get pnpm.

**2. Create a storefront in the backoffice.** In Skutally, open **Settings → Storefront Settings → Storefronts** and choose **New storefront**.

| Field | What to put |
|---|---|
| **Internal name** | A label to tell your storefronts apart, like `Web` or `iOS app`. Shoppers never see it |
| **Type** | `Web` for this storefront. A web storefront can restrict its key to its servers' addresses; an app cannot |
| **Storefront URL** | Where shoppers reach this store. Payment links and order emails are built from it, so a wrong value sends customers nowhere |
| **IP allowlist** | Leave `Off` for now. You turn it on in [Go live](#4-go-live) |

**Copy the API key and signing secret immediately** — the secret is shown once, right after you create the storefront. Keep them in a password manager. If you lose the secret, **Regenerate keys** issues a new pair and the old pair stops working at once.

> **Use the key from this screen, not the one on Settings → Storefront Settings → General.** That page also shows a "Storefront API key" and signing secret, but those are account level and the Storefront REST API answers `401 unauthorized` to them on every call. You need the per storefront pair.

Give each store its own storefront and its own key, so one leaking never affects another.

**3. Make your own copy of this repository.** Click **Use this template → Create a new repository**, pick your own account as the owner, and set it to **Private**. Then clone it:

```bash
git clone https://github.com/<your-account>/<your-repo>.git
cd <your-repo>
```

> **Use the template button, not Fork.** On GitHub a fork of a public repository is always public, and its visibility cannot be changed afterwards — so forking this would publish your store's branding and configuration. A copy made from the template can be private, belongs only to you, and has its own history from the first commit. You still get our later improvements through [`pnpm sync`](#updating-your-storefront), which works from published releases and needs no link to this repository.

---

## 1. Set it up

```bash
pnpm quickstart
```

One command. It asks for your brand and credentials, checks them with a live API call **before writing anything**, then installs, configures and starts your store.

**What it asks for:**

| | Asks | Hides typing | Example |
|---|---|---|---|
| 1 | Your company name | | Acme Auto Parts |
| 2 | Your logo (SVG or PNG) | | `~/Desktop/logo.png` |
| 3 | Favicon (SVG, PNG or ICO) | | `~/Desktop/favicon.ico` |
| 4 | Banner text above the header, or `none` | | Free shipping over $50 |
| 5 | Storefront API key | **yes** | *(hidden)* |
| 6 | Storefront signing secret | **yes** | *(hidden)* |

Your store opens in **dark mode**, so pick a logo that reads on a dark header; the
same one is used on a light header until you set a separate one in `app/brand.config.ts`.

Two things it does **not** ask, because it already knows them: the name your store
deploys under on Cloudflare — your company name in lowercase with dashes for spaces,
so Acme Auto Parts becomes `acme-auto-parts` — and the API address, which is the
same for everyone. If that address ever fails to answer, it asks then.

**What it writes:**

- `app/brand.config.ts` — your name, colors, banner, and the paths to your logo and favicon
- `public/brand/` — copies of your logo and favicon
- `wrangler.jsonc` — your Worker name, so your first deploy goes to your own address and not over somebody else's
- `.env` — your credentials and a generated `SESSION_SECRET`, readable only by you and never committed
- a `production` branch — your store's changes live here, so `main` stays clean for pulling updates

Colors are not asked for. Your store starts on a palette that reads well in light and dark mode; change it whenever you like — see [Changing your brand later](#changing-your-brand-later).

Run `pnpm quickstart` again any time to change your branding or credentials. Press Enter on a question to keep what you have. `pnpm quickstart --help` lists the flags.

> **Keep your secrets off-screen.** The key and signing secret are typed into the script and saved only in `.env`. Never paste them into a chat, an issue, or an AI assistant. If you use Claude Code or Cursor, the `/quickstart` command helps with the parts an AI can safely help with — logos, colors, error messages — and leaves the secrets to you.

<details>
<summary><b>Prefer to set it up by hand?</b></summary>

```bash
pnpm install
cp .env.example .env     # then fill it in, below
pnpm dev                 # http://localhost:5173
```

Fill in `.env`:

| Variable | Required | What it is |
|---|---|---|
| `SKUTALLY_REST_API_URL` | yes | Base URL up to the version. Skutally gives you the address for your account |
| `SKUTALLY_REST_API_VERSION` | no | Defaults to `v1` |
| `SKUTALLY_API_KEY` | yes | Your storefront's API key |
| `SKUTALLY_API_SECRET_KEY` | yes | Your storefront's signing secret. **Server side only, never expose it** |
| `SESSION_SECRET` | yes | 32+ characters. `openssl rand -base64 32` |

Optional, only if you use them:

| Variable | Needed for |
|---|---|
| `VITE_GOOGLE_MAPS_API_KEY` | Address autocomplete and the checkout map |
| `GOOGLE_RECAPTCHA_SECRET_KEY`, `VITE_GOOGLE_RECAPTCHA_SITE_KEY` | Sign-up protection. See [Setting up reCAPTCHA](docs/recaptcha-setup.md) |
| `VITE_INTERCOM_APP_ID`, `INTERCOM_IDENTITY_SECRET` | The Intercom support widget. The secret signs the signed-in shopper's identity |

Card payments need no key here. Which processor a store uses — and the Stripe publishable key when it is Stripe — comes from the API with the rest of your store settings.

Then set your brand in `app/brand.config.ts` and copy your logo and favicon into `public/brand/`, as described in [Changing your brand later](#changing-your-brand-later).

</details>

### How it trades, as opposed to how it looks

`app/general.config.ts`:

```ts
export const general: GeneralDefinition = {
  shippingEnabled: true,
};
```

| Setting | What it does |
|---|---|
| `shippingEnabled` | Whether the storefront offers shipping at checkout. `false` makes every order pick-up. Whether a particular cart *can* ship still comes from the API |

Nothing to set in the environment and nothing in the backoffice: the API serves no store-level shipping flag. Like your branding, this is committed — one store per copy of the code.

---

## 2. Check it locally

Your store is already running at **http://localhost:5173**. Open it and walk it the way a customer would:

1. Products load, and search returns results
2. A product page shows the right price and availability
3. Adding to the cart gives the right total
4. You can sign in with your own email

A fresh copy, before you brand it, deliberately renders as **Your Company Name** with a placeholder logo. It works end to end before it is yours, and visibly asks to be customized.

If something is wrong, see [Troubleshooting](#troubleshooting).

---

## 3. Deploy to Cloudflare

Your storefront runs as a **Cloudflare Worker** on your own Cloudflare account. The free plan is enough to start.

You connect Cloudflare to your repository **once**. After that, every push to your `production` branch builds and deploys itself — there is nothing to run from your machine.

> ### 📖 How to do it: the Skutally documentation
>
> Sign in to your Skutally backoffice and open
> **Documentation → API Docs → Storefront REST → Deployment**.
>
> It walks through the whole thing with a screenshot of every screen: connecting
> your repository, the build settings, which branch to build, and where your
> credentials go in the Cloudflare dashboard.

---

## 4. Go live

| Check | Why |
|---|---|
| This deployment has its own storefront in the backoffice | A key identifies one storefront, so a leak is scoped to one |
| Its key and secret are set on the Worker, not committed | The secret signs every request |
| The store does not say **Your Company Name** | Your brand is set in `app/brand.config.ts` |
| **Storefront URL** is filled in on this storefront | Payment links and order emails are built from it |
| `SESSION_SECRET` is a real secret | Not the example value |
| You have placed one real test order | And seen it arrive in the backoffice |
| The IP allowlist is on **Enforce**, with this server listed | See below |

**Locking the key to your servers.** Each storefront carries its own IP allowlist, on the same screen as its keys. A web storefront calls the API from your servers, so their addresses are the only ones that ever need to work.

| Mode | What it does |
|---|---|
| `Off` | Any address may use the key |
| `Report only` | Unlisted addresses are logged and still allowed |
| `Enforce` | Unlisted addresses are refused with `ip_not_allowed` |

Start on **Report only**, check your logs for a day, then switch to **Enforce** once the list matches what you see. Going straight to Enforce takes the storefront down if you missed an address. Leave it `Off` for an app storefront — phones have no fixed address.

---

## Changing your brand later

Your store's whole look lives in one file, `app/brand.config.ts`:

```ts
export const brand: BrandDefinition = {
  name: "Your Company Name",
  logo: "/brand/logo.svg",
  logoDark: "/brand/logo-dark.svg", // null to use one logo in both modes
  favicon: "/brand/favicon.svg",
  colors: {
    light: { primary: "#1a5c57", secondary: "#696969" },
    dark: { primary: "#f5c518", secondary: "#94A3B8" },
  },
  topBanner: "Free shipping on orders over $50", // null hides the banner
};
```

| | |
|---|---|
| **name** | The browser tab, your SEO tags, and anywhere there is no logo to show |
| **colors** | `primary` colors buttons, links and highlights; `secondary` colors muted accents and disabled states. One pair per theme mode |
| **topBanner** | Plain text, shown exactly as typed. HTML tags are not interpreted. `null` hides it |
| **logo / logoDark / favicon** | Paths into `public/brand/`. `logoDark` is for a logo that is hard to read on a dark header |

Pick colors that carry on their background: darker ones for light mode, brighter ones for dark mode, at least 4.5:1 either way.

To change the images, replace the files in `public/brand/` and point these paths at them. See [`public/brand/README.md`](public/brand/README.md) for sizes, formats and design notes.

Edits to `app/brand.config.ts` show up instantly while `pnpm dev` is running. Image changes need a browser refresh. When you are happy:

```bash
git add app/brand.config.ts public/brand
git commit -m "Brand the store as <your storefront name>"
git push
```

Pushing to `production` is the deploy: Cloudflare builds it for you.

One store per copy of this code: the branding is committed, so a second store means a second repository with its own `app/brand.config.ts`.

---

## Updating your storefront

We ship improvements as numbered [releases](https://github.com/Skutally/skutally-storefront-template/releases). Each one says what changed. To bring the latest into your store:

```bash
pnpm sync
```

It fetches the newest release, merges it into an `update/v1.2.0` branch, and tells you what to do next: push the branch, open a pull request into your own `production`, review, merge, deploy.

```
this template:   v1.1.0 ──── v1.2.0            (our releases)
                                │ pnpm sync
your repo:   production ── update/v1.2.0 ──PR──▶ production
```

**Your branding is never touched** — a release does not change the values you committed in `app/brand.config.ts`. If a release does change a file you customized, the script lists the conflicts and how to resolve or back out.

You do not have to jump straight to the newest release. `pnpm sync --list` shows every release, marks the ones you already have and the one you are on. `pnpm sync --version v1.1.0` updates to exactly that release and no further — useful when you want to take updates one step at a time.

---

## Commands

```bash
pnpm quickstart  # first-time setup: branch, branding, .env, start
pnpm sync        # pull a released template update into an update branch (--list, --version <tag>)
pnpm dev         # dev server with HMR, port 5173
pnpm build       # production build
pnpm preview     # build, then serve it locally
pnpm deploy      # build, then wrangler deploy
pnpm typecheck   # wrangler types + React Router typegen + tsc
pnpm cf-typegen  # regenerate worker-configuration.d.ts on its own
```

Port 5173 busy means a previous dev server is still running: `lsof -ti:5173 | xargs kill`, then start again rather than letting Vite drift to 5174.

---

## Troubleshooting

| What you see | What it is |
|---|---|
| Everything answers 401 | The key is unknown, archived or regenerated — or it is the account-level key from **Storefront Settings → General** rather than the per storefront one |
| `invalid_signature` | Wrong signing secret, or a proxy rewrote the path. The path is part of what is signed |
| `ip_not_allowed` | This storefront is on **Enforce** and this server is not on its list |
| The store says "Your Company Name" | It is running unbranded. Run `pnpm quickstart`, then deploy again |
| The store works but shows no products, or fewer than you expect | Normal on a new account: products appear here one by one as you publish them. In the backoffice, open a product and tick **Publish to skutally storefront**, or select several on the Products list and publish them in one bulk edit |
| Payment links point nowhere | **Storefront URL** is blank on this storefront |
| Products do not load once deployed | `SKUTALLY_REST_API_URL` is missing or wrong in the Cloudflare dashboard |
| Works locally, not once deployed | A value is in `.env` but not in the Cloudflare dashboard |
| Your change is not live | The push went to a branch that is not the production branch, or the build failed. Check **Deployments** in the Cloudflare dashboard |

---

## License

The code is released under the [MIT License](LICENSE), copyright Skutally. Use it, change it, and run it for your own store, including commercially. You do not have to publish your changes.

It does not cover **access to the Skutally API**. This is the front end only: everything it shows comes through the Storefront REST API, which needs a Skutally account and your own storefront key and secret. Those are covered by your agreement with Skutally. The code being MIT does not by itself entitle anyone to use the API.

Nor does it cover the Skutally name and logo, which are trademarks — see [TRADEMARK.md](TRADEMARK.md). Nothing in this template carries them: it ships with placeholder artwork and the name "Your Company Name".

Contributions back to this repository are accepted under the MIT License as well — see [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem, see [SECURITY.md](SECURITY.md).
