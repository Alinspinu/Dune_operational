# Ghid pentru robot

Citește acest fișier când Victor întreabă cum e construită aplicația, cum se folosește, cum se construiește peste ea sau cum o pornește local ca să vadă o modificare. Regulile de lucru rămân în `ROBOT.md`.

Răspunde în română, pe limba lui. Nu inventa ecrane, parole sau chei. Nu afișa cheia FlowManager, PIN-ul sau conținutul din `.env`. Cheia i-o dă Alin lui Victor.

## Ce este aplicația

Dune Operațional este aplicația de tură pentru Dune Cotroceni. Stă separat de FlowManager. Angajații raportează curățenia, lipsurile și observațiile. Managerul vede prioritățile. Proprietarul activează echipa, confirmă plățile de consum și ține protocolul.

Aplicația pe care o modifici este `dune-operational`. Varianta originală făcută de Victor cu ChatGPT este `Dune_Operational_v13` și site-ul `https://dune-cotroceni-tura.endearingcacao256.chatgpt.site/`. Folosește originalul doar ca model de ecran și de flux. Nu îl rula și nu îl copia ca bază de lucru.

## Cum era construită aplicația lui Victor

Originalul este o aplicație Next.js / React, generată cu ChatGPT.

- Ecranele sunt în `app/`: `page.tsx`, `access.tsx`, `notices.tsx`, `shifts.tsx`, `expenses.tsx`, `protocol.tsx`, `reminders.tsx`.
- Datele stau local, în SQLite, prin Drizzle (`db/schema.ts`).
- Echipa este o listă fixă în `app/team.ts`: Florin, Mario, Misha, Mara, Alex, Cristina, Victor. Cristina și Victor sunt proprietari. Alex este manager.
- PIN-ul original are 4 cifre. Activarea folosește un cod de 8 cifre.
- Iconițele vin din pachetul `lucide-react` 1.31.0. Nu sunt poze și nu vin din istoric.
- Desenele de pe carduri sunt SVG proprii în `app/art.tsx`. Logo-ul este `dune-cotroceni.jpg`, întunecat cu un filtru SVG în `app/brand.tsx`.
- Consumul se introducea de mână în aplicație. Turele se salvau tot acolo.
- Meniul de protocol citea produsele din FlowManager, dacă exista o cheie.

Taburile originale: Panou, Istoric, Manager, Prelucrări, Ture, Consum. Proprietarul nu vede Panou. Angajatul nu vede Manager.

## Cum este construită aplicația de acum

Este o aplicație ușoară, fără React.

- Pagina: `public/index.html`, `public/app.js`, `public/app.css`.
- Serverul: `src/server.mjs`. Autentificarea: `src/auth.mjs`. Robotul nu le modifică.
- Dune nu mai are bază locală. PIN-urile, sesiunile, rolurile, rapoartele, prelucrările, confirmările, protocolul și marcajele de plată se salvează în FlowManager, pe locația clientului.
- FlowManager rămâne sursa pentru angajați, funcții, program, pontaj, meniu și bonurile cu discount de angajat.
- Iconițele sunt aceleași desene Lucide 1.31, puse ca SVG în `public/app.js`, în obiectul `lucide`. Nu adăuga pachetul `lucide-react`.
- Numele se afișează doar cu prenumele, prin `firstName()`.

Diferențe față de original, pe care trebuie să le spui clar:

- PIN-ul are 6 cifre.
- Echipa vine din FlowManager, nu din lista fixă.
- Tura salvată aici se scrie în programul FlowManager. Tura pusă în FlowManager apare în calendar.
- Pontajul se citește din FlowManager și nu se editează de aici.
- Consumul vine din bonurile FlowManager. În aplicație rămâne doar confirmarea „achitat”.
- Protocolul rămâne în baza Dune, separat de soldul angajaților. Gazdele sunt Victor, Cristina și Radu.

## Cum se folosește

