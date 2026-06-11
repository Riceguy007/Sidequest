# SideQuest

SideQuest is a two-sided campus marketplace where anyone can post a delivery request and anyone walking nearby can accept it as a sidequest to earn money and points.

## Structure
- `frontend`: Next.js App Router providing real-time maps and gamified UI.
- `backend`: Express.js, Prisma (PostgreSQL), and Socket.IO for real-time order matching.
- `ml`: XGBoost model in Flask used for dynamic pricing based on simulated distance, urgency, and item fragility.

## Features Supported
- Real-time matching algorithm.
- Anti-fraud heuristics (frequency caps, 1 account per phone, community flags).
- Dynamic pricing powered by ML.
