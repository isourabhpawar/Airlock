# Airlock FinSight — The On-Device Path

**Document purpose:** Architecture and strategy plan for taking Airlock FinSight from its current form (Next.js web app, Gmail API, server-side MongoDB, pattern parser + optional Gemini cloud fallback) to an **on-device-first mobile app** where the user's financial data never leaves their phone. Written to be reviewed and critiqued by other engineers / AI models.

**Author:** Muse (for Sourabh Pawar) · **v1:** 2 Dec 2026 · **v2:** 2 Dec 2026 (revised after external review #1) · **v3:** 2 Dec 2026 (revised after external review #2 — only the suggestions judged load-bearing were incorporated; see §0.2)
**Status:** Proposal v3 — direction approved by founder; the five decisions in §11 are adopted as marked.
**Canonical copy:** this file in the repo. (Note: repo `.gitignore` ignores `*.md` except README — `!ROADMAP.md` exception added so this file is tracked.)

---

## 0. Changelog

### 0.1 v1 → v2 (review #1, accepted)
1. **Background LLM assumption was wrong (v1 error).** Gemini Nano / ML Kit GenAI inference is foreground-only (`BACKGROUND_USE_BLOCKED`, quotas apply). Replaced by the **ingestion queue + foreground intelligence worker** design (§4.1).
2. **Runtime abstraction added** (§4.2): Gemini Nano → bundled model → template-only → human review. Model availability is never a prerequisite.
3. **Automatic template promotion removed.** Personal learning may be automatic; **parser learning is gated** behind multi-sample collection + regression validation (§4.4).
4. **Three-layer data model adopted** (§5): source records → observations → canonical transactions, plus a transaction lifecycle.
5. **Dedupe upgraded** (§6): confidence-scored, reversible, observations never deleted.
6. **Ingestion reprioritised** (§3): Gmail + PDF primary; notifications an enhancement; SMS conditional on Play approval.
7. **Fingerprint telemetry removed.** The promise stays absolute: *we cannot see your data.*
8. **Threat model added** (§8).
9. **Feature sequencing inverted** (§9): correctness → intelligence → management.
10. **LLM moved later** (Phase 4): app must be fully functional with no LLM.
11. **Pricing corrected** (§12): ₹299/mo withdrawn; annual-tier hypotheses instead.
12. **Positioning:** *private financial intelligence engine*, built on reliable expense tracking.

Two nuances v2 added back: (a) bundled llama.cpp-class runtimes are **not** bound by the ML Kit foreground restriction and can drain the pending queue in background on Android (charging/idle, capped); Nano drains on app-open. (b) "Kotlin app + shared TypeScript core" hides a JS-runtime bridge — kept as an explicit Phase-1 spike (§7).

### 0.2 v2 → v3 (review #2, selectively accepted)
Accepted (judged load-bearing):
1. **CASA wording corrected** (§3): restricted-scope verification (2) *always* applies; a CASA assessment (3) is *typically avoidable if the app architecturally cannot transmit restricted-scope data to our servers*. Corollary rule: never add a sync API that reintroduces CASA.
2. **Product cadence honesty** (§3.1): Gmail + PDF make a *batch/reconciliation* product, not a live per-spend tracker. The pitch must say so, and a zero-permission **share/paste alert capture** is added as the live bridge on both platforms.
3. **Source contract split** (§3): pull sources vs push/import sources, each with an explicit completeness guarantee (`exhaustive | best-effort | user-supplied`). One cursor interface for all sources would have caused silent data loss.
4. **PDF scope named** (§3.2): MVP issuers are the founder's own — HDFC Bank, HDFC Tata Neu, SBI Card, Kotak, Axis, IDFC FIRST, IndusInd, DCB, Bank of India statements/alerts. PDF for other issuers is post-MVP.
5. **Merge ≠ link** (§6.1): same-event observations *merge*; debit↔refund and similar relations are *links* (`refund_of`, `reversal_of`, `transfer_leg_of`) — first-class graph edges, separate code paths.
6. **Statement↔alert matching specified** (§6.2) with its own metric (link rate), plus **dedupe recall + false-split metrics** and the headline correctness metric: *canonical spend totals within 2% of statement truth* (§9.3). Precision-only targets recreate the inflated-totals bug.
7. **Self-transfer = account-graph identity** (§6.3): the user's own accounts / VPAs / name variants are a Layer-3 prerequisite learned at onboarding + corrections; a debit leg and credit leg of one movement reconcile to a single internal transfer.
8. **Partial-amount rule class** (§6.4): CRED/discount/cashback captures where amounts legitimately differ — refs/time/merchant align but amounts don't → review-tray bias, never silent merge or silent split.
9. **Merge explanations over undo UX** (§6.5): every auto-merge shows *why*; undo still exists for audit/debugging.
10. **Store-label precision** (§8.1): label copy is a compliance deliverable — "financial data never sent to Airlock servers," not a blanket claim a hostile reviewer can ding.
11. **AICore is an on-device third party** (§8.2): the Phase-1 spike must verify Nano/AICore prompt handling; if opaque, the bundled runtime becomes the *privacy-default* even where Nano is the perf-default.
12. **Phone-change is a retention cliff** (§8.3): backup reminders before disconnect/reinstall, a restore drill in onboarding, and local device-to-device transfer on the roadmap.
13. **Testbed contamination rule** (§8.4): no API may be designed for the web testbed that would be illegal on-device; web is a parser/corpus harness only, enforced in review.
14. **Subscription identity** (§8.5): entitlement lives with the Play/App Store account, independent of financial data; restore of an encrypted backup on a second phone must not require uploading financial data.
15. **Calendar realism** (§10): at ~5 hrs/week the v2 timeline was still 2–3× optimistic. Phase 3 is rescoped to *dogfoodable correctness on the founder's inbox*; the 10-user beta moves later. Correctness metrics never slip; scope and beta do.
16. **Golden corpus method** (§9.1): ~200–500 labelled alerts, diversity by bank × channel × lifecycle status over raw count, plus a blind re-label pass on a held-out set to detect founder overfitting (a second human verifier joins when beta users exist).

Not accepted / modified:
- Review #2's RN bias is recorded as a *spike prior*, not a decision (§7, §13.1). The spike still decides on measurements.
- "CASA money likely $0" is kept hedged as *typically avoidable* — Google, not this document, makes the final call; the verification packet will document the local-only architecture explicitly.

---

## 1. Where Airlock stands today (baseline facts)

- Web app: Next.js 16 / React 19 / TypeScript, NextAuth Google OAuth with `gmail.readonly`, MongoDB (Mongoose), Recharts.
- Product (after the Dec 2026 pivot): **FinSight only** — reads bank/UPI/card alert emails from Gmail, extracts transactions, shows spending analytics. All IDP/document features were removed.
- Parsing today: **AI-first → pattern fallback.** Gemini (`gemini-2.0-flash-exp`, via `@google/generative-ai`, key `GOOGLE_AI_API_KEY`) is tried first; a database-driven pattern engine (bank/UPI/merchant patterns seeded in MongoDB) is the fallback. In practice, with no Gemini key configured, a live sync of 297 real transactions ran **100% on patterns, zero AI calls, zero cost**.
- Known quality gaps observed on the founder's real inbox (220–297 transactions):
  - "Uncategorized" is the single largest category (~₹112k).
  - Many merchants parse as generic "Net Banking" (narration strings not resolved).
  - Self-transfers counted as expenses (top "merchant" was the user himself, ₹2,00,000), inflating totals.
  - No cross-source dedupe: one purchase can generate bank + UPI + CRED emails and be counted multiple times.
- Security debt: a Google OAuth client secret was committed to git history in `env.example` (scrubbed in the working copy; **rotation in Google Cloud Console still pending**). Repo is private.

**The three product laws:**
1. Privacy is the differentiator.
2. Transaction accuracy is the foundation.
3. Financial intelligence is the retention mechanism.
A beautiful dashboard with incorrect data loses trust faster than a plain dashboard with correct, explainable data.

---

## 2. The competitive landscape — how the leaders get transactions

| App | Ingestion | Where data lives | Notes |
|---|---|---|---|
| **Fold Money** (Lunchbrake/Devfolio team, Bengaluru) | **Account Aggregator (AA)** for bank accounts; **Gmail alert emails for credit cards** (cards are NOT on AA) | Their cloud (AWS India, AES-256) | Certified Financial Information User (FIU) on the AA network, SEBI-registered Investment Adviser, ISO 27001, AA partners Finvu / CAMS Finserv. Google Play "Best Everyday Essential App" India 2024, ~4.5★. Fold Plus ₹349/mo / ₹999/yr. Even Fold fetches card emails **on the device** and sends only extracted transaction data to its servers. |
| **Famli** (Pune) | **Account Aggregator** | Their cloud | Family-first net-worth planner: bank + MF + stocks + EPF + loans. SEBI-registered RIA, ISO 27001. Small traction (~29k installs). Its data is the same AA feed any licensed rival can pull — the moat is the licence + onboarding time, not the data. |
| **Axio (ex-Walnut), FinArt, SkyloFin, Pocket Advisor** | **SMS parsing** (FinArt adds email + push notifications) | Cloud (Axio) or **on-device** (SkyloFin, Pocket Advisor advertise 100% on-device SMS parsing, local encrypted vaults) | Android-centric (iOS cannot read SMS). FinArt ₹499/yr proves users pay for parsing quality. |
| **INDmoney, ET Money, Jupiter, CRED Money** | AA + their own bank/neobank rails | Their cloud | Distribution + licences in place; tracking is a retention feature. |

### The Account Aggregator route — why not now
AA is RBI's consent-based framework: user approves a consent (OTP) at an AA (Finvu, CAMS Finserv, OneMoney…), and the bank streams transactions to a licensed **FIU** in a standard schema — no passwords, revocable anytime. The catch for a solo builder: you must be (or partner with) a regulated entity, plus Sahamati onboarding and security audits — months of compliance before line one. AA also doesn't cover credit cards, sync reliability varies by bank, and AA data still lands on company servers: it solves consent and standardisation, not privacy-from-the-vendor. **Verdict: Phase-6 optional mode via a partner FIU/TSP, clearly labelled as relaxing the on-device promise. Not the starting point.**

---

## 3. Ingestion — sources, split by shape

Sources come in two shapes and are **not** forced through one cursor interface:

```ts
// Pull sources: we fetch, with a cursor. Completeness: exhaustive (within scope/consent).
interface PullSource {
  connect(): Promise<void>; disconnect(): Promise<void>;
  fetchNewItems(cursor?: string): Promise<SourceItem[]>;
}
// Push/import sources: items arrive by event or user action. No backlog guarantee.
interface PushSource {
  completeness: "best-effort" | "user-supplied";
  onItem(handler: (item: SourceItem) => void): void;
}
```
`acknowledge` is dropped: acknowledging a truncated notification would silently bless data loss. Items are immutable once ingested (§5.1); completeness is a property of the source, displayed to the user per account ("Gmail: complete · Notifications: best-effort").

| Channel | Shape | Android | iOS | Priority | Caveats |
|---|---|---|---|---|---|
| **Gmail** (alerts + bill/statement emails) | Pull, exhaustive | ✅ API from device | ✅ API from device | **Primary** | Restricted scope — compliance note below. Token stays on device; processing local. |
| **Statement PDF import** | Push, user-supplied | ✅ | ✅ | **Primary** | Per-issuer parsers (§3.2); password-protected PDFs unlocked on-device only. Zero permissions; imports *history* on day one. |
| **Share / paste alert capture** | Push, user-supplied | ✅ share sheet | ✅ share extension | **Live bridge** | User shares a bank notification/SMS/alert text into FinSight; parsed by the same pipeline. Zero permissions, both platforms — the honest answer to "why didn't my UPI payment appear instantly?" |
| **SMS** | Push/Pull hybrid | ⚠️ permission + Play review | ❌ impossible | Secondary | Play's SMS policy has a money-management exception, but approval is per-app and not guaranteed. Product must be viable without it. |
| **Notification listener** | Push, best-effort | ⚠️ | ❌ | Enhancement only | Can be disabled, truncated, removed before processing, or never generated. **Never a source of truth.** |
| **Account Aggregator** | Pull | Phase 6 | Phase 6 | Optional | Licensed FIU/partner required; server-mediated by design. |

**Compliance note (three separate things):** (1) OAuth authorisation — the user granting access. (2) Google restricted-scope **verification** for `gmail.readonly` — **always applies** to public distribution. (3) **CASA security assessment** — *typically avoidable when the app architecturally cannot transmit restricted-scope data to the developer's servers*, which is exactly our design; the verification packet will document the local-only architecture to claim that position. Standing rule: **never add a sync/backup API that moves restricted-scope data server-side — it reintroduces (3).** Start verification preparation early regardless; PDF import works fully independently so a Gmail delay never blocks launch.

### 3.1 Product cadence — say it plainly
Gmail alerts are incomplete and sometimes late; PDFs are monthly and high-friction. With these as primary channels, the MVP is a **reconciliation product** — "your month, exactly right, provably private" — not a live per-spend tracker like SMS-driven FinArt. Marketing and onboarding must set that expectation, or beta users will judge it broken on latency. Share/paste capture (above) plus notifications (Android, best-effort) narrow the gap without pretending to close it.

### 3.2 PDF issuer scope (MVP)
Per-issuer PDF parsing is a product line per issuer. MVP supports the founder's issuers only: **HDFC Bank, HDFC Tata Neu card, SBI Card, Kotak, Axis, IDFC FIRST, IndusInd, DCB, Bank of India**. Other issuers are post-MVP template work, admitted one at a time through the golden corpus.

---

## 4. The parsing & intelligence pipeline

**Founder constraint:** the user never writes rules for new bank formats. New formats must just work, and every expense is shown with utmost detail (§5.3).

### 4.1 Ingestion queue + foreground intelligence worker
```
Source (Gmail / PDF / SMS / notification / share-capture)
        │
        ▼
Ingestion queue — persist source record, content hash, timestamp, status
        │
        ▼
Tier 1 — deterministic parser (background-safe: templates, regex, mappings)
        ├── high confidence → observation saved → reconciliation (§6)
        └── low confidence / no match → PENDING-LLM QUEUE
                                              │
        Foreground intelligence worker ◄──────┘
        (runs when the app is open; a bundled runtime may also drain
         opportunistically in background on Android — charging/idle, capped)
                                              │
                                              ▼
        Deterministic validation → reconciliation → accept / review tray
```
Transactions are ingested immediately; intelligence catches up when a model is eligible to run. Nothing blocks on the LLM.

### 4.2 Model runtime abstraction
| Runtime | Role |
|---|---|
| Gemini Nano (ML Kit GenAI / AICore) | Preferred *for performance* where supported — foreground only, quota-bound; privacy posture subject to §8.2 verification |
| Bundled 1–3B quantised model (llama.cpp-class) | Compatibility fallback; full version + data-handling control; background-drain capable on Android; **privacy-default if AICore proves opaque** |
| Template-only | Universal fallback — the app is complete without any model |
| Human review tray | Final safety net |

Terminology: **vLLM is a server inference engine and is not used.** Candidate bundled models: Qwen 2.5/3 (1.5B/3B), Llama 3.2 (1B/3B), Gemma 3 (1B/4B), Phi-4-mini — benchmarked on real Indian alert text only when Phase 4 arrives (§13.2). Apple Foundation Models (iOS 26) is a *separate runtime implementation* behind the same abstraction, available only on Apple-Intelligence hardware/languages; iOS promises identical financial functionality and privacy, **not** identical AI capability.

### 4.3 Tier structure
- **Tier 0 — structured sources:** AA feed (Phase 6), statement CSV/XLS. Field mapping only, no prose parsing.
- **Tier 1 — template engine (the workhorse, expected ~90–95% of volume):** versioned template packs per bank/sender/channel, shipped with the app and updatable over-the-air as data (same file for every user; no app release, no user data involved). Per-field confidence reported. Every template change must pass the golden corpus (§9.1) before shipping.
- **Tier 2 — on-device LLM (the generaliser):** only for Tier-1 misses / low confidence. Grammar-constrained decoding — output must match the observation schema exactly; missing values are `null`, never invented. Few-shot examples drawn from the user's own confirmed parses (on-device only). Output is then **verified deterministically**: amount must appear verbatim in the source, date must parse, account/card digits must match. Failures go to the review tray, never silently saved.
- **The LLM proposes candidate facts. The deterministic engine decides what is recorded.** (Architecture law.)

### 4.4 Two kinds of learning — kept separate
- **Personal learning (automatic, safe):** merchant aliases, category preferences, account mappings, self-transfer identities. Learned from user corrections, stored on-device.
- **Parser learning (gated, never automatic):** a candidate template distilled from repeated LLM parses must (1) be built from multiple samples, (2) pass positive *and negative* examples, (3) pass the full regression corpus, and only then (4) activate. A bad template systematically corrupts future data; a bad alias corrupts one merchant. Different risk classes, different governance.

### 4.5 Review tray
Low-confidence or unverifiable items land in a "Needs a look" tray: extracted fields pre-filled, original source one tap away, one-tap confirm/correct. Corrections feed personal learning and the few-shot pool. The app never pretends certainty it doesn't have — **unexplained transactions silently accepted: 0** (a release metric, §9.3).

---

## 5. The data model — three layers + lifecycle

Evidence, extraction and belief are different things and are stored differently.

### 5.1 Layer 1 — Source records (immutable evidence)
Original message/PDF reference · source id · sender · channel · raw extracted text · content hash · received timestamp · source completeness class (§3). Never edited, never deleted by dedupe. (Subject to the user's own delete-everything control, §8.)

### 5.2 Layer 2 — Transaction observations (what one source claims)
Amount · currency · direction · date/time · merchant narration (raw) · bank · account/card last-4 · payment medium · UTR/RRN/reference · balance-after if stated · extraction method (template / LLM / user) · per-field confidence · lifecycle status as stated by the source.

### 5.3 Layer 3 — Canonical financial transactions (what FinSight believes)
Canonical id · normalised merchant · category + subcategory · account · financial classification (expense / income / transfer / refund / fee…) · linked observations (many-to-one) · **relation edges** (§6.1) · reconciliation status · user corrections (which override, and are preserved across re-parses).

**Utmost-detail rule:** every field in Layer 2/3 is shown in the transaction detail view, including raw narration, source, per-field confidence and extraction method ("Why do I see this?"). Fields absent from the source are `null` and shown as absent — never inferred silently. (LLM-suggested *category* is the single allowed inference, and it is labelled as inferred.)

### 5.4 Lifecycle
```ts
type TransactionStatus =
  | "pending" | "authorized" | "posted" | "settled"
  | "failed" | "reversed" | "refunded" | "unknown";
```
A card purchase (authorization → presentment → settlement → possible refund) and a UPI payment (pending → success / failed / reversed) are *sequences*, not single events. Status must be **source-supported, never guessed**. Analytics count `posted/settled` money; authorizations and pendings are shown as such, not as spend.

### 5.5 Schema versioning
The transaction schema is versioned independently of the app. Users accumulate years of history; a schema change must migrate, never silently invalidate.

---

## 6. Reconciliation engine (the product core)

### 6.1 Two graph operations — never conflated
- **Merge:** multiple observations of the *same economic event* (bank email + UPI alert + CRED capture) become one canonical transaction. Reversible; observations retained.
- **Link:** distinct economic events with a financial relation stay distinct and get a typed edge: `refund_of`, `reversal_of`, `transfer_leg_of`, `fee_for`, `interest_on`. Refund pairing, self-transfer legs and card-bill payments are links, not merges. Direction mismatch vetoes *merge*; it is expected — required — for a `refund_of` link.

### 6.2 Matching rules
Confidence-scored candidate matching between observations:

| Signal | Weight |
|---|---|
| UTR / RRN / reference number | Very high |
| Same account / card | High |
| Same amount + currency | High (subject to §6.4) |
| Direction (debit/credit) | Critical — mismatch vetoes merge |
| Merchant similarity | Medium |
| Time proximity | Medium |
| Source type | Context-dependent |

**Statement↔alert matching (the hard case, specified):** statements carry posting dates, alerts carry transaction times — match within a posting window by source class (cards: txn date +0–3 days; bank: same/next day). Merchant strings may share no tokens across sources — fall back to (account, amount, window, ref-if-any) and lower confidence accordingly. Amounts may differ by included fees — tolerance bands per source class, differences explained in the merge reason. A statement line *absorbs* alert observations (statement is the account's ground truth for totals). Metric: **statement↔alert link rate** (§9.3).

**Never merge on amount + time alone** — two ₹499 purchases a minute apart are entirely possible. Strong-match rules auto-merge; probabilistic merges above threshold are reversible; ambiguous cases go to the review tray.

### 6.3 Self-transfer is account-graph identity
Prerequisite (Layer 3): an **account graph** of the user's own accounts, cards, VPAs and name variants, seeded at onboarding and refined by corrections. Then: (a) an observation whose counterparty is in the graph → transfer classification; (b) a debit leg from account A and a credit leg to account B, both in the graph, matched by amount/window → the two canonical transactions get a `transfer_leg_of` link to one internal movement and are excluded from spend *and* income. Pipeline order — dedupe, then account-graph classification — is necessary but not sufficient without the graph existing first.

### 6.4 Partial-amount captures (CRED, discounts, cashback)
The same purchase can legitimately appear at different amounts across sources (offer discount, cashback adjustment, CRED float). Rule class: if refs/time/merchant/account align but amounts differ within a plausible band, do **not** auto-merge and do **not** silently keep both — route to the review tray pre-filled with the proposed merge and the amount delta explained.

### 6.5 Explanations before undo
Every auto-merge and link carries a human-readable reason ("Merged: same UTR · same card · 4 min apart"). Users rarely undo; they *do* lose trust when a number changes without a reason. Undo remains available for audit and beta debugging, but explanation is the primary trust surface.

### 6.6 Build order within the engine
Dedupe (merge) → relation links (refund/reversal) → account-graph transfers → recurring-series detection → income/salary identification. Each layer depends on the previous one's correctness.

---

## 7. Code architecture

```
airlock/
├── apps/
│   ├── web/            # Next.js — INTERNAL dogfood/parser testbed only (§8.4, §11.4)
│   ├── android/
│   └── ios/
├── packages/
│   ├── transaction-schema/     # versioned, app-independent
│   ├── parser-core/            # Tier 0/1 extraction + validation
│   ├── template-engine/        # template packs + regression runner
│   ├── reconciliation-engine/  # §6
│   ├── merchant-normalizer/
│   ├── categorization-engine/
│   └── analytics-engine/
└── test-data/
    ├── golden-corpus/          # anonymised, manually verified ground truth
    ├── bank-alerts/  upi-alerts/
    └── regression-tests/
```

- **Core language: TypeScript first** (reuses the existing parser; fastest iteration for a solo dev). Rust revisited only if profiling justifies it. Native-duplicate parsers (Kotlin + Swift) rejected — parser drift is an accuracy-bug factory.
- **Open implementation question (Phase-1 spike):** how the TS core runs in the mobile apps — (a) **React Native** apps (TS core native to the stack; native modules for Gmail/PDF/notifications) — recorded *prior*: favour RN for solo velocity unless polish demands native; known RN weak points: background constraints, native-module glue. Or (b) native Kotlin/Swift apps embedding the core via **QuickJS/JavaScriptCore** — known weak points: in-memory template-pack size, bridge copies of large email bodies, debuggability. The spike measures startup, memory and bridge complexity on a mid-range Android device and decides.
- Platform adapters never leak into packages: parser, reconciliation and storage must not know whether input came from Gmail, PDF, SMS or AA.

---

## 8. Privacy architecture & threat model

The claim: *your financial data stays on your device; we cannot see it.* "No transaction server" is necessary but not sufficient. Leakage surfaces and controls:

| Surface | Exposure | Control |
|---|---|---|
| Gmail OAuth | Access/refresh tokens | Platform secure storage (Android Keystore / iOS Keychain); token never leaves device; disconnect deletes it |
| Local database | Full transaction history | SQLCipher encryption; key in platform keystore; biometric app lock |
| OS cloud backups | DB copied off-device silently | Financial data **excluded from OS backups by default**; user-controlled encrypted export/backup is the explicit alternative (§8.3, §11.3) |
| Crash reporting | Message content / extracted values | No third-party crash SDK in v1, or content-free + opt-in only |
| Logs | UTRs, account numbers, merchants | Never log raw messages, model prompts or outputs; field-redacted debug logs |
| Model runtime | Prompts/outputs persisted by runtime | §8.2 verification; runtime configured for no prompt/output logging |
| Template updates | Update channel could fingerprint users | Packs fetched as generic app data (same file for everyone); no per-user identifiers |
| Telemetry | Banking relationships via fingerprints | **None in v1.** |
| Export | Unprotected CSV/XLSX | Export warns + optional password protection; export is a user action, never automatic |
| Device compromise / root malware | Everything local exposed | Encryption + biometric lock raise the bar; stated honestly as residual risk |
| Screenshots / notification shade / clipboard | Shoulder-surfing, paste-capture residue | FLAG_SECURE on sensitive screens (opt-out in settings); clipboard cleared after paste-capture; notification content minimised |

### 8.1 Store labels are a compliance deliverable
Play Data Safety and App Store privacy labels get **precise** wording — the defensible claim is *"financial data is never sent to Airlock servers"* — not a blanket "Data Not Collected" that a hostile reviewer can ding over OAuth traffic to Google, Play Billing, or template-CDN IPs. Label copy is written and audited in Phase 3 like code, not marketing.

### 8.2 AICore / Gemini Nano is an on-device third party
Nano's data handling is Google's, not ours. The Phase-1 spike must verify what AICore persists or transmits (prompts, outputs, telemetry). If that cannot be verified as clean, the **bundled runtime becomes the privacy-default** and Nano an opt-in performance option — even where Nano is faster.

### 8.3 Phone change & reinstall — design for the cliff
Encrypted-export-only backup + OS-backup exclusion is correct for privacy and brutal for a user who restores a phone to ₹0 history. Mitigations: proactive backup reminders (before disconnect, on OS-upgrade prompts, periodic gentle nudges tied to data growth); a **restore drill in onboarding** (export → wipe a test copy → restore) so the first restore isn't during a crisis; local device-to-device transfer on the post-MVP roadmap. If the user loses their backup, history is gone — the product says so upfront, in plain words.

### 8.4 Web testbed contamination rule
The web prototype reads Gmail server-side into MongoDB — the exact architecture the product forbids. Hard rule: **no API or data flow may be designed for the testbed that would be illegal on-device**; the testbed is a parser/corpus harness only (§11.4), and this is enforced in code review, not by intention.

### 8.5 Subscription identity without an account system
There is no Airlock account. Entitlement is the **Play / App Store account's** (standard billing restore), independent of financial data. Restoring an encrypted backup on a second phone uses the user's backup file + passphrase — no financial data passes through us at any point in purchase, restore or support.

### 8.6 Credibility mechanics
Open-source the parser core + template packs (app shell stays proprietary); plain-language DPDP-aligned privacy policy; proof over logos — **no borrowed brand names, ever**; the founder's own anonymised dashboard and real beta users' words instead. Complete deletion (source records + observations + canonical transactions + tokens) in one action.

---

## 9. Sequencing, MVP and success metrics

### 9.1 Build order (dependencies, not a feature list)
1. **Foundation — transaction correctness:** three-layer schema · Tier-1 parser with confidence · source evidence · dedupe · merchant normalisation · correction workflow · **golden corpus**: ~200–500 labelled alerts to start; diversity by bank × channel × lifecycle status matters more than raw count; ground truth verified by the founder **plus a blind re-label pass on a held-out set** (a second human verifier is added when beta users exist) to catch founder overfitting. Accuracy is measured against the corpus, never against the model's own confidence.
2. **Financial correctness:** account graph + self-transfers · lifecycle · refund/reversal links · account-level reconciliation.
3. **Financial intelligence:** category analytics · monthly spend · salary/income · recurring series · subscriptions.
4. **Financial management:** card outstanding + due dates · refund-pending tracker · budgets · anomaly flags.
5. **Advanced:** LLM extraction tier · gated template candidates · assistant features.

### 9.2 MVP definition
One question: **can FinSight accurately reconstruct a person's financial activity using only locally available information?**
Scope: Android · shared TS core · encrypted SQLite · **Gmail + PDF (founder issuers, §3.2) ingestion** · Tier-1 templates · merchant normalisation · dedupe + links · basic self-transfer + refund matching · monthly/category/merchant analytics · review tray · **no cloud backend for financial data, no mandatory LLM**.

### 9.3 Release metrics (targets, measured on the golden corpus + founder's real data)
| Metric | Target |
|---|---|
| **Canonical spend totals vs statement truth** | **within 2%** (the headline metric — what users actually feel) |
| Amount extraction accuracy | ≥ 99.5% |
| Debit/credit classification | ≥ 99% |
| Date extraction accuracy | ≥ 99% |
| Merchant normalisation accuracy | ≥ 95% |
| Duplicate-detection **precision** | ≥ 99% |
| Duplicate-detection **recall** | ≥ 95% (precision-only targets let duplicates survive and totals inflate) |
| False-split rate | tracked, trending down |
| Statement↔alert link rate | ≥ 90% on supported issuers |
| Unexplained transactions silently accepted | 0 |
| Offline functionality after setup | 100% |
| Financial data transmitted | 0 bytes |
Also tracked: % needing manual review · false-merge rate · false refund-link rate · reconciliation coverage by account · time to process 1,000 messages · DB size per 10,000 transactions.

---

## 10. Phased roadmap (solo builder, ~5 hrs/week — calendar-honest)

Review #2's correction stands: v2's calendar was still 2–3× optimistic. These phases are **sequenced, not dated**; elapsed time is whatever 5 hrs/week makes it. Scope and beta slip before correctness metrics ever do.

- **Phase 0 — Fix & freeze:** rotate the leaked Google secret; commit the FinSight pivot; web app frozen as internal testbed.
- **Phase 1 — Core extraction:** versioned schema + parser/template engine into `packages/`; three-layer model in the web testbed; golden corpus v1 (§9.1); **RN-vs-QuickJS spike** (§7) including the AICore data-handling check (§8.2).
- **Phase 2 — Financial correctness:** dedupe + links · account graph + self-transfer · refund pairing · merchant normalisation · review mechanics — validated in the testbed against the founder's real (private) corpus.
- **Phase 3 — Android dogfood:** encrypted SQLite · PDF import (founder issuers) · Gmail-on-device · review screen · bare analytics · store-label copy (§8.1). Exit criterion: **the founder runs his own money on it for a full statement cycle and the §9.3 headline metric holds.**
- **Phase 4 — Closed beta (~10 users):** only after Phase 3's exit criterion. Beta doubles as corpus diversification + the second human verifier (§9.1).
- **Phase 5 — LLM tier (only if measured Tier-1 miss rates justify it):** runtime abstraction · Nano + bundled model · schema-constrained extraction · verify-then-save · gated template candidates.
- **Phase 6 — iOS:** Gmail + PDF + share capture; Foundation Models behind the runtime abstraction where available.
- **Phase 7 — Optional AA mode** via partner FIU/TSP, off by default, clearly labelled — only if revenue justifies compliance.

---

## 11. Decisions (adopted)

1. **Platform:** Android first, shared core designed for iOS.
2. **LLM can't parse confidently:** always the review tray. Never a cloud fallback — it would void the privacy promise.
3. **Backup:** user-controlled encrypted export/backup only. No automatic cloud backup of financial data; OS backups excluded by default (§8.3 mitigations apply).
4. **Web app:** internal dogfooding/parser testbed only (§8.4). Not a product, not a companion dashboard.
5. **Positioning:** **private financial intelligence engine**, built on reliable expense tracking — with cadence honesty (§3.1): a reconciliation product, not a live tracker.

## 12. Business model & moat

- **Moat is a combination, not a technology:** reconciliation accuracy on messy overlapping sources + local personalisation (aliases, account relationships, habits — all on-device) + demonstrable privacy + distribution. Templates and a bundled model are copyable; a corpus-tested accuracy record and a kept privacy promise are slower to copy. Open-sourcing the parser is a credibility asset, not the moat.
- **Pricing hypotheses (to validate, not conclusions):** Free ₹0 (basic analytics, limited history) · Plus **₹499–699/yr** (unlimited history, all local insights) · Pro **₹999–1,499/yr** (advanced reconciliation, subscriptions, card management). Anchors: FinArt ₹499/yr, Fold Plus ₹999/yr. Validation method: waitlist price test + beta willingness-to-pay; the settling evidence is conversion at ₹699 vs ₹999 on identical paywall copy *after* users have seen their own reconciled month. No lifetime pricing initially (recurring maintenance vs one-time revenue mismatch). No data monetisation, stated in policy.

## 13. Remaining open questions for reviewers

1. RN vs native + embedded QuickJS — prior favours RN for solo velocity; what breaks first at scale in each, measured how in a 2-week spike?
2. (Phase 5 only) Which 1.5–3B model + runtime gives the best schema-constrained extraction accuracy per watt on mid-range Android, on *Indian bank-alert text specifically*? Grammar-constrained decoding alone, or a small fine-tune on synthetic alerts?
3. Play policy, empirically: current real-world approval outcomes for SMS/notification access for Indian finance apps?
4. Gmail restricted scope for a purely on-device client: what do verification + the CASA-avoidance position demand *today*, in time and rupees, for a solo founder in India?
5. Corpus: is ~200–500 labelled alerts with a blind re-label pass enough for the §9.3 metrics to mean anything at MVP, or is that still founder-flavoured fiction?
6. Cadence: does share/paste capture actually get used by real users, or is it a fig leaf over the batch-product reality?

---

*End of proposal v3. Reviewers: attack §6 (reconciliation to statement-grade truth) and §3 (cadence + compliance) first. If Gmail+PDF quietly delivers a monthly chore app while the metrics celebrate extraction accuracy, the plan has failed on its own terms.*
