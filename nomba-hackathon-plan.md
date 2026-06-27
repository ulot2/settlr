# ClientLedger — Nomba Hackathon 2026 Build Plan
**Track:** Virtual Accounts as Infrastructure
**Builder:** Toluwalope Adegoke (solo)
**Purpose of this document:** This is a full project brief for an AI coding agent (Antigravity). It contains the idea, architecture, data model, API design, and a step-by-step build sequence. Read this entire document before writing any code, and follow the phases in order.

---

## 1. The Idea

### Name
**ClientLedger** — "One account per client. Zero reconciliation headaches."

### One-line pitch
A tool for freelancers and small service businesses that gives every client their own dedicated Nomba virtual account, automatically matches incoming payments to invoices, and flags underpayments and overpayments in real time — so freelancers never have to manually cross-check bank statements against client work again.

### The problem
Freelancers in Nigeria/Africa juggle multiple clients, often get paid in partial amounts, late, or in slightly wrong amounts (bank charges deducted, rounding, client error). They currently track this in spreadsheets or by memory. There's no clean, per-client view of "what's owed vs what's been paid."

### The solution
- Every client gets a **unique Nomba virtual account number** the moment they're added.
- Freelancer issues an invoice with an expected amount.
- Client pays into their dedicated account (via bank transfer, from any bank).
- Nomba sends a webhook the instant the transfer lands.
- ClientLedger automatically matches the transfer to the invoice and classifies it:
  - **Exact match** → invoice marked paid.
  - **Underpayment** → invoice marked partially paid, remaining balance tracked, freelancer notified.
  - **Overpayment** → excess flagged, freelancer chooses to apply it as credit to the next invoice or mark for refund.
- A single dashboard shows every client's running ledger: expected, received, outstanding, status.

### Why this wins on judging criteria
The track is judged on **reconciliation logic quality, underpayment/overpayment handling, and customer-level reporting clarity.** Most competing teams will build a basic "payment received" notifier. ClientLedger's entire value proposition *is* the reconciliation engine — it's not a side feature, it's the product. That's the wedge.

---

## 2. Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend:** Next.js API routes / Route Handlers
- **Database:** Supabase (Postgres)
- **ORM:** Prisma
- **Payments infra:** Nomba Virtual Account API, Transfers API, Webhooks, Transactions API
- **Auth:** Supabase Auth (email/password, single freelancer user — no multi-tenant complexity needed for MVP)
- **Hosting:** Vercel (needed early — see Section 5, you need a public URL before the build sprint really starts)
- **Notifications (optional, if time allows):** Email via Resend, or just in-app

---

## 3. Data Model

```prisma
model Freelancer {
  id            String   @id @default(uuid())
  email         String   @unique
  businessName  String
  createdAt     DateTime @default(now())
  clients       Client[]
}

model Client {
  id                String   @id @default(uuid())
  freelancerId      String
  freelancer        Freelancer @relation(fields: [freelancerId], references: [id])
  name              String
  email             String?
  nombaAccountId    String   // virtual account ID returned by Nomba
  nombaAccountNumber String  // the actual account number shown to the client
  bankName          String?
  createdAt         DateTime @default(now())
  invoices          Invoice[]
}

model Invoice {
  id              String   @id @default(uuid())
  clientId        String
  client          Client   @relation(fields: [clientId], references: [id])
  description     String
  expectedAmount  Decimal
  amountReceived  Decimal  @default(0)
  status          InvoiceStatus @default(PENDING)
  dueDate         DateTime?
  createdAt       DateTime @default(now())
  transactions    Transaction[]
}

model Transaction {
  id              String   @id @default(uuid())
  invoiceId       String?
  invoice         Invoice? @relation(fields: [invoiceId], references: [id])
  clientId        String
  nombaReference  String   @unique  // dedupe key — see webhook idempotency notes
  amount          Decimal
  type            TransactionType // EXACT, UNDERPAYMENT, OVERPAYMENT, UNMATCHED
  rawPayload      Json     // store the full webhook payload for audit/debugging
  createdAt       DateTime @default(now())
}

enum InvoiceStatus {
  PENDING
  PARTIALLY_PAID
  PAID
  OVERPAID
}

enum TransactionType {
  EXACT
  UNDERPAYMENT
  OVERPAYMENT
  UNMATCHED
}
```

