# Technical Specification — PawCare Clinic

## 1. Domain Constants
- `TODAY`: `2026-12-20` (from `PAWCARE_TODAY`).
- Kennel pricing: `SMALL = 200,000 VND/night`, `LARGE = 250,000 VND/night`.
- Kennel capacity: max **4** `BOOKED` stays per `(check_in_date, kennel_type)` (`SMALL` and `LARGE` counted separately).

## 2. Feature Specifications & Edge Cases

### 2.1. Filter by Pet Name & Cancel Stay (Section 4.1)
- **Filter `GET /api/stays?status=&petName=`**:
  - `petName`: optional; trim leading/trailing whitespace; case-insensitive substring match (`contains`). E.g. `" milo "` matches `"Milo"`.
  - Can be combined with `status` filter (AND logic).
  - `status`: optional; if non-empty and not in `{BOOKED, CANCELLED, COMPLETED}`, return `400 Bad Request` (`{ "error": "..." }`) instead of `500`.
  - Results remain ordered ascending by `id`.
- **Cancel `POST /api/stays/{id}/cancel`**:
  - Stay not found → `404`.
  - Stay status is `CANCELLED` or `COMPLETED` → `409`.
  - Stay status is `BOOKED` → update `status = CANCELLED` (do NOT delete row in MySQL), return `200` with `{ "stay": <updatedStay> }`.
- **Frontend**: Add pet name search input next to status filter; add **Huỷ** button on `BOOKED` rows.

### 2.2. Reschedule Check-In Date with Fee & History (Section 4.2)
- **Reschedule `POST /api/stays/{id}/reschedule`** with `{ "newDate": "YYYY-MM-DD" }`:
  - Validate `newDate`: strict `YYYY-MM-DD`, valid calendar date (e.g. `2026-02-31` → `400`), must not be before `TODAY` (`400`), must differ from current `checkInDate` (`400`).
  - Stay not found → `404`.
  - Stay status != `BOOKED` (`CANCELLED` or `COMPLETED`) → `409`.
  - `rescheduleCount >= 2` → `409`.
  - `daysBefore = ChronoUnit.DAYS.between(TODAY, stay.checkInDate)`:
    - `daysBefore < 0` (check-in date already passed) → `409`.
    - `daysBefore >= 3` → `fee = 0`.
    - `daysBefore == 1 || daysBefore == 2` → `fee = Math.round(totalPrice * 0.15)`.
    - `daysBefore == 0` → `fee = Math.round(totalPrice * 0.30)`.
  - Capacity check on `newDate` for `stay.kennelType`: if `count(checkInDate = newDate AND kennelType = stay.kennelType AND status = BOOKED) >= 4` → `409`.
  - On success: update `checkInDate = newDate`, `rescheduleCount += 1`, `totalFee += fee`; insert row into `reschedule_logs` (`stay_id`, `old_date`, `new_date`, `days_before`, `fee`, `created_at = TODAY`).
  - Return `200` with `{ "stay": <updatedStay>, "fee": fee, "history": <list of RescheduleLog ordered by id asc> }`.
- **History `GET /api/stays/{id}/reschedules`**:
  - Stay not found → `404`.
  - Return `200` with `{ "history": <list of RescheduleLog ordered by id asc> }`.
- **Frontend**: Add **Đổi ngày** action and **Lịch sử** viewer per stay; persists across page reload.

### 2.3. Complete Stay & Daily Report (Section 4.3)
- **Complete `POST /api/stays/{id}/complete`** with `{ "loyaltyCode": "..." }` (body/field optional):
  - Stay not found → `404`.
  - Stay status != `BOOKED` (`CANCELLED` or `COMPLETED`) → `409`.
  - `stay.checkInDate.isAfter(TODAY)` (not yet check-in day) → `409`.
  - Loyalty code handling:
    - `null` or blank → `discount = 0`.
    - Trimmed code equals `"PAW10"`:
      - If `nights < 2` → `400`.
      - Else `discount = Math.min(100000, Math.round(totalPrice * 0.10))`.
    - Any other non-blank code → `400`.
  - `finalAmount = totalPrice + totalFee - discount`.
  - Update `discount`, `finalAmount`, `status = COMPLETED`, `completedDate = TODAY`.
  - Return `200` with `{ "stay": <updatedStay> }`.
- **Daily Report `GET /api/reports/daily?date=YYYY-MM-DD`**:
  - Missing, blank, or invalid calendar `date` → `400`.
  - **Capacity** for `checkInDate = D` and `status = BOOKED`:
    - `smallBooked`, `smallAvailable = 4 - smallBooked`
    - `largeBooked`, `largeAvailable = 4 - largeBooked`
  - **Revenue** for `completedDate = D` and `status = COMPLETED`:
    - `completedCount`, `totalPrice`, `totalFee`, `totalDiscount`, `totalFinalAmount`.
- **Frontend**: Add **Hoàn tất** action (with optional loyalty code) for `BOOKED` stays; add **Báo cáo theo ngày** section showing capacity and revenue.

## 3. Out of Scope (Phạm vi không làm)
- Do NOT alter `database/init.sql`, `sample-agent.diff`, or `PAWCARE_TODAY`.
- Do NOT change existing `POST /api/stays` pricing or creation validation rules.
- Do NOT add user authentication, roles, pagination, or delete endpoints.
- Do NOT add email/SMS notifications or external payment gateways.
