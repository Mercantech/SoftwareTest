# Software test og sikkerhed

Interaktivt pensum på [testing.mercantec.tech](https://testing.mercantec.tech) — H3/H4 målpinde inden for softwaretest og websikkerhed.

## Stack

- Vite + React + TypeScript
- Statisk build via nginx i Docker
- Deploy: Docker Compose på Dokploy

## Lokal udvikling

```bash
cd web
npm install
npm run dev
```

Med Docker kan du åbne `http://localhost:3000`. Sæt `FESTIVAL_DB_PASSWORD` i en lokal `.env` ved første opstart, og behold værdien mellem kørsler.

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build
```

## Struktur

| Sti | Indhold |
|-----|---------|
| `web/src/pages/` | Pensum-lektioner (React) |
| `web/src/data/objectives.ts` | 15 målpinde med Site/Notion/Repo |
| `web/src/components/` | Layout, Callout, CodeBlock, Mermaid m.m. |
| `docker-compose.yml` | Produktion (Traefik → `testing.mercantec.tech`) |

## Ruter

Festivalens sidste billet er den gennemgående case på de ti testsider. Åbn fællesoplægget på [dansk](https://testing.mercantec.tech/test/oversigt?present=da&deck=festival) eller [engelsk](https://testing.mercantec.tech/test/oversigt?present=en&deck=festival). Hver lektionsside har også sit eget oplæg.

Browserdemoen kører i den enkelte fane. Det kørbare .NET-API, PostgreSQL, Bruno-collectionen og samtidighedstesten ligger i [festivaleksemplet](examples/festival/). Webbygget pakker de samme kildefiler i [klassens download](https://testing.mercantec.tech/downloads/festival-lab.zip).

- `/` — forside
- `/maalpinde` — hub over alle 15 målpinde
- `/test/*` — test-pensum (unit, integration, Bruno, CI/CD, tryk, UX …)
- `/sikkerhed/*` — sikkerhed (TLS, auth, hashing, angreb, tools …)

## Hosting

Ved deployment venter `bruno-report` på Festival-API’ets healthcheck og kører collectionen på det private net. Nginx serverer den senest afsluttede kørsels [HTML-rapport](https://testing.mercantec.tech/rapporter/bruno.html). GitHub Actions gemmer sin egen rapport fra det isolerede testmiljø som artefaktet `festival-bruno-report`, også når en Bruno-test fejler.

Compose-servicen `web` eksponeres via Traefik på `testing.mercantec.tech` og videresender `/api/` til festival-API'et på Compose-nettet. API og PostgreSQL har ingen publicerede porte. Sæt `FESTIVAL_DB_PASSWORD` i Dokploy, og genbrug samme værdi ved genstart, så den matcher den eksisterende database.

Det private Compose-net bruger `10.253.214.0/28`. Sæt `FESTIVAL_NETWORK_SUBNET`, hvis subnettet allerede bruges på værten.
