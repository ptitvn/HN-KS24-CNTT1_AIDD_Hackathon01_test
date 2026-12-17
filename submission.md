# PHIẾU NỘP BÀI – HACKATHON 01

- **Mã đề:** 01
- **Họ và tên:** Lê Trung Đông 
- **Lớp:**CNTT3
- **Link repository GitHub:** https://github.com/ptitvn/HN-KS24-CNTT1_AIDD_Hackathon01_test.git
- **Hệ điều hành:** Windows
- **Phiên bản Java, Node.js:** Java 23.0.2, Node.js v22.18.0

---

## 1. Tài liệu chuẩn bị trước khi giao việc cho agent (mục 4.5)

Ghi đường dẫn các tệp quy ước dự án, đặc tả và kế hoạch trong repository (giảng viên chấm trực tiếp trên các tệp này):

```text
AGENTS.md   (Quy ước dự án cho agent: tech stack, quy tắc đặt tên, mã lỗi 400/404/409, tệp bảo vệ, tiêu chí kiểm chứng)
docs/SPEC.md (Đặc tả chi tiết 4.1–4.3, các trường hợp biên và phạm vi không làm)
docs/PLAN.md (Kế hoạch triển khai 6 bước, mỗi bước kèm cách kiểm chứng)
```

---

## 2. Bằng chứng chạy thật – mục 4.1 (Lọc theo tên, huỷ đơn)

Ghi đầu vào và kết quả chạy thật: ca thành công và ca lỗi (VD: lọc `" milo "`, trạng thái `UNKNOWN`, huỷ đơn đã huỷ, huỷ đơn không tồn tại).

```shell
curl.exe -s "http://localhost:8080/api/stays?petName=%20milo%20" -w "\nHTTP:%{http_code}\n"
curl.exe -s "http://localhost:8080/api/stays?status=BOOKED&petName=bo" -w "\nHTTP:%{http_code}\n"
curl.exe -s "http://localhost:8080/api/stays?status=UNKNOWN" -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/17/cancel" -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/4/cancel" -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/999/cancel" -w "\nHTTP:%{http_code}\n"
```

```text
{"stays":[{"id":1,"petName":"Milo","ownerName":"Nguyen Minh Anh","kennelType":"SMALL","checkInDate":"2026-12-25","nights":2,"totalPrice":400000,"status":"BOOKED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":0,"completedDate":null}]} HTTP:200
{"stays":[{"id":2,"petName":"Bong","ownerName":"Tran Quoc Bao","kennelType":"SMALL","checkInDate":"2026-12-22","nights":3,"totalPrice":600000,"status":"BOOKED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":0,"completedDate":null}]} HTTP:200
{"error":"status must be BOOKED, CANCELLED, or COMPLETED"} HTTP:400
{"stay":{"id":17,"petName":"Ben","ownerName":"Kieu Anh Tuan","kennelType":"SMALL","checkInDate":"2026-12-30","nights":1,"totalPrice":200000,"status":"CANCELLED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":0,"completedDate":null}} HTTP:200
{"error":"Only BOOKED stays can be cancelled"} HTTP:409
{"error":"Stay not found"} HTTP:404
```

---

## 3. Bằng chứng chạy thật – mục 4.2 (Đổi lịch và lịch sử)

Ghi các ca: phí 0, phí 15%, phí 30%, đổi quá 2 lần, ngày mới đủ chỗ, ngày mới sai, đơn đã qua ngày nhận chuồng, xem lịch sử.

```shell
curl.exe -s -X POST "http://localhost:8080/api/stays/11/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-27\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/15/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-28\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/3/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-26\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/10/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-29\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/1/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-26\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/1/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-02-31\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/14/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-29\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s "http://localhost:8080/api/stays/3/reschedules" -w "\nHTTP:%{http_code}\n"
```

