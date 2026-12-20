# TradeForge — multi-asset demo

TradeForge is a Next.js 14 trading **simulation** for forex, cryptocurrency and US stocks. It does not connect to a broker, send real orders, hold funds, or offer deposits or withdrawals.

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

The server polls and caches snapshots for approximately one minute. APIs can be unavailable due to network restrictions, regional access, rate limits, credentials, or market hours. Assets start with explicitly labelled static **Demo data**; previously received but unavailable or old market quotes are labelled **Stale**. Stale quotes cannot open new orders or trigger stop orders. The browser attempts to reconnect the crypto stream. No provider availability is guaranteed. The sandbox environment may block these external APIs; deploy to a host and browser with access to the providers to receive quotes. The chart candles and equity curve are generated illustrations, not historical market data. Timeframe controls do not request historical data.

## Simulated trading

Each local browser account starts with $10,000 virtual funds. Market orders, stops, take profits, P/L, margin, history, and notes are calculated locally and saved in browser localStorage. Clearing site data resets the account. Stops are checked only while the app is open, and are not guaranteed to fill at the stop price. No account authentication or 2FA is connected. Never enter real credentials.

Forex size is in standard lots (100,000 base units), with simplified 100:1 margin. Crypto and stock size is in coins or shares, with simplified 1:1 margin and fractional quantities allowed. USDT is treated as equivalent to USD; no fees, interest, exchange rules or slippage are modelled. All figures are educational approximations, not financial advice or a substitute for a real trading system.

## FCS WebSocket market data

Set `FCS_WEBSOCKET_KEY` in `.env.local` (server-side only) and restart Next.js. A single FCS v4 client per Node.js process subscribes to the terminal's forex, Binance crypto, and NASDAQ stock symbols. Its received prices are relayed to the browser over `/api/market-stream` using server-sent events; the credential is never included in the browser bundle or stream. Received FCS quotes take priority while fresh; the existing data sources and demo values remain available when FCS is unavailable. The quote time shown is the server's receipt time, not a guarantee of exchange-time freshness; FCS may delay data depending on the plan. Changes are not calculated from FCS candle opens, so the change display is unavailable for those quotes.

An FCS **WebSocket** entitlement is required, and access to crypto, stocks, individual symbols, and update rates depends on the provider's plan. Unsupported subscriptions simply receive no data. Market hours, networking, and provider limits also affect availability. The FCS integration requires a long-running Node.js server and outbound access to `ws-v4.fcsapi.com`; process-local connections are not shared between server instances and are unsuitable for stateless/serverless deployments without a separate streaming service. Initial historical candles older than their allowed interval are discarded. Stops, orders, and balances remain entirely local simulations even when FCS market quotes are available. Run `npm test` to test quote normalization and rejection.
