# 🧭 Data Journey: From One Order to a Dashboard

**An interactive web app that teaches beginners how data engineering works by following a single business order through every stage of a modern pipeline, with no code required.**

[![Live demo](https://img.shields.io/badge/Live%20demo-de--tutorials.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://de-tutorials.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js%2016-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React%2019-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-0055FF?style=flat-square&logo=framer&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

![Data Journey screenshot](docs/screenshot.png)

---

## The idea

Most explainers tour the *places* data is stored: OLTP, lake, Bronze, Silver, Gold. **Data Journey follows what happens to the data, and why.** You create one order, and that same order is copied, stored, cleaned, modelled and reported on. Then it changes, and the pipeline has to cope.

```
Capture → Ingest → Store → Clean → Model → Serve → Change → Orchestrate
   ↑                                                             │
   └──────────────── new events keep arriving ───────────────────┘
```

| Stage | What you do | What it teaches |
|---|---|---|
| **Capture** | Save an order and see it split across linked tables | OLTP, normalisation, keys |
| **Ingest** | Copy it out while the network drops halfway | Incremental loads, watermarks, why retries create duplicates |
| **Store** | Open the raw files, and find out why you can't edit them | Data lake, Bronze, row vs column files |
| **Clean** | Run four rules; rows with no price are quarantined | Silver, deduplication, data quality |
| **Model** | Build a star schema and race it against the app's database | Grain, facts, dimensions, OLAP |
| **Serve** | Trace a number to the source, then serve the same data to ML, marketing and an AI agent | Lineage, reconciliation, masking, reverse ETL |
| **Change** | Return the order and move the customer to a new city | CDC, MERGE, SCD Type 2 |
| **Orchestrate** | Run it all as a DAG, then break it | Retries, idempotency, failing safely |

## Features

- **Follow one order:** a side panel shows your order at every layer and highlights what each stage changed
- **63 concepts, taught where they are needed:** each has a plain explanation, a working definition with its trade-off, and a puzzle to think about. All are searchable
- **The numbers always tie out:** every order is published, quarantined or waiting, and the difference must be zero
- **Real pipeline logic:** the rules are pure, tested functions in `src/lib`, not animations
- **4 industries:** E-Commerce, Hospital, Real Estate and Manufacturing
- **ELI5 mode:** plain-language explanations for complete beginners
- **Code for each step:** SQL, dbt, Python and Airflow examples
- **Static, no backend:** deployed on Vercel

## Run locally

```bash
cd data-journey
npm install
npm run dev     # http://localhost:3000
npm test        # pipeline and orchestration rules
```

## How it was built

- [`DE_Tutortials_prd.md`](DE_Tutortials_prd.md): the original product requirements, covering the target user, teaching method, stage-by-stage spec and what is deliberately out of scope
- [`tasks.md`](tasks.md): phased implementation plan, tracked as checklists

## Further learning

The stages follow the lifecycle described in *Fundamentals of Data Engineering* by Joe Reis and Matt Housley. For a video overview of the same ideas, see [Darshil Parmar's 25-minute introduction](https://www.youtube.com/watch?v=5ubG_ui8cfM).

## Roadmap

From the PRD's out-of-scope list: an AI tutor, cross-session progress, and a "deep dive" mode for data professionals.
