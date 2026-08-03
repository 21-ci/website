# 21 Cloud — UVP & Messaging Proposal

*Trigger: Глеб (a developer) read the site and said "сайт мне не продал." He didn't know Vercel or serverless. Only after Alex explained the **mechanics** verbally ("mini-VM per request, boots in 1ms, no Linux kernel, 5–10 MB RAM, 100× faster and 10–15× denser than Lambda") did he say "звучит вкусно."*

---

## 1. The real problem

The product is genuinely differentiated. The **message is not legible**. Everything — deck title, hero, solution slide — is written in *category-insider abstraction*:

> "Open-source ecosystem for SMB and cloud providers that reimagines serverless for denser deployments of apps and sandboxes for AI."

That one sentence serves 3 audiences (SMB / cloud providers / AI) and uses 4 abstract nouns (ecosystem, reimagines, denser deployments, sandboxes). It assumes the reader already knows what serverless is and why density matters. Глеб — and, as he correctly points out, most of the market and probably the IT Park reviewers — do not.

**Root cause: curse of knowledge.** What made it click for Глеб was *concrete mechanics + a before/after number*, not the abstraction. That's the exact thing missing from the top of the funnel.

**Second issue: audience collision.** "Cheap Lambda for regional SMBs" and "sandboxes for AI companies" and "runtime licensed to cloud providers" are three different products with three different buyers. One H1 can't sell all three. Pick the lead, sequence the rest.

---

## 2. What comparable companies do (and we don't)

| Company | Their H1 pattern | The lesson |
|---|---|---|
| **Cloudflare Workers** | "Deploy instantly. **0 ms cold starts.**" | One hero number, stated as the headline. |
| **Fly.io** | "Run your app close to users" + Firecracker microVMs as *proof* | Concrete job first; the clever tech is evidence, not the pitch. |
| **Vercel** | "Develop. Preview. Ship." + `git push` demo | Sells the *workflow outcome*, shows it in motion. |
| **Modal** | "Serverless platform for AI teams" + code snippet on the fold | Names the buyer + shows real code immediately. |
| **Railway / Render** | "The fastest way to deploy your app" | Radically plain language, zero jargon. |

Common denominators we're missing: **(a)** lead with a concrete outcome, not the category; **(b)** one hero metric, not three; **(c)** show, don't tell (code + deploy in motion); **(d)** the mechanism is a *proof point below the fold*, never the headline.

We actually **have** the strongest raw numbers of anyone on that list (1 ms + 10–15× density + −70% cost + open-source). We're just hiding them behind abstraction.

---

## 3. Proposed changes (each with reasoning)

### 3.1 Kill the tagline, ship a concrete one-liner
**Now:** "…ecosystem that reimagines serverless for denser deployments…"
**Proposed:** **"Push your code. Each request runs in a 1 ms micro-sandbox — 10× denser and 70% cheaper than AWS Lambda. Open-source, no lock-in."**
*Reasoning:* This is literally the sentence that converted Глеб. Concrete verb ("push your code"), concrete mechanism ("1 ms micro-sandbox"), before/after number, and the two trust anchors (open-source, no lock-in). A serverless-naïve reader still gets "cheaper + faster + not trapped."

