# 🧭 Data Journey

**A little game that shows how messy data becomes a dashboard. Six tiny levels, one tap at a time, no code.**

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

Pick a place: a hospital, a real estate company, a factory or a bank. Then help its data through six levels.

| Level | What you do | The real idea |
|---|---|---|
| **Collect** | Load boxes from two buildings onto a truck | Ingestion from a CRM and an ERP |
| **Helpers** | Give each job to the Counter or the Detective | OLTP and OLAP |
| **Clean** | Find the three mistakes | Bronze to Silver |
| **Star** | Snap five pieces into a star | Star schema: fact and dimensions (Gold) |
| **Change** | Spot what changed, then remember where someone used to live | CDC and SCD Type 2 |
| **Show** | Turn the pieces into charts | A dashboard in a BI tool |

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