1. Deschide aplicația. Alege profilul din tura curentă sau, din „Acces proprietari”, profilul de administrare.
2. Prima dată, proprietarul își activează profilul, primește un cod de 6 cifre valabil 5 minute și își alege PIN-ul. Apoi, din Echipă, activează fiecare coleg și îi dă codul. Colegul introduce codul și își alege PIN-ul. La următoarele intrări se cere doar PIN-ul.
3. Sesiunea stă într-un cookie și expiră după 12 ore.

Roluri:

- Angajat: Panou, Istoric, Prelucrări, Ture, Consum. Vede propriile rapoarte recente și propriul consum.
- Manager: vede și tabul Manager. Schimbă statusul raportărilor, publică prelucrări, pune ture.
- Proprietar: tot ce vede managerul, plus Echipă, confirmarea plăților și protocolul lunar. Intră direct pe Manager.

Taburi:

- Panou: raportare rapidă pe cele 5 categorii, activitatea zilei, alertele de curățenie.
- Istoric: rapoartele, filtrate pe zi, categorie și status.
- Manager: priorități și elemente repetate în ultimele 7 zile.
- Prelucrări: instrucțiuni pentru echipă. Angajatul confirmă că le-a citit. Pastila de pe tab arată câte sunt neconfirmate.
- Ture: programul săptămânii și pontajul citit din FlowManager.
- Consum: bonurile cu discount de angajat și tabul Protocol.

Alertele de curățenie: ore pare pentru nisip, ore impare pentru grupuri sanitare, doar cât timp persoana este în tură.

## Cum se construiește peste

Lucrează doar în `public/`, pe un branch `propunere/...`. Păstrează clasele din `public/app.css` și iconițele din obiectul `lucide`.

Pentru un panou nou, citește datele după login prin `GET /api/flow/...`. Serverul adaugă cheia. Lista de căi este în `ROBOT.md`. Consumul întregii echipe, vânzările, stocul și casa le vede managerul sau proprietarul.

Rutele proprii ale aplicației, pe care le poți apela din pagină după login:

- `GET /api/team` — echipa
- `GET|POST /api/reports` — rapoarte
- `GET|POST /api/notices` — prelucrări
- `GET|POST /api/shifts` — program și pontaj
- `GET /api/menu` — produse pentru protocol
- `GET|POST /api/consumption` — consum
- `GET|POST|PATCH /api/protocol` — protocol

Nu chema `flowmanager.ro` din pagină. Nu adăuga dependențe. Nu atinge PIN, cookie, roluri sau `.env`. La final lași `SPEC.md`.

## Rulare locală pe calculatorul lui Victor

Dacă Victor vrea să vadă modificările pe calculatorul lui, tu pornești mediul. Nu îi cere să instaleze Node sau să editeze `.env`. Nu îi cere să instaleze FlowManager.

1. Lucrezi în folderul `dune-operational`.
2. Cheia FlowManager începe cu `fm_live_`. Alin i-o dă lui Victor. Nu o afișa, nu o pune în pagină și nu o scrie în git.
3. Dacă `.env` nu are încă cheia, cere-i lui Victor cheia primită de la Alin, apoi rulează scriptul fără să o repeți în răspuns:
   - Windows: `$env:FLOWMANAGER_API_KEY='...'; .\porneste.cmd`
   - Mac: `FLOWMANAGER_API_KEY='...' ./porneste.sh`
4. Dacă `.env` are deja cheia, rulează doar:
   - Windows: `porneste.cmd`
   - Mac: `./porneste.sh`
5. Scriptul instalează Node.js dacă lipsește, pregătește `.env`, instalează pachetele, trimite seed-ul în FlowManager și pornește aplicația. Nu mai instalează MongoDB.
6. Spune-i lui Victor să deschidă `http://127.0.0.1:4177`.

Dacă lipsește cheia, scriptul se oprește și îi ceri lui Victor cheia primită de la Alin. Dacă instalarea cere drept de administrator și eșuează, spune-i lui Victor ce a eșuat și oprește-te.

Pe serverul de producție pornirea o face Alin. Varianta locală este doar ca Victor să vadă o modificare înainte de review.
