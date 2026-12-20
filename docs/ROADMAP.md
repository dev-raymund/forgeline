# FORGELINE roadmap

Single-business international store for curated everyday essentials.
Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Vercel.

**Last updated:** 2026-11-14
**Working branch:** `phase-1/storefront-foundation` (the latest commit is in the session log and `git log`). A visual redesign is parked on `design/shadow-board`.

## Status at a glance

| Phase | Scope | Status |
| --- | --- | --- |
| Foundation (done) | Storefront pages, client cart, typed demo catalog, SEO and indexing switch, visual redesign | Done |
| A | Finish the visual storefront (editorial photography) | Done |
| Design pass | "The Shadow Board" redesign | Parked on `design/shadow-board` at the owner's request; not merged |
| B | Business decisions: market, supplier, products, margins | In progress: items 1–3 delivered; supplier inquiries sent 2026-11-17; TeemDrop and CJdropshipping have replied (TeemDrop has confirmed its contracting company in writing; CJdropshipping hasn't); HyperSKU pending; items 4 and 5 delivered: shortlist approved (D5), margin model ready; prices (D6) open |
| C | Real catalog | Not started (needs B) |
| D | Commerce backend (hosted checkout, orders, webhooks, email) | Not started (needs B, C) |
| E | Policies and trust pages | Not started (needs B, D) |
| F | Launch readiness and launch sequence | Not started (needs C–E) |
| G | After launch operations | Not started |

## Repository and deployment facts (verified 2026-11-14)

- `main` is at `79b6d85`: the merge of PR #1, which contains only the first Phase 1 commit (`bacfd99`). It predates the robots, noindex and `INDEXING_ENABLED` safeguards.
- The production deployment (`forgeline-sigma.vercel.app`) is behind Vercel Authentication, so it is not publicly reachable or crawlable.
- Indexing is off by design (`lib/seo.ts`). It must stay off until the launch step in Phase F.
- `public/images/` holds all editorial images: the hero, five collections and the brand section. Product images remain placeholders until Phase C.

---

## Phase A: Finish the visual storefront

Status: **Done.**

- [x] Confirm the seven image files are in `~/Downloads`
- [x] Inspect each at full size with 2× zooms of risky regions
  - Pass: Hero, Home, Tech, Active, Tools
  - **Reject Gear:** an off-palette navy jacket that also reads as apparel, plus a small stitched label on the backpack front
  - **Reject Brand:** the leather patch carries an embossed emblem that reads as a logo
  - Accepted caveats: three objects resemble well-known product designs, with no branding visible (Tools multitool, Home kettle, Tech earbud case). The sources are lower resolution than ideal (hero 1456×720, collections 928×1152) and were exported at native size with no upscaling
- [x] Crop to ratio and convert to WebP (sharp, quality 80–82, metadata stripped)
  - [x] `public/images/hero/forgeline-hero.webp` (1440×720, 60 KB)
  - [x] `public/images/collections/{home,tech,active,tools}.webp` (920×1150, 58–103 KB)
  - [x] `public/images/collections/gear.webp` (616×770, 72 KB): no regenerated version arrived, so the owner approved a 4:5 crop of the original that removes the navy jacket, with the stitched label retouched out
  - [x] `public/images/brand/forgeline-editorial.webp` (1192×894, 46 KB): the owner approved a version with the logo-like leather patch retouched out using tone-matched canvas texture
- [x] Wire into the slots with descriptive alt text and focal points (`position`). Slots now follow the image ratios: hero 2:1 on desktop, 16:10 on tablet, 4:3 on phones; collection cards 4:5 everywhere; brand 4:3
- [x] Only the homepage hero is preloaded (verified: exactly one image preload site-wide)
- [x] Product images remain honest placeholders
- [x] Screenshots at 1440, 768, 390 and 320 px: no overflow, no broken images, no console errors
- [x] lint, typecheck, build; committed and pushed to the feature branch
- [x] Add Gear and Brand (retouched and cropped versions, approved by the owner), re-verify and re-screenshot
- Optional later: replace any editorial image with a higher-resolution or real photograph by swapping the file and its dimensions. No layout changes are needed

## Phase B: Business decisions (owner decides; agent prepares material)

Status: **In progress.** Plan approved 2026-11-15. Materials are stored in a private folder outside this public repository (`~/projects/forgeline-business/`). This roadmap records status only, never costs, terms or margins.

Delivery order (each reviewed by the owner before the next starts):

1. [x] Market comparison (US, UK, AU): delivered for review
2. [x] Payment feasibility for a Philippines-based business: delivered for review
3. [x] Supplier comparison, inquiry template, sample-inspection checklist: delivered for review
4. [ ] Product candidates (20–30) with compliance flags and a shortlist rubric: in progress (started 2026-11-17). 26 real candidates with price, weight, stock and US/UK/AU shipping (read signed in to the owner's free CJ account, 18 Nov), plus rubric and compliance flags, all private. TeemDrop details pending the owner allowing its dashboard site in the browser extension
5. [ ] Margin model (per product, per market)
6. [x] Decision log created (all decisions open)
7. [ ] Supplier outreach (owner asked the agent to run it, 2026-11-17): official contact addresses confirmed; all three inquiry emails sent on 2026-11-17 (two by the owner, one by the agent through Gmail). Waiting for replies; follow-up due 2026-11-20 if there are none. Accounts, sample orders and anything that spends money still need owner approval.

Original scope:

- [ ] Target market priority: US, UK, Australia
- [ ] Supplier selection. TeemDrop was researched but not chosen. Open questions: contracting legal entity, shipping-time discrepancies, per-destination costs, quality inspection, returns, branding and minimum order costs, fees, official API
- [ ] Order and inspect samples before any product is listed (on hold: samples cost money, which the owner's no-upfront-spend rule excludes; options recorded privately)
- [ ] Product research: 20–30 candidates, narrowed to 8–12 (about 2–3 per collection)
- [ ] Margin model per product: product cost, shipping, duties, payment fees, acquisition cost, refunds, chargebacks, operating costs
- [ ] Deliverables: comparison sheets and checklists (no decisions made by the agent)

## Phase C: Real catalog

Status: **Not started.** Depends on Phase B.

- [ ] Replace the demo catalog with approved products
- [ ] Real prices in integer minor units; real variants
- [ ] Product photos (supplier-provided or self-shot), verified against each exact variant
- [ ] Remove demo flags and the preview notice only for content that is real

## Phase D: Commerce backend

Status: **Not started.** Depends on Phases B and C.

- [ ] Architecture proposal for approval before building: hosted checkout from a provider that supports a Philippines-based business and the target markets; order store; server-side price and stock validation; payment webhooks; order confirmation emails
- [ ] No custom payment processing or wallet; never handle raw card data
- [ ] Manual supplier fulfilment first; automate only once the process is proven

## Phase E: Policies and trust

Status: **Not started.** Depends on Phases B and D.

- [ ] Shipping, returns and refunds, privacy, terms and contact pages; cookie consent where required
- [ ] Drafted from what the chosen supplier and payment provider actually commit to
- [ ] Flag everything that needs review by a qualified professional (tax, duties, consumer law per market)

## Phase F: Launch readiness

Status: **Not started.**

- [ ] End-to-end test orders, including a refund
- [ ] Accessibility, performance and mobile checks
- [ ] Error monitoring and privacy-respecting analytics
- [ ] Final content pass: no placeholder copy, no demo products
- [ ] Hosting plan decision: Vercel's Terms of Service allow the free Hobby plan for personal or non-commercial use only, so a live store needs a decision before launch (owner)
- [ ] Launch sequence, each step approved by the owner: merge to `main` → confirm production domain → set `INDEXING_ENABLED=true` → redeploy → verify robots.txt and sitemap

## Phase G: After launch

Status: **Not started.**

- [ ] Order handling and customer support routine
- [ ] Returns process; supplier performance tracking
- [ ] Marketing foundations and measurement
- [ ] Catalog growth only for products that pass the same validation as the first set

---

## Approval gates (always ask first)

Merging or pushing to `main` · changing the Vercel production branch or domains · changing Hostinger DNS · enabling indexing · adding paid services or dependencies with a cost · anything that spends money.

Owner's rule (2026-11-17): no money is paid up front. Costs are covered only by money customers have already paid.

## Session log

| Date | Session | Result |
| --- | --- | --- |
| 2026-11-14 | Foundation, cleanup, indexing switch, visual redesign | Commits `bacfd99` → `7b6869c` on the feature branch |
| 2026-11-14 | Roadmap created; repository state verified | `main` found to contain PR #1 (`bacfd99`); production behind Vercel Authentication |
| 2026-11-14 | Phase A: editorial images | 5 of 7 images inspected, exported and wired in; Gear and Brand rejected and awaiting replacements (`88d1aba`) |
| 2026-11-14 | Phase A: completion | Gear (crop plus retouch) and Brand (retouch) approved and wired in; all editorial slots filled; Phase A done (`e531d94`) |
| 2026-11-15 | Phase B: items 1–2 | Market comparison and payment feasibility delivered privately for owner review; decision log created |
| 2026-11-15 | Design pass | Three directions mocked up; "The Shadow Board" built on `design/shadow-board` (`0fdef7d`), then parked by the owner |
| 2026-11-15 | Phase B: item 3 | Supplier comparison (TeemDrop, CJdropshipping, HyperSKU; Zendrop and Spocket excluded), inquiry email and sample checklist delivered privately |
| 2026-11-17 | Phase B: supplier outreach | Official contact addresses confirmed on each supplier's site; three final emails and a contact log prepared privately. Not sent: the Gmail and Google Drive connectors had expired sessions |
| 2026-11-17 | Phase B: supplier outreach | The connector still failed after reconnecting, so the agent opened prefilled Gmail compose windows and the owner sent two inquiries (CJdropshipping, HyperSKU) |
| 2026-11-17 | Phase B: supplier outreach | Once Gmail was back, the agent found the TeemDrop inquiry had never gone out and sent it. Private workspace synced to the owner's Google Drive |
| 2026-11-17 | Phase B: supplier outreach | TeemDrop replied in part, with several details left for an account agent; recorded privately. A follow-up with the open points was sent with the owner's approval; registration waits until the contracting company is confirmed |
| 2026-11-17 | Phase B: supplier outreach | TeemDrop's second reply answered more points but not the contracting company. The agent found TeemDrop's own documents name two different companies, checked the UK one on Companies House, and, with the owner's approval, sent the screenshots TeemDrop asked for. Registration stays on hold; recorded privately and synced to Drive |
| 2026-11-17 | Phase B: constraints | Owner set a no-upfront-spend rule. Recorded privately with what it affects (samples, order payment timing, refunds, hosting plan at launch); the samples step is on hold and a hosting decision was added to Phase F |
| 2026-11-17 | Phase B: supplier outreach | CJdropshipping replied to all 12 questions but not to the contracting-company question; recorded privately. A three-question follow-up was sent with the owner's approval. No new TeemDrop reply; HyperSKU still silent. Drive synced |
| 2026-11-17 | Phase B: item 4 and supplier outreach | CJdropshipping answered the follow-up: its contracting company can only be confirmed from inside an account. Item 4 started: shortlist rubric, compliance flags and 8 real candidates from public catalog pages, all private. The suppliers hide weight and shipping behind accounts, and the browser extension disconnected mid-search. Drive synced |
| 2026-11-18 | Phase B: supplier outreach | Browser reconnected. CJdropshipping's dispute policy read and recorded privately. The owner chose to register free CJdropshipping and TeemDrop accounts (no payment), so item 4 can use weight and shipping quotes; the owner fills in the sign-up forms. A private live page lists everything waiting on the owner |
| 2026-11-18 | Phase B: item 4 | The owner created free CJdropshipping and TeemDrop accounts (no payment). With CJ signed in, 24 product pages were read for weight, stock and shipping quotes to the US, UK and Australia, using only methods covered by CJ's dispute policy. Candidates now 26. Drafts of the company questions for each supplier are on the owner's private page |
| 2026-11-18 | Phase B: supplier outreach and item 4 | With the owner's approval, the company question went to CJdropshipping as an account ticket and to TeemDrop's support team (its listed account manager) by email. The 26 candidates are also on a private live page for the owner |
| 2026-11-18 | Phase B: supplier outreach | TeemDrop support forwarded the contracting-company question to its departments and assigned an account agent. With the owner's approval, the question also went to the agent's company address; her contact details are inconsistent, so only company channels are used. No CJ ticket answer or HyperSKU reply yet. Recorded privately |
| 2026-11-19 | Phase B: supplier outreach | TeemDrop's support team and account agent both confirmed its contracting company in writing. Governing law and who receives payment are still unanswered; with the owner's approval, a follow-up went to the agent's company address. A check of the company in its official register waits for the browser. No CJ ticket answer or HyperSKU reply yet. Recorded privately |
| 2026-11-19 | Phase B: item 4 | Browser reconnected. Item 4 now has 44 candidates: one TeemDrop listing per product type (20) beside CJdropshipping's, each with price, weight and shipping quotes to the US, UK and Australia, read signed in to the owner's free account (nothing ordered or paid). The private candidates page has a supplier filter. The official company-register search needs the owner's own identity details, so it's with the owner. Recorded privately |
| 2026-11-19 | Design refresh (branch `design/portfolio-vibe`) | With the owner's go-ahead, the storefront took the visual direction of the owner's portfolio: cool grey palette, Urbanist type in light weights, pill buttons, a glass header that hides on scroll, outlined ghost words behind section headings, the hero photo as a staggered tile mosaic, and GSAP and Lenis motion (off under reduced motion). Orange stays for key buttons (white text on a deeper orange for AA contrast) and small marks. Lint, type check and build pass; reviewed on desktop and phone. Not merged; awaiting owner review on the Vercel preview |
| 2026-11-20 | Phase B: supplier outreach | CJdropshipping answered the contracting-company ticket by pointing to its downloadable dropshipping agreement, which names its contracting company. Governing law is still not stated, and the agreement asks for a business registration number. Recorded privately; any reply is the owner's call |
| 2026-11-20 | Phase B: items 4 and 5 | The owner approved all 44 candidates as the product shortlist (D5). Item 5 delivered privately: a margin model with break-even and target-margin prices per product and market; no prices set (D6 open). With the owner's approval, a follow-up went to the supplier that hasn't replied. The owner approved the design refresh and, separately, merging it: `main` now includes the storefront work and the new design (merge `876c2bc`), live on forgeline.live with indexing still off |
| 2026-11-25 | Phase B: supplier research | With the owner's approval, a reply kept the CJdropshipping ticket open while its governing-law answer is pending. Four more suppliers screened from public pages only (no accounts): results added privately to the comparison workbook for the owner to review; nothing decided |
| 2026-11-27 | Phase C: launch range (preview) | The owner delegated the open decisions. Markets, payment route, supplier approach, restricted items and prices were decided and recorded privately. The site's demo products are replaced by the first range of 17 real products at preview prices, with no photos yet and only facts taken from the supplier listings. Branch `phase-c/launch-range`; not merged to `main`; indexing still off |
| 2026-11-27 | Phase C: product photos | With the owner's approval, one supplier listing photo per product added (17, about 2 MB), chosen to match the variant sold and show no other brand's logo. Listing details corrected two products (now 'Phone Ring Holder' and 'Foldable Shoulder Bag') and added stated facts such as materials and sizes. Two daily scheduled agents set up: an operations clerk (inbox, private files, daily brief) and a store builder (one small change per day on an `agent/*` branch, never merged without the owner) |
| 2026-11-27 | Phase D: checkout (sandbox) | PayPal checkout built on branch `phase-d/paypal-checkout`: prices computed on the server, PayPal collects payment and the shipping address, orders captured only for US addresses. Tested against PayPal's sandbox. Off unless `CHECKOUT_ENABLED` is set, so the live site is unchanged. Still needed before real orders: commercial hosting, BIR registration, the policy pages and an end-to-end sandbox purchase |
| 2026-11-27 | Phase D: free commercial hosting | The site now runs on Cloudflare Workers' free plan (Cache Components turned off; static social image). A test copy with PayPal sandbox checkout is deployed to the owner's free workers.dev address; forgeline.live stays on Vercel until the owner approves the DNS change. Branch `phase-d/cloudflare-deploy` |
| 2026-11-27 | Phase D: end-to-end test passed | The owner completed a sandbox purchase on the Cloudflare test copy: PayPal payment captured and the confirmation shown. Two bugs found and fixed first (confirmation hidden when the cart emptied; PayPal's full-page redirect not captured). A non-US sandbox buyer was correctly refused |
| 2026-11-27 | Phase D: policies and Australia | Shipping, returns, privacy and terms pages added from recorded facts and linked from the footer and checkout. Australian prices added; the cart has a ship-to choice, the server charges that market's price and captures only when the PayPal address matches. Tested on the Cloudflare test copy |
| 2026-11-27 | Phase D: domain move started | With the owner's approval: forgeline.live added to Cloudflare (free plan, existing records imported), the domain's registrant email verified by the owner, and the nameservers at the registrar changed to Cloudflare's. Waiting for Cloudflare to activate the zone; then forgeline.live and www attach to the Worker (checkout stays off). Rollback notes kept privately |
| 2026-11-28 | Phase D: live checkout on | forgeline.live and www now run on Cloudflare Workers (free plan) with hello@forgeline.live forwarding. With the owner's approval, PayPal checkout is switched on in Live mode (the owner entered the live secret); a live order was created and left unpaid to verify the keys. US and Australia only. Indexing still off |
| 2026-11-28 | Phase E: search engines on | With the owner's approval ("go live"): the indexing switch now recognises Cloudflare production builds (DEPLOY_ENV), the sitemap includes the policy pages, www redirects to forgeline.live, and indexing is switched on |
| 2026-11-28 | Store builder: SEO groundwork | Product pages now carry Product structured data (name, description, image, US price in USD; no availability, ratings or reviews) from the catalog; global noindex unchanged. Branch `agent/product-jsonld`, awaiting owner review |
| 2026-11-28 | Phase E: premium checkout (branch) | Preview banner replaced by a trust bar; ship-to country selector re-prices the site; product buy box with delivery estimate, quantity, trust list and a cart drawer; cart review step; dedicated checkout with contact and full delivery address (validated on client and server, sent to PayPal locked), steps and itemised summary; order confirmation page with timeline. Tested against PayPal sandbox on a separate preview Worker; not yet live |
| 2026-11-29 | Phase E: premium checkout live | Merged to main with owner approval and deployed to forgeline.live (Cloudflare, PayPal Live). Checked: home, checkout, confirmation and product pages load; server rejects an invalid ZIP; a live PayPal order is created with the locked delivery address. A full paid purchase on the new flow has not been made yet |
| 2026-11-30 | Fix: PayPal full-page return | Payments that came back from PayPal by full-page redirect (phones, blocked pop-ups) were approved but never captured, because the capture step waited for the delivery form. The checkout page now captures on return, with "Confirming your payment" and cancelled/error notices. Found in the owner's sandbox test; merged with owner approval and deployed to forgeline.live |
| 2026-11-30 | Store builder: product page accessibility | The 'Added to your cart' drawer now keeps keyboard focus inside while open (Tab and Shift+Tab wrap), no longer has a duplicate hidden 'Close' button in the tab order, and returns focus to 'Add to cart' reliably when closed. Product and collection images, `sizes`, headings and focus styles were reviewed and needed no change. Branch `agent/product-collection-a11y`, awaiting owner review |
| 2026-12-01 | Google free listings and social sharing (branch) | Google Merchant Center feeds added for the US and Australia (`/feeds/google-us.xml`, `/feeds/google-au.xml`; 17 products each, catalog prices in USD with shipping included, no brand or GTIN). Product pages now carry Open Graph product price tags and the product photo for Pinterest and Facebook; the sitemap lists product photos. Setup steps in `docs/merchant-feeds.md`. Branch `feature/merchant-feeds`, not merged or deployed; Merchant Center account setup is with the owner |
| 2026-12-01 | Order tracking and owner orders page (branch) | Branch feature/order-tracking: paid orders are saved to Cloudflare D1 after capture (a storage failure never fails a payment); buyers can track an order at /track with order reference + email; owner page /admin/orders (behind the ADMIN_TOKEN secret) lists orders with copy-ready delivery details and a fulfilment form. Empty orders table created in the live and preview databases. Not merged or deployed; ADMIN_TOKEN not set yet |
| 2026-12-02 | Storefront design revamp (branch) | Branch `design/revamp-2026-12`: bright product-first look (off-white page, white photo stages, Manrope and Inter, forge-orange actions, green trust ticks). Staged lifestyle photos of items we don't sell removed from the home page and collection tiles (files kept); every product photo now sits uncropped on a white stage, capped at 520px on product pages. New home page (value-prop hero with real product photos, trust strip, 8 "Popular picks" chosen by a display order (not sales), category tiles hiding one-item collections, how it works, FAQ quoting the policy pages, final call to action). Product cards gain Add to cart; product pages gain an estimated delivery date range, Buy now, a mobile buy bar and "You may also like"; shop and collection pages gain filter pills and sorting; one custom select used everywhere; compact US/AU switch in the header; new footer. Checkout logic untouched. Lint, type check, Next build and OpenNext build pass; checked at 1440px, 390px and 375px. Not merged or deployed |
| 2026-12-03 | Store builder: shipping FAQ | /shipping gains a "Frequently asked questions" section (8 questions) with FAQPage structured data, restating only facts already on the shipping, returns and terms pages. Cart, checkout, confirmation, home and shop were reviewed and needed no further change. Branch `agent/shipping-faq`, awaiting owner review |
| 2026-12-04 | Store builder: buying guide 1 | New `/guides` index and `/guides/packing-tech-for-travel` (about 560 words; four products with facts read from the catalog; Article structured data), a Guides footer link and sitemap entries. Branch `agent/guide-packing-tech`, awaiting owner review |
| 2026-12-07 | Store builder: buying guide 2 | New `/guides/tidy-desk-setup` (about 560 words; four products with facts read from the catalog; Article structured data), listed on the `/guides` index and in the sitemap automatically. Guide pages now also show Connectors, Cover, In the pack and Clip size when a product has them. Branch `agent/guide-tidy-desk`, awaiting owner review |
| 2026-12-16 | Store builder: buying guide 3 | New `/guides/low-waste-kitchen-storage` (reusable food storage and bottles; three products with facts read from the catalog, because the silicone stretch lids are off sale; Article structured data), listed on the `/guides` index and in the sitemap automatically. Guide pages now also show Capacity. Branch `agent/guide-low-waste-kitchen`, awaiting owner review |
| 2026-12-18 | Store builder: buying guide 4 | New `/guides/home-workout-starter-kit` (jump rope, resistance band and sports towel; facts read from the catalog; Article structured data), listed on the `/guides` index and in the sitemap automatically. Guide pages now also show Cable and Handles. All four planned guides now exist. Branch `agent/guide-home-workout`, awaiting owner review |