```text
# Phí 0 (báo trước 3 ngày: #11 Mun 2026-12-23 -> 2026-12-27):
{"stay":{"id":11,"petName":"Mun","ownerName":"Ly Hoang Yen","kennelType":"SMALL","checkInDate":"2026-12-27","nights":1,"totalPrice":200000,"status":"BOOKED","rescheduleCount":1,"totalFee":0,"discount":0,"finalAmount":0,"completedDate":null},"history":[{"id":1,"stayId":11,"oldDate":"2026-12-23","newDate":"2026-12-27","daysBefore":3,"fee":0,"createdAt":"2026-12-20"}],"fee":0} HTTP:200

# Phí 15% (báo trước 1 ngày: #15 Lu 2026-12-21 -> 2026-12-28):
{"stay":{"id":15,"petName":"Lu","ownerName":"Phan Ngoc Han","kennelType":"SMALL","checkInDate":"2026-12-28","nights":2,"totalPrice":400000,"status":"BOOKED","rescheduleCount":1,"totalFee":60000,"discount":0,"finalAmount":0,"completedDate":null},"history":[{"id":2,"stayId":15,"oldDate":"2026-12-21","newDate":"2026-12-28","daysBefore":1,"fee":60000,"createdAt":"2026-12-20"}],"fee":60000} HTTP:200

# Phí 30% (đổi đúng ngày TODAY 2026-12-20: #3 Lucky LARGE -> 2026-12-26, vẫn trống LARGE dù SMALL đã đủ 4):
{"stay":{"id":3,"petName":"Lucky","ownerName":"Le Thu Ha","kennelType":"LARGE","checkInDate":"2026-12-26","nights":2,"totalPrice":500000,"status":"BOOKED","rescheduleCount":1,"totalFee":150000,"discount":0,"finalAmount":0,"completedDate":null},"history":[{"id":3,"stayId":3,"oldDate":"2026-12-20","newDate":"2026-12-26","daysBefore":0,"fee":150000,"createdAt":"2026-12-20"}],"fee":150000} HTTP:200

# Đổi quá 2 lần (#10 Tom):
{"error":"Maximum reschedule limit (2) reached"} HTTP:409

# Ngày mới đủ chỗ (#1 Milo SMALL -> 2026-12-26 đã có 4 đơn SMALL #6-#9):
{"error":"No available kennels of this type on the new date"} HTTP:409

# Ngày mới sai lịch (2026-02-31):
{"error":"newDate is not a valid calendar date"} HTTP:400

# Đơn đã qua ngày nhận chuồng (#14 Rex 2026-12-16 < TODAY):
{"error":"Cannot reschedule a stay whose check-in date has passed"} HTTP:409

# Xem lịch sử (#3 Lucky):
{"history":[{"id":3,"stayId":3,"oldDate":"2026-12-20","newDate":"2026-12-26","daysBefore":0,"fee":150000,"createdAt":"2026-12-20"}]} HTTP:200
```

---

## 4. Bằng chứng chạy thật – mục 4.3 (Hoàn tất đơn và báo cáo)

Ghi các ca: hoàn tất có `PAW10`, giảm chạm mức 100.000, không nhập mã, mã sai hoặc đơn 1 đêm, đơn chưa tới ngày nhận chuồng, đổi/huỷ sau khi hoàn tất, báo cáo một ngày, báo cáo thiếu ngày.

```shell
curl.exe -s -X POST "http://localhost:8080/api/stays/21/complete" -H "Content-Type: application/json" -d '{\"loyaltyCode\":\"PAW10\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/14/complete" -H "Content-Type: application/json" -d '{\"loyaltyCode\":\"PAW10\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/22/complete" -H "Content-Type: application/json" -d '{}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/12/complete" -H "Content-Type: application/json" -d '{\"loyaltyCode\":\"BADCODE\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/13/complete" -H "Content-Type: application/json" -d '{\"loyaltyCode\":\"PAW10\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/1/complete" -H "Content-Type: application/json" -d '{}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/21/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-29\"}' -w "\nHTTP:%{http_code}\n"
curl.exe -s -X POST "http://localhost:8080/api/stays/21/cancel" -w "\nHTTP:%{http_code}\n"
curl.exe -s "http://localhost:8080/api/reports/daily?date=2026-12-20" -w "\nHTTP:%{http_code}\n"
curl.exe -s "http://localhost:8080/api/reports/daily" -w "\nHTTP:%{http_code}\n"
```