**Why `UNMATCHED` exists:** sometimes money lands on a virtual account with no open invoice (client pays ahead, or pays for something not yet invoiced). Don't let the system silently drop this — surface it so the freelancer can manually assign it. This is exactly the kind of edge case judges will probe.

---

## 4. Core API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/clients` | POST | Create client → calls Nomba Virtual Account API → stores returned account details |
| `/api/clients` | GET | List clients with ledger summary |
| `/api/clients/[id]` | GET | Single client detail + full transaction history |
| `/api/invoices` | POST | Create invoice for a client |
| `/api/invoices/[id]` | PATCH | Update invoice (e.g. mark manually resolved) |
| `/api/webhooks/nomba` | POST | Receives Nomba payment notifications — this is the core engine |
| `/api/transactions/unmatched` | GET | List transactions with no invoice match, for manual review |

---

## 5. Webhook + Sub-Account Setup (do this FIRST, before building features)

This is the part you asked about directly. Here's the sequence:

**Step 1 — Get a public URL before you write the reconciliation logic.**
Nomba needs to send webhooks to a real, reachable HTTPS endpoint. You have two options:
- **Quick option (today):** Use `ngrok` to tunnel a local server temporarily, just to test that webhook delivery works at all.
- **Real option (do this within a day or two):** Deploy a barebones Next.js app to Vercel with just one working route: `/api/webhooks/nomba`. Vercel gives you a permanent HTTPS URL immediately (e.g. `https://clientledger.vercel.app/api/webhooks/nomba`), even before the rest of the app exists. This is the URL you actually want to submit to Nomba, since ngrok URLs expire/change.

**Step 2 — Build the webhook receiver route first.**
Even a skeleton that just logs the payload and returns `200 OK` is enough to test delivery. Nomba will retry if it doesn't get a `200`, so always respond fast and do heavy processing after acknowledging receipt (or async via a queue if you have time — not required for MVP).

**Step 3 — Implement signature verification.**
Check the Nomba docs section on webhook verification (mentioned in your onboarding email) for the exact header/signing method they use. Don't skip this — an unverified webhook endpoint is a real security hole, and "did they verify the webhook" is the kind of thing technical judges check.

**Step 4 — Get your sub-account ID.**
This was issued to you in the Nomba welcome email ("Your sub-account ID"). Copy it from that email directly — it's specific to your registration, so I won't restate it here. It's not a secret like your private key, just an identifier.

**Step 5 — Submit to the Nomba form.**
Go to the Google Form link from the welcome email (`https://forms.gle/hKfBRHZiTGvU7LC59`) and submit:
- Your **webhook URL** (the real Vercel one from Step 1, not the temporary ngrok one)
- Your **sub-account ID** (from the welcome email)

**Step 6 — Test end-to-end with TEST credentials first.**
Use your TEST Client ID/private key (not LIVE) while building. Trigger a test transfer if Nomba's sandbox supports it, or use their Postman collection if provided, to confirm a webhook actually lands on your endpoint and your signature check passes.

**Step 7 — Switch to LIVE credentials only for your final demo.**
Keep LIVE credentials out of your codebase entirely — load both TEST and LIVE keys from environment variables (`.env.local`, never committed to git), and pick TEST/LIVE by environment.

⚠️ Since you pasted your LIVE Client ID and private key into our chat earlier, treat them as compromised. Regenerate/rotate them from the Nomba dashboard if that's possible before you go live with this.

---

## 6. The Reconciliation Algorithm (the core IP — build this carefully)

Pseudocode for the webhook handler:

```
on webhook received:
  verify signature → if invalid, reject and log
  extract: amount, accountNumber, reference, timestamp

  find client by accountNumber
  if no client found:
    store as UNMATCHED transaction, alert freelancer, return 200

  find oldest open invoice (status = PENDING or PARTIALLY_PAID) for that client
  if no open invoice found:
    store as UNMATCHED transaction, alert freelancer, return 200

  newTotal = invoice.amountReceived + payment.amount

  if newTotal == invoice.expectedAmount:
    invoice.status = PAID
    transaction.type = EXACT
  else if newTotal < invoice.expectedAmount:
    invoice.status = PARTIALLY_PAID
    transaction.type = UNDERPAYMENT
  else if newTotal > invoice.expectedAmount:
    invoice.status = OVERPAID
    transaction.type = OVERPAYMENT
    excess = newTotal - invoice.expectedAmount
    // surface this excess to freelancer: apply to next invoice, or flag for refund

  invoice.amountReceived = newTotal
  save transaction with rawPayload for audit
  return 200 OK
```

