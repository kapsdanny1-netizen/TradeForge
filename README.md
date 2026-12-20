# TradeForge — multi-asset demo

TradeForge is a Next.js 14 read-only market workspace for forex, cryptocurrency and US stocks. Order placement and broker connections are unavailable; it does not send real or simulated orders, hold funds, or offer deposits or withdrawals.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. To enable stock quotes, obtain a free Finnhub API key and add `FINNHUB_API_KEY=your_key` to `.env.local`, then restart the server. The key stays on the server. A production build can be checked with `npm run build` and run with `npm start`.

## Market data

- **Forex:** Frankfurter daily USD reference rates, converted into the displayed pairs. These are daily reference rates, not streaming prices; change is unavailable.
- **Crypto:** public Binance ticker WebSocket in the browser, with a server-side public REST snapshot fallback. Crypto percentage change is the exchange's rolling 24-hour change.
- **Stocks:** Finnhub quote endpoint via the server, with an optional free-tier API key. Percentage change is versus the previous close, not a rolling 24-hour change. Quotes can be delayed, unavailable, or stale when the market is closed.

The server polls and caches snapshots for approximately one minute. APIs can be unavailable due to network restrictions, regional access, rate limits, credentials, or market hours. Assets start without a price and display **Unavailable** until a provider responds; previously received but unavailable or old market quotes are labelled **Stale**. Quotes are for information only; orders and stop triggers are disabled. The browser attempts to reconnect the crypto stream. No provider availability is guaranteed. Logos come from CoinMarketCap metadata and Finnhub company profiles (if configured); unavailable logos use a generic icon and Forex uses currency flags. The sandbox environment may block these external APIs; deploy to a host and browser with access to the providers to receive quotes. Crypto charts request USDT-pair bars from Binance; stock historical charts are unavailable. These chart endpoints refresh every 15 seconds, not tick-by-tick, and depend on provider access and market hours. Forex historical charts are unavailable and show an error instead of generated candles. The portfolio equity curve remains illustrative.

## Previous demo records

Trading is disabled. The app preserves existing demo balances, positions, history, and notes in browser localStorage without opening, closing, or automatically modifying positions. Portfolio and journal pages can show old simulated records; they are not real broker accounts. Clearing site data resets local records. Accounts use Supabase Auth with required email confirmation; see setup below.

## FCS WebSocket market data

Set `FCS_WEBSOCKET_KEY` in `.env.local` (server-side only) and restart Next.js. Each viewer opens a short-lived FCS v4 relay that subscribes to the terminal's forex, Binance crypto, and NASDAQ stock symbols. Its received prices are relayed to the browser over `/api/market-stream` using server-sent events; the credential is never included in the browser bundle or stream. Received FCS quotes take priority while fresh; the existing data sources and demo values remain available when FCS is unavailable. The quote time shown is the server's receipt time, not a guarantee of exchange-time freshness; FCS may delay data depending on the plan. Changes are not calculated from FCS candle opens, so the change display is unavailable for those quotes.

An FCS **WebSocket** entitlement is required, and access to crypto, stocks, individual symbols, and update rates depends on the provider's plan. Unsupported subscriptions simply receive no data. Market hours, networking, and provider limits also affect availability. The FCS relay uses a Node.js function with outbound access to `ws-v4.fcsapi.com`. Each browser tab creates an upstream connection for up to 45 seconds; the browser automatically reconnects when the response ends, staying within the configured 60-second function duration. This consumes one FCS connection per viewer and Vercel function execution time; plan limits, costs, function duration settings, network interruptions and connection quotas can disrupt updates. The public endpoint has no user authentication or distributed rate limiting, so protect it before sharing broadly; otherwise visitors can consume your FCS connection allowance. For larger deployments, use an authenticated shared streaming service instead. Initial historical candles older than their allowed interval are discarded. No orders are available even when FCS market quotes are available. Run `npm test` to test quote normalization and rejection.

## CoinMarketCap setup and key check

CoinMarketCap is an optional, server-side CLI starter; it is not yet connected to the terminal's quote feeds. In `.env.local` (create it if absent), add the following line and replace the value locally:

```dotenv
CMC_PRO_API_KEY=your_key_here
```

Do not put the key in a `NEXT_PUBLIC_` variable, source code, Git, or browser code. `.env.local` and `.env` are ignored; `.env.example` contains only an empty placeholder. If `.env.local` already exists, append the line rather than overwriting existing settings. Next.js loads `.env.local` automatically; the CLI explicitly uses `@next/env` to apply the same loading rules. For deployments, set `CMC_PRO_API_KEY` as a sensitive server-side Vercel environment variable and redeploy.

```bash
npm run cmc -- check           # GET /v2/simple/price?id=1
npm run cmc -- map 100 1      # lookup IDs, names and slugs; page through with start
npm run cmc -- prices 1,1027  # one bundled price request by CMC ID
```

Confirm asset names and slugs in the map before selecting IDs: symbols can be ambiguous. Each CLI invocation uses an in-memory 60-second cache and combines identical concurrent requests. The cache is process-local, so separate command invocations or serverless instances do not share it. A 429 is retried once after 60 seconds; daily or monthly quota exhaustion may take longer to reset. API credit use and endpoint availability depend on your plan. These CLI calls do not place orders. Run `npm test` for offline mocked client tests. The CMC API host must be reachable from your machine to test a real key.

## Market charts

The terminal displays historical candlesticks for the supported Binance USDT crypto pairs and refreshes them every 15 seconds. Availability depends on Binance access and market conditions. Forex and stock historical charts are currently unavailable and display an error instead of generated candles. Quotes and chart bars can come from different sources. The portfolio equity curve remains illustrative.

The landing-page market card and terminal use provider quotes rather than illustrative prices. Binance access is region-dependent, FCS requires an active WebSocket entitlement, and Finnhub stock quotes and logos require `FINNHUB_API_KEY` in `.env.local` or your deployment environment. CoinMarketCap cryptocurrency IDs are checked against its public ID map and metadata logos are cached server-side. The FCS public demo key is not used for market quotes.

## Authentication and email verification

TradeForge uses Supabase Auth email/password accounts. All workspace pages require a server-validated session with a confirmed email; the public landing page and market-data APIs remain public. Registration sends a verification email, and the confirmation link must be opened in the browser where registration was started. The account menu supports sign-out. Auth fails closed if Supabase is unreachable or not configured.

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` and in the Vercel project environment (the integration's `NEXT_PUBLIC_SUPABASE_ANON_KEY` is also accepted). These are the client-safe URL and publishable/anon key, **never** a service-role/secret key. Add the deployment's exact `https://YOUR_DOMAIN/auth/callback` and local `http://localhost:3000/auth/callback` to Supabase Authentication → URL Configuration → Redirect URLs, and set the production Site URL to your actual deployed site. Add preview callback URLs you intend to use as well. Do not use a broad wildcard. Keep email provider enabled, email confirmation required, and unverified sign-ins disabled in Supabase Auth settings. Supabase's default email service is rate-limited and may only send to authorized addresses; configure custom SMTP for public signups.

Authentication protects workspace routes, not the public data endpoints. Existing demo journal, settings, and portfolio data remain in browser localStorage, now scoped per Supabase user ID; they are not synced to Supabase or protected from someone with access to the same browser profile. Legacy unscoped demo data is not automatically imported and remains untouched. This app does not support broker execution.