```text
# Hoàn tất có PAW10 (#21 Kem, 2 đêm, totalPrice 400.000 -> giảm 40.000):
{"stay":{"id":21,"petName":"Kem","ownerName":"Vu Hai Dang","kennelType":"SMALL","checkInDate":"2026-12-19","nights":2,"totalPrice":400000,"status":"COMPLETED","rescheduleCount":0,"totalFee":0,"discount":40000,"finalAmount":360000,"completedDate":"2026-12-20"}} HTTP:200

# Giảm chạm mức tối đa 100.000 (#14 Rex, 5 đêm, totalPrice 1.250.000):
{"stay":{"id":14,"petName":"Rex","ownerName":"Cao Minh Tri","kennelType":"LARGE","checkInDate":"2026-12-16","nights":5,"totalPrice":1250000,"status":"COMPLETED","rescheduleCount":0,"totalFee":0,"discount":100000,"finalAmount":1150000,"completedDate":"2026-12-20"}} HTTP:200

# Không nhập mã (#22 Sam):
{"stay":{"id":22,"petName":"Sam","ownerName":"Chu Bich Ngoc","kennelType":"LARGE","checkInDate":"2026-12-19","nights":2,"totalPrice":500000,"status":"COMPLETED","rescheduleCount":0,"totalFee":0,"discount":0,"finalAmount":500000,"completedDate":"2026-12-20"}} HTTP:200

# Mã sai (#12 Gau):
{"error":"Invalid loyaltyCode"} HTTP:400

# PAW10 cho đơn 1 đêm (#13 Coco):
{"error":"PAW10 applies only to stays with at least 2 nights"} HTTP:400

# Đơn chưa tới ngày nhận chuồng (#1 Milo 2026-12-25 > TODAY):
{"error":"Cannot complete a stay before its check-in date"} HTTP:409

# Đổi lịch / Huỷ sau khi COMPLETED (#21 Kem):
{"error":"Only BOOKED stays can be rescheduled"} HTTP:409
{"error":"Only BOOKED stays can be cancelled"} HTTP:409

# Báo cáo ngày 2026-12-20:
{"date":"2026-12-20","revenue":{"totalFee":0,"completedCount":3,"totalPrice":2150000,"totalDiscount":140000,"totalFinalAmount":2010000},"capacity":{"maxPerType":4,"smallAvailable":4,"smallBooked":0,"largeAvailable":4,"largeBooked":0}} HTTP:200

# Báo cáo thiếu ngày:
{"error":"date must be a valid YYYY-MM-DD date"} HTTP:400
```

---

## 5. Phản biện mã agent – mục 4.4 (`sample-agent.diff`)

