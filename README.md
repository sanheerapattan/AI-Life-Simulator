# AI Life Simulator

An intelligent future decision exploration and scenario simulation platform built with React, TypeScript, Tailwind CSS, Express, SQLite, Recharts, and the Google Gemini API.

## Overview

AI Life Simulator helps students, graduates, and professionals model how today's skills, daily study habits, and career choices could influence multi-year outcomes across alternative futures. Rather than presenting predictions as guaranteed outcomes, the platform separates transparent rule-based scoring heuristics and configurable market multipliers from illustrative AI narrative synthesis.

## Key Features

- **Decision Simulation Studio**: Simulate 10 predefined paths (AI, Data Analytics, Full Stack, Cloud, Cybersecurity, Higher Studies, Government Exams, Entrepreneurship, Communication, Programming) or any custom decision across 1, 3, 5, and 10-year horizons.
- **What-If Mode**: Compare Scenario A (current habits) against Scenario B (modified study hours, consistency, skills, or career track) with explicit attribution of assumption drivers.
- **Three-Scenario Branching**: Generates Optimistic, Realistic, and Challenging hypothetical scenarios with role possibilities, salary ranges, challenges, and next steps.
- **Decision Comparison Dashboard**: Compare 2–4 career paths side-by-side with Bar, Radar, and Line charts and save comparisons.
- **Financial Growth Simulator**: Adjust career track, location multiplier, experience level, and study hours with documented salary assumptions.
- **AI Life Advisor**: Context-aware advisor powered by Gemini (`@google/genai`), grounded in your profile and simulation history.
- **Personalized 6-Month Roadmaps**: Structured monthly topics, weekly goals, practical projects, and persistent completion tracking.
- **Authentication, History & PDF Reports**: Scrypt password hashing, recovery-phrase password reset, saved simulation history, and downloadable PDF reports.

## Architecture

- **Frontend (`src/`)**: React 19, TypeScript, Tailwind CSS v4, Recharts, Motion, jsPDF.
- **Backend (`server.ts`, `server/`)**: Express REST API, Node `node:sqlite` database (`data/life_simulator.db`), HMAC-SHA256 Bearer authentication, rule-based simulation engine, and server-side `@google/genai` integration.

## API Endpoints

- `POST /api/register` — Create user account and initial profile
- `POST /api/login` — Authenticate and issue Bearer token
- `POST /api/forgot-password` — Reset password using account recovery phrase
- `GET /api/profile` & `PUT /api/profile` — Read and update personal profile
- `POST /api/simulate` — Run rule-based simulation (+ optional Gemini synthesis)
- `POST /api/what-if` — Compare Scenario A vs Scenario B habit configurations
- `POST /api/compare`, `GET /api/comparisons`, `DELETE /api/comparisons/:id` — Multi-decision comparison
- `POST /api/financial-projection` — Multi-year financial projection
- `GET /api/history`, `GET /api/simulation/:id`, `DELETE /api/simulation/:id` — Saved simulations
- `GET /api/roadmap`, `POST /api/roadmap/toggle` — Learning roadmap progress
- `POST /api/chat`, `GET /api/chat/history`, `DELETE /api/chat/history` — AI Life Advisor

## Environment Variables

See `.env.example`:
- `GEMINI_API_KEY` — Required for AI Life Advisor and AI narrative synthesis
- `APP_URL` — Public application URL

## Disclaimer

All quantitative readiness scores, financial trajectories, and scenario narratives are illustrative model-based estimates for personal exploration and planning. They do not represent statistically verified probabilities or guaranteed career outcomes.
