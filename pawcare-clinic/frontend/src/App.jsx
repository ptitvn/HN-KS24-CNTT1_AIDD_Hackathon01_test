import { useEffect, useState } from "react";
import {
  cancelStay,
  completeStay,
  createStay,
  fetchDailyReport,
  fetchHealth,
  fetchRescheduleHistory,
  fetchStays,
  rescheduleStay,
} from "./api/staysApi";

const INITIAL_FORM = {
  petName: "",
  ownerName: "",
  kennelType: "SMALL",
  checkInDate: "2026-12-24",
  nights: 2,
};

export default function App() {
  const [today, setToday] = useState("...");
  const [stays, setStays] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [statusFilter, setStatusFilter] = useState("");
  const [petNameFilter, setPetNameFilter] = useState("");
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [historyTarget, setHistoryTarget] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [completeTarget, setCompleteTarget] = useState(null);
  const [loyaltyCode, setLoyaltyCode] = useState("");
  const [reportDate, setReportDate] = useState("2026-12-20");
  const [dailyReport, setDailyReport] = useState(null);
  const [banner, setBanner] = useState(null);

  async function refreshList(nextStatus = statusFilter, nextPetName = petNameFilter) {
    try {
      const [healthData, staysData] = await Promise.all([
        fetchHealth(),
        fetchStays({ status: nextStatus, petName: nextPetName }),
      ]);
      setToday(healthData.today);
      setStays(staysData.stays);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleCancel(stayId) {
    try {
      await cancelStay(stayId);
      setBanner({ type: "ok", text: `Đã huỷ đơn #${stayId}` });
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function openReschedule(stay) {
    setRescheduleTarget(stay);
    setNewDate(stay.checkInDate);
  }

  async function handleRescheduleSubmit(event) {
    event.preventDefault();
    if (!rescheduleTarget) return;
    try {
      const data = await rescheduleStay(rescheduleTarget.id, newDate);
      setBanner({
        type: "ok",
        text: `Đã đổi ngày đơn #${rescheduleTarget.id} (phí lần này: ${data.fee.toLocaleString("vi-VN")} VND)`,
      });
      setHistoryTarget(rescheduleTarget);
      setHistoryList(data.history || []);
      setRescheduleTarget(null);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleViewHistory(stay) {
    try {
      const data = await fetchRescheduleHistory(stay.id);
      setHistoryTarget(stay);
      setHistoryList(data.history || []);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function openComplete(stay) {
    setCompleteTarget(stay);
    setLoyaltyCode("");
  }

  async function handleCompleteSubmit(event) {
    event.preventDefault();
    if (!completeTarget) return;
    try {
      const data = await completeStay(completeTarget.id, loyaltyCode);
      setBanner({
        type: "ok",
        text: `Đã hoàn tất đơn #${completeTarget.id} (Thực thu: ${data.stay.finalAmount.toLocaleString("vi-VN")} VND)`,
      });
      setCompleteTarget(null);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleFetchReport(event) {
    event.preventDefault();
    try {
      const data = await fetchDailyReport(reportDate);
      setDailyReport(data);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  useEffect(() => {
    refreshList();
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    try {
      const data = await createStay({ ...form, nights: Number(form.nights) });
      setBanner({ type: "ok", text: `Đã tạo đơn #${data.stay.id}` });
      setForm(INITIAL_FORM);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  return (
    <div>
      <h1>PawCare - Quản lý lịch lưu trú thú cưng</h1>
      <div className="meta">Ngày hệ thống (TODAY): {today}</div>

      {banner && <div className={`banner ${banner.type}`}>{banner.text}</div>}

      <div className="card">
        <h3>Tạo đơn lưu trú mới</h3>
        <form className="form-grid" onSubmit={handleCreate}>
          <input
            placeholder="Tên thú cưng"
            value={form.petName}
            onChange={(e) => setForm({ ...form, petName: e.target.value })}
            required
          />
          <input
            placeholder="Tên chủ nuôi"
            value={form.ownerName}
            onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            required
          />
          <select
            value={form.kennelType}
            onChange={(e) => setForm({ ...form, kennelType: e.target.value })}
          >
            <option value="SMALL">Chuồng SMALL (200.000/đêm)</option>
            <option value="LARGE">Chuồng LARGE (250.000/đêm)</option>
          </select>
          <input
            type="date"
            value={form.checkInDate}
            onChange={(e) => setForm({ ...form, checkInDate: e.target.value })}
            required
          />
          <input
            type="number"
            min="1"
            max="30"
            value={form.nights}
            onChange={(e) => setForm({ ...form, nights: e.target.value })}
            required
          />
          <button type="submit">Đặt lịch</button>
        </form>
      </div>

      <div className="card">
        <h3>Danh sách đơn lưu trú</h3>
        <div className="filter-row">
          <input
            placeholder="Tìm theo tên thú cưng..."
            value={petNameFilter}
            onChange={(e) => setPetNameFilter(e.target.value)}
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            <option value="BOOKED">BOOKED</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>
          <button type="button" onClick={() => refreshList(statusFilter, petNameFilter)}>
            Lọc
          </button>
        </div>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Thú cưng</th>
              <th>Chủ nuôi</th>
              <th>Chuồng</th>
              <th>Ngày nhận</th>
              <th>Số đêm</th>
              <th>Tổng tiền</th>
              <th>Phí đổi</th>
              <th>Giảm giá</th>
              <th>Thực thu</th>
              <th>Số lần đổi</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {stays.map((stay) => (
              <tr key={stay.id}>
                <td>{stay.id}</td>
                <td>{stay.petName}</td>
                <td>{stay.ownerName}</td>
                <td>{stay.kennelType}</td>
                <td>{stay.checkInDate}</td>
                <td>{stay.nights}</td>
                <td>{stay.totalPrice.toLocaleString("vi-VN")}</td>
                <td>{(stay.totalFee || 0).toLocaleString("vi-VN")}</td>
                <td>{(stay.discount || 0).toLocaleString("vi-VN")}</td>
                <td>{(stay.finalAmount || 0).toLocaleString("vi-VN")}</td>
                <td>{stay.rescheduleCount || 0}</td>
                <td>{stay.status}</td>
                <td>
                  {stay.status === "BOOKED" && (
                    <>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => openReschedule(stay)}
                      >
                        Đổi ngày
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => openComplete(stay)}
                      >
                        Hoàn tất
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => handleCancel(stay.id)}
                      >
                        Huỷ
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => handleViewHistory(stay)}
                  >
                    Lịch sử
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {rescheduleTarget && (
          <div className="card" style={{ marginTop: 12 }}>
            <h4>
              Đổi ngày nhận chuồng cho đơn #{rescheduleTarget.id} ({rescheduleTarget.petName})
            </h4>
            <form className="filter-row" onSubmit={handleRescheduleSubmit}>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                required
              />
              <button type="submit">Xác nhận đổi</button>
              <button
                type="button"
                className="secondary"
                onClick={() => setRescheduleTarget(null)}
              >
                Đóng
              </button>
            </form>
          </div>
        )}

        {completeTarget && (
          <div className="card" style={{ marginTop: 12 }}>
            <h4>
              Hoàn tất đơn #{completeTarget.id} ({completeTarget.petName})
            </h4>
            <form className="filter-row" onSubmit={handleCompleteSubmit}>
              <input
                placeholder="Mã ưu đãi (VD: PAW10, không bắt buộc)"
                value={loyaltyCode}
                onChange={(e) => setLoyaltyCode(e.target.value)}
              />
              <button type="submit">Xác nhận hoàn tất</button>
              <button
                type="button"
                className="secondary"
                onClick={() => setCompleteTarget(null)}
              >
                Đóng
              </button>
            </form>
          </div>
        )}

        {historyTarget && (
          <div className="card" style={{ marginTop: 12 }}>
            <h4>
              Lịch sử đổi lịch đơn #{historyTarget.id} ({historyTarget.petName})
            </h4>
            {historyList.length === 0 ? (
              <p>Chưa có lịch sử đổi lịch được ghi nhận.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Lần</th>
                    <th>Ngày cũ</th>
                    <th>Ngày mới</th>
                    <th>Báo trước (ngày)</th>
                    <th>Phí (VND)</th>
                    <th>Ngày thực hiện</th>
                  </tr>
                </thead>
                <tbody>
                  {historyList.map((item, idx) => (
                    <tr key={item.id}>
                      <td>{idx + 1}</td>
                      <td>{item.oldDate}</td>
                      <td>{item.newDate}</td>
                      <td>{item.daysBefore}</td>
                      <td>{item.fee.toLocaleString("vi-VN")}</td>
                      <td>{item.createdAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <button
              type="button"
              className="secondary"
              style={{ marginTop: 8 }}
              onClick={() => setHistoryTarget(null)}
            >
              Đóng lịch sử
            </button>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Báo cáo theo ngày</h3>
        <form className="filter-row" onSubmit={handleFetchReport}>
          <input
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
            required
          />
          <button type="submit">Xem báo cáo</button>
        </form>

        {dailyReport && (
          <div>
            <p>
              <strong>Ngày:</strong> {dailyReport.date}
            </p>
            <p>
              <strong>Công suất chuồng SMALL:</strong> {dailyReport.capacity.smallBooked} đã đặt /{" "}
              {dailyReport.capacity.smallAvailable} còn trống (trên {dailyReport.capacity.maxPerType})
            </p>
            <p>
              <strong>Công suất chuồng LARGE:</strong> {dailyReport.capacity.largeBooked} đã đặt /{" "}
              {dailyReport.capacity.largeAvailable} còn trống (trên {dailyReport.capacity.maxPerType})
            </p>
            <p>
              <strong>Doanh thu ({dailyReport.revenue.completedCount} đơn hoàn tất):</strong>{" "}
              Tổng tiền phòng {dailyReport.revenue.totalPrice.toLocaleString("vi-VN")} VND | Tổng phí
              đổi {dailyReport.revenue.totalFee.toLocaleString("vi-VN")} VND | Tổng giảm giá{" "}
              {dailyReport.revenue.totalDiscount.toLocaleString("vi-VN")} VND | Tổng thực thu{" "}
              {dailyReport.revenue.totalFinalAmount.toLocaleString("vi-VN")} VND
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