### 3.2 Rewrite the hero: one number, shown in motion
- H1: a plain-language outcome ("Deploy anything. Pay only when it runs.")
- One **hero metric** dominant — pick **1 ms cold start** (Cloudflare's playbook) *or* **−70% bill**; A/B the two. Don't show all three numbers at 48px; it dilutes.
- Keep/upgrade the existing deploy-button + CLI animation so the fold *demonstrates* a deploy in ~15 s.
*Reasoning:* "Show don't tell" is the single biggest gap vs. Vercel/Modal. The site already has the interactive pieces built — they just need to be the star of the fold.

### 3.3 Add a 10-second "what is this / who's it for" layer
A one-line analogy for the serverless-naïve ("Like renting a server, but you only pay for the milliseconds your code actually runs — and you never touch the server"), plus a 3-way "Who it's for" strip (SMB devs / AI teams / regional cloud providers).
*Reasoning:* Directly fixes Глеб's "I only just understood what this is." Costs one section; rescues every visitor who doesn't already live in the category.

### 3.4 Port the deck's before/after to the site
The **red-vs-green solution slide** (Expensive→−70%, Long starts→1 ms, Lock-in→open-source, Resource-heavy→10–15× denser) is the clearest asset in the whole deck. Put it on the landing page as a comparison block, wired to the pricing calculator we already built.
*Reasoning:* Contrast is what makes a UVP *felt*. The calculator already proves the −70% with the visitor's own numbers — connect them.

### 3.5 Separate the two funnels
- **Self-serve funnel (site):** lead with "cheaper, faster Lambda for your app." Buyer = individual dev / SMB. CTA = deploy free.
- **Enterprise / investor narrative (deck):** lead with the AI-sandbox + B2B2B-licensing story (see §4). Buyer = AI company or regional cloud.
*Reasoning:* Trying to say both in one headline is what produced the word-salad tagline. Same tech, two doors.

### 3.6 Fix the deck title slide specifically
Replace the 3-audience sentence with the §3.1 one-liner, and move "for SMB / cloud providers / AI" into the later Market slide where segmentation belongs.

---

## 4. New vectors of development

1. **Lead the enterprise story with AI-agent sandboxes.** 1 ms boot + 5–10 MB + hard isolation is *exactly* what AI code-execution sandboxes need (compete with E2B / Modal / Daytona). Buyers there already understand the value — no category education needed — and density/cold-start matter *more* when spinning up thousands of ephemeral sandboxes. Likely a higher-WTP, greenfield wedge vs. fighting Lambda's pricing gravity in SMB.

2. **B2B2B: license the runtime to regional telcos & clouds.** Already in the deck and possibly the *strongest* GTM. Regional providers in CIS/MENA want a serverless layer but won't build one. Sell them the engine; they bring the customers. This may deserve to be the **primary** motion, not the fourth bullet.

3. **Migration wedge off Lambda/Vercel.** Package the cost calculator (already built) as a lead magnet + a "move off Lambda in an afternoon" tool. Concrete, self-qualifying, and it weaponizes the −70% claim with the prospect's own workload.

4. **Data-residency / compliance play for regulated regional markets.** Uzbekistan & Kazakhstan data-localization laws mean many local enterprises legally can't run on AWS. "Serverless that's legally allowed to hold your data, in-region" is a sharp, un-abstract wedge AWS/Vercel can't answer locally.

5. **Open-source PLG loop.** GPLv3 self-host → GitHub stars → devs adopt at work → managed upsell. Standard Supabase/Railway motion; the open-source-first positioning is already there, it just needs a growth loop attached (self-host docs, one-command deploy, community).

---

## 5. Teaching the market — for devs who know VPS but not serverless

This is the Глеб persona: he can rent a Hetzner box, SSH in, run his app. He thinks in **servers**. "Serverless" is an empty word to him. Don't explain it with cloud jargon — bridge from what he already knows.

### 5.1 The bridge (drop-in hero explainer copy)

> **You know how a VPS runs 24/7 — even at 3 a.m. when nobody visits — and you pay for every one of those idle hours?**
> 21 Cloud flips it. You upload just your code. It runs *only* when a real request comes in, and you're billed *only* for those milliseconds. Nothing to rent, patch, or babysit. Traffic spike at midnight? It scales to thousands of copies automatically. Quiet all day? It scales to zero and costs you $0.
> That's serverless — and ours starts in **1 ms** and costs **~70% less** than the old serverless (AWS Lambda), because we don't ship a whole Linux VM per request.

*Reasoning:* Every sentence anchors on something a VPS dev feels (idle billing, patching, 3 a.m. pages, traffic spikes). "Serverless" is introduced *after* the value, as a label for a thing he now wants — not as the pitch.

### 5.2 Handle the objection head-on: "why not just a VPS?"

A VPS-native dev's first reflex is *"I'll just get a $5 box."* If the site doesn't answer this, he leaves. Put an honest 3-way comparison on the page — teaching the category **and** positioning in one artifact:

| | **VPS (Hetzner, DO)** | **Old serverless (Lambda)** | **21 Cloud** |
|---|---|---|---|
| Pay when idle | ❌ pay 24/7 | ✅ $0 | ✅ $0 |
| Cold start | n/a (always on) | 😖 100–500 ms | ✅ **1 ms** |
| Ops / patching | ❌ you do it | ✅ none | ✅ none |
| Scales on spike | ❌ manual | ✅ auto | ✅ auto |
| Cost at scale | 🙂 cheap | ❌ expensive | ✅ **~70% cheaper** |
| Lock-in | ✅ none | ❌ high | ✅ open-source |

*Reasoning:* This is the single highest-leverage asset for this persona. It converts "why not a VPS" from an unanswered doubt into a table where 21 Cloud is the only column with all ✅. It's also honest — VPS wins on "cheap at steady load," which builds trust and sets up the "low-load vs high-load tier" story you already have in pricing.

**Placement:** hero → 3.1 one-liner → **§5.1 explainer** → **§5.2 compare table** → pricing calculator. Teach, then prove with their own numbers.

### 5.3 The "no DevOps hire" angle (strong for SMB)

For a business owner or solo dev, the sharpest benefit isn't "1 ms" — it's *"you don't need to hire a DevOps engineer."* Lead one section with the **HR saving**: no server to secure, scale, or monitor; the platform does it. Concrete, non-technical, and it reframes price from "cheaper hosting" to "a salary you don't pay."

## 6. Reusing the deck's problem / solution blocks on the site

The red→green solution slide is your clearest asset. Two ways to deploy it, by audience:

- **Serverless-native visitors:** keep the literal red/green "old serverless → 21 Cloud" transform (Expensive → −70%, Long starts → 1 ms, Lock-in → open-source, Resource-heavy → 10–15× denser). Animate red items collapsing into green on scroll — the contrast is what makes it *felt*.
- **VPS-native / newcomers:** use the §5.2 three-column table instead — the pure "Lambda vs us" framing means nothing to someone who never felt Lambda's pain.

Ship **both**, gated by nothing more than section order: the 3-column teaches the category up top; the red/green transform lands lower as the "vs the incumbent you'll eventually compare us to" punch. The problem-list icons (already drawn in the deck) become the row icons in both.

## 7. The rotating headline (shipped)

Implemented: **"21 cloud is `{rotating}` for your business"** — the accent phrase crossfades through *a cheap, open-source cloud → the pay-per-use cloud → serverless, done right → an AI sandbox platform → a self-hosting solution* (translated in all 5 languages, honors `prefers-reduced-motion`).

*Why it works here:* it dissolves the "audience collision" from §1 without a word-salad tagline. Each visitor catches the frame that matches their mental model — the VPS dev sees "pay-per-use / self-hosting," the AI team sees "AI sandbox," the buyer sees "cheap open-source cloud" — one at a time, each landing clean. The **stable** subline underneath ("Just bring your code… pay only while it runs, never for idle like a VPS") is the anchor so the message never fully moves. Keep the rotation to ~5 phrases and ≥2.5 s each so it reads, not flickers.

*Next lever:* A/B whether the rotation lifts or hurts vs. a single fixed phrase ("the pay-per-use cloud"). Rotating headlines win on breadth but can cost clarity; measure `contact_click` (the Meta Pixel Lead event we just wired) against a static control.

## 8. TL;DR for the team

Глеб is right, and the fix is cheap: **we're selling with abstractions and hiding our best numbers.** Replace the insider tagline with the concrete sentence that already convinced him, pick **one** hero metric, show a deploy in motion, add a 10-second "what is this," and split the SMB message from the AI/licensing message. Strategically, the AI-sandbox and B2B2B-licensing vectors may be a faster path to revenue than SMB self-serve — because those buyers don't need the category explained.
