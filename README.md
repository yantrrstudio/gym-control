# Gym Control — membership automation & owner dashboard

**Portfolio inspection copy · Yantrr Studio · All rights reserved**

Gym Control is a gym membership operations system built with n8n, Google
Sheets, and a custom read-only owner dashboard. This repository contains
sanitized source, inactive n8n workflow templates, blank CRM schemas and actual interface screenshots captured using fictional
sample data. It contains **no live CRM records, private URLs, deployment IDs,
access keys, or credential references**.

## Screenshot gallery

Actual dashboard interface, sample mode only. All names, amounts and records
shown below are fictional.

| Overview | Members |
| --- | --- |
| ![Dashboard overview: fictional member records](screenshots/overview.jpg) | ![Member directory: fictional member records](screenshots/members.jpg) |
| **Payments** | **Reminders** |
| ![Payment ledger: fictional transactions](screenshots/payments.jpg) | ![Renewal outbox: fictional reminders](screenshots/reminders.jpg) |

## Architecture

```mermaid
flowchart LR
  A[Staff-protected registration form] --> B[n8n membership and plan logic]
  B --> C[Google Sheets CRM]
  D[Scheduled status and renewal workflows] --> C
  E[Verified payment-event webhook] --> C
  C --> F[Outbox in REVIEW mode]
  F --> G[Owner review / optional Telegram]
  C --> H[Scoped read-only n8n endpoint]
  H --> I[Authenticated server proxy]
  I --> J[Owner dashboard]
```

- Register members, validate duplicates and calculate plan dates and balances.
- Reconcile memberships, plan pending dues and renewals without repeat alerts.
- Record successful payment events and prepare review records for exceptions.
- Summarize reports, show error records, and queue owner-reviewed reminders.
- Retrieve a six-tab CRM snapshot through a protected server-to-server read
  endpoint, with no browser access key. Search and filter members, payments,
  reminders and reports; inspect individual records.
- Use a fictional local preview or import a CSV/JSON snapshot offline without
  writes, payment charges, or message delivery.

## Nine workflows

| File | Role |
| --- | --- |
| 01-registration | Protected staff form; register member and ledger/outbox |
| 02-status | Daily 00:05 IST membership/payment reconciliation |
| 03-renewal | 10:00 IST renewal reminders at 7, 2, 0 and -3 days |
| 04-razorpay | Signed captured-payment event verification and ledger update |
| 05-pending | Follow up every 3 days at 11:00 IST, max three then call flag |
| 06-report | 08:00 IST owner summary |
| 07-notifications | Review outbox, dedupe; optional owner Telegram |
| 08-errors | Error recording; optional owner email |
| 09-dashboard-api | Header-auth, read-only CRM snapshot (six response tabs) |

All copies start inactive. Delivery nodes are deliberately disabled, and
the Settings template uses REVIEW and TEST. The production private setup
that inspired this export is not linked or accessible from this repo.

## Local preview / review

With Node.js 20+:

```sh
cd dashboard
npm run build
npm run dev
```

Open `http://127.0.0.1:3000` locally after starting the server. The preview
starts in fictional sample mode and never contacts a production CRM.
The production handler builds as `dashboard/worker/index.js`, excluded
from source control; its host bindings are described below.

## Configuration for evaluation

The source is published for inspection only, subject to the LICENSE notice.
Do not connect the review copy to a real gym without the owner's written
permission, a privacy/security review, and proper deployment safeguards.

1. Import the seven CSVs under `automation/crm-templates/` as separate Sheets
   tabs named exactly after the filenames. All blank member and transaction
   sheets must retain their header row. Example plan prices are illustrative;
   verify actual pricing and plan rules. Keep Settings mode=REVIEW,
   payment_mode=TEST.
