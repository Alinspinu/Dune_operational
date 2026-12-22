# Dune Operațional

Aplicație separată de FlowManager. Rulează pe Node. Nu mai are bază locală. Datele se salvează în FlowManager, pe locația clientului, prin API.

## Pornire

1. Copiază `.env.example` în `.env`. Cheia FlowManager stă doar acolo, pe server. Cheia nu se pune în pagină, în `ROBOT.md` sau în git.
2. `DUNE_OWNER_IDS` primește id-urile FlowManager ale proprietarilor, câte 24 de caractere hex, separate prin virgulă. Un număr scurt nu este un id de utilizator.
3. `FLOWMANAGER_URL` este API-ul care are rutele Dune. Producția `https://flowmanager.ro/api` le are doar după deploy. Pe calculatorul de lucru, API-ul local este `http://127.0.0.1:8060`.
4. Cheia trebuie să aibă și dreptul `dune-ops`.
5. `npm install` apoi `npm start`.

Citirile pentru un panou nou trec prin `GET /api/flow/...`. Serverul adaugă cheia. Lista de căi este în `ROBOT.md`.

Angajații și funcțiile vin din FlowManager. PIN-ul are 6 cifre.

Prima dată nimeni nu are PIN. Proprietarul își alege profilul, apasă „Prima activare a proprietarului”, primește un cod de 6 cifre valabil 5 minute, apoi își alege PIN-ul. După aceea, din Echipă, activează fiecare coleg și îi dă codul. Colegul introduce codul și își alege PIN-ul. La următoarele intrări se cere doar PIN-ul. Sesiunea stă într-un cookie și expiră după 12 ore.

Tura salvată aici se scrie în programul FlowManager. Tura pusă în FlowManager apare la citirea calendarului. Pontajul se vede lângă tură și nu se editează de aici.

Consumul personal se citește din bonurile FlowManager. Confirmarea „achitat” se salvează tot în FlowManager, legată de id-ul bonului.

Prelucrările din aplicația originală sunt în `seed/notices.json`, istoricul în `seed/reports.json`. `npm run seed` le trimite în FlowManager. Un rând deja existent, cu același id, nu se dublează. Mutarea din vechea bază locală: `npm run migrate`, o singură dată, cât timp Mongo local mai există. Turele din `seed/shifts.json` sunt planul din aplicația originală. Calendarul nostru citește programul din FlowManager, deci acest fișier nu se scrie singur în program.

Modificările de layout se propun pe un branch, după `ROBOT.md`. Întrebările despre construcție, folosire și rulare locală sunt în `GHID.md`.

Pentru rulare locală: Windows `porneste.cmd`, Mac `./porneste.sh`. Scriptul pregătește Node, `.env` și pornește aplicația. Nu mai instalează MongoDB. Cheia FlowManager `fm_live_` i-o dă Alin lui Victor. Fără cheie, aplicația nu se poate conecta la FlowManager.
