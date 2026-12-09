import React, { useState, useMemo } from 'react';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { generateQrMatrix } from '../../services/qrGenerator';
import { QR_ATTENDANCE_SQL } from '../../services/systemSyncService';

function QrCodeSvg({ value, size = 240 }) {
  const matrix = useMemo(() => generateQrMatrix(value || 'NCT-QR'), [value]);
  const n = matrix.length;
  const pad = 3;
  const vb = n + pad * 2;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${vb} ${vb}`}
      style={{ background: '#ffffff', borderRadius: '10px', border: '2px solid #e2e8f0', display: 'block' }}
      shapeRendering="crispEdges"
    >
      <rect width={vb} height={vb} fill="#ffffff" />
      {matrix.map((row, r) =>
        row.map((cell, c) =>
          cell ? <rect key={`${r}-${c}`} x={c + pad} y={r + pad} width={1} height={1} fill="#0f172a" /> : null
        )
      )}
    </svg>
  );
}

const SESSION_TEMPLATES = [
  {
    id: 'chi_doan_dai_dien',
    icon: '📋',
    label: 'Họp Giao Ban Chi Đoàn (V.1)',
    desc: '1-2 đại diện/Chi đoàn (Bí thư, Lớp trưởng)',
    loaiPhien: 'chi_doan_dai_dien',
    phamViChiTiet: 'chidoan',
    tieuChiLienKet: 'V.1',
    maxPerUnit: 1,
    batMaPin: true,
    cheDoHaiLuot: false
  },
  {
    id: 'chi_doan_dong',
    icon: '🎪',
    label: 'Sự Kiện Tập Trung (V.2)',
    desc: 'Nhiều HS/Chi đoàn, chọn tên từ DS lớp',
    loaiPhien: 'chi_doan_dong',
    phamViChiTiet: 'chidoan',
    tieuChiLienKet: 'V.2',
    maxPerUnit: 50,
    batMaPin: false,
    cheDoHaiLuot: false
  },
  {
    id: 'clb_bch',
    icon: '🎭',
    label: 'Sinh Hoạt CLB / Họp BCH',
    desc: 'Điểm danh 20 CLB hoặc 16 Cán bộ BCH',
    loaiPhien: 'clb_bch',
    phamViChiTiet: 'clb',
    tieuChiLienKet: 'KHAC',
    maxPerUnit: 1,
    batMaPin: true,
    cheDoHaiLuot: false
  },
  {
    id: 'tu_do',
    icon: '🎓',
    label: 'Hội Nghị / Tập Huấn Mở',
    desc: 'Nhiều thành phần: HS, GVCN, BCH, Khách mời',
    loaiPhien: 'tu_do',
    phamViChiTiet: 'tu_do',
    tieuChiLienKet: 'KHAC',
    maxPerUnit: 1,
    batMaPin: true,
    cheDoHaiLuot: true
  }
];

export default function QrAttendanceTab({ ctx }) {
  const {
    activeTab,
    userRole,
    currentClass,
    currentClb,
    bchProfile,
    clbList = [],
    bchList = [],
    masterStudents = [],
    selectedAcademicYear,
    qrSessions = [],
    qrRecords = [],
    qrScanSessionId,
    setQrScanSessionId,
    handleSaveQrSession,
    handleDeleteQrSession,
    handleToggleQrSessionStatus,
    handleSubmitQrAttendance,
    handleManualQrMark,
    handleDeleteQrRecord,
    handleApplyQrToEmulation,
    refreshAllCloudData,
    isRefreshingCloud,
    qrDedicatedTableReady,
    handleCheckAndMigrateQrTable
  } = ctx;

  const isAdmin = userRole === 'admin';
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [projectorSession, setProjectorSession] = useState(null);
  const [adminStatusFilter, setAdminStatusFilter] = useState('all');
  const [adminGradeFilter, setAdminGradeFilter] = useState('all');
  const [adminSearch, setAdminSearch] = useState('');
  const [copyMsg, setCopyMsg] = useState('');
  const [showQrSqlBox, setShowQrSqlBox] = useState(false);
  const [sqlCopyMsg, setSqlCopyMsg] = useState('');

  // State tạo phiên mới
  const nowLocalIso = () => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const plusMinutesIso = (mins) => {
    const d = new Date(Date.now() + mins * 60000);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const [sessionForm, setSessionForm] = useState({
    tieuDe: '',
    loaiPhien: 'chi_doan_dai_dien',
    phamViChiTiet: 'chidoan',
    tieuChiLienKet: 'V.1',
    maxPerUnit: 1,
    batMaPin: true,
    maPin: String(Math.floor(1000 + Math.random() * 9000)),
    cheDoHaiLuot: false,
    moTu: nowLocalIso(),
    mocDiTre: plusMinutesIso(15),
    dongLuc: plusMinutesIso(120),
    diaDiem: 'Hội trường THPT Nguyễn Công Trứ',
    ghiChu: ''
  });

  // State cho màn hình quét điểm danh (Mobile Check-in)
  const [scanLopId, setScanLopId] = useState(() => (currentClass?.id ? String(currentClass.id) : '1'));
  const [scanClbId, setScanClbId] = useState(() => (currentClb?.id ? String(currentClb.id) : String(clbList[0]?.id || 1)));
  const [scanBchUsername, setScanBchUsername] = useState(() => (bchProfile?.username || bchList[0]?.username || ''));
  const [scanNhomTuDo, setScanNhomTuDo] = useState('hoc_sinh');
  const [scanHoTen, setScanHoTen] = useState(() => (currentClass?.hoTen || bchProfile?.hoTen || currentClb?.chuNhiem || ''));
  const [scanChucVu, setScanChucVu] = useState('Bí thư Chi đoàn');
  const [scanDonViTuDo, setScanDonViTuDo] = useState('');
  const [scanStudentId, setScanStudentId] = useState('');
  const [scanStudentSearch, setScanStudentSearch] = useState('');
  const [scanPinInput, setScanPinInput] = useState('');
  const [scanFeedback, setScanFeedback] = useState({ type: '', text: '' });

  // Nếu đang mở URL ?qr=... -> Hiển thị giao diện Điểm danh trên điện thoại
  const scanTargetSession = useMemo(() => {
    if (!qrScanSessionId) return null;
    return (qrSessions || []).find(s => String(s.id) === String(qrScanSessionId)) || null;
  }, [qrScanSessionId, qrSessions]);

  const buildQrUrl = (sessId) => {
    try {
      const url = new URL(window.location.href);
      url.search = `?qr=${encodeURIComponent(sessId)}`;
      url.hash = '';
      return url.toString();
    } catch (e) {
      return `?qr=${sessId}`;
    }
  };

  const applyTemplate = (tpl) => {
    setSessionForm(prev => ({
      ...prev,
      loaiPhien: tpl.loaiPhien,
      phamViChiTiet: tpl.phamViChiTiet,
      tieuChiLienKet: tpl.tieuChiLienKet,
      maxPerUnit: tpl.maxPerUnit,
      batMaPin: tpl.batMaPin,
      cheDoHaiLuot: tpl.cheDoHaiLuot
    }));
  };

  const formatTimeShort = (iso) => {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + d.toLocaleDateString('vi-VN');
    } catch (e) {
      return iso;
    }
  };

  const exportQrRecordsCsv = (sess, recs) => {
    const headers = ['STT', 'Don_Vi_Chi_Doan', 'Nhom', 'Ho_Va_Ten', 'Chuc_Vu_Vai_Tro', 'Trang_Thai', 'Gio_Diem_Danh_Vao', 'Gio_Check_Out', 'Hinh_Thuc'];
    const statusMap = { dung_gio: 'Đúng giờ', di_tre: 'Đi trễ', co_phep: 'Vắng có phép', vang: 'Vắng' };
    const rows = recs.map((r, i) => [
      i + 1,
      `"${(r.tenLop || '').replace(/"/g, '""')}"`,
      r.nhomDoiTuong || '',
      `"${(r.hoTen || '').replace(/"/g, '""')}"`,
      `"${(r.chucVu || '').replace(/"/g, '""')}"`,
      `"${statusMap[r.trangThai] || r.trangThai}"`,
      `"${formatTimeShort(r.thoiGianVao)}"`,
      `"${r.thoiGianRa ? formatTimeShort(r.thoiGianRa) : ''}"`,
      r.hinhThuc === 'admin_manual' ? 'Admin tích tay' : 'Quét mã QR'
    ]);
    const csv = '\ufeff' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Diem_Danh_QR_${(sess.tieuDe || 'Phien').replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, '_')}.csv`;
    a.click();
  };

  // ==================== CHẾ ĐỘ 1: MÀN HÌNH QUÉT QR TRÊN ĐIỆN THOẠI ====================
  if (qrScanSessionId) {
    const sess = scanTargetSession;
    const sessRecs = sess ? (qrRecords || []).filter(r => String(r.sessionId) === String(sess.id)) : [];
    const votedKey = sess ? `nct_qr_voted_${sess.id}` : '';
    let localVoteInfo = null;
    try {
      const raw = votedKey ? localStorage.getItem(votedKey) : null;
      if (raw) localVoteInfo = JSON.parse(raw);
    } catch (e) {}

    const submitCheckIn = async (e, isCheckOut = false) => {
      e.preventDefault();
      if (!sess) return;
      setScanFeedback({ type: '', text: '' });

      let payload = {
        sessionId: sess.id,
        isCheckOut,
        existingRecordId: localVoteInfo?.recordId || null,
        pinInput: scanPinInput.trim(),
        loaiPhien: sess.loaiPhien
      };

      if (sess.loaiPhien === 'chi_doan_dai_dien') {
        const cls = DEFAULT_CLASSES.find(c => String(c.id) === String(scanLopId));
        if (!cls) return setScanFeedback({ type: 'error', text: 'Vui lòng chọn Chi đoàn!' });
        if (!scanHoTen.trim()) return setScanFeedback({ type: 'error', text: 'Vui lòng nhập họ và tên người dự họp!' });
        payload = { ...payload, lopId: cls.id, tenLop: cls.ten_lop, nhomDoiTuong: 'chidoan', hoTen: scanHoTen.trim(), chucVu: scanChucVu };
      } else if (sess.loaiPhien === 'chi_doan_dong') {
        const cls = DEFAULT_CLASSES.find(c => String(c.id) === String(scanLopId));
        if (!cls) return setScanFeedback({ type: 'error', text: 'Vui lòng chọn Chi đoàn!' });
        const clsStudents = (masterStudents || []).filter(s => String(s.lopId) === String(cls.id));
        let finalName = scanHoTen.trim();
        let finalStuId = null;
        if (clsStudents.length > 0 && scanStudentId) {
          const st = clsStudents.find(s => String(s.id) === String(scanStudentId));
          if (st) {
            finalName = st.hoTen;
            finalStuId = String(st.id);
          }
        }
        if (!finalName) return setScanFeedback({ type: 'error', text: 'Vui lòng chọn tên học sinh hoặc nhập họ tên!' });
        payload = { ...payload, lopId: cls.id, tenLop: cls.ten_lop, nhomDoiTuong: 'chidoan', hoTen: finalName, studentId: finalStuId, chucVu: 'Học sinh / Đoàn viên' };
      } else if (sess.loaiPhien === 'clb_bch') {
        if (sess.phamViChiTiet === 'bch') {
          const bch = bchList.find(b => b.username === scanBchUsername);
          if (!bch) return setScanFeedback({ type: 'error', text: 'Vui lòng chọn tên Cán bộ BCH!' });
          payload = { ...payload, bchUsername: bch.username, tenLop: bch.chucVu || 'BCH Đoàn trường', nhomDoiTuong: 'bch', hoTen: bch.hoTen, chucVu: bch.chucVu };
        } else {
          const clb = clbList.find(c => String(c.id) === String(scanClbId));
          if (!clb) return setScanFeedback({ type: 'error', text: 'Vui lòng chọn Câu lạc bộ!' });
          if (!scanHoTen.trim()) return setScanFeedback({ type: 'error', text: 'Vui lòng nhập họ tên đại diện CLB!' });
          payload = { ...payload, clbId: clb.id, tenLop: `CLB ${clb.ten}`, nhomDoiTuong: 'clb', hoTen: scanHoTen.trim(), chucVu: 'Đại diện BCN CLB' };
        }
      } else {
        if (!scanHoTen.trim()) return setScanFeedback({ type: 'error', text: 'Vui lòng nhập họ và tên!' });
        const grpLabel = scanNhomTuDo === 'gvcn' ? 'GVCN / Giáo viên' : (scanNhomTuDo === 'bch' ? 'Cán bộ BCH' : (scanNhomTuDo === 'khach' ? 'Đại biểu / Khách mời' : 'Học sinh'));
        payload = { ...payload, tenLop: scanDonViTuDo.trim() || grpLabel, nhomDoiTuong: scanNhomTuDo, hoTen: scanHoTen.trim(), chucVu: grpLabel };
      }

      const res = await handleSubmitQrAttendance(payload);
      if (res?.ok) {
        setScanFeedback({ type: 'success', text: res.message });
      } else {
        setScanFeedback({ type: 'error', text: res?.message || 'Không thể điểm danh lúc này!' });
      }
    };

    const clsStudentsForScan = (masterStudents || []).filter(s => String(s.lopId) === String(scanLopId));
    const filteredScanStudents = clsStudentsForScan.filter(s => !scanStudentSearch.trim() || s.hoTen.toLowerCase().includes(scanStudentSearch.trim().toLowerCase()));

    return (
      <div style={{ maxWidth: '520px', margin: '10px auto 30px', background: '#fff', borderRadius: '16px', padding: '22px', boxShadow: '0 10px 28px rgba(0,91,170,0.12)', border: '1.5px solid #bae6fd' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
          <div>
            <span style={{ background: '#0284c7', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold' }}>
              📲 ĐIỂM DANH QR TRỰC TUYẾN
            </span>
            <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '5px', fontWeight: '600' }}>
              Đoàn trường THPT Nguyễn Công Trứ
            </div>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setQrScanSessionId('');
                try {
                  const u = new URL(window.location.href);
                  u.searchParams.delete('qr');
                  window.history.replaceState({}, '', u.toString());
                } catch (e) {}
              }}
              style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#334155', padding: '5px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              ← Quay lại quản lý
            </button>
          )}
        </div>

        {!sess ? (
          <div style={{ textAlign: 'center', padding: '28px 14px', background: '#f8fafc', borderRadius: '10px', border: '1px dashed #cbd5e1' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>⏳</div>
            <div style={{ fontWeight: 'bold', color: '#0f172a', fontSize: '15px', marginBottom: '6px' }}>
              Đang tải thông tin phiên điểm danh hoặc phiên không tồn tại...
            </div>
            <div style={{ fontSize: '12.5px', color: '#64748b', marginBottom: '14px' }}>
              Nếu vừa mới tạo phiên QR, vui lòng bấm Làm mới dữ liệu từ máy chủ.
            </div>
            <button
              type="button"
              onClick={() => refreshAllCloudData && refreshAllCloudData(true)}
              disabled={isRefreshingCloud}
              style={{ background: '#005baa', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              {isRefreshingCloud ? 'Đang tải...' : '🔄 Làm mới dữ liệu'}
            </button>
          </div>
        ) : (
          <>
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '14px', marginBottom: '16px' }}>
              <h2 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>{sess.tieuDe}</h2>
              <div style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.55 }}>
                <div>📍 Địa điểm: <strong>{sess.diaDiem || 'Hội trường trường'}</strong></div>
                <div>⏰ Mở cổng: <strong>{formatTimeShort(sess.moTu)}</strong> • Mốc trễ: <strong>{formatTimeShort(sess.mocDiTre)}</strong></div>
                <div>📊 Đã ghi nhận: <strong style={{ color: '#15803d' }}>{sessRecs.length} lượt điểm danh</strong></div>
              </div>
              {sess.trangThai !== 'dang_mo' && (
                <div style={{ marginTop: '8px', background: '#fee2e2', color: '#b91c1c', padding: '6px 10px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 'bold' }}>
                  🔒 Phiên điểm danh này đã đóng cổng!
                </div>
              )}
            </div>

            {scanFeedback.text && (
              <div style={{ background: scanFeedback.type === 'error' ? '#fee2e2' : '#dcfce7', border: `1px solid ${scanFeedback.type === 'error' ? '#ef4444' : '#86efac'}`, color: scanFeedback.type === 'error' ? '#b91c1c' : '#15803d', padding: '10px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: 'bold', marginBottom: '14px' }}>
                {scanFeedback.text}
              </div>
            )}

            {localVoteInfo && !sess.cheDoHaiLuot ? (
              <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
                <div style={{ fontSize: '36px', marginBottom: '6px' }}>✅</div>
                <div style={{ fontWeight: 'bold', color: '#166534', fontSize: '16px' }}>Thiết bị này đã điểm danh thành công!</div>
                <div style={{ fontSize: '13px', color: '#15803d', marginTop: '6px' }}>
                  <strong>{localVoteInfo.hoTen}</strong> — {localVoteInfo.tenLop}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                  Lúc {formatTimeShort(localVoteInfo.thoiGianVao)}
                </div>
              </div>
            ) : localVoteInfo && sess.cheDoHaiLuot && !localVoteInfo.checkedOut ? (
              <form onSubmit={(e) => submitCheckIn(e, true)} style={{ background: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '15px', marginBottom: '6px' }}>
                  ✓ Đã ghi nhận Lượt 1 (Đầu giờ) cho {localVoteInfo.hoTen}
                </div>
                <div style={{ fontSize: '12.5px', color: '#78350f', marginBottom: '12px' }}>
                  Khi kết thúc buổi họp/tập huấn, bấm nút bên dưới để xác nhận Lượt 2 (Cuối buổi).
                </div>
                {sess.batMaPin && (
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Nhập Mã PIN hội trường (4 số)..."
                    value={scanPinInput}
                    onChange={(e) => setScanPinInput(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #f59e0b', fontSize: '14px', textAlign: 'center', fontWeight: 'bold', marginBottom: '10px', boxSizing: 'border-box' }}
                  />
                )}
                <button
                  type="submit"
                  disabled={sess.trangThai !== 'dang_mo'}
                  style={{ width: '100%', padding: '12px', background: sess.trangThai === 'dang_mo' ? '#d97706' : '#94a3b8', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}
                >
                  🏁 Xác Nhận Điểm Danh Cuối Buổi (Lượt 2)
                </button>
              </form>
            ) : localVoteInfo && sess.cheDoHaiLuot && localVoteInfo.checkedOut ? (
              <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
                <div style={{ fontSize: '34px', marginBottom: '6px' }}>🎉</div>
                <div style={{ fontWeight: 'bold', color: '#166534', fontSize: '15px' }}>Đã hoàn thành đủ 2 lượt điểm danh!</div>
                <div style={{ fontSize: '13px', color: '#15803d', marginTop: '4px' }}>{localVoteInfo.hoTen} — {localVoteInfo.tenLop}</div>
              </div>
            ) : (
              <form onSubmit={(e) => submitCheckIn(e, false)}>
                {(sess.loaiPhien === 'chi_doan_dai_dien' || sess.loaiPhien === 'chi_doan_dong') && (
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chọn Chi đoàn của bạn: *</label>
                    <select
                      value={scanLopId}
                      onChange={(e) => { setScanLopId(e.target.value); setScanStudentId(''); }}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', fontWeight: 'bold', color: '#005baa', background: '#fff' }}
                    >
                      {DEFAULT_CLASSES.map(c => (
                        <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop} (Khối {c.khoi})</option>
                      ))}
                    </select>
                  </div>
                )}

                {sess.loaiPhien === 'chi_doan_dai_dien' && (
                  <>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Họ và tên người dự họp: *</label>
                      <input type="text" required placeholder="Nhập họ và tên..." value={scanHoTen} onChange={(e) => setScanHoTen(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chức vụ / Vai trò:</label>
                      <select value={scanChucVu} onChange={(e) => setScanChucVu(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}>
                        <option value="Bí thư Chi đoàn">Bí thư Chi đoàn</option>
                        <option value="Phó Bí thư Chi đoàn">Phó Bí thư Chi đoàn</option>
                        <option value="Lớp trưởng">Lớp trưởng</option>
                        <option value="Ủy viên BCH / Đại diện lớp">Ủy viên BCH / Đại diện lớp</option>
                      </select>
                    </div>
                  </>
                )}

                {sess.loaiPhien === 'chi_doan_dong' && (
                  <div style={{ marginBottom: '12px' }}>
                    {clsStudentsForScan.length > 0 ? (
                      <>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chọn đúng tên của bạn trong lớp: *</label>
                        <input
                          type="text"
                          placeholder="🔍 Gõ tên để tìm nhanh..."
                          value={scanStudentSearch}
                          onChange={(e) => setScanStudentSearch(e.target.value)}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', marginBottom: '6px', boxSizing: 'border-box' }}
                        />
                        <select
                          required
                          value={scanStudentId}
                          onChange={(e) => setScanStudentId(e.target.value)}
                          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                        >
                          <option value="">-- Chọn học sinh ({filteredScanStudents.length} HS) --</option>
                          {filteredScanStudents.map(s => (
                            <option key={s.id} value={String(s.id)}>{s.hoTen}{s.ngaySinh ? ` (${s.ngaySinh})` : ''}</option>
                          ))}
                        </select>
                      </>
                    ) : (
                      <>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Họ và tên học sinh: *</label>
                        <input type="text" required placeholder="Nhập họ và tên..." value={scanHoTen} onChange={(e) => setScanHoTen(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }} />
                      </>
                    )}
                  </div>
                )}

                {sess.loaiPhien === 'clb_bch' && (
                  sess.phamViChiTiet === 'bch' ? (
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chọn Cán bộ BCH Đoàn trường: *</label>
                      <select value={scanBchUsername} onChange={(e) => setScanBchUsername(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}>
                        {bchList.map(b => (
                          <option key={b.username} value={b.username}>{b.hoTen} — {b.chucVu}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <>
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chọn Câu lạc bộ: *</label>
                        <select value={scanClbId} onChange={(e) => setScanClbId(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}>
                          {clbList.filter(c => c.trangThai !== 'giai_the').map(c => (
                            <option key={c.id} value={c.id}>{c.ten} ({c.linhVuc})</option>
                          ))}
                        </select>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Họ và tên người điểm danh: *</label>
                        <input type="text" required placeholder="Nhập họ tên Chủ nhiệm / Thành viên..." value={scanHoTen} onChange={(e) => setScanHoTen(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }} />
                      </div>
                    </>
                  )
                )}

                {sess.loaiPhien === 'tu_do' && (
                  <>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Thành phần tham dự:</label>
                      <select value={scanNhomTuDo} onChange={(e) => setScanNhomTuDo(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}>
                        <option value="hoc_sinh">Học sinh / Đoàn viên</option>
                        <option value="gvcn">Giáo viên chủ nhiệm / Thầy Cô</option>
                        <option value="bch">Cán bộ BCH Đoàn trường</option>
                        <option value="khach">Đại biểu / Khách mời</option>
                      </select>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Họ và tên: *</label>
                      <input type="text" required placeholder="Nhập họ và tên..." value={scanHoTen} onChange={(e) => setScanHoTen(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Lớp / Đơn vị công tác:</label>
                      <input type="text" placeholder="Ví dụ: 11A2 hoặc Tổ Toán..." value={scanDonViTuDo} onChange={(e) => setScanDonViTuDo(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }} />
                    </div>
                  </>
                )}

                {sess.batMaPin && (
                  <div style={{ marginBottom: '14px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '10px 12px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#92400e' }}>🔐 Mã PIN hội trường (4 số trên màn chiếu): *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      maxLength={8}
                      placeholder="Nhập mã PIN..."
                      value={scanPinInput}
                      onChange={(e) => setScanPinInput(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #f59e0b', fontSize: '16px', fontWeight: 'bold', textAlign: 'center', letterSpacing: '3px', boxSizing: 'border-box' }}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sess.trangThai !== 'dang_mo'}
                  style={{ width: '100%', padding: '13px', background: sess.trangThai === 'dang_mo' ? '#16a34a' : '#94a3b8', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '15px', cursor: sess.trangThai === 'dang_mo' ? 'pointer' : 'not-allowed' }}
                >
                  ✓ Xác Nhận Điểm Danh Có Mặt
                </button>
              </form>
            )}
          </>
        )}
      </div>
    );
  }

  // ==================== CHẾ ĐỘ 2: BẢNG ĐIỀU HÀNH TAB ĐIỂM DANH QR ====================
  if (activeTab !== 'qr_attendance') return null;

  const yearSessions = (qrSessions || []).filter(s => !s.namHoc || s.namHoc === selectedAcademicYear);
  const activeSession = yearSessions.find(s => String(s.id) === String(selectedSessionId)) || yearSessions[0] || null;
  const activeRecords = activeSession ? (qrRecords || []).filter(r => String(r.sessionId) === String(activeSession.id)) : [];

  const handleSubmitCreateSession = async (e) => {
    e.preventDefault();
    if (!sessionForm.tieuDe.trim()) return;
    const saved = await handleSaveQrSession({
      ...sessionForm,
      tieuDe: sessionForm.tieuDe.trim(),
      maxPerUnit: Math.max(1, parseInt(sessionForm.maxPerUnit, 10) || 1)
    });
    if (saved?.id) {
      setSelectedSessionId(saved.id);
      setShowCreateForm(false);
      setSessionForm(prev => ({
        ...prev,
        tieuDe: '',
        maPin: String(Math.floor(1000 + Math.random() * 9000))
      }));
    }
  };

  return (
    <div style={{ marginBottom: '35px' }}>
      {/* HEADER */}
      <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ background: '#0284c7', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold' }}>
                📲 ĐIỂM DANH HỘI HỌP & SỰ KIỆN
              </span>
              <h2 style={{ margin: 0, color: '#005baa', fontSize: '21px' }}>
                QUẢN LÝ ĐIỂM DANH BẰNG MÃ QR ĐA CHẾ ĐỘ
              </h2>
              {qrDedicatedTableReady === true && (
                <span style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', padding: '3px 9px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                  ✓ Lưu bảng riêng diem_danh_qr
                </span>
              )}
              {isAdmin && qrDedicatedTableReady === false && (
                <button
                  type="button"
                  onClick={() => setShowQrSqlBox(!showQrSqlBox)}
                  style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #f59e0b', padding: '3px 9px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  ⚙️ Chưa tạo bảng riêng diem_danh_qr (Bấm để xem SQL)
                </button>
              )}
            </div>
            <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '13px' }}>
              Chiếu mã QR để 58 Chi đoàn, 20 CLB hoặc đại biểu tự điểm danh trên điện thoại; tự động thống kê Đúng giờ / Đi trễ / Vắng và liên kết Mục V.1, V.2.
            </p>
            {isAdmin && (showQrSqlBox || qrDedicatedTableReady === false) && (
              <div style={{ marginTop: '10px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '10px 12px', fontSize: '12px', color: '#92400e' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <span>
                    <strong>📌 Khuyến nghị:</strong> Tạo bảng riêng <code>diem_danh_qr</code> trên Supabase SQL Editor để chịu tải hàng nghìn lượt quét cùng lúc (hiện tại hệ thống tự động lưu dự phòng nếu chưa tạo).
                  </span>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(QR_ATTENDANCE_SQL);
                        setSqlCopyMsg('✓ Đã copy SQL!');
                        setTimeout(() => setSqlCopyMsg(''), 2500);
                      }}
                      style={{ background: '#d97706', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      📋 {sqlCopyMsg || 'Copy SQL Tạo Bảng'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCheckAndMigrateQrTable && handleCheckAndMigrateQrTable()}
                      style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      🔄 Kiểm Tra & Đồng Bộ Bảng Mới
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => refreshAllCloudData && refreshAllCloudData(true)}
              disabled={isRefreshingCloud}
              style={{ background: '#f1f5f9', color: '#005baa', border: '1px solid #cbd5e1', padding: '9px 14px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
            >
              {isRefreshingCloud ? 'Đang cập nhật...' : '🔄 Cập nhật số liệu'}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowCreateForm(!showCreateForm)}
                style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
              >
                {showCreateForm ? '✕ Đóng form tạo' : '➕ Tạo Phiên Điểm Danh QR'}
              </button>
            )}
          </div>
        </div>

        {/* FORM TẠO PHIÊN ĐIỂM DANH QR (ADMIN) */}
        {isAdmin && showCreateForm && (
          <form onSubmit={handleSubmitCreateSession} style={{ background: '#f8fafc', border: '1.5px solid #bae6fd', borderRadius: '10px', padding: '18px', marginBottom: '18px' }}>
            <div style={{ fontWeight: 'bold', color: '#0369a1', fontSize: '14px', marginBottom: '10px' }}>
              ⚡ CHỌN NHANH TÌNH HUỐNG ĐIỂM DANH:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '8px', marginBottom: '14px' }}>
              {SESSION_TEMPLATES.map(tpl => {
                const picked = sessionForm.loaiPhien === tpl.loaiPhien;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      border: picked ? '2px solid #005baa' : '1px solid #cbd5e1',
                      background: picked ? '#eff6ff' : '#fff'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', fontSize: '13px', color: picked ? '#005baa' : '#1e293b' }}>{tpl.icon} {tpl.label}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>{tpl.desc}</div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Tên buổi họp / sự kiện: *</label>
                <input type="text" required placeholder="VD: Giao ban Bí thư Tháng 12..." value={sessionForm.tieuDe} onChange={(e) => setSessionForm({ ...sessionForm, tieuDe: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Địa điểm:</label>
                <input type="text" value={sessionForm.diaDiem} onChange={(e) => setSessionForm({ ...sessionForm, diaDiem: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
              </div>
              {sessionForm.loaiPhien === 'clb_bch' && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Đối tượng CLB / BCH:</label>
                  <select value={sessionForm.phamViChiTiet} onChange={(e) => setSessionForm({ ...sessionForm, phamViChiTiet: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                    <option value="clb">20 Câu lạc bộ</option>
                    <option value="bch">16 Cán bộ BCH Đoàn trường</option>
                  </select>
                </div>
              )}
              {sessionForm.loaiPhien === 'chi_doan_dai_dien' && (
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Số đại diện tối đa / Chi đoàn:</label>
                  <input type="number" min="1" max="5" value={sessionForm.maxPerUnit} onChange={(e) => setSessionForm({ ...sessionForm, maxPerUnit: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Mở cổng điểm danh:</label>
                <input type="datetime-local" value={sessionForm.moTu} onChange={(e) => setSessionForm({ ...sessionForm, moTu: e.target.value })} style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Mốc tính Đi trễ (sau giờ này):</label>
                <input type="datetime-local" value={sessionForm.mocDiTre} onChange={(e) => setSessionForm({ ...sessionForm, mocDiTre: e.target.value })} style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Đóng cổng tự động:</label>
                <input type="datetime-local" value={sessionForm.dongLuc} onChange={(e) => setSessionForm({ ...sessionForm, dongLuc: e.target.value })} style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>Liên kết thi đua:</label>
                <select value={sessionForm.tieuChiLienKet} onChange={(e) => setSessionForm({ ...sessionForm, tieuChiLienKet: e.target.value })} style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff' }}>
                  <option value="V.1">Mục V.1 — Giao ban (Vắng -2.0đ)</option>
                  <option value="V.2">Mục V.2 — Huy động quân số (%)</option>
                  <option value="KHAC">Không trừ/cộng điểm tự động</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '12px', background: '#fff', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 'bold', cursor: 'pointer' }}>
                <input type="checkbox" checked={sessionForm.batMaPin} onChange={(e) => setSessionForm({ ...sessionForm, batMaPin: e.target.checked })} />
                <span>🔐 Yêu cầu Mã PIN hội trường</span>
              </label>
              {sessionForm.batMaPin && (
                <input type="text" value={sessionForm.maPin} onChange={(e) => setSessionForm({ ...sessionForm, maPin: e.target.value })} placeholder="Mã PIN 4 số" style={{ width: '100px', padding: '5px 8px', borderRadius: '6px', border: '1px solid #f59e0b', fontWeight: 'bold', textAlign: 'center' }} />
              )}
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 'bold', cursor: 'pointer' }}>
                <input type="checkbox" checked={sessionForm.cheDoHaiLuot} onChange={(e) => setSessionForm({ ...sessionForm, cheDoHaiLuot: e.target.checked })} />
                <span>🔁 Điểm danh 2 lượt (Đầu giờ + Cuối buổi)</span>
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setShowCreateForm(false)} style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 'bold' }}>Hủy</button>
              <button type="submit" style={{ padding: '8px 18px', borderRadius: '6px', border: 'none', background: '#005baa', color: '#fff', cursor: 'pointer', fontWeight: 'bold' }}>💾 Tạo & Sinh Mã QR</button>
            </div>
          </form>
        )}

        {/* CHỌN PHIÊN ĐIỂM DANH */}
        {yearSessions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px', background: '#f8fafc', borderRadius: '10px', border: '1px dashed #cbd5e1', color: '#64748b' }}>
            Chưa có phiên điểm danh QR nào trong năm học {selectedAcademicYear}. {isAdmin ? 'Admin hãy bấm "➕ Tạo Phiên Điểm Danh QR" ở góc trên để bắt đầu.' : ''}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {yearSessions.map(sess => {
              const active = activeSession && String(activeSession.id) === String(sess.id);
              const cnt = (qrRecords || []).filter(r => String(r.sessionId) === String(sess.id)).length;
              return (
                <button
                  key={sess.id}
                  type="button"
                  onClick={() => setSelectedSessionId(sess.id)}
                  style={{
                    padding: '9px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    border: active ? '2px solid #005baa' : '1px solid #cbd5e1',
                    background: active ? '#eff6ff' : '#fff'
                  }}
                >
                  <div style={{ fontWeight: 'bold', fontSize: '13px', color: active ? '#005baa' : '#1e293b' }}>
                    {sess.trangThai === 'dang_mo' ? '🟢' : '🔒'} {sess.tieuDe}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                    {cnt} lượt • {sess.tieuChiLienKet !== 'KHAC' ? `Mục ${sess.tieuChiLienKet}` : 'Tự do'} {sess.batMaPin ? `• PIN: ${sess.maPin}` : ''}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* CHI TIẾT PHIÊN ĐANG CHỌN */}
      {activeSession && (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '22px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', marginBottom: '18px' }}>
            <div style={{ flex: 1, minWidth: '260px' }}>
              <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>{activeSession.tieuDe}</h3>
              <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.6 }}>
                <div>📍 Địa điểm: <strong>{activeSession.diaDiem}</strong> • Trạng thái: <strong style={{ color: activeSession.trangThai === 'dang_mo' ? '#16a34a' : '#dc2626' }}>{activeSession.trangThai === 'dang_mo' ? 'Đang mở điểm danh' : 'Đã đóng cổng'}</strong></div>
                <div>⏰ Mở: <strong>{formatTimeShort(activeSession.moTu)}</strong> • Mốc trễ: <strong>{formatTimeShort(activeSession.mocDiTre)}</strong> • Đóng: <strong>{formatTimeShort(activeSession.dongLuc)}</strong></div>
                {activeSession.batMaPin && isAdmin && (
                  <div>🔐 Mã PIN hội trường: <strong style={{ background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: '6px' }}>{activeSession.maPin}</strong></div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={() => setQrScanSessionId(activeSession.id)}
                  style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                >
                  📱 Tự Điểm Danh Trên Máy Này
                </button>
                {isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => setProjectorSession(activeSession)}
                      style={{ background: '#005baa', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      📽️ Chiếu Mã QR Lớn
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          navigator.clipboard.writeText(buildQrUrl(activeSession.id));
                          setCopyMsg('✓ Đã copy link!');
                          setTimeout(() => setCopyMsg(''), 2500);
                        } catch (e) {}
                      }}
                      style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      📋 Copy Link {copyMsg}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleQrSessionStatus(activeSession.id)}
                      style={{ background: activeSession.trangThai === 'dang_mo' ? '#fef3c7' : '#dcfce7', color: activeSession.trangThai === 'dang_mo' ? '#b45309' : '#15803d', border: '1px solid #cbd5e1', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      {activeSession.trangThai === 'dang_mo' ? '🔒 Đóng Cổng QR' : '🔓 Mở Lại Cổng QR'}
                    </button>
                    <button
                      type="button"
                      onClick={() => exportQrRecordsCsv(activeSession, activeRecords)}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      📥 Xuất Excel ({activeRecords.length})
                    </button>
                    {(activeSession.tieuChiLienKet === 'V.1' || activeSession.tieuChiLienKet === 'V.2') && handleApplyQrToEmulation && (
                      <button
                        type="button"
                        onClick={() => handleApplyQrToEmulation(activeSession)}
                        style={{ background: '#7c3aed', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                      >
                        📊 Chốt Điểm Vào Mục {activeSession.tieuChiLienKet}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Xóa phiên điểm danh "${activeSession.tieuDe}"?`)) handleDeleteQrSession(activeSession.id);
                      }}
                      style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      🗑️ Xóa
                    </button>
                  </>
                )}
              </div>
            </div>

            {isAdmin && (
              <div style={{ textAlign: 'center', background: '#f8fafc', padding: '10px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <QrCodeSvg value={buildQrUrl(activeSession.id)} size={140} />
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>Quét mã để điểm danh</div>
              </div>
            )}
          </div>

          {/* BẢNG THEO DÕI 58 CHI ĐOÀN (CHO PHIÊN CHI ĐOÀN) */}
          {(activeSession.loaiPhien === 'chi_doan_dai_dien' || activeSession.loaiPhien === 'chi_doan_dong') ? (() => {
            const visibleClasses = DEFAULT_CLASSES.filter(cls => {
              if (userRole === 'chidoan' && currentClass && cls.id !== currentClass.id) return false;
              if (adminGradeFilter !== 'all' && String(cls.khoi) !== adminGradeFilter) return false;
              if (adminSearch.trim()) {
                const s = adminSearch.trim().toLowerCase();
                if (!cls.ten_lop.toLowerCase().includes(s) && !cls.gv.toLowerCase().includes(s)) return false;
              }
              const clsRecs = activeRecords.filter(r => String(r.lopId) === String(cls.id));
              if (adminStatusFilter === 'da_diem_danh' && clsRecs.length === 0) return false;
              if (adminStatusFilter === 'chua_diem_danh' && clsRecs.length > 0) return false;
              if (adminStatusFilter === 'di_tre' && !clsRecs.some(r => r.trangThai === 'di_tre')) return false;
              return true;
            });

            const presentCount = DEFAULT_CLASSES.filter(c => activeRecords.some(r => String(r.lopId) === String(c.id) && r.trangThai !== 'vang')).length;

            return (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '14px' }}>
                    📋 Tiến độ 58 Chi đoàn: <span style={{ color: '#16a34a' }}>{presentCount}/58 lớp</span> đã ghi nhận ({activeRecords.length} lượt)
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <select value={adminGradeFilter} onChange={(e) => setAdminGradeFilter(e.target.value)} style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}>
                      <option value="all">Tất cả Khối</option>
                      <option value="10">Khối 10</option>
                      <option value="11">Khối 11</option>
                      <option value="12">Khối 12</option>
                    </select>
                    <select value={adminStatusFilter} onChange={(e) => setAdminStatusFilter(e.target.value)} style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}>
                      <option value="all">Tất cả Trạng thái</option>
                      <option value="da_diem_danh">✓ Đã điểm danh</option>
                      <option value="chua_diem_danh">⏳ Chưa điểm danh</option>
                      <option value="di_tre">⚠️ Đi trễ</option>
                    </select>
                    <input type="text" placeholder="🔍 Tìm lớp..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', width: '150px' }} />
                  </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                        <th style={{ padding: '9px', width: '45px', textAlign: 'center' }}>STT</th>
                        <th style={{ padding: '9px', width: '85px' }}>Chi đoàn</th>
                        <th style={{ padding: '9px' }}>Người điểm danh / Quân số</th>
                        <th style={{ padding: '9px', width: '150px' }}>Thời gian</th>
                        <th style={{ padding: '9px', width: '130px', textAlign: 'center' }}>Trạng thái</th>
                        {isAdmin && <th style={{ padding: '9px', width: '210px', textAlign: 'center' }}>Tích tay dự phòng</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {visibleClasses.map((cls, idx) => {
                        const clsRecs = activeRecords.filter(r => String(r.lopId) === String(cls.id));
                        const hasOnTime = clsRecs.some(r => r.trangThai === 'dung_gio');
                        const hasLate = clsRecs.some(r => r.trangThai === 'di_tre');
                        const hasExcused = clsRecs.some(r => r.trangThai === 'co_phep');
                        return (
                          <tr key={cls.id} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                            <td style={{ padding: '8px', textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                            <td style={{ padding: '8px', fontWeight: 'bold', color: '#005baa' }}>{cls.ten_lop}</td>
                            <td style={{ padding: '8px' }}>
                              {clsRecs.length === 0 ? (
                                <span style={{ color: '#94a3b8' }}>Chưa có dữ liệu</span>
                              ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                  {clsRecs.map(r => (
                                    <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}>
                                      <strong>{r.hoTen}</strong>
                                      <span style={{ color: '#64748b' }}>({r.chucVu})</span>
                                      {isAdmin && (
                                        <button type="button" onClick={() => handleDeleteQrRecord(r.id)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: '11px' }} title="Xóa lượt này">✕</button>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td style={{ padding: '8px', fontSize: '12px', color: '#475569' }}>
                              {clsRecs[0] ? formatTimeShort(clsRecs[0].thoiGianVao) : '—'}
                              {clsRecs[0]?.thoiGianRa ? <div style={{ color: '#0284c7' }}>Ra: {formatTimeShort(clsRecs[0].thoiGianRa)}</div> : null}
                            </td>
                            <td style={{ padding: '8px', textAlign: 'center' }}>
                              {clsRecs.length === 0 ? (
                                <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '3px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}>Chưa điểm danh</span>
                              ) : hasOnTime ? (
                                <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}>✓ Có mặt ({clsRecs.length})</span>
                              ) : hasLate ? (
                                <span style={{ background: '#ffedd5', color: '#c2410c', padding: '3px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}>⚠️ Đi trễ ({clsRecs.length})</span>
                              ) : hasExcused ? (
                                <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}>📝 Có phép</span>
                              ) : (
                                <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '3px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}>Vắng</span>
                              )}
                            </td>
                            {isAdmin && (
                              <td style={{ padding: '8px', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                                  <button type="button" onClick={() => handleManualQrMark(activeSession.id, cls, 'dung_gio')} style={{ background: '#dcfce7', color: '#15803d', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>✓ Có mặt</button>
                                  <button type="button" onClick={() => handleManualQrMark(activeSession.id, cls, 'co_phep')} style={{ background: '#e0f2fe', color: '#0369a1', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>📝 Phép</button>
                                </div>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })() : (
            /* BẢNG THEO DÕI CLB / BCH / HỘI NGHỊ TỰ DO */
            <div style={{ overflowX: 'auto' }}>
              <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '14px', marginBottom: '10px' }}>
                📋 Danh sách đã điểm danh ({activeRecords.length} lượt)
              </div>
              {activeRecords.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', background: '#f8fafc', borderRadius: '8px', color: '#64748b' }}>
                  Chưa có lượt điểm danh nào. Hãy chiếu mã QR hoặc bấm "Tự Điểm Danh Trên Máy Này" để bắt đầu.
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                      <th style={{ padding: '9px', width: '45px', textAlign: 'center' }}>STT</th>
                      <th style={{ padding: '9px' }}>Họ và tên</th>
                      <th style={{ padding: '9px' }}>Đơn vị / CLB / Lớp</th>
                      <th style={{ padding: '9px' }}>Vai trò</th>
                      <th style={{ padding: '9px' }}>Thời gian</th>
                      <th style={{ padding: '9px', textAlign: 'center' }}>Trạng thái</th>
                      {isAdmin && <th style={{ padding: '9px', width: '70px', textAlign: 'center' }}>Xóa</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {activeRecords.map((r, idx) => (
                      <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '8px', textAlign: 'center' }}>{idx + 1}</td>
                        <td style={{ padding: '8px', fontWeight: 'bold', color: '#005baa' }}>{r.hoTen}</td>
                        <td style={{ padding: '8px' }}>{r.tenLop}</td>
                        <td style={{ padding: '8px', color: '#475569' }}>{r.chucVu}</td>
                        <td style={{ padding: '8px', fontSize: '12px' }}>
                          {formatTimeShort(r.thoiGianVao)}
                          {r.thoiGianRa ? <div style={{ color: '#0284c7' }}>Ra: {formatTimeShort(r.thoiGianRa)}</div> : null}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <span style={{ background: r.trangThai === 'di_tre' ? '#ffedd5' : '#dcfce7', color: r.trangThai === 'di_tre' ? '#c2410c' : '#15803d', padding: '3px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}>
                            {r.trangThai === 'di_tre' ? '⚠️ Đi trễ' : '✓ Đúng giờ'}
                          </span>
                        </td>
                        {isAdmin && (
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button type="button" onClick={() => handleDeleteQrRecord(r.id)} style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11.5px' }}>🗑️</button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODAL CHIẾU MÃ QR PHÓNG TO */}
      {projectorSession && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300, padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '28px 34px', maxWidth: '480px', width: '100%', textAlign: 'center', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)' }}>
            <button type="button" onClick={() => setProjectorSession(null)} style={{ position: 'absolute', top: '14px', right: '14px', background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
              ĐOÀN TRƯỜNG THPT NGUYỄN CÔNG TRỨ
            </div>
            <h2 style={{ margin: '6px 0 4px', color: '#005baa', fontSize: '20px' }}>{projectorSession.tieuDe}</h2>
            <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>📍 {projectorSession.diaDiem}</div>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <QrCodeSvg value={buildQrUrl(projectorSession.id)} size={300} />
            </div>
            {projectorSession.batMaPin && (
              <div style={{ background: '#fef3c7', border: '2px solid #f59e0b', borderRadius: '10px', padding: '10px', marginBottom: '10px' }}>
                <div style={{ fontSize: '12px', color: '#92400e', fontWeight: 'bold' }}>MÃ PIN HỘI TRƯỜNG</div>
                <div style={{ fontSize: '28px', fontWeight: '900', color: '#b45309', letterSpacing: '6px' }}>{projectorSession.maPin}</div>
              </div>
            )}
            <div style={{ fontSize: '12.5px', color: '#475569' }}>
              Dùng Camera điện thoại hoặc Zalo quét mã QR để điểm danh trực tiếp.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