2. Import all nine JSONs into a test n8n instance without activating them.
   Add your own Google Sheets OAuth credential and select it on each Sheets
   node. Set each document locator `CONFIGURE_GOOGLE_SHEET_ID` to the new
   workbook ID. Rebind Execute Sub-workflow locators
   `CONFIGURE_NOTIFICATION_WORKFLOW_ID` to the imported 07-notifications
   workflow. Link error workflow 08 in the settings of the other workflows
   when configured. Verify registration form permissions, and bind an HTTP
   Basic Auth credential for staff only.
3. For dashboard backend 09, bind a new scoped HTTP Header Auth credential
   named `X-Gym-Dashboard-Key`. Choose unique webhook paths/IDs in your
   instance. CORS in the source is a placeholder; the dashboard uses a
   same-origin server proxy rather than exposing the key in browser requests.
   Avoid wildcard origins. Test with fictional records and confirm that
   unauthenticated calls fail. Activate only the read endpoint and protected
   registration when tested and approved.
4. If testing Telegram or SMTP, supply your own confirmed owner destination
   and credentials. Keep delivery nodes disabled and REVIEW mode until
   explicit approval; no bulk member messages are sent. Telegram is owner
   notification only, with owner-reviewed WhatsApp deep links for members.
   Test credential assignment and approved delivery before enabling nodes.
5. Configure Razorpay test credentials and a test-mode webhook only with
   owner approval. Set `GYM_RAZORPAY_WEBHOOK_SECRET` privately on the n8n host,
   enable narrowly scoped raw-body and HMAC access (allowlisted crypto
   builtin and platform-approved secret access), and verify valid and
   invalid signatures, currency, duplicate/replayed events and partial
   payment handling. Do not relax host security broadly. Google Sheets is
   not a transactional event store; serialize writes or use a transactional
   ledger before accepting real concurrent payment traffic. The automation
   records authenticated captured events; it does not charge customers.
6. For a contemplated authorized worker deployment, adapt the portable
   `default.fetch(request, env)` module to a host with Worker-compatible Web
   APIs. Use HTTPS and a private, access-controlled host with owner-approved
   rate limiting and monitoring. Set owner authentication credentials as
   host secrets (a long, randomly generated password of 20+ characters),
   as well as the dedicated upstream HTTPS URL and scoped dashboard key.
   Never use the n8n administrator key. See `dashboard/.env.example` for
   the names; it contains no values. Optional workbook and staff links are
   returned only after owner authentication. This portable review handler
   uses HTTP Basic Auth to illustrate fail-closed server-side authorization;
   the original private hosted dashboard used platform account authentication.
   Use a suitable production identity provider for multi-user roles or sessions.
7. Test sequentially and with explicit approval before activation. Keep all
   personal data and credentials out of public repositories, logs and screenshots.

## Verification status

- Prior isolated workflow QA checked paid/unpaid registration, duplicate
  phone/payment prevention, renewals and dedupe, overdue flags, status repair,
  simulated payment reconciliation, reports, error logging, and review outbox.
- Protected private production read-only endpoint and staff registration
  login were verified. No real charge or external message was made during QA.
- Real signed Razorpay event validation on the running n8n instance remained
  blocked pending actual secret/runtime configuration. Telegram destination
  and live delivery, and optional SMTP, still required setup and approval.
- Local private QA verified 16 business-logic cases and five mock webhook-signature cases, 29 compiled workflow code nodes, and owner-authentication/read-only Worker behavior. QA scripts are not part of this public inspection source. Dashboard screenshot data is entirely fictional.
- The actual owner dashboard remains private. The portfolio case study
  describes the architecture and implementation: [Gym Control case study](https://yantrrstudio.vercel.app/projects/gym-control/).

## Rights

Copyright © 2026 Yantrr Studio. See [LICENSE](LICENSE) for inspection-only
terms and [third-party notices](THIRD-PARTY-NOTICES.md). Public visibility
does not confer additional reuse rights outside the GitHub Terms and
applicable law. GitHub permits viewing and forking public repositories.
