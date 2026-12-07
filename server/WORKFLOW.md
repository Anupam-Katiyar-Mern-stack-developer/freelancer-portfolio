## Admin workflow

1. Open **Lead finder**. Restaurant is the default category. Screening saves candidates with a listed social profile and either an unlisted website or detected homepage issues. No listed website is not proof that a website does not exist. Social profile strength requires manual verification; follower/activity metrics are not invented or scraped.
2. Click a business name to open its workbench. Save the email and phone (with country code), review social links, and run the website check. Checks cover HTTP status, HTTPS and initial-HTML title/description/viewport signals. They are not a full browser, performance, accessibility or security audit. Failed/blocked checks are inconclusive and excluded from screened discovery.
3. Edit your pitch or request an OpenAI draft, then explicitly send it. Gmail email uses the local studio logo as an inline attachment and escapes typed text. WhatsApp prepares a `wa.me` link; you must open WhatsApp and send it. Opening/preparing a message is not reported as delivery.
4. Gmail replies can be imported with **Sync Gmail replies**. Matching uses the lead's email and `[AKS-L123]` subject marker. Up to 50 matching messages are imported per sync; changed subjects and older history may not appear. Plain-text bodies are preferred, with the Gmail snippet as fallback for HTML-only messages. Messages are deduplicated by Gmail ID. A reply does not automatically count as agreement.
5. Use **Mark deal ready** after agreement. A client can also explicitly express readiness via the private conversation link. This is an expression of interest, not an executed contract. Private conversation links expire after 30 days; replies appear in the admin thread. All outbound communications require an admin action.
6. Convert the lead into a client. Open the client page, create/email a requirements link, and review the submitted requirement sheet or download CSV. Form links expire in 14 days, are single use and are stored as hashes. Creating a replacement disables the prior unused link.
7. After agreeing scope, create the advance/milestone payment link from the client page. A seven-day private link opens Razorpay checkout. The server verifies the signature and fetches captured status, order, amount and currency before recording payment and activating the client. Payment retries reuse the existing order. No live account connection or successful payment is implied by fixture tests.

## Gmail setup

Enable Gmail API in Google Cloud. Create a Web application OAuth client. Configure the consent screen, relevant test users while in testing, and the exact redirect URI:

`http://localhost:5000/api/integrations/gmail/callback`

Set `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REDIRECT_URI` in `server/.env`, restart, then click **Connect Gmail** in a lead's workbench. Requested scopes: `gmail.send` and `gmail.readonly`. Google may require app verification for wider production use. Only the connected mailbox is accessed. Refresh tokens are encrypted using a key derived from `JWT_SECRET`; changing that secret requires reconnecting Gmail. Disconnect removes the saved credential; revoke access in Google Account settings to revoke the grant itself.

Existing `GMAIL_USER` / `GMAIL_APP_PASSWORD` SMTP setup can send emails without OAuth, but inbox sync requires OAuth. Sending returns accepted/failed/not-configured states; SMTP acceptance is not proof of delivery.

References: https://developers.google.com/identity/protocols/oauth2/web-server and https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.messages/list .

## Razorpay and public links

Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`, using test keys first. Enable automatic capture in the Razorpay dashboard as appropriate for your account. Subscribe `payment.captured` to your public backend `/api/webhooks/razorpay` endpoint. The raw-body signature is validated and the gateway record is independently fetched before updating payment status.

Set `FRONTEND_URL` to a URL clients can open. Localhost links work only on the local machine. Match `ALLOWED_ORIGINS` to the frontend origin and set `VITE_API_URL` to the backend API. Serve the project logo with deployment assets; email currently embeds `client/public/anukode-logo.png` when present.

Reference: https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/ .

## Storage and verification

Discovery leads expire 24 hours after creation. Unanswered leads (including manually pitched leads) are deleted automatically by the running backend worker and pruned when opening/exporting the lead list. Expired lead messages and private conversation links are deleted with the lead. Replied leads, deals marked ready and converted clients are retained. The server CSV snapshot is refreshed after cleanup; previously downloaded CSV files are outside server control.

The lead list provides Pitch / conversation and Mark pitched manually. A successful email acceptance marks the lead pitched; a prepared WhatsApp link does not. Opening the admin conversation marks returned inbound messages read. Unread replies are shown across admin pages with a 15-second refresh while visible. Portal replies are immediate database records. Connected Gmail is polled by the backend worker in batches of five recently email-pitched leads per tick (up to 30 days after pitching); more leads take multiple ticks, and provider failures can delay synchronization. Keep the backend running and Gmail connected for background inbox checks. Manual inbox sync is still available.

Run `npm run db:migrate` from `server` after pulling these changes. Migration 006 adds social/audit fields, conversations and Gmail account/state storage. All admin workflow endpoints require the existing admin JWT. Private links grant access only to their associated form/conversation/payment. API responses are not cached, and private tokens/OAuth codes are masked in request logs.

No production email, WhatsApp message or charge was sent during verification. Provider fixture tests covered OAuth, MIME logo generation, reply import, deal readiness, single-use requirements, concurrent order reuse, invalid signatures, uncaptured payments, captured verification and webhook replay. The earlier live OpenStreetMap restaurant discovery is independent of Gmail/Razorpay configuration.
