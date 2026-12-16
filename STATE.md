# STATE — SAMUSIGNAL AI

## v1.50.0 — 🏛 AI GOLD page: AI GOLD INTELLIGENCE Phase 1 dashboard, sirf dekhna (AI GOLD v1.0.0) (16 Dec 2026, user "Yes")
- Plan (16 Dec final, [Whiteboard](https://claude.ai/artifact/TNLmuH87u3eVi6MFD1A4Tt)): AI GOLD INTELLIGENCE ka phone hissa isi app me ek page (Flutter nahi). Phase 1 = sirf dekhna, koi order / command nahi.
- Naya `aigold.html` + `src/aigold.js` (UI) + `src/aigoldrules.js` (pure) + `tests/aigold.test.mjs` (7 test). Home doosre box me 7th button 🏛 AI Gold (#agiBtn, gold + silver mirror), box 6 → 7 column (390px par sab label fit).
- Data: VPS collector (repo AI-SAMU-INTELLIGENCE v0.2.0) har 30 sec Firebase `/personalfx/aigold/<last4>` (forexdiagnosis). Page har 15 sec padhta (~1-2 KB).
- Dikhata: VPS / MT5 / EA GUARD chips, risk banner (OK / WARN / DAILY_STOP / MAXDD_STOP / EMERGENCY / NOT_DEMO…), equity (cent = USD bhi), balance / floating / margin level, equity 24h line, aaj / hafta / mahina realized P/L, daily loss 3% + max DD 5% bars (EA ki ginti), naye trade allowed / band, khule trade, engines (AI Phase 3, Fixed Phase 2, Hedge Ladder shuru me band).
- Data 3 min se purana = poori screen dhundli + peeli patti. Data nahi = install ka sandesh.
- Tests 140 pass. Playwright (390px, nakli Firebase) se good / stale / empty + home row jaancha.

## v1.49.3 — 🏠 Home: 6 lambi patti ki jagah Scan jaisa doosra box (12 Dec 2026, user)
- User: "Gold Killer, Buy ya Sell, Copy, Pattern, Agent, Scalp — Scan / Council / Flow wale box jaisa neeche ek aur row; patti hata kar box jaisa".
- `index.html`: naya `.hTools.hApps` (#hApps) — ek row, 6 button: 🥇 Gold · 🎯 Buy/Sell · 🔁 Copy · 🧩 Pattern · 🤖 Agent · ⚡ Scalp. ID wahi (#gkBtn app.js se GOLD kholta), rang wahi (har button ka apna gradient). Purani `.dcBtn` patti markup se hati (CSS pada hai, nuksaan nahi).
- Playwright (390px): dono box ek jaise, kuch overflow nahi, ⚡ Scalp dabane par scalp.html. Tests 133 pass.

## v1.49.2 — 🤖 AGENT v1.2.0: NO TRADE hataya, faisla phir v1.0 jaisa — par record imaandar (12 Dec 2026, user "V1.2")
- User: "NO TRADE wala option nikaal ke pehle wala version rakhna". Preview (asli gold 15m par v1.0 vs v1.1 saath-saath) dikhaya; user ne beech ka raasta v1.2 chuna.
- `src/agentrules.js`: `decide` disha = v1.0 (10 engine ka wazan wala jod; samooh sirf jaankari). `quality` = v1.0 niyam (10+ trade, 55%+, +0.1R+, 5+ engine, agreement bucket ghaate ka nahi), `MINREC` 10, `recOf` buckets phir 0–4 / 5–6 / 7–8 / 9–10.
  Record v1.1 jaisa hi: spread gina + LIMIT 0.1 ATR aage jaane par bhara + chune pair ka TwelveData lamba record.
- `src/agent.js`: `NT` = hamesha false (⛔ NO TRADE kabhi nahi), Setting se NO TRADE toggle hata, samooh card hata, agreement x/10 phir. Auto Paper har ANALYSIS par.
- Jaanch (asli gold 15m, wahi data): v1.0 aur v1.2 ka faisla bilkul ek (SELL 6/10, score −1.15); record v1.0 21 trade 52% +0.05R (spread nahi) vs v1.2 16 trade 44% −0.12R (spread ke baad).
- Tests 133 pass (3 test v1.2 ke liye badle). Playwright se asli gold data par page dekha.

## v1.49.1 — ⚡ SCALP v1.1.0: upar chart → 🔍 ANALYSIS button → tab 1 condition · 2 hari / laal % · 3 MT5 · 4 मैंने ट्रेड लिया (12 Dec 2026, user)
- User: "format ulta bana — pehle chart, uske neeche ANALYSIS ka button; analysis ke baad hi options dikhen".
- `scalp.html`: TradingView chart sabse upar (400px), neeche bada 🔍 ANALYSIS button. Pehle sirf chart + button + mere trade ka record.
- `src/scalp.js`: ANALYSIS = taaza data (feed / TwelveData) → us pal ki tasveer (`S.an`): condition, candle %, MT5, ✋ liya. Candle band ho jaye to "फिर ANALYSIS दबाओ".
  Peeche data sirf nateeja ginne ke liye (feed 15 sec, TwelveData 2 min); MT5 bhejne / ✋ liya se pehle bhaav taaza.
  Apna record = har candle ka pehla ANALYSIS (minute 1 ke baad, kisi bhi minute). Sujhav 60% se kam = MT5 dono button barabar.
- Tests 133 pass. Playwright (nakli feed) se pehle / baad ANALYSIS jaancha.

## v1.49.0 — ⚡ SCALP 5M page: chal rahi gold 5m candle HARI / LAAL % (asli data) + MT5 + ✋ मैंने ट्रेड लिया (SCALP v1.0.0) (12 Dec 2026, user "Final")
- User: "पहले लाइन मार्केट कंडीशन (बाय / सेल), दूसरी हरी / लाल candle %, उसके नीचे MT5 बटन, उसके नीचे मैंने ट्रेड लिया" + TradingView live chart; "डायग्नोसिस पूरा रियल हो, कुछ भी फेक नहीं".
- Naya `scalp.html` + `src/scalp.js` (UI) + `src/scalprules.js` (pure) + `data/scalp-prob.json` (table) + `tools/scalp-prob.mjs` (table banane wala) + `tests/scalp.test.mjs` (9 test). Home par ⚡ SCALP 5M button (#scBtn, neela). Sirf GOLD (table sirf gold ki).
- Table: Exness gold M1, 11 Aug–19 Nov 2026 (IST), 19,944 poori 5m candle. Minute 1–4 × chaal ($0–0.3 / 0.3–1 / 1–2 / 2–4 / 4+) → candle usi taraf band %: min1 53–88%, min2 54–94%, min3 54–97%, min4 59–99%; dono aadhe me sthir (±2).
  Par us minute se close tak bhaav aage badha sirf 48.2–51.6% → kamai ka kinara NAHI; page har baar laal chetavni dikhata.
- Line 1 condition = 1H EMA20 + slope 2 (bhaav upar + EMA chadh = BUY). Asli record: BUY ke baad 5m candle hari 48.6% (7,778), SELL ke baad laal 50.8% (10,637) — ~50%, page yahi likhta + abhi ke feed par bhi ginta.
  (15m / 30m / 1H EMA20 / 50 sab try kiye: 48–51%, koi edge nahi.)
- Sujhav sirf 60%+ par (warna "रुको"). 🚀 MT5 BUY / SELL MARKET → personalfx/orders (src "SAMUSIGNAL AI SCALP"), confirm + REAL chetavni, default pehla DEMO. ✋ liya: BUY ask par, nateeja candle close (hisaab) ya "बंद किया".
  Page ka apna record (isi phone, minute 1–2 ka pehla sujhav, spread $0.25 ke baad) 0 se shuru; 50 se kam = "भरोसा मत करो".
- Data: MT5 feed har 5 sec (0 credit); TwelveData fallback har 1 min 5m + 10 min 1H. Tests 133 pass. Playwright (nakli feed) se page jaancha.

## v1.48.3 — 🥇 GOLD: app raat / range par START nahi rokta (EA v1.20, GK app v1.8.4) (11 Dec 2026, user bug)
- User: START dabane par trade nahi lag raha. EA (1.19) ke chart par purani setting (UseNightStop / StartRangeMax 7) chalu → status `rng.on` true → app ka `rangeNow()` START bhejne se pehle hi rok deta tha.
- `gold-killer/index.html`: `send()` aur START button se nightNow / rangeNow rok hati — sirf NEWS (app newsLock ya EA news.block) rok. Baaki EA ka jawab. EA v1.20 me ye rok hai hi nahi (const).
- GK app 1.8.4, sw sgkc-v1.8.4, app 1.48.3. Tests 124 pass (1 naya).

## v1.48.2 — 🤖 AGENT v1.1.0: imaandar record + 3 samooh + ⛔ NO TRADE (11 Dec 2026, user "Final")
- Audit (user: "faisla fake hai ya sach me analysis?"): analysis asli (koi random / nakli number nahi), par gold M1 101 din par app jaisa chala kar (har faisle par pichhli 300 candle):
  v1.0 ka faisla ghaate me — 15m 702 trade, jeet 47%, −0.10R spread ke baad; ✅ PAKKA bhi −0.15R (64 trade); 5m −0.08R; 1H +0.02R. Ulti disha usi plan se +0.15 / +0.24 / +0.42R (sakht fill + spread ke baad 15m ~+0.14R, 5m ~0) — sirf vichar, Lab me alag jaanch (forex data chahiye).
- Kamiyaan mili: 10 me se 7 engine trend hi naapte (7/10 = ek baat 7 baar); record sirf 300 candle (~20 trade); spread nahi gina; LIMIT chhoote hi bhara maana; hamesha trade (NO TRADE nahi).
- v1.1.0 (`src/agentrules.js`, `src/agent.js`, `src/data.js` `longBars`):
  (1) record me spread (XAU 0.25, JPY 0.012, baaki 0.00012; `spOf`) — BUY ask par bhare, SELL ask par band; LIMIT tabhi bhara jab bhaav 0.1 ATR aage gaya (`FILL_ATR`). `simTrade(..., {sp, fb})`.
  (2) chune pair ka lamba record: TwelveData 5000 band candle (TF + 1H, 1 credit har ek), 6 ghante localStorage `sai_ag_long_<tf>`; wazan (st) + record usi se (`analyzeMarket(..., {ext})`). Baaki market chhota record (ℹ).
  (3) 3 SAMOOH: Trend (trend, htf, mom, macd, struct, brk, sess) · Palat (rev) · Level / Candle (lvl, candle); samooh = wazan wala jod ka sign; disha = samooh raay ka jod. Agreement x/3, record bucket 1/3 · 2/3 · 3/3.
  (4) PAKKA = 50+ trade (`MINREC`), jeet 55%+, औसत +0.1R+ (spread ke baad), 2/3 samooh saath, us bucket ka record (10+) ghaate ka nahi. Warna ⛔ NO TRADE (Setting `noTrade` default ON) — plan sirf dekhne ko, Auto Paper nahi. Matrix / list / log me ⛔.
- Backtest v1.1 (gold, lamba record 5000 candle, test 66 din 15m / 77 din 5m): ek bhi PAKKA nahi bana → sab NO TRADE (un trade ka nateeja: 15m −0.19R, 5m −0.14R). Yani abhi gold par ye niyam trade nahi deta — sahi bachaav.
- Tests 123 pass (4 naye). Playwright + nakli feed / TwelveData par page jaancha (NO TRADE card, samooh, record, setting, log). Version 1.48.2.
- Baaki: SL/TP bot tabhi jab koi niyam lambe data par spread ke baad dono aadhe me plus; "ulti disha" + forex Lab me; Data Feed EA Bars_N 250 se badhana (vichar).

## v1.48.1 — 🥇 GOLD: 15 min / 1 TP (kul $5) + START par sirf news ki rok (EA v1.19, GK app v1.8.3) (10 Dec 2026)
- User Final (10 Dec): "START dabaun to 15 min me $5 profit aaya to sab trade band, ya 15 min ke baad jab bhi $5 aaye tab band. Rules kuch nahi, sirf news ke aadha ghanta pehle / baad trade nahi."
- EA = Samusignal `vps-ea/SAMU GOLD KILLER v1.19.mq5`: `KulTP_USD` 5 / `KulWinMax` 15 — 15 min window me BUY+SELL kul $5 par sab band + START khatam (side TP nahi); default 15 min / 1 TP; raat / range $7 / SAFE 5m-15m-L6 band; news rok + news SAFE EXIT + −$1500 hadd wahi. status `kul {tp, win, on}`.
- App: WINDOW me 15m chip, default 15 min / 1 TP (`cfg.k15` ek baar); `nightNow` / `rangeNow` ab sirf EA status (`night.on` / `rng.on`) par — EA v1.19 me default band, isliye app bhi nahi rokta. GREEN / RED jaanch wahi (sirf salah: "risk zyada"). START popup me "kul $5 par sab band". Tests 120 pass.
- Backtest (100 din, har 30 min START, 24 ghante): har START avg +$4.66, aadhe 13 min me band, 90% 40 min; −$1500 ~920 START me 1 (raat band ~2100 me 1).

## v1.48.0 — 🤖 AGENT page: 10 engine vote + EK final trade (AGENT v1.0.0) (9 Dec 2026)
- User (9 Dec, "AT Trading AI Agent" ke screenshot): "aisa app jisme ek trade aur baaki sab uska decision dikhe, jisse final trade lena aasaan ho" → "समूह सिग्नल में एक नया पेज".
  Markets: forex majors + XAUUSD (BTC / oil / silver nahi — user BTC trade nahi karta).
- Naya page `agent.html` + `src/agent.js` (UI) + `src/agentrules.js` (pure logic) + `tests/agent.test.mjs` (11 test). Home par 🤖 AGENT button (baingani, #agBtn).
- 10 engine (alag-alag type, taaki agreement ka matlab ho): Trend (EMA 20/50), Bada Trend (1H EMA50; 1H chart par H4), Momentum (RSI), MACD, Structure (HH/HL),
  Breakout (20 candle), Reversal (BB + RSI, ulta), Levels (S/R), Session (Asia range), Candle (engulfing / 3 candle).
- ASLI score (nakli nahi): har engine ki accuracy isi pair ki pichhli candles se walk-forward (vote ke 4 candle baad — 5m par 6 — bhaav usi taraf? sirf us waqt tak ka data).
  Wazan: < 15 vote = 0.5, 50% se kam sahi = 0, 60% = 1, 70%+ = 2. Wazan wale vote = disha. Hamesha EK trade (NO TRADE nahi).
- Trade = sirf LIMIT (user ka real style): BUY paas ke swing low (0.25–1.2 ATR) par, na ho to 0.5 ATR pullback; SL ~1 ATR (level ke 0.3 ATR paar), TP1 = 1R, TP2 = 2R.
  Yahi niyam pichhli candles par (ek waqt ek trade, LIMIT 2 ghante, 24 ghante hold) = "Isi niyam ka asli record" + agreement-wise (0–4 / 5–6 / 7–8 / 9–10).
  Quality: ✅ PAKKA = 10+ trade, jeet ≥ 55%, औसत ≥ +0.1R, 5+ engine saath, us agreement ka record ghaate ka nahi; ⚠ KAMZOR; ℹ KAM DATA (< 10 trade).
- Tabs: 🎯 Signal (FINAL card + price map chart + 10 engine "kyun" + Engine Matrix 8 market + saare market list) · 📊 Analysis (TF ladder M1–D1, alignment, market links
  1H correlation 1D / 3D, session journal Asia / London / Overlap / NY PM) · 📍 Levels (24h price map — candle-time, asli volume nahi; key zones MAJOR / STRONG / MINOR;
  stop pools; open gaps FVG) · 📝 History (Paper / ✋ लिया / 📜 Signals log) · ⚙ Setting (Auto Paper, LIMIT validity, engine ON / OFF).
- Data: MT5 feed `/feed/bars/<tf>` + `/feed/bars/1h` (saare market ek fetch, 0 credit) → feed band to sirf chuna pair TwelveData se. H4 / D1 = 1H se.
- Paper (Auto ON) / लिया: patternrules ke newTrade / feedTrade (TP = TP1). localStorage `sai_ag_*` (cfg, trades, log, sym, tf, expN). MT5 button abhi NAHI.
- Playwright + nakli Firebase feed par jaancha (saare tab, matrix se market badalna, auto paper, log). Tests 119 pass. Version 1.48.0.
- Baaki: 20–25 paper trade ke baad MT5 (PERSONAL FX) tay; SAMU Backtest Lab me AGENT niyam ka bada backtest (101 din M1) — app ka record sirf ~300 candle ka;
  PATTERN page ka best pattern 11th engine ban sakta hai.

## v1.47.6 — 🥇 GOLD: GREEN par WhatsApp sandesh + GREEN hisaab (EA v1.18, GK app v1.8.2) (8 Dec 2026)
- User (8 Dec): "Telegram par GREEN ka sandesh bahut baar nahi aata — app se bhi confirmation chahiye: 'अंकुश आपको ग्रीन सिग्नल आ गया है, आप एक बार ट्रेड चेक कीजिए'" → WhatsApp Final.
- Jaanch: Telegram chalu tha (aakhri 22:44 IST OK). Sandesh na aane ki wajah niyam: app ki ring aur EA ki GREEN jaanch alag; GREEN 2 min lagatar; 30 min me ek; START chalu / raat / market band; Telegram ek hi koshish.
- EA = Samusignal `vps-ea/SAMU GOLD KILLER v1.18.mq5`: WhatsApp (CallMeBot, `WaPhone`, `WaApiKey`, `WaName`) Hindi sandesh + Gold bhaav + AM/PM samay; Telegram / WhatsApp fail → `AlertRetrySec` 60 baad ek baar dobara;
  `grn.wa` + `grn.log` (aakhri 15 GREEN daur: [since, sec, SENT|SHORT|START|GAP, mt5, tg, wa]). GREEN niyam / 2 min / 30 min v1.17 jaise.
- App: `L.grnInfo` me WhatsApp, `L.grnLog` → EA tab "GREEN hisaab (aakhri 15)"; strategy page par WhatsApp setup. Tests 108 pass.

## v1.47.5 — 🧩 PATTERN v1.4.1: "⌛ नहीं भरा" trade list se apne aap hat-te (5 Dec 2026)
- User (5 Dec, screenshot): "nahi bhara wale trade list me se auto remove ho jaane chahiye".
- `purgeExp()` (har `saveTrades` + page khulte hi): `res === 'EXPIRED'` wale Paper / लिया dono list se hatao; ginti `sai_pt_expN` {paper, real} me —
  upar "⌛ nahi bhare / cancel N" me judti hai. Jeet % / Net / pattern table par asar nahi (wo sirf bhare + band trade ginte). RESET us list ki ginti bhi saaf.
- ✖ Cancel kiye (CANCEL) list me rehte hain. Tests 107 pass. Version 1.47.5.

## v1.47.4 — 🧩 PATTERN v1.4.0: 🚀 TRADE TO MT5 · PERSONAL FX (5 Dec 2026)
- User (5 Dec): "MT5 ka button ON karo, PERSONAL FX ko join — yahan se sirf ENTRY jayegi, baaki saara kaam PERSONAL FX karega".
- FINAL card me hara button **🚀 TRADE TO MT5 · PERSONAL FX** (purana 🔒 MT5 band hataya). Confirm ke baad Firebase `/personalfx/orders/<key>`:
  `{pair, type: BUY|SELL + MARKET|LIMIT|STOP, entry (MARKET = 0), live, at, exp 60, status NEW, src 'SAMUSIGNAL AI PATTERN', pat, batch 'P…', acct}` — DECIDE jaisa raasta.
- Sirf entry: app ka SL / TP **nahi** jaata. Lot, SL / TP, hedge, $2 cycle — EA (Strategy 6) ke niyam. LIMIT / STOP EA 60 min (AppPendingExpiryMin) me na bhare to hataata hai.
- LIMIT / STOP ka bhaav ab galat taraf ya bahut paas (0.05 ATR) -> MARKET (confirm me likha). REAL account par 🔴 chetavni; record kamzor / nahi ho to ⚠.
- Account: ⚙ Setting -> "🚀 MT5 · PERSONAL FX" card: button ON / OFF (default ON, `sai_pt_cfg.mt5`) + online accounts checkbox (`sai_pt_acct`). Kuch na chuna = pehla DEMO (REAL sirf khud chunne par).
- Bhejne ke baad EA ka jawab (EA ka intezaar / MT5 pe laga / SKIP / FAILED …) button ke neeche, 2 min tak har 3 sec.
- Playwright se nakli Firebase par jaancha: button, confirm text, order body (BUYSTOP @ entry, acct), PLACED status, Setting card. Tests 107 pass. Version 1.47.4.

## v1.47.3 — 🧩 PATTERN v1.3.0: hamesha EK trade + asli quality (✅ / ⚠ / ℹ) (4 Dec 2026)
- User (4 Dec): "NO TRADE ka sawaal nahi — market me hamesha koi pattern chalta hai (HH, LL, W, M, flag); us time ka sahi pattern pakad kar trade".
  Jaanch (Lab data, XAUUSD / EURUSD 5m–1H): 99.7% candle par koi pattern milta hai; NO TRADE sirf v1.2.0 ke record-filter se aata tha.
- `pickOne(r, rec)` (pickReal ki jagah): HAMESHA ek FINAL. q `ok` = fit + pass record (sabse zyada R); warna `weak` = fit (na ho to koi bhi) chart
  jiska record sabse achha (10+ trade, ghaate ka bhi); `norec` = record nahi -> sabse ooncha match; `none` = ek bhi pattern nahi (~0.3%).
- Final card par quality patti: ✅ PAKKA / ⚠ KAMZOR / ℹ RECORD NAHI + asli record ke number (ghaata ho to saaf "nuksan"). Ulte chart ka NO TRADE hataya, sirf "ulte:" naam.
- Paper / लिया trade me `q` save; Paper tab me **Quality** table (✅ vs ⚠ ka asli nateeja). Auto Paper sab quality ke liye.
- Tests pattern 13. Version 1.47.3.

## v1.47.2 — 🧩 PATTERN v1.2.0: FINAL = asli backtest record (nakli "bharosa" hataya) (4 Dec 2026)
- User (4 Dec): "scoring nakli na ho, asli data par ho; nahi hai to asli data se milao, phir score". Sach: v1.0–1.1 ka score chart ki banawat naapta tha
  (mere rakhe number), jeet ki sambhavna nahi; "Bharosa" me har saath wale chart ka +4 nakli tha (80 → 92). Dono hataye.
- SAMU Backtest Lab v0.9.11 `research/pattern-14/bt.mjs`: wahi `analyzeAll()` har band candle par, Exness M1 (30 symbol, 101 din), spread ke saath.
  Kul edge nahi (gold 15m ≈ 0R, forex 5m bada minus). Pass: 30+ fit trade, औसत R ≥ 0.10, pehle 60% / baad 40% dono R ≥ 0.05 → 36 / 1228 combo.
- `data/pattern-stats.json` (Lab ka output) + `pickReal(r, rec)`: FINAL sirf pass wale fit chart se (sabse zyada औसत R); ulti disha ka pass chart
  (R ≥ 80%) = NO TRADE; record nahi / ghaata = NO TRADE (fit chart ka record dikhata). Final card par "📊 Asli record": trade, jeet %, औसत R, A / B hissa.
- Baaki charts par bhi record (✓ / ✗). Paper ranking (`perfAdj`) abhi FINAL me nahi. Tests 13 (pattern). Version 1.47.2.
- Engine (detector) badle to Lab me `bt.mjs` dobara + nayi `pattern-stats.json` yahan.

## v1.47.1 — 🧩 PATTERN v1.1.0: sirf EK final chart, sabse upar (4 Dec 2026)
- User (4 Dec, live dekh kar): "3-4 signal, sabka SL TP alag — confusion. Ek hi perfect chart, sabse zyada sambhavna wala; wahi shuru me, baaki neeche".
- `analyzeAll`: disha = fit chart ke score ka jod (BUY vs SELL); ulti disha ka jod >= 90% = ⏸ NO TRADE (chart aapas me ulte).
  Us disha me sabse ooncha = ⭐ FINAL; rank me paper record ka asar (`perfAdj`: 10+ band trade wale pattern ko (jeet% − 50) × 0.3, ±10).
  Bharosa = score + 4 × saath wale chart − 8 × ulte (max 97) — score hai, guarantee nahi.
- UI: ⭐ ABHI KA EK CHART sabse upar (bada chart 320px, Entry / SL / TP lines, order type, Paper / लिया / 🔒 MT5).
  Baaki 13 neeche score kram me, sirf dekhne ke liye — bina SL / TP lines, bina button.
- Tests: pattern.test.mjs 11. Version app.js / sw.js / package.json 1.47.1.

## v1.47.0 — 🧩 PATTERN page: live chart + 14 pattern chart + Paper / लिया (PATTERN v1.0.0) (4 Dec 2026)
- User (4 Dec): "upar TradingView ka live chart, neeche ANALYSIS button; analysis ke baad 14 chart me jo fit baithe wo highlight ho, usi par paper trade.
  Trade MARKET / LIMIT / STOP — jo pattern fit ho uske niyam se SL / TP. ✋ मैंने ट्रेड लिया + MT5 button abhi block (kuch din paper ke baad MT5 tay karenge)".
- Naya page `pattern.html` + `src/pattern.js` (UI) + `src/patternrules.js` (pure logic) + `tests/pattern.test.mjs` (10 test). Home par 🧩 PATTERN button (neela, #ptBtn).
- 14 pattern: S/R range, HH/HL structure, M, W, Supply/Demand, Triangle, Head & Shoulders, Channel, Liquidity Sweep, Break & Retest, Fibo 50–61.8, Flag, Wedge, FVG.
  Har pattern score 0–100; >= 70 (Setting: 60–80) = FIT (sunehri chamak). Sabse ooncha = ⭐ FINAL; 2+ fit ek disha = STRONG; koi fit nahi = ⏸ NO TRADE.
- Order type (`orderPlan`): bhaav entry ke 0.25 ATR paas = MARKET; pullback wale (S/R, HH/HL, Zone, Channel, Sweep, Retest, Fib, FVG) = LIMIT;
  breakout wale (M, W, H&S, Triangle, Flag, Wedge) toote nahi = STOP, toote 0.6 ATR tak = MARKET, aage = LIMIT retest. RR < 0.8 = nahi.
- Data: MT5 feed (Exness) → TwelveData; sirf BAND candles + live bhaav. TradingView chart sirf dikhane ke liye (Setting: OANDA / FOREXCOM / PEPPERSTONE).
- 📝 Paper + ✋ लिया: 1-min candles se PENDING → bhara → TP / SL (ek candle me dono = SL), pending validity 4 ghante (Setting), 24 ghante = TIME.
  Pattern-wise + order-type-wise jeet % / net $ (0.01 lot). Auto Paper (default ON): har ANALYSIS ka FINAL apne aap paper me.
- 🔒 MT5 button sirf toast — order nahi jaata. Analysis 15 min tak hi trade layak.
- localStorage: `sai_pt_cfg`, `sai_pt_trades`, `sai_pt_sym`, `sai_pt_tf`. Version: app.js, sw.js, package.json 1.47.0; sw SHELL me pattern files.
- Baaki: kuch din paper ke baad MT5 ka tareeka (lot, kaunse pattern, kaunsa order type); pattern score kitna sahi — byPat table se.





## v1.46.7 — 🥇 GOLD: phone par GREEN khabar (EA v1.17, GK app v1.8.1) (4 Dec 2026)
- User (4 Dec): "ऐप नहीं खोला तो पता नहीं चलता कि GREEN है (aaj 26 min der)" → "A (MT5 push) और B (Telegram) दोनों; RED की सूचना नहीं".
- EA = Samusignal `vps-ea/SAMU GOLD KILLER v1.17.mq5` (PR #301): app `L.verdict` ka port har 15 sec; GREEN 2 min tika → MT5 push + Telegram; 30 min me ek.
- App: `L.grnInfo(st)` — info table "GREEN alert (phone)" (EA ka faisla, aakhri khabar, MT5 / Telegram haal); strategy page par setup ke kadam.
## v1.46.6 — 🥇 GOLD: EA v1.16 MEL / Smart Grid (GK app v1.8.0) (4 Dec 2026)
- User (4 Dec): "Final, मेल वाली स्ट्रैटेजी बना दो" — strategy lab ki Strategy 1 + 3 ka mel.
- EA = Samusignal `vps-ea/SAMU GOLD KILLER v1.16.mq5` (PR #300): reducer (side 4+ trade → naya + sabse ghata jod ≥ $1 par dono band),
  chaal wala gap (max $0.80, 0.3 × 5 min range), TP chhota ($30 / 3+ trade $10 / 6+ trade $2), chart START 60 min / 1 TP, loss hadd $1500.
- App: default `cfg` 60 min / 1 TP (`mel: 1` — purani saved setting ek baar badli), `L.sideTP(st, n)` (status.sg.tp) se side bar ka TP,
  info table me TP tier + Reducer + gap, strategy text MEL + backtest.
- Backtest 100 din, 10 run median: net +7,898 (v1.15 +4,322), DD max −1,499 (−2,304), bada loss 0 (2.1), recovery 3.3 din (25).
## v1.46.5 — 🥇 GOLD: 30 min range $7+ par START band + EA v1.15 jodi lot (GK app v1.7.0) (4 Dec 2026)
- User (4 Dec): "TRADE LO ke baad turant market ulta, basket gehri" — 07:55 IST GREEN 20 START (range $13.8, halka trend ↓) → L10, dd −$521.
- App: `L.START_R30 = 7` → verdict sidha RED "30 min me $X hila — $7 se neeche aane do"; START button + `send()` rokte
  ("MARKET TEZ: START BAND"); EA ka `status.rng.on` bhi maana jaata hai. Strategy text: jodi lot, bounce nahi.
- EA = Samusignal `vps-ea/SAMU GOLD KILLER v1.15.mq5`: lot 0.01×2, 0.02×2 … (PairLots), 0.20 bounce band, StartRangeMax 7.
- Backtest 73 din (GREEN START, raat band, −$1000 hadd): bade loss 5 / 9 → 1 / 1; net +6603 / +3466 → +4182 / +4634.
## v1.46.4 (copy page v1.3.1) — VPS tab: RAM kaun le raha (3 Dec 2026)
- Copy Manager v1.09 `vpsl.mt5ram` [{copy, name, login, server, mb}] — har terminal64 ki WorkingSet + apne MT5 ka login (AppData origin.txt -> config\common.ini). Page par "RAM कौन ले रहा है" table (400 MB+ laal, 250+ peela).
## v1.46.3 (copy page v1.3.0) — VPS tab: Copy wale MT5 dikhao / chhupao (3 Dec 2026)
- User: "sab app se ho, VPS ki zarurat kam, ek VPS par 5-6 account". Copy Manager v1.08 halka mode: MT5 khidki chhupi (default), khaali profile + MaxBars 5000. Page: VPS tab me haal (`vpsl.hidden`) + button -> `/copy2/opts/show`.
## v1.46.2 — home ke teeno bade button ka alag rang (3 Dec 2026)
- User: 🥇 GOLD KILLER · 🎯 BUY YA SELL · 🔁 COPY TRADING — teeno ka rang alag, dark theme me thoda colourful mirror finish.
- `index.html`: `#gkBtn` sunehra (pehle jaisa), `#dcBtn` hara-teal, `#cpBtn` jamuni; teeno par upar ka safed chamak (`::after`) + andar ki patli lakeer.
- Sirf CSS; kaam / click pehle jaisa. Test: teeno ke gradient alag.

## v1.46.1 (copy page v1.2.0) — Edit me account number badlo (3 Dec 2026)
- User: "Edit dabaya, naye account ki detail daali, save kiya to ho jaana chahiye — hatane ki zarurat na pade". Ab Edit me Login badal sakte: naya password zaroori; save par ek Firebase multi-path PATCH `/copy2`: naya `acc/<new>`, `acc/<old>` + `st/<old>` null, aur master ho to uske saare slave `master` -> naya. Confirm me khule trade / slave ki ginti. Copy Manager purana terminal band + naya chalu khud karta hai.
- `replacePlan()` + validate (origLogin) — tests copy.test.mjs.
## v1.46.0 — 🥇 GOLD: raat 12–7 START band + EA loss hadd $1000, 85+ block hataya (GK app v1.6.0) (3 Dec 2026)
- User (3 Dec): basket ka kul loss $1000 par band; raat 12–7 IST koi trade nahi (START dabane par bhi); 85+ block hatao.
- App: `L.nightIST()` (00:00–07:00 IST) → verdict sidha RED "raat 12–7 baje START band"; START button + `send()` dono rokte
  ("RAAT 12 – 7 BAJE: START BAND"). EA ka `status.night.on` bhi maana jaata hai. `L.START_BLOCK` / 85+ block hataya
  (backtest: risk 85+ par 95 START, sab plus — wo block sirf chhote profit rokta tha).
- EA v1.14 ka `status.loss {lim, t, why}` aaye to alert "LOSS HADD — sab band".
- EA = Samusignal `vps-ea/SAMU GOLD KILLER v1.14.mq5` (BasketLossUSD 1000, UseNightStop 00:00–07:00).
- Backtest (101 din, har 30 min START): abhi −$1,863 / −$9,538 → +$6,253 / −$252; sabse bura START −$3,973 → −$1,002.

## v1.45.3 — 🥇 GOLD: asli AVOID kaaran + risk 85+ par START band (GK app v1.5.3) (3 Dec 2026)
- Bug: har sidhe-RED (jhatka / SAFE EXIT / news) par line "AVOID — news ke paas" likhti thi, news 8 ghante door ho tab bhi.
  Ab asli kaaran: "abhi 5 min me $17 ki chaal" / "SAFE EXIT 20 min pehle (10 min aur ruko)" / "news 20 min me (USD NFP)".
  Kai ho to priority: news paas > SAFE EXIT chalu > abhi ka jhatka > haal ka SAFE EXIT.
- User (3 Dec): risk 85–100 par galti se START dabe to bhi trade nahi. `L.START_BLOCK = 85`; START button aur `send()`
  dono roke ("RISK x/100 — START BAND" popup). Risk 50–84 RED par "Phir bhi START" pehle jaisa.
  Seema: sirf app ka button; MT5 chart ka START nahi rukta. Sidha-RED (news / SAFE EXIT / jhatka) ke points 0 hain,
  to score 85 se kam ho sakta hai — tab "Phir bhi START" milta hai.

## v1.45.2 — 🥇 GOLD: ANALYSIS ka FAISLA phir dikhe (GK app v1.5.2) (3 Dec 2026)
- Bug (user screenshot): lamba ANALYSIS result me upar ka FAISLA box (⛔ AVOID / ✅ TRADE LO) dikhta hi nahi tha.
  Wajah: `.mask` neeche chipka (align-items:flex-end) aur scroll nahi — screen se lamba popup upar se kat jaata tha.
- Fix: `.mask` overflow-y:auto + align-items:flex-start, `.sheet` margin-top:auto (chhota popup ab bhi neeche),
  `modal()` khulte hi scrollTop 0. Neeche "Band karo" ke paas bhi **FAISLA: ⛔/✅ …** box.
- Record line: N / 20 START · RED · GREEN · pata nahi · kul $ (aur RED par START ka nateeja).

## v1.45.1 — 🥇 GOLD: START RECORD (GK app v1.5.1) (3 Dec 2026)
- User: "RED aane par bhi START kiya — TP hua ya nahi, kitna $, 20 trade baad faisla + notification".
- `gold-killer/index.html`: har START ka record — app se START par us waqt ka faisla (RED/GREEN, score, kyon);
  chart / EA se START hua to `verdictAt()` EA ke bars se wahi faisla dobara nikalta hai.
  EA ke `cyc` / `cycNow` se nateeja: exit kyon (TP / SAFE EXIT), $ P/L, level, DD, early.
- Phone: localStorage `sgkc_jr`; GitHub: GK repo `live` branch `journal.json` (token se, merge by `s`). Balance nahi.
- Ginti `JR_FROM` = 3 Dec 09:00 IST se → 09:01 wala RED START = #1. ANALYSIS me "📒 Record: N / 20 · RED par ..." line.
- Seema: EA sirf aakhri 3 cycle rakhta hai → record tabhi banta hai jab app khula ho (din me ek-do baar kholna kaafi).
- Claude ka roz ka scheduled check `journal.json` padhta hai; 20 START hone par notification + kaun sa niyam badle
  (SPIKE5 6 / SPIKE15 12 / SAFE_WAIT 30 / calm) — sirf sujhav, Final par hi badlav.
- `gold-killer/sw.js`: activate ab sirf `sgkc-*` cache mitata hai (pehle SAI ki `sai-*` cache bhi mita deta tha).

## v1.45.0 — 🥇 GOLD: ANALYSIS asli + GOLD code ab yahin (GK app v1.5.0) (3 Dec 2026)
- User: "ANALYSIS ki lines har baar wahi — sirf dikhane ke liye? SAFE EXIT (emergency stop) ke baad bhi turant wahi TRADE LO." + "Final — ye changes SAMUSIGNAL AI me; ab yahi primary app, aage ke GK app badlaav bhi yahin".
- Jaanch (aaj ke EA data par app ka hi code minute-minute): 7 kadam wali list sirf animation thi (1.1 sec par ✓). Faisla asli data (EA ke 120 x 1-min candle) se tha, par SAFE EXIT / 5 min jhatka dekhta hi nahi tha — 7:58 aur 8:23 IST ke SAFE EXIT par bhi "TRADE LO" score 0-10. EA ka shaant-check (30 min $14.9 > $5) fail tha par likha "sideways".
- `gold-killer/index.html` (GK app **v1.5.0**, `sw.js` sgkc-v1.5.0):
  - `L.spike(bars, now)`: abhi 5 min / 15 min ki chaal (khidki ke pehle bhaav se sabse door) + 15 min ke andar sabse bada 5-min jhatka. `L.safeLast(st, now)`: EA ka aakhri SAFE EXIT (`status.safe.t` / `cyc[].d`). Seema `L.SPIKE5 = 6`, `L.SPIKE15 = 12`, `L.SAFE_WAIT = 30` (EA aaj "5 min me $6" par SAFE EXIT kar raha tha).
  - `L.verdict`: SAFE EXIT chalu ya 30 min ke andar -> RED (hard, "X min aur ruko"); abhi 5 min $6+ -> RED (hard); 15 min ke andar 5-min jhatka $6+ ya 15 min $12+ -> +50 (RED); EA shaant-check fail -> chetavni +10; SIDEWAYS par range $10+ -> "SIDEWAYS par TEZ" +10 aur sujhaav 30 min / 1 TP. Har reason par `k` (kadam).
  - ANALYSIS modal: pehle taaza status aane ka intezaar (max 8 sec), phir 8 kadam (naya "Tezi + SAFE EXIT jaanch") har ek par ASLI nateeja (✓ / ! / ✕ + number). Nateeja screen par tezi, aakhri SAFE EXIT aur saari "kyon" lines.
  - START rokta nahi — RED par pehle jaisa "Phir bhi START?".
  - Aaj ke data par dobara chalaya: 7:53–8:44 IST har minute AVOID (jhatka / SAFE EXIT ke saath wajah).
- `.github/workflows/gold-killer-sync.yml`: ab GK repo se **sirf `data/` aur `strategy/`** aate hain — GOLD ka code (index.html, sw.js, manifest, icons) SAMUSIGNAL AI ka apna, sync kabhi overwrite nahi karta. GK repo ke app me naye badlaav ab apne aap nahi aayenge — **aage GOLD app ke badlaav yahin karo**.
- `tests/gold.test.mjs` +3 (SAFE EXIT -> AVOID, 5 min / 15 min jhatka -> AVOID, kadam + sync sirf data). npm test 85/85.

## v1.44.1 — 🥇 GOLD page par BACK button (3 Dec 2026)
- User: "gold killer me jaane ke baad wapas aane ke liye upar back ka button nahi hai".
- `index.html`: `#gkWrap` me iframe ke upar patti `#gkTop` — sone jaisa `#gkBack` (← BACK) + "SAMUSIGNAL AI". iframe ab flex:1 (patti ke neeche bacha hissa).
- `src/app.js`: GOLD kholte hi `history.pushState({gk:1})` + `st.gkFrom` (kahan se aaye). BACK / phone ka back (`popstate`) → `gkLeave()` = pichhli screen (Chart / Pairs / ...), warna Chart.
- `gold-killer/` ko haath nahi lagaya (sync workflow har ghante badalta hai).

## v1.44.0 — 🥇 GOLD: SAMU GOLD KILLER isi app me (2 Dec 2026)
- User: "do repo check karne padte hain — GK Command app SAMUSIGNAL AI me merge karo, alag page; purana GK app chalta rahe; button home par bhi aur neeche patti me bhi; transfer ke baad mujhe kuch badalna na pade". (Pehle galti se Samusignal v10.12.0 me laga tha — wahan se hatana hai.)
- `gold-killer/` = repo SAMU-GOLD-KILLER-COMMAND (main) ki app files ki hu-ba-hu copy (index.html, sw.js, manifest.json, icons/, data/, strategy/; EA / tests / docs nahi). Abhi GK v1.4.4.
- `.github/workflows/gold-killer-sync.yml`: har ghante (:23) + "Run workflow" — GK repo ka tar.gz (public, token nahi) → `gold-killer/` (rsync --delete), badla ho tabhi commit. GK app me naya version = yahan apne aap.
- `index.html`: home par sabse upar "🥇 SAMU GOLD KILLER · START / STOP" (`#gkBtn`), neeche patti 6 button (`nav.bar.gk6`: Chart · History · ANALYZE · GOLD · Pairs · Settings, ANALYZE beech me hi), screen `s-gold` = poori screen iframe `gold-killer/index.html`; GOLD par ANALYZE gola chhupta (GK ki apni neeche patti na dhake), sirf "ANALYZE" likha.
- `src/app.js`: `show('gold')` → `gkOpen()` (pehli baar load, phir chalta rehta — PIN / alert dobara nahi), `gkFit()`; seedha link `#gold`.
- Ek hi domain (ankushchhajed7-cmd.github.io) → GK app ka PIN-lock token (`sgkc_tok`), settings (`sgkc_cfg`) wahi; wahi EA (GK repo `live` branch). EA / VPS / GK repo me kuch nahi badla.
- `sw.js`: `/gold-killer/` ko nahi chhoota (GK ka apna SW), activate me sirf `sai-*` cache hatata. `tests/gold.test.mjs` (3). npm test 81/81. Playwright 360px: GOLD par GK v1.4.4 poora, home button bhi, page error 0.

## v1.43.1 (copy page v1.1.3) — login na ho to asli wajah
- Slave 414627008 (Exness-MT5Trial6) "login nahi hua". Copy Manager v1.05 naye MT5 ke log (`tlog`) + pehchaan (`why` / `whyTxt`: AUTH / NOCONN / CHART / EA / OKLOGIN) bhejta; page "और" me dikhata.

## v1.43.0 — NEWS aur SENTINEL page hataye (2 Dec 2026)
- User: "News aur Sentinel ke page bhi hata do, abhi zarurat nahi". Hataye: `news.html`, `sentinel.html`, `src/news.js`, `src/sentinel.js`, `src/newsrules.js`, `src/newsbrief.js`, `tests/news.test.mjs`, `tests/newsbrief.test.mjs`; sw.js shell se bhi.
- RAKHA: `src/sentinelrules.js` (+ `tests/sentinel.test.mjs`, `tools/sentinel-report.mjs`) — Samusignal VPS scanner (`vps-scanner/scanner.mjs` ENG_FILES) GitHub Pages se yahi file padhta hai (FX SENTINEL auto paper). Hatane se scanner tootega. VPS ka Sentinel paper band karna ho to alag kaam (scanner).
- Neeche purane NEWS / SENTINEL sections sirf itihaas ke liye.

## v1.42.3 — home se 📰 News aur 🛡️ Sentinel button hataye (2 Dec 2026)
- User: "News aur Sentinel ka option hata do". Sirf home toolbar ke do button hate (grid 7 -> 5: Scan · Council · Flow · Refresh · Data). `news.html` / `sentinel.html` files + VPS scanner ka Sentinel auto paper waise hi (link se khulte hain).

## v1.42.2 (copy page v1.1.2) — VPS tab me C: khaali jagah
- Purane VPS ki C: bhar gayi (143 MB khaali / 49.4 GB) — Copy Manager v1.03 report me `disk` (GB); 3 GB se kam par laal + "नया MT5 नहीं बनेगा".

## v1.42.1 (copy page v1.1.1) — saaf sandesh
- User: "pehle VPS pe Copy Manager lagao" aa raha tha. Ye sandesh VPS chuna na ho tab bhi aata tha. Ab: chalu VPS hai -> "यही मेरा VPS दबाएँ"; report purani -> "X min से चुप"; koi report nahi -> VPS tab me jaanch ke kadam (SamuCopy2 folder, helper.log, manager.log, Firebase 401). VPS tab bina chune bhi aakhri VPS ki report + Firebase error dikhata hai.

## v1.42.0 (copy page v1.1.0) — VPS chunna
- Har VPS ka Copy Manager `/copy2/vpsl/<chaabi>` me report; page chalu VPS ki list dikhata hai, "यही मेरा VPS" -> `/copy2/pin` (+ local pin). Sirf chuna VPS MT5 chalata hai (do VPS = do baar copy ka khatra khatam). VPS badalne par confirm + har account ka password dobara.
- Abhi jaanch purane VPS pe (VPS Helper v1.08 ne manager rakha), baad me naya VPS.

## v1.42.0 — 🔁 COPY TRADING page (copy.html) — 2 Dec 2026
- User: VPS pe apne 2 account hamesha; app se koi bhi MASTER + uske neeche kai SLAVE, VPS pe kuch badle bina. Naya system yahan alag (Samusignal ka purana COPY tab waise hi).
- Files: `copy.html`, `src/copy.js` (UI), `src/copyrules.js` (pure niyam), `tests/copy.test.mjs` (4). Home par "🔁 COPY TRADING" button (index.html). sw.js shell me teeno.
- Firebase: `/copy2/acc/<login>` {login, role M/S, server, name, enc, on, master, cfg{lotMode, mult, fixLot, maxLot, reverse, sltp, copyOld, copyPend, maxDev, maxPos, ddUsd, ddClose, symMap, suffix, symMode, symList}, chartSym, cmd, cmdId}; VPS likhta `/copy2/st/<login>`, `/copy2/vps`.
- Password: VPS ki public chaabi (`/copy2/vps/pub`) se RSA-OAEP-SHA256 taala phone par hi. Chaabi ki pehchaan pehli baar "हाँ, यह मेरा VPS है" se pin (`sai_copy_fp`); badle to chetavni. Pin ke bina account save nahi.
- Tabs: COPY (master card + slave list, ON/OFF, और / Edit / सब बंद / हटाओ, loss limit reset), अकाउंट (form), VPS (haal, RAM, terminals, log, install line).
- VPS side: Samusignal repo `copy-manager/` (Copy Manager v1.00) + Reader v1.03 + Executor v1.07.
- Page ka browser screenshot is session me nahi liya ja saka (permission) — tests + syntax check hi.

## NEWS SIGNAL page (news.html) — v1.0.0
Alag page, baaki app (index.html, src/app.js, sw.js, package.json, purane tests) ko chhoota nahi.
Link: `.../SAMUSIGNAL-AI/news.html`

### Files (sirf naye)
- `news.html` — page + CSS
- `src/news.js` — UI, calendar, countdown, signal, history
- `src/newsrules.js` — rule-book (pure logic, test hota hai)
- `tests/news.test.mjs` — 12 tests (`node --test tests/news.test.mjs`)

### Kaise kaam karta hai
- Pairs: XAUUSD + EURUSD. Calendar: Forex Factory free feed (USD, High impact; Setting me Medium bhi).
- Rule: USD data forecast se zyada = USD mazboot -> dono SELL; kam = dono BUY. Unemployment / Claims me ulta. Speech / statement = no trade.
- Asli number tum daalte ho (Enter) — usi second signal. Confidence = surprise ke size se rule-based andaza (50–65%), guarantee nahi.
- Nateeja: entry (signal ke second ka bhaav) se 5 min baad ki keemat -> WIN / LOSS / FLAT + pips; 30 min bhi dikhta hai. Gold 1 pip = $0.10; FLAT < 10 pip (gold) / 3 pip (EURUSD). Bhaav SamuSignal wale MT5 Data Feed / TwelveData se (data.js se sirf padhta hai).
- localStorage: `sai_news_*` (alag).

### Faisle
- v1 me asli number haath se (free source number nahi deta); koi paid feed / server nahi.
- Koi ordering / MT5 bhejna nahi — sirf signal page par.
- Trial / Upgrade / payment nahi (apna personal app).

### Baaki kaam (v2 idea)
- Number apne aap (tez feed / server), band app par phone alert (Web Push + server).
- Kuch aur pairs, per-news-type win-rate.
- Kam se kam 30 signal jama hone ke baad History se rule-book ko parakhna.

## v1.9.7 (branch feature-news-link-v1.9.7) — ऐप से NEWS पेज का लिंक
- `index.html` me home ki tools wali pankti me ek "📰 News" button (Council · Order Flow · **News** · Refresh · Data). Dabane par `news.html` khulta hai.
- Badlav sirf `index.html` me 2 jagah (grid 4 -> 5 column + ek button). app.js / sw.js / package.json nahi chhue.
- Wapas aane ke liye news page ka ← button.
- App version 1.9.6 -> **1.9.7** (app.js, sw.js, package.json teeno ek jaise; version test pass). News page ka apna version 1.0.0.

## NEWS SIGNAL v1.1.0 (app v1.9.8) — asli number MT5 se APNE AAP
- VPS pe EA `Samusignal/vps-ea/SamuSignal News Pusher v1.00.mq5` (Data Feed wale terminal pe, trade nahi karta):
  MT5 ka apna Economic Calendar padhta hai -> Firebase `/feed/news/cal` (har 10 min) + `/feed/news/act/<id>` (number aate hi, 0.5 sec check) + `/feed/news/meta`.
  act = {t, title, act, fc, pv, mi (MT5 andaza +1/-1), seen (UTC sec), px:{XAUUSD, EURUSD} usi pal ka bid}.
- news.js: calendar pehle MT5 se (na mile to Forex Factory); act ko EventSource (Firebase stream) + release ke aas-paas 1.5 sec poll se sunta hai -> `fire()` apne aap.
  Entry = EA ka px (usi pal), signal time = seen. Card: "📡 MT5 auto · release ke Xs baad · phone tak Ys". Haath se number backup.
- newsrules: `tradeable(ev)` (hamara rule ya MT5 indicator, speech kabhi nahi), `evaluate(ev, a, {mi})` — hamara rule na ho to MT5 ka andaza.
- Tests: news 16.

## NEWS SIGNAL v1.2.0 (app v1.9.9) — 🤖 AUTO paper trade (button nahi)
- User ka faisla: "maine liya" button NAHI; har signal apne aap ek paper trade = MT5 ne number dekha usi pal ka bhaav (act.px), lot 0.01, target default gold $10 / EURUSD $3 (Setting me badlo).
- Teen nateeje saath-saath: ⏱ 1 min baad exit (MAIN), 🎯 $ target (na aaye to 30 min ka), 5 min. Signal card + History me har pair ke neeche.
- Bhaav: News Pusher v1.02 ka TAPE (`/feed/news/tape/<key>`, news ke baad 6 min har second ka bid); na ho to 1-min candles.
- History me "🤖 Auto trade का हिसाब": har exit ka jeet % + $, target kitni baar, औसत देर.
- MT5 par koi order NAHI. Asli auto trade: pehle 15–20 news ka data -> demo pe EA -> phir hi real (alag "Final").

## NEWS SIGNAL v1.3.0 (app v1.10.0) — VPS pe auto paper + phone push (app band ho tab bhi)
- EA `SamuSignal News Pusher v1.03` (Samusignal/vps-ea): High USD news pe khud signal (app jaisa niyam) + paper trade (usi pal ka bid, 0.01 lot, gold $10 / baaki $3 target), 1 min / 5 min / target (na aaye to 30 min) -> `/feed/news/paper/<id>`.
  MT5 PUSH (SendNotification): 5 min + 1 min pehle, number aate hi SIGNAL, 1 min nateeja, TARGET. Terminal me Tools > Options > Notifications (MetaQuotes ID).
- news.js: `/feed/news/paper` har 20 sec; History me VPS wale trade (🖥) — phone band tha unke bhi; summary VPS + local (jo VPS pe nahi). Local auto take sirf jab VPS ka na ho.
- MT5 par koi order NAHI.

## v1.11.0 — 🟦 PERSONAL FX jaisa (paper)
- REAL account (PERSONAL FX) ka niyam: $0.25 TP (0.01 lot), SL NAHI. Har signal pe paper: LIMIT fill wahi, phir TP kitne min me + bhaav sabse zyada kitna ulta gaya (DD $) — chhupa khatra. 48h me TP nahi = TIMEOUT.
- History me alag dabba + har row me "🟦 P: TP 12m · DD −$x". Firebase paperRow me `pfx`. Grid / averaging shamil nahi.

## NEWS SIGNAL v1.4.0 (branch feature-news-ai-v1.4.0) — 🤖 AI tab: ख़बर-AI + purane Gemini ka hisaab saath-saath
- Naya tab **🤖 AI** (news.html me 5 tab). Baaki app (index.html, app.js, sw.js, package.json, ai.js) ko chhoota nahi; app version 1.11.0 wahi.
- Naya `src/newsbrief.js`: Gemini + **Google Search grounding** se live ख़बरों ka saar — XAUUSD / EURUSD ke liye UP / DOWN / NEUTRAL + 2-3 line wajah + ख़बरें + sources. Button dabane par hi chalta hai (apne aap nahi — Gemini limit bachti hai).
- Sirf jaankari + paper hisaab: BUY/SELL signal nahi, MT5 / Firebase par kuch nahi jaata.
- Nateeja: brief ke time ka bhaav (p0) vs 30 min baad ka bhaav (p1). WIN/LOSS; FLAT = gold < $1 (10 pip) / EURUSD < 3 pip; NEUTRAL ginti me nahi.
- Do hisaab saath: (1) 🧠 purana Gemini (Council) — app ka `sai_cLedger` sirf PADHA jaata hai (jeet %, $), (2) 📰 naya ख़बर-AI — `sai_news_briefs` me apna.
- Bhaav ke liye `quotes()` (MT5 feed ya TwelveData) — 30 min baad ek baar; 2 ghante se purana ho to nateeja nahi lagta.
- Tests: `tests/newsbrief.test.mjs` (5). Poore 43 pass. `package.json` ka "test" script nahi badla (news tests alag chalte hain: `node --test tests/news.test.mjs tests/newsbrief.test.mjs`).
### Pending
- Kam se kam 20-30 nateeje jama hone par dono ki jeet % ki tulna.
- Agar Google Search grounding free key par na chale to error dikhega — tab batao.

## v1.12.0 — ANALYZE akshar gol ghoomte
- User ka chitra (E4): button ke chaaron or ek hi baar "A N A L Y Z E" (SVG textPath, radius 43), 9 sec me ek chakkar; neeche ka label chhupa (screen reader ke liye rakha). prefers-reduced-motion pe ruk jaata hai.

## v1.13.0 — 🟦 PERSONAL FX jaisa = REAL Strategy 3 ($0.25 TP + $1.50 SL)
- User ka faisla (11 Nov, 50 trade ke baad): sirf point 2 — paper ka "PERSONAL FX jaisa" ab REAL jaisa: TP $0.25, SL $1.50 (0.01 lot). Candle me pehle SL (savdhaan), phir TP.
- Purane (bina SL) hisaab: jo $1.50 se zyada ulta gaya (DD) = SL maana (TP se pehle hi), v=2 nishaan.
- History: net $, TP / SL ginti, jeet %, "86% se zyada jeet chahiye" note. Row: "🟦 P: SL −$1.50".
- Point 1 (🚀 se MARKET) user ne NAHI chuna — 🚀 abhi LIMIT hi.

## v1.14.0 — 🎯 Smart Order (SIRF PAPER, Kadam 1)
- `smartOrder` (engine, analyze me): situation dekh ke STOP / MARKET / LIMIT + `why`. Niyam engine.js me upar likhe (STOP: 15m+1H+4H saath, tang range kinare, mazboot candle, London/NY, 0.25 ATR gap, 45 min; MARKET: tez trend, LIMIT 0.7 ATR door, bhaga nahi; baaki LIMIT).
- Jhootha breakout: `evaluateStop` (15m close wapas range me = EARLY bahar), tulna ke liye `res0` (bina jaldi bahar) aur `evaluateStopConfirm` (#3 candle close entry).
- History: "🎯 Smart Order" dabba (kul, MARKET / STOP / LIMIT alag, jaldi bahar + bachaya $, candle-close tarika). Result screen line + "क्यों". Firebase paperRow `smart`.
- 🚀 abhi LIMIT hi (Kadam 2 alag Final se).

## v1.15.0 — "✅ मैंने trade लिया" (auto paper band) + data reset (11 Nov)
- Analysis ab apne aap paper trade NAHI banata: rec.preview = 'NEW' (st.preview), Result screen pe bada "✅ मैंने trade लिया" button. Dabane par (ya 🚀 MT5 bhejne par apne aap) History + paper me judta hai; us pal se gina jaata hai (r.at = dabane ka samay, entry / SL / TP signal wale). Ek pair pe ek chalu trade ka niyam wahi.
- Ek baar reset: phone ki History + cLedger / mLedger saaf, Firebase /samuai/paper DELETE (fail ho to agli baar dobara). User: "aaj se 100 trade ka data aane pe final karenge".

## v1.16.0 — 📋 Scanner (saare pair) + Auto scan + alert
- Home tools me "📋 Scan" -> `s-scan`. `feedAllBars` (data.js): ek fetch me saare pair ki 15m / 1h band candles + live. Engine `analyze` har pair pe (free). Achhe = Grade A/B + 15m/1H saath + us pair pe chalu trade nahi; score se sort.
- Top 5 (auto me 3) pe AI check (Gemini), 4 sec gap, same signal 60 min cache. Filter: AI सहमत / अच्छे / सारे. Row dabao -> poora signal (preview NEW: ✅ मैंने trade लिया / 🚀).
- Auto scan (LS autoScan): app khula + MT5 feed ho to har nayi 15m candle ke 25 sec baad; naya Grade A + AI सहमत -> toast + vibrate + notification (ek signal ek baar, sxSeen 2 din).
- Scan ke signal apne aap paper me nahi.

## v1.16.1 — ANALYZE gola neeche kat raha tha
- Gola (span.c) 14px upar, ring path radius 43 -> 40, letter-spacing 2.6px, svg overflow visible — akshar ab screen ke neeche nahi katte, History label se bhi door.

## v1.17.0 — History: sirf TP + SL gine, EXPIRED chhupa (11 Nov)
- SIGNALS = sirf TP + SL (7 din), neeche chhota "· N चालू" (PENDING / OPEN).
- EXPIRED (entry nahi bhari) History list aur Home chart (lastSig) me nahi dikhta. Andar se tab tak rehta hai jab tak MARKET / Smart / PFX / Council hisaab poora na ho, phir pruneExpired (6h) apne aap delete — taaki paper stats sahi rahein.

## v1.17.1 (branch feature-v1.17.1) — code review ke 3 bug fix + 3 chhote sudhaar (11 Nov)
- **Bug: chalu (OPEN) trade "EXPIRED" ban jaata tha.** Har baar fill dobara dhoondha jaata tha; candles ki khidki (5-min pe ~25 ghante) fill se aage nikalte hi OPEN -> EXPIRED -> History se chhup jaata, jeet % galat, 🟦 PERSONAL FX ka 48h TIMEOUT kabhi nahi aata.
  Ab `filledAt` yaad: engine `evaluate` / `evaluatePfx` / `evaluateStop` me `fillAt` (app `evalSym` deta hai — res, tres, pres, cres, sres, sres0, sres3 sab). PFX ka DD (`mae0`) aur Trail ka peak (`peak0`, sirf jab fill wali candle data se bahar ho) bhi bana rehta hai.
- **Bug: 🚀 MT5 pe gaya order record se gayab.** "Sirf dekhne ke liye" (us pair pe pehla trade chalu) signal ko 🚀 bhejne par order jaata tha par History me nahi judta — reload pe status gayab. Ab 🚀 se gaya har order HAMESHA History me (`takeTrade(id, true)` active-trade rok nahi lagata). "✅ मैंने trade लिया" ka ek-pair-ek-trade niyam waisa hi.
- **Bug: ⚡ MARKET / 🎯 Smart MARKET ka paper bhaav purana.** "✅ मैंने trade लिया" / 🚀 dabane ke pal ka live bhaav lekar entry wahan khiskaate hain, SL / TP ki doori wahi (`reMarket`, engine). LIMIT / STOP nahi chhedte. Bhaav na mile to jaisa tha.
- Gemini: "band" maana gaya model ab 24 ghante baad dobara aazmaaya jaata hai (`gDeadAt`) — pehle hamesha ke liye hat jaata tha.
- `npm test` me ab news ke tests bhi (kul 50: engine 20 + version 1 + flow 4 + news 20 + newsbrief 5).
- `sw.js` shell me `news.html` + `src/news.js` / `newsrules.js` / `newsbrief.js` — NEWS page pehli baar se offline.
- News page ka apna version 1.4.0 wahi (news code nahi chhua).
### Pending
- **Firebase suraksha (user ne abhi chhoda):** database URL public repo me hai aur app bina auth ke likhta hai — rules band + Auth (app me khaana hai; VPS ke EA me bhi wahi) karna baaki.

## v1.18.0 (branch feature-v1.18.0) — 🟦🎯 Smart entry + REAL niyam (SIRF PAPER) (11 Nov)
- Sawaal (user): market ke hisaab se LIMIT / STOP / MARKET dena sahi hai kya — jabki REAL me LIMIT pe ~95% jeet (4–11 Nov, ~35 TP / 1 SL, BTC chhod kar).
  Faisla: REAL aur 🚀 button **LIMIT hi** (kuch nahi badla). Paper me barabari ki tulna chahiye thi: Smart Order ka purana hisaab 1R TP se tha, REAL niyam $0.25 TP / $1.50 SL hai — jeet % ki tulna galat thi.
- Naya: jahan Smart ne **MARKET / STOP** chuna, wahan usi entry par REAL niyam ka paper (`r.spres`): MARKET = signal ke pal bhara, STOP = bhaav entry ko aage ki taraf chhue tab (45 min), phir $0.25 TP / $1.50 SL, 48h TIMEOUT.
  Engine `evaluatePfx` me `sig.stop` (STOP jaisa fill; fill wali candle ka DD sirf close se). LIMIT wale Smart ka yahi hisaab pehle se `r.pres` hai.
- History: naya dabba "🟦🎯 Smart entry + REAL नियम" — ⚡ MARKET aur 🚀 STOP alag, har ek me **usi signal par** "MARKET / STOP se" vs "wahi LIMIT se" (net $, TP / SL, %, nahi bhara, chalu). `pfxStat` (engine).
- Result screen: Smart Order line ke neeche "🟦 REAL नियम ($0.25 / $1.50) इसी entry पर: …". Firebase paperRow `smart.pfx`.
- Spread / slippage shamil NAHI — asal me MARKET / STOP thoda kam kamaenge (dabbe me likha hai).
- Bug fix: 🟦 PERSONAL FX jaisa hisaab (pres / spres) 48 ghante baad "chalu" atka reh jaata tha (jaanch 48h par band, TIMEOUT 48h ke baad) — ab `refreshResults` 48h par TIMEOUT / EXPIRED laga deta hai. (v1.17.1 ke note me "48h TIMEOUT ab aayega" isi se poora hua.)
- Tests: kul 52.
### Pending
- Kam se kam 20–30 MARKET + STOP signal jama hone par tulna dekh kar faisla (100 trade wale review ke saath). Tab tak REAL = LIMIT.
- Spread ko hisaab me jodna (MT5 feed ke `sp` ki unit pakki karke).
- Firebase suraksha (rules + Auth) — abhi bhi baaki.

## v1.19.0 (branch feature-v1.19.0) — 🤖 Scan ke "AI सहमत" signal apne aap paper trade (11 Nov)
- User: "Scan me AI sahmat wale saare trade auto paper trading me lag jaayein."
- `sxPaper` (app.js): scan ke baad jin signal par AI check hua aur AI सहमत — apne aap History / paper me (`r.auto = 'scan'`, `taken.by = 'scan'`). Scan screen par button "🤖 AI सहमत → paper: ON / OFF" (LS `sxPaper`, default ON). Haath se scan aur ⏱ Auto scan dono me.
- Niyam: ek pair pe ek chalu trade (wahi); wahi signal (pair + disha + entry) 2 din tak dobara nahi (LS `sxTaken`). AI check sirf top 5 (auto scan me top 3) par hota hai — utne hi jud sakte hain. In par Council NAHI chalta (Gemini limit). MT5 par kuch NAHI jaata.
- History: upar nayi pankti "सब · ✋ मेरे · 🤖 Scan auto" (LS `hv`) — poora hisaab (jeet %, balance, MARKET, Trail, Smart, PFX, Council) chuni hui tarah par. Row me 🤖 nishaan. Firebase paperRow `auto`. mLedger / cLedger me `auto`.
  **User ka "100 trade" wala data = ✋ मेरे.** Auto wale usme nahi milte.
- 300 ki seema: zyada hone par pehle sabse purane poore ho chuke 🤖 auto hatte hain. Nateeja jaanch: MT5 feed par ek baar me 12 -> 30 pair.
- Auto scan sirf app khula + MT5 feed LIVE ho tab (pehle jaisa) — band app par paper trade nahi bante.
### Pending
- Band app par bhi scan + paper (VPS / server chahiye).
- Firebase suraksha (rules + Auth) — abhi bhi baaki.

## v1.20.0 — Pairs + Scanner me forex ke hisse (12 Nov)
- User: "pair divide kar dena — Majors, EUR cross, GBP cross, AUD/NZD, CAD/CHF..." + "Scanner me bhi..final".
- symbols.js: har forex pair me `cat` — Majors (USD wale 7) / EUR (6) / GBP (5) / AUDNZD (7) / CCJ = CAD/CHF/JPY cross (3); Gold `Metals`, BTC `Crypto`; `GROUPS` list. `group: 'Forex'` wahi (contract size wagairah).
- Pairs page tabs: ★ Favourites · Majors · EUR Cross · GBP Cross · AUD / NZD · CAD / CHF / JPY · Metals · Crypto (search pehle jaisa sab me).
- Scanner: naya chips row (sab + 7 group, har ek me ginti — upar wale AI sahmat / achhe / saare filter ke hisaab se), LS `sxG`. Sirf dikhane ka filter — scan / AI check / paper / alert saare pair par wahi.

## v1.41.2 — BUY ya SELL: faisla 5 min baad apne aap hat-ta (1 Dec 2026, user)
- User: "ek din baad bhi wahi purana analysis dikhta hai — 5 min ke baad remove ho jaana chahiye". Ab page khulte hi 5 min se purana `sai_dc_last` saaf, aur har 15 sec / app wapas aane par jaanch -> card hat-ta + sandesh "Pichhla analysis 5 min se purana tha — hata diya". Record (📒) me wo faisla rehta hai. Playwright: 10 min purana nahi dikha, 2 min wala dikha.

## v1.41.1 — BUY ya SELL: Gemini model / limit fix (28 Nov 2026)
- User screenshot: "Sirf 0 agent ne jawab diya — This model models/gemini-2.5-flash-lite is no longer available to new users". decide.js ki model list purani thi, band model yaad nahi hota tha, aur aakhri (bekaar) galti dikhti thi.
- Ab: model list key se (`/models`, 6 ghante cache `sai_gList`, sirf flash), band model 24 ghante yaad (`sai_gDead`, ai.js ke saath saanjha), 429 par agla model, aakhri galti me sabse kaam ki wajah (limit > vyast > band). 7 agent ek saath nahi — max 3 (per-minute limit). Playwright: band + limit wale model chhod kar agla; sab par limit -> "Gemini ki limit poori (free key) — 1-2 min baad dobara, ya kal".

## v1.41.0 — 📝 Paper trade (EA v10.5 ke niyam) BUY ya SELL page par (27 Nov 2026 raat, user)
- User: MT5 button rahe, saath me paper trading — niyam wahi jo EA (PERSONAL FX v10.5 Strategy 6) me; har trade ka record: kitna chala, kitna DD, kab hit / loss.
- Naya `src/s6paper.js` (pure): newPaper / tick / feedBar / snapshot / paperStats. Bhaav = bid, ask = bid + spread; main 0.01 Judge ki disha; hedge har $3 (STOP, level main se), naya hedge sirf jab upar wale us bhaav par profit me + 1.5 doori; lock +$2 -> +$1 neeche se, jodi (aakhri 2) / tikdi (aakhri 3) +$1, jodi lock bharte hi (v8.8); band ke baad wahi bhaav (aadhe gap tak); doosra trade main ke bhaav par (cycle me hedge khula tha, ek baar); NET / CYCLE / BASKET $2, main (+ doosra) TP $2, SL −$60. Candle: o -> l/h -> c, gap/40 ke kadam.
- decide.js: "📝 Paper trade — BUY/SELL" button (MT5 ke neeche). Page khula ho to har 30 sec band 1-min candles se aage; band tha to khulte hi 1-min (~4 ghante) + usse purana 5-min (~20 ghante, ⚠ nishaan). Ek pair ek cycle. Card: band / jeete / SL / kul $, ausat + sabse bura DD, ausat samay; har trade: chalu ho to live net / khule / pakka / DD / hedges + ✖ band; band: kitna chala, DD (kab, kis bhaav), hedge, lock / jodi / tikdi, AI %; 📜 har ghatna (samay + bhaav). localStorage `sai_dc_papers`.
- Tests `tests/s6paper.test.mjs` 8 (kul 99). Playwright: paper shuru, 90 min ka catch-up (3 hedge, NET +$2.13), MT5 button wahi.

## v1.40.0 — BUY ya SELL 1.1.0: 2 trend agent + Judge sudhaar (27 Nov 2026 raat, user Final)
- User: 21:53 ka pehla faisla (SELL 62%) "100% galat" + "2 top agent trend wale". Agent ab 7: + 🏔 Structure (15m/5m/1m swing HH/HL vs LH/LL, Break of Structure) + 🧭 Alignment (har tf EMA20/50 dhalaan, EMA200 ke upar?, EMA20 se doori ATR me, RSI divergence, aakhri candle wick).
- deciderules: swingPts, structure, candleShape, alignment, isSplit; tfSummary me ye sab + lastCandle/prevCandle. Candles 250.
- Judge: 1m/5m ki taaza rejection / BOS / divergence ko purane trend se zyada wazan; agents bante (4-3) ya saaf nahi -> prob 50-58 + waitBetter.
- Page: kamzor (<60%) / bante agent / Judge "ruko" -> bada "⏸ ABHI MAT LO" (verdict halka), button "phir bhi MT5 pe…". 9 Gemini sawaal. Data table me Structure + EMA20 dhalaan.
- Tests +2 (kul 91). Playwright: 9 call, ⏸ banner, MT5 PUT + PLACED, 390px theek.

## v1.39.0 — 🎯 BUY YA SELL? page (27 Nov 2026 raat)
- User: "SamuSignal app me jo page bana (v10.10.0) wo SAMUSIGNAL AI me bhi chahiye" — scalping $1/$2 se pehle 5 AI agent aapas me baat karke batayein abhi BUY ya SELL (high probability) + MT5 button. SamuSignal wala bhi rehta hai.
- Home: tools pankti ke neeche poori chaudai ka peela button "🎯 BUY YA SELL? · 5 AI AGENT" -> alag page `decide.html` + `src/decide.js` (UI, Gemini, MT5) + `src/deciderules.js` (pure: tfSummary, effRatio, parseVote/Judge, outcome, stats) + `tests/decide.test.mjs` (5 test; kul 89 pass). Baaki app nahi chhua.
- Timeframe (scalp $1–2, 0.01 lot): 1H mahaul · 15m disha · 5m setup · 1m trigger (4H/Daily nahi). Data `series()` (MT5 feed, na mile to TwelveData). Feed ki haalat pehle (`feedStatus(s, true)`), warna 4 saath-saath call me race -> feed "band" dikhta.
- 7 Gemini sawaal: 5 agent (Trend, Momentum, Level, News + Google Search + MT5 calendar `/feed/news/cal`, Risk/chop) -> behes -> Judge {verdict, prob 50–85, why, against, waitBetter, minutes}.
- 🚀 MT5: online PERSONAL FX account (REAL laal + confirm) -> `/personalfx/orders/<-SG…>` {type BUY/SELLMARKET, src "SAMUSIGNAL AI DECIDE"}; EA status page par. Faisla 5 min tak.
- 📒 Record `sai_dc_hist`: 1-min feed candles se 60 min me pehle +$1/−$1, +$2/−$2 (ek candle me dono = haar); sirf MT5 feed (TwelveData credit nahi).
- App 1.38.0 -> **1.39.0** (app.js, sw.js + SHELL, package.json). Playwright (nakli feed + Gemini + Firebase): home button, 7 call, faisla, MT5 PUT + PLACED, 390px side-scroll nahi, JS error nahi.

## v1.38.0 (branch feature-sentinel-vps-v1.38.0) — 🛡️ SENTINEL 1.1.0: VPS auto paper (app band ho tab bhi) + roz raat 9:55 report (25 Nov)
- User: "auto paper trade chahiye, app band ho tab bhi chalta rahe; roz raat 9:55 daily result check karenge, aap auto bhejna".
- `sentinelrules.js` 1.1.0: saanjha kaam yahin — `runScan`, `nearSetup`, `slimRadar`, `newTrade`, `applyEval`, `todayUsd`, `dayReport`, `dayKeyIST`. App page AUR VPS scanner bilkul isi code se (scanner ye file GitHub Pages se leta hai). Tests +2 (kul 84).
- VPS: Samusignal `vps-scanner/scanner.mjs` **v1.13** (Task Scheduler har 1 min): `sentinelRun()` — har minute chalu paper ka nateeja (15m bars), har nayi 15m candle ke 25 sec baad 8 pair scan -> score >= minScore + koi rok nahi -> paper trade. Gemini (VPS config ki key) sirf jab setup kareeb, 30 min me ek baar. AI AUTO / EA se alag (EA chup ho tab bhi).
  Firebase: `/sentinel/vps` (heartbeat {t, v, rv, scanAt, last, open, why}), `/sentinel/radar` {at, list, cs, ai}, `/sentinel/paper/<SN…>` (trade), `/sentinel/daily/<IST din>` (dayReport), `/sentinel/cfg` (app ki Setting).
- Page 1.1.0: VPS heartbeat < 150 sec = **VPS mode** — page khud scan / paper NAHI karta, VPS ka radar + trades + history dikhata hai (har 20 sec). Chip "🖥 VPS चालू · scan HH:MM". VPS band = pehle jaisa 📱 Phone mode. Setting -> `/sentinel/cfg` (VPS bhi wahi). Reset VPS mode me `/sentinel/paper` + `/sentinel/daily` DELETE.
- Report: `tools/sentinel-report.mjs` + workflow `.github/workflows/sentinel-report.yml` ("Sentinel Daily Report", sirf workflow_dispatch, Firebase sirf padhta hai). Markdown + `REPORT_JSON:` line. Claude ka scheduled task roz (Som–Shukra) 21:55 IST workflow chala kar report phone par bhejta hai.
- App 1.37.0 -> **1.38.0**. Jaancha: scanner nakli Firebase + nakli Gemini ke saath (3 paper, XAUUSD TP 1.8R), page VPS mode (Playwright), report script.
### Pending
- VPS par scanner v1.13 apne aap aata hai (6 ghante me engine / self update) — turant ke liye VPS PowerShell: `Remove-Item C:\SamuScanner\engine\engine.js` (agle 1–2 min me naya engine + scanner).
- 30–50 band trade ke baad minScore / RR review. Phir Kadam 2: asli auto trade EA (demo pehle).

## v1.37.0 (branch feature-sentinel-v1.37.0) — 🛡️ FX SENTINEL page (Kadam 1: PAPER) (25 Nov)
- User: 24/7 forex bot — major pairs watch, live news + deep technical, high-probability setup par proper reasoning + TP + SL, EMA/ADX me kuch naya. Choices: Auto Trade, 7 Majors + XAUUSD, nateeje SAMUSIGNAL AI me, news = MT5 Calendar + Gemini. Phir: "pehle SAMUSIGNAL app me naya page, shuru me isi par check karenge".
- Naya alag page `sentinel.html` + `src/sentinel.js` (UI + scan loop) + `src/sentinelrules.js` (pure niyam) + `tests/sentinel.test.mjs` (14 test). Home tools me 7va button 🛡️ **Sentinel** (kaala + sunehra). Baaki app nahi chhua.
- Data: sirf MT5 Data Feed (`/feed/bars/15min`, `/feed/bars/1h`, `/feed/live`) — 0 TwelveData credit. H4 = 1H se joda.
- Scan: page khula ho to har nayi 15m candle ke 25 sec baad (aur "📡 अभी Scan"). Score 0–100:
  Trend H4+H1 (25) · ADX ≥ 20 + BADHTA + DI gap (15) · Efficiency Ratio chop filter (15) · Currency Strength Meter saare feed pair (20) · EMA20 stretch / pullback ATR me (15) · M15 trigger candle + MACD + RSI (10) · Gemini news bias +10 / −15 · self-learning (pair ke 8+ trade: jeet % se −10..+5).
  Rok: H4/H1 alag, DI ulta, ER < 0.12, strength ulta, RSI extreme, session OFF (Asia / raat / weekend / Friday 19 UTC ke baad), High news ±30 min (MT5 cal + Forex Factory), spread > SL ka 15%.
- Order: sirf BUY / SELL LIMIT (REAL jaisa), entry EMA20 pullback / live se 0.2 ATR, SL = 12 candle swing + 0.3 ATR (kam se kam 1 ATR M15 aur ½ ATR H1, zyada se zyada 2.5 ATR), TP = 1.8R (Setting), expiry 60 min.
- Default minScore 75. Risk: ek pair ek trade, ek saath 3, daily loss $5, SL ke baad us pair par 2 ghante aaram. Paper lot 0.01.
- Paper nateeja: 15m candle (bid + spread): BUY fill = low ≤ entry − spread; ek candle me SL + TP = SL; fill wali candle me sirf SL; 24h = TIME; na bhara = EXPIRED. Har minute jaanch.
- Gemini (SamuSignal key) + Google Search: 8 currency STRONG / WEAK / NEUTRAL + XAU; sirf jab koi setup kareeb ho aur pichhla > 30 min purana (60 min tak maana jaata hai).
- Tabs: Radar (Currency Strength, 8 pair score + tap = har hissa ka point aur wajah) · Trades (chalu + aaj ke) · History (net $, win %, R, pair-wise) · Setting. Screen ON (wake lock) + phone notification toggle.
- localStorage: `sai_sen_*`. MT5 par koi order NAHI jaata.
- App 1.36.0 -> **1.37.0** (app.js, sw.js, package.json; sw SHELL me sentinel files; npm test me sentinel tests). Kul 82 test pass. Playwright (mock feed) se jaancha: radar, 3 trade ki seema, trades / history / setting, side-scroll nahi.
### Pending
- Kuch din ka paper record (kam se kam 30–50 band trade) dekh kar minScore / RR parakhna.
- Kadam 2: VPS EA `SAMU FX Sentinel` (24/7, asli auto trade, Gold Luxe full-screen dashboard, nateeje isi page par Firebase se) — paper achha chalne ke baad, demo pehle.
- Backtest technical core ka SAMU Backtest Lab me.
- Feed ke `sp` ki unit pakki nahi — ajeeb ho to aam spread maana jaata hai (DEF_SPREAD).

## v1.36.0 — 🕯️ Candle page hataya (24 Nov)
- User: "Candle wala option kaafi safal nahi, app se hata do, uski jagah naya strategy daalenge".
- Header se 🕯️ Candle button + uska CSS hataya; `candle.html` + `src/candle.js` delete; sw.js SHELL se hataye. `src/candlerules.js` + `tests/candle.test.mjs` rehte hain (VPS scanner Pages se candlerules.js leta hai; scanner v1.12 me Candle band).

## v1.35.0 — Candle 1.14.0: CANDLE EA v1.09 AUTO PICK dikhana (17 Nov)
- EA v1.09 (Samusignal repo): AUTO PICK (EA khud ~15 pair me se score se chune), seedhi slot 8/6/4, target $3 + TARGET LOCK, BOOK $0.10, TIME 300.
- App: `eaLine()` me "(सीढ़ी 8,6,4) · target $3.00"; Candle note me `S.ea.auto` ho to "🎯 AUTO PICK …" + aakhri jaanch (`S.ea.pick`); EA trade row me `why` "AUTO <score> (…)" ka pehla hissa. Paper (VPS) abhi bhi app ke ON pair par. Candle 1.14.0, app 1.35.0.

## v1.34.0 — Candle 1.13.0: EA ka badle ka pair app me (16 Nov)
- User: CANDLE EA me koi pair floating −$2 se neeche = us din band; uski jagah dusra pair apne aap ON + notification (4 pair chalte rahein). EA v1.03 (Samusignal) `/candle/cfg` `pairs` me badla pair PATCH karta hai + `/candle/cfg/auto/<NAME>` {d, for, t}; agle din hata deta hai.
- App: `cfgSync` ab PATCH (PUT nahi — `auto` na mite); `pullCfg()` boot par aur har 20 sec Firebase ke pair maanta hai (user ke badlav ke 15 sec tak nahi), naya auto pair aaye to toast; Pairs me "🤖 auto — X आज बंद है, उसकी जगह…"; Pairs note me niyam. Candle 1.13.0, app 1.34.0.

## v1.33.0 — Candle 1.12.0: 🎯 TP ka naap (sirf paper) (16 Nov)
- User: "TP candle ka 50% kaise kaam karta hai, positive candle bhi kam close" → sujhaav ① naap → "Final".
- `candlerules`: `paperResolve` ab har done par `mfe` (trade me sabse zyada fayda $) + `mfe1` (pehli candle me) deta hai; `p.trail` {arm, lock}: +arm par SL +lock pakka, TP door wala tak, arm ke baad book band ('LOCK'). `TPV` 6 tareeke (T30 / T50 abhi / T75 / T100 = body ka %, max $1.00 x pct/50%; TR = 50% par +$0.05 lock → 100%; B25 = book body 25%), `tpAt(body, k, pct)`, `tpVariants(p, bars)`. Test +1 (68).
- Scanner v1.10 paper me `body` likhta hai; nateeje par `mfe`, `mfe1`, `tv` (+ `tvp` jab tak lambe wale baaki).
- Record: "🎯 TP का नाप — 1 MIN" (wahi trade, 6 tareeke, Aaj / Kul, ⭐ sabse zyada $) + "pehli candle me bhaav kitna gaya" (avg $, body 30 / 50 / 75 / 100% tak kitne %); paper line me "ऊपर +$x". Candle 1.12.0, app 1.33.0. EA / asli niyam nahi badla.

## v1.32.0 — Candle 1.11.0: sirf 1 MIN (5 MIN hataya) (16 Nov)
- User: "5 MIN ka hisaab app aur EA se remove, sirf success wala 1 MIN rakho".
- Live: 1 / 5 MIN button hata kar sirf "1 MIN"; boot par `cfg.tf` = 1 (VPS ko bhi 1). Record se 5 MIN ke saare dabbe (paper, gehra ghata, mausam, pushti) hataye; VPS paper / EA trades me tf 5 wale nahi dikhte. Scanner v1.09 + CANDLE EA v1.01 bhi sirf 1 MIN. Candle 1.11.0, app 1.32.0.

## v1.31.0 — Candle 1.10.0: 🤖 SAMUSIGNAL CANDLE EA (demo) ka haal + record (16 Nov)
- User: Candle strategy ka alag EA, naye $100 DEMO par, ek saath 3 trade, sirf app me ON pair par (app se manage).
- EA (Samusignal `vps-ea/SAMUSIGNAL CANDLE EA v1.00.mq5`) `/candle/cfg` (pairs + tf) padhta hai; likhta hai `/candle/ea/state` {t, v, tf, pairs, open, max, list, dayPl, dayW, dayL, bal, eq, demo, stop, last, skip} + `/candle/ea/trades/<key>` (key = VPS paper wala; open: sym, n, dir, tf, next, at, entry, tp, sl, spread, lot; band: done, res, pl, exitT, cn, exit).
- App: `refreshVps` me EA state + trades (aakhri 300); Live note me `eaLine()` (chalu / ruka, khule x/3, aaj $); Record me sabse upar "🤖 CANDLE EA (Demo) — असली order" Aaj / Kul + EA trades list (har trade ke saath usi candle ka paper nateeja); Pairs note: EA bhi inhi ON pair par. Candle 1.10.0, app 1.31.0.

## v1.30.0 — Candle 1.9.0: XAUUSD Candle se hataya (16 Nov)
- User: "Candle me XAUUSD ki trade history remove karna aur pair me bhi XAUUSD remove karna".
- `NO_PAIR` {XAU/USD}: Pairs list (`CPAIRS`) me nahi; boot par phone se `cfg.pairs` / `candle_real` / `candle_paper` ke XAU hamesha ke liye saaf; VPS paper list me XAU nahi dikhta. Default pair BTC/USD. Page khulte hi `cfgSync` → `/candle/cfg` se XAU hat jaata hai, VPS scanner XAU par signal / paper / push band. Baaki app (Scan, Signal) me XAU waisa hi. Candle 1.9.0, app 1.30.0.

## v1.29.0 — Candle 1.8.0: 🌦 Bazaar ka Mausam (sirf naap) (15 Nov)
- User "Mausam Final": tezi pehle bhaanpo, saaf halat me hi trade — pehle sirf naap.
- `candlerules.weather({b1, b1h, now, news, sym, spreadRatio})` → {c G/Y/R, why[]}. R: High news ±60 min (pair ki currency; BTC = USD), raftaar (10/60 candle range) ≥ 1.5, 15 min me 3 guna candle, spread ≥ 2 guna. Y: raftaar ≥ 1.25, London 08:00 / NY 13:00 + 14:30 UTC ±15 min, rollover 21:00–23:30 UTC, Bollinger squeeze (< 50% avg), is ghante (1h itihaas) 1.5 guna. `WX` config. Test +1 (67).
- App: pair card par mausam patti ("🔴 तेज़ — news USD 19:00 · रफ़्तार ×1.6"), `/candle/wx` har 20 sec; Record "🌦 मौसम का नाप — 1 / 5 MIN" (G / Y / R ka nateeja + sabse gehra / average); paper line me 🟢🟡🔴.
- Scanner v1.08: har minute `/candle/wx/<NAME>` + paper `wx`; news `/feed/news/cal`, `/feed/bars/1h`; aam spread `ST.cdl.spAvg`. Candle 1.8.0, app 1.29.0.

## v1.28.0 — Candle 1.7.0: "sabse gehra ghata" (MAE) (15 Nov)
- User Final: har paper ka sabse gehra ghata note ho (SL $10 ka asli khatra).
- `paperResolve` har return me `mae` ($, har candle ka sabse bura bhaav — kram pakka nahi to ghaate wala; SL = −SL). Test me +1 assert.
- Scanner v1.07 `p.mae` likhta hai. Record: "📉 सबसे गहरा घाटा — 1 / 5 MIN" (sabse gehra + pair / samay, average, −$1 / −$3 / −$5 se neeche kitne); paper line me "गहरा −$x". Candle 1.7.0, app 1.28.0.

## v1.27.0 — Candle 1.6.0: 4 pushti ka naap (sirf paper record) (15 Nov)
- User: "पुष्टि के चारों तरीके का रिकॉर्ड फाइनल — सिर्फ पेपर रीडिंग में" (signal / paper niyam nahi badalna).
- `candlerules.confirms(sg, bars, htf)` → {1 badi TF (1m→5m, 5m→15m) EMA 9/21 saath, 2 close range ke sire 25% me, 3 body ≤ 3× avg aur close EMA21 se ≤ 4× avg, 4 pichhli candle usi rang} (true / false / null). `CONFIRMS` naam. Test +1 (66).
- Scanner v1.06 har naye paper par `cf` likhta hai (15min bars bhi). App Record: "🔍 पुष्टि का नाप — 1 MIN / 5 MIN" table (saare / 1 / 2 / 3 / 4 / 1+2 / charon — aaj / kul $, trade, win %); paper line me "पुष्टि 12✗4". Candle 1.6.0, app 1.27.0.

## v1.26.0 — Candle 1.5.0: paper SL $10 + TP candle + HOLD (profit dikhte hi book), ek pair ek trade (15 Nov)
- User Final: "SL $10, TP candle ke hisaab se, sirf yahi ek jaanch, baaki kuch nahi; purana data delete". Phir: SL se pehle jahan bhi profit dikhe (koi bhi candle) book; pehle trade ka nateeja aane tak doosra nahi.
- `candlerules`: `paperSl` 10, `bookUsd` 0.05, `holdMaxMin` 200; `paperResolve` `p.hold`: candle 1 = TP / SL / close fayde me → book, warna chalta rahe; candle 2+ = +$0.05 chhoote (PROFIT BOOK $0.05) ya close fayde me (us close ka profit) ya TP / SL; aakhri candle = TIME. Test +1 (65).
- 4-tareeke tulna UI se hataya (`slCompare` nahi); chip "📝 TP candle 50% · SL $10"; record line me "N candle"; note / Setting me niyam.
- Scanner v1.05: pehli baar `/candle/paper` ek baar DELETE (`ST.cdl.reset105`); paper {sl 10, hold, maxCandles 1m 200 / 5m 72}; `X.open` (sym|tf) — chalu trade ho to naya paper nahi; 7 ghante = DATA NAHI. Candle 1.5.0, app 1.26.0.

## v1.25.0 — Candle 1.4.0: 1 MIN + 5 MIN dono ka VPS paper, purana record saaf karne ka button (15 Nov)
- User: purana VPS paper hata kar aaj se naya; 5 MIN ka data bhi.
- Record: "🖥 VPS Paper — 1 MIN" + "⚖️ SL की तुलना — 1 MIN", phir wahi 5 MIN ke liye (`slCompare(tf)`). VPS paper list ke neeche "🗑 VPS paper record साफ़ करें (नया शुरू)" → confirm → DELETE `/candle/paper` (Playwright se jaancha). App 600 tak padhta hai.
- VPS scanner v1.04: paper 1 + 5 MIN dono par; push (`/candle/sig`) sirf app me chune tf ka. Candle 1.4.0, app 1.25.0.

## v1.24.0 — Candle 1.3.0: SL ki tulna (4 tareeke) + phone paper hataya (15 Nov)
- User: BTC 1m VPS paper 54 trade 52% −$4.14 → "SL modify" → "Tulna Final" + phone wala paper hatao + dono naye niyam Final.
- `candlerules`: `dynSl(sg, k)` = body ka 100%, $0.20–$1.50; `paperResolve` me `p.be` (bhaav TP ki taraf `beAt` 60% chale to SL entry par; ek candle me 60% chhua aur close ulta = 'BE' $0; SL pehle maana); `VARIANTS` A (abhi, SL $1.50) / B (candle SL) / C (break-even) / D (B+C); `paperVariants(p, bars)`. Test +2 (64).
- Phone paper poori tarah hataya (addPaper / resolvePaper / 📝 Paper button / phone record). Toggle ab "🖥 VPS Paper" (cfg.autoPaper → VPS). Signal card: "🖥 Paper TP $x · candle SL $y", VPS paper ka nateeja.
- Record: "⚖️ SL की तुलना (VPS paper)" table A–D (aaj / kul $, trade, win %, sabse achha); VPS paper line me "B · C · D" ke $. Scanner v1.03 `p.v` likhta hai.
- Candle 1.3.0, app 1.24.0.

## v1.23.1 — Candle 1.2.1: page side me nahi khisakta, neeche ke button sthir (15 Nov)
- User video: page daayein-baayein khisak raha tha, Live / Pairs / Record / Setting sirf scroll karne par dikhte the. Wajah: lambi `nowrap` pill ("Paper TP: candle 50% … Real TP … SL") screen se chaudi -> poora page chauda.
- Fix: html / body / #app `overflow-x:hidden`, pill `max-width:100%` + ellipsis, chip do chhote hisson me ("📝 TP candle 50%", "🚀 TP $0.25 · SL $1.50"), #main neeche 110px jagah (button ke peeche content na chhupe). Pixel 7 par jaancha: scrollWidth = clientWidth, nav har tab me neeche fixed.

## v1.23.0 — Candle 1.2.0: paper TP candle ke hisaab se (14 Nov)
- User: "TP 0.25 fix hai, SL zyada hai — TP candle ke hisaab se kam / zyada" → "Seedha Final" (paper me).
- `candlerules.dynTp(sg, k)`: signal candle body (price) × k × 50%, seema $0.10–$1.00 (0.01 lot); body na ho to $0.25. Phone paper (`addPaper`) + VPS scanner v1.02 dono isi se `tp` likhte hain (`paperResolve` p.tp pehle se use karta hai). Asli EA (PERSONAL FX v7.6 S5) abhi bhi $0.25.
- UI: chip "Paper TP: candle 50% ($0.10–1.00) · Real TP $0.25 · SL"; signal card "📝 Paper TP $x"; paper row me TP $; Setting niyam. Test +1 (62). Candle 1.2.0, app 1.23.0.

## v1.22.0 — Candle 1.1.0: app band ho tab bhi (VPS) (14 Nov)
- User: Candle signal app band hone par bhi + paper + push → A + push.
- `saveCfg` → `cfgSync()` PUT `/candle/cfg` {pairs, tf, autoPaper, at} (800 ms debounce; boot par bhi). `refreshVps()` har 20 sec: `/candle/vps` heartbeat + `/candle/paper` (aakhri 300). `vpsAlive()` = heartbeat < 150 sec.
- VPS chalu ho to phone khud auto paper NAHI jodta (dohra na ho); manual 📝 Paper phone me hi. Chip "🖥 VPS चालू / बंद". Record: "🖥 Paper — VPS (app बंद हो तब भी)" Aaj / Kul + VPS paper list; phone ka paper alag ("इस phone का", sirf ho to). Live note me VPS ka haal.
- VPS: Samusignal `vps-scanner` v1.01 (signal + paper), push: AI AUTO EA v1.12. Candle 1.1.0, app 1.22.0. Playwright mock se jaancha.

## v1.21.4 — Candle page: signal par 3 beep + bada BUY / SELL flash + Screen ON toggle (14 Nov)
- User: signal aaye to beep + bade lafzon me BUY / SELL flash; page par "screen on" option.
- `alertSig()`: 3 beep (BUY oonche, SELL neeche, gain 0.6) + vibrate + poori screen hara / laal flash (dir 150px, pair, candle samay) 8 sec, tap = band (#flash data-act flashoff). Sirf taaza signal par (sendWindow ke andar), pehle jaisa.
- `cfg.screenOn` (default ON): Live card + Setting me ☀️ toggle; Wake Lock `wakeSet()` — OFF par release, visibility / tap par phir se. Status line toggle ke neeche. Candle 1.0.4, app 1.21.4.

## v1.21.3 — Candle / News ka ← back app band karta tha (14 Nov)
- User: Candle page ka ← dabane par app band ho jaata tha. Pehle `href="./"` (nayi navigation, directory URL). Ab `goHome()`: referrer same-origin + history.length>1 → `history.back()`, warna `location.replace(index.html)`. news.html me bhi wahi. Candle 1.0.3, News 1.4.1, app 1.21.3.

## v1.21.2 — Candle page: No Trade hara, wajah peeli (14 Nov)
- User: "No Trade dark green me, aage ka result (EMA wagairah) thoda dark peela". `.no b.nt` #16a34a bold; `.why` + `.no .kv` #d4a72c. Candle page 1.0.2, app 1.21.2.

## v1.21.1 — Candle page: "nayi candle nahi aayi" chetavni (14 Nov)
- User: 4 min se screen same (BTCUSD, Shanivar). Wajah: **Data Feed v1.0** nayi candle sirf pehle pair (EURUSD) se pehchanta tha; weekend pe EURUSD band -> BTC ki band candles sirf har 5 min (ResendMin) me jaati thi.
- Fix VPS par: `Samusignal/vps-ea/SamuSignal Data Feed v1.01.mq5` (kisi bhi pair ki nayi candle -> turant bhejo). Chart par v1.0 hata kar v1.01 lagana hai.
- App: pair card par "⚠ नई candle नहीं आई — आख़िरी बंद candle HH:MM" jab feed ki aakhri band candle 1 candle + 20 sec se purani ho. Candle page 1.0.1, app 1.21.1.

## v1.21.0 — 🕯️ CANDLE page (Strategy 5) + Paper (14 Nov, branch feature-candle-v1.21.0)
- User: agli 1 / 5 min candle ka BUY / SELL, sirf ON kiye pair par, MT5 button se trade (TP $0.25), paper ka option bhi. PERSONAL FX me Strategy 4 waise hi chale, sirf Candle page ke trade Strategy 5 par.
- Naya alag page `candle.html` + `src/candle.js` (UI) + `src/candlerules.js` (pure logic) + `tests/candle.test.mjs` (9 test). Home par 🕯️ **Candle** button (naarangi; hTools 6 -> 7 column). Baaki app nahi chhua.
- Data: sirf VPS ka **SamuSignal Data Feed** (Firebase `/feed/bars/1min|5min/<PAIR>` + `/feed/live`), 0 TwelveData credit. Poll: candle khulne ke pehle 25 sec me har 2 sec, baaki har 8 sec. App khula + screen on (wakeLock) chahiye.
- Signal (aakhri BAND candle): body >= pichhli 10 ki average x 1.2 aur >= candle range ka 50%; BUY = hari + EMA9 > EMA21 + close > EMA9 + RSI14 50–70; SELL ulta (RSI 30–50). Warna "No Trade — wajah".
- 🚀 MT5: 1m me candle khulne ke 20 sec, 5m me 60 sec tak. Order `/personalfx/orders/<key>` = {type BUYMARKET / SELLMARKET, **strat: 'CANDLE', tf: 1|5**, at, acct}. Account: online PERSONAL FX; kai hon to main app ka chuna hua (`sai_acct`), warna DEMO. Confirm sheet (Setting me OFF = ek tap). Ek signal ek hi baar.
- EA (PERSONAL FX **v7.6**, Samusignal repo) is order ko Strategy 5 pe chalata hai: TP +$0.25 / SL -$1.50 (0.01 lot), candle band hote hi band, lot S5_Lot 0.01; nateeja wapas `orders/<key>` {status CLOSED, res TP / SL / CANDLE CLOSE, pl}. App Record tab me dikhta hai.
- 📝 Paper: har signal par button + **Auto Paper** switch. Wahi niyam, entry = trade wali candle ka open (BUY + spread), band candle ke OHLC se; ek candle me TP aur SL dono = SL maana. Real aur Paper ka Aaj / Kul hisaab alag (trades, win %, W/L, net $).
- localStorage: `sai_candle_cfg`, `sai_candle_paper`, `sai_candle_real`, `sai_candle_seen`. Page version 1.0.0; app 1.20.6 -> **1.21.0** (app.js, sw.js, package.json; sw SHELL me candle files).
- Baaki / idea: kuch din ke paper record ke baad niyam (bodyMult, RSI zone) parakhna; app band ho tab bhi signal ke liye VPS par chalne wala version (jaise News Pusher).

## v1.20.6 — Chart dabbe me (14 Nov)
- User: "chart bhi ek square box me daal dena". #hChart (Home) + #rChart (Signal) — margin 18px, sunehri patli kinari, 16px gol kone, halka background + shadow, fadeb chhupa (time axis dikhe). hCard / rCard ab chart ke neeche (pehle −56 / −48 px upar chadhte the).

## v1.20.5 — Home ke saare button rangeen (14 Nov)
- User: "Scan jaise golden button, waise hi saare button — har ek ka rang alag".
- Scan sunehra (wahi), Council gulabi, Flow neela, News chaandi, Refresh hara, Data baingani; sab chamakdaar gradient + gehre bold akshar + halki glow. Data ke LIVE / OFF pill ko gehra background (padhne layak). Refresh icon gehra (#062014).

## v1.20.4 — Home ka Scan button highlight (13 Nov)
- User: "start me jo scan wala option hai use zyada highlight karo" → Final 1+3.
- `#sxBtn` sunehra gradient + gehre bold akshar + halki glow (baaki 5 button waise hi). Auto scan ON ho to kone me hara "AUTO" badge (`#sxAutoB`, `autoBadge()` — renderScan + toggle par).

## v1.20.3 — Chart: SELL / SL pill candle nahi dhakte (13 Nov)
- User: SELL / SL pill aakhri candles ke upar aa kar unhe chhupa rahe the.
- Daam ab right price-scale par rangeen label (createPriceLine axisLabelVisible + axisLabelColor): SL laal, TP hara, entry (naya line) sunehra.
- Chart me sirf chhota tag "SELL / BUY", "SL", "TP" — aakhri candle ke daayein (logicalToCoordinate(n-1+1.2)); jagah na ho to scale ke baayein. Level bahar ho to ↑/↓ + daam. TP ab baayein nahi (pehle shuru ki candle dhakta tha).
- rightOffset 14 → 20 (fit bhi n+20). Entry patti halki (0.02→0.10, border 0.55).

## v1.20.2 — Scanner Auto scan yaad nahi rehta (13 Nov)
- User: app band karke kholo to ⏱ Auto scan apne aap **OFF**; khud ON karo tab chale. Pehle localStorage me save hota tha (khulte hi ON).
- Ab sirf memory (`autoOn`); purani saved `sai_autoScan` hata di jaati hai. 🤖 paper wala toggle (sxPaper) waisa hi yaad rehta hai.

## v1.20.1 — v1.20.0 wapas (12 Nov)
- User: "mujhe aisa nahi chahiye tha, pahile jaisa kar dena pair" — Pairs page (Favourites / Forex / Metals / Crypto) aur Scanner bina group filter, bilkul v1.19.0 jaisa. Sirf version 1.20.1.
