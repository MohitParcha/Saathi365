# SAATHI 365

**Making diabetes care a daily habit.**

Interactive healthcare technology prototype demonstrating how a 12-month diabetes care programme maintains patient engagement after continuous glucose sensor removal — built with **React**, **Vite**, **TypeScript**, **Tailwind CSS v4**, **Recharts**, **Lucide React**, and **React Router**.

All 100 patient records are fictional synthetic data with `localStorage` persistence and zero external APIs or paid dependencies.

## Key Modules

1. **Overview (`/`):** Patient dashboard for Rajesh Kumar (P001, Month 8, no active sensor) with illustrative behavioural engagement score breakdown (78/100 baseline), health overview cards, live daily missions, weekly activity chart, achievements, and live caregiver notes.
2. **Smart Nudges (`/nudges`):** Transparent rule-based contextual notification engine, 4-scenario interactive simulator, filter/read/dismiss/action controls, category preferences, and quiet hours.
3. **My 365-Day Journey (`/journey`):** 12-month stage timeline (`Discover`, `Build`, `Sustain`, `Own`) highlighting Month 8 and Month 7's second 14-day sensor window, monthly detail inspector, achievement gallery, and Year-in-Review modal.
4. **Daily Missions (`/missions`):** Daily missions, weekly challenges, monthly milestones, duplicate-reward prevention, streak history, badges, and the `Rajesh vs Ananya – Weekly walking challenge`.
5. **Family Circle (`/family`):** Caregiver interface for Ananya Kumar with consent-based privacy controls (sensitive glucose hidden by default) and live encouragement messaging synced to Rajesh's dashboard.
6. **Saathi Companion (`/companion`):** Predefined educational chat simulation with typing indicator, live patient history references, quick-log breakfast action, and strict medical safety guardrails referring clinical questions to Dr. Mehta.
7. **Care Team (`/care-team`):** Care management dashboard for 100 fictional patients (`Rajesh Kumar`, `Amit Sharma`, `Sunita Das`, `Priya Singh`, and 96 synthetic patients), search/segment/clinic/follow-up filters, patient detail drawer, transparent engagement indicators (not clinical risk scores), and closed-loop follow-up workflow.
8. **Analytics (`/analytics`):** Product Manager dashboard tracking **Monthly Meaningful Engagement Rate** (≥ 8 distinct meaningful activity days/month, excluding simple app opens), exact-denominator supporting KPIs, cohort/segment/date filters, trends, and **CSV/JSON Data Import** with validation.

Plus a 9-step **Start Product Walkthrough** presenter mode and **Reset Demo** button in the top bar.

## Brand Design Tokens

| Token | Value |
| --- | --- |
| Primary Navy | `#102A43` |
| Secondary Teal | `#167D78` |
| Mint Accent | `#D9EEE8` |
| Background | `#F5F7F8` |
| White | `#FFFFFF` |
| Typography | Inter, Manrope |

## Running Locally

```powershell
npm.cmd run dev
```

Build & typecheck:

```powershell
npm.cmd run typecheck
npm.cmd run build
```
