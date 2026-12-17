# Implementation Plan — PawCare Clinic

## Step 1: Repository & Environment Baseline
- Initialize Git with unmodified starter-kit as commit 1.
- Verify MySQL service, load `database/init.sql`, and verify existing `GET /api/health` and `GET /api/stays`.

## Step 2: Preparation Docs (Conventions, Spec, Plan)
- Create `AGENTS.md`, `docs/SPEC.md`, and `docs/PLAN.md`.
- Commit preparation docs.

## Step 3: Feature 4.1 — Filter by Name & Cancel Stay
- **Backend**:
  - Fix `StayService.listStays(status, petName)` to return `400` on invalid `status` and filter `petName` (trimmed, case-insensitive).
  - Add `StayService.cancelStay(id)` and `POST /api/stays/{id}/cancel`.
- **Frontend**:
  - Update `staysApi.js` and `App.jsx` with `petName` filter input and **Huỷ** button.
- **Check**: Test `GET /api/stays?petName=%20milo%20`, `GET /api/stays?status=UNKNOWN` (400), `POST /api/stays/{id}/cancel` (200, 409, 404). Commit Step 3.

## Step 4: Feature 4.2 — Reschedule with Fee & History
- **Backend & DB**:
  - Create `RescheduleLog` entity (`reschedule_logs` table) and `RescheduleLogRepository`.
  - Create `RescheduleRequest` DTO.
  - Implement `StayService.rescheduleStay(id, newDate)` and `StayService.getRescheduleHistory(id)`.
  - Expose `POST /api/stays/{id}/reschedule` and `GET /api/stays/{id}/reschedules`.
- **Frontend**:
  - Add reschedule modal/inline form and history viewer per stay in `App.jsx`.
- **Check**: Test fees (0%, 15%, 30%), max 2 reschedules (409), kennel-type capacity (409), past check-in date (409), invalid date `2026-02-31` (400), history persistence across reload. Commit Step 4.

## Step 5: Feature 4.3 — Complete Stay & Daily Report
- **Backend**:
  - Create `CompleteStayRequest` DTO.
  - Implement `StayService.completeStay(id, loyaltyCode)` and `POST /api/stays/{id}/complete`.
  - Implement `StayService.getDailyReport(date)` and `ReportController` (`GET /api/reports/daily?date=...`).
- **Frontend**:
  - Add **Hoàn tất** action with optional loyalty code input.
  - Add **Báo cáo theo ngày** card displaying capacity and revenue.
- **Check**: Test `PAW10`, 100,000 cap, no code, invalid code / 1-night `PAW10` (400), future check-in (409), reschedule/cancel after complete (409), daily report (200 & 400). Commit Step 5.

## Step 6: Code Review (`sample-agent.diff`), Full Verification & Submission
- Analyze `sample-agent.diff` for the 3 business-rule bugs.
- Reset DB with `init.sql`, run `.\gradlew.bat bootRun`, run `npm run build` and UI tests, capture real command outputs in `submission.md`.
- Final commit of `submission.md` and verify `git status` is clean.