**Idempotency note:** always check `nombaReference` against existing transactions before processing — Nomba (like most providers) may retry webhook delivery, and you must not double-count a payment. This is also something judges will likely test.

---

## 7. UI Screens (MVP scope — don't over-build)

1. **Dashboard** — list of clients with: name, account number, total outstanding, status badge
2. **Client detail page** — invoices for that client, full transaction history, current balance
3. **New client form** — name, email → triggers virtual account creation
4. **New invoice form** — description, amount, due date
5. **Unmatched transactions page** — manual review queue for orphaned payments
6. **(Optional, time-permitting) Overpayment resolution modal** — apply credit / mark for refund

Keep the UI clean and functional — judges are evaluating logic, not visual design polish, though it should look credible (you already have a dark/amber design sensibility from SoloStack — reuse it if useful, doesn't need to be identical).

---

## 8. Step-by-Step Build Roadmap

### Now → June 26
- [ ] Join Slack, join `#nomba-hackathon`
- [ ] Read Nomba docs: Virtual Account API, Transfers, Webhooks, Transactions
- [ ] Start Forward Deployed Training
- [ ] Scaffold Next.js + Prisma + Supabase project
- [ ] Deploy a one-route skeleton to Vercel (`/api/webhooks/nomba` returning 200)
- [ ] Test webhook delivery with ngrok or the deployed skeleton
- [ ] Attend AMA (Fri June 26, 1:30PM UTC)

### June 27–28 (weekend)
- [ ] Finalize data model in Prisma, run migrations against Supabase
- [ ] Build Virtual Account creation flow (`/api/clients` POST → Nomba API call)
- [ ] Implement webhook signature verification properly
- [ ] Submit webhook URL + sub-account ID to the Nomba form

### June 29 (deadline day)
- [ ] Submit the Idea Submission Form (required even solo)
- [ ] Double-check registration details are correct

### June 30 onward (build sprint)
**Week 1:**
- [ ] Client CRUD + virtual account provisioning (fully working)
- [ ] Invoice creation
- [ ] Reconciliation engine (Section 6) — exact, underpayment, overpayment, unmatched
- [ ] Idempotency handling

**Week 2 (or back half of sprint — confirm actual end date on Slack):**
- [ ] Dashboard + client detail UI
- [ ] Unmatched transactions review page
- [ ] Overpayment resolution flow
- [ ] Test with TEST credentials end-to-end, multiple payment scenarios
- [ ] Switch to LIVE only for final demo
- [ ] Seed realistic demo data
- [ ] Record backup demo video
- [ ] Write README explaining reconciliation logic decisions

---

## 9. Edge Cases to Explicitly Handle (these are what separate a winning submission)

- Duplicate webhook delivery (same `nombaReference` sent twice)
- Payment with no matching client (wrong/old account number)
- Payment with no open invoice for an otherwise valid client
- Multiple partial payments accumulating toward one invoice
- Payment that overshoots even after a previous partial payment
- Webhook arriving before the invoice exists in some race condition (shouldn't happen often, but log it)

---

## 10. Instructions for the AI Agent (Antigravity)

When given this document:
1. Scaffold the Next.js 14 + TypeScript + Tailwind project structure first.
2. Set up Prisma schema exactly as in Section 3, then run initial migration against Supabase.
3. Build `/api/webhooks/nomba` as a minimal logger-only route and get it deployed before anything else — this unblocks real-world testing against Nomba's actual webhook delivery.
4. Build client + invoice CRUD next.
5. Implement the reconciliation algorithm from Section 6 exactly, including idempotency checks.
6. Build UI screens last, in the order listed in Section 7.
7. At every step, ask for confirmation before moving from one phase to the next — don't generate the entire app in one pass.
