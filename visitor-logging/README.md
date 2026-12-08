# Portfolio Visitor Logging (Google Sheet)

This folder contains a Google Apps Script that keeps one row per visitor in
a Google Sheet (repeat visits update the row). It pairs with
`visitor-tracker.js` in the repo root, which is included on every page.

Columns: Timestamp (first visit), Last Visit, IP, City, Region, Country,
Visit Count, Visitor ID, Page, Referrer, User Agent.

> **Privacy note:** This stores visitors' IP addresses and approximate
> location. If you publish this site in a region with privacy laws (e.g.
> GDPR), disclose this in a privacy policy and consider getting consent.
> IP and location come from the public lookup service ipapi.co (free tier
> rate-limited), called from the visitor's browser.
>
> **Hostname note:** A browser cannot read a visitor's device hostname.
> The `site` column is the hostname of the page visited; the `ISP / Org`
> column is the closest network-identifying field available.

## 1. Create the Google Sheet

1. Create a new Google Sheet (e.g. "Portfolio Visitors Log").
2. Open **Extensions → Apps Script**.
3. Delete the default `Code.gs` content and paste in the contents of
   [`Code.gs`](./Code.gs) from this folder.
4. Save the project (give it any name, e.g. "Portfolio Visitor Logger").

The script writes to a tab named `Portfolio Visitors`, or the first tab if
that name doesn't exist. If the sheet is empty it adds these headers. An
existing sheet must already have its columns in this order.

| Timestamp | Last Visit | IP | City | Region | Country | Visit Count | Visitor ID | Page | Referrer | User Agent |
|---|---|---|---|---|---|---|---|---|---|---|

Every visit is also appended to a `Page Views` tab (created automatically)
with one row per page view: Timestamp, IP, City, Region, Country, Visitor ID,
Page, Referrer, User Agent.

After editing the script, redeploy via **Deploy → Manage deployments →
Edit → New version**.

## 2. Deploy as a Web App

1. In the Apps Script editor, click **Deploy → New deployment**.
2. Select type **Web app**.
3. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy**, authorize the requested permissions, and copy the
   generated **Web app URL**.

## 3. Configure the site

1. Open `visitor-tracker.js` in the repository root.
2. Replace `YOUR_APPS_SCRIPT_WEB_APP_URL_HERE` with the Web app URL from
   step 2.
3. Commit and deploy the site. Each page view will append a row to your
   Google Sheet.

## Notes & limitations

- Visitor ID is a random ID stored in the browser's `localStorage`, so
  it only groups visits from the same browser. Clearing site data or
  using incognito/another device registers as a new visitor.
- Location is approximate (based on the ISP-assigned IP), not GPS.
- If the ipapi.co lookup fails or is blocked (e.g. by an ad blocker),
  the visit is still logged, but the IP, location, and ISP fields are
  empty.
- If you redeploy the Apps Script (not just update code and save), you
  must create a **new version** under **Deploy → Manage deployments** or
  the live URL will keep serving the old code.
