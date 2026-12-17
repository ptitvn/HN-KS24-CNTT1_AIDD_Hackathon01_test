# Project Conventions — PawCare Clinic (`pawcare-clinic`)

## 1. Tech Stack & Runtime
- **Backend:** Java 17+, Spring Boot 3, Spring Data JPA, MySQL 8+ (port `8080`, run via `./gradlew bootRun` or `.\gradlew.bat bootRun` inside `pawcare-clinic/backend/`).
- **Frontend:** React 18 + Vite (port `5173`, run via `npm run dev` and verified via `npm run build` inside `pawcare-clinic/frontend/`).
- **Database:** MySQL database `pawcare_db` initialized by `pawcare-clinic/database/init.sql` (22 sample stays). `spring.jpa.hibernate.ddl-auto=update` is enabled so new JPA `@Entity` tables (e.g., `reschedule_logs`) are created automatically on startup.

## 2. Coding & Naming Rules
- All new files, classes, methods, variables, database tables, and columns MUST use meaningful **English** names.
- System date `TODAY` MUST be read from `PAWCARE_TODAY` (`pawcare.today` in `application.properties`, default `2026-12-20`), never `LocalDate.now()`.
- All error responses MUST return JSON `{ "error": "..." }` via `ApiException` and `GlobalExceptionHandler`:
  - `400 Bad Request`: invalid input format, invalid calendar date (e.g. `2026-02-31`), invalid filter status, invalid/ineligible loyalty code, missing/invalid report date.
  - `404 Not Found`: stay ID does not exist.
  - `409 Conflict`: business rule or state transition violation (non-`BOOKED` status, reschedule limit reached, kennel capacity full, past check-in date on reschedule, check-in date not yet reached on complete).
- Money values are integers in VND; percentage calculations (`15%`, `30%`, `10%`) use `Math.round(...)` to the nearest VND.

## 3. Protected Files & Git Hygiene
- **DO NOT modify:** `pawcare-clinic/database/init.sql`, `sample-agent.diff`, `AIDD_Hackathon01_Exam01.pdf`, or `PAWCARE_TODAY` in `.env`.
- **DO NOT commit:** `.env`, `backend/build/`, `backend/.gradle/`, `frontend/node_modules/`, `frontend/dist/`.
- Every change must preserve existing features (`GET /api/health`, `GET /api/stays`, `POST /api/stays`).

## 4. Verification Requirements
- Backend compiles and runs cleanly with `.\gradlew.bat bootRun` against fresh `init.sql`.
- Frontend builds cleanly with `npm run build` (0 errors) and runs with 0 console errors.
- Every endpoint (success + error edge cases) must be verified with real HTTP calls and UI interactions.
