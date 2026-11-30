# Baby Survey

A responsive prenatal and postnatal protection survey based on the supplied paper-form reference. Illustration areas are intentionally left as styled placeholders so artwork can be inserted later.

## Data flow

```text
React survey → POST /api/submit-lead → Cloudflare Pages Function
             → Google Apps Script Web App → Google Sheet
```

The Apps Script URL remains a server-side Cloudflare secret and is never exposed to the browser.

## Run locally

Requires Node.js 18 or newer.

```sh
npm install
npm run dev
npm test
npm run build
```

Vite serves the form locally. A complete submission requires the Pages Function environment (for example, Cloudflare Wrangler) and the webhook binding.

## Google Sheet setup

The form writes to the existing `Baby Fair Survey` tab in the [Leads Gathering spreadsheet](https://docs.google.com/spreadsheets/d/1PWhuDutSTs1Bg2lirVozX75ToFkvvnQBhF0Lmethncw/edit?gid=764109438#gid=764109438). It expects these exact headers in row 1, in order:

1. Full Name
2. Contact Number
3. Last 4 Digits of IC
4. Age
5. Occupation
6. Current Stage
7. Current Week of Pregnancy
8. Expected Due Date
9. Baby's Age
10. Number of Children
11. Parental Protection Check
12. Main Concerns
13. Existing Insurance Coverage
14. Current Insurance Company
15. Previous Insurance Agent Satisfaction
16. Roadshow Location
17. Presentation Done
18. Potential Follow Up
19. On the Spot Close Case
20. ANP
21. Gave out Gifts?
22. Gift Details
23. Remarks
24. Agent Name
25. Agent ID
26. Agent Email
27. GM Name
28. Submission Timestamp
29. Submission ID
30. Email Sent Timestamp

## Google Apps Script setup

1. Open the **Leads Gathering** spreadsheet and choose **Extensions → Apps Script**.
2. Replace the editor contents with [`google-apps-script/Code.gs`](google-apps-script/Code.gs).
3. Choose **Deploy → New deployment → Web app**.
4. Run as the deploying account and select the access level appropriate for public form submissions.
5. Copy the deployed `/exec` URL.

The destination spreadsheet ID and `Baby Fair Survey` tab name are configured directly in `Code.gs`, so no Script Property is required. The script generates the submission timestamp on the server using the spreadsheet's `Asia/Kuala_Lumpur` timezone. It also verifies every header, protects against formula injection, preserves the contact number and IC digits as text, and uses a script-wide lock for concurrent submissions. Deploy a new Apps Script version whenever `Code.gs` changes.

To verify spreadsheet access from the Apps Script editor without adding a row, select and run `testDestinationConnection`. Do not run `doPost` from the editor: its request-body event is supplied only when the deployed web-app URL receives a submission.

After the main form's first Submit button is pressed, a popup collects Agent Name, Agent ID, Agent Email, GM Name, and follow-up questions. Agent Name and GM Name are optional; Agent ID and Agent Email are required. Presentation Done, Potential Follow Up, On the Spot Close Case, and Gave out Gifts? default to No and are not required. ANP (Annual Premium) appears and becomes required only when On the Spot Close Case is Yes. Gift Details appears when Gave out Gifts? is Yes, but remains optional. Remarks is optional. Agent Name, Agent ID, Agent Email, and GM Name are written to the response sheet as columns 24–27. The Apps Script only records submissions; it does not send agent-report emails.

## Cloudflare Pages setup

1. Connect this repository to Cloudflare Pages.
2. Set build command to `npm run build` and output directory to `dist`.
3. Add an encrypted environment variable named `GOOGLE_SHEETS_WEBHOOK_URL` containing the Apps Script `/exec` URL.
4. Deploy or redeploy the Pages project.

Do not prefix the secret with `VITE_` and do not commit the real URL.
