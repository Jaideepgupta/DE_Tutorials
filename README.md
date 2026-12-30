# 🧭 Data Journey

**A little game that shows how messy data becomes a dashboard. Nine small stages, one tap at a time, no code.**

[![Live demo](https://img.shields.io/badge/Live%20demo-de--tutorials.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://de-tutorials.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js%2016-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React%2019-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-0055FF?style=flat-square&logo=framer&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

![Data Journey screenshot](docs/screenshot.png)

---

## How to play

Pick a place: a hospital, a real estate company, a factory or a bank. Then help its data through nine stages.

| Stage | What you do | The real idea |
|---|---|---|
| **Ingest** | Load boxes from two buildings onto a truck | Ingestion from a CRM and an ERP |
| **OLTP / OLAP** | Pick a helper, watch a race, then turn the shelves round | Linked tables, and turning rows into columns |
| **Data Lake** | Find a home for four very different files | Lake compared with warehouse |
| **Bronze** | Unload a truck that breaks down halfway | Raw data, kept as it came |
| **Silver** | Find four mistakes, then check nothing was lost | Cleaning, quarantine and reconciliation |
| **Gold** | Snap five pieces into a star, then ask it questions | Fact and dimensions |
| **CDC / SCD** | Spot what changed, then remember where someone used to live | Change data capture and SCD Type 2 |
| **Idempotency** | Deliver the same boxes twice | Insert compared with merge |
| **BI Layer** | Build charts in two tools, then trace a number back | BI tools and data lineage |

The **Concepts** button explains every term in one line. A panel on the right gives hints, shows where to tap, and follows one bill from start to finish (the golden thread). The switch at the top changes between the dark Engineer Mode, with the real terms on the map, and the pastel ELI5 Mode, with simple names.

The Tableau and Power BI screens are pretend, but the data can be downloaded as a CSV file and opened in the real tools.

Every number is worked out from the same small set of records, so a change made in one level shows up in the dashboard at the end. The rules live in `data-journey/src/game` and have tests.

## Run locally

```bash
cd data-journey
npm install
npm run dev     # http://localhost:3000
npm test        # game rules
```

## Earlier versions

This began as a longer, more technical tour of a data pipeline. That version, with its [original plan](DE_Tutortials_prd.md), is in the Git history.