| STT | Đoạn mã lỗi | Hậu quả khi chạy thật (ví dụ bằng dữ liệu mẫu) | Cách sửa đúng |
|---|---|---|---|
| 1 | `StayService.java` (`cancelStay`, dòng 18–20 bị xoá): bỏ kiểm tra `if (stay.getStatus() != StayStatus.BOOKED)` | Cho phép huỷ cả đơn đã `CANCELLED` hoặc `COMPLETED` thay vì trả `409`. VD: huỷ đơn `#4` (`Kiki`, `CANCELLED`) hoặc `#5` (`Max`, `COMPLETED`) vẫn trả `200`, làm đơn `#5` đổi thành `CANCELLED` và sai doanh thu. | Giữ lại kiểm tra `if (stay.getStatus() != StayStatus.BOOKED) { throw new ApiException(HttpStatus.CONFLICT, "Only BOOKED stays can be cancelled"); }` trước khi đổi trạng thái. |
| 2 | `StayService.java` (`rescheduleStay`, dòng 45): `long daysBefore = ChronoUnit.DAYS.between(stay.getCheckInDate(), newDate);` | Tính sai `daysBefore` (từ `checkInDate` cũ tới `newDate` thay vì từ `TODAY` tới `checkInDate` cũ). VD: đơn `#3` (`Lucky`, `checkInDate = 2026-12-20 = TODAY`) đổi sang `2026-12-25` ra `daysBefore = 5` nên bị tính phí `0` thay vì `30%` (`150.000`); đơn `#1` (`Milo`, `2026-12-25`) dời sớm về `2026-12-23` ra `-2` bị chặn `409`; đơn quá hạn `#14` (`Rex`, `2026-12-16`) đổi sang `2026-12-25` lại cho đổi. | Sửa thành `long daysBefore = ChronoUnit.DAYS.between(today, stay.getCheckInDate());` để tính đúng số ngày báo trước từ `TODAY` đến ngày nhận chuồng cũ. |
| 3 | `StayService.java` (`rescheduleStay`, dòng 50): `long usedCapacity = stayRepository.countByCheckInDateAndStatus(newDate, StayStatus.BOOKED);` | Đếm gộp cả `SMALL` và `LARGE` thay vì tách riêng từng loại chuồng. VD: ngày `2026-12-26` có 4 đơn `SMALL` (`#6`–`#9`) và 0 đơn `LARGE`; khi đổi đơn `#3` (`Lucky`, `LARGE`) sang `2026-12-26` thì đếm ra `4 >= 4` và chặn `409` dù chuồng `LARGE` còn trống `4/4` chỗ. | Thay bằng `stayRepository.countByCheckInDateAndKennelTypeAndStatus(newDate, stay.getKennelType(), StayStatus.BOOKED)`. |

---

## 6. Git, phạm vi sửa và build (mục 4.5)

Dán kết quả `git log --oneline`, `git diff --stat <commit đầu> HEAD`, `git status` và `npm run build` (trong `frontend/`). Ghi 1–2 câu nhận xét: có tệp nào bị sửa ngoài phạm vi không.

```text
git log --oneline:
e9fc9a0 chore: ignore pdf and env files at repo root
28e2c0c feat: implement complete stay with loyalty code and daily report
a9fed8e feat: implement reschedule check-in date with fee and history
bc43de0 feat: filter stays by pet name, validate status, and cancel stay
d0dfbdc docs: add project conventions, spec, and implementation plan
77c279c chore: initial starter-kit

git diff --stat 77c279c HEAD (trước commit submission.md):
 .gitignore                                         |   2 +
 AGENTS.md                                          |  25 ++
 docs/PLAN.md                                       |  42 ++++
 docs/SPEC.md                                       |  68 ++++++
 .../com/pawcare/controller/ReportController.java   |  23 ++
 .../com/pawcare/controller/StayController.java     |  34 ++-
 .../java/com/pawcare/dto/CompleteStayRequest.java  |  13 +
 .../java/com/pawcare/dto/RescheduleRequest.java    |  13 +
 .../main/java/com/pawcare/model/RescheduleLog.java |  51 ++++
 .../repository/RescheduleLogRepository.java        |   9 +
 .../com/pawcare/repository/StayRepository.java     |   1 +
 .../main/java/com/pawcare/service/StayService.java | 170 ++++++++++++-
 pawcare-clinic/frontend/src/App.jsx                | 271 ++++++++++++++++++++-
 pawcare-clinic/frontend/src/api/staysApi.js        |  43 +++-
 14 files changed, 754 insertions(+), 11 deletions(-)

npm run build (trong pawcare-clinic/frontend):
vite v5.4.21 building for production...
✓ 32 modules transformed.
dist/index.html                   0.42 kB │ gzip:  0.29 kB
dist/assets/index-CpeTF0i0.css    0.97 kB │ gzip:  0.47 kB
dist/assets/index-BLkfQkKH.js   151.78 kB │ gzip: 48.42 kB
✓ built in 472ms

git status:
On branch master
nothing to commit, working tree clean

Nhận xét: Toàn bộ thay đổi chỉ nằm trong phạm vi tài liệu chuẩn bị (AGENTS.md, docs/), Backend (controller, dto, model, repository, service), Frontend (App.jsx, staysApi.js) và phiếu nộp bài submission.md. Không sửa đổi init.sql, sample-agent.diff, .env.example hay commit .env, thư mục build/node_modules.
```
