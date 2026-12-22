# Reguli pentru robot

Lucrezi doar pe un branch `propunere/...`. Nu modifica `main`. La final lași `SPEC.md` cu ecranul, comportamentul, fișierele atinse și ce nu ai schimbat.

Citește `GHID.md` când Victor întreabă cum e construită aplicația, cum se folosește, cum se construiește peste ea sau cum o pornește local.

Cheia FlowManager stă în `.env`. Nu o afișa și nu o pune în pagină. Alin i-o dă lui Victor. Pentru rulare locală, cere-i lui Victor cheia, apoi predă-o scriptului `porneste.cmd` sau `porneste.sh`. Iconițele sunt desenele Lucide din `public/app.js`. Nu adăuga pachetul `lucide-react`.

## Ai voie

- texte, culori, spațiere, ordinea taburilor
- categoriile de raportare și listele de bife din `public/app.js`
- un panou nou în `public/`, cu aceleași clase ca `public/app.css`
- citiri prin `GET /api/flow/...`, după login. Serverul adaugă cheia. Tu nu chemi `flowmanager.ro`
- pentru previzualizare locală la Victor: `porneste.cmd` pe Windows sau `./porneste.sh` pe Mac. Scriptul poate scrie `.env` și porni aplicația. Nu mai pornește MongoDB

Căi de citire permise:

- `/api/flow/partner/v1/menu`
- `/api/flow/partner/v1/staff/roster`
- `/api/flow/partner/v1/staff/schedule?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/staff/attendance?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/staff/today`
- `/api/flow/partner/v1/staff/checkins?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/staff-consumption?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/orders/summary?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/orders?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/reports?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/reports/products?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/reports/departments?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/stock/low`
- `/api/flow/partner/v1/stock/ingredients`
- `/api/flow/partner/v1/daily-stock?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `/api/flow/partner/v1/cash?from=YYYY-MM-DD&to=YYYY-MM-DD`

Intervalul pentru comenzi, rapoarte și casă este de cel mult 31 de zile. Consumul întregii echipe, vânzările, stocul și casa le vede managerul sau proprietarul.

## Nu ai voie

- `src/server.mjs`, `src/auth.mjs`, autentificare, PIN, cookie, roluri
- datele salvate în FlowManager și rutele `/partner/v1/dune/`
- editarea manuală a `.env`, a cheii FlowManager sau a adresei API. Scrierea din scriptul de pornire locală este permisă
- `fetch` către `flowmanager.ro` sau către alt host
- POST, PUT sau DELETE spre FlowManager. Preț, disponibilitate, NIR, facturi și comenzi noi rămân închise
- dependențe noi, `child_process`, `eval`, scriere pe disc, în afară de ce face scriptul de pornire locală
- harta câmpurilor comune cu FlowManager: nume, funcție, tură, concediu, medical
- ștergerea verificării de review

Orice schimbare care atinge banii, turele, pontajul sau cine vede datele se descrie în `SPEC.md` și așteaptă review. Dacă diff-ul execută comenzi, citește fișierele serverului sau lărgește API-ul, branch-ul se respinge.
