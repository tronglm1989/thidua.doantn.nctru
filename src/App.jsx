import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from './lib/supabaseClient';
import { DEFAULT_CLASSES, DEFAULT_BCH_ACCOUNTS, getBchForClass } from './data/classesAndBch';
import { DEFAULT_CLB_DETAILS, DEFAULT_CLBS, DEFAULT_CLB_MEMBERS, DEFAULT_CLB_SESSIONS } from './data/clubsData';
import {
  HONORED_CATEGORIES, DEFAULT_HONORED_STUDENTS, DEFAULT_CRITERIA, CRITERIA_GROUPS,
  ACADEMIC_YEARS, ACADEMIC_WEEKS_2026_2027, DEFAULT_ACTIVITIES_2025_2026,
  DEFAULT_HONORED_STUDENTS_2025_2026, DEFAULT_HS3TOT_APPLICATIONS, DEFAULT_ACTIVITIES,
  DEFAULT_ACTIVITY_REGISTRATIONS, DEFAULT_ACTIVITY_RESULTS, DEFAULT_AUDIT_LOGS,
  DEFAULT_APPEALS, validateGoogleDriveLink, getActivityDeadlineInfo,
  DEFAULT_DIALOGUE_TOPICS, DEFAULT_DIALOGUE_EVENTS, DEFAULT_DIALOGUE_DELEGATES,
  DEFAULT_DIALOGUES, DEFAULT_ACTIVITY_ROSTER, getAcademicWeeksForYear
} from './data/criteriaAndYears';
import {
  syncStateToSupabase, syncDebouncedToSupabase, fetchClassLiveData, flushPendingSyncs, subscribeSyncStatus, hasPendingSyncKey,
  fetchTablePaginated, upsertClubSessionToDb, deleteClubSessionFromDb, upsertDialogueToDb, upsertAppealToDb, insertAuditLogToDb,
  checkQrTableReady, mapQrRowFromDb, upsertQrRecordToDb, deleteQrRecordFromDb, deleteQrSessionRecordsFromDb
} from './services/systemSyncService';
import { hashPassword, verifyPassword, createAuthSession, clearAuthSession, getAuthSession, checkLoginLock, recordLoginFailure, clearLoginFailures, isWeakOrDefaultPassword } from './services/securityService';
import HeaderNav from './components/HeaderNav';
import NavTabBar from './components/NavTabBar';
import HomeTab from './components/tabs/HomeTab';
import DisciplineAcademicTab from './components/tabs/DisciplineAcademicTab';
import AdminConsoleTab from './components/tabs/AdminConsoleTab';
import ReviewTab from './components/tabs/ReviewTab';
import ActivitiesTab from './components/tabs/ActivitiesTab';
import ScoresTab from './components/tabs/ScoresTab';
import ClubsTab from './components/tabs/ClubsTab';
import NominateTab from './components/tabs/NominateTab';
import LeaderboardTab from './components/tabs/LeaderboardTab';
import DialogueTab from './components/tabs/DialogueTab';
import QrAttendanceTab from './components/tabs/QrAttendanceTab';
import AuthAndStudentModals from './components/modals/AuthAndStudentModals';
import ClubAndLoginModals from './components/modals/ClubAndLoginModals';
import AdminAndHonoredModals from './components/modals/AdminAndHonoredModals';
import Footer from './components/Footer';

// v121: Helper chuẩn hóa & phân biệt học sinh trùng tên (theo Mã HS hoặc Họ tên + Ngày sinh + Lớp)
const normStuText = (v) => String(v || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const getStudentUniqueKey = (s) => {
  if (!s) return '';
  const ma = String(s.maHs || s.ma_hs || '').trim().toLowerCase();
  if (ma) return `ma:${ma}`;
  const name = normStuText(s.hoTen || s.ho_ten);
  const dob = String(s.ngaySinh || s.ngay_sinh || '').trim();
  const cls = String(s.lopId || s.lop_id || normStuText(s.tenLop || s.ten_lop || '')).trim();
  return `n:${name}|d:${dob}|c:${cls}`;
};
const isSameStudent = (a, b) => {
  if (!a || !b) return false;
  const maA = String(a.maHs || a.ma_hs || '').trim().toLowerCase();
  const maB = String(b.maHs || b.ma_hs || '').trim().toLowerCase();
  if (maA && maB) return maA === maB;
  const nameA = normStuText(a.hoTen || a.ho_ten);
  const nameB = normStuText(b.hoTen || b.ho_ten);
  if (!nameA || nameA !== nameB) return false;
  const dobA = String(a.ngaySinh || a.ngay_sinh || '').trim();
  const dobB = String(b.ngaySinh || b.ngay_sinh || '').trim();
  if (dobA && dobB && dobA !== dobB) return false;
  const clsA = String(a.lopId || a.lop_id || normStuText(a.tenLop || a.ten_lop || '')).trim();
  const clsB = String(b.lopId || b.lop_id || normStuText(b.tenLop || b.ten_lop || '')).trim();
  if (clsA && clsB && clsA !== clsB) return false;
  return true;
};

export default function App() {
  // v121: Danh mục năm học động (hỗ trợ Kết chuyển năm học mới)
  const [academicYearsList, setAcademicYearsList] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_academic_years_list');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return ACADEMIC_YEARS;
  });

  // v121: Công tắc Bật/Tắt quyền Nhập bổ sung lịch CLB quá khứ
  const [clbBackfillConfig, setClbBackfillConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_clb_backfill_config');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { isOpen: false, autoCloseDate: '' };
  });

  // v121: Bộ lọc công khai Trang chủ (Kỷ luật tuần & Giải thưởng VI.6)
  const [selectedPublicDiscWeek, setSelectedPublicDiscWeek] = useState('LATEST');
  const [publicPrizesExpanded, setPublicPrizesExpanded] = useState(false);
  const [publicPrizeFilterGrade, setPublicPrizeFilterGrade] = useState('all');
  const [publicPrizeFilterCap, setPublicPrizeFilterCap] = useState('all');
  const [publicPrizeSearch, setPublicPrizeSearch] = useState('');


  // =========================================================================
  // STATE VÀ HANDLER: ĐỐI THOẠI LÃNH ĐẠO VÀ HỌC SINH
  // =========================================================================
  const [dialogueList, setDialogueList] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_dialogue_list_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_DIALOGUES;
  });
  const [dialoguePeriodFilter, setDialoguePeriodFilter] = useState('all'); // 'all' | 'HK1' | 'HK2' | 'thuong_xuyen'
  const [dialogueTopicFilter, setDialogueTopicFilter] = useState('all');
  const [dialogueStatusFilter, setDialogueStatusFilter] = useState('all'); // 'all' | 'da_tra_loi' | 'dang_xu_ly' | 'cho_tiep_nhan'
  const [dialogueScopeTab, setDialogueScopeTab] = useState('all'); // 'all' | 'my_class' (chidoan) | 'rieng_tu' | 'cong_khai' (admin)

  // =========================================================================
  // STATE VÀ HANDLER BỔ SUNG CHO BẢN V27: CLB VÀ ĐỐI THOẠI TRỰC TIẾP
  // =========================================================================
  // 1. Quản lý 2 Đợt Đối thoại trực tiếp & Kênh thường xuyên
  const [dialogueEvents, setDialogueEvents] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_dialogue_events_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_DIALOGUE_EVENTS;
  });
  const [dialogueDelegates, setDialogueDelegates] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_dialogue_delegates_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_DIALOGUE_DELEGATES;
  });
  const [dialogueEventPeriod, setDialogueEventPeriod] = useState('HK2'); // 'HK1' | 'HK2' (cho phần đối thoại trực tiếp)
  const [showConfigDialogueEventModal, setShowConfigDialogueEventModal] = useState(false);
  const [dialogueEventForm, setDialogueEventForm] = useState({
    dot: 'HK2',
    ten: '',
    thoiGian: '',
    diaDiem: '',
    thanhPhan: '',
    hanChot: '',
    soDaiBieuMoiLop: 2,
    trangThai: 'dang_mo',
    ghiChu: ''
  });

  // Modal cử đại biểu lớp tham gia đối thoại trực tiếp
  const [showDelegateRegModal, setShowDelegateRegModal] = useState(false);
  const [delegateRegList, setDelegateRegList] = useState([]);
  const [delegateCsvPreview, setDelegateCsvPreview] = useState([]);

  // Modal xác nhận tham gia
  const [classConfirmedDialogue, setClassConfirmedDialogue] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_dialogue_confirmed_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { 'HK1': true, 'HK2': true };
  });

  // Mở modal cấu hình sự kiện đối thoại (Dành cho Admin)
  const handleOpenConfigEventModal = (dotKey) => {
    const ev = dialogueEvents[dotKey] || DEFAULT_DIALOGUE_EVENTS[dotKey] || {};
    const hasScheduled = Boolean(ev.coLichChinhThuc || (ev.thoiGian && !ev.thoiGian.includes('Chưa có lịch')));
    setDialogueEventForm({
      dot: dotKey,
      ten: ev.ten || (dotKey === 'HK1' ? 'Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ I' : 'Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ II'),
      coLichChinhThuc: hasScheduled,
      thoiGian: hasScheduled ? (ev.thoiGian || '') : '',
      diaDiem: ev.diaDiem || 'Hội trường A — Trường THPT Nguyễn Công Trứ',
      thanhPhan: ev.thanhPhan || 'Cấp ủy, Ban Giám hiệu, Ban Thường vụ Đoàn trường',
      hanChot: hasScheduled ? (ev.hanChot || '') : '',
      soDaiBieuMoiLop: ev.soDaiBieuMoiLop || 2,
      trangThai: ev.trangThai || 'chua_mo',
      ghiChu: ev.ghiChu || ''
    });
    setShowConfigDialogueEventModal(true);
  };

  // Lưu cấu hình sự kiện đối thoại
  const handleSaveDialogueEventConfig = (e) => {
    e.preventDefault();
    const isScheduled = Boolean(dialogueEventForm.coLichChinhThuc);
    const timeDisplay = isScheduled && dialogueEventForm.thoiGian.trim() 
      ? dialogueEventForm.thoiGian.trim() 
      : 'Chưa có lịch chính thức (Sẽ thông báo khi ban hành kế hoạch)';
    const deadlineDisplay = isScheduled && dialogueEventForm.hanChot.trim() 
      ? dialogueEventForm.hanChot.trim() 
      : 'Theo thông báo kế hoạch của Đoàn trường';
    const venueDisplay = dialogueEventForm.diaDiem.trim() || 'Hội trường A — Trường THPT Nguyễn Công Trứ';
    const leadersDisplay = dialogueEventForm.thanhPhan.trim() || 'Cấp ủy, Ban Giám hiệu, Ban Thường vụ Đoàn trường';

    setDialogueEvents(prev => {
      const next = {
        ...prev,
        [dialogueEventForm.dot]: {
          ...(prev[dialogueEventForm.dot] || {}),
          ten: dialogueEventForm.ten.trim() || (dialogueEventForm.dot === 'HK1' ? 'Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ I' : 'Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ II'),
          coLichChinhThuc: isScheduled,
          thoiGian: timeDisplay,
          diaDiem: venueDisplay,
          thanhPhan: leadersDisplay,
          hanChot: deadlineDisplay,
          soDaiBieuMoiLop: parseInt(dialogueEventForm.soDaiBieuMoiLop) || 2,
          trangThai: dialogueEventForm.trangThai,
          ghiChu: dialogueEventForm.ghiChu.trim()
        }
      };
      try { localStorage.setItem('nct_dialogue_events_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('dialogue_events', next);
      return next;
    });
    setShowConfigDialogueEventModal(false);
    alert(`✓ Đã cập nhật trạng thái đợt đối thoại ${dialogueEventForm.dot === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} thành công!`);
  };

  const handleDownloadDelegateTemplate = (dotKey) => {
    const ev = dialogueEvents[dotKey] || DEFAULT_DIALOGUE_EVENTS[dotKey];
    const headers = [
      "STT",
      "Ho_Va_Ten",
      "Chuc_Vu_Lop",
      "Gioi_Tinh",
      "So_Dien_Thoai",
      "Email_Lien_He",
      "Ghi_Chu"
    ];
    const sampleRows = [
      ["1", "Nguyen Van An", "Bi thu chi doan", "Nam", "0901234567", "an.nguyen@gmail.com", "Dai bieu phat bieu"],
      ["2", "Tran Thi Bich", "Lop truong", "Nu", "0901234568", "bich.tran@gmail.com", "Dai bieu tham du"]
    ];

    const csvContent = "\ufeff" + [
      `"DANH SÁCH ĐẠI BIỂU ĐẠI DIỆN CHI ĐOÀN THAM DỰ ĐỐI THOẠI TRỰC TIẾP — ${ev.dot}"`,
      `"Trường THPT Nguyễn Công Trứ — Đợt: ${ev.ten} — Số lượng yêu cầu: ${ev.soDaiBieuMoiLop} bạn/lớp"`,
      "",
      headers.join(","),
      ...sampleRows.map(r => r.map(c => `"${c}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Mau_Danh_Sach_Dai_Bieu_Doi_Thoai_${dotKey}_THPT_NCT.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Đọc file CSV danh sách đại biểu nộp lên
  const handleUploadDelegateCsv = (e, dotKey) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target.result;
        const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const parsed = [];
        let count = 0;

        lines.forEach((line, idx) => {
          if (idx <= 2 && (line.includes('DANH SÁCH') || line.includes('Trường') || line.includes('STT'))) return;
          if (line.includes('Ho_Va_Ten') || line.includes('STT')) return;
          const cols = line.split(/[,\t]/).map(c => c.replace(/^["']|["']$/g, '').trim());
          if (cols.length >= 3 && cols[1]) {
            count += 1;
            parsed.push({
              id: Date.now() + count,
              hoTen: cols[1],
              chucVuLop: cols[2] || 'Đại biểu lớp',
              gioiTinh: cols[3] || 'Nam',
              sdt: cols[4] || '',
              email: cols[5] || '',
              ghiChu: cols[6] || ''
            });
          }
        });

        if (parsed.length > 0) {
          setDelegateRegList(parsed);
          setDelegateCsvPreview(parsed);
          alert(`✓ Đã nhận diện thành công ${parsed.length} đại biểu từ file CSV của Chi đoàn! Vui lòng kiểm tra lại bảng danh sách và bấm Xác nhận nộp.`);
        } else {
          alert('⚠️ Không nhận diện được dữ liệu đại biểu từ file. Vui lòng tải file mẫu chuẩn của hệ thống để điền lại!');
        }
      } catch (err) {
        alert('Lỗi đọc file CSV: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  // Mở modal cử đại biểu cho Chi đoàn
  const handleOpenDelegateModal = (dotKey) => {
    if (!currentClass) return;
    const currentClassDelegates = dialogueDelegates.filter(d => d.dot === dotKey && (d.lopId === currentClass.id || d.tenLop === currentClass.ten_lop));
    const ev = dialogueEvents[dotKey] || DEFAULT_DIALOGUE_EVENTS[dotKey];
    const targetCount = ev.soDaiBieuMoiLop || 2;

    if (currentClassDelegates.length > 0) {
      setDelegateRegList(currentClassDelegates.map(d => ({ ...d })));
    } else {
      // Khởi tạo sẵn theo số lượng quy định
      const initList = [];
      for (let i = 1; i <= targetCount; i++) {
        initList.push({
          id: Date.now() + i,
          hoTen: i === 1 ? (currentClass.hoTen || '') : '',
          chucVuLop: i === 1 ? 'Bí thư chi đoàn' : (i === 2 ? 'Lớp trưởng' : 'Đoàn viên tiêu biểu'),
          gioiTinh: 'Nam',
          sdt: i === 1 ? (currentClass.sdt || '') : '',
          email: i === 1 ? (currentClass.email || '') : '',
          ghiChu: ''
        });
      }
      setDelegateRegList(initList);
    }
    setDelegateCsvPreview([]);
    setShowDelegateRegModal(true);
  };

  // Lưu danh sách đại biểu nộp lên
  const handleSaveDelegates = (e, dotKey) => {
    e.preventDefault();
    if (!currentClass) return;

    // Lọc ra các đại biểu có họ tên hợp lệ
    const validDelegates = delegateRegList.filter(d => d.hoTen && d.hoTen.trim());
    if (validDelegates.length === 0) {
      alert('Vui lòng nhập họ và tên của ít nhất 01 đại biểu đại diện Chi đoàn!');
      return;
    }

    const newDelegates = validDelegates.map((d, idx) => ({
      id: d.id || (Date.now() + idx),
      dot: dotKey,
      namHoc: selectedAcademicYear,
      lopId: currentClass.id,
      tenLop: currentClass.ten_lop,
      khoi: currentClass.khoi,
      hoTen: d.hoTen.trim(),
      chucVuLop: d.chucVuLop || 'Đại biểu lớp',
      gioiTinh: d.gioiTinh || 'Nam',
      sdt: d.sdt || '',
      email: d.email || '',
      thoiGianDangKy: new Date().toLocaleString('vi-VN'),
      xacNhanThamGia: true,
      ghiChu: d.ghiChu || ''
    }));

    // Cập nhật vào danh sách tổng
    setDialogueDelegates(prev => {
      const filtered = prev.filter(d => !(d.dot === dotKey && (d.lopId === currentClass.id || d.tenLop === currentClass.ten_lop)));
      const next = [...filtered, ...newDelegates];
      try { localStorage.setItem('nct_dialogue_delegates_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('dialogue_delegates', next);
      return next;
    });

    // Cập nhật trạng thái xác nhận
    setClassConfirmedDialogue(prev => {
      const next = { ...prev, [dotKey]: true };
      try { localStorage.setItem('nct_dialogue_confirmed_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('dialogue_class_confirmed', next);
      return next;
    });

    setShowDelegateRegModal(false);
    alert(`✓ Đã nộp danh sách ${newDelegates.length} đại biểu đại diện Chi đoàn ${currentClass.ten_lop} tham dự phiên đối thoại trực tiếp thành công!`);
  };

  // Xuất báo cáo danh sách đại biểu 58 lớp ra Excel (Admin)
  const handleExportDelegatesToExcel = (dotKey) => {
    const ev = dialogueEvents[dotKey] || DEFAULT_DIALOGUE_EVENTS[dotKey];
    const eventDelegates = dialogueDelegates.filter(d => d.dot === dotKey && (!d.namHoc || d.namHoc === selectedAcademicYear));

    const headers = [
      "STT",
      "Chi đoàn",
      "Khối",
      "Họ và tên đại biểu",
      "Giới tính",
      "Chức vụ trong lớp",
      "Số điện thoại (Zalo)",
      "Email liên hệ",
      "Thời gian nộp",
      "Xác nhận tham gia",
      "Ghi chú"
    ];

    const rows = eventDelegates.map((d, idx) => {
      return [
        idx + 1,
        `"Chi đoàn ${d.tenLop}"`,
        `"Khối ${d.khoi}"`,
        `"${d.hoTen}"`,
        d.gioiTinh || 'Nam',
        `"${d.chucVuLop || 'Đại biểu'}"`,
        `"${d.sdt || ''}"`,
        `"${d.email || ''}"`,
        `"${d.thoiGianDangKy || ''}"`,
        d.xacNhanThamGia ? "ĐÃ XÁC NHẬN" : "Chưa xác nhận",
        `"${(d.ghiChu || '').replace(/"/g, '""')}"`
      ];
    });

    const csvContent = "\ufeff" + [
      `"BÁO CÁO DANH SÁCH ĐẠI BIỂU 58 CHI ĐOÀN THAM DỰ ĐỐI THOẠI TRỰC TIẾP"`,
      `"Đợt: ${ev.ten} — Thời gian: ${ev.thoiGian} — Địa điểm: ${ev.diaDiem}"`,
      `"Trường THPT Nguyễn Công Trứ — Năm học ${selectedAcademicYear} — Xuất bản: ${new Date().toLocaleDateString('vi-VN')}"`,
      "",
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Danh_Sach_Dai_Bieu_Doi_Thoai_${dotKey}_THPT_NCT_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [dialogueSearch, setDialogueSearch] = useState('');
  const [showNewDialogueModal, setShowNewDialogueModal] = useState(false);
  const [newDialogueForm, setNewDialogueForm] = useState({
    dot: 'HK1',
    chuDe: 'hoc_tap',
    tieuDe: '',
    noiDung: '',
    isAnonymous: false,
    nguoiGui: '',
    linkMinhChung: ''
  });
  const [showReplyDialogueModal, setShowReplyDialogueModal] = useState(false);
  const [selectedDialogueForReply, setSelectedDialogueForReply] = useState(null);
  const [replyDialogueForm, setReplyDialogueForm] = useState({
    nguoiTraLoi: 'Thầy Hiệu trưởng / Đại diện BGH',
    chucVu: 'Ban Giám hiệu',
    noiDungTraLoi: '',
    phamViPhanHoi: 'cong_khai', // 'cong_khai' | 'rieng_tu'
    isAnonymous: false,
    trangThai: 'da_tra_loi'
  });

  // =========================================================================
  // STATE VÀ HANDLER: MASTER ROSTER & ĐỌC FILE TỰ ĐỘNG
  // =========================================================================
  const [activityRoster, setActivityRoster] = useState(DEFAULT_ACTIVITY_ROSTER);
  const [actDetailTab, setActDetailTab] = useState('info'); // 'info' | 'roster' | 'upload_class'
  const [rosterGradeFilter, setRosterGradeFilter] = useState('all');
  const [rosterSearch, setRosterSearch] = useState('');
  const [previewExtractedList, setPreviewExtractedList] = useState([]);
  const [previewFileName, setPreviewFileName] = useState('');

  // STATE: BẢNG VÀNG VINH DANH TRÊN DASHBOARD CHÍNH
  const [dashboardHonoredPeriod, setDashboardHonoredPeriod] = useState('hk1'); // 'hk1' | 'nam_hoc'

  // Xử lý tải ảnh Logo CLB từ máy tính (Base64)
  const handleLogoFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('⚠️ Dung lượng file ảnh quá lớn (> 2MB). Vui lòng chọn ảnh logo nhỏ gọn hơn để hệ thống tải nhanh!');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setEditClbInfoForm(prev => ({
        ...prev,
        logo: event.target.result
      }));
    };
    reader.readAsDataURL(file);
  };

  // Tải file mẫu danh sách đăng ký (.csv chuẩn Excel)
  const handleDownloadRosterTemplate = (act) => {
    const actName = act?.ten || 'Hoat_Dong';
    const csvHeader = "\ufeff" + [
      `"DANH SÁCH HỌC SINH ĐĂNG KÝ THAM GIA: ${actName.toUpperCase()}"`,
      `"Chi đoàn: ................................. - GVCN: ................................"`,
      `"Lưu ý: Giữ nguyên cấu trúc các cột bên dưới để hệ thống tự động nhận diện chính xác"`,
      "",
      "STT,Họ và tên học sinh,Giới tính,Ngày sinh (YYYY-MM-DD),Môn thi đấu / Vị trí tham gia,Số điện thoại (nếu có),Ghi chú",
      '1,"Nguyễn Văn An","Nam","2009-04-12","VĐV Chính thức","0908123001","Sức khỏe tốt"',
      '2,"Trần Thị Bình","Nữ","2009-08-20","Trại sinh nòng cốt","0908123002",""',
      '3,"Lê Minh Châu","Nam","2009-11-05","Đội trưởng","0908123003",""'
    ].join("\n");

    const blob = new Blob([csvHeader], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Mau_Danh_Sach_Dang_Ky_${(act?.ma || 'HoatDong')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Chi đoàn tải file danh sách lên web -> Tự động trích xuất
  const handleRosterFileUpload = (e, actId) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setPreviewFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const textData = event.target.result;
        const lines = textData.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const parsed = [];
        let rowIdx = 1;

        lines.forEach(line => {
          if (line.includes("STT") || line.includes("DANH SÁCH") || line.includes("Chi đoàn:") || line.includes("Lưu ý:")) return;
          const cols = line.split(/[,\t]/).map(c => c.replace(/^[\"']|[\"']$/g, "").trim());
          if (cols.length >= 2 && cols[1]) {
            parsed.push({
              stt: rowIdx++,
              hoTen: cols[1],
              gioiTinh: cols[2] || "Nam",
              ngaySinh: cols[3] || "2009-01-01",
              viTri: cols[4] || "Thành viên tham gia",
              sdt: cols[5] || "",
              ghiChu: cols[6] || ""
            });
          }
        });

        if (parsed.length === 0) {
          alert('Không tìm thấy dữ liệu học sinh trong file. Vui lòng kiểm tra lại cấu trúc file mẫu!');
          return;
        }

        setPreviewExtractedList(parsed);
      } catch (err) {
        alert('Lỗi đọc file: Vui lòng đảm bảo file lưu ở định dạng CSV hoặc văn bản phân tách bằng dấu phẩy.');
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  // Xác nhận lưu danh sách đã trích xuất từ file vào Master Roster
  const handleConfirmExtractedRoster = (actId) => {
    if (!currentClass || previewExtractedList.length === 0) return;
    const newItems = previewExtractedList.map((item, idx) => ({
      id: Date.now() + idx,
      actId: actId,
      lopId: currentClass.id,
      tenLop: currentClass.ten_lop,
      khoi: currentClass.khoi,
      hoTen: item.hoTen,
      gioiTinh: item.gioiTinh,
      ngaySinh: item.ngaySinh,
      viTri: item.viTri,
      sdt: item.sdt,
      ghiChu: item.ghiChu
    }));

    setActivityRoster(prev => {
      const filtered = prev.filter(r => !(r.actId === actId && r.lopId === currentClass.id));
      const nextRoster = [...filtered, ...newItems];
      try { localStorage.setItem('nct_activity_roster_2026_2027', JSON.stringify(nextRoster)); } catch (e) {}
      syncStateToSupabase('activity_roster', nextRoster);
      return nextRoster;
    });

    setClassRegData(prev => ({
      ...prev,
      soLuong: previewExtractedList.length
    }));

    alert(`✓ Đã nộp thành công danh sách ${previewExtractedList.length} học sinh của Chi đoàn ${currentClass.ten_lop} vào hệ thống!`);
    setPreviewExtractedList([]);
    setPreviewFileName('');
  };

  // Chi đoàn chọn trực tiếp danh sách học sinh tham gia hoạt động từ Danh sách lớp (hỗ trợ cả Đội Liên minh nhiều lớp)
  const handleSelectRosterFromMaster = (actId, selectedStudents) => {
    if (!currentClass || !Array.isArray(selectedStudents) || selectedStudents.length === 0) return;
    const newItems = selectedStudents.map((stu, idx) => ({
      id: `${actId}_${stu.lopId || currentClass.id}_${stu.id || idx}_${Date.now()}`,
      actId,
      lopId: stu.lopId || currentClass.id,
      tenLop: stu.tenLop || currentClass.ten_lop,
      khoi: stu.khoi || currentClass.khoi,
      hoTen: stu.hoTen,
      gioiTinh: stu.gioiTinh || '',
      ngaySinh: stu.ngaySinh || '',
      viTri: stu.tenLop && stu.tenLop !== currentClass.ten_lop ? `Thành viên (${stu.tenLop})` : 'Thành viên tham gia',
      sdt: '',
      ghiChu: ''
    }));

    setActivityRoster(prev => {
      const filtered = prev.filter(r => !(r.actId === actId && r.lopId === currentClass.id));
      const nextRoster = [...filtered, ...newItems];
      try { localStorage.setItem('nct_activity_roster_2026_2027', JSON.stringify(nextRoster)); } catch (e) {}
      syncStateToSupabase('activity_roster', nextRoster);
      return nextRoster;
    });

    setClassRegData(prev => ({
      ...prev,
      soLuong: selectedStudents.length
    }));

    alert(`✓ Đã chọn ${selectedStudents.length} học sinh của Chi đoàn ${currentClass.ten_lop} vào danh sách tham gia!`);
  };

  // Xuất file Master Roster danh sách tổng hợp toàn trường
  const handleExportMasterRosterToExcel = (act) => {
    const actId = act?.id || 1;
    const actName = act?.ten || 'Hoat_Dong';
    const rosterList = activityRoster.filter(r => r.actId === actId);

    const headers = [
      "STT Toàn trường",
      "Chi đoàn",
      "Khối",
      "Họ và tên học sinh",
      "Giới tính",
      "Ngày sinh",
      "Môn thi đấu / Vị trí",
      "Số điện thoại",
      "Giáo viên chủ nhiệm",
      "Ghi chú"
    ];

    const rows = rosterList.map((item, idx) => {
      const cls = DEFAULT_CLASSES.find(c => c.id === item.lopId) || { gv: '' };
      return [
        idx + 1,
        item.tenLop,
        `Khối ${item.khoi}`,
        `"${item.hoTen}"`,
        item.gioiTinh,
        item.ngaySinh,
        `"${item.viTri}"`,
        `"${item.sdt}"`,
        `"${cls.gv}"`,
        `"${item.ghiChu || ''}"`
      ];
    });

    const csvContent = "\ufeff" + [
      `"DANH SÁCH TỔNG HỢP TOÀN TRƯỜNG: ${actName.toUpperCase()}"`,
      `"Năm học: ${selectedAcademicYear} — Xuất bản ngày: ${new Date().toLocaleDateString('vi-VN')} — Tổng số: ${rosterList.length} học sinh tham gia"`,
      "",
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Danh_Sach_Tong_Hop_${(act?.ma || 'HoatDong')}_ToanTruong_${selectedAcademicYear}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Gửi ý kiến đối thoại mới
  const handleSubmitDialogue = (e) => {
    e.preventDefault();
    if (!newDialogueForm.tieuDe.trim() || !newDialogueForm.noiDung.trim()) {
      alert('Vui lòng nhập đầy đủ tiêu đề và nội dung ý kiến phản ánh!');
      return;
    }

    if (newDialogueForm.dot !== 'thuong_xuyen' && dialogueEvents[newDialogueForm.dot]?.trangThai !== 'dang_mo') {
      alert(`⚠️ Đợt đối thoại ${newDialogueForm.dot === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} hiện chưa mở tiếp nhận ý kiến. Chi đoàn vui lòng chọn gửi qua "Kênh phản ánh thường xuyên (24/7)"!`);
      return;
    }

    const topicObj = DEFAULT_DIALOGUE_TOPICS.find(t => t.id === newDialogueForm.chuDe) || DEFAULT_DIALOGUE_TOPICS[0];
    const guestCls = newDialogueForm.guestLopId
      ? DEFAULT_CLASSES.find(c => String(c.id) === String(newDialogueForm.guestLopId))
      : null;
    const effectiveCls = (userRole === 'chidoan' && currentClass) ? currentClass : guestCls;
    const effectiveKhoi = effectiveCls ? effectiveCls.khoi : (parseInt(newDialogueForm.guestKhoi, 10) || 10);

    const rawSender = newDialogueForm.nguoiGui.trim() || (effectiveCls ? `Học sinh ${effectiveCls.ten_lop}` : 'Đoàn viên học sinh');
    const senderDisplay = newDialogueForm.isAnonymous
      ? (effectiveCls ? `Học sinh ẩn danh (Khối ${effectiveKhoi})` : `Học sinh ẩn danh`)
      : rawSender;

    // v121: Nếu gửi từ Cổng công khai chưa đăng nhập => mặc định 'cho_duyet' (chỉ Admin/BGH thấy, khi duyệt trả lời mới chọn công khai)
    const isGuestPublic = !userRole;
    const newObj = {
      id: Date.now(),
      dot: newDialogueForm.dot,
      namHoc: selectedAcademicYear,
      chuDe: newDialogueForm.chuDe,
      chuDeTen: topicObj.ten,
      tieuDe: newDialogueForm.tieuDe.trim(),
      noiDung: newDialogueForm.noiDung.trim(),
      isAnonymous: Boolean(newDialogueForm.isAnonymous),
      nguoiGuiGoc: rawSender,
      nguoiGui: senderDisplay,
      lopId: effectiveCls ? effectiveCls.id : null,
      lopTen: effectiveCls ? effectiveCls.ten_lop : `Khối ${effectiveKhoi}`,
      khoi: effectiveKhoi,
      ngayGui: new Date().toLocaleString('vi-VN'),
      trangThai: 'cho_tiep_nhan',
      phamViPhanHoi: isGuestPublic ? 'cho_duyet' : 'cong_khai',
      traLoi: null
    };

    setDialogueList(prev => {
      const next = [newObj, ...prev];
      try { localStorage.setItem('nct_dialogue_list_2026_2027', JSON.stringify(next)); } catch (e) {}
      upsertDialogueToDb(newObj, selectedAcademicYear);
      return next;
    });
    setShowNewDialogueModal(false);
    setNewDialogueForm({
      dot: 'thuong_xuyen',
      chuDe: 'co_so_vat_chat',
      tieuDe: '',
      noiDung: '',
      isAnonymous: false,
      nguoiGui: '',
      linkMinhChung: ''
    });
    alert(newDialogueForm.dot === 'thuong_xuyen'
      ? '✓ Đã gửi phản ánh thường xuyên thành công! Bộ phận chuyên trách sẽ tiếp nhận và xử lý sớm nhất.'
      : `✓ Đã gửi ý kiến đóng góp cho Đợt đối thoại ${newDialogueForm.dot === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} thành công! Ban Giám hiệu sẽ tổng hợp giải đáp trong phiên đối thoại.`
    );
  };

  const handleReplyDialogue = (e) => {
    e.preventDefault();
    if (!selectedDialogueForReply || !replyDialogueForm.noiDungTraLoi.trim()) return;

    setDialogueList(prev => {
      const next = prev.map(item => {
        if (item.id === selectedDialogueForReply.id) {
          const isAnon = Boolean(replyDialogueForm.isAnonymous);
          const senderDisplay = isAnon
            ? (item.khoi ? `Học sinh Khối ${item.khoi}` : 'Đoàn viên học sinh')
            : (item.nguoiGuiGoc || item.nguoiGui || `Chi đoàn ${item.lopTen}`);

          return {
            ...item,
            trangThai: replyDialogueForm.trangThai || 'da_tra_loi',
            phamViPhanHoi: replyDialogueForm.phamViPhanHoi || 'cong_khai',
            isAnonymous: isAnon,
            nguoiGui: senderDisplay,
            traLoi: {
              nguoiTraLoi: replyDialogueForm.nguoiTraLoi.trim() || 'Ban Giám hiệu',
              chucVu: replyDialogueForm.chucVu.trim() || 'Lãnh đạo nhà trường',
              ngayTraLoi: new Date().toLocaleString('vi-VN'),
              noiDungTraLoi: replyDialogueForm.noiDungTraLoi.trim()
            }
          };
        }
        return item;
      });
      const updatedItem = next.find(x => x.id === selectedDialogueForReply.id);
      if (updatedItem) upsertDialogueToDb(updatedItem, selectedAcademicYear);
      try { localStorage.setItem('nct_dialogue_list_2026_2027', JSON.stringify(next)); } catch (e) {}
      return next;
    });

    setShowReplyDialogueModal(false);
    setSelectedDialogueForReply(null);
    setReplyDialogueForm({ nguoiTraLoi: '', chucVu: 'Ban Giám hiệu', noiDungTraLoi: '', phamViPhanHoi: 'cong_khai', isAnonymous: false, trangThai: 'da_tra_loi' });
    alert('✓ Đã lưu câu trả lời phản hồi chính thức và thiết lập phạm vi/danh tính thành công!');
  };

  // Admin chuyển đổi nhanh danh tính (Ẩn danh <-> Công khai)
  const handleToggleDialogueAnonymous = (dialogueId) => {
    setDialogueList(prev => {
      const next = prev.map(item => {
        if (item.id === dialogueId) {
          const nextAnon = !item.isAnonymous;
          const senderDisplay = nextAnon
            ? (item.khoi ? `Học sinh Khối ${item.khoi}` : 'Đoàn viên học sinh')
            : (item.nguoiGuiGoc || item.nguoiGui || `Chi đoàn ${item.lopTen}`);
          return {
            ...item,
            isAnonymous: nextAnon,
            nguoiGui: senderDisplay
          };
        }
        return item;
      });
      try { localStorage.setItem('nct_dialogue_list_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('dialogue_list', next);
      return next;
    });
  };

  // Admin chuyển đổi nhanh phạm vi phản hồi (Công khai <-> Trả lời riêng)
  const handleToggleDialogueScope = (dialogueId) => {
    setDialogueList(prev => {
      const next = prev.map(item => {
        if (item.id === dialogueId) {
          const nextScope = item.phamViPhanHoi === 'rieng_tu' ? 'cong_khai' : 'rieng_tu';
          return {
            ...item,
            phamViPhanHoi: nextScope
          };
        }
        return item;
      });
      try { localStorage.setItem('nct_dialogue_list_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('dialogue_list', next);
      return next;
    });
  };

  // Xuất báo cáo ý kiến đối thoại ra Excel (Chỉ dành cho Admin)
  const handleExportDialoguesToExcel = () => {
    if (userRole !== 'admin') {
      alert('⚠️ Chức năng xuất báo cáo tổng hợp ý kiến chỉ dành cho Ban Giám hiệu / Admin!');
      return;
    }

    const headers = [
      "Mã số",
      "Đợt đối thoại",
      "Năm học",
      "Chuyên đề / Lĩnh vực",
      "Tiêu đề ý kiến",
      "Nội dung chi tiết",
      "Chế độ danh tính",
      "Người gửi hiển thị",
      "Chi đoàn gốc",
      "Phạm vi phản hồi",
      "Ngày gửi",
      "Trạng thái xử lý",
      "Người trả lời (BGH)",
      "Nội dung phản hồi chính thức"
    ];

    const rows = dialogueList.map((item, idx) => {
      const dotText = item.dot === 'HK1' ? 'Đợt 1 (Học kỳ I)' : (item.dot === 'HK2' ? 'Đợt 2 (Học kỳ II)' : 'Phản ánh thường xuyên');
      return [
        `"ÝK-${item.id}"`,
        `"${dotText}"`,
        item.namHoc,
        `"${item.chuDeTen}"`,
        `"${item.tieuDe.replace(/"/g, '""')}"`,
        `"${item.noiDung.replace(/"/g, '""')}"`,
        item.isAnonymous ? "Ẩn danh" : "Công khai",
        `"${item.nguoiGui}"`,
        `"Chi đoàn ${item.lopTen}"`,
        item.phamViPhanHoi === 'rieng_tu' ? "Trả lời riêng cho lớp" : "Công khai toàn trường",
        `"${item.ngayGui}"`,
        item.trangThai === 'da_tra_loi' ? "Đã phản hồi" : (item.trangThai === 'dang_xu_ly' ? "Đang xử lý" : "Chờ tiếp nhận"),
        `"${item.traLoi?.nguoiTraLoi || 'Chưa trả lời'}"`,
        `"${(item.traLoi?.noiDungTraLoi || '').replace(/"/g, '""')}"`
      ];
    });

    const csvContent = "\ufeff" + [
      `"BÁO CÁO TỔNG HỢP Ý KIẾN ĐỐI THOẠI GIỮA LÃNH ĐẠO NHÀ TRƯỜNG VÀ HỌC SINH"`,
      `"Trường THPT Nguyễn Công Trứ — Năm học ${selectedAcademicYear} — Xuất bản ngày: ${new Date().toLocaleDateString('vi-VN')}"`,
      "",
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Bao_Cao_Y_Kien_Doi_Thoai_THPT_Nguyen_Cong_Tru_${selectedAcademicYear}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  
  // Đồng hồ thời gian thực cập nhật từng giây cho đếm ngược hoạt động
  const [currentTime, setCurrentTime] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Quản lý Hoạt động & Phong trào
    // Trạng thái tự chấm điểm của chi đoàn (Đưa lên đầu để tránh TDZ error)
  // Trạng thái tự chấm điểm của chi đoàn (Có lưu bền vững vào localStorage)
  const [scores, setScores] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_scores_2026_2027');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const cleaned = {};
          Object.keys(parsed).forEach(k => {
            const val = parsed[k];
            // Chỉ giữ các bản ghi hợp lệ theo từng lớp (không giữ key bị ghi nhầm kiểu { diem, minhChung } ở cấp 1)
            if (val && typeof val === 'object' && !('diem' in val) && !('minhChung' in val)) {
              cleaned[k] = val;
            }
          });
          return cleaned;
        }
      }
    } catch (e) {}
    return {};
  });
  const [cloudSyncStatus, setCloudSyncStatus] = useState({ pendingCount: 0, isSyncing: false, lastSyncedAt: null, lastError: null });
  const [isRefreshingCloud, setIsRefreshingCloud] = useState(false);
  const [movementPrizesList, setMovementPrizesList] = useState([]);
  const [movementPrizeScores, setMovementPrizeScores] = useState({});
  const [showPrizeModal, setShowPrizeModal] = useState(false);
  const [editingPrizeId, setEditingPrizeId] = useState(null);
  const [newPrizeForm, setNewPrizeForm] = useState({
    tenPhongTrao: '',
    capGiai: 'truong',
    hangGiai: 'nhat',
    hinhThuc: 'tap_the',
    thanhVienIds: [],
    thanhVienNames: [],
    lopId: 1,
    ngayQuyetDinh: new Date().toISOString().slice(0, 10),
    soQuyetDinh: '',
    minhChung: ''
  });
  const [saveStatus, setSaveStatus] = useState('');

  const [activitiesList, setActivitiesList] = useState(() => {
    const local = localStorage.getItem('nct_activities_list_2026_2027');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return [...DEFAULT_ACTIVITIES, ...DEFAULT_ACTIVITIES_2025_2026];
  });

  const [selectedAcademicYear, setSelectedAcademicYear] = useState('2026-2027');
  const [showRolloverModal, setShowRolloverModal] = useState(false);
  const isArchiveYear = selectedAcademicYear !== '2026-2027';
  const [timelineMonthFilter, setTimelineMonthFilter] = useState('12'); // '12' | '1' | 'all'
  const [timelineTypeFilter, setTimelineTypeFilter] = useState('all'); // 'all' | 'deadline' | 'event' | 'result'
  const [showContactModal, setShowContactModal] = useState(false);
    const [contactTargetClass, setContactTargetClass] = useState(null);

  // Thống kê tổng hợp số lượng hoạt động theo bộ 3 trạng thái
  const activitySummaryStats = useMemo(() => {
    let openCount = 0;
    let expiringSoonCount = 0;
    let closedCount = 0;

    activitiesList.forEach(act => {
      const info = getActivityDeadlineInfo(act, currentTime);
      if (info.statusType === 'OPEN') openCount++;
      else if (info.statusType === 'EXPIRING_SOON') expiringSoonCount++;
      else closedCount++;
    });

    // Tìm hoạt động sắp hết hạn gần nhất còn đang mở
    const activeActs = activitiesList
      .map(act => ({ ...act, statusInfo: getActivityDeadlineInfo(act, currentTime) }))
      .filter(act => act.statusInfo.statusType !== 'CLOSED')
      .sort((a, b) => a.statusInfo.totalMsLeft - b.statusInfo.totalMsLeft);

    const nearestExpiringAct = activeActs.length > 0 ? activeActs[0] : null;

    return { openCount, expiringSoonCount, closedCount, nearestExpiringAct };
  }, [activitiesList, currentTime]);

  const [activityRegistrations, setActivityRegistrations] = useState(() => {
    const local = localStorage.getItem('nct_activity_regs_2026_2027');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {}
    }
    return DEFAULT_ACTIVITY_REGISTRATIONS;
  });

  const [activityResults, setActivityResults] = useState(() => {
    const local = localStorage.getItem('nct_activity_results_2026_2027');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {}
    }
    return DEFAULT_ACTIVITY_RESULTS;
  });

  // Tự động lưu bền vững vào localStorage khi có thay đổi hoạt động hoặc kết quả
  useEffect(() => {
    try {
      localStorage.setItem('nct_activities_list_2026_2027', JSON.stringify(activitiesList));
    } catch (e) {}
  }, [activitiesList]);

  useEffect(() => {
    try {
      localStorage.setItem('nct_activity_regs_2026_2027', JSON.stringify(activityRegistrations));
    } catch (e) {}
  }, [activityRegistrations]);

  useEffect(() => {
    try {
      localStorage.setItem('nct_activity_results_2026_2027', JSON.stringify(activityResults));
    } catch (e) {}
  }, [activityResults]);

  // Helper chuẩn tìm tiêu chí từ chuỗi liên kết (khớp chính xác ranh giới mã, ưu tiên mã dài trước — tránh VI.6 khớp nhầm I.6)
  const findCriterionByLink = (tieuChiStr) => {
    if (!tieuChiStr) return null;
    const s = String(tieuChiStr).trim();
    const sorted = [...DEFAULT_CRITERIA].sort((a, b) => b.ma.length - a.ma.length);
    return sorted.find(c => {
      const escaped = c.ma.replace(/\./g, '\\.');
      const re = new RegExp(`(^|[^A-Za-z0-9])${escaped}([^A-Za-z0-9]|$)`);
      return re.test(s);
    }) || null;
  };

  // Tự động tổng hợp điểm thưởng phong trào (Mục VI.6) từ tất cả các hoạt động đã tổng kết cho từng lớp
  const classActivityBonusStats = useMemo(() => {
    const map = {};
    DEFAULT_CLASSES.forEach(cls => {
      map[cls.id] = { totalBonus: 0, activitiesCount: 0, details: [] };
    });

    Object.keys(activityResults).forEach(actId => {
      const actObj = activitiesList.find(a => String(a.id) === String(actId));
      if (!actObj) return;
      const linkedCrit = findCriterionByLink(actObj.tieuChiLienKet);
      // Nếu gắn với tiêu chí cơ bản (I-V) hoặc các mục thưởng chuyên biệt khác (VI.1..VI.5) thì KHÔNG cộng dồn vào VI.6
      const isBaseCriterion = Boolean(linkedCrit && !linkedCrit.ma.startsWith('VI.'));
      const isOtherBonusCrit = Boolean(linkedCrit && linkedCrit.ma.startsWith('VI.') && linkedCrit.ma !== 'VI.6');

      if (!isBaseCriterion && !isOtherBonusCrit) {
        const resForAct = activityResults[actId];
        if (resForAct && typeof resForAct === 'object') {
          Object.keys(resForAct).forEach(classId => {
            const item = resForAct[classId];
            if (item && item.thamGia) {
              const pts = parseFloat(item.diemCong) || 0;
              if (map[item.lopId]) {
                map[item.lopId].totalBonus += pts;
                map[item.lopId].activitiesCount += 1;
                map[item.lopId].details.push({
                  actId,
                  actTen: actObj?.ten || 'Hoạt động phong trào',
                  giaiThuong: item.giaiThuong,
                  diemCong: pts
                });
              }
            }
          });
        }
      }
    });

    return map;
  }, [activityResults, activitiesList]);
  const [selectedActId, setSelectedActId] = useState(1);
  const [showCreateActModal, setShowCreateActModal] = useState(false);
  const [showEditActModal, setShowEditActModal] = useState(false);
  const [editActForm, setEditActForm] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultActTarget, setResultActTarget] = useState(null);
  const [resultFormMap, setResultFormMap] = useState({});
  const [resultFilterGrade, setResultFilterGrade] = useState('all');
  const [resultMsg, setResultMsg] = useState('');
  const [actFilterStatus, setActFilterStatus] = useState('all'); // 'all', 'registered', 'not_registered'
  const [actClassSearch, setActClassSearch] = useState('');
  const [actMsg, setActMsg] = useState({ type: '', text: '' });

  // Form tạo hoạt động mới của Admin (có gán tiêu chí chuẩn từ danh sách 29 tiêu chí)
  const [newActForm, setNewActForm] = useState({
    ten: '',
    loai: 'chinh_tri',
    tinhChat: 'BAT_BUOC',
    doiTuong: 'TOAN_TRUONG',
    cacLopChiDinh: [],
    hanChot: '2026-12-25T17:00',
    thoiGianBatDau: '2027-01-08T07:00',
    thoiGianKetThuc: '2027-01-09T18:00',
    ngayCongBo: '2027-01-12',
    diaDiem: 'Sân trường THPT Nguyễn Công Trứ',
    tieuChiLienKet: 'II.2 (4.0đ) — Hoạt động tình nguyện vì cộng đồng',
    isCustomTieuChi: false,
    diemCong: 2.0,
    moTa: '',
    isPastActivity: false,
    trangThai: 'dang_mo',
    regConfig: {
      templateId: 'custom',
      allowLienMinh: true,
      rosterMode: 'optional',
      driveMode: 'optional',
      driveLabel: 'Link bài thi / Danh sách (Google Drive)',
      customFields: []
    }
  });

  // Form đăng ký của Chi đoàn
  const [classRegData, setClassRegData] = useState({
    soLuong: 45,
    truongDoan: '',
    sdt: '',
    linkMinhChung: '',
    ghiChu: '',
    customAnswers: {}
  });

  // State quản lý Hồ sơ BCN và thông tin CLB
  const [showAddBcnModal, setShowAddBcnModal] = useState(false);
  const [newBcnForm, setNewBcnForm] = useState({
    hoTen: '',
    chucVu: 'Chủ nhiệm',
    banPhuTrach: '',
    lop: '11A1',
    sdt: '',
    email: ''
  });
  const [showEditClbInfoModal, setShowEditClbInfoModal] = useState(false);
  const [editClbInfoForm, setEditClbInfoForm] = useState({
    logo: '',
    fanpage: '',
    email: '',
    sdt: '',
    moTa: '',
    diaDiemMacDinh: '',
    gvHuongDan: '',
    toChuyenMon: '',
    sdtGv: '',
    emailGv: ''
  });
  const [clbActivityRegData, setClbActivityRegData] = useState({
    soLuong: 20,
    truongDoan: '',
    sdt: '',
    linkMinhChung: '',
    ghiChu: ''
  });
  const [actListMode, setActListMode] = useState('classes'); // 'classes' | 'clubs'


    // DANH SÁCH MỐC THỜI GIAN & NHẮC VIỆC TRÊN TRỤC TIMELINE THÁNG
  const timelineMilestones = useMemo(() => {
    if (!activitiesList || activitiesList.length === 0) return [];
    
    const list = [];
    activitiesList.forEach(act => {
      if (act.isPastActivity) return;
      
      // Mốc hạn chót đăng ký
      if (act.hanChot) {
        const dt = new Date(act.hanChot);
        const thang = !isNaN(dt.getTime()) ? String(dt.getMonth() + 1) : '';
        const ngayFormat = !isNaN(dt.getTime()) 
          ? `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()} (${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')})`
          : act.hanChot;
        list.push({
          id: `dl_${act.id}`,
          thoiGian: act.hanChot,
          ngayHienThi: ngayFormat,
          thang: thang,
          loai: 'deadline',
          loaiText: '⏳ Hạn chót đăng ký',
          mauLoai: '#dc2626',
          tieuDe: act.ten,
          actId: act.id,
          tinhChat: act.tinhChat,
          tinhChatText: act.tinhChat === 'BAT_BUOC' ? '🔴 Bắt buộc 100%' : '🟢 Khuyến khích',
          doiTuong: act.doiTuong === 'TOAN_TRUONG' ? 'Toàn trường (58 Chi đoàn)' : (act.doiTuong === 'LOP_VA_CLB' ? 'Chi đoàn lớp & 20 CLB' : act.doiTuong),
          diaDiem: act.diaDiem || 'Cổng Hoạt Động Đoàn trường',
          nhiemVuChiDoan: 'Nộp danh sách đăng ký tham gia trực tuyến trước thời hạn quy định.',
          nhiemVuBCH: 'BCH phụ trách đôn đốc và thẩm tra danh sách đăng ký của các đơn vị.',
          trangThai: new Date(act.hanChot) < new Date() ? 'da_qua' : 'sap_toi',
          badgeTrangThai: new Date(act.hanChot) < new Date() ? '✓ Đã hết hạn' : '⏳ Đang mở nhận'
        });
      }

      // Mốc thời gian diễn ra
      if (act.thoiGianBatDau) {
        const dt = new Date(act.thoiGianBatDau);
        const thang = !isNaN(dt.getTime()) ? String(dt.getMonth() + 1) : '';
        const ngayFormat = !isNaN(dt.getTime()) 
          ? `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()} (${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')})`
          : act.thoiGianBatDau;
        list.push({
          id: `ev_${act.id}`,
          thoiGian: act.thoiGianBatDau,
          ngayHienThi: ngayFormat,
          thang: thang,
          loai: 'event',
          loaiText: '🚩 Diễn ra hoạt động',
          mauLoai: '#0284c7',
          tieuDe: act.ten,
          actId: act.id,
          tinhChat: act.tinhChat,
          tinhChatText: act.tinhChat === 'BAT_BUOC' ? '🔴 Bắt buộc' : '🟢 Khuyến khích',
          doiTuong: act.doiTuong === 'TOAN_TRUONG' ? 'Toàn trường' : act.doiTuong,
          diaDiem: act.diaDiem || 'Sân trường THPT Nguyễn Công Trứ',
          nhiemVuChiDoan: 'Tham gia đúng giờ, chấp hành tốt kỷ luật và tác phong ĐVTN.',
          nhiemVuBCH: 'Điều hành, điểm danh quân số và chấm điểm nền nếp tại chỗ.',
          trangThai: new Date(act.thoiGianBatDau) < new Date() ? 'da_qua' : 'sap_toi',
          badgeTrangThai: new Date(act.thoiGianBatDau) < new Date() ? '✓ Đã diễn ra' : '🚩 Sắp diễn ra'
        });
      }

      // Mốc công bố kết quả
      if (act.ngayCongBo) {
        const dt = new Date(act.ngayCongBo);
        const thang = !isNaN(dt.getTime()) ? String(dt.getMonth() + 1) : '';
        const ngayFormat = !isNaN(dt.getTime()) 
          ? `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`
          : act.ngayCongBo;
        list.push({
          id: `res_${act.id}`,
          thoiGian: act.ngayCongBo,
          ngayHienThi: ngayFormat,
          thang: thang,
          loai: 'result',
          loaiText: '📢 Công bố kết quả',
          mauLoai: '#16a34a',
          tieuDe: `Tổng kết & Vinh danh: ${act.ten}`,
          actId: act.id,
          tinhChat: act.tinhChat,
          tinhChatText: '📢 Kết quả thi đua',
          doiTuong: 'Các đơn vị tham gia',
          diaDiem: 'Cổng thi đua & Bảng tin Đoàn trường',
          nhiemVuChiDoan: 'Kiểm tra điểm thưởng và kết quả được cộng vào bảng điểm tổng hợp.',
          nhiemVuBCH: 'Trợ lý thanh niên công bố điểm thi đua và trao thưởng.',
          trangThai: new Date(act.ngayCongBo) < new Date() ? 'da_qua' : 'sap_toi',
          badgeTrangThai: new Date(act.ngayCongBo) < new Date() ? '✓ Đã tổng kết' : '📢 Dự kiến'
        });
      }
    });

    return list.sort((a, b) => new Date(a.thoiGian) - new Date(b.thoiGian));
  }, [activitiesList]);

  // LỌC DANH SÁCH MỐC TIMELINE THEO THÁNG VÀ LOẠI
  const filteredMilestones = useMemo(() => {
    return timelineMilestones.filter(m => {
      if (timelineMonthFilter !== 'all' && m.thang !== timelineMonthFilter) return false;
      if (timelineTypeFilter !== 'all' && m.loai !== timelineTypeFilter) return false;
      return true;
    });
  }, [timelineMilestones, timelineMonthFilter, timelineTypeFilter]);



  // Lấy danh sách lớp đủ điều kiện tham gia hoạt động
  const getEligibleClasses = (act) => {
    if (!act) return [];
    if (act.doiTuong === 'TOAN_TRUONG') return DEFAULT_CLASSES;
    if (act.doiTuong === 'KHOI_10') return DEFAULT_CLASSES.filter(c => c.khoi === 10);
    if (act.doiTuong === 'KHOI_11') return DEFAULT_CLASSES.filter(c => c.khoi === 11);
    if (act.doiTuong === 'KHOI_12') return DEFAULT_CLASSES.filter(c => c.khoi === 12);
    if (act.doiTuong === 'KHOI_10_11') return DEFAULT_CLASSES.filter(c => c.khoi === 10 || c.khoi === 11);
    if (act.doiTuong === 'TUY_CHON') {
      return DEFAULT_CLASSES.filter(c => (act.cacLopChiDinh || []).includes(c.ten_lop));
    }
    return DEFAULT_CLASSES;
  };

const isCurrentClassEligible = (act) => {
    if (!currentClass) return false;
    const eligibleList = getEligibleClasses(act);
    return eligibleList.some(c => c.id === currentClass.id);
  };

  // Chi đoàn nộp đăng ký tham gia
  const handleRegisterActivitySubmit = async (e, actId) => {
    e.preventDefault();
    setActMsg({ type: '', text: '' });
    if (!currentClass) return;

    const isEditUpdate = Boolean(activityRegistrations?.[actId]?.[currentClass.id]);
    const isLienMinh = Boolean(classRegData.isLienMinh);
    const lienMinhIds = isLienMinh
      ? Array.from(new Set([currentClass.id, ...(classRegData.lienMinhLopIds || []).map(Number)].filter(Boolean)))
      : [];
    if (isLienMinh && lienMinhIds.length < 2) {
      alert('⚠️ Nếu đăng ký theo Đội Liên minh, vui lòng chọn thêm ít nhất 01 Chi đoàn phối hợp!');
      return;
    }
    const lienMinhNames = lienMinhIds.map(lid => DEFAULT_CLASSES.find(c => c.id === lid)?.ten_lop).filter(Boolean);
    const actObj = (activitiesList || []).find(a => String(a.id) === String(actId));
    const regCfg = actObj?.regConfig;
    if (regCfg) {
      if (regCfg.driveMode === 'required' && !String(classRegData.linkMinhChung || '').trim()) {
        alert(`⚠️ Hoạt động này bắt buộc nộp: ${regCfg.driveLabel || 'Link Google Drive'}!`);
        return;
      }
      if (Array.isArray(regCfg.customFields)) {
        for (const fld of regCfg.customFields) {
          if (fld.required && !String((classRegData.customAnswers || {})[fld.id] || '').trim()) {
            alert(`⚠️ Vui lòng nhập/chọn đầy đủ mục bắt buộc: "${fld.label}"!`);
            return;
          }
        }
      }
      if (regCfg.rosterMode === 'required') {
        const hasClassMaster = (masterStudents || []).some(s => String(s.lopId) === String(currentClass.id));
        const allowedSet = new Set([String(currentClass.id), ...(isLienMinh ? lienMinhIds.map(String) : [])]);
        const pickedCount = (activityRoster || []).filter(r => String(r.actId) === String(actId) && allowedSet.has(String(r.lopId))).length;
        if (hasClassMaster && pickedCount === 0) {
          alert('⚠️ Hoạt động này bắt buộc chọn danh sách học sinh tham gia ở khung màu xanh phía trên trước khi nộp đăng ký!');
          return;
        }
      }
    }
    const liveOrg = getLiveClassOrg(currentClass.id);
    const snapshotSiSo = liveOrg.siSo || 45;
    const snapshotSoDoanVien = liveOrg.soDoanVien || liveOrg.siSo || 45;
    const snapshotMauSo = (actObj?.mauSoTyLe === 'si_so') ? snapshotSiSo : snapshotSoDoanVien;

    const newRecord = {
      lopId: currentClass.id,
      tenLop: currentClass.ten_lop,
      soLuong: parseInt(classRegData.soLuong) || 40,
      truongDoan: classRegData.truongDoan || currentClass.hoTen || 'Bí thư chi đoàn',
      sdt: classRegData.sdt || currentClass.sdt || '',
      linkMinhChung: classRegData.linkMinhChung || '',
      ghiChu: classRegData.ghiChu || '',
      customAnswers: classRegData.customAnswers || {},
      isLienMinh,
      lienMinhLopIds: lienMinhIds,
      lienMinhTenLops: lienMinhNames,
      tongMauSo: snapshotMauSo,
      snapshotSiSo,
      snapshotSoDoanVien,
      thoiGian: new Date().toLocaleString('vi-VN'),
      trangThai: 'hop_le'
    };

    setActivityRegistrations(prev => {
      const next = {
        ...prev,
        [actId]: {
          ...(prev[actId] || {}),
          [currentClass.id]: newRecord
        }
      };
      syncStateToSupabase('activity_registrations', next);
      return next;
    });

    try {
      await supabase.from('dang_ky_hoat_dong').upsert({
        hoat_dong_id: actId,
        lop_id: currentClass.id,
        ten_lop: currentClass.ten_lop,
        khoi: currentClass.khoi,
        so_luong_dang_ky: newRecord.soLuong,
        ho_ten_truong_doan: newRecord.truongDoan,
        sdt_lien_he: newRecord.sdt,
        link_minh_chung_nop_bai: newRecord.linkMinhChung,
        ghi_chu_chi_doan: newRecord.ghiChu,
        thoi_gian_nop: new Date().toISOString()
      });
    } catch (err) {}

    setActMsg({ type: 'success', text: isEditUpdate ? `✓ Chi đoàn ${currentClass.ten_lop} đã cập nhật lại thông tin đăng ký thành công!` : `✓ Chi đoàn ${currentClass.ten_lop} đã nộp đăng ký tham gia thành công!` });
    setTimeout(() => setActMsg({ type: '', text: '' }), 4500);
  };

  // Admin tạo hoạt động mới
  
  // Kiểm tra CLB có được phép đăng ký hoạt động này không
  const isClbEligibleForActivity = (act) => {
    if (!act) return false;
    return act.doiTuong === 'CLB_ONLY' || act.doiTuong === 'LOP_VA_CLB';
  };

  // Kiểm tra Chi đoàn lớp có được phép đăng ký hoạt động này không
  const isClassEligibleForActivity = (act, cls) => {
    if (!act || !cls) return false;
    if (act.doiTuong === 'CLB_ONLY') return false;
    if (act.doiTuong === 'TOAN_TRUONG' || act.doiTuong === 'LOP_VA_CLB') return true;
    if (act.doiTuong === 'KHOI_10') return cls.khoi === 10;
    if (act.doiTuong === 'KHOI_11') return cls.khoi === 11;
    if (act.doiTuong === 'KHOI_12') return cls.khoi === 12;
    if (act.doiTuong === 'KHOI_10_11') return cls.khoi === 10 || cls.khoi === 11;
    if (act.doiTuong === 'TUY_CHON') return (act.cacLopChiDinh || []).includes(cls.ten_lop);
    return true;
  };

  // CLB nộp đăng ký tham gia hoạt động
  const handleRegisterActivitySubmitClb = async (e, actId) => {
    e.preventDefault();
    setActMsg({ type: '', text: '' });
    if (!currentClb) return;

    const leader = clbActivityRegData.truongDoan || (currentClb.bcnMembers?.[0]?.hoTen || 'Ban Chủ Nhiệm ' + currentClb.ten);
    const newRecord = {
      isClb: true,
      clbId: currentClb.id,
      tenClb: currentClb.ten,
      soLuong: parseInt(clbActivityRegData.soLuong) || 20,
      truongDoan: leader,
      sdt: clbActivityRegData.sdt || currentClb.sdt || '',
      linkMinhChung: clbActivityRegData.linkMinhChung || '',
      ghiChu: clbActivityRegData.ghiChu || '',
      thoiGian: new Date().toLocaleString('vi-VN'),
      trangThai: 'hop_le'
    };

    setActivityRegistrations(prev => ({
      ...prev,
      [actId]: {
        ...(prev[actId] || {}),
        ['clb_' + currentClb.id]: newRecord
      }
    }));

    setActMsg({ type: 'success', text: `✓ Câu lạc bộ ${currentClb.ten} đã nộp đăng ký tham gia thành công!` });
    setTimeout(() => setActMsg({ type: '', text: '' }), 4500);
  };

  // Lưu chỉnh sửa thông tin CLB (Đồng bộ 2 tầng: LocalStorage + Supabase du_lieu_he_thong & tai_khoan_clb)
  const handleSaveClbInfo = async (e) => {
    e.preventDefault();
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const target = clbList.find(c => String(c.id) === String(targetClbId));
    if (!target) return;

    const updated = {
      ...target,
      logo: editClbInfoForm.logo || target.logo || '/logo-truong.png',
      fanpage: editClbInfoForm.fanpage !== undefined ? editClbInfoForm.fanpage : (target.fanpage || ''),
      email: editClbInfoForm.email !== undefined ? editClbInfoForm.email : (target.email || ''),
      sdt: editClbInfoForm.sdt !== undefined ? editClbInfoForm.sdt : (target.sdt || ''),
      moTa: editClbInfoForm.moTa !== undefined ? editClbInfoForm.moTa : (target.moTa || ''),
      diaDiemMacDinh: editClbInfoForm.diaDiemMacDinh !== undefined ? editClbInfoForm.diaDiemMacDinh : (target.diaDiemMacDinh || ''),
      gvHuongDan: editClbInfoForm.gvHuongDan !== undefined ? editClbInfoForm.gvHuongDan : (target.gvHuongDan || ''),
      toChuyenMon: editClbInfoForm.toChuyenMon !== undefined ? editClbInfoForm.toChuyenMon : (target.toChuyenMon || ''),
      sdtGv: editClbInfoForm.sdtGv !== undefined ? editClbInfoForm.sdtGv : (target.sdtGv || ''),
      emailGv: editClbInfoForm.emailGv !== undefined ? editClbInfoForm.emailGv : (target.emailGv || '')
    };

    setClbList(prev => {
      const nextList = prev.map(c => String(c.id) === String(targetClbId) ? updated : c);
      try {
        localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(nextList));
        localStorage.setItem('nct_clb_details_master_data', JSON.stringify(nextList));
      } catch (err) {}
      return nextList;
    });
    if (userRole === 'clb' && String(currentClb?.id) === String(targetClbId)) {
      setCurrentClb(updated);
      try {
        localStorage.setItem(`clb_auth_${updated.id}`, JSON.stringify(updated));
      } catch (err) {}
    }

    const syncRes = await syncStateToSupabase(`clb_profile_${updated.id}`, updated);
    try {
      await supabase.from('tai_khoan_clb').upsert({
        clb_id: updated.id,
        ten_clb: updated.ten,
        email: updated.email,
        sdt: updated.sdt,
        chu_nhiem: updated.chuNhiem
      });
    } catch (err) {}

    setShowEditClbInfoModal(false);
    if (syncRes?.ok) {
      alert(`✓ Đã lưu và đồng bộ thông tin Câu lạc bộ ${updated.ten} lên CSDL!`);
    } else {
      alert(`⚠️ Đã lưu tạm trên máy này, NHƯNG CHƯA đồng bộ được lên CSDL (${syncRes?.error || 'Lỗi kết nối'}).`);
    }
  };

  // Thêm thành viên Ban Chủ Nhiệm (BCN) + Đồng bộ Supabase
  const handleAddBcnMember = async (e) => {
    e.preventDefault();
    if (!newBcnForm.hoTen.trim()) return;
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const target = clbList.find(c => String(c.id) === String(targetClbId));
    if (!target) return;

    const banStr = (newBcnForm.banPhuTrach || '').trim();
    const finalChucVu = banStr ? `${newBcnForm.chucVu} — ${banStr}` : newBcnForm.chucVu;

    const newMember = {
      id: Date.now(),
      hoTen: newBcnForm.hoTen.trim(),
      chucVu: finalChucVu,
      lop: newBcnForm.lop,
      sdt: newBcnForm.sdt.trim(),
      email: newBcnForm.email.trim()
    };

    const updatedBcn = [...(target.bcnMembers || []), newMember];
    const updatedClb = { ...target, bcnMembers: updatedBcn };

    setClbList(prev => {
      const nextList = prev.map(c => String(c.id) === String(targetClbId) ? updatedClb : c);
      try {
        localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(nextList));
        localStorage.setItem('nct_clb_details_master_data', JSON.stringify(nextList));
      } catch (err) {}
      return nextList;
    });
    if (userRole === 'clb' && String(currentClb?.id) === String(targetClbId)) {
      setCurrentClb(updatedClb);
      try {
        localStorage.setItem(`clb_auth_${updatedClb.id}`, JSON.stringify(updatedClb));
      } catch (err) {}
    }

    const syncRes = await syncStateToSupabase(`clb_profile_${updatedClb.id}`, updatedClb);
    setShowAddBcnModal(false);
    setNewBcnForm({ hoTen: '', chucVu: 'Thành viên', banPhuTrach: '', lop: '10A1', sdt: '', email: '' });
    if (syncRes?.ok) {
      alert(`✓ Đã thêm đồng chí ${newMember.hoTen} (${newMember.chucVu}) vào BCN CLB ${target.ten} và đồng bộ lên máy chủ!`);
    } else {
      alert(`⚠️ Đã thêm trên máy này, NHƯNG CHƯA đồng bộ được lên CSDL (${syncRes?.error || 'Lỗi kết nối'}).`);
    }
  };

  // Xóa thành viên BCN + Đồng bộ Supabase
  const handleDeleteBcnMember = async (bcnId) => {
    if (!window.confirm('Đồng chí có chắc chắn muốn xóa thành viên này khỏi Ban Chủ Nhiệm CLB?')) return;
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const target = clbList.find(c => String(c.id) === String(targetClbId));
    if (!target) return;

    const updatedBcn = (target.bcnMembers || []).filter(m => m.id !== bcnId);
    const updatedClb = { ...target, bcnMembers: updatedBcn };

    setClbList(prev => {
      const nextList = prev.map(c => String(c.id) === String(targetClbId) ? updatedClb : c);
      try {
        localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(nextList));
        localStorage.setItem('nct_clb_details_master_data', JSON.stringify(nextList));
      } catch (err) {}
      return nextList;
    });
    if (userRole === 'clb' && String(currentClb?.id) === String(targetClbId)) {
      setCurrentClb(updatedClb);
      try {
        localStorage.setItem(`clb_auth_${updatedClb.id}`, JSON.stringify(updatedClb));
      } catch (err) {}
    }
    await syncStateToSupabase(`clb_profile_${updatedClb.id}`, updatedClb);
  };

  const handleCreateActivitySubmit = async (e) => {
    e.preventDefault();
    if (!newActForm.ten.trim()) return;

    const calculatedStatus = newActForm.isPastActivity
      ? (newActForm.trangThai === 'dang_mo' ? 'da_tong_ket' : newActForm.trangThai)
      : newActForm.trangThai;

    const newAct = {
      id: Date.now(),
      ma: 'HD-' + Date.now().toString().slice(-4),
      ten: newActForm.ten.trim(),
      loai: newActForm.loai,
      tinhChat: newActForm.tinhChat,
      doiTuong: newActForm.doiTuong,
      cacLopChiDinh: newActForm.cacLopChiDinh,
      hanChot: newActForm.hanChot,
      thoiGianBatDau: newActForm.thoiGianBatDau,
      thoiGianKetThuc: newActForm.thoiGianKetThuc,
      ngayCongBo: newActForm.ngayCongBo,
      diaDiem: newActForm.diaDiem,
      tieuChiLienKet: newActForm.tieuChiLienKet,
      diemCong: parseFloat(newActForm.diemCong) || 1.0,
      cachTinhDiem: newActForm.cachTinhDiem || 'co_dinh',
      mauSoTyLe: newActForm.mauSoTyLe || 'doan_vien',
      namHoc: selectedAcademicYear,
      moTa: newActForm.moTa,
      trangThai: calculatedStatus,
      isPastActivity: Boolean(newActForm.isPastActivity),
      regConfig: newActForm.regConfig ? JSON.parse(JSON.stringify(newActForm.regConfig)) : {
        templateId: 'custom',
        allowLienMinh: true,
        rosterMode: 'optional',
        driveMode: 'optional',
        driveLabel: 'Link bài thi / Danh sách (Google Drive)',
        customFields: []
      }
    };

    setActivitiesList(prev => {
      const next = [newAct, ...prev];
      syncStateToSupabase('activities_list', next);
      return next;
    });
    setSelectedActId(newAct.id);
    setShowCreateActModal(false);

    try {
      await supabase.from('hoat_dong_phong_trao').insert({
        ma_hoat_dong: newAct.ma,
        ten_hoat_dong: newAct.ten,
        loai_hoat_dong: newAct.loai,
        tinh_chat: newAct.tinhChat,
        doi_tuong_tham_gia: newAct.doiTuong,
        danh_sach_lop_cho_phep: newAct.cacLopChiDinh,
        han_chot_dang_ky: newAct.hanChot,
        thoi_gian_bat_dau: newAct.thoiGianBatDau,
        thoi_gian_ket_thuc: newAct.thoiGianKetThuc,
        dia_diem: newAct.diaDiem,
        tieu_chi_thi_dua_lien_ket: newAct.tieuChiLienKet,
        diem_cong_mac_dinh: newAct.diemCong,
        noi_dung_tom_tat: newAct.moTa,
        trang_thai: newAct.trangThai
      });
    } catch (err) {}

    alert(`✓ Đã tạo thành công hoạt động: "${newAct.ten}"!`);
  };

  // ADMIN: Xóa vĩnh viễn hoạt động
  const handleDeleteActivity = async (actId) => {
    const act = activitiesList.find(a => a.id === actId);
    if (!act) return;
    const confirmDelete = window.confirm(
      `Đồng chí có chắc chắn muốn XÓA vĩnh viễn hoạt động "${act.ten}"?\n` +
      `Thao tác này sẽ xóa toàn bộ danh sách đăng ký và kết quả thi đua liên quan!`
    );
    if (!confirmDelete) return;

    setActivitiesList(prev => {
      const next = prev.filter(a => a.id !== actId);
      syncStateToSupabase('activities_list', next);
      return next;
    });
    setActivityRegistrations(prev => {
      const next = { ...prev };
      delete next[actId];
      syncStateToSupabase('activity_registrations', next);
      return next;
    });
    setActivityResults(prev => {
      const next = { ...prev };
      delete next[actId];
      syncStateToSupabase('activity_results', next);
      return next;
    });

    try {
      await supabase.from('hoat_dong_phong_trao').delete().eq('id', actId);
      await supabase.from('dang_ky_hoat_dong').delete().eq('hoat_dong_id', actId);
      await supabase.from('ket_qua_hoat_dong').delete().eq('hoat_dong_id', actId);
    } catch (e) {}

    const remaining = activitiesList.filter(a => a.id !== actId);
    if (remaining.length > 0) {
      setSelectedActId(remaining[0].id);
    } else {
      setSelectedActId(null);
    }
    alert(`✓ Đã xóa hoạt động "${act.ten}" thành công!`);
  };

  // ADMIN: Mở modal Chỉnh sửa hoạt động
  const handleOpenEditModal = (act) => {
    setEditActForm({
      id: act.id,
      ma: act.ma,
      ten: act.ten,
      loai: act.loai || 'chinh_tri',
      tinhChat: act.tinhChat || 'BAT_BUOC',
      doiTuong: act.doiTuong || 'TOAN_TRUONG',
      cacLopChiDinh: act.cacLopChiDinh || [],
      hanChot: act.hanChot || '',
      thoiGianBatDau: act.thoiGianBatDau || '',
      thoiGianKetThuc: act.thoiGianKetThuc || '',
      ngayCongBo: act.ngayCongBo || '',
      diaDiem: act.diaDiem || '',
      tieuChiLienKet: act.tieuChiLienKet || 'VI.6 (10.0đ) — Đạt giải các hội thi, cuộc thi các cấp',
      isCustomTieuChi: false,
      diemCong: act.diemCong || 1.0,
      cachTinhDiem: act.cachTinhDiem || 'co_dinh',
      mauSoTyLe: act.mauSoTyLe || 'doan_vien',
      moTa: act.moTa || '',
      trangThai: act.trangThai || 'dang_mo',
      isPastActivity: Boolean(act.isPastActivity),
      regConfig: act.regConfig ? JSON.parse(JSON.stringify(act.regConfig)) : {
        templateId: 'custom',
        allowLienMinh: true,
        rosterMode: 'optional',
        driveMode: 'optional',
        driveLabel: 'Link bài thi / Danh sách (Google Drive)',
        customFields: []
      }
    });
    setShowEditActModal(true);
  };


  // ADMIN: Lưu cập nhật chỉnh sửa hoạt động (Kèm 4 lớp bảo vệ thu hồi & tính lại điểm tự động)
  const handleEditActivitySubmit = async (e) => {
    e.preventDefault();
    if (!editActForm || !editActForm.ten.trim()) return;

    const actId = editActForm.id;
    const oldAct = activitiesList.find(a => a.id === actId);
    const actResMap = activityResults[actId] || {};
    const participatedEntries = Object.values(actResMap).filter(item => item && item.thamGia);
    const hasResults = participatedEntries.length > 0;

    const oldCrit = findCriterionByLink(oldAct?.tieuChiLienKet);
    const newCrit = findCriterionByLink(editActForm.tieuChiLienKet);
    const critChanged = Boolean(oldAct) && (
      (oldCrit?.id !== newCrit?.id) ||
      (!oldCrit && !newCrit && (oldAct.tieuChiLienKet || '') !== (editActForm.tieuChiLienKet || ''))
    );

    const oldDefaultPts = parseFloat(oldAct?.diemCong) || 0;
    const newDefaultPts = parseFloat(editActForm.diemCong) || 0;
    const defaultPtsChanged = Boolean(oldAct) && Math.abs(oldDefaultPts - newDefaultPts) > 0.001;

    // LỚP BẢO VỆ 1: Xác nhận trước khi thu hồi/chuyển đổi điểm
    let updateDefaultPtsForUnranked = false;
    if (hasResults && (critChanged || defaultPtsChanged)) {
      const confirmLines = [
        `⚠️ HOẠT ĐỘNG "${editActForm.ten}" ĐÃ CÓ KẾT QUẢ CỦA ${participatedEntries.length} CHI ĐOÀN.`
      ];
      if (critChanged) {
        confirmLines.push(
          `• Tiêu chí liên kết đổi từ [${oldCrit ? oldCrit.ma : (oldAct?.tieuChiLienKet || 'Chưa gắn')}] ➜ [${newCrit ? newCrit.ma : editActForm.tieuChiLienKet}].`
        );
      }
      if (defaultPtsChanged) {
        confirmLines.push(`• Điểm cộng mặc định đổi từ ${oldDefaultPts}đ ➜ ${newDefaultPts}đ.`);
      }
      confirmLines.push(
        '',
        'Hệ thống sẽ TỰ ĐỘNG thu hồi điểm tự động ở tiêu chí cũ và tính lại vào tiêu chí mới (vẫn GIỮ NGUYÊN các ô điểm do BCH đã chấm tay).',
        '',
        'Bạn có chắc chắn muốn tiếp tục lưu thay đổi không?'
      );
      if (!window.confirm(confirmLines.join('\n'))) return;

      if (defaultPtsChanged) {
        updateDefaultPtsForUnranked = window.confirm(
          `Điểm cộng mặc định đã đổi từ ${oldDefaultPts}đ ➜ ${newDefaultPts}đ.\n\n` +
          `• Bấm [OK] để cập nhật mức điểm mới cho các lớp tham gia thông thường (vẫn GIỮ NGUYÊN điểm của các lớp đạt giải riêng).\n` +
          `• Bấm [Hủy] để giữ nguyên toàn bộ điểm đã nhập trong Biên bản kết quả.`
        );
      }
    }

    // Cập nhật danh sách hoạt động
    const nextActivitiesList = activitiesList.map(a => a.id === actId ? { ...a, ...editActForm } : a);
    setActivitiesList(nextActivitiesList);
    syncStateToSupabase('activities_list', nextActivitiesList);

    // Cập nhật lại Biên bản kết quả nếu người dùng đồng ý cập nhật điểm tham gia mặc định
    let nextActivityResults = activityResults;
    if (hasResults && updateDefaultPtsForUnranked) {
      const updatedActMap = { ...actResMap };
      Object.keys(updatedActMap).forEach(k => {
        const item = updatedActMap[k];
        if (item && item.thamGia && (!item.giaiThuong || item.giaiThuong === 'KhongGiai')) {
          updatedActMap[k] = {
            ...item,
            diemCong: newDefaultPts
          };
        }
      });
      nextActivityResults = {
        ...activityResults,
        [actId]: updatedActMap
      };
      setActivityResults(nextActivityResults);
      syncStateToSupabase('activity_results', nextActivityResults);
    }

    // LỚP BẢO VỆ 2: Thu hồi điểm tự động ở tiêu chí cũ & kết chuyển sang tiêu chí mới (chỉ chạm ô tự động)
    const manualPreservedOld = [];
    const manualConflictNew = [];
    const changedClassIds = new Set();
    let syncFailCount = 0;

    if (hasResults && (critChanged || updateDefaultPtsForUnranked)) {
      const isAutoReviewCell = (cell) => {
        if (!cell) return true;
        const note = String(cell.ghiChu || '').trim();
        return note.startsWith('✓ BCH nghiệm thu') || note.startsWith('✓ Tự động') || note === '';
      };

      const recomputeCriterionFromActivities = (cid, criterion) => {
        let totalAccumulated = 0;
        const detailsList = [];
        nextActivitiesList.forEach(actObj => {
          const linked = findCriterionByLink(actObj.tieuChiLienKet);
          if (linked && linked.id === criterion.id) {
            const res = nextActivityResults?.[actObj.id]?.[cid];
            if (res && res.thamGia) {
              const pts = parseFloat(res.diemCong) || 0;
              totalAccumulated += pts;
              detailsList.push(`${actObj.ten} (+${pts}đ)`);
            }
          }
        });
        return {
          totalAccumulated,
          capped: Math.min(criterion.diemMax, Number(totalAccumulated.toFixed(2))),
          detailsList
        };
      };

      const nextReview = { ...reviewScores };

      participatedEntries.forEach(item => {
        const cid = item.lopId;
        const clsName = item.tenLop || (DEFAULT_CLASSES.find(c => c.id === cid)?.ten_lop) || `Lớp ${cid}`;
        const clsRev = { ...(nextReview[cid] || {}) };
        let clsChanged = false;

        // 1. Thu hồi hoặc tính lại ở tiêu chí cũ (nếu thuộc Nhóm I - V)
        if (oldCrit && !oldCrit.ma.startsWith('VI.') && (critChanged || updateDefaultPtsForUnranked)) {
          const curOldCell = clsRev[oldCrit.id];
          if (curOldCell && !isAutoReviewCell(curOldCell)) {
            manualPreservedOld.push(clsName);
          } else if (curOldCell) {
            const recompOld = recomputeCriterionFromActivities(cid, oldCrit);
            if (recompOld.detailsList.length > 0) {
              clsRev[oldCrit.id] = {
                diem: recompOld.capped,
                ghiChu: `✓ BCH nghiệm thu (${recompOld.detailsList.length} HĐ): ${recompOld.detailsList.join(' + ')}`
              };
            } else {
              delete clsRev[oldCrit.id];
            }
            clsChanged = true;
          }
        }

        // 2. Kết chuyển sang tiêu chí mới (nếu thuộc Nhóm I - V)
        if (newCrit && !newCrit.ma.startsWith('VI.') && (critChanged || updateDefaultPtsForUnranked)) {
          const curNewCell = clsRev[newCrit.id];
          if (curNewCell && !isAutoReviewCell(curNewCell)) {
            manualConflictNew.push(clsName);
          } else {
            const recompNew = recomputeCriterionFromActivities(cid, newCrit);
            if (recompNew.detailsList.length > 0) {
              clsRev[newCrit.id] = {
                diem: recompNew.capped,
                ghiChu: `✓ BCH nghiệm thu (${recompNew.detailsList.length} HĐ): ${recompNew.detailsList.join(' + ')}`
              };
              clsChanged = true;
            }
          }
        }

        if (clsChanged) {
          nextReview[cid] = clsRev;
          changedClassIds.add(cid);
        }
      });

      if (changedClassIds.size > 0) {
        setReviewScores(nextReview);
        try {
          localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(nextReview));
        } catch (err) {}

        // LỚP BẢO VỆ 4: Đồng bộ hàng loạt & kiểm đếm lỗi mạng
        for (const cid of changedClassIds) {
          const res = await syncStateToSupabase(`review_cls_${cid}`, nextReview[cid]);
          if (!res?.ok) syncFailCount++;
        }

        // LỚP BẢO VỆ 3: Lưu Nhật ký chỉnh sửa điểm
        setAuditLogs(prev => [{
          id: Date.now(),
          thoiGian: new Date().toLocaleString('vi-VN'),
          nguoiThucHien: bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : 'Trợ lý thanh niên',
          lopId: 0,
          tenLop: `${changedClassIds.size} Chi đoàn`,
          khoi: 'Toàn trường',
          tieuChiMa: newCrit ? newCrit.ma : 'VI.6',
          tieuChiTen: `Điều chỉnh liên kết HĐ: ${editActForm.ten}`,
          diemCu: oldDefaultPts,
          diemMoi: newDefaultPts,
          lyDo: `Thu hồi từ [${oldCrit ? oldCrit.ma : (oldAct?.tieuChiLienKet || 'Cũ')}] ➜ chuyển sang [${newCrit ? newCrit.ma : editActForm.tieuChiLienKet}] cho ${changedClassIds.size} lớp`
        }, ...prev]);
      }
    }

    setShowEditActModal(false);

    try {
      await supabase.from('hoat_dong_phong_trao').update({
        ten_hoat_dong: editActForm.ten,
        loai_hoat_dong: editActForm.loai,
        tinh_chat: editActForm.tinhChat,
        doi_tuong_tham_gia: editActForm.doiTuong,
        danh_sach_lop_cho_phep: editActForm.cacLopChiDinh,
        han_chot_dang_ky: editActForm.hanChot,
        thoi_gian_bat_dau: editActForm.thoiGianBatDau,
        thoi_gian_ket_thuc: editActForm.thoiGianKetThuc,
        dia_diem: editActForm.diaDiem,
        tieu_chi_thi_dua_lien_ket: editActForm.tieuChiLienKet,
        diem_cong_mac_dinh: editActForm.diemCong,
        noi_dung_tom_tat: editActForm.moTa,
        trang_thai: editActForm.trangThai
      }).eq('id', editActForm.id);
    } catch (e) {}

    // Thông báo tổng hợp kết quả
    const msgParts = [`✓ Đã cập nhật thông tin hoạt động "${editActForm.ten}" thành công!`];
    if (hasResults && (critChanged || updateDefaultPtsForUnranked)) {
      msgParts.push(`• Đã tự động thu hồi & cập nhật lại điểm cho ${changedClassIds.size} Chi đoàn.`);
      if (syncFailCount > 0) {
        msgParts.push(`⚠️ Có ${syncFailCount} lớp chưa đồng bộ được lên máy chủ do lỗi mạng, vui lòng kiểm tra lại kết nối.`);
      }
      if (manualPreservedOld.length > 0) {
        msgParts.push(`ℹ️ Giữ nguyên điểm BCH chấm tay ở tiêu chí cũ (${oldCrit?.ma}) cho ${manualPreservedOld.length} lớp: ${manualPreservedOld.join(', ')}.`);
      }
      if (manualConflictNew.length > 0) {
        msgParts.push(`ℹ️ Tiêu chí mới (${newCrit?.ma}) đang có điểm BCH chấm tay (không ghi đè) ở ${manualConflictNew.length} lớp: ${manualConflictNew.join(', ')}.`);
      }
    }
    alert(msgParts.join('\n'));
  };

  // ADMIN / BCH: Mở Bảng Nhập Bù Kết Quả / Cập nhật thành tích 58 lớp
  const handleOpenResultModal = (act) => {
    setResultActTarget(act);
    const existingResults = activityResults[act.id] || {};
    const existingRegs = activityRegistrations[act.id] || {};

    const initMap = {};
    DEFAULT_CLASSES.forEach(cls => {
      const savedRes = existingResults[cls.id];
      const allianceReg = !existingRegs[cls.id]
        ? Object.values(existingRegs).find(r => r && r.isLienMinh && Array.isArray(r.lienMinhLopIds) && r.lienMinhLopIds.includes(cls.id))
        : null;
      const savedReg = existingRegs[cls.id] || allianceReg;
      const liveOrg = getLiveClassOrg(cls.id);
      const defaultDenom = (act.mauSoTyLe === 'si_so')
        ? (savedReg?.snapshotSiSo || liveOrg.siSo || 45)
        : (savedReg?.snapshotSoDoanVien || liveOrg.soDoanVien || liveOrg.siSo || 45);
      const denom = (savedRes?.tongMauSo > 0) ? savedRes.tongMauSo : ((savedReg?.tongMauSo > 0) ? savedReg.tongMauSo : defaultDenom);
      const regQty = savedReg ? (parseInt(savedReg.soLuong, 10) || 0) : 0;
      const initSoThamGia = savedRes?.soThamGia !== undefined ? savedRes.soThamGia : (act.cachTinhDiem === 'ty_le' && savedReg ? Math.min(denom, regQty) : undefined);
      const initPct = savedRes?.tyLePhanTram !== undefined
        ? savedRes.tyLePhanTram
        : (act.cachTinhDiem === 'ty_le' && initSoThamGia !== undefined && denom > 0
          ? Math.min(100, Number(((initSoThamGia / denom) * 100).toFixed(1)))
          : undefined);
      const initDiem = savedRes
        ? savedRes.diemCong
        : (savedReg
          ? (act.cachTinhDiem === 'ty_le' && initPct !== undefined
            ? Number(((act.diemCong || 0) * (initPct / 100)).toFixed(2))
            : act.diemCong)
          : 0.0);
      initMap[cls.id] = {
        lopId: cls.id,
        tenLop: cls.ten_lop,
        khoi: cls.khoi,
        gv: cls.gv,
        thamGia: savedRes ? Boolean(savedRes.thamGia) : Boolean(savedReg),
        giaiThuong: savedRes?.giaiThuong || 'KhongGiai',
        diemCong: initDiem,
        soThamGia: initSoThamGia,
        tongMauSo: savedRes?.tongMauSo || denom,
        tyLePhanTram: initPct,
        ghiChu: savedRes?.ghiChu || (allianceReg
          ? `Đội Liên minh (${(allianceReg.lienMinhTenLops || []).join(' – ')})`
          : (act.cachTinhDiem === 'ty_le' && initSoThamGia !== undefined ? `${initSoThamGia}/${denom} (${initPct}%)` : (savedReg?.ghiChu || '')))
      };
    });
    setResultFormMap(initMap);
    setResultFilterGrade('all');
    setResultMsg('');
    setShowResultModal(true);
  };

  // ADMIN: Lưu Kết quả & Kết chuyển điểm thi đua
  const handleSaveActivityResults = async () => {
    if (!resultActTarget) return;
    const actId = resultActTarget.id;

    // 1. Cập nhật state activityResults & đồng bộ Supabase
    const nextActivityResults = {
      ...activityResults,
      [actId]: resultFormMap
    };
    setActivityResults(nextActivityResults);
    syncStateToSupabase('activity_results', nextActivityResults);

    // 2. Tự động đồng bộ sang activityRegistrations cho các lớp có tham gia (lấy đúng sĩ số thật của lớp)
    const newRegsForAct = {};
    Object.values(resultFormMap).forEach(item => {
      if (item.thamGia) {
        const prevReg = activityRegistrations[actId]?.[item.lopId];
        const liveSiSo = getLiveClassOrg(item.lopId).siSo;
        const liveOrg = getLiveClassOrg(item.lopId);
        const realQty = (resultActTarget.cachTinhDiem === 'ty_le' && item.soThamGia !== undefined)
          ? item.soThamGia
          : ((prevReg && prevReg.thoiGian !== 'Cập nhật từ biên bản kết quả' && prevReg.soLuong)
            ? prevReg.soLuong
            : (liveSiSo > 0 ? liveSiSo : 45));
        const defaultDenom = (resultActTarget.mauSoTyLe === 'si_so')
          ? (liveOrg.siSo || 45)
          : (liveOrg.soDoanVien || liveOrg.siSo || 45);
        const savedDenom = item.tongMauSo || prevReg?.tongMauSo || defaultDenom;
        newRegsForAct[item.lopId] = {
          ...(prevReg || {}),
          lopId: item.lopId,
          tenLop: item.tenLop,
          soLuong: realQty,
          tongMauSo: savedDenom,
          snapshotSiSo: prevReg?.snapshotSiSo || liveOrg.siSo || 45,
          snapshotSoDoanVien: prevReg?.snapshotSoDoanVien || liveOrg.soDoanVien || liveOrg.siSo || 45,
          truongDoan: prevReg?.truongDoan || 'Bí thư Chi đoàn',
          sdt: prevReg?.sdt || '',
          thoiGian: prevReg?.thoiGian || 'Cập nhật từ biên bản kết quả',
          trangThai: 'hop_le',
          ghiChu: item.giaiThuong !== 'KhongGiai' ? `${item.giaiThuong} (+${item.diemCong}đ)` : (item.ghiChu || 'Hoàn thành tham gia')
        };
      }
    });

    setActivityRegistrations(prev => {
      const nextRegs = {
        ...prev,
        [actId]: {
          ...(prev[actId] || {}),
          ...newRegsForAct
        }
      };
      syncStateToSupabase('activity_registrations', nextRegs);
      return nextRegs;
    });

    // 3. Tự động điều hướng điểm về đúng tiêu chí thi đua (dùng findCriterionByLink chuẩn xác, tránh khớp nhầm VI.6 -> I.6)
    const linkedCriterion = findCriterionByLink(resultActTarget.tieuChiLienKet);

    if (linkedCriterion && !linkedCriterion.ma.startsWith('VI.') && linkedCriterion.ma !== 'II.6') {
      // Tiêu chí cơ bản (100đ, trừ II.6 có công thức riêng): tính lại cho cả lớp tham gia lẫn lớp vừa bị bỏ tick
      const nextReview = { ...reviewScores };
      const touchedClassIds = new Set();

      Object.values(resultFormMap).forEach(item => {
        const classId = item.lopId;
        const curCell = nextReview[classId]?.[linkedCriterion.id];
        const isAutoCell = !curCell || String(curCell.ghiChu || '').trim().startsWith('✓ BCH nghiệm thu') || String(curCell.ghiChu || '').trim() === '';
        if (!isAutoCell) return; // Giữ nguyên ô BCH đã chấm tay

        let totalAccumulated = 0;
        const detailsList = [];

        // Quét toàn bộ hoạt động gắn chính xác tiêu chí này từ nextActivityResults
        activitiesList.forEach(actObj => {
          const matchedCrit = findCriterionByLink(actObj.tieuChiLienKet);
          if (matchedCrit && matchedCrit.id === linkedCriterion.id) {
            const res = nextActivityResults?.[actObj.id]?.[classId];
            if (res && res.thamGia) {
              const pts = parseFloat(res.diemCong) || 0;
              totalAccumulated += pts;
              detailsList.push(`${actObj.ten} (+${pts}đ)`);
            }
          }
        });

        const clsRev = { ...(nextReview[classId] || {}) };
        if (detailsList.length > 0) {
          const finalCapped = Math.min(linkedCriterion.diemMax, Number(totalAccumulated.toFixed(2)));
          clsRev[linkedCriterion.id] = {
            diem: finalCapped,
            ghiChu: `✓ BCH nghiệm thu (${detailsList.length} HĐ): ` + detailsList.join(' + ')
          };
          nextReview[classId] = clsRev;
          touchedClassIds.add(classId);
        } else if (curCell) {
          delete clsRev[linkedCriterion.id];
          nextReview[classId] = clsRev;
          touchedClassIds.add(classId);
        }
      });

      if (touchedClassIds.size > 0) {
        setReviewScores(nextReview);
        try {
          localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(nextReview));
          touchedClassIds.forEach(cid => {
            syncStateToSupabase(`review_cls_${cid}`, nextReview[cid]);
          });
        } catch(e) {}
      }
    }

    // 4. Đánh dấu hoạt động là 'da_tong_ket'
    setActivitiesList(prev => {
      const next = prev.map(a => a.id === actId ? { ...a, trangThai: 'da_tong_ket' } : a);
      syncStateToSupabase('activities_list', next);
      return next;
    });

    // 5. Lưu Supabase nếu có
    try {
      const records = Object.values(resultFormMap).filter(item => item.thamGia).map(item => ({
        hoat_dong_id: actId,
        lop_id: item.lopId,
        ten_lop: item.tenLop,
        xep_loai_giai: item.giaiThuong,
        diem_cong_thi_dua: parseFloat(item.diemCong) || 0,
        nhan_xet_bch: item.ghiChu,
        da_tich_hop_thi_dua: true
      }));
      if (records.length > 0) {
        await supabase.from('ket_qua_hoat_dong').upsert(records);
      }
    } catch (e) {}

    const routingNote = linkedCriterion && !linkedCriterion.ma.startsWith('VI.')
      ? `Đã tự động kết chuyển điểm vào Tiêu chí ${linkedCriterion.ma} (${linkedCriterion.ten}) thuộc 100 điểm cơ bản!`
      : `Đã kết chuyển điểm thưởng phong trào thành công!`;

    setResultMsg(`✓ Đã lưu kết quả! ${routingNote}`);
    setTimeout(() => {
      setShowResultModal(false);
      setResultMsg('');
    }, 2000);
  };

    // Quản lý 20 Câu lạc bộ & Điểm cộng VI.4
  const [currentClb, setCurrentClb] = useState(null);
  
  // =========================================================================
  // STATE & HELPERS: QUẢN LÝ ĐIỂM KỶ LUẬT TUẦN & ĐIỂM HỌC TẬP (BAN QLHS)
  // Thẩm quyền độc quyền: Trợ lý thanh niên (vaiTro === 'tro_ly')
  // =========================================================================
  const [disciplineWeeklyScores, setDisciplineWeeklyScores] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_discipline_weekly_scores_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return {};
  });

    // Trạng thái Công bố Điểm Toàn Diện (Kỷ luật x3 + Học tập x3 + Phong trào x1) do Trợ lý thanh niên quyết định
  const [isDisciplinePublished, setIsDisciplinePublished] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_is_discipline_published_2026_2027');
      if (saved !== null) return JSON.parse(saved);
    } catch(e) {}
    return false; // Mặc định khóa để các lớp không xác định sai kết quả khi đang chấm
  });

  // Modal đổi GVCN
  const [showEditGvcnModal, setShowEditGvcnModal] = useState(false);
  const [editGvcnForm, setEditGvcnForm] = useState({ classId: 1, tenLop: '10A1', gvCu: '', gvMoi: '', sdtGv: '', lyDo: '' });

  const [academicSemesterScores, setAcademicSemesterScores] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_academic_semester_scores_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return { HK1: {}, HK2: {}, notesHK1: {}, notesHK2: {} };
  });

  const [selectedDisciplineWeek, setSelectedDisciplineWeek] = useState('HK1-T01');
  const [disciplineSubTab, setDisciplineSubTab] = useState('discipline'); // 'discipline' | 'academic' | 'summary'
  const [disciplineFilterGrade, setDisciplineFilterGrade] = useState('all');
  const [academicTargetSemester, setAcademicTargetSemester] = useState('HK1'); // 'HK1' | 'HK2'
  const [leaderboardPeriod, setLeaderboardPeriod] = useState('HK1'); // 'HK1' | 'HK2' | 'CANAM'
  const [leaderboardMode, setLeaderboardMode] = useState('comprehensive'); // 'comprehensive' | 'movement' | 'discipline' | 'academic'

  // Helper tính Điểm Kỷ luật Trung bình của lớp trong một học kỳ (Tự động bỏ qua các tuần nghỉ/không chấm)
  const getClassDisciplineStats = (classId, semester = 'HK1') => {
    const weeksOfSemester = ACADEMIC_WEEKS_2026_2027.filter(w => w.hocKy === semester && !w.isHoliday && !w.isBuffer);
    let totalScore = 0;
    let countedWeeks = 0;
    const weekDetails = [];

    weeksOfSemester.forEach(w => {
      const wData = disciplineWeeklyScores[w.id];
      if (wData && wData.isSkipped) {
        // Tuần bỏ qua không chấm
        return;
      }
      if (wData && wData.scores && wData.scores[classId] !== undefined && wData.scores[classId] !== null && wData.scores[classId] !== '') {
        const val = parseFloat(wData.scores[classId]);
        if (!isNaN(val)) {
          totalScore += val;
          countedWeeks += 1;
          weekDetails.push({ weekId: w.id, weekTen: w.ten, score: val, ghiChu: wData.ghiChu?.[classId] || '' });
        }
      }
    });

    const hasData = countedWeeks > 0;
    const average = hasData ? parseFloat((totalScore / countedWeeks).toFixed(1)) : null;
    return {
      hasData,
      average,
      countedWeeks,
      totalWeeks: weeksOfSemester.length,
      weekDetails
    };
  };

  // Helper tính Điểm Kỷ luật Cả năm = (HK1 + HK2 * 2) / 3 (Chỉ tính khi có đủ dữ liệu HK1 và HK2)
  const getClassDisciplineYearStats = (classId) => {
    const stHK1 = getClassDisciplineStats(classId, 'HK1');
    const stHK2 = getClassDisciplineStats(classId, 'HK2');
    const hasYearData = stHK1.hasData && stHK2.hasData;
    const yearAvg = hasYearData ? parseFloat(((stHK1.average + stHK2.average * 2) / 3).toFixed(1)) : null;
    return {
      hasYearData,
      yearAvg,
      avgHK1: stHK1.average,
      avgHK2: stHK2.average,
      totalCounted: stHK1.countedWeeks + stHK2.countedWeeks
    };
  };

  // Tự động tổng hợp và CỘNG DỒN điểm của tất cả hoạt động thuộc các tiêu chí cơ bản (Mục I - V) cho từng lớp
  const classBaseCriteriaActivityStats = useMemo(() => {
    const map = {};
    DEFAULT_CLASSES.forEach(cls => {
      map[cls.id] = {};
    });

    Object.keys(activityResults).forEach(actId => {
      const actObj = activitiesList.find(a => String(a.id) === String(actId));
      if (!actObj || !actObj.tieuChiLienKet) return;

      const linkedCrit = findCriterionByLink(actObj.tieuChiLienKet);
      if (!linkedCrit || linkedCrit.ma.startsWith('VI.')) return;

      const resForAct = activityResults[actId];
      if (resForAct && typeof resForAct === 'object') {
        Object.keys(resForAct).forEach(classId => {
          const item = resForAct[classId];
          if (item && item.thamGia) {
            const pts = parseFloat(item.diemCong) || 0;
            const cid = item.lopId;
            if (!map[cid]) map[cid] = {};
            if (!map[cid][linkedCrit.id]) {
              map[cid][linkedCrit.id] = {
                totalPoints: 0,
                cappedPoints: 0,
                criterion: linkedCrit,
                details: []
              };
            }
            map[cid][linkedCrit.id].totalPoints += pts;
            map[cid][linkedCrit.id].cappedPoints = Math.min(linkedCrit.diemMax, map[cid][linkedCrit.id].totalPoints);
            map[cid][linkedCrit.id].details.push({
              actTen: actObj.ten,
              pts: pts,
              giaiThuong: item.giaiThuong
            });
          }
        });
      }
    });

    return map;
  }, [activityResults, activitiesList]);

  // CÔNG THỨC CHUẨN XẾP HẠNG THI ĐUA TOÀN DIỆN CỦA TRƯỜNG THPT NGUYỄN CÔNG TRỨ:
  // - Điểm toàn diện HK = (Điểm Trật tự Kỷ luật x 3 + Điểm Học tập x 3 + Điểm phong trào) / 7
  // - Điểm thi đua toàn diện cả năm = (Điểm HK1 + Điểm HK2 x 2) / 3
  const getComprehensiveEmulationData = (cls, period = 'HK1') => {
    const kyLuatStatsHK1 = getClassDisciplineStats(cls.id, 'HK1');
    const kyLuatStatsHK2 = getClassDisciplineStats(cls.id, 'HK2');
    const rawHt1 = academicSemesterScores.HK1?.[cls.id];
    const rawHt2 = academicSemesterScores.HK2?.[cls.id];
    const hocTapHK1 = (rawHt1 !== undefined && rawHt1 !== null && rawHt1 !== '' && !isNaN(parseFloat(rawHt1))) ? parseFloat(rawHt1) : null;
    const hocTapHK2 = (rawHt2 !== undefined && rawHt2 !== null && rawHt2 !== '' && !isNaN(parseFloat(rawHt2))) ? parseFloat(rawHt2) : null;

    const movementData = getClassEmulationData(cls, 0, '2026-2027');
    const parsedMove = parseFloat(movementData.officialScore);
    const hasPhongTrao = movementData.hasEvaluated && !isNaN(parsedMove);
    const phongTraoHK1 = hasPhongTrao ? parsedMove : null;
    const phongTraoHK2 = (kyLuatStatsHK2.hasData || hocTapHK2 !== null) && hasPhongTrao ? parsedMove : null;

    const toanDienHK1 = (kyLuatStatsHK1.hasData && hocTapHK1 !== null)
      ? parseFloat(((kyLuatStatsHK1.average * 3 + hocTapHK1 * 3 + (phongTraoHK1 || 0)) / 7).toFixed(3))
      : null;
    const toanDienHK2 = (kyLuatStatsHK2.hasData && hocTapHK2 !== null)
      ? parseFloat(((kyLuatStatsHK2.average * 3 + hocTapHK2 * 3 + (phongTraoHK2 || 0)) / 7).toFixed(3))
      : null;
    const hasCaNam = toanDienHK1 !== null && toanDienHK2 !== null;
    const toanDienCaNam = hasCaNam ? parseFloat(((toanDienHK1 + toanDienHK2 * 2) / 3).toFixed(3)) : null;

    const kyLuatAvgCaNam = (kyLuatStatsHK1.hasData && kyLuatStatsHK2.hasData)
      ? parseFloat(((kyLuatStatsHK1.average + kyLuatStatsHK2.average * 2) / 3).toFixed(1))
      : null;
    const hocTapAvgCaNam = (hocTapHK1 !== null && hocTapHK2 !== null)
      ? parseFloat(((hocTapHK1 + hocTapHK2 * 2) / 3).toFixed(1))
      : null;
    const phongTraoAvgCaNam = (hasCaNam && phongTraoHK1 !== null && phongTraoHK2 !== null)
      ? parseFloat(((phongTraoHK1 + phongTraoHK2 * 2) / 3).toFixed(1))
      : null;

    let activeScore = toanDienHK1;
    let activeKyLuat = kyLuatStatsHK1.average;
    let activeHocTap = hocTapHK1;
    let activePhongTrao = phongTraoHK1;

    if (period === 'HK2') {
      activeScore = toanDienHK2;
      activeKyLuat = kyLuatStatsHK2.average;
      activeHocTap = hocTapHK2;
      activePhongTrao = phongTraoHK2;
    } else if (period === 'CANAM') {
      activeScore = toanDienCaNam;
      activeKyLuat = kyLuatAvgCaNam;
      activeHocTap = hocTapAvgCaNam;
      activePhongTrao = phongTraoAvgCaNam;
    }

    let xepLoai = period === 'CANAM' ? 'Chưa đủ dữ liệu HK2' : (period === 'HK2' ? 'Chưa có dữ liệu HK2' : 'Chưa đủ dữ liệu');
    if (activeScore !== null && activeKyLuat !== null) {
      if (activeScore >= 95.0 && activeKyLuat >= 90.0) xepLoai = 'Xuất sắc toàn diện';
      else if (activeScore >= 90.0) xepLoai = 'Chi đoàn Vững mạnh xuất sắc';
      else if (activeScore >= 80.0) xepLoai = 'Chi đoàn Tiên tiến';
      else xepLoai = 'Khá';
    }

    return {
      period,
      hasScore: activeScore !== null,
      kyLuat: activeKyLuat !== null ? activeKyLuat.toFixed(1) : '—',
      hocTap: activeHocTap !== null ? activeHocTap.toFixed(1) : '—',
      phongTrao: activePhongTrao !== null ? activePhongTrao.toFixed(1) : '—',
      finalScore: activeScore !== null ? activeScore.toFixed(3) : '—',
      toanDienHK1: toanDienHK1 !== null ? toanDienHK1.toFixed(3) : '—',
      toanDienHK2: toanDienHK2 !== null ? toanDienHK2.toFixed(3) : '—',
      toanDienCaNam: toanDienCaNam !== null ? toanDienCaNam.toFixed(3) : '—',
      countedWeeks: period === 'HK2' ? kyLuatStatsHK2.countedWeeks : (period === 'CANAM' ? (kyLuatStatsHK1.countedWeeks + kyLuatStatsHK2.countedWeeks) : kyLuatStatsHK1.countedWeeks),
      totalWeeks: period === 'HK2' ? kyLuatStatsHK2.totalWeeks : (period === 'CANAM' ? (kyLuatStatsHK1.totalWeeks + kyLuatStatsHK2.totalWeeks) : kyLuatStatsHK1.totalWeeks),
      xepLoai,
      bchName: movementData.bchName
    };
  };

  const [clbList, setClbList] = useState(() => {
    let savedClbs = null;
    try {
      const saved = localStorage.getItem('nct_clb_details_master_data') || localStorage.getItem('nct_clb_details_2026_2027');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          savedClbs = parsed;
        }
      }
    } catch (e) {}

    if (!savedClbs) return DEFAULT_CLB_DETAILS;

    const merged = DEFAULT_CLB_DETAILS.map(defClb => {
      const userClb = savedClbs.find(s => s.id === defClb.id || s.ma === defClb.ma);
      if (!userClb) return defClb;
      return {
        ...defClb,
        ...userClb,
        id: defClb.id,
        ma: defClb.ma,
        ten: userClb.ten || defClb.ten,
        linhVuc: userClb.linhVuc || defClb.linhVuc,
        username: userClb.username || defClb.username,
        matKhau: userClb.matKhau || defClb.matKhau,
        bcnMembers: Array.isArray(userClb.bcnMembers) ? userClb.bcnMembers : []
      };
    });

    const customClbs = savedClbs.filter(s => s.id > 20 || !DEFAULT_CLB_DETAILS.some(d => d.id === s.id));
    return [...merged, ...customClbs];
  });
  // Cấu hình Lệnh nghỉ sinh hoạt 20 CLB toàn trường do Admin / Đoàn trường thiết lập
  const [clbGlobalSuspension, setClbGlobalSuspension] = useState(() => {
    try {
      const local = localStorage.getItem('nct_clb_global_suspension') || localStorage.getItem('nct_clb_suspension_2026_2027');
      if (local) {
        const parsed = JSON.parse(local);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch(e){}
    return {
      isSuspended: false,
      lyDo: 'Toàn trường tập trung hoạt động chung / Nghỉ thi học kỳ',
      thoiGianApDung: 'Tuần này',
      ghiChu: 'Theo chỉ đạo của Ban Giám hiệu và Đoàn trường',
      suspendedWeeks: []
    };
  });
  const [clbMembers, setClbMembers] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_clb_members_2026_2027');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return DEFAULT_CLB_MEMBERS;
  });
  const [clbSessions, setClbSessions] = useState(() => {
    const local = localStorage.getItem('nct_clb_sessions_2026_2027');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return DEFAULT_CLB_SESSIONS;
  });
  const [clbSubTab, setClbSubTab] = useState('info'); // 'members' | 'sessions' | 'quality'
  const [adminSelectedClbId, setAdminSelectedClbId] = useState(1);
  const [clbViewingId, setClbViewingId] = useState(null); // Cho phép CLB bấm xem tham khảo CLB khác
  const [clbAuthMode, setClbAuthMode] = useState('login'); // 'login' | 'register'
  const [clbSelectedId, setClbSelectedId] = useState('1');
  const [clbLoginPass, setClbLoginPass] = useState('');
  const [clbMemberSearch, setClbMemberSearch] = useState('');
  const [clbMemberRoleFilter, setClbMemberRoleFilter] = useState('all');
  const [showClbClassBreakdown, setShowClbClassBreakdown] = useState(false);
  const [clbRegData, setClbRegData] = useState({
    clbId: '1',
    email: '',
    sdt: '',
    matKhau: '',
    xacNhanMatKhau: ''
  });
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);

  // =========================================================================
  // DANH SÁCH HỌC SINH TOÀN TRƯỜNG (58 LỚP) — NẠP TỪ CSV UTF-8 & ĐỒNG BỘ
  // =========================================================================
  const [masterStudents, setMasterStudents] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_master_students_2026_2027');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });
  const [showTransferStudentModal, setShowTransferStudentModal] = useState(false);
  const [transferStudentTarget, setTransferStudentTarget] = useState(null);
  const [transferTargetClassId, setTransferTargetClassId] = useState(1);
  const [studentFilterGrade, setStudentFilterGrade] = useState('all');
  const [studentFilterClass, setStudentFilterClass] = useState('all');
  const [studentSearchQuery, setStudentSearchQuery] = useState('');
  const [newSingleStudentForm, setNewSingleStudentForm] = useState({ maHs: '', hoTen: '', ngaySinh: '', lopId: 1, laDoanVien: false });
  const [showTickDoanVienModal, setShowTickDoanVienModal] = useState(false);
  const [tickDoanVienTargetClassId, setTickDoanVienTargetClassId] = useState(null);
  const [isSyncingStudentsCloud, setIsSyncingStudentsCloud] = useState(false);
  const [isLoadingClassStudents, setIsLoadingClassStudents] = useState(false);
  const [tickDvSearch, setTickDvSearch] = useState('');
  const [showPickMasterMemberModal, setShowPickMasterMemberModal] = useState(false);
  const [pickMemberClassFilter, setPickMemberClassFilter] = useState('all');
  const [pickMemberSearch, setPickMemberSearch] = useState('');
  const [pickMemberSelectedIds, setPickMemberSelectedIds] = useState([]);
  const [pickMemberNongCot, setPickMemberNongCot] = useState(true);
  const [newMemberForm, setNewMemberForm] = useState({
    hoTen: '',
    lopId: '1',
    vaiTro: 'Thành viên nòng cốt',
    laNongCot: true
  });
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);
  const [newSessionForm, setNewSessionForm] = useState({
    tuanThu: 'Tuần 01',
    ngay: new Date().toISOString().slice(0, 10),
    loaiLich: 'sinh_hoat', // 'sinh_hoat' | 'nghi_sinh_hoat'
    nhapBoSung: false,
    gioBatDau: '15:30',
    gioKetThuc: '17:00',
    diaDiem: '',
    noiDung: '',
    lyDoNghi: 'Ôn thi tập trung / Kiểm tra học kỳ',
    coMat: '',
    tongSo: '',
    danhGia: '',
    linkMinhChung: ''
  });
  const [showReportSessionModal, setShowReportSessionModal] = useState(false);
  const [reportSessionTarget, setReportSessionTarget] = useState(null);
  const [reportSessionForm, setReportSessionForm] = useState({
    coMat: 24,
    tongSo: 26,
    linkMinhChung: '',
    danhGia: ''
  });

  const [userRole, setUserRole] = useState(null); // null, 'chidoan', 'admin', 'clb'

  const activeClubTarget = useMemo(() => {
    const targetId = userRole === 'clb' 
      ? (clbViewingId || currentClb?.id || 1) 
      : adminSelectedClbId;
    return clbList.find(c => c.id === targetId) || clbList[0];
  }, [userRole, currentClb, clbViewingId, adminSelectedClbId, clbList]);
  const [currentClass, setCurrentClass] = useState(null);
  const [bchProfile, setBchProfile] = useState(null);
  const [reviewClassId, setReviewClassId] = useState(null);
  const [reviewScores, setReviewScores] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_review_scores_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });

  // Hồ sơ tổ chức Chi đoàn (Sĩ số, Số lượng Đoàn viên, BCH Chi đoàn lớp)
  const [classOrgData, setClassOrgData] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_class_org_data_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    const initial = {};
    DEFAULT_CLASSES.forEach(c => {
      initial[c.id] = {
        siSo: 45,
        soDoanVien: c.khoi === 12 ? 44 : (c.khoi === 11 ? 41 : 38),
        biThu: `Bí thư ${c.ten_lop}`,
        sdtBiThu: '0901.234.567',
        emailBiThu: `bithu.${c.ten_lop.toLowerCase()}@thptnct.edu.vn`,
        phoBiThu: `Phó Bí thư ${c.ten_lop}`,
        sdtPhoBiThu: '0901.234.568',
        uyVienBCH: `Ủy viên BCH ${c.ten_lop}`,
        sdtUyVien: '0901.234.569'
      };
    });
    return initial;
  });

  const [showClassOrgModal, setShowClassOrgModal] = useState(false);
  const [classOrgForm, setClassOrgForm] = useState({
    lopId: 1,
    siSo: 45,
    soDoanVien: 42,
    biThu: '',
    sdtBiThu: '',
    emailBiThu: '',
    phoBiThu: '',
    sdtPhoBiThu: '',
    uyVienBCH: '',
    sdtUyVien: ''
  });

  // Danh sách Đoàn viên ưu tú được Chi đoàn đề cử (Lưu thật + đồng bộ Supabase)
  const [dvUuTuList, setDvUuTuList] = useState(() => {
    try {
      const local = localStorage.getItem('nct_dv_uu_tu_list_2026_2027');
      if (local) return JSON.parse(local);
    } catch (e) {}
    return [];
  });

  // Phân hệ Đợt Đề Cử & Nộp Danh Sách (Cảm tình Đoàn, Quà Tết, Học bổng, Mẫu Tự Do cột động)
  // v121: Phân hệ Hội họp & Điểm danh QR đa chế độ
  const [qrScanSessionId, setQrScanSessionId] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('qr') || '';
    } catch (e) {
      return '';
    }
  });
  const [qrSessions, setQrSessions] = useState(() => {
    try {
      const local = localStorage.getItem('nct_qr_sessions_2026_2027');
      if (local) return JSON.parse(local);
    } catch (e) {}
    return [];
  });
  const [qrRecords, setQrRecords] = useState(() => {
    try {
      const local = localStorage.getItem('nct_qr_records_2026_2027');
      if (local) return JSON.parse(local);
    } catch (e) {}
    return [];
  });
  const [qrDedicatedTableReady, setQrDedicatedTableReady] = useState(null);

  const fetchQrDedicatedRecords = async () => {
    const ready = await checkQrTableReady();
    setQrDedicatedTableReady(ready);
    if (!ready) return false;
    const rows = await fetchTablePaginated('diem_danh_qr', '*', {}, 'thoi_gian_vao', false);
    if (Array.isArray(rows) && rows.length > 0) {
      const mapped = rows.map(mapQrRowFromDb);
      setQrRecords(prev => {
        const map = new Map();
        mapped.forEach(r => map.set(String(r.id), r));
        const merged = Array.from(map.values());
        try { localStorage.setItem('nct_qr_records_2026_2027', JSON.stringify(merged)); } catch (e) {}
        return merged;
      });
    }
    return true;
  };

  const [nominationCampaigns, setNominationCampaigns] = useState(() => {
    try {
      const local = localStorage.getItem('nct_nomination_campaigns_2026_2027');
      if (local) return JSON.parse(local);
    } catch (e) {}
    return [];
  });
  const [nominationEntries, setNominationEntries] = useState(() => {
    try {
      const local = localStorage.getItem('nct_nomination_entries_2026_2027');
      if (local) return JSON.parse(local);
    } catch (e) {}
    return [];
  });

  const handleSaveNominationCampaign = (campaignObj) => {
    if (!campaignObj || !String(campaignObj.ten || '').trim()) return;
    setNominationCampaigns(prev => {
      const exists = prev.some(c => String(c.id) === String(campaignObj.id));
      const next = exists
        ? prev.map(c => String(c.id) === String(campaignObj.id) ? campaignObj : c)
        : [{ ...campaignObj, id: campaignObj.id || Date.now(), namHoc: campaignObj.namHoc || selectedAcademicYear, ngayTao: new Date().toISOString().slice(0, 10) }, ...prev];
      try { localStorage.setItem('nct_nomination_campaigns_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('nomination_campaigns', next);
      return next;
    });
  };

  const handleDeleteNominationCampaign = (campaignId) => {
    setNominationCampaigns(prev => {
      const next = prev.filter(c => String(c.id) !== String(campaignId));
      try { localStorage.setItem('nct_nomination_campaigns_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('nomination_campaigns', next);
      return next;
    });
    setNominationEntries(prev => {
      const next = prev.filter(e => String(e.campaignId) !== String(campaignId));
      try { localStorage.setItem('nct_nomination_entries_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('nomination_entries', next);
      return next;
    });
  };

  const handleSubmitNominationEntries = (campaignId, newItems) => {
    if (!Array.isArray(newItems) || newItems.length === 0) return;
    setNominationEntries(prev => {
      const next = [...newItems, ...prev];
      try { localStorage.setItem('nct_nomination_entries_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('nomination_entries', next);
      return next;
    });
  };

  const handleAuditNominationEntry = (entryId, nextStatus, ghiChuAdmin = '') => {
    setNominationEntries(prev => {
      const next = prev.map(e => String(e.id) === String(entryId)
        ? { ...e, trangThai: nextStatus, ghiChuAdmin: ghiChuAdmin !== undefined ? ghiChuAdmin : (e.ghiChuAdmin || ''), ngayDuyet: new Date().toLocaleDateString('vi-VN') }
        : e
      );
      try { localStorage.setItem('nct_nomination_entries_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('nomination_entries', next);
      return next;
    });
  };

  const handleDeleteNominationEntry = (entryId) => {
    setNominationEntries(prev => {
      const next = prev.filter(e => String(e.id) !== String(entryId));
      try { localStorage.setItem('nct_nomination_entries_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('nomination_entries', next);
      return next;
    });
  };

  const handleAdmitDoanVienFromCampaign = async (campaignId) => {
    const approved = nominationEntries.filter(e => String(e.campaignId) === String(campaignId) && e.trangThai === 'da_duyet');
    if (approved.length === 0) {
      alert('Chưa có học sinh nào ở trạng thái ĐÃ DUYỆT trong đợt này!');
      return;
    }
    const approvedIds = new Set(approved.map(e => String(e.studentId)).filter(Boolean));
    const approvedNames = new Set(approved.map(e => `${e.lopId}_${String(e.hoTen || '').trim().toLowerCase()}`));
    let updatedCount = 0;
    const nextStudents = (masterStudents || []).map(stu => {
      const matchId = approvedIds.has(String(stu.id));
      const matchName = approvedNames.has(`${stu.lopId}_${String(stu.hoTen || '').trim().toLowerCase()}`);
      if ((matchId || matchName) && !stu.laDoanVien) {
        updatedCount++;
        return { ...stu, laDoanVien: true, ngayVaoDoan: stu.ngayVaoDoan || new Date().toISOString().slice(0, 10) };
      }
      return stu;
    });
    if (updatedCount > 0) {
      setMasterStudents(nextStudents);
      try { localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(nextStudents)); } catch (e) {}
      await syncStateToSupabase('master_students', nextStudents);
      alert(`✓ Đã kết nạp Đoàn viên chính thức cho ${updatedCount} học sinh trên Danh sách trường và đồng bộ tỷ lệ Mục IV.3!`);
    } else {
      alert('Tất cả học sinh được duyệt trong đợt này đã là Đoàn viên trong danh sách lớp.');
    }
  };

  // Helper ánh xạ & đồng bộ trực tiếp bảng vinh_danh_hoc_sinh (Supabase)
  const mapRowToHonored = (row) => {
    const extra = (row.chi_tiet && typeof row.chi_tiet === 'object') ? row.chi_tiet : {};
    return {
      ...extra,
      id: row.id,
      thang: row.thang || extra.thang || 12,
      namHoc: row.nam_hoc || extra.namHoc || '2026-2027',
      lopId: row.lop_id ?? extra.lopId,
      tenLop: row.ten_lop || extra.tenLop || '',
      khoi: row.khoi ?? extra.khoi ?? 10,
      hoTen: row.ho_ten || extra.hoTen || '',
      maHs: extra.maHs || '',
      gioiTinh: row.gioi_tinh || extra.gioiTinh || 'Nam',
      ngaySinh: row.ngay_sinh || extra.ngaySinh || '',
      ngayVaoDoan: row.ngay_vao_doan || extra.ngayVaoDoan || '',
      danhMuc: row.danh_muc || extra.danhMuc || 'toan_dien',
      danhMucTen: row.danh_muc_ten || extra.danhMucTen || '',
      thanhTich: row.thanh_tich || extra.thanhTich || '',
      ngayNop: extra.ngayNop || (row.created_at ? String(row.created_at).slice(0, 10) : '')
    };
  };

  const mapRowToHs3tot = (row) => {
    const extra = (row.chi_tiet && typeof row.chi_tiet === 'object') ? row.chi_tiet : {};
    return {
      ...extra,
      id: row.id,
      namHoc: row.nam_hoc || extra.namHoc || '2026-2027',
      lopId: row.lop_id ?? extra.lopId,
      tenLop: row.ten_lop || extra.tenLop || '',
      khoi: row.khoi ?? extra.khoi ?? 10,
      hoTen: row.ho_ten || extra.hoTen || '',
      gioiTinh: row.gioi_tinh || extra.gioiTinh || 'Nam',
      ngaySinh: row.ngay_sinh || extra.ngaySinh || '',
      ngayVaoDoan: row.ngay_vao_doan || extra.ngayVaoDoan || '',
      tomTatThanhTich: row.thanh_tich || extra.tomTatThanhTich || '',
      trangThai: row.trang_thai || extra.trangThai || 'cho_tham_dinh'
    };
  };

  const mapRowToDvUuTu = (row) => {
    const extra = (row.chi_tiet && typeof row.chi_tiet === 'object') ? row.chi_tiet : {};
    return {
      id: row.id,
      lopId: row.lop_id ?? extra.lopId,
      tenLop: row.ten_lop || extra.tenLop || '',
      khoi: row.khoi ?? extra.khoi ?? 10,
      hoTen: row.ho_ten || extra.hoTen || '',
      thanhTich: row.thanh_tich || extra.thanhTich || '',
      xepLoaiDv: extra.xepLoaiDv || 'Xuất sắc',
      ngayDeCu: extra.ngayDeCu || (row.created_at ? new Date(row.created_at).toLocaleDateString('vi-VN') : ''),
      namHoc: row.nam_hoc || extra.namHoc || '2026-2027'
    };
  };

  const fetchVinhDanhFromSupabase = async () => {
    try {
      const data = await fetchTablePaginated('vinh_danh_hoc_sinh', '*', {}, 'id', false);
      if (!Array.isArray(data) || data.length === 0) return;
      const honoredRows = [];
      const hs3totRows = [];
      const dvRows = [];
      data.forEach(row => {
        if (row.danh_muc === 'hs3tot') hs3totRows.push(mapRowToHs3tot(row));
        else if (row.danh_muc === 'dv_uu_tu') dvRows.push(mapRowToDvUuTu(row));
        else honoredRows.push(mapRowToHonored(row));
      });
      setHonoredStudents(honoredRows);
      try { localStorage.setItem('nct_honored_students_2026_2027', JSON.stringify(honoredRows)); } catch (e) {}
      setHs3totList(hs3totRows);
      try { localStorage.setItem('nct_hs3tot_list_2026_2027', JSON.stringify(hs3totRows)); } catch (e) {}
      setDvUuTuList(dvRows);
      try { localStorage.setItem('nct_dv_uu_tu_list_2026_2027', JSON.stringify(dvRows)); } catch (e) {}
    } catch (e) {}
  };

  const upsertVinhDanhRows = async (rows) => {
    try {
      const { error } = await supabase.from('vinh_danh_hoc_sinh').upsert(rows, { onConflict: 'id' });
      if (error) return { ok: false, error: error.message || 'Lỗi ghi bảng vinh_danh_hoc_sinh' };
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || 'Không thể kết nối CSDL' };
    }
  };

  const deleteVinhDanhRow = async (id) => {
    try {
      const { error } = await supabase.from('vinh_danh_hoc_sinh').delete().eq('id', id).select('id');
      if (error) return { ok: false, error: error.message || 'Lỗi xóa trên CSDL' };
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || 'Không thể kết nối CSDL' };
    }
  };

  const handleAddDvUuTu = async (items) => {
    if (!Array.isArray(items) || items.length === 0) return;
    const targetCls = currentClass || DEFAULT_CLASSES[0];
    const nowStr = new Date().toLocaleDateString('vi-VN');
    const newRecords = items.map((it, idx) => ({
      id: Date.now() + idx + Math.floor(Math.random() * 1000),
      lopId: it.lopId || targetCls.id,
      tenLop: it.tenLop || targetCls.ten_lop,
      khoi: it.khoi || targetCls.khoi,
      hoTen: String(it.hoTen || '').trim(),
      thanhTich: String(it.thanhTich || '').trim(),
      xepLoaiDv: it.xepLoaiDv || 'Xuất sắc',
      ngayDeCu: nowStr,
      namHoc: selectedAcademicYear
    })).filter(r => r.hoTen);

    if (newRecords.length === 0) return;
    setDvUuTuList(prev => {
      const next = [...newRecords, ...prev];
      try { localStorage.setItem('nct_dv_uu_tu_list_2026_2027', JSON.stringify(next)); } catch (e) {}
      return next;
    });
    const dbRows = newRecords.map(r => ({
      id: r.id,
      thang: null,
      nam_hoc: r.namHoc || '2026-2027',
      lop_id: r.lopId,
      ten_lop: r.tenLop,
      khoi: r.khoi,
      ho_ten: r.hoTen,
      gioi_tinh: null,
      ngay_sinh: null,
      ngay_vao_doan: null,
      danh_muc: 'dv_uu_tu',
      danh_muc_ten: 'Đoàn viên ưu tú',
      thanh_tich: r.thanhTich,
      trang_thai: 'da_de_cu',
      chi_tiet: { xepLoaiDv: r.xepLoaiDv, ngayDeCu: r.ngayDeCu }
    }));
    const res = await upsertVinhDanhRows(dbRows);
    if (!res.ok) {
      alert(`⚠️ Đã lưu tạm trên máy này, NHƯNG CHƯA đồng bộ được lên bảng vinh_danh_hoc_sinh trên CSDL (${res.error}).`);
    }
  };

  const handleDeleteDvUuTu = async (id) => {
    setDvUuTuList(prev => {
      const next = prev.filter(x => x.id !== id);
      try { localStorage.setItem('nct_dv_uu_tu_list_2026_2027', JSON.stringify(next)); } catch (e) {}
      return next;
    });
    const delRes = await deleteVinhDanhRow(id);
    if (!delRes.ok) {
      alert(`⚠️ Đã xóa khỏi màn hình, nhưng chưa xóa được trên CSDL (${delRes.error}).`);
    }
  };

  // Danh sách Đoàn viên ưu tú được giới thiệu học Lớp bồi dưỡng nhận thức về Đảng
  const [partyNomineesList, setPartyNomineesList] = useState(() => {
    try {
      const local = localStorage.getItem('nct_party_nominees_2026_2027');
      if (local) {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed)) {
          // v121: Loại bỏ 3 dữ liệu mẫu giả cũ nếu còn tồn tại
          return parsed.filter(p => !(
            (p.id === 1 && p.hoTen === 'Nguyễn Văn An' && p.tenLop === '12A1') ||
            (p.id === 2 && p.hoTen === 'Trần Thị Bích' && p.tenLop === '11B6') ||
            (p.id === 3 && p.hoTen === 'Lê Hoàng Nam' && p.tenLop === '10A1')
          ));
        }
      }
    } catch (e) {}
    return [];
  });
  const [reviewSaveStatus, setReviewSaveStatus] = useState('');
  const [activeTab, setActiveTab] = useState('home'); // 'home', 'scores', 'clubs', 'nominate', 'leaderboard'
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginRoleTab, setLoginRoleTab] = useState('chidoan'); // 'chidoan' | 'admin'
  const [chidoanAuthMode, setChidoanAuthMode] = useState('login'); // 'login' | 'register'
  const [adminAuthMode, setAdminAuthMode] = useState('login'); // 'login' | 'register' (Cán bộ BCH tự khai báo & đặt pass)
  const [bchRegData, setBchRegData] = useState({
    username: 'troly.leminhtrong',
    email: '',
    sdt: '',
    matKhau: '',
    xacNhanMatKhau: ''
  });
  
  // Quản lý Nhật ký lưu vết chỉnh sửa điểm (Audit Logs) & Đơn phúc khảo (Appeals)
  
  // QUẢN LÝ VINH DANH HỌC SINH TIÊU BIỂU (HÀNG THÁNG & ĐỀ XUẤT CẤP TRƯỜNG)
  const [honoredStudents, setHonoredStudents] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_honored_students_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [...DEFAULT_HONORED_STUDENTS, ...DEFAULT_HONORED_STUDENTS_2025_2026];
  });
  const [nominateSubTab, setNominateSubTab] = useState('class_monthly'); // 'class_monthly' | 'school_ranking' | 'khen_thuong'
  const [honoredMonthFilter, setHonoredMonthFilter] = useState('all'); // 'all' | '9' .. '5'
  const [honoredCategoryFilter, setHonoredCategoryFilter] = useState('all');
  const [honoredGradeFilter, setHonoredGradeFilter] = useState('all');
  const [honoredSearch, setHonoredSearch] = useState('');
  const [adminSelectedClassHonored, setAdminSelectedClassHonored] = useState(1);
  const [showHonoredModal, setShowHonoredModal] = useState(false);
  const [honoredConfig, setHonoredConfig] = useState(() => {
    try {
      const local = localStorage.getItem('nct_honored_config_2026_2027');
      if (local) return { maxPerClassPerMonth: 1, minMonthsStandard: 2, minMonthsExcellent: 3, ...JSON.parse(local) };
    } catch (e) {}
    return { maxPerClassPerMonth: 1, minMonthsStandard: 2, minMonthsExcellent: 3 };
  });
  const [honoredSchoolApprovals, setHonoredSchoolApprovals] = useState(() => {
    try {
      const local = localStorage.getItem('nct_honored_school_approvals_2026_2027');
      if (local) return JSON.parse(local);
    } catch (e) {}
    return {};
  });
  const [honoredForm, setHonoredForm] = useState({
    id: null,
    thang: '12',
    namHoc: '2026-2027',
    lopId: '1',
    tenLop: '10A1',
    khoi: 10,
    hoTen: '',
    maHs: '',
    gioiTinh: 'Nam',
    ngaySinh: '',
    ngayVaoDoan: '',
    chuaVaoDoan: false,
    danhMuc: 'toan_dien',
    thanhTich: ''
  });
  const [honoredMsg, setHonoredMsg] = useState({ type: '', text: '' });


  // =========================================================================
  // STATE & LOGIC: DANH HIỆU "HỌC SINH 3 TỐT" CẤP TRƯỜNG
  // =========================================================================
  const [hs3totList, setHs3totList] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_hs3tot_list_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return DEFAULT_HS3TOT_APPLICATIONS;
  });
  const [hs3totConfig, setHs3totConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_hs3tot_config_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      moNhanHoSo: '',
      hanChotNopHoSo: '',
      khoaNopHoSo: false,
      tinhTuDongII1: true,
      diemDangKyMax: 2.0,
      diemHoSoMax: 2.0,
      yeuCauToiThieuDeCu: 1
    };
  });
  const [hs3totClassRegs, setHs3totClassRegs] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_hs3tot_class_regs_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });
  const [hs3totFilterGrade, setHs3totFilterGrade] = useState('all'); // 'all' | '10' | '11' | '12'
  const [hs3totFilterStatus, setHs3totFilterStatus] = useState('all'); // 'all' | 'cho_tham_dinh' | 'da_duyet' | 'yeu_cau_bo_sung' | 'chua_dat'
  const [hs3totSearch, setHs3totSearch] = useState('');
  const [showHs3totModal, setShowHs3totModal] = useState(false);
  const [showHs3totAuditModal, setShowHs3totAuditModal] = useState(false);
  const [selectedHs3totTarget, setSelectedHs3totTarget] = useState(null);
  
  const [hs3totAuditForm, setHs3totAuditForm] = useState({
    daoDucDuyet: true,
    hocTapDuyet: true,
    theLucDuyet: true,
    ketLuan: 'da_duyet',
    ghiChu: ''
  });

  const [hs3totNominateForm, setHs3totNominateForm] = useState({
    id: null,
    namHoc: '2026-2027',
    lopId: '1',
    tenLop: '10A1',
    khoi: 10,
    hoTen: '',
    gioiTinh: 'Nam',
    ngaySinh: '',
    ngayVaoDoan: '',
    doanVienXuatSac: true,
    hanhKiem: 'Tốt',
    viPham: false,
    diemToan: '',
    diemVan: '',
    diemAnh: '',
    hocLuc: 'Tốt',
    giaiCuocThi: '',
    linkMinhChungCuocThi: '',
    tieuChiBoSungDaoDuc: '',
    linkMinhChungDaoDuc: '',
    giaiHocTap: '',
    linkMinhChungHocTap: '',
    theLucDat: true,
    tieuChiBoSungTheLuc: '',
    linkMinhChungTheLuc: '',
    tomTatThanhTich: ''
  });

  // Hàm tự động sàng lọc & đối soát 3 nhóm tiêu chuẩn theo quy định của trường
  const checkHs3totEligibility = (app) => {
    if (!app) return { isDaoDuc: false, isHocTap: false, isTheLuc: false, isEligible: false, missingReasons: [] };
    const missingReasons = [];
    
    // 1. Tiêu chuẩn Đạo đức tốt
    const isHanhKiem = app.hanhKiem === 'Tốt';
    if (!isHanhKiem) missingReasons.push('Hạnh kiểm cả năm chưa đạt loại Tốt');
    
    const isDoanVien = Boolean(app.doanVienXuatSac);
    if (!isDoanVien) missingReasons.push('Đoàn viên chưa xếp loại Hoàn thành xuất sắc nhiệm vụ');

    const isKhongViPham = !app.viPham;
    if (!isKhongViPham) missingReasons.push('Có vi phạm nội quy/quy chế nhà trường');

    const hasGiaiCuocThi = Boolean(app.giaiCuocThi && app.giaiCuocThi.trim().length >= 4);
    if (!hasGiaiCuocThi) missingReasons.push('Chưa đạt giải cá nhân cuộc thi nhận thức Đảng/Đoàn/Bác Hồ/Lịch sử');

    const hasBoSungDaoDuc = Boolean(app.tieuChiBoSungDaoDuc && app.tieuChiBoSungDaoDuc.trim().length >= 4);
    if (!hasBoSungDaoDuc) missingReasons.push('Chưa có thành tích tình nguyện hoặc tuyên dương thanh niên tiêu biểu');

    const isDaoDuc = isHanhKiem && isDoanVien && isKhongViPham && hasGiaiCuocThi && hasBoSungDaoDuc;

    // 2. Tiêu chuẩn Học tập tốt
    const isHocLuc = app.hocLuc === 'Tốt';
    if (!isHocLuc) missingReasons.push('Học lực cả năm chưa đạt loại Tốt');

    const toan = parseFloat(app.diemToan) || 0;
    const van = parseFloat(app.diemVan) || 0;
    const anh = parseFloat(app.diemAnh) || 0;
    const isDiemToan = toan >= 8.0;
    const isDiemVan = van >= 8.0;
    const isDiemAnh = anh >= 8.0;
    if (!isDiemToan) missingReasons.push(`Điểm TB Toán (${toan}) chưa đạt >= 8.0`);
    if (!isDiemVan) missingReasons.push(`Điểm TB Ngữ văn (${van}) chưa đạt >= 8.0`);
    if (!isDiemAnh) missingReasons.push(`Điểm TB Ngoại ngữ (${anh}) chưa đạt >= 8.0`);

    const hasGiaiHocTap = Boolean(app.giaiHocTap && app.giaiHocTap.trim().length >= 4);
    if (!hasGiaiHocTap) missingReasons.push('Chưa đạt giải HSG cấp Thành phố hoặc giải KHKT cấp trường');

    const isHocTap = isHocLuc && isDiemToan && isDiemVan && isDiemAnh && hasGiaiHocTap;

    // 3. Tiêu chuẩn Thể lực tốt
    const isTheLucDat = Boolean(app.theLucDat);
    if (!isTheLucDat) missingReasons.push('Chưa đạt yêu cầu về Thể lực');

    const hasBoSungTheLuc = Boolean(app.tieuChiBoSungTheLuc && app.tieuChiBoSungTheLuc.trim().length >= 4);
    if (!hasBoSungTheLuc) missingReasons.push('Chưa có danh hiệu Thanh niên khỏe hoặc giải thể thao phong trào');

    const isTheLuc = isTheLucDat && hasBoSungTheLuc;

    const isEligible = isDaoDuc && isHocTap && isTheLuc;
    return { isDaoDuc, isHocTap, isTheLuc, isEligible, missingReasons };
  };

  // Chi đoàn nộp hoặc cập nhật hồ sơ đề cử Học sinh 3 tốt
  const handleNominateHs3totSubmit = async (e) => {
    e.preventDefault();
    if (!hs3totNominateForm.hoTen.trim()) {
      alert('Vui lòng nhập họ và tên học sinh đề cử!');
      return;
    }

    const targetClass = DEFAULT_CLASSES.find(c => c.id === parseInt(hs3totNominateForm.lopId)) || { id: 1, ten_lop: '10A1', khoi: 10 };
    const screening = checkHs3totEligibility(hs3totNominateForm);

    const newRecord = {
      ...hs3totNominateForm,
      id: hs3totNominateForm.id || Date.now(),
      namHoc: selectedAcademicYear,
      lopId: targetClass.id,
      tenLop: targetClass.ten_lop,
      khoi: targetClass.khoi,
      ngayNop: new Date().toLocaleDateString('vi-VN'),
      trangThai: screening.isEligible ? 'cho_tham_dinh' : 'chua_dat',
      nguoiThamDinh: screening.isEligible ? '' : 'Hệ thống tự động sàng lọc',
      ngayThamDinh: screening.isEligible ? '' : new Date().toLocaleDateString('vi-VN'),
      nhanXetBCH: screening.isEligible 
        ? '✓ Hệ thống đã tiền kiểm tra: Đạt đủ 3/3 tiêu chuẩn vòng 1. Đang chuyển BCH Đoàn trường thẩm định minh chứng.' 
        : `⚠️ Chưa đủ chuẩn: ${screening.missingReasons.join('; ')}.`,
      daoDucDuyet: false,
      hocTapDuyet: false,
      theLucDuyet: false
    };

    setHs3totList(prev => {
      const exists = prev.findIndex(item => item.id === newRecord.id);
      let next;
      if (exists >= 0) {
        next = [...prev];
        next[exists] = newRecord;
      } else {
        next = [newRecord, ...prev];
      }
      try { localStorage.setItem('nct_hs3tot_list_2026_2027', JSON.stringify(next)); } catch (err) {}
      return next;
    });

    const dbRow = {
      id: newRecord.id,
      thang: null,
      nam_hoc: newRecord.namHoc || selectedAcademicYear || '2026-2027',
      lop_id: newRecord.lopId,
      ten_lop: newRecord.tenLop,
      khoi: newRecord.khoi,
      ho_ten: newRecord.hoTen.trim(),
      gioi_tinh: newRecord.gioiTinh || 'Nam',
      ngay_sinh: newRecord.ngaySinh ? newRecord.ngaySinh : null,
      ngay_vao_doan: newRecord.ngayVaoDoan ? newRecord.ngayVaoDoan : null,
      danh_muc: 'hs3tot',
      danh_muc_ten: 'Học sinh 3 tốt',
      thanh_tich: newRecord.tomTatThanhTich || newRecord.giaiHocTap || 'Đề cử Học sinh 3 tốt cấp trường',
      trang_thai: newRecord.trangThai,
      chi_tiet: newRecord
    };
    const syncRes = await upsertVinhDanhRows([dbRow]);
    if (!syncRes.ok) {
      alert(`⚠️ Đã lưu tạm trên máy này, NHƯNG CHƯA gửi được lên CSDL (${syncRes.error}). Vui lòng kiểm tra mạng hoặc liên hệ Admin trước khi đóng trang!`);
      return;
    }

    setShowHs3totModal(false);
    if (screening.isEligible) {
      alert(`✓ Chúc mừng! Hồ sơ đề cử của học sinh ${newRecord.hoTen} (${newRecord.tenLop}) đã vượt qua vòng tiền kiểm tra 3/3 tiêu chuẩn và được nộp lên BCH Đoàn trường thành công!`);
    } else {
      alert(`⚠️ Hồ sơ của học sinh ${newRecord.hoTen} (${newRecord.tenLop}) đã được lưu, nhưng phát hiện thiếu tiêu chuẩn: 
• ${screening.missingReasons.join("\n• ")}

Vui lòng bổ sung minh chứng hoặc cập nhật lại.`);
    }
  };

  // BCH Đoàn trường / Admin thẩm định hồ sơ
  const handleAuditHs3totSubmit = async (e) => {
    e.preventDefault();
    if (!selectedHs3totTarget) return;

    let updatedRecord = null;
    const updatedList = hs3totList.map(item => {
      if (item.id === selectedHs3totTarget.id) {
        updatedRecord = {
          ...item,
          trangThai: hs3totAuditForm.ketLuan,
          nhanXetBCH: hs3totAuditForm.ghiChu || (hs3totAuditForm.ketLuan === 'da_duyet' ? 'Hồ sơ đầy đủ minh chứng hợp lệ, công nhận danh hiệu Học sinh 3 tốt cấp trường.' : 'Chưa đáp ứng đủ minh chứng theo quy định.'),
          nguoiThamDinh: isSuperAdmin ? 'Trợ lý thanh niên Lê Minh Trọng' : (bchProfile?.hoTen || 'BCH Đoàn trường'),
          ngayThamDinh: new Date().toLocaleDateString('vi-VN'),
          daoDucDuyet: hs3totAuditForm.daoDucDuyet,
          hocTapDuyet: hs3totAuditForm.hocTapDuyet,
          theLucDuyet: hs3totAuditForm.theLucDuyet
        };
        return updatedRecord;
      }
      return item;
    });

    setHs3totList(updatedList);
    try { localStorage.setItem('nct_hs3tot_list_2026_2027', JSON.stringify(updatedList)); } catch (err) {}
    if (updatedRecord) {
      const syncRes = await upsertVinhDanhRows([{
        id: updatedRecord.id,
        thang: null,
        nam_hoc: updatedRecord.namHoc || selectedAcademicYear || '2026-2027',
        lop_id: updatedRecord.lopId,
        ten_lop: updatedRecord.tenLop,
        khoi: updatedRecord.khoi,
        ho_ten: updatedRecord.hoTen,
        gioi_tinh: updatedRecord.gioiTinh || 'Nam',
        ngay_sinh: updatedRecord.ngaySinh ? updatedRecord.ngaySinh : null,
        ngay_vao_doan: updatedRecord.ngayVaoDoan ? updatedRecord.ngayVaoDoan : null,
        danh_muc: 'hs3tot',
        danh_muc_ten: 'Học sinh 3 tốt',
        thanh_tich: updatedRecord.tomTatThanhTich || updatedRecord.giaiHocTap || 'Đề cử Học sinh 3 tốt cấp trường',
        trang_thai: updatedRecord.trangThai,
        chi_tiet: updatedRecord
      }]);
      if (!syncRes.ok) {
        alert(`⚠️ Đã cập nhật tạm trên máy, NHƯNG CHƯA lưu kết quả thẩm định lên CSDL (${syncRes.error}).`);
        return;
      }
    }
    setShowHs3totAuditModal(false);

    if (hs3totAuditForm.ketLuan === 'da_duyet') {
      alert(`✓ ĐÃ PHÊ DUYỆT CÔNG NHẬN DANH HIỆU!

Học sinh: ${selectedHs3totTarget.hoTen} (${selectedHs3totTarget.tenLop}) chính thức đạt danh hiệu "Học sinh 3 tốt" cấp trường năm học ${selectedAcademicYear}!

Hệ thống đã tự động cộng +0.5 điểm vào Tiêu chí VI.2 (cấp Trường) cho Chi đoàn ${selectedHs3totTarget.tenLop}!`);
    } else if (hs3totAuditForm.ketLuan === 'yeu_cau_bo_sung') {
      alert(`Đã gửi yêu cầu bổ sung minh chứng cho Chi đoàn ${selectedHs3totTarget.tenLop}.`);
    } else {
      alert(`Đã lưu kết luận thẩm định: Chưa đạt tiêu chuẩn.`);
    }
  };

  // Tải file mẫu CSV đề cử học sinh 3 tốt
  const handleDownloadHs3totTemplate = () => {
    const headers = [
      'STT',
      'Họ và tên',
      'Chi đoàn',
      'Khối',
      'Giới tính',
      'Ngày sinh',
      'Ngày vào Đoàn',
      'Hạnh kiểm (Tốt/Khá)',
      'Đoàn viên xuất sắc (Có/Không)',
      'Học lực (Tốt/Khá)',
      'Điểm Toán',
      'Điểm Văn',
      'Điểm Anh',
      'Giải cuộc thi nhận thức hoặc lịch sử hoặc Bác Hồ',
      'Tiêu chí bổ sung đạo đức hoặc tình nguyện',
      'Giải HSG Thành phố hoặc KHKT cấp trường',
      'Thể lực đạt (Có/Không)',
      'Thanh niên khỏe hoặc giải thể thao phong trào',
      'Tóm tắt thành tích'
    ];

    const sampleRow = [
      '1',
      'Nguyễn Văn An',
      '12A1',
      '12',
      'Nam',
      '12/04/2009',
      '26/03/2024',
      'Tốt',
      'Có',
      'Tốt',
      '9.4',
      '8.5',
      '9.2',
      'Giải Nhất Hội thi Tìm hiểu Lịch sử Đoàn cấp trường',
      'Gương Thanh niên tiên tiến làm theo Bác',
      'Giải Nhì Kỳ thi Học sinh giỏi cấp Thành phố môn Toán',
      'Có',
      'Đạt danh hiệu Thanh niên khỏe cấp trường',
      'Học sinh xuất sắc toàn diện'
    ];

    const csvContent = '﻿' + [
      headers.join(','),
      sampleRow.map(v => `"${v}"`).join(',')
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Mau_De_Cu_Hoc_Sinh_3_Tot_THPT_Nguyen_Cong_Tru_${selectedAcademicYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Chi đoàn nộp file CSV tự động bóc tách & đối soát
  const handleHs3totFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target.result;
        const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const imported = [];
        let count = 0;

        lines.forEach((line, idx) => {
          if (idx === 0 && line.includes('STT')) return;
          const cols = line.split(/[,	]/).map(c => c.replace(/^["']|["']$/g, '').trim());
          if (cols.length >= 6 && cols[1]) {
            count += 1;
            const targetClass = DEFAULT_CLASSES.find(c => c.ten_lop.toLowerCase() === (cols[2] || '').toLowerCase()) || currentClass || { id: 1, ten_lop: '10A1', khoi: 10 };
            const appData = {
              id: Date.now() + count,
              namHoc: selectedAcademicYear,
              lopId: targetClass.id,
              tenLop: targetClass.ten_lop,
              khoi: targetClass.khoi,
              hoTen: cols[1],
              gioiTinh: cols[4] || 'Nam',
              ngaySinh: cols[5] || '',
              ngayVaoDoan: cols[6] || '',
              hanhKiem: cols[7] || 'Tốt',
              doanVienXuatSac: (cols[8] || '').toLowerCase() === 'có' || (cols[8] || '').toLowerCase() === 'true',
              hocLuc: cols[9] || 'Tốt',
              diemToan: cols[10] || '8.5',
              diemVan: cols[11] || '8.5',
              diemAnh: cols[12] || '8.5',
              giaiCuocThi: cols[13] || 'Đạt giải cuộc thi cấp trường',
              linkMinhChungCuocThi: '',
              tieuChiBoSungDaoDuc: cols[14] || 'Thanh niên tiêu biểu',
              linkMinhChungDaoDuc: '',
              giaiHocTap: cols[15] || 'Giải KHKT cấp trường',
              linkMinhChungHocTap: '',
              theLucDat: (cols[16] || '').toLowerCase() === 'có' || (cols[16] || '').toLowerCase() === 'true',
              tieuChiBoSungTheLuc: cols[17] || 'Thanh niên khỏe',
              linkMinhChungTheLuc: '',
              tomTatThanhTich: cols[18] || 'Đề cử học sinh 3 tốt'
            };

            const screening = checkHs3totEligibility(appData);
            imported.push({
              ...appData,
              ngayNop: new Date().toLocaleDateString('vi-VN'),
              trangThai: screening.isEligible ? 'cho_tham_dinh' : 'chua_dat',
              nguoiThamDinh: screening.isEligible ? '' : 'Hệ thống tự động sàng lọc',
              ngayThamDinh: screening.isEligible ? '' : new Date().toLocaleDateString('vi-VN'),
              nhanXetBCH: screening.isEligible ? 'Đủ chuẩn 3/3 tiêu chuẩn vòng 1 từ file nộp.' : `Chưa đủ chuẩn: ${screening.missingReasons.join('; ')}.`
            });
          }
        });

        if (imported.length > 0) {
          setHs3totList(prev => {
            const next = [...imported, ...prev];
            try { localStorage.setItem('nct_hs3tot_list_2026_2027', JSON.stringify(next)); } catch (err) {}
            return next;
          });
          const csvRows = imported.map(r => ({
            id: r.id,
            thang: null,
            nam_hoc: r.namHoc || selectedAcademicYear || '2026-2027',
            lop_id: r.lopId,
            ten_lop: r.tenLop,
            khoi: r.khoi,
            ho_ten: r.hoTen,
            gioi_tinh: r.gioiTinh || 'Nam',
            ngay_sinh: r.ngaySinh ? r.ngaySinh : null,
            ngay_vao_doan: r.ngayVaoDoan ? r.ngayVaoDoan : null,
            danh_muc: 'hs3tot',
            danh_muc_ten: 'Học sinh 3 tốt',
            thanh_tich: r.tomTatThanhTich || r.giaiHocTap || 'Đề cử Học sinh 3 tốt cấp trường',
            trang_thai: r.trangThai,
            chi_tiet: r
          }));
          upsertVinhDanhRows(csvRows).then(syncRes => {
            if (!syncRes.ok) {
              alert(`⚠️ Đã nạp ${imported.length} hồ sơ trên máy này, NHƯNG CHƯA đồng bộ được lên CSDL (${syncRes.error}).`);
            }
          });
          alert(`✓ Đã nạp thành công ${imported.length} hồ sơ đề cử từ file! Hệ thống đã tự động chạy thuật toán đối soát 3 tiêu chuẩn và đồng bộ lên CSDL.`);
        } else {
          alert('Không tìm thấy dữ liệu hợp lệ trong file. Vui lòng sử dụng file mẫu chuẩn.');
        }
      } catch (err) {
        alert('Lỗi đọc file: Vui lòng đảm bảo file CSV có định dạng hợp lệ.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Xuất file Excel báo cáo học sinh 3 tốt
  const handleExportHs3totExcel = () => {
    const yearApps = hs3totList.filter(a => !a.namHoc || a.namHoc === selectedAcademicYear);
    const headers = [
      'STT',
      'Họ và tên',
      'Chi đoàn',
      'Khối',
      'Giới tính',
      'Ngày sinh',
      'Ngày vào Đoàn',
      'Hạnh kiểm',
      'ĐV xuất sắc',
      'Học lực',
      'ĐTB Toán',
      'ĐTB Ngữ văn',
      'ĐTB Ngoại ngữ',
      'Giải cuộc thi nhận thức/lịch sử/Bác Hồ',
      'Tiêu chí bổ sung đạo đức/tình nguyện',
      'Giải HSG TP/KHKT trường',
      'Thể lực đạt',
      'Thanh niên khỏe/Giải thể thao',
      'Kết quả sàng lọc tự động',
      'Trạng thái thẩm định của BCH',
      'Người thẩm định',
      'Ngày thẩm định',
      'Nhận xét BCH Đoàn trường'
    ];

    const rows = yearApps.map((item, idx) => {
      const screening = checkHs3totEligibility(item);
      const screeningText = screening.isEligible ? 'ĐẠT ĐỦ 3/3 TIÊU CHUẨN' : `THIẾU: ${screening.missingReasons.join('; ')}`;
      const statusText = item.trangThai === 'da_duyet' 
        ? 'ĐÃ CÔNG NHẬN CẤP TRƯỜNG' 
        : (item.trangThai === 'cho_tham_dinh' ? 'Đủ chuẩn vòng 1 (Chờ duyệt)' : (item.trangThai === 'yeu_cau_bo_sung' ? 'Yêu cầu bổ sung minh chứng' : 'Chưa đạt chuẩn'));

      return [
        idx + 1,
        `"${item.hoTen}"`,
        item.tenLop,
        `Khối ${item.khoi}`,
        item.gioiTinh,
        `"${item.ngaySinh || ''}"`,
        `"${item.ngayVaoDoan || ''}"`,
        item.hanhKiem,
        item.doanVienXuatSac ? 'Có' : 'Không',
        item.hocLuc,
        item.diemToan,
        item.diemVan,
        item.diemAnh,
        `"${item.giaiCuocThi || ''}"`,
        `"${item.tieuChiBoSungDaoDuc || ''}"`,
        `"${item.giaiHocTap || ''}"`,
        item.theLucDat ? 'Đạt' : 'Không đạt',
        `"${item.tieuChiBoSungTheLuc || ''}"`,
        `"${screeningText}"`,
        `"${statusText}"`,
        `"${item.nguoiThamDinh || ''}"`,
        `"${item.ngayThamDinh || ''}"`,
        `"${item.nhanXetBCH || ''}"`
      ];
    });

    const csvContent = '﻿' + [
      `"DANH SÁCH HỌC SINH ĐỀ CỬ & THẨM ĐỊNH DANH HIỆU 'HỌC SINH 3 TỐT' CẤP TRƯỜNG"`,
      `"Trường THPT Nguyễn Công Trứ — Năm học ${selectedAcademicYear} — Xuất bản ngày: ${new Date().toLocaleDateString('vi-VN')}"`,
      '',
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Danh_Sach_Hoc_Sinh_3_Tot_THPT_Nguyen_Cong_Tru_${selectedAcademicYear}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };



  // TỔNG HỢP XẾP HẠNG & ĐỀ XUẤT HỌC SINH TIÊU BIỂU CẤP TRƯỜNG
  const schoolHonoredRankings = useMemo(() => {
    const map = {};
    const yearStudents = honoredStudents.filter(s => !s.namHoc || s.namHoc === selectedAcademicYear);
    yearStudents.forEach(item => {
      const idPart = item.maHs ? `id_${String(item.maHs).trim().toLowerCase()}` : (item.ngaySinh ? `dob_${String(item.ngaySinh).trim()}` : 'non');
      const key = `${item.tenLop}_${item.hoTen.toLowerCase().trim()}_${idPart}`;
      if (!map[key]) {
        map[key] = {
          key,
          hoTen: item.hoTen,
          tenLop: item.tenLop,
          khoi: item.khoi,
          gioiTinh: item.gioiTinh,
          ngaySinh: item.ngaySinh,
          ngayVaoDoan: item.ngayVaoDoan,
          recognitionsCount: 0,
          months: [],
          categories: [],
          records: []
        };
      }
      map[key].recognitionsCount += 1;
      if (!map[key].months.includes(item.thang)) map[key].months.push(item.thang);
      if (!map[key].categories.includes(item.danhMucTen)) map[key].categories.push(item.danhMucTen);
      map[key].records.push(item);
    });

    const list = Object.values(map);
    list.sort((a, b) => b.recognitionsCount - a.recognitionsCount);

    const stdMin = Math.max(1, parseInt(honoredConfig?.minMonthsStandard, 10) || 2);
    const excMin = Math.max(stdMin + 1, parseInt(honoredConfig?.minMonthsExcellent, 10) || 3);

    return list.map((item, index) => {
      let deXuatCapTruong = 'Tiêu biểu cấp Chi đoàn';
      let badgeColor = '#64748b';
      let badgeBg = '#f1f5f9';
      const isQualifiedSchool = item.recognitionsCount >= stdMin;
      if (item.recognitionsCount >= excMin) {
        deXuatCapTruong = '🌟 Đề Xuất Cấp Trường (Xuất Sắc)';
        badgeColor = '#b45309';
        badgeBg = '#fef3c7';
      } else if (item.recognitionsCount >= stdMin) {
        deXuatCapTruong = '⭐ Đề Xuất Cấp Trường';
        badgeColor = '#0369a1';
        badgeBg = '#e0f2fe';
      }
      const approval = honoredSchoolApprovals?.[item.key] || null;
      const approvalStatus = approval?.status || (isQualifiedSchool ? 'cho_duyet' : 'chua_dat_chuan');
      return {
        ...item,
        hang: index + 1,
        deXuatCapTruong,
        badgeColor,
        badgeBg,
        isQualifiedSchool,
        approvalStatus,
        approvalNote: approval?.note || '',
        reviewedBy: approval?.reviewedBy || '',
        reviewedAt: approval?.reviewedAt || ''
      };
    });
  }, [honoredStudents, selectedAcademicYear, honoredConfig, honoredSchoolApprovals]);

  // Mở modal thêm học sinh tiêu biểu
  const handleOpenHonoredModal = (editItem = null) => {
    setHonoredMsg({ type: '', text: '' });
    if (editItem) {
      setHonoredForm({
        id: editItem.id,
        thang: String(editItem.thang),
        namHoc: editItem.namHoc || '2026-2027',
        lopId: String(editItem.lopId),
        tenLop: editItem.tenLop,
        khoi: editItem.khoi,
        hoTen: editItem.hoTen,
        maHs: editItem.maHs || '',
        gioiTinh: editItem.gioiTinh || 'Nam',
        ngaySinh: editItem.ngaySinh || '',
        ngayVaoDoan: editItem.ngayVaoDoan || '',
        chuaVaoDoan: !editItem.ngayVaoDoan,
        danhMuc: editItem.danhMuc || 'toan_dien',
        thanhTich: editItem.thanhTich || ''
      });
    } else {
      const activeClass = userRole === 'chidoan' && currentClass 
        ? currentClass 
        : (DEFAULT_CLASSES.find(c => c.id === adminSelectedClassHonored) || DEFAULT_CLASSES[0]);
      setHonoredForm({
        id: null,
        thang: '12',
        namHoc: '2026-2027',
        lopId: String(activeClass.id),
        tenLop: activeClass.ten_lop,
        khoi: activeClass.khoi,
        hoTen: '',
        maHs: '',
        gioiTinh: 'Nam',
        ngaySinh: '',
        ngayVaoDoan: '',
        chuaVaoDoan: false,
        danhMuc: 'toan_dien',
        thanhTich: ''
      });
    }
    setShowHonoredModal(true);
  };

  // Lưu hồ sơ vinh danh học sinh tiêu biểu
  const handleSubmitHonoredStudent = async (e) => {
    e.preventDefault();
    setHonoredMsg({ type: '', text: '' });

    if (!honoredForm.hoTen.trim()) {
      setHonoredMsg({ type: 'error', text: 'Vui lòng nhập họ và tên học sinh!' });
      return;
    }
    if (!honoredForm.thanhTich.trim()) {
      setHonoredMsg({ type: 'error', text: 'Vui lòng nhập tóm tắt ngắn gọn thành tích của học sinh!' });
      return;
    }

    const catObj = HONORED_CATEGORIES.find(c => c.id === honoredForm.danhMuc) || HONORED_CATEGORIES[0];
    const targetClass = DEFAULT_CLASSES.find(c => String(c.id) === String(honoredForm.lopId)) || DEFAULT_CLASSES[0];
    const maxLimit = Math.max(1, parseInt(honoredConfig?.maxPerClassPerMonth, 10) || 1);
    if (!honoredForm.id && userRole === 'chidoan') {
      const sameCatMonthCount = honoredStudents.filter(item =>
        String(item.lopId) === String(targetClass.id) &&
        parseInt(item.thang, 10) === parseInt(honoredForm.thang, 10) &&
        item.danhMuc === honoredForm.danhMuc &&
        (!item.namHoc || item.namHoc === honoredForm.namHoc)
      ).length;
      if (sameCatMonthCount >= maxLimit) {
        setHonoredMsg({
          type: 'error',
          text: `⚠️ Chi đoàn ${targetClass.ten_lop} đã đạt định mức tối đa ${maxLimit} học sinh cho nội dung "${catObj.ten}" trong Tháng ${honoredForm.thang}! Vui lòng chọn nội dung vinh danh khác.`
        });
        return;
      }
    }

    const recordData = {
      id: honoredForm.id || Date.now(),
      thang: parseInt(honoredForm.thang),
      namHoc: honoredForm.namHoc,
      lopId: targetClass.id,
      tenLop: targetClass.ten_lop,
      khoi: targetClass.khoi,
      hoTen: honoredForm.hoTen.trim(),
      maHs: honoredForm.maHs || '',
      gioiTinh: honoredForm.gioiTinh,
      ngaySinh: honoredForm.ngaySinh,
      ngayVaoDoan: honoredForm.chuaVaoDoan ? '' : honoredForm.ngayVaoDoan,
      danhMuc: honoredForm.danhMuc,
      danhMucTen: catObj.ten,
      thanhTich: honoredForm.thanhTich.trim(),
      ngayNop: new Date().toISOString().slice(0, 10)
    };

    setHonoredStudents(prev => {
      const next = honoredForm.id
        ? prev.map(item => item.id === honoredForm.id ? recordData : item)
        : [recordData, ...prev];
      try { localStorage.setItem('nct_honored_students_2026_2027', JSON.stringify(next)); } catch (err) {}
      return next;
    });

    const syncRes = await upsertVinhDanhRows([{
      id: recordData.id,
      thang: recordData.thang,
      nam_hoc: recordData.namHoc,
      lop_id: recordData.lopId,
      ten_lop: recordData.tenLop,
      khoi: recordData.khoi,
      ho_ten: recordData.hoTen,
      gioi_tinh: recordData.gioiTinh,
      ngay_sinh: recordData.ngaySinh ? recordData.ngaySinh : null,
      ngay_vao_doan: recordData.ngayVaoDoan ? recordData.ngayVaoDoan : null,
      danh_muc: recordData.danhMuc,
      danh_muc_ten: recordData.danhMucTen,
      thanh_tich: recordData.thanhTich,
      trang_thai: 'da_duyet',
      chi_tiet: { ngayNop: recordData.ngayNop, maHs: recordData.maHs || '' }
    }]);

    if (!syncRes.ok) {
      setHonoredMsg({ type: 'error', text: `⚠️ Đã lưu tạm trên máy, NHƯNG CHƯA gửi được lên CSDL (${syncRes.error}). Vui lòng thử lại hoặc báo Admin!` });
      return;
    }

    setShowHonoredModal(false);
    alert(`✓ Đã lưu thành công lên CSDL hồ sơ vinh danh: ${recordData.hoTen} (${recordData.tenLop}) — ${recordData.danhMucTen} Tháng ${recordData.thang}!`);
  };

  // Xóa hồ sơ vinh danh
  const handleDeleteHonoredStudent = async (id) => {
    if (window.confirm('Đồng chí có chắc chắn muốn xóa hồ sơ vinh danh này?')) {
      setHonoredStudents(prev => {
        const next = prev.filter(item => item.id !== id);
        try { localStorage.setItem('nct_honored_students_2026_2027', JSON.stringify(next)); } catch (err) {}
        return next;
      });
      const delRes = await deleteVinhDanhRow(id);
      if (!delRes.ok) {
        alert(`⚠️ Đã xóa khỏi màn hình, nhưng chưa xóa được trên CSDL (${delRes.error}).`);
      }
    }
  };

  // Lưu cấu hình định mức vinh danh tháng & ngưỡng đề xuất cấp trường
  const handleSaveHonoredConfig = (nextCfg) => {
    const stdMin = Math.max(1, parseInt(nextCfg?.minMonthsStandard, 10) || 2);
    const excMin = Math.max(stdMin + 1, parseInt(nextCfg?.minMonthsExcellent, 10) || 3);
    const merged = {
      maxPerClassPerMonth: Math.max(1, parseInt(nextCfg?.maxPerClassPerMonth, 10) || 1),
      minMonthsStandard: stdMin,
      minMonthsExcellent: excMin
    };
    setHonoredConfig(merged);
    try { localStorage.setItem('nct_honored_config_2026_2027', JSON.stringify(merged)); } catch (e) {}
    syncStateToSupabase('honored_config', merged);
  };

  // Thẩm định / Duyệt đề xuất học sinh tiêu biểu cấp trường
  const handleAuditSchoolHonored = (studentKey, status, note = '') => {
    setHonoredSchoolApprovals(prev => {
      const next = {
        ...prev,
        [studentKey]: {
          status,
          note: note || '',
          reviewedBy: bchProfile?.hoTen || 'Thường trực Đoàn trường',
          reviewedAt: new Date().toLocaleDateString('vi-VN')
        }
      };
      try { localStorage.setItem('nct_honored_school_approvals_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('honored_school_approvals', next);
      return next;
    });
  };

  const handleBulkApproveSchoolHonored = (qualifiedList = []) => {
    if (!Array.isArray(qualifiedList) || qualifiedList.length === 0) return;
    setHonoredSchoolApprovals(prev => {
      const next = { ...prev };
      const excMin = Math.max(2, parseInt(honoredConfig?.minMonthsExcellent, 10) || 3);
      qualifiedList.forEach(item => {
        if (!next[item.key] || next[item.key].status === 'cho_duyet') {
          next[item.key] = {
            status: 'da_duyet',
            note: item.recognitionsCount >= excMin ? 'Đạt chuẩn Xuất sắc cấp trường' : 'Đạt chuẩn Học sinh tiêu biểu cấp trường',
            reviewedBy: bchProfile?.hoTen || 'Thường trực Đoàn trường',
            reviewedAt: new Date().toLocaleDateString('vi-VN')
          };
        }
      });
      try { localStorage.setItem('nct_honored_school_approvals_2026_2027', JSON.stringify(next)); } catch (e) {}
      syncStateToSupabase('honored_school_approvals', next);
      return next;
    });
  };

  // Xuất file Excel Bảng đề xuất học sinh tiêu biểu cấp trường
  const exportHonoredStudentsToExcel = (studentsList = schoolHonoredRankings) => {
    const headers = [
      "Hạng đề xuất",
      "Họ và tên học sinh",
      "Chi đoàn",
      "Khối",
      "Giới tính",
      "Ngày sinh",
      "Ngày vào Đoàn",
      "Số lần vinh danh cấp lớp",
      "Các tháng được vinh danh",
      "Các danh mục đạt được",
      "Mức đề xuất cấp trường",
      "Trạng thái duyệt cấp trường",
      "Ghi chú thẩm định",
      "Tóm tắt thành tích nổi bật"
    ];

    const rows = studentsList.map((item, idx) => {
      const monthsStr = item.months.sort((a,b) => a-b).map(m => `Tháng ${m}`).join(', ');
      const catsStr = item.categories.join('; ');
      const summaries = item.records.map(r => `[Tháng ${r.thang} - ${r.danhMucTen}]: ${r.thanhTich}`).join(' | ');
      const statusText = item.approvalStatus === 'da_duyet'
        ? 'Đã duyệt cấp trường'
        : item.approvalStatus === 'khong_dat'
          ? 'Không đạt'
          : item.approvalStatus === 'cho_duyet'
            ? 'Chờ duyệt cấp trường'
            : 'Chưa đủ chuẩn';

      return [
        idx + 1,
        `"${item.hoTen}"`,
        item.tenLop,
        `Khối ${item.khoi}`,
        item.gioiTinh || 'Nam',
        item.ngaySinh || 'Chưa cập nhật',
        item.ngayVaoDoan || 'Chưa vào Đoàn',
        `${item.recognitionsCount} lần`,
        `"${monthsStr}"`,
        `"${catsStr}"`,
        `"${item.deXuatCapTruong}"`,
        `"${statusText}"`,
        `"${(item.approvalNote || '').replace(/"/g, '""')}"`,
        `"${summaries.replace(/"/g, '""')}"`
      ];
    });

    const csvContent = "\ufeff" + [
      "\"BẢNG ĐỀ XUẤT HỌC SINH TIÊU BIỂU CẤP TRƯỜNG - THPT NGUYỄN CÔNG TRỨ (2026 - 2027)\"",
      `"Căn cứ tổng hợp số lượt vinh danh cấp Chi đoàn hàng tháng — Xuất ngày: ${new Date().toLocaleDateString('vi-VN')} — Tổng số: ${studentsList.length} học sinh"`,
      "",
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `De_Xuat_Hoc_Sinh_Tieu_Bieu_THPT_Nguyen_Cong_Tru_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

const [auditLogs, setAuditLogs] = useState(DEFAULT_AUDIT_LOGS);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditTargetClassId, setAuditTargetClassId] = useState(null);

  const [appealsList, setAppealsList] = useState(DEFAULT_APPEALS);
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [showAdminAppealModal, setShowAdminAppealModal] = useState(false);
  const [selectedAppeal, setSelectedAppeal] = useState(null);
  const [appealFilterStatus, setAppealFilterStatus] = useState("all");
  const [newAppealForm, setNewAppealForm] = useState({
    tieuChiMa: "I.1",
    noiDung: "",
    linkMinhChung: ""
  });
  const [appealReplyForm, setAppealReplyForm] = useState({
    traLoi: "",
    diemMoi: "",
    chapThuan: true
  });

  // Bộ lọc cho Bảng Xếp Hạng 58 Chi đoàn
  const [leaderboardGradeFilter, setLeaderboardGradeFilter] = useState("all");
  const [leaderboardSearch, setLeaderboardSearch] = useState("");

  const [classesList, setClassesList] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_gvcn_assignments_2026_2027');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === DEFAULT_CLASSES.length) {
          return parsed;
        }
      }
    } catch(e) {}
    return DEFAULT_CLASSES;
  });
  const [bchList, setBchList] = useState(DEFAULT_BCH_ACCOUNTS);

  // TOP 5 CHI ĐOÀN CHẬM TIẾN ĐỘ CÔNG VIỆC (CẦN ĐÔN ĐỐC) — ĐÚNG ĐỐI TƯỢNG & THÔNG TIN THẬT
  const topLaggingClasses = useMemo(() => {
    const list = [];
    const now = new Date();
    const seenClassIds = new Set();

    const getEligibleForAct = (act) => {
      if (!act) return [];
      if (act.doiTuong === 'KHOI_10') return DEFAULT_CLASSES.filter(c => c.khoi === 10);
      if (act.doiTuong === 'KHOI_11') return DEFAULT_CLASSES.filter(c => c.khoi === 11);
      if (act.doiTuong === 'KHOI_12') return DEFAULT_CLASSES.filter(c => c.khoi === 12);
      if (act.doiTuong === 'KHOI_10_11') return DEFAULT_CLASSES.filter(c => c.khoi === 10 || c.khoi === 11);
      if (act.doiTuong === 'TUY_CHON') return DEFAULT_CLASSES.filter(c => (act.cacLopChiDinh || []).includes(c.ten_lop));
      return DEFAULT_CLASSES;
    };

    (activitiesList || []).forEach(act => {
      if (act.tinhChat === 'BAT_BUOC' && act.hanChot && new Date(act.hanChot) < now && !act.isPastActivity) {
        const regs = (activityRegistrations && activityRegistrations[act.id]) || {};
        const hasJoined = (cid) => Boolean(regs[cid]) || Object.values(regs).some(r => r && r.isLienMinh && Array.isArray(r.lienMinhLopIds) && r.lienMinhLopIds.map(String).includes(String(cid)));
        getEligibleForAct(act).forEach(c => {
          if (!hasJoined(c.id) && !seenClassIds.has(`${act.id}_${c.id}`)) {
            seenClassIds.add(`${act.id}_${c.id}`);
            const bchName = getBchForClass(c.ten_lop);
            const bchObj = (bchList || []).find(b => b.hoTen === bchName || (b.cacLop && b.cacLop.includes(c.ten_lop)));
            const org = (classOrgData && classOrgData[c.id]) || {};
            const clsObj = (classesList || []).find(cl => cl.id === c.id) || c;
            list.push({
              id: `${act.id}_${c.id}`,
              classId: c.id,
              ten: c.ten_lop,
              khoi: c.khoi,
              gv: clsObj.gv || c.gv,
              bchPhuTrach: bchName || 'BCH Đoàn trường',
              bchSdt: bchObj?.sdt || 'Chưa cập nhật SĐT',
              bchCum: `Khối ${c.khoi}`,
              sdtBiThu: org.sdtBiThu || clsObj.sdt || 'Chưa cập nhật',
              emailLop: org.emailBiThu || clsObj.email || `chidoan.${c.ten_lop.toLowerCase()}@thptnct.edu.vn`,
              nhiemVuCham: `Chưa đăng ký hoạt động bắt buộc: ${act.ten}`,
              tiendo: 'Chưa hoàn thành',
              mucDo: '🔴 Quá hạn / Cần đôn đốc',
              mauMucDo: '#ef4444'
            });
          }
        });
      }
    });

    return list.slice(0, 5);
  }, [activitiesList, activityRegistrations, bchList, classOrgData, classesList]);

  // Kiểm tra chi đoàn hiện tại có thuộc đối tượng tham gia không
  // TÍNH TOÁN ĐỘNG CÁC CHỈ SỐ KPI TIẾN ĐỘ & TỔ CHỨC TRÊN DASHBOARD
  const dashboardKPIs = useMemo(() => {
    const totalActs = (activitiesList || []).filter(a => !a.isPastActivity).length;
    const batBuocCount = (activitiesList || []).filter(a => !a.isPastActivity && a.tinhChat === 'BAT_BUOC').length;
    const khuyenKhichCount = (activitiesList || []).filter(a => !a.isPastActivity && a.tinhChat === 'KHUYEN_KHICH').length;

    const hasClassJoinedAct = (regsMap, cid) => {
      if (!regsMap || !cid) return false;
      if (regsMap[cid]) return true;
      return Object.values(regsMap).some(r =>
        r && r.isLienMinh && Array.isArray(r.lienMinhLopIds) && r.lienMinhLopIds.map(String).includes(String(cid))
      );
    };

    // Tính tổng lượt tham gia thực tế (nhận diện đủ cả các lớp thành viên trong Đội Liên minh)
    let totalOpportunities = 0;
    let totalSubmissions = 0;
    (activitiesList || []).forEach(act => {
      if (act.isPastActivity) return;
      const eligible = getEligibleClasses(act);
      totalOpportunities += eligible.length;
      const regs = (activityRegistrations && activityRegistrations[act.id]) || {};
      totalSubmissions += eligible.filter(c => hasClassJoinedAct(regs, c.id)).length;
    });

    const participationRate = totalOpportunities > 0 ? ((totalSubmissions / totalOpportunities) * 100).toFixed(1) : '0.0';

    // Đếm số lớp tiên phong (đạt 100% hoạt động, tính cả tham gia theo Đội Liên minh)
    let perfectClassesCount = 0;
    if (totalActs > 0) {
      DEFAULT_CLASSES.forEach(c => {
        let joinedAll = true;
        (activitiesList || []).forEach(act => {
          if (act.isPastActivity) return;
          const eligible = getEligibleClasses(act);
          if (eligible.some(item => item.id === c.id)) {
            const regs = (activityRegistrations && activityRegistrations[act.id]) || {};
            if (!hasClassJoinedAct(regs, c.id)) joinedAll = false;
          }
        });
        if (joinedAll) perfectClassesCount += 1;
      });
    }

    const laggingCount = (topLaggingClasses || []).length;

    // Thống kê tổ chức: Tỷ lệ Đoàn viên / Học sinh & Tỷ lệ lớp cập nhật đầy đủ thông tin BCH
    let totalStudents = 0;
    let totalDoanVien = 0;
    let bchUpdatedCount = 0;

    const isValidField = (val, defaultPlaceholders = []) => {
      const s = String(val || '').trim().toLowerCase();
      if (!s || s === '—' || s === '-' || s === 'chưa cập nhật' || s === 'chưa có') return false;
      return !defaultPlaceholders.includes(s);
    };

    const hasMasterList = Array.isArray(masterStudents) && masterStudents.length > 0;
    DEFAULT_CLASSES.forEach(c => {
      const rawOrg = (classOrgData && classOrgData[c.id]) || {};
      if (hasMasterList) {
        const classStus = masterStudents.filter(s => String(s.lopId) === String(c.id));
        totalStudents += classStus.length;
        totalDoanVien += classStus.filter(s => s.laDoanVien).length;
      } else {
        totalStudents += Number(rawOrg.siSo) || 0;
        totalDoanVien += Number(rawOrg.soDoanVien) || 0;
      }
      const clsLower = c.ten_lop.toLowerCase();
      const hasBiThu = isValidField(rawOrg.biThu, [`bí thư ${clsLower}`]) && isValidField(rawOrg.sdtBiThu, ['0901.234.567']);
      const hasPhoBiThu = isValidField(rawOrg.phoBiThu, [`phó bí thư ${clsLower}`]) && isValidField(rawOrg.sdtPhoBiThu, ['0901.234.568']);
      const hasUyVien = isValidField(rawOrg.uyVienBCH, [`ủy viên bch ${clsLower}`]) && isValidField(rawOrg.sdtUyVien, ['0901.234.569']);
      if (hasBiThu && hasPhoBiThu && hasUyVien) {
        bchUpdatedCount += 1;
      }
    });

    const bchTotalClasses = DEFAULT_CLASSES.length;
    const doanVienRate = totalStudents > 0 ? ((totalDoanVien / totalStudents) * 100).toFixed(1) : '0.0';
    const bchUpdatedRate = bchTotalClasses > 0 ? ((bchUpdatedCount / bchTotalClasses) * 100).toFixed(1) : '0.0';

    return {
      totalActs,
      batBuocCount,
      khuyenKhichCount,
      participationRate,
      totalSubmissions,
      perfectClassesCount,
      laggingCount,
      totalStudents,
      totalDoanVien,
      doanVienRate,
      bchUpdatedCount,
      bchTotalClasses,
      bchUpdatedRate
    };
  }, [activitiesList, activityRegistrations, topLaggingClasses, masterStudents, classOrgData]);

  // Cấu hình hoạt động do Admin toàn quyền thiết lập
  const [systemConfig, setSystemConfig] = useState({
    tenDotThiDua: 'Học kỳ I — Năm học 2026 - 2027',
    hanChotNop: '17:00 ngày 25/12/2026',
    daKhoaNopBai: false,
    thongBaoToanTruong: 'Đoàn trường THPT Nguyễn Công Trứ mở đợt tự đánh giá thi đua Học kỳ I. Đề nghị các Chi đoàn hoàn thành đúng hạn!'
  });
  const [adminConfigMsg, setAdminConfigMsg] = useState('');

  // Modal Hồ sơ cá nhân & Đổi mật khẩu (dành cho BCH & Chi đoàn)
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [profileForm, setProfileForm] = useState({
    hoTen: '', email: '', sdt: '', oldPass: '', newPass: '', confirmPass: ''
  });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  // Modal Admin cấp lại mật khẩu
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);
  const [newAdminAssignedPass, setNewAdminAssignedPass] = useState('');
  const [adminResetMsg, setAdminResetMsg] = useState('');

  // Bộ lọc trong trang Admin Console
  const [adminConsoleSubTab, setAdminConsoleSubTab] = useState('accounts'); // 'accounts' | 'config'
  const [adminFilterType, setAdminFilterType] = useState('all'); // 'all' | 'chidoan' | 'bch'
  const [adminSearchText, setAdminSearchText] = useState('');
  const [showCreateBchModal, setShowCreateBchModal] = useState(false);
  const [showCreateClbModal, setShowCreateClbModal] = useState(false);
  const [showEditClbMetaModal, setShowEditClbMetaModal] = useState(false);
  const [editClbMetaForm, setEditClbMetaForm] = useState({
    id: null,
    ma: '',
    tenCu: '',
    tenMoi: '',
    linhVuc: 'Ngoại ngữ & Học thuật',
    lyDo: ''
  });
  const [showDissolveClbModal, setShowDissolveClbModal] = useState(false);
  const [dissolveClbTarget, setDissolveClbTarget] = useState(null);
  const [dissolveKeepPoints, setDissolveKeepPoints] = useState(true);
  const [dissolveReason, setDissolveReason] = useState('');
  const [newClbForm, setNewClbForm] = useState({
    ten: '',
    ma: '',
    linhVuc: 'Ngoại ngữ & Học thuật',
    username: '',
    matKhau: '',
    email: '',
    sdt: '',
    chuNhiem: '',
    gvHuongDan: '',
    toChuyenMon: 'Đoàn Thanh Niên',
    diaDiemMacDinh: 'Phòng sinh hoạt CLB / Khuôn viên trường',
    moTa: ''
  });
  const [newBchForm, setNewBchForm] = useState({
    hoTen: '',
    chucVu: 'Ủy viên BCH Đoàn trường',
    vaiTro: 'bch_lop',
    username: '',
    matKhau: '',
    khoiPhuTrach: '10',
    cacLop: ['10A1', '10A2', '10A3', '10A4', '10B5'],
    moTa: ''
  });

  // Trạng thái tự chấm điểm của chi đoàn
  

  // Form Đăng nhập
  const [selectedClassId, setSelectedClassId] = useState('1');
  const [loginPass, setLoginPass] = useState('');
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Form Kích hoạt tài khoản lần đầu (Chi đoàn tự khai báo email và password)
  const [regData, setRegData] = useState({
    classId: '1',
    email: '',
    hoTen: '',
    matKhau: '',
    xacNhanMatKhau: ''
  });

  // Tự động load dữ liệu từ CSDL (nếu có kết nối)
  // =========================================================================
  // BƯỚC 1: ĐỒNG BỘ DỮ LIỆU THI ĐUA ĐA THIẾT BỊ LÊN SUPABASE (du_lieu_he_thong)
  // Phân mảnh theo từng lớp (scores_cls_X, review_cls_X, org_cls_X) để không ghi đè chéo
  // =========================================================================

  useEffect(() => {
    // Khôi phục phiên đăng nhập khi F5 tải lại trang
    try {
      const savedSession = getAuthSession();
      if (savedSession && savedSession.role) {
        const savedTab = (() => {
          try { return sessionStorage.getItem('nct_active_tab_2026_2027'); } catch (e) { return null; }
        })();
        if (savedSession.role === 'chidoan') {
          const matchedCls = DEFAULT_CLASSES.find(c => String(c.id) === String(savedSession.actorId));
          if (matchedCls) {
            setUserRole('chidoan');
            setCurrentClass(matchedCls);
            setActiveTab(savedTab || 'scores');
          }
        } else if (savedSession.role === 'admin') {
          const matchedBch = bchList.find(b => b.username === savedSession.actorId) || DEFAULT_BCH_ACCOUNTS.find(b => b.username === savedSession.actorId);
          if (matchedBch) {
            setUserRole('admin');
            setBchProfile(matchedBch);
            setActiveTab(savedTab || 'review');
          }
        } else if (savedSession.role === 'clb') {
          const matchedClb = clbList.find(c => String(c.id) === String(savedSession.actorId)) || DEFAULT_CLB_DETAILS.find(c => String(c.id) === String(savedSession.actorId));
          if (matchedClb) {
            setUserRole('clb');
            setCurrentClb(matchedClb);
            setClbViewingId(matchedClb.id);
            setActiveTab(savedTab || 'clubs');
          }
        }
      }
    } catch (e) {}

    async function fetchInitialData() {
      await Promise.allSettled([
      // 1. Tải cấu hình hệ thống
      (async () => {
      try {
        const { data: dbConfig } = await supabase
          .from('cau_hinh_he_thong')
          .select('*')
          .eq('id', 'config_chinh')
          .single();
        if (dbConfig) {
          setSystemConfig({
            tenDotThiDua: dbConfig.ten_dot_thi_dua || 'Học kỳ I — Năm học 2026 - 2027',
            hanChotNop: dbConfig.han_chot_nop || '17:00 ngày 25/12/2026',
            daKhoaNopBai: Boolean(dbConfig.da_khoa_nop_bai),
            thongBaoToanTruong: dbConfig.thong_bao_toan_truong || ''
          });
        } else {
          const localConfig = localStorage.getItem('nct_system_config');
          if (localConfig) setSystemConfig(JSON.parse(localConfig));
        }
      } catch (e) {
        const localConfig = localStorage.getItem('nct_system_config');
        if (localConfig) setSystemConfig(JSON.parse(localConfig));
      }
      })(),

      // 2. Tải danh sách lớp
      (async () => {
      try {
        const { data: dbClasses } = await supabase.from('lop_hoc').select('*');
        if (dbClasses && dbClasses.length > 0) {
          setClassesList(prev => prev.map(c => {
            const m = dbClasses.find(d => String(d.id) === String(c.id));
            if (m) {
              return {
                ...c,
                email: m.email || c.email || '',
                sdt: m.sdt || c.sdt || '',
                hoTen: m.ho_ten_dai_dien || c.hoTen || '',
                matKhau: m.mat_khau || c.matKhau || '',
                daKichHoat: Boolean(m.da_kich_hoat)
              };
            }
            return c;
          }));
        }
      } catch (e) {}
      })(),

      // 2b. Tải danh sách học sinh toàn trường từ CSDL (phân trang từng 1000 dòng để lấy đủ ~2600+ HS)
      (async () => {
      try {
        let allDbStudents = [];
        let fromIdx = 0;
        const pageSize = 1000;
        while (true) {
          const { data: chunk, error } = await supabase
            .from('hoc_sinh_toan_truong')
            .select('*')
            .order('id', { ascending: true })
            .range(fromIdx, fromIdx + pageSize - 1);
          if (error || !chunk || chunk.length === 0) break;
          allDbStudents = allDbStudents.concat(chunk);
          if (chunk.length < pageSize) break;
          fromIdx += pageSize;
          if (fromIdx > 10000) break;
        }
        if (allDbStudents.length > 0) {
          const mapped = allDbStudents.map(s => ({
            id: s.id,
            maHs: s.ma_hs || '',
            hoTen: s.ho_ten || '',
            ngaySinh: s.ngay_sinh || '',
            lopId: s.lop_id,
            tenLop: s.ten_lop || '',
            laDoanVien: Boolean(s.la_doan_vien)
          }));
          setMasterStudents(mapped);
          try {
            localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(mapped));
          } catch (err) {}
          syncClassOrgCountsFromStudents(mapped, null, false);
        }
      } catch (e) {}
      })(),

      // 2c. Tải danh sách thành viên 20 CLB từ CSDL (phân trang từng 1000 dòng)
      (async () => {
      try {
        let allDbMems = [];
        let fromM = 0;
        const pageM = 1000;
        while (true) {
          const { data: chunkM, error: errM } = await supabase
            .from('thanh_vien_clb')
            .select('*')
            .range(fromM, fromM + pageM - 1);
          if (errM || !chunkM || chunkM.length === 0) break;
          allDbMems = allDbMems.concat(chunkM);
          if (chunkM.length < pageM) break;
          fromM += pageM;
          if (fromM > 10000) break;
        }
        if (allDbMems.length > 0) {
          const mappedMems = allDbMems.map(m => ({
            id: isNaN(Number(m.id)) ? m.id : Number(m.id),
            clbId: m.clb_id,
            hoTen: m.ho_ten || '',
            lopId: m.lop_id,
            tenLop: m.ten_lop || '',
            vaiTro: m.vai_tro || 'Thành viên',
            laNongCot: Boolean(m.la_nong_cot),
            trangThai: m.trang_thai || 'tich_cuc'
          }));
          setClbMembers(mappedMems);
          try {
            localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(mappedMems));
          } catch (err) {}
        }
      } catch (e) {}
      })(),

      // 2d. Tải danh sách CLB từ CSDL (đồng bộ tên, lĩnh vực, CLB mới & trạng thái giải thể)
      (async () => {
      try {
        const { data: dbClbs } = await supabase.from('tai_khoan_clb').select('*');
        if (dbClbs && dbClbs.length > 0) {
          setClbList(prev => {
            const updatedExisting = prev.map(c => {
              const m = dbClbs.find(d => String(d.clb_id) === String(c.id));
              if (!m) return c;
              return {
                ...c,
                ten: m.ten_clb || c.ten,
                linhVuc: m.linh_vuc || c.linhVuc,
                chuNhiem: m.chu_nhiem || c.chuNhiem,
                email: m.email || c.email,
                sdt: m.sdt || c.sdt,
                matKhau: m.mat_khau || c.matKhau,
                daKichHoat: m.da_kich_hoat !== undefined ? Boolean(m.da_kich_hoat) : c.daKichHoat,
                trangThai: m.trang_thai || c.trangThai || 'hoat_dong',
                giaiTheBoDiem: m.giai_the_bo_diem !== undefined ? Boolean(m.giai_the_bo_diem) : Boolean(c.giaiTheBoDiem),
                ma: m.ma_clb || c.ma
              };
            });
            const existingIds = new Set(updatedExisting.map(c => String(c.id)));
            const extraClbs = dbClbs
              .filter(d => !existingIds.has(String(d.clb_id)))
              .map(d => {
                const ma = d.ma_clb || `CLB${d.clb_id}`;
                return {
                  id: d.clb_id,
                  ma,
                  ten: d.ten_clb || `CLB ${d.clb_id}`,
                  linhVuc: d.linh_vuc || 'Ngoại ngữ & Học thuật',
                  username: `clb.${ma.toLowerCase()}`,
                  matKhau: d.mat_khau || `NCT@${ma.toLowerCase()}`,
                  email: d.email || '',
                  sdt: d.sdt || '',
                  logo: '/logo-truong.png',
                  fanpage: '',
                  chuNhiem: d.chu_nhiem || 'Chủ nhiệm CLB',
                  bcnMembers: [],
                  moTa: `Câu lạc bộ ${d.ten_clb || ''} trường THPT Nguyễn Công Trứ`,
                  gvHuongDan: 'Chưa cập nhật (Đang kiện toàn)',
                  toChuyenMon: 'Đoàn Thanh Niên',
                  sdtGv: '',
                  emailGv: '',
                  diaDiemMacDinh: 'Phòng sinh hoạt CLB / Khuôn viên trường',
                  daKichHoat: Boolean(d.da_kich_hoat),
                  trangThai: d.trang_thai || 'hoat_dong',
                  giaiTheBoDiem: Boolean(d.giai_the_bo_diem)
                };
              });
            const merged = [...updatedExisting, ...extraClbs];
            try {
              localStorage.setItem('nct_clb_details_master_data', JSON.stringify(merged));
              localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(merged));
            } catch (err) {}
            return merged;
          });
        }
      } catch (e) {}
      })(),

      // 2e. Tải toàn bộ dữ liệu thi đua từ bảng du_lieu_he_thong trên CSDL
      (async () => {
      try {
        const dbSysData = await fetchTablePaginated('du_lieu_he_thong', 'key_id, data');
        if (dbSysData && dbSysData.length > 0) {
          const scorePatches = {};
          const reviewPatches = {};
          const orgPatches = {};
          const bchAuthPatches = {};
          const clbProfilePatches = {};

          dbSysData.forEach(row => {
            const k = row.key_id;
            const d = row.data;
            if (!k || d === undefined || d === null) return;

            if (k.startsWith('scores_cls_')) {
              const cid = k.replace('scores_cls_', '');
              scorePatches[cid] = d;
            } else if (k.startsWith('review_cls_')) {
              const cid = k.replace('review_cls_', '');
              reviewPatches[cid] = d;
            } else if (k.startsWith('org_cls_')) {
              const cid = k.replace('org_cls_', '');
              orgPatches[cid] = d;
            } else if (k.startsWith('clb_profile_') && typeof d === 'object') {
              const clbIdKey = k.replace('clb_profile_', '');
              clbProfilePatches[clbIdKey] = d;
            } else if (k === 'clb_sessions' && Array.isArray(d)) {
              setClbSessions(d);
              try { localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'clb_members_all' && Array.isArray(d)) {
              setClbMembers(prev => {
                if (prev && prev.length > 0 && d.length === 0) return prev;
                try { localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(d)); } catch (err) {}
                return d;
              });
            } else if (k === 'discipline_weekly_scores' && typeof d === 'object') {
              setDisciplineWeeklyScores(d);
              try { localStorage.setItem('nct_discipline_weekly_scores_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'academic_semester_scores' && typeof d === 'object') {
              setAcademicSemesterScores(d);
              try { localStorage.setItem('nct_academic_semester_scores_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'is_discipline_published') {
              const pubVal = Boolean(typeof d === 'object' ? d.published : d);
              setIsDisciplinePublished(pubVal);
              try { localStorage.setItem('nct_is_discipline_published_2026_2027', JSON.stringify(pubVal)); } catch (err) {}
            } else if (k === 'gvcn_assignments' && typeof d === 'object') {
              setClassesList(prev => {
                const updated = prev.map(c => d[c.id] ? { ...c, gv: d[c.id].gv || c.gv, sdtGv: d[c.id].sdtGv !== undefined ? d[c.id].sdtGv : c.sdtGv } : c);
                try { localStorage.setItem('nct_gvcn_assignments_2026_2027', JSON.stringify(updated)); } catch (err) {}
                return updated;
              });
            } else if (k === 'system_config' && typeof d === 'object') {
              setSystemConfig(prev => ({ ...prev, ...d }));
              try { localStorage.setItem('nct_system_config', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'activities_list' && Array.isArray(d)) {
              setActivitiesList(d);
              try { localStorage.setItem('nct_activities_list_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'activity_registrations' && typeof d === 'object') {
              setActivityRegistrations(d);
              try { localStorage.setItem('nct_activity_regs_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'activity_results' && typeof d === 'object') {
              setActivityResults(d);
              try { localStorage.setItem('nct_activity_results_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'appeals_list' && Array.isArray(d)) {
              setAppealsList(d);

            } else if (k === 'honored_config' && typeof d === 'object') {
              setHonoredConfig(prev => ({ ...prev, ...d }));
              try { localStorage.setItem('nct_honored_config_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'honored_school_approvals' && typeof d === 'object') {
              setHonoredSchoolApprovals(d);
              try { localStorage.setItem('nct_honored_school_approvals_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'hs3tot_config' && typeof d === 'object') {
              setHs3totConfig(prev => ({ ...prev, ...d }));
              try { localStorage.setItem('nct_hs3tot_config_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'hs3tot_class_regs' && typeof d === 'object') {
              setHs3totClassRegs(d);
              try { localStorage.setItem('nct_hs3tot_class_regs_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'qr_attendance_sessions' && Array.isArray(d)) {
              setQrSessions(d);
              try { localStorage.setItem('nct_qr_sessions_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'qr_attendance_records' && Array.isArray(d)) {
              setQrRecords(prev => {
                if (prev && prev.length > 0) return prev;
                try { localStorage.setItem('nct_qr_records_2026_2027', JSON.stringify(d)); } catch (err) {}
                return d;
              });
            } else if (k === 'nomination_campaigns' && Array.isArray(d)) {
              setNominationCampaigns(d);
              try { localStorage.setItem('nct_nomination_campaigns_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'nomination_entries' && Array.isArray(d)) {
              setNominationEntries(d);
              try { localStorage.setItem('nct_nomination_entries_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'movement_prizes_list' && Array.isArray(d)) {
              setMovementPrizesList(d);
            } else if (k === 'movement_prize_scores' && typeof d === 'object') {
              setMovementPrizeScores(d);
            } else if (k === 'audit_logs' && Array.isArray(d)) {
              setAuditLogs(d);
            } else if (k === 'clb_global_suspension' && typeof d === 'object') {
              setClbGlobalSuspension(d);
              try {
                localStorage.setItem('nct_clb_global_suspension', JSON.stringify(d));
                localStorage.setItem('nct_clb_suspension_2026_2027', JSON.stringify(d));
              } catch (err) {}
            } else if (k === 'dialogue_list' && Array.isArray(d)) {
              setDialogueList(d);
              try { localStorage.setItem('nct_dialogue_list_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'dialogue_events' && typeof d === 'object') {
              setDialogueEvents(d);
              try { localStorage.setItem('nct_dialogue_events_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'dialogue_delegates' && Array.isArray(d)) {
              setDialogueDelegates(d);
              try { localStorage.setItem('nct_dialogue_delegates_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'dialogue_class_confirmed' && typeof d === 'object') {
              setClassConfirmedDialogue(d);
              try { localStorage.setItem('nct_dialogue_confirmed_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'academic_years_list' && Array.isArray(d) && d.length > 0) {
              setAcademicYearsList(d);
              try { localStorage.setItem('nct_academic_years_list', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'clb_backfill_config' && typeof d === 'object') {
              setClbBackfillConfig(d);
              try { localStorage.setItem('nct_clb_backfill_config', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'party_nominees_list' && Array.isArray(d)) {
              setPartyNomineesList(d);
              try { localStorage.setItem('nct_party_nominees_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k === 'activity_roster' && Array.isArray(d)) {
              setActivityRoster(d);
              try { localStorage.setItem('nct_activity_roster_2026_2027', JSON.stringify(d)); } catch (err) {}
            } else if (k.startsWith('bch_auth_') && typeof d === 'object') {
              const uname = k.replace('bch_auth_', '');
              bchAuthPatches[uname] = d;
              try {
                localStorage.setItem(k, JSON.stringify(d));
              } catch (err) {}
            }
          });

          if (Object.keys(bchAuthPatches).length > 0) {
            setBchList(prev => {
              const updated = prev.map(b => bchAuthPatches[b.username] ? { ...b, ...bchAuthPatches[b.username] } : b);
              const existingUnames = new Set(updated.map(b => b.username));
              const extraBch = Object.keys(bchAuthPatches)
                .filter(u => !existingUnames.has(u) && bchAuthPatches[u]?.username)
                .map(u => bchAuthPatches[u]);
              return [...extraBch, ...updated];
            });
          }

          if (Object.keys(scorePatches).length > 0) {
            setScores(prev => {
              const next = { ...prev };
              Object.keys(scorePatches).forEach(cidKey => {
                if (!hasPendingSyncKey(`scores_cls_${cidKey}`)) {
                  next[cidKey] = scorePatches[cidKey];
                }
              });
              try { localStorage.setItem('nct_scores_2026_2027', JSON.stringify(next)); } catch (err) {}
              return next;
            });
          }
          if (Object.keys(reviewPatches).length > 0) {
            setReviewScores(prev => {
              const next = { ...prev };
              Object.keys(reviewPatches).forEach(cidKey => {
                if (!hasPendingSyncKey(`review_cls_${cidKey}`)) {
                  next[cidKey] = reviewPatches[cidKey];
                }
              });
              try { localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(next)); } catch (err) {}
              return next;
            });
          }
          if (Object.keys(orgPatches).length > 0) {
            setClassOrgData(prev => {
              const next = { ...prev };
              Object.keys(orgPatches).forEach(cidKey => {
                if (!hasPendingSyncKey(`org_cls_${cidKey}`)) {
                  next[cidKey] = orgPatches[cidKey];
                }
              });
              try { localStorage.setItem('nct_class_org_data_2026_2027', JSON.stringify(next)); } catch (err) {}
              return next;
            });
          }
          if (Object.keys(clbProfilePatches).length > 0) {
            setClbList(prev => {
              const nextList = prev.map(c => {
                const p = clbProfilePatches[String(c.id)];
                if (!p) return c;
                return {
                  ...c,
                  ...p,
                  id: c.id,
                  ma: p.ma || c.ma,
                  bcnMembers: Array.isArray(p.bcnMembers) ? p.bcnMembers : (c.bcnMembers || [])
                };
              });
              try {
                localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(nextList));
                localStorage.setItem('nct_clb_details_master_data', JSON.stringify(nextList));
              } catch (err) {}
              return nextList;
            });
          }
        }
      } catch (e) {}
      })(),

      // 2g. v121: Tải 4 bảng chuyên biệt mới (tránh ghi đè chéo & hỗ trợ nhiều năm học)
      (async () => {
      try {
        const [dbClbSess, dbDialogues, dbAppeals, dbAudits] = await Promise.all([
          fetchTablePaginated('lich_sinh_hoat_clb', '*', {}, 'id', false),
          fetchTablePaginated('y_kien_doi_thoai', '*', {}, 'id', false),
          fetchTablePaginated('don_phuc_khao', '*', {}, 'id', false),
          fetchTablePaginated('nhat_ky_tham_dinh', '*', {}, 'id', false)
        ]);
        if (Array.isArray(dbClbSess) && dbClbSess.length > 0) {
          const mapped = dbClbSess.map(r => ({ ...(r.chi_tiet || {}), id: r.id, namHoc: r.nam_hoc, clbId: r.clb_id, tuanThu: r.tuan_thu, ngay: r.ngay, gio: r.gio, loaiLich: r.loai_lich, nhapBoSung: Boolean(r.nhap_bo_sung), trangThai: r.trang_thai }));
          setClbSessions(mapped);
          try { localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(mapped)); } catch (err) {}
        }
        if (Array.isArray(dbDialogues) && dbDialogues.length > 0) {
          const mapped = dbDialogues.map(r => ({ ...(r.chi_tiet || {}), id: r.id, namHoc: r.nam_hoc, dot: r.dot, chuDe: r.chu_de, lopId: r.lop_id, lopTen: r.ten_lop, khoi: r.khoi, trangThai: r.trang_thai, phamViPhanHoi: r.pham_vi_phan_hoi }));
          setDialogueList(mapped);
          try { localStorage.setItem('nct_dialogue_list_2026_2027', JSON.stringify(mapped)); } catch (err) {}
        }
        if (Array.isArray(dbAppeals) && dbAppeals.length > 0) {
          const mapped = dbAppeals.map(r => ({ ...(r.chi_tiet || {}), id: r.id, namHoc: r.nam_hoc, lopId: r.lop_id, tenLop: r.ten_lop, tieuChiMa: r.tieu_chi_ma, trangThai: r.trang_thai }));
          setAppealsList(mapped);
        }
        if (Array.isArray(dbAudits) && dbAudits.length > 0) {
          const mapped = dbAudits.map(r => ({ ...(r.chi_tiet || {}), id: r.id, namHoc: r.nam_hoc, lopId: r.lop_id, tenLop: r.ten_lop, tieuChiMa: r.tieu_chi_ma, nguoiThucHien: r.nguoi_thuc_hien }));
          setAuditLogs(mapped);
        }
      } catch (e) {}
      })(),

      // 2f. Tải danh sách Vinh danh, Học sinh 3 tốt & Đoàn viên ưu tú từ bảng vinh_danh_hoc_sinh
      fetchVinhDanhFromSupabase(),
      fetchQrDedicatedRecords(),

      // 3. Tải danh sách tài khoản BCH (bao gồm cả tài khoản mới thêm)
      (async () => {
      try {
        const { data: dbBCH } = await supabase.from('tai_khoan_bch').select('*');
        if (dbBCH && dbBCH.length > 0) {
          setBchList(prev => {
            const updated = prev.map(b => {
              const m = dbBCH.find(d => d.username === b.username);
              if (m) {
                return {
                  ...b,
                  hoTen: m.ho_ten || b.hoTen,
                  chucVu: m.chuc_vu || b.chucVu,
                  vaiTro: m.vai_tro || b.vaiTro,
                  cacLop: Array.isArray(m.cac_lop_phu_trach) && m.cac_lop_phu_trach.length > 0 ? m.cac_lop_phu_trach : b.cacLop,
                  matKhau: m.mat_khau || b.matKhau,
                  email: m.email || b.email || '',
                  sdt: m.sdt || b.sdt || '',
                  daKichHoat: Boolean(m.da_kich_hoat)
                };
              }
              return b;
            });
            const existingSet = new Set(updated.map(b => b.username));
            const extraFromDb = dbBCH
              .filter(d => d.username && !existingSet.has(d.username))
              .map(d => ({
                username: d.username,
                hoTen: d.ho_ten || d.username,
                chucVu: d.chuc_vu || 'BCH Đoàn trường',
                vaiTro: d.vai_tro || 'bch_lop',
                email: d.email || '',
                sdt: d.sdt || '',
                matKhau: d.mat_khau || 'NCT@2026',
                daKichHoat: Boolean(d.da_kich_hoat),
                cacLop: Array.isArray(d.cac_lop_phu_trach) ? d.cac_lop_phu_trach : []
              }));
            return [...extraFromDb, ...updated];
          });
        }
      } catch (e) {}
      })()
      ]);
    }
    fetchInitialData();
    const unsubSync = subscribeSyncStatus((st) => setCloudSyncStatus(st));
    return () => {
      if (unsubSync) unsubSync();
    };
  }, []);

  // Hàm đồng bộ kéo lại toàn bộ dữ liệu dùng chung từ CSDL (khi chuyển thiết bị hoặc quay lại ứng dụng)
  const refreshAllCloudData = async (silent = true, force = false) => {
    if (typeof window !== 'undefined' && !force) {
      const now = Date.now();
      if (window.__nctLastAllCloudPull && now - window.__nctLastAllCloudPull < 25000) {
        return;
      }
      window.__nctLastAllCloudPull = now;
    }
    if (!silent) setIsRefreshingCloud(true);
    try {
      const [{ data: dbSysData }] = await Promise.all([
        supabase.from('du_lieu_he_thong').select('key_id, data'),
        fetchVinhDanhFromSupabase()
      ]);
      if (Array.isArray(dbSysData) && dbSysData.length > 0) {
        const sPatches = {};
        const rPatches = {};
        const oPatches = {};
        dbSysData.forEach(row => {
          const k = row.key_id;
          const d = row.data;
          if (!k || d === undefined || d === null) return;
          if (k.startsWith('scores_cls_')) sPatches[k.replace('scores_cls_', '')] = d;
          else if (k.startsWith('review_cls_')) rPatches[k.replace('review_cls_', '')] = d;
          else if (k.startsWith('org_cls_')) oPatches[k.replace('org_cls_', '')] = d;
          else if (k === 'clb_sessions' && Array.isArray(d)) setClbSessions(d);
          else if (k === 'clb_members_all' && Array.isArray(d) && d.length > 0) setClbMembers(d);
          else if (k === 'discipline_weekly_scores' && typeof d === 'object') setDisciplineWeeklyScores(d);
          else if (k === 'academic_semester_scores' && typeof d === 'object') setAcademicSemesterScores(d);
          else if (k === 'is_discipline_published') setIsDisciplinePublished(Boolean(typeof d === 'object' ? d.published : d));
          else if (k === 'system_config' && typeof d === 'object') setSystemConfig(prev => ({ ...prev, ...d }));
          else if (k === 'activities_list' && Array.isArray(d)) setActivitiesList(d);
          else if (k === 'activity_registrations' && typeof d === 'object') setActivityRegistrations(d);
          else if (k === 'activity_results' && typeof d === 'object') setActivityResults(d);
          else if (k === 'appeals_list' && Array.isArray(d)) setAppealsList(d);

          else if (k === 'hs3tot_config' && typeof d === 'object') { setHs3totConfig(prev => ({ ...prev, ...d })); try { localStorage.setItem('nct_hs3tot_config_2026_2027', JSON.stringify(d)); } catch (e) {} }
          else if (k === 'hs3tot_class_regs' && typeof d === 'object') { setHs3totClassRegs(d); try { localStorage.setItem('nct_hs3tot_class_regs_2026_2027', JSON.stringify(d)); } catch (e) {} }
          else if (k === 'qr_attendance_sessions' && Array.isArray(d)) { setQrSessions(d); try { localStorage.setItem('nct_qr_sessions_2026_2027', JSON.stringify(d)); } catch (e) {} }
          else if (k === 'qr_attendance_records' && Array.isArray(d)) { setQrRecords(prev => (prev && prev.length > 0) ? prev : d); }
          else if (k === 'nomination_campaigns' && Array.isArray(d)) { setNominationCampaigns(d); try { localStorage.setItem('nct_nomination_campaigns_2026_2027', JSON.stringify(d)); } catch (e) {} }
          else if (k === 'nomination_entries' && Array.isArray(d)) { setNominationEntries(d); try { localStorage.setItem('nct_nomination_entries_2026_2027', JSON.stringify(d)); } catch (e) {} }
          else if (k === 'movement_prizes_list' && Array.isArray(d)) setMovementPrizesList(d);
          else if (k === 'movement_prize_scores' && typeof d === 'object') setMovementPrizeScores(d);
          else if (k === 'audit_logs' && Array.isArray(d)) setAuditLogs(d);
          else if (k === 'clb_global_suspension' && typeof d === 'object') setClbGlobalSuspension(d);
          else if (k === 'dialogue_list' && Array.isArray(d)) { setDialogueList(d); try { localStorage.setItem('nct_dialogue_list_2026_2027', JSON.stringify(d)); } catch (e) {} }
          else if (k === 'dialogue_events' && typeof d === 'object') { setDialogueEvents(d); try { localStorage.setItem('nct_dialogue_events_2026_2027', JSON.stringify(d)); } catch (e) {} }
          else if (k === 'dialogue_delegates' && Array.isArray(d)) { setDialogueDelegates(d); try { localStorage.setItem('nct_dialogue_delegates_2026_2027', JSON.stringify(d)); } catch (e) {} }
          else if (k === 'dialogue_class_confirmed' && typeof d === 'object') { setClassConfirmedDialogue(d); try { localStorage.setItem('nct_dialogue_confirmed_2026_2027', JSON.stringify(d)); } catch (e) {} }
        });
        if (Object.keys(sPatches).length > 0) {
          setScores(prev => {
            const next = { ...prev };
            Object.keys(sPatches).forEach(cidKey => {
              if (!hasPendingSyncKey(`scores_cls_${cidKey}`)) next[cidKey] = sPatches[cidKey];
            });
            try { localStorage.setItem('nct_scores_2026_2027', JSON.stringify(next)); } catch (e) {}
            return next;
          });
        }
        if (Object.keys(rPatches).length > 0) {
          setReviewScores(prev => {
            const next = { ...prev };
            Object.keys(rPatches).forEach(cidKey => {
              if (!hasPendingSyncKey(`review_cls_${cidKey}`)) next[cidKey] = rPatches[cidKey];
            });
            try { localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(next)); } catch (e) {}
            return next;
          });
        }
        if (Object.keys(oPatches).length > 0) {
          setClassOrgData(prev => {
            const next = { ...prev };
            Object.keys(oPatches).forEach(cidKey => {
              if (!hasPendingSyncKey(`org_cls_${cidKey}`)) next[cidKey] = oPatches[cidKey];
            });
            try { localStorage.setItem('nct_class_org_data_2026_2027', JSON.stringify(next)); } catch (e) {}
            return next;
          });
        }
      }
    } catch (e) {}
    if (!silent) setIsRefreshingCloud(false);
  };

  // Tự động đẩy thay đổi chờ khi khóa màn hình / thoát app trên smartphone, và tự kéo bản mới khi quay lại tab
  useEffect(() => {
    let lastCloudPull = Date.now();
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSyncs();
      } else if (document.visibilityState === 'visible') {
        const now = Date.now();
        if (now - lastCloudPull > 6000) {
          lastCloudPull = now;
          if (userRole === 'chidoan' && currentClass?.id) {
            refreshClassDataFromCloud(currentClass.id);
          } else if (userRole === 'admin' && activeTab === 'review' && reviewClassId) {
            refreshClassDataFromCloud(reviewClassId);
          }
          refreshAllCloudData(true);
        }
      }
    };
    const handlePageHide = () => {
      flushPendingSyncs();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
    };
  }, [userRole, currentClass?.id, activeTab, reviewClassId]);

  // Tự động làm mới dữ liệu khi chuyển sang các tab làm việc chính & ghi nhớ tab hiện tại
  useEffect(() => {
    try { sessionStorage.setItem('nct_active_tab_2026_2027', activeTab); } catch (e) {}
    if (activeTab === 'scores' && currentClass?.id) {
      refreshClassDataFromCloud(currentClass.id);
    } else if (activeTab === 'review' && userRole === 'admin') {
      if (reviewClassId) refreshClassDataFromCloud(reviewClassId);
      refreshAllCloudData(true);
    } else if (['clubs', 'activities', 'discipline_academic', 'nominate', 'leaderboard', 'dialogue', 'admin_console'].includes(activeTab)) {
      refreshAllCloudData(true);
    }
  }, [activeTab]);

  // Mở modal đổi thông tin / mật khẩu cá nhân
  const handleOpenProfileModal = () => {
    if (userRole === 'admin' && bchProfile) {
      setProfileForm({
        hoTen: bchProfile.hoTen || '',
        email: bchProfile.email || '',
        sdt: bchProfile.sdt || '',
        oldPass: '',
        newPass: '',
        confirmPass: ''
      });
    } else if (userRole === 'clb' && currentClb) {
      setProfileForm({
        hoTen: currentClb.chuNhiem || '',
        email: currentClb.email || '',
        sdt: currentClb.sdt || '',
        oldPass: '',
        newPass: '',
        confirmPass: ''
      });
    } else if (userRole === 'chidoan' && currentClass) {
      setProfileForm({
        hoTen: currentClass.hoTen || '',
        email: currentClass.email || '',
        sdt: currentClass.sdt || '',
        oldPass: '',
        newPass: '',
        confirmPass: ''
      });
    }
    setProfileMsg({ type: '', text: '' });
    setShowProfileModal(true);
  };

  // Lưu đổi mật khẩu & liên kết cá nhân
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });

    if (mustChangePassword && !String(profileForm.newPass || '').trim()) {
      setProfileMsg({ type: 'error', text: '🔒 Tài khoản đăng nhập lần đầu bắt buộc phải đặt mật khẩu mới!' });
      return;
    }

    if (profileForm.newPass) {
      if (profileForm.newPass.length < 6) {
        setProfileMsg({ type: 'error', text: 'Mật khẩu mới phải có tối thiểu 6 ký tự!' });
        return;
      }
      if (profileForm.newPass !== profileForm.confirmPass) {
        setProfileMsg({ type: 'error', text: 'Xác nhận mật khẩu mới không khớp!' });
        return;
      }
      const extraForbid = [
        currentClass?.ten_lop,
        currentClb?.ma,
        currentClb?.matKhau,
        bchProfile?.username,
        bchProfile?.matKhau
      ];
      if (isWeakOrDefaultPassword(profileForm.newPass, extraForbid)) {
        setProfileMsg({ type: 'error', text: '⚠️ Mật khẩu mới quá yếu hoặc trùng với mật khẩu mặc định! Vui lòng chọn mật khẩu khác an toàn hơn.' });
        return;
      }
    }

    if (userRole === 'admin' && bchProfile) {
      const currentRealPass = bchProfile.matKhau;
      if (!mustChangePassword && profileForm.oldPass && !(await verifyPassword(profileForm.oldPass, currentRealPass))) {
        setProfileMsg({ type: 'error', text: 'Mật khẩu hiện tại không chính xác!' });
        return;
      }

      const finalPass = profileForm.newPass ? await hashPassword(profileForm.newPass) : currentRealPass;

      const updatedProfile = {
        ...bchProfile,
        email: profileForm.email,
        sdt: profileForm.sdt,
        matKhau: finalPass,
        daKichHoat: true
      };
      let remoteOk = false;
      let remoteErrMsg = '';
      try {
        const { error: errBch } = await supabase
          .from('tai_khoan_bch')
          .upsert({
            username: bchProfile.username,
            ho_ten: bchProfile.hoTen || bchProfile.username,
            chuc_vu: bchProfile.chucVu || 'BCH Đoàn trường',
            vai_tro: bchProfile.vaiTro || 'bch_lop',
            email: profileForm.email,
            sdt: profileForm.sdt,
            mat_khau: finalPass,
            da_kich_hoat: true,
            cac_lop_phu_trach: bchProfile.cacLop || []
          }, { onConflict: 'username' });
        if (!errBch) remoteOk = true;
        else remoteErrMsg = errBch.message || '';
      } catch (err) {
        remoteErrMsg = err?.message || '';
      }
      try {
        const { error: errSys } = await supabase.from('du_lieu_he_thong').upsert({
          key_id: `bch_auth_${bchProfile.username}`,
          data: updatedProfile,
          updated_at: new Date().toISOString()
        });
        if (!errSys) remoteOk = true;
        else if (!remoteErrMsg) remoteErrMsg = errSys.message || '';
      } catch (err) {}

      setBchProfile(updatedProfile);
      setBchList(prev => prev.map(b => b.username === bchProfile.username ? updatedProfile : b));
      localStorage.setItem(`bch_auth_${bchProfile.username}`, JSON.stringify(updatedProfile));

      if (remoteOk) {
        setMustChangePassword(false);
        setProfileMsg({ type: 'success', text: '✓ Đã cập nhật và đồng bộ mật khẩu lên CSDL (dùng chung mọi thiết bị)!' });
        setTimeout(() => setShowProfileModal(false), 1500);
      } else {
        setProfileMsg({ type: 'error', text: `⚠️ Mới lưu trên máy này, CHƯA đồng bộ được lên CSDL (${remoteErrMsg || 'Chưa tạo bảng tai_khoan_bch / du_lieu_he_thong'}). Điện thoại sẽ chưa nhận mật khẩu mới!` });
      }

    } else if (userRole === 'clb' && currentClb) {
      const currentRealPass = currentClb.matKhau;
      if (!mustChangePassword && profileForm.oldPass && !(await verifyPassword(profileForm.oldPass, currentRealPass))) {
        setProfileMsg({ type: 'error', text: 'Mật khẩu hiện tại không chính xác!' });
        return;
      }

      const finalPass = profileForm.newPass ? await hashPassword(profileForm.newPass) : currentRealPass;
      const updatedClb = {
        ...currentClb,
        chuNhiem: profileForm.hoTen,
        email: profileForm.email,
        sdt: profileForm.sdt,
        matKhau: finalPass,
        daKichHoat: true
      };

      setCurrentClb(updatedClb);
      setClbList(prev => prev.map(c => c.id === currentClb.id ? updatedClb : c));
      localStorage.setItem(`clb_auth_${currentClb.id}`, JSON.stringify(updatedClb));

      try {
        await supabase.from('tai_khoan_clb').upsert({
          clb_id: currentClb.id,
          ten_clb: currentClb.ten,
          chu_nhiem: updatedClb.chuNhiem,
          email: updatedClb.email,
          sdt: updatedClb.sdt,
          mat_khau: updatedClb.matKhau,
          da_kich_hoat: true
        });
      } catch (err) {}

      setMustChangePassword(false);
      setProfileMsg({ type: 'success', text: '✓ Đã cập nhật thông tin và mật khẩu Chủ nhiệm CLB thành công!' });
      setTimeout(() => setShowProfileModal(false), 1500);
    } else if (userRole === 'chidoan' && currentClass) {
      const currentRealPass = currentClass.matKhau || '123456';
      if (!mustChangePassword && profileForm.oldPass && !(await verifyPassword(profileForm.oldPass, currentRealPass)) && profileForm.oldPass !== currentClass.ten_lop.toLowerCase()) {
        setProfileMsg({ type: 'error', text: 'Mật khẩu hiện tại không chính xác!' });
        return;
      }

      const finalPass = profileForm.newPass ? await hashPassword(profileForm.newPass) : currentRealPass;

      try {
        await supabase
          .from('lop_hoc')
          .update({
            email: profileForm.email,
            sdt: profileForm.sdt,
            ho_ten_dai_dien: profileForm.hoTen,
            mat_khau: finalPass,
            da_kich_hoat: true
          })
          .eq('id', currentClass.id);
      } catch (err) {}

      const updatedCls = {
        ...currentClass,
        email: profileForm.email,
        sdt: profileForm.sdt,
        hoTen: profileForm.hoTen,
        matKhau: finalPass,
        daKichHoat: true
      };
      setCurrentClass(updatedCls);
      setClassesList(prev => prev.map(c => c.id === currentClass.id ? updatedCls : c));
      localStorage.setItem(`chidoan_auth_${currentClass.id}`, JSON.stringify(updatedCls));

      setMustChangePassword(false);
      setProfileMsg({ type: 'success', text: '✓ Đã cập nhật thông tin và mật khẩu Chi đoàn thành công!' });
      setTimeout(() => setShowProfileModal(false), 1500);
    }
  };

  // ADMIN: Mở modal cấp lại mật khẩu
  // Admin: Thêm tài khoản Cán bộ BCH mới
  const handleCreateBchAccount = async (e) => {
    e.preventDefault();
    if (!newBchForm.hoTen.trim() || !newBchForm.username.trim() || !newBchForm.matKhau.trim()) {
      alert('Vui lòng nhập đầy đủ họ tên, tên đăng nhập và mật khẩu!');
      return;
    }
    const cleanUser = newBchForm.username.trim().toLowerCase();
    if (bchList.some(b => b.username.toLowerCase() === cleanUser)) {
      alert('Tên đăng nhập "' + cleanUser + '" đã tồn tại trên hệ thống! Vui lòng chọn tên đăng nhập khác.');
      return;
    }

    let assignedClasses = [];
    if (newBchForm.vaiTro === 'tro_ly' || newBchForm.vaiTro === 'thuong_truc_doan') {
      assignedClasses = ['ALL'];
    } else if (newBchForm.vaiTro === 'bch_clb') {
      assignedClasses = ['20_CLB'];
    } else {
      assignedClasses = newBchForm.cacLop && newBchForm.cacLop.length > 0 ? newBchForm.cacLop : ['10A1', '10A2'];
    }

    const newAccount = {
      username: cleanUser,
      matKhau: await hashPassword(newBchForm.matKhau.trim()),
      hoTen: newBchForm.hoTen.trim(),
      chucVu: newBchForm.chucVu.trim(),
      vaiTro: newBchForm.vaiTro,
      cacLop: assignedClasses,
      moTa: newBchForm.moTa.trim() || ('Phụ trách: ' + assignedClasses.join(', '))
    };

    setBchList(prev => [newAccount, ...prev]);
    localStorage.setItem('bch_auth_' + cleanUser, JSON.stringify(newAccount));
    try {
      await supabase.from('tai_khoan_bch').upsert({
        username: cleanUser,
        ho_ten: newAccount.hoTen,
        chuc_vu: newAccount.chucVu,
        vai_tro: newAccount.vaiTro,
        email: '',
        sdt: '',
        mat_khau: newAccount.matKhau,
        da_kich_hoat: true,
        cac_lop_phu_trach: assignedClasses
      }, { onConflict: 'username' });
    } catch (err) {}
    syncStateToSupabase(`bch_auth_${cleanUser}`, newAccount);
    setShowCreateBchModal(false);
    setNewBchForm({
      hoTen: '',
      chucVu: 'Ủy viên BCH Đoàn trường',
      vaiTro: 'bch_lop',
      username: '',
      matKhau: '',
      khoiPhuTrach: '10',
      cacLop: ['10A1', '10A2', '10A3', '10A4', '10B5'],
      moTa: ''
    });
    alert('✓ Đã tạo thành công tài khoản Cán bộ BCH: ' + newAccount.hoTen + ' (' + newAccount.chucVu + ')!');
  };

  // Admin: Xóa tài khoản Cán bộ BCH
  const handleDeleteBchAccount = (username) => {
    if (username === 'troly.leminhtrong' || username === bchProfile?.username) {
      alert('⚠️ Không thể xóa tài khoản Quản trị viên tối cao đang đăng nhập!');
      return;
    }
    const target = bchList.find(b => b.username === username);
    if (!target) return;
    if (window.confirm('Đồng chí có chắc chắn muốn xóa tài khoản của cán bộ "' + target.hoTen + '" (' + target.chucVu + ') khỏi hệ thống? Thao tác này không thể hoàn tác!')) {
      setBchList(prev => prev.filter(b => b.username !== username));
      localStorage.removeItem('bch_auth_' + username);
      alert('✓ Đã xóa tài khoản cán bộ ' + target.hoTen + ' thành công!');
    }
  };

  const handleOpenResetModal = (account, type) => {
    let defPass = '123456';
    if (type === 'chidoan') {
      defPass = '123456';
    } else if (type === 'clb') {
      defPass = account.matKhauDefault || `NCT@${(account.ma || '').replace('clb.', '').toLowerCase()}`;
    } else {
      defPass = account.matKhauDefault || 'NCT@2026';
    }
    setResetTarget({
      ...account,
      type: type,
      defaultPass: defPass
    });
    setNewAdminAssignedPass('');
    setAdminResetMsg('');
    setShowResetModal(true);
  };

  // ADMIN: Xóa vĩnh viễn tài khoản CLB (Dùng khi lập nhầm hoặc chưa hoạt động)
  const handleDeleteClbAccount = async (clbId, clbTen) => {
    if (window.confirm(`CẢNH BÁO: Thao tác này sẽ XÓA VĨNH VIỄN Câu lạc bộ "${clbTen}" cùng danh sách thành viên khỏi hệ thống và CSDL!\n\nNếu CLB đã từng hoạt động và cần lưu lịch sử, vui lòng bấm Hủy và chọn nút "⏸️ Giải thể".\n\nXác nhận XÓA VĨNH VIỄN?`)) {
      const updated = clbList.filter(c => c.id !== clbId);
      setClbList(updated);
      const remainingMembers = clbMembers.filter(m => m.clbId !== clbId);
      setClbMembers(remainingMembers);
      try {
        localStorage.setItem('nct_clb_details_master_data', JSON.stringify(updated));
        localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(updated));
        localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(remainingMembers));
        localStorage.removeItem(`clb_auth_${clbId}`);
      } catch (e) {}
      try { await supabase.from('tai_khoan_clb').delete().eq('clb_id', clbId); } catch (e) {}
      try { await supabase.from('thanh_vien_clb').delete().eq('clb_id', clbId); } catch (e) {}
      alert(`✓ Đã xóa vĩnh viễn CLB "${clbTen}" khỏi hệ thống!`);
    }
  };

  // ADMIN: Lưu đổi tên / lĩnh vực CLB (giữ nguyên ID & toàn bộ thành viên, điểm VI.4)
  const handleSaveClbMeta = async (e) => {
    e.preventDefault();
    if (!editClbMetaForm.tenMoi.trim()) {
      alert('Vui lòng nhập tên mới cho Câu lạc bộ!');
      return;
    }
    const updatedList = clbList.map(c => {
      if (c.id !== editClbMetaForm.id) return c;
      const updatedObj = {
        ...c,
        ten: editClbMetaForm.tenMoi.trim(),
        ma: (editClbMetaForm.ma || c.ma).trim().toUpperCase(),
        linhVuc: editClbMetaForm.linhVuc || c.linhVuc
      };
      try {
        localStorage.setItem(`clb_auth_${c.id}`, JSON.stringify(updatedObj));
      } catch (err) {}
      return updatedObj;
    });

    setClbList(updatedList);
    try {
      localStorage.setItem('nct_clb_details_master_data', JSON.stringify(updatedList));
      localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(updatedList));
    } catch (err) {}

    if (currentClb && currentClb.id === editClbMetaForm.id) {
      setCurrentClb(prev => ({
        ...prev,
        ten: editClbMetaForm.tenMoi.trim(),
        ma: (editClbMetaForm.ma || prev.ma).trim().toUpperCase(),
        linhVuc: editClbMetaForm.linhVuc || prev.linhVuc
      }));
    }

    try {
      await supabase.from('tai_khoan_clb').upsert({
        clb_id: editClbMetaForm.id,
        ten_clb: editClbMetaForm.tenMoi.trim(),
        linh_vuc: editClbMetaForm.linhVuc,
        ma_clb: (editClbMetaForm.ma || '').trim().toUpperCase()
      });
    } catch (err) {}

    setAuditLogs(prev => [{
      id: Date.now(),
      thoiGian: new Date().toLocaleString('vi-VN'),
      nguoiThucHien: bchProfile?.hoTen || 'Trợ lý thanh niên',
      chiDoan: `CLB #${editClbMetaForm.id}`,
      tieuChi: 'Đổi tên CLB',
      diemCu: editClbMetaForm.tenCu,
      diemMoi: editClbMetaForm.tenMoi.trim(),
      lyDo: editClbMetaForm.lyDo.trim() || 'Kiện toàn / đổi tên CLB theo quyết định Đoàn trường'
    }, ...prev]);

    setShowEditClbMetaModal(false);
    alert(`✓ Đã đổi tên thành công từ "${editClbMetaForm.tenCu}" sang "${editClbMetaForm.tenMoi.trim()}"! Toàn bộ thành viên và điểm thưởng VI.4 của các lớp được giữ nguyên.`);
  };

  // ADMIN: Xác nhận Giải thể / Ngưng hoạt động CLB
  const handleConfirmDissolveClb = async (e) => {
    e.preventDefault();
    if (!dissolveClbTarget) return;
    const dropPoints = !dissolveKeepPoints;
    const updatedList = clbList.map(c => {
      if (c.id !== dissolveClbTarget.id) return c;
      const updatedObj = {
        ...c,
        trangThai: 'giai_the',
        giaiTheBoDiem: dropPoints,
        lyDoGiaiThe: dissolveReason.trim() || 'Ngừng hoạt động / Giải thể theo quyết định Đoàn trường'
      };
      try {
        localStorage.setItem(`clb_auth_${c.id}`, JSON.stringify(updatedObj));
      } catch (err) {}
      return updatedObj;
    });

    setClbList(updatedList);
    try {
      localStorage.setItem('nct_clb_details_master_data', JSON.stringify(updatedList));
      localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(updatedList));
    } catch (err) {}

    try {
      await supabase.from('tai_khoan_clb').upsert({
        clb_id: dissolveClbTarget.id,
        ten_clb: dissolveClbTarget.ten,
        trang_thai: 'giai_the',
        giai_the_bo_diem: dropPoints
      });
    } catch (err) {}

    setAuditLogs(prev => [{
      id: Date.now(),
      thoiGian: new Date().toLocaleString('vi-VN'),
      nguoiThucHien: bchProfile?.hoTen || 'Trợ lý thanh niên',
      chiDoan: `CLB ${dissolveClbTarget.ten}`,
      tieuChi: 'Giải thể CLB',
      diemCu: 'Đang hoạt động',
      diemMoi: dropPoints ? 'Giải thể (Gỡ điểm VI.4)' : 'Giải thể (Bảo lưu điểm VI.4)',
      lyDo: dissolveReason.trim() || 'Ngừng hoạt động theo quyết định Đoàn trường'
    }, ...prev]);

    setShowDissolveClbModal(false);
    setDissolveClbTarget(null);
    alert(`✓ Đã chuyển Câu lạc bộ "${dissolveClbTarget.ten}" sang trạng thái ĐÃ GIẢI THỂ (Đã khóa đăng nhập).`);
  };

  // ADMIN: Mở lại hoạt động cho CLB đã giải thể
  const handleReactivateClb = async (clbId, clbTen) => {
    if (!window.confirm(`Xác nhận kích hoạt hoạt động trở lại cho Câu lạc bộ "${clbTen}"?`)) return;
    const updatedList = clbList.map(c => {
      if (c.id !== clbId) return c;
      const updatedObj = { ...c, trangThai: 'hoat_dong', giaiTheBoDiem: false };
      try { localStorage.setItem(`clb_auth_${c.id}`, JSON.stringify(updatedObj)); } catch (err) {}
      return updatedObj;
    });
    setClbList(updatedList);
    try {
      localStorage.setItem('nct_clb_details_master_data', JSON.stringify(updatedList));
      localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(updatedList));
    } catch (err) {}
    try {
      await supabase.from('tai_khoan_clb').upsert({
        clb_id: clbId,
        ten_clb: clbTen,
        trang_thai: 'hoat_dong',
        giai_the_bo_diem: false
      });
    } catch (err) {}
    alert(`✓ Đã mở lại hoạt động và quyền đăng nhập cho CLB "${clbTen}"!`);
  };

  // ADMIN: Cấp tài khoản CLB mới
  const handleCreateClbSubmit = async (e) => {
    e.preventDefault();
    if (!newClbForm.ten.trim()) {
      alert('Vui lòng nhập tên Câu lạc bộ!');
      return;
    }
    const cleanMa = (newClbForm.ma.trim() || newClbForm.ten.trim().split(' ').map(w => w[0]).join('')).toUpperCase();
    const cleanUser = newClbForm.username.trim() || `clb.${cleanMa.toLowerCase()}`;
    const defaultPass = newClbForm.matKhau.trim() || `NCT@${cleanMa.toLowerCase()}`;

    const nextId = Math.max(...clbList.map(c => c.id || 0), 0) + 1;
    const newClbItem = {
      id: nextId,
      ma: cleanMa,
      ten: newClbForm.ten.trim(),
      linhVuc: newClbForm.linhVuc,
      username: cleanUser,
      matKhau: defaultPass,
      email: newClbForm.email.trim() || `${cleanUser}@gmail.com`,
      sdt: newClbForm.sdt.trim() || 'Chưa cập nhật',
      logo: '/logo-truong.png',
      fanpage: '',
      chuNhiem: newClbForm.chuNhiem.trim() || 'Chủ nhiệm CLB',
      bcnMembers: newClbForm.chuNhiem.trim() ? [{ id: Date.now(), hoTen: newClbForm.chuNhiem.trim(), chucVu: 'Chủ nhiệm', lop: '11A1' }] : [],
      moTa: newClbForm.moTa.trim() || `Câu lạc bộ ${newClbForm.ten.trim()} trường THPT Nguyễn Công Trứ`,
      gvHuongDan: newClbForm.gvHuongDan.trim() || 'Chưa cập nhật (Đang kiện toàn)',
      toChuyenMon: newClbForm.toChuyenMon.trim() || 'Đoàn Thanh Niên',
      sdtGv: '',
      emailGv: '',
      diaDiemMacDinh: newClbForm.diaDiemMacDinh.trim() || 'Phòng sinh hoạt CLB / Khuôn viên trường',
      daKichHoat: false
    };

    const updatedClbList = [...clbList, { ...newClbItem, trangThai: 'hoat_dong', giaiTheBoDiem: false }];
    setClbList(updatedClbList);
    try {
      localStorage.setItem('nct_clb_details_master_data', JSON.stringify(updatedClbList));
      localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(updatedClbList));
      localStorage.setItem(`clb_auth_${nextId}`, JSON.stringify(newClbItem));
    } catch (err) {}

    try {
      await supabase.from('tai_khoan_clb').upsert({
        clb_id: nextId,
        ten_clb: newClbItem.ten,
        linh_vuc: newClbItem.linhVuc,
        ma_clb: newClbItem.ma,
        chu_nhiem: newClbItem.chuNhiem,
        email: newClbItem.email,
        sdt: newClbItem.sdt,
        mat_khau: newClbItem.matKhau,
        da_kich_hoat: false,
        trang_thai: 'hoat_dong',
        giai_the_bo_diem: false
      });
    } catch (err) {}

    setShowCreateClbModal(false);
    setNewClbForm({
      ten: '', ma: '', linhVuc: 'Ngoại ngữ & Học thuật', username: '', matKhau: '',
      email: '', sdt: '', chuNhiem: '', gvHuongDan: '', toChuyenMon: 'Đoàn Thanh Niên',
      diaDiemMacDinh: 'Phòng sinh hoạt CLB / Khuôn viên trường', moTa: ''
    });
    alert(`✓ Đã cấp tài khoản thành công cho Câu lạc bộ: "${newClbItem.ten}"! (User: ${cleanUser} | Pass khởi tạo: ${defaultPass})`);
  };

  // ADMIN: Thực hiện cấp lại mật khẩu (Hỗ trợ Chi đoàn, BCH và Câu Lạc Bộ)
  const handleAdminConfirmReset = async (isResetToDefault = false) => {
    if (!resetTarget) return;
    const rawFinalPass = isResetToDefault 
      ? (resetTarget.defaultPass || (resetTarget.type === 'chidoan' ? '123456' : 'NCT@2026'))
      : newAdminAssignedPass.trim();
    const finalPass = isResetToDefault ? rawFinalPass : await hashPassword(rawFinalPass);

    if (!finalPass) {
      setAdminResetMsg('Vui lòng nhập mật khẩu mới hoặc bấm Khôi phục mặc định!');
      return;
    }

    try {
      if (resetTarget.type === 'chidoan') {
        try {
          await supabase
            .from('lop_hoc')
            .update({ mat_khau: finalPass, da_kich_hoat: !isResetToDefault })
            .eq('id', resetTarget.id);
        } catch (e) {}

        setClassesList(prev => prev.map(c => c.id === resetTarget.id ? { ...c, matKhau: finalPass, daKichHoat: !isResetToDefault } : c));
        localStorage.setItem(`chidoan_auth_${resetTarget.id}`, JSON.stringify({
          ...(JSON.parse(localStorage.getItem(`chidoan_auth_${resetTarget.id}`) || '{}')),
          matKhau: finalPass,
          daKichHoat: !isResetToDefault
        }));
      } else if (resetTarget.type === 'clb') {
        try {
          await supabase
            .from('tai_khoan_clb')
            .upsert({
              clb_id: resetTarget.id,
              ten_clb: resetTarget.ten,
              mat_khau: finalPass,
              da_kich_hoat: !isResetToDefault
            });
        } catch (e) {}

        const updatedClbList = clbList.map(c => c.id === resetTarget.id ? { ...c, matKhau: finalPass, daKichHoat: !isResetToDefault } : c);
        setClbList(updatedClbList);
        localStorage.setItem(`clb_auth_${resetTarget.id}`, JSON.stringify({
          ...(JSON.parse(localStorage.getItem(`clb_auth_${resetTarget.id}`) || '{}')),
          matKhau: finalPass,
          daKichHoat: !isResetToDefault
        }));
        localStorage.setItem('nct_clb_list_2026_2027', JSON.stringify(updatedClbList));
      } else {
        // bch
        const targetUname = resetTarget.username || resetTarget.id || resetTarget.ma;
        const targetBchObj = bchList.find(b => b.username === targetUname) || DEFAULT_BCH_ACCOUNTS.find(b => b.username === targetUname) || {};
        const nextBchObj = {
          ...targetBchObj,
          ...(JSON.parse(localStorage.getItem(`bch_auth_${targetUname}`) || '{}')),
          username: targetUname,
          matKhau: finalPass,
          daKichHoat: !isResetToDefault
        };
        try {
          await supabase
            .from('tai_khoan_bch')
            .upsert({
              username: targetUname,
              ho_ten: nextBchObj.hoTen || targetUname,
              chuc_vu: nextBchObj.chucVu || 'BCH Đoàn trường',
              vai_tro: nextBchObj.vaiTro || 'bch_lop',
              email: nextBchObj.email || '',
              sdt: nextBchObj.sdt || '',
              mat_khau: finalPass,
              da_kich_hoat: !isResetToDefault,
              cac_lop_phu_trach: nextBchObj.cacLop || []
            }, { onConflict: 'username' });
        } catch (e) {}
        syncStateToSupabase(`bch_auth_${targetUname}`, nextBchObj);

        setBchList(prev => prev.map(b => b.username === targetUname ? { ...b, matKhau: finalPass, daKichHoat: !isResetToDefault } : b));
        localStorage.setItem(`bch_auth_${targetUname}`, JSON.stringify(nextBchObj));
      }

      setAdminResetMsg(`✓ Cấp lại mật khẩu thành công! Mật khẩu mới là: ${rawFinalPass} (Đã mã hóa SHA-256)`);
      setTimeout(() => setShowResetModal(false), 2200);
    } catch (err) {
      setAdminResetMsg('Lỗi cập nhật: ' + err.message);
    }
  };

  // ADMIN: Cập nhật & đồng bộ Lệnh nghỉ sinh hoạt 20 CLB toàn trường lên CSDL
  const handleUpdateClbGlobalSuspension = (updatedObj, immediate = true) => {
    setClbGlobalSuspension(updatedObj);
    try {
      localStorage.setItem('nct_clb_global_suspension', JSON.stringify(updatedObj));
      localStorage.setItem('nct_clb_suspension_2026_2027', JSON.stringify(updatedObj));
    } catch (e) {}
    if (immediate) {
      syncStateToSupabase('clb_global_suspension', updatedObj);
    } else {
      syncDebouncedToSupabase('clb_global_suspension', updatedObj, 800);
    }
  };

  // ADMIN: Lưu cấu hình đợt thi đua & khóa/mở nộp bài
  const handleSaveSystemConfig = async () => {
    setAdminConfigMsg('Đang lưu cấu hình...');
    try {
      await supabase
        .from('cau_hinh_he_thong')
        .upsert({
          id: 'config_chinh',
          ten_dot_thi_dua: systemConfig.tenDotThiDua,
          han_chot_nop: systemConfig.hanChotNop,
          da_khoa_nop_bai: systemConfig.daKhoaNopBai,
          thong_bao_toan_truong: systemConfig.thongBaoToanTruong,
          updated_at: new Date().toISOString()
        });
      await syncStateToSupabase('system_config', systemConfig);
      localStorage.setItem('nct_system_config', JSON.stringify(systemConfig));
      setAdminConfigMsg('✓ Đã lưu cấu hình hoạt động hệ thống thành công!');
      setTimeout(() => setAdminConfigMsg(''), 4000);
    } catch (err) {
      localStorage.setItem('nct_system_config', JSON.stringify(systemConfig));
      setAdminConfigMsg('✓ Đã lưu cấu hình vào bộ nhớ máy!');
      setTimeout(() => setAdminConfigMsg(''), 4000);
    }
  };

    // CLB: Đăng ký tài khoản Chủ nhiệm lần đầu
  const handleRegisterClbAccount = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!clbRegData.email || !clbRegData.email.includes('@')) {
      setLoginError('Vui lòng nhập địa chỉ email hợp lệ của Câu lạc bộ!');
      return;
    }
    if (!clbRegData.matKhau || clbRegData.matKhau.length < 6) {
      setLoginError('Mật khẩu phải có tối thiểu 6 ký tự!');
      return;
    }
    if (clbRegData.matKhau !== clbRegData.xacNhanMatKhau) {
      setLoginError('Xác nhận mật khẩu không trùng khớp!');
      return;
    }

    const targetClb = clbList.find(c => String(c.id) === String(clbRegData.clbId));
    if (!targetClb) return;

    const hashedClbPass = await hashPassword(clbRegData.matKhau);
    const updatedClb = {
      ...targetClb,
      email: clbRegData.email.trim(),
      sdt: clbRegData.sdt.trim(),
      matKhau: hashedClbPass,
      daKichHoat: true
    };

    setClbList(prev => prev.map(c => c.id === targetClb.id ? updatedClb : c));
    localStorage.setItem(`clb_auth_${targetClb.id}`, JSON.stringify(updatedClb));

    try {
      await supabase.from('tai_khoan_clb').upsert({
        clb_id: targetClb.id,
        ten_clb: targetClb.ten,
        email: updatedClb.email,
        sdt: updatedClb.sdt,
        mat_khau: updatedClb.matKhau,
        da_kich_hoat: true
      });
    } catch (err) {}

    setUserRole('clb');
    setCurrentClb(updatedClb);
    setShowLoginModal(false);
    setActiveTab('clubs');
    alert(`✓ Chúc mừng Ban Chủ nhiệm ${updatedClb.ten} đã thiết lập tài khoản và mật khẩu thành công!`);
  };

  // CLB: Đăng nhập Chủ nhiệm CLB
  const handleClbLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    const targetClb = clbList.find(c => String(c.id) === String(clbSelectedId));
    if (!targetClb) return;
    if (targetClb.trangThai === 'giai_the') {
      setLoginError(`Câu lạc bộ "${targetClb.ten}" đã ngừng hoạt động / giải thể theo quyết định của Đoàn trường nên tài khoản đã bị khóa!`);
      return;
    }

    const clbLockKey = `clb_${targetClb.id}`;
    const lockInfo = checkLoginLock(clbLockKey);
    if (lockInfo.locked) {
      setLoginError(`🔒 Tài khoản ${targetClb.ten} đang tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${lockInfo.remainingSec} giây!`);
      return;
    }

    let savedAuth = null;
    try {
      const localStr = localStorage.getItem(`clb_auth_${targetClb.id}`);
      if (localStr) savedAuth = JSON.parse(localStr);
    } catch (e) {}

    const enteredClbPass = String(clbLoginPass || '').trim();
    if (!enteredClbPass) {
      setLoginError('Vui lòng nhập mật khẩu Chủ nhiệm Câu lạc bộ!');
      return;
    }
    const defaultClbPasses = new Set(['123456', 'NCT@2026', `NCT@${targetClb.ma.toLowerCase()}`]);
    const customPass = savedAuth?.matKhau || (targetClb.daKichHoat ? targetClb.matKhau : null);
    const hasCustomClbPass = Boolean(customPass && !defaultClbPasses.has(String(customPass).trim()));
    const validPasses = hasCustomClbPass
      ? [customPass]
      : [targetClb.matKhau, savedAuth?.matKhau, '123456', 'NCT@2026', `NCT@${targetClb.ma.toLowerCase()}`].filter(Boolean);
    let isClbPassOk = false;
    for (const vp of validPasses) {
      if (await verifyPassword(enteredClbPass, vp)) { isClbPassOk = true; break; }
    }

    if (isClbPassOk) {
      clearLoginFailures(clbLockKey);
      const activeClb = savedAuth ? { ...savedAuth, ...targetClb } : targetClb;
      const isActivated = Boolean(activeClb.daKichHoat || hasCustomClbPass);
      try {
        localStorage.setItem(`clb_auth_${activeClb.id}`, JSON.stringify(activeClb));
      } catch (e) {}
      createAuthSession('clb', activeClb.id, activeClb.ten);
      setUserRole('clb');
      setCurrentClb(activeClb);
      setClbViewingId(null);
      setShowLoginModal(false);
      setActiveTab('clubs');
      if (!isActivated) {
        setProfileForm({
          hoTen: activeClb.chuNhiem || '',
          email: activeClb.email || '',
          sdt: activeClb.sdt || '',
          oldPass: '',
          newPass: '',
          confirmPass: ''
        });
        setProfileMsg({ type: '', text: '' });
        setMustChangePassword(true);
        setShowProfileModal(true);
      }
    } else {
      const failInfo = recordLoginFailure(clbLockKey);
      if (failInfo.locked) {
        setLoginError(`🔒 Nhập sai quá 5 lần liên tiếp! Tài khoản ${targetClb.ten} bị tạm khóa trong ${failInfo.remainingSec} giây.`);
      } else {
        setLoginError(`Mật khẩu Chủ nhiệm ${targetClb.ten} không chính xác! (Còn ${failInfo.attemptsLeft} lần thử trước khi tạm khóa)`);
      }
    }
  };

  // CLB: Thêm thành viên mới (Lưu 2 tầng: LocalStorage + Supabase)
  const handleAddMemberSubmit = async (e) => {
    e.preventDefault();
    if (!newMemberForm.hoTen.trim()) return;
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const cls = DEFAULT_CLASSES.find(c => String(c.id) === String(newMemberForm.lopId));
    if (!cls) return;

    const newMem = {
      id: Date.now(),
      clbId: targetClbId,
      hoTen: newMemberForm.hoTen.trim(),
      lopId: cls.id,
      tenLop: cls.ten_lop,
      vaiTro: newMemberForm.vaiTro,
      laNongCot: Boolean(newMemberForm.laNongCot),
      trangThai: 'tich_cuc'
    };

    setClbMembers(prev => {
      const nextMems = [newMem, ...prev];
      try {
        localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(nextMems));
      } catch (err) {}
      syncStateToSupabase('clb_members_all', nextMems);
      return nextMems;
    });
    try {
      await supabase.from('thanh_vien_clb').upsert({
        id: String(newMem.id),
        clb_id: newMem.clbId,
        ho_ten: newMem.hoTen,
        lop_id: newMem.lopId,
        ten_lop: newMem.tenLop,
        vai_tro: newMem.vaiTro,
        la_nong_cot: newMem.laNongCot,
        trang_thai: newMem.trangThai
      });
    } catch (err) {}
    setShowAddMemberModal(false);
    setNewMemberForm({ hoTen: '', lopId: '1', vaiTro: 'Thành viên nòng cốt', laNongCot: true });
    alert(`✓ Đã thêm thành viên ${newMem.hoTen} (${newMem.tenLop}) vào CLB!`);
  };

  // CLB: Xóa thành viên (Đồng bộ LocalStorage + Supabase)
  const handleDeleteMember = async (memberId) => {
    if (window.confirm('Đồng chí có chắc chắn muốn xóa thành viên này khỏi danh sách CLB?')) {
      setClbMembers(prev => {
        const nextMems = prev.filter(m => m.id !== memberId);
        try {
          localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(nextMems));
        } catch (err) {}
        syncStateToSupabase('clb_members_all', nextMems);
        return nextMems;
      });
      try {
        await supabase.from('thanh_vien_clb').delete().eq('id', String(memberId));
      } catch (err) {}
    }
  };

  // CLB: Bật/tắt trạng thái nòng cốt (Đồng bộ LocalStorage + Supabase)
  const handleToggleMemberActive = async (memberId) => {
    let nextNongCot = null;
    setClbMembers(prev => {
      const nextMems = prev.map(m => {
        if (m.id === memberId) {
          nextNongCot = !m.laNongCot;
          return { ...m, laNongCot: nextNongCot };
        }
        return m;
      });
      try {
        localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(nextMems));
      } catch (err) {}
      syncStateToSupabase('clb_members_all', nextMems);
      return nextMems;
    });
    if (nextNongCot !== null) {
      try {
        await supabase.from('thanh_vien_clb').update({ la_nong_cot: nextNongCot }).eq('id', String(memberId));
      } catch (err) {}
    }
  };

  // TRỢ LÝ THANH NIÊN: Bật/Tắt công bố Điểm Toàn Diện (Khóa bảo vệ kết quả)
  const handleTogglePublishDiscipline = () => {
    const nextState = !isDisciplinePublished;
    setIsDisciplinePublished(nextState);
    try {
      localStorage.setItem('nct_is_discipline_published_2026_2027', JSON.stringify(nextState));
    } catch(e) {}
    syncStateToSupabase('is_discipline_published', { published: nextState });
    alert(nextState 
      ? '📢 ĐÃ CHÍNH THỨC CÔNG BỐ ĐIỂM THI ĐUA TOÀN DIỆN!\n\nToàn thể 58 Chi đoàn lớp và học sinh toàn trường hiện đã có thể tra cứu xếp hạng Toàn diện (Kỷ luật x3 + Học tập x3 + Phong trào) tại Mục 04.' 
      : '🔒 ĐÃ TẠM KHÓA CÔNG BỐ ĐIỂM TOÀN DIỆN!\n\nCác lớp sẽ chỉ xem được Điểm Phong trào 29 tiêu chí, không xem được Điểm Kỷ luật và Học tập khi Hội đồng thi đua đang thẩm định.');
  };

  // ADMIN / TRỢ LÝ: Lưu thay đổi phân công Giáo viên Chủ nhiệm (GVCN)
  const handleSaveGvcn = (e) => {
    e.preventDefault();
    if (!editGvcnForm.gvMoi.trim()) {
      alert('Vui lòng nhập họ và tên Giáo viên Chủ nhiệm mới!');
      return;
    }
    const targetId = parseInt(editGvcnForm.classId, 10);
    const gvMoiTen = editGvcnForm.gvMoi.trim();

    setClassesList(prev => {
      const nextList = prev.map(c => c.id === targetId ? { ...c, gv: gvMoiTen, sdtGv: editGvcnForm.sdtGv.trim() } : c);
      try {
        localStorage.setItem('nct_gvcn_assignments_2026_2027', JSON.stringify(nextList));
        const gvMap = {};
        nextList.forEach(c => { gvMap[c.id] = { gv: c.gv, sdtGv: c.sdtGv || '' }; });
        syncStateToSupabase('gvcn_assignments', gvMap);
      } catch(err) {}
      return nextList;
    });

    // Thêm vào nhật ký audit logs
    const newAudit = {
      id: Date.now(),
      thoiGian: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('vi-VN'),
      nguoiThucHien: bchProfile?.hoTen || 'Thầy Lê Minh Trọng (Trợ lý TN)',
      tenLop: editGvcnForm.tenLop,
      khoi: editGvcnForm.tenLop.startsWith('10') ? 10 : (editGvcnForm.tenLop.startsWith('11') ? 11 : 12),
      tieuChiMa: 'GVCN',
      tieuChiTen: 'Điều chỉnh phân công GVCN',
      diemCu: 0,
      diemMoi: 0,
      lyDo: `Đổi GVCN từ "${editGvcnForm.gvCu}" sang "${gvMoiTen}"${editGvcnForm.lyDo ? ` (Lý do: ${editGvcnForm.lyDo})` : ''}`
    };
    setAuditLogs(prev => [newAudit, ...prev]);

    setShowEditGvcnModal(false);
    alert(`✓ Đã cập nhật thành công GVCN lớp ${editGvcnForm.tenLop} thành: ${gvMoiTen}!`);
  };

  // CLB & ADMIN: Xóa lịch sinh hoạt đã đăng ký (lịch báo nghỉ hoặc đăng ký sai để đăng ký lại)
  const handleDeleteSession = (sessionId) => {
    const sess = clbSessions.find(s => s.id === sessionId);
    if (!sess) return;
    const isOff = sess.loaiLich === 'nghi_sinh_hoat';
    const label = isOff 
      ? `lịch báo nghỉ ngày ${sess.ngay}` 
      : `buổi sinh hoạt ngày ${sess.ngay} ("${sess.noiDung}")`;
    if (window.confirm(`Đồng chí có chắc chắn muốn XÓA ${label} không?\n\nSau khi xóa, CLB có thể tự do đăng ký lại lịch mới hoặc điều chỉnh nội dung.`)) {
      setClbSessions(prev => {
        const updated = prev.filter(s => s.id !== sessionId);
        try {
          localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(updated));
        } catch (e) {}
        syncStateToSupabase('clb_sessions', updated);
        return updated;
      });
      alert('✓ Đã xóa lịch đăng ký thành công! Bạn có thể thực hiện đăng ký mới.');
    }
  };

  // CLB: Đăng ký lịch sinh hoạt tuần mới (v121: kiểm soát nhập bổ sung & khóa tuần nghỉ đồng loạt)
  const handleAddSessionSubmit = (e) => {
    e.preventDefault();
    const isOff = newSessionForm.loaiLich === 'nghi_sinh_hoat';
    const isBackfillCheck = Boolean(newSessionForm.nhapBoSung) && !isOff;
    const selWeekName = newSessionForm.tuanThu || 'Tuần 01';
    const activeWks = getAcademicWeeksForYear(selectedAcademicYear);
    const matchedWeekObj = activeWks.find(w => w.ten === selWeekName);
    const suspendedWeeksArr = Array.isArray(clbGlobalSuspension?.suspendedWeeks) ? clbGlobalSuspension.suspendedWeeks : [];

    if (userRole === 'clb' && isBackfillCheck) {
      const todayIso = new Date().toISOString().slice(0, 10);
      const isAutoExpired = Boolean(clbBackfillConfig?.autoCloseDate && todayIso > clbBackfillConfig.autoCloseDate);
      if (!clbBackfillConfig?.isOpen || isAutoExpired) {
        alert('🔒 Cổng "Nhập bổ sung tuần đã qua" hiện đang KHÓA theo quy định của Đoàn trường. Vui lòng liên hệ Trợ lý Thanh niên nếu cần mở bổ sung!');
        return;
      }
      if (!String(newSessionForm.linkMinhChung || '').trim()) {
        alert('⚠️ Khi nhập bổ sung tuần đã qua, CLB bắt buộc phải đính kèm Link minh chứng (ảnh chụp/danh sách điểm danh)!');
        return;
      }
    }
    if (!isOff && matchedWeekObj && (matchedWeekObj.isHoliday || suspendedWeeksArr.includes(matchedWeekObj.id))) {
      alert(`⛔ ${matchedWeekObj.ten} nằm trong danh sách TUẦN NGHỈ SINH HOẠT ĐỒNG LOẠT toàn trường nên không thể đăng ký hoặc nhập bổ sung lịch sinh hoạt!`);
      return;
    }
    if (!isOff && !newSessionForm.noiDung.trim()) return;
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const activeMembersCount = clbMembers.filter(m => String(m.clbId) === String(targetClbId)).length || 0;

    const khungGio = isOff 
      ? 'Cả tuần'
      : ((newSessionForm.gioBatDau && newSessionForm.gioKetThuc)
          ? `${newSessionForm.gioBatDau} - ${newSessionForm.gioKetThuc}`
          : (newSessionForm.gioBatDau || newSessionForm.gioKetThuc || '15:30 - 17:00'));

    const isBackfill = Boolean(newSessionForm.nhapBoSung) && !isOff;
    const parsedCoMat = isBackfill && newSessionForm.coMat !== '' ? (parseInt(newSessionForm.coMat, 10) || 0) : activeMembersCount;
    const parsedTongSo = isBackfill && newSessionForm.tongSo !== '' ? (parseInt(newSessionForm.tongSo, 10) || parsedCoMat || activeMembersCount) : activeMembersCount;

    const newSess = {
      id: Date.now(),
      clbId: targetClbId,
      tuanThu: newSessionForm.tuanThu || 'Tuần 01',
      ngay: newSessionForm.ngay,
      gio: khungGio,
      loaiLich: newSessionForm.loaiLich || 'sinh_hoat',
      nhapBoSung: isBackfill,
      lyDoNghi: isOff ? (newSessionForm.lyDoNghi || 'Nghỉ sinh hoạt theo kế hoạch nội bộ') : '',
      diaDiem: isOff ? 'Không tập trung' : (newSessionForm.diaDiem.trim() || (currentClb?.diaDiemMacDinh || 'Phòng sinh hoạt CLB')),
      noiDung: isOff ? `[BÁO NGHỈ] ${newSessionForm.lyDoNghi || 'Tạm dừng sinh hoạt tuần này'}` : newSessionForm.noiDung.trim(),
      coMat: parsedCoMat,
      tongSo: parsedTongSo,
      linkMinhChung: isBackfill ? (newSessionForm.linkMinhChung || '').trim() : '',
      danhGia: isOff ? 'Báo nghỉ đúng quy định' : (isBackfill ? (newSessionForm.danhGia || '').trim() : ''),
      namHoc: selectedAcademicYear,
      trangThai: 'cho_duyet'
    };

    setClbSessions(prev => {
      const updated = [newSess, ...prev];
      try {
        localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(updated));
      } catch (err) {}
      upsertClubSessionToDb(newSess, selectedAcademicYear);
      return updated;
    });
    setShowAddSessionModal(false);
    setNewSessionForm({
      tuanThu: 'Tuần 01',
      ngay: new Date().toISOString().slice(0, 10),
      loaiLich: 'sinh_hoat',
      nhapBoSung: false,
      gioBatDau: '15:30',
      gioKetThuc: '17:00',
      diaDiem: currentClb?.diaDiemMacDinh || '',
      noiDung: '',
      lyDoNghi: 'Ôn thi tập trung / Kiểm tra học kỳ',
      coMat: '',
      tongSo: '',
      danhGia: '',
      linkMinhChung: ''
    });
    alert(`✓ Đã ghi nhận ${isBackfill ? 'bổ sung nhật ký ' : (isOff ? 'báo nghỉ ' : 'lịch sinh hoạt ')}${newSess.tuanThu} (${newSess.ngay}) thành công!`);
  };

  // Xuất bảng Nhật ký hoạt động tuần CLB ra file CSV UTF-8 làm minh chứng quyền lợi GVHD
  const handleExportClbLogCsv = (clbObj) => {
    if (!clbObj) return;
    const list = clbSessions
      .filter(s => String(s.clbId) === String(clbObj.id))
      .slice()
      .sort((a, b) => {
        const wa = parseInt(String(a.tuanThu || '').replace(/\D/g, ''), 10) || 999;
        const wb = parseInt(String(b.tuanThu || '').replace(/\D/g, ''), 10) || 999;
        if (wa !== wb) return wa - wb;
        return String(a.ngay || '').localeCompare(String(b.ngay || ''));
      });
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['STT', 'Tuần sinh hoạt', 'Ngày', 'Khung giờ', 'Hình thức', 'Địa điểm', 'Nội dung sinh hoạt', 'Điểm danh (Có mặt/Tổng)', 'Tỷ lệ (%)', 'Nhận xét / Đánh giá', 'Link minh chứng', 'Trạng thái duyệt'];
    const rows = list.map((s, idx) => {
      const isOff = s.loaiLich === 'nghi_sinh_hoat';
      const pct = !isOff && s.tongSo > 0 ? Math.round(((s.coMat || 0) / s.tongSo) * 100) + '%' : '—';
      const statusTxt = s.trangThai === 'da_duyet' ? 'Đã duyệt' : 'Chờ duyệt';
      const typeTxt = isOff ? 'Báo nghỉ' : (s.nhapBoSung ? 'Nhập bổ sung' : 'Sinh hoạt định kỳ');
      return [
        idx + 1,
        s.tuanThu || '',
        s.ngay || '',
        s.gio || '',
        typeTxt,
        s.diaDiem || '',
        s.noiDung || '',
        isOff ? 'Nghỉ' : `${s.coMat || 0}/${s.tongSo || 0}`,
        pct,
        s.danhGia || '',
        s.linkMinhChung || '',
        statusTxt
      ].map(esc).join(',');
    });
    const metaTop = [
      esc(`NHẬT KÝ HOẠT ĐỘNG TUẦN - ${clbObj.ten} (${clbObj.ma || ''})`),
      esc(`Giáo viên hướng dẫn: ${clbObj.gvHuongDan || 'Chưa cập nhật'} | Lĩnh vực: ${clbObj.linhVuc || ''}`),
      headers.map(esc).join(',')
    ];
    const csv = '\ufeff' + [...metaTop, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Nhat_Ky_CLB_${(clbObj.ma || clbObj.id)}_GVHD.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // CLB: Mở modal báo cáo buổi sinh hoạt
  const handleOpenReportModal = (sess) => {
    setReportSessionTarget(sess);
    setReportSessionForm({
      coMat: sess.coMat || sess.tongSo || 25,
      tongSo: sess.tongSo || 25,
      linkMinhChung: sess.linkMinhChung || '',
      danhGia: sess.danhGia || ''
    });
    setShowReportSessionModal(true);
  };

  // CLB: Lưu báo cáo kết quả buổi sinh hoạt
  const handleReportSessionSubmit = (e) => {
    e.preventDefault();
    if (!reportSessionTarget) return;

    setClbSessions(prev => {
      const updated = prev.map(s => s.id === reportSessionTarget.id ? {
        ...s,
        coMat: parseInt(reportSessionForm.coMat) || s.coMat,
        tongSo: parseInt(reportSessionForm.tongSo) || s.tongSo,
        linkMinhChung: reportSessionForm.linkMinhChung.trim(),
        danhGia: reportSessionForm.danhGia.trim(),
        trangThai: 'da_duyet'
      } : s);
      try {
        localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(updated));
      } catch (e) {}
      syncStateToSupabase('clb_sessions', updated);
      return updated;
    });

    setShowReportSessionModal(false);
    alert(`✓ Đã cập nhật điểm danh và báo cáo kết quả buổi sinh hoạt Tuần ${reportSessionTarget.tuanThu}!`);
  };

  // ADMIN/BCH: Duyệt buổi sinh hoạt
  const handleApproveSession = (sessionId) => {
    setClbSessions(prev => {
      const updated = prev.map(s => s.id === sessionId ? { ...s, trangThai: 'da_duyet' } : s);
      try {
        localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(updated));
      } catch (e) {}
      syncStateToSupabase('clb_sessions', updated);
      return updated;
    });
    alert('✓ Đã phê duyệt lịch sinh hoạt của Câu lạc bộ!');
  };


  // Xử lý Kích hoạt tài khoản lần đầu (Tự đặt Email & Password)
  const handleRegisterAccount = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!regData.email || !regData.email.includes('@')) {
      setLoginError('Vui lòng nhập địa chỉ email hợp lệ của Chi đoàn/Bí thư!');
      return;
    }
    if (!regData.matKhau || regData.matKhau.length < 6) {
      setLoginError('Mật khẩu phải có tối thiểu 6 ký tự để đảm bảo an toàn!');
      return;
    }
    if (regData.matKhau !== regData.xacNhanMatKhau) {
      setLoginError('Xác nhận mật khẩu không trùng khớp!');
      return;
    }

    const cls = DEFAULT_CLASSES.find(c => c.id === parseInt(regData.classId));

    try {
      // 1. Kiểm tra trên CSDL xem lớp này đã được kích hoạt chưa
      const { data: dbCls } = await supabase
        .from('lop_hoc')
        .select('da_kich_hoat, ten_lop')
        .eq('id', regData.classId)
        .single();

      if (dbCls && dbCls.da_kich_hoat) {
        setLoginError(`Chi đoàn ${dbCls.ten_lop} đã được kích hoạt trước đó! Vui lòng chuyển sang tab Đăng nhập.`);
        return;
      }

      const hashedClsPass = await hashPassword(regData.matKhau);
      // 2. Cập nhật thông tin vào bảng lop_hoc
      await supabase
        .from('lop_hoc')
        .update({
          email: regData.email,
          ho_ten_dai_dien: regData.hoTen,
          mat_khau: hashedClsPass,
          da_kich_hoat: true
        })
        .eq('id', regData.classId);

      // Lưu dự phòng vào bộ nhớ máy (localStorage)
      localStorage.setItem(`chidoan_auth_${regData.classId}`, JSON.stringify({
        email: regData.email,
        hoTen: regData.hoTen,
        matKhau: hashedClsPass,
        daKichHoat: true
      }));

      setUserRole('chidoan');
      setCurrentClass({ ...cls, email: regData.email, hoTen: regData.hoTen });
      setShowLoginModal(false);
      setActiveTab('scores');
      alert(`Chúc mừng Chi đoàn ${cls?.ten_lop} đã thiết lập tài khoản và mật khẩu thành công!`);

    } catch (err) {
      // Fallback lưu local nếu CSDL chưa bổ sung cột
      localStorage.setItem(`chidoan_auth_${regData.classId}`, JSON.stringify({
        email: regData.email,
        hoTen: regData.hoTen,
        matKhau: regData.matKhau,
        daKichHoat: true
      }));

      setUserRole('chidoan');
      setCurrentClass({ ...cls, email: regData.email, hoTen: regData.hoTen });
      setShowLoginModal(false);
      setActiveTab('scores');
      alert(`Đã lưu mật khẩu Chi đoàn ${cls?.ten_lop} thành công!`);
    }
  };

  // Xử lý Kích hoạt tài khoản Cán bộ BCH / Trợ lý lần đầu
  const handleRegisterBCHAccount = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!bchRegData.email || !bchRegData.email.includes('@')) {
      setLoginError('Vui lòng nhập địa chỉ email hợp lệ của đồng chí cán bộ BCH!');
      return;
    }
    if (!bchRegData.matKhau || bchRegData.matKhau.length < 6) {
      setLoginError('Mật khẩu phải có tối thiểu 6 ký tự để đảm bảo an toàn!');
      return;
    }
    if (bchRegData.matKhau !== bchRegData.xacNhanMatKhau) {
      setLoginError('Xác nhận mật khẩu không trùng khớp!');
      return;
    }

    const targetBch = bchList.find(b => b.username === bchRegData.username) || DEFAULT_BCH_ACCOUNTS.find(b => b.username === bchRegData.username);

    try {
      // 1. Kiểm tra trên CSDL
      const { data: dbBCH } = await supabase
        .from('tai_khoan_bch')
        .select('*')
        .eq('username', bchRegData.username)
        .single();

      if (dbBCH && dbBCH.da_kich_hoat) {
        setLoginError(`Tài khoản đồng chí ${dbBCH.ho_ten} (${dbBCH.chuc_vu}) đã được kích hoạt trước đó! Vui lòng chuyển sang tab Đăng nhập.`);
        return;
      }

      const hashedBchPass = await hashPassword(bchRegData.matKhau);
      const updatedBCH = {
        ...targetBch,
        email: bchRegData.email,
        sdt: bchRegData.sdt,
        matKhau: hashedBchPass,
        daKichHoat: true
      };
      // 2. Cập nhật (upsert) vào CSDL
      await supabase
        .from('tai_khoan_bch')
        .upsert({
          username: bchRegData.username,
          ho_ten: targetBch?.hoTen || bchRegData.username,
          chuc_vu: targetBch?.chucVu || 'BCH Đoàn trường',
          vai_tro: targetBch?.vaiTro || 'bch_lop',
          email: bchRegData.email,
          sdt: bchRegData.sdt,
          mat_khau: hashedBchPass,
          da_kich_hoat: true,
          cac_lop_phu_trach: targetBch?.cacLop || []
        }, { onConflict: 'username' });
      syncStateToSupabase(`bch_auth_${bchRegData.username}`, updatedBCH);

      setBchList(prev => prev.map(b => b.username === bchRegData.username ? updatedBCH : b));
      localStorage.setItem(`bch_auth_${bchRegData.username}`, JSON.stringify(updatedBCH));

      setUserRole('admin');
      setBchProfile(updatedBCH);
      setCurrentClass({
        ten_lop: updatedBCH.hoTen,
        gv: updatedBCH.chucVu,
        phuTrach: (updatedBCH.cacLop || []).join(', ')
      });
      setShowLoginModal(false);
      if (updatedBCH.vaiTro === 'bch_clb') {
        setActiveTab('clubs');
      } else {
        setActiveTab('review');
      }
      alert(`Chúc mừng đồng chí ${updatedBCH.hoTen} đã kích hoạt tài khoản và thiết lập mật khẩu thành công!`);

    } catch (err) {
      // Fallback local storage
      const updatedBCH = {
        ...targetBch,
        email: bchRegData.email,
        sdt: bchRegData.sdt,
        matKhau: bchRegData.matKhau,
        daKichHoat: true
      };

      setBchList(prev => prev.map(b => b.username === bchRegData.username ? updatedBCH : b));
      localStorage.setItem(`bch_auth_${bchRegData.username}`, JSON.stringify(updatedBCH));

      setUserRole('admin');
      setBchProfile(updatedBCH);
      setCurrentClass({
        ten_lop: updatedBCH.hoTen,
        gv: updatedBCH.chucVu,
        phuTrach: (updatedBCH.cacLop || []).join(', ')
      });
      setShowLoginModal(false);
      if (updatedBCH.vaiTro === 'bch_clb') {
        setActiveTab('clubs');
      } else {
        setActiveTab('review');
      }
      alert(`Đã lưu mật khẩu cán bộ ${updatedBCH.hoTen} vào hệ thống thành công!`);
    }
  };

  // Tải đồng bộ tức thì dữ liệu mới nhất của Chi đoàn (Hồ sơ BCH, Tự chấm, Thẩm định) từ CSDL
  const refreshClassDataFromCloud = async (classId, showSpinner = false) => {
    if (!classId) return;
    if (showSpinner) setIsRefreshingCloud(true);
    try {
      const live = await fetchClassLiveData(classId);
      if (!live) return;
      const cid = String(classId);
      if (live.org && typeof live.org === 'object' && !hasPendingSyncKey(`org_cls_${cid}`)) {
        setClassOrgData(prev => {
          const next = { ...prev, [cid]: live.org };
          try { localStorage.setItem('nct_class_org_data_2026_2027', JSON.stringify(next)); } catch (e) {}
          return next;
        });
      }
      if (live.scores && typeof live.scores === 'object' && !hasPendingSyncKey(`scores_cls_${cid}`)) {
        setScores(prev => {
          const next = { ...prev, [cid]: live.scores };
          try { localStorage.setItem('nct_scores_2026_2027', JSON.stringify(next)); } catch (e) {}
          return next;
        });
      }
      if (live.review && typeof live.review === 'object' && !hasPendingSyncKey(`review_cls_${cid}`)) {
        setReviewScores(prev => {
          const next = { ...prev, [cid]: live.review };
          try { localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(next)); } catch (e) {}
          return next;
        });
      }
    } finally {
      if (showSpinner) setIsRefreshingCloud(false);
    }
  };

  // Xử lý Đăng nhập
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (loginRoleTab === 'chidoan') {
      const cls = DEFAULT_CLASSES.find(c => c.id === parseInt(selectedClassId));
      if (!cls) return;

      const cdLockKey = `chidoan_${cls.id}`;
      const lockInfo = checkLoginLock(cdLockKey);
      if (lockInfo.locked) {
        setLoginError(`🔒 Tài khoản Chi đoàn ${cls.ten_lop} đang tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${lockInfo.remainingSec} giây!`);
        return;
      }

      const triggerFirstLoginChange = (clsObj) => {
        setProfileForm({
          hoTen: clsObj.hoTen || '',
          email: clsObj.email || '',
          sdt: clsObj.sdt || '',
          oldPass: '',
          newPass: '',
          confirmPass: ''
        });
        setProfileMsg({ type: '', text: '' });
        setMustChangePassword(true);
        setShowProfileModal(true);
      };

      // 1. Kiểm tra trên CSDL
      try {
        const { data: dbCls } = await supabase
          .from('lop_hoc')
          .select('*')
          .eq('id', selectedClassId)
          .single();

        if (dbCls && dbCls.da_kich_hoat) {
          if (await verifyPassword(loginPass, dbCls.mat_khau)) {
            clearLoginFailures(cdLockKey);
            createAuthSession('chidoan', cls.id, cls.ten_lop);
            setUserRole('chidoan');
            setCurrentClass({ ...cls, email: dbCls.email, hoTen: dbCls.ho_ten_dai_dien, sdt: dbCls.sdt, daKichHoat: true });
            setShowLoginModal(false);
            setActiveTab('scores');
            refreshClassDataFromCloud(cls.id);
            return;
          } else {
            const failInfo = recordLoginFailure(cdLockKey);
            setLoginError(failInfo.locked
              ? `🔒 Nhập sai quá 5 lần liên tiếp! Tài khoản Chi đoàn ${cls.ten_lop} bị tạm khóa trong ${failInfo.remainingSec} giây.`
              : `Mật khẩu Chi đoàn ${cls.ten_lop} không chính xác! (Còn ${failInfo.attemptsLeft} lần thử)`);
            return;
          }
        }
      } catch (err) {}

      // 2. Kiểm tra bộ nhớ dự phòng trên máy
      const localAuthStr = localStorage.getItem(`chidoan_auth_${selectedClassId}`);
      if (localAuthStr) {
        const localAuth = JSON.parse(localAuthStr);
        if (await verifyPassword(loginPass, localAuth.matKhau)) {
          clearLoginFailures(cdLockKey);
          createAuthSession('chidoan', cls.id, cls.ten_lop);
          const mergedCls = { ...cls, email: localAuth.email, hoTen: localAuth.hoTen, sdt: localAuth.sdt, daKichHoat: Boolean(localAuth.daKichHoat) };
          setUserRole('chidoan');
          setCurrentClass(mergedCls);
          setShowLoginModal(false);
          setActiveTab('scores');
          refreshClassDataFromCloud(cls.id);
          if (!localAuth.daKichHoat) triggerFirstLoginChange(mergedCls);
          return;
        } else {
          const failInfo = recordLoginFailure(cdLockKey);
          setLoginError(failInfo.locked
            ? `🔒 Nhập sai quá 5 lần liên tiếp! Tài khoản Chi đoàn ${cls.ten_lop} bị tạm khóa trong ${failInfo.remainingSec} giây.`
            : `Mật khẩu Chi đoàn ${cls.ten_lop} không chính xác! (Còn ${failInfo.attemptsLeft} lần thử)`);
          return;
        }
      }

      // 3. Chặn đăng nhập khi để trống mật khẩu; nếu đăng nhập bằng pass khởi tạo thì ép đổi mật khẩu mới ngay
      const enteredCdPass = String(loginPass || '').trim();
      if (!enteredCdPass) {
        setLoginError(`Vui lòng nhập mật khẩu Chi đoàn ${cls.ten_lop}!`);
        return;
      }
      if (enteredCdPass === '123456' || enteredCdPass.toLowerCase() === cls.ten_lop.toLowerCase()) {
        clearLoginFailures(cdLockKey);
        createAuthSession('chidoan', cls.id, cls.ten_lop);
        setUserRole('chidoan');
        setCurrentClass(cls);
        setShowLoginModal(false);
        setActiveTab('scores');
        refreshClassDataFromCloud(cls.id);
        triggerFirstLoginChange(cls);
      } else {
        const failInfo = recordLoginFailure(cdLockKey);
        setLoginError(failInfo.locked
          ? `🔒 Nhập sai quá 5 lần liên tiếp! Tài khoản Chi đoàn ${cls.ten_lop} bị tạm khóa trong ${failInfo.remainingSec} giây.`
          : `Mật khẩu Chi đoàn ${cls.ten_lop} không chính xác! (Còn ${failInfo.attemptsLeft} lần thử)`);
      }

    } else if (loginRoleTab === 'clb') {
      await handleClbLogin(e);
      return;
    } else {
      // Đăng nhập theo phân công BCH / Trợ lý thanh niên
      const rawTrimmedUser = adminUser.trim().toLowerCase();
      const trimmedUser = (rawTrimmedUser === 'admin' || rawTrimmedUser === 'trolythanhnien') ? 'troly.leminhtrong' : rawTrimmedUser;
      const trimmedPass = adminPass.trim();
      const bchLockKey = `bch_${trimmedUser || 'unknown'}`;
      const bchLock = checkLoginLock(bchLockKey);
      if (bchLock.locked) {
        setLoginError(`🔒 Tài khoản đang tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${bchLock.remainingSec} giây!`);
        return;
      }
      let matchedBCH = null;

      // 1. Kiểm tra trong Supabase (cả tai_khoan_bch và du_lieu_he_thong)
      try {
        const { data: dbBCHList } = await supabase
          .from('tai_khoan_bch')
          .select('*');

        if (dbBCHList && dbBCHList.length > 0) {
          const found = dbBCHList.find(b => 
            (b.username && b.username.toLowerCase() === trimmedUser) || 
            (b.email && b.email.toLowerCase() === trimmedUser)
          );
          if (found) {
            let syncedRemote = {};
            try {
              const { data: remoteRow } = await supabase
                .from('du_lieu_he_thong')
                .select('data')
                .eq('key_id', `bch_auth_${found.username}`)
                .single();
              if (remoteRow?.data) syncedRemote = remoteRow.data;
            } catch (e) {}
            const localSaved = JSON.parse(localStorage.getItem(`bch_auth_${found.username}`) || '{}');
            const defaultAcc = DEFAULT_BCH_ACCOUNTS.find(d => d.username === found.username);
            const isActivated = Boolean(syncedRemote.daKichHoat || found.da_kich_hoat || localSaved.daKichHoat);
            const validPasses = isActivated
              ? [syncedRemote.matKhau, found.mat_khau, localSaved.matKhau].filter(Boolean)
              : [syncedRemote.matKhau, found.mat_khau, localSaved.matKhau, defaultAcc?.matKhau, 'nct2026', 'NCT@2026'].filter(Boolean);
            let isBchPassOk1 = false;
            for (const vp of validPasses) {
              if (await verifyPassword(trimmedPass, vp)) { isBchPassOk1 = true; break; }
            }

            if (isBchPassOk1) {
              matchedBCH = {
                username: found.username,
                hoTen: found.ho_ten,
                chucVu: found.chuc_vu,
                vaiTro: found.vai_tro,
                email: syncedRemote.email || found.email || localSaved.email || '',
                sdt: syncedRemote.sdt || found.sdt || localSaved.sdt || '',
                matKhau: syncedRemote.matKhau || found.mat_khau || localSaved.matKhau || defaultAcc?.matKhau,
                daKichHoat: isActivated,
                cacLop: found.cac_lop_phu_trach || defaultAcc?.cacLop || []
              };
            } else {
              const failInfo = recordLoginFailure(bchLockKey);
              setLoginError(failInfo.locked ? `🔒 Nhập sai quá 5 lần! Tài khoản tạm khóa ${failInfo.remainingSec} giây.` : `Mật khẩu tài khoản đồng chí ${found.ho_ten} (${found.chuc_vu}) không chính xác! (Còn ${failInfo.attemptsLeft} lần thử)`);
              return;
            }
          }
        }
      } catch (err) {}

      // 2. Kiểm tra trong bchList (State / du_lieu_he_thong / LocalStorage / DEFAULT)
      if (!matchedBCH) {
        const found = bchList.find(b => 
          (b.username && b.username.toLowerCase() === trimmedUser) || 
          (b.email && b.email.toLowerCase() === trimmedUser)
        );
        if (found) {
          let syncedRemote = {};
          try {
            const { data: remoteRow } = await supabase
              .from('du_lieu_he_thong')
              .select('data')
              .eq('key_id', `bch_auth_${found.username}`)
              .single();
            if (remoteRow?.data) syncedRemote = remoteRow.data;
          } catch (e) {}
          const localSaved = JSON.parse(localStorage.getItem(`bch_auth_${found.username}`) || '{}');
          const defaultAcc = DEFAULT_BCH_ACCOUNTS.find(d => d.username === found.username);
          const isActivated = Boolean(syncedRemote.daKichHoat || found.daKichHoat || localSaved.daKichHoat);
          const validPasses = isActivated
            ? [syncedRemote.matKhau, found.matKhau, localSaved.matKhau].filter(Boolean)
            : [syncedRemote.matKhau, found.matKhau, localSaved.matKhau, defaultAcc?.matKhau, 'nct2026', 'NCT@2026'].filter(Boolean);
          let isBchPassOk2 = false;
          for (const vp of validPasses) {
            if (await verifyPassword(trimmedPass, vp)) { isBchPassOk2 = true; break; }
          }

          if (isBchPassOk2) {
            matchedBCH = { ...found, ...localSaved, ...syncedRemote };
          } else {
            const failInfo = recordLoginFailure(bchLockKey);
            setLoginError(failInfo.locked ? `🔒 Nhập sai quá 5 lần! Tài khoản tạm khóa ${failInfo.remainingSec} giây.` : `Mật khẩu tài khoản đồng chí ${found.hoTen} không chính xác! (Còn ${failInfo.attemptsLeft} lần thử)`);
            return;
          }
        }
      }

      if (matchedBCH) {
        clearLoginFailures(bchLockKey);
        createAuthSession('admin', matchedBCH.username, matchedBCH.hoTen);
        setUserRole('admin');
        setBchProfile(matchedBCH);
        setCurrentClass({
          ten_lop: matchedBCH.hoTen,
          gv: matchedBCH.chucVu,
          phuTrach: (matchedBCH.cacLop || []).join(', ')
        });
        setShowLoginModal(false);
        if (matchedBCH.vaiTro === 'bch_clb') {
          setActiveTab('clubs');
        } else {
          setActiveTab('review');
        }
        if (!matchedBCH.daKichHoat) {
          setProfileForm({
            hoTen: matchedBCH.hoTen || '',
            email: matchedBCH.email || '',
            sdt: matchedBCH.sdt || '',
            oldPass: '',
            newPass: '',
            confirmPass: ''
          });
          setProfileMsg({ type: '', text: '' });
          setMustChangePassword(true);
          setShowProfileModal(true);
        }
      } else {
        const failInfo = recordLoginFailure(bchLockKey);
        setLoginError(failInfo.locked
          ? `🔒 Nhập sai quá 5 lần liên tiếp! Tài khoản tạm khóa ${failInfo.remainingSec} giây.`
          : `Tài khoản hoặc mật khẩu Ban Tổ chức không chính xác! (Còn ${failInfo.attemptsLeft} lần thử)`);
      }
    }  };

  const handleLogout = () => {
    setMustChangePassword(false);
    clearAuthSession();
    try { sessionStorage.removeItem('nct_active_tab_2026_2027'); } catch (e) {}
    setUserRole(null);
    setCurrentClass(null);
    setBchProfile(null);
    setCurrentClb(null);
    setClbViewingId(null);
    setActiveTab('home');
  };

  // Cập nhật điểm tự chấm (chặn tuyệt đối nhập vượt quá điểm tối đa quy định)
  const handleScoreChange = (criteriaId, field, value) => {
    if (systemConfig.daKhoaNopBai) return;
    if (userRole !== 'chidoan' || !currentClass?.id) {
      setSaveStatus('⚠️ Vui lòng đăng nhập tài khoản Chi đoàn lớp trước khi nhập điểm tự đánh giá!');
      return;
    }
    const cid = currentClass.id;
    let finalValue = value;

    if (field === 'diem' && value !== '' && value !== null && value !== undefined) {
      const crit = DEFAULT_CRITERIA.find(c => String(c.id) === String(criteriaId));
      const maxDiem = crit ? Number(crit.diemMax) : 10;
      const numVal = parseFloat(value);
      if (!isNaN(numVal)) {
        if (numVal > maxDiem) {
          finalValue = String(maxDiem);
          setSaveStatus(`⚠️ Bị chặn: Mục ${crit?.ma || criteriaId} có điểm tối đa là ${maxDiem}đ (không thể nhập ${numVal}đ)! Hệ thống đã giới hạn về ${maxDiem}đ.`);
          if (typeof window !== 'undefined') {
            if (window.__nctScoreWarnTimer) clearTimeout(window.__nctScoreWarnTimer);
            window.__nctScoreWarnTimer = setTimeout(() => setSaveStatus(''), 4500);
          }
        } else if (numVal < 0) {
          finalValue = '0';
          setSaveStatus(`⚠️ Bị chặn: Điểm mục ${crit?.ma || criteriaId} không được nhỏ hơn 0!`);
          if (typeof window !== 'undefined') {
            if (window.__nctScoreWarnTimer) clearTimeout(window.__nctScoreWarnTimer);
            window.__nctScoreWarnTimer = setTimeout(() => setSaveStatus(''), 4000);
          }
        }
      }
    }

    setScores(prev => {
      const clsScores = prev[cid] || {};
      const critObj = clsScores[criteriaId] || {};
      const updatedClsScores = {
        ...clsScores,
        [criteriaId]: {
          ...critObj,
          [field]: finalValue
        }
      };
      const updated = {
        ...prev,
        [cid]: updatedClsScores
      };
      try {
        localStorage.setItem('nct_scores_2026_2027', JSON.stringify(updated));
        syncDebouncedToSupabase(`scores_cls_${cid}`, updatedClsScores, 450);
      } catch (e) {}
      return updated;
    });
  };

  // Lấy thông tin Sĩ số & Đoàn viên thực tế từ danh sách học sinh (nếu đã nạp DS trường)
  const getLiveClassOrg = (clsId) => {
    const base = classOrgData[clsId] || {
      siSo: 0, soDoanVien: 0, biThu: 'Chưa cập nhật', sdtBiThu: '—', emailBiThu: '—', phoBiThu: '—', sdtPhoBiThu: '—', uyVienBCH: '—', sdtUyVien: '—'
    };
    if (masterStudents && masterStudents.length > 0) {
      const classStus = masterStudents.filter(s => String(s.lopId) === String(clsId));
      return {
        ...base,
        siSo: classStus.length,
        soDoanVien: classStus.filter(s => s.laDoanVien).length,
        fromMasterList: true
      };
    }
    return { ...base, fromMasterList: false };
  };

  // Tính điểm tự động mục IV.3 theo 4 mốc (Phương án 2): >=80% (+4đ), 65-<80% (+3đ), 50-<65% (+2đ), 1-<50% (+1đ)
  const getIv3AutoStats = (clsId) => {
    const org = getLiveClassOrg(clsId);
    const siSo = Number(org.siSo) || 0;
    const soDoanVien = Number(org.soDoanVien) || 0;
    if (siSo <= 0 || soDoanVien <= 0) {
      return { hasData: false, siSo, soDoanVien, pct: 0, score: 0, isQualified: false, tierLabel: '0%' };
    }
    const pct = (soDoanVien / siSo) * 100;
    const isQualified = pct >= 80;
    let score = 1.0;
    let tierLabel = '1%–<50%';
    if (pct >= 80) {
      score = 4.0;
      tierLabel = '≥80%';
    } else if (pct >= 65) {
      score = 3.0;
      tierLabel = '65%–<80%';
    } else if (pct >= 50) {
      score = 2.0;
      tierLabel = '50%–<65%';
    }
    return { hasData: true, siSo, soDoanVien, pct, score, isQualified, tierLabel };
  };

  // Chuyển điểm tự động mục IV.3 từ DS Đoàn viên sang bảng điểm thẩm định cho tất cả lớp đã cập nhật ĐV
  const handleSyncAllIv3FromStudents = async () => {
    const updatedReviews = { ...reviewScores };
    let syncedCount = 0;
    let qualifiedCount = 0;
    const changedClassIds = [];

    DEFAULT_CLASSES.forEach(cls => {
      const iv3 = getIv3AutoStats(cls.id);
      if (iv3.hasData) {
        syncedCount++;
        if (iv3.isQualified) qualifiedCount++;
        const noteText = `✓ BCH nghiệm thu (DS Đoàn viên): ${iv3.soDoanVien}/${iv3.siSo} ĐV (${iv3.pct.toFixed(1)}% • Mốc ${iv3.tierLabel} ➜ +${iv3.score.toFixed(1)}đ)`;
        updatedReviews[cls.id] = {
          ...(updatedReviews[cls.id] || {}),
          17: {
            diem: iv3.score,
            ghiChu: noteText
          }
        };
        changedClassIds.push(cls.id);
      }
    });

    if (syncedCount === 0) {
      alert('Chưa có lớp nào cập nhật Danh sách Đoàn viên (số ĐV > 0) để chuyển điểm mục IV.3!');
      return;
    }

    setReviewScores(updatedReviews);
    try {
      localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(updatedReviews));
    } catch (e) {}

    let failCount = 0;
    for (const cid of changedClassIds) {
      const res = await syncStateToSupabase(`review_cls_${cid}`, updatedReviews[cid]);
      if (!res?.ok) failCount++;
    }

    if (failCount === 0) {
      alert(`✓ Đã chuyển điểm mục IV.3 từ Danh sách Đoàn viên cho ${syncedCount}/58 lớp (${qualifiedCount} lớp đạt ≥80% hưởng trọn 4.0đ) và đồng bộ lên CSDL!`);
    } else {
      alert(`✓ Đã chuyển điểm mục IV.3 cho ${syncedCount} lớp trên máy này, nhưng có ${failCount} lớp chưa đồng bộ được lên CSDL.`);
    }
  };

  // v121: Tính tự động Mục IV.5 từ Vinh danh HS tiêu biểu (Phương án 1: 1 tháng = 1.0đ, 2 tháng = 2.0đ, >=3 tháng = 3.0đ mỗi kỳ; cả năm = TB 2 kỳ)
  const getIv5AutoStats = (clsId, targetPeriod = null) => {
    const clsObj = classesList.find(c => String(c.id) === String(clsId)) || DEFAULT_CLASSES.find(c => String(c.id) === String(clsId));
    const clsName = clsObj?.ten_lop || '';
    const yearHonored = (honoredStudents || []).filter(s =>
      (!s.namHoc || s.namHoc === selectedAcademicYear) &&
      (String(s.lopId) === String(clsId) || (clsName && s.tenLop === clsName))
    );
    const hk1Months = new Set();
    const hk2Months = new Set();
    yearHonored.forEach(s => {
      const m = parseInt(s.thang, 10);
      if ([9, 10, 11, 12, 1].includes(m)) hk1Months.add(m);
      else if ([2, 3, 4, 5].includes(m)) hk2Months.add(m);
    });
    const calcSem = (cnt) => cnt >= 3 ? 3.0 : (cnt === 2 ? 2.0 : (cnt === 1 ? 1.0 : 0));
    const hk1Score = calcSem(hk1Months.size);
    const hk2Score = calcSem(hk2Months.size);
    const hasHk2 = hk2Months.size > 0;
    const periodToUse = targetPeriod || leaderboardPeriod;
    let finalScore = hk1Score;
    if (periodToUse === 'HK1') finalScore = hk1Score;
    else if (periodToUse === 'HK2') finalScore = hk2Score;
    else finalScore = hasHk2 ? Number(((hk1Score + hk2Score) / 2).toFixed(2)) : hk1Score;

    return {
      hasData: hk1Months.size > 0 || hk2Months.size > 0,
      hk1Months: hk1Months.size,
      hk2Months: hk2Months.size,
      hk1Score,
      hk2Score,
      score: Math.min(3.0, finalScore)
    };
  };

  const handleSaveHs3totConfig = async (nextCfg) => {
    const merged = { ...hs3totConfig, ...nextCfg };
    setHs3totConfig(merged);
    try { localStorage.setItem('nct_hs3tot_config_2026_2027', JSON.stringify(merged)); } catch (e) {}
    await syncStateToSupabase('hs3tot_config', merged);
  };

  const handleSaveHs3totClassReg = async (clsId, regPayload) => {
    const key = String(clsId);
    const liveOrg = getLiveClassOrg(clsId);
    const tongDoanVien = Number(regPayload.tongDoanVien) || liveOrg.soDoanVien || liveOrg.siSo || 45;
    const soDangKy = Math.max(0, Math.min(tongDoanVien, parseInt(regPayload.soDangKy, 10) || 0));
    const entry = {
      lopId: Number(clsId),
      soDangKy,
      tongDoanVien,
      linkKeHoach: String(regPayload.linkKeHoach || '').trim(),
      ghiChu: String(regPayload.ghiChu || '').trim(),
      updatedAt: new Date().toLocaleString('vi-VN'),
      namHoc: selectedAcademicYear
    };
    const next = { ...hs3totClassRegs, [key]: entry };
    setHs3totClassRegs(next);
    try { localStorage.setItem('nct_hs3tot_class_regs_2026_2027', JSON.stringify(next)); } catch (e) {}
    await syncStateToSupabase('hs3tot_class_regs', next);
    return entry;
  };

  // Tính điểm Mục II.1 (Phong trào Học sinh 3 tốt: 2.0đ tỷ lệ ĐV đăng ký + 2.0đ hoàn thiện hồ sơ đề cử)
  const getIi1Hs3TotStats = (clsId) => {
    const clsObj = classesList.find(c => String(c.id) === String(clsId)) || DEFAULT_CLASSES.find(c => String(c.id) === String(clsId));
    const clsName = clsObj?.ten_lop || '';
    const liveOrg = getLiveClassOrg(clsId);
    const reg = (hs3totClassRegs && hs3totClassRegs[String(clsId)]) || null;
    const tongDoanVien = Number(reg?.tongDoanVien) || liveOrg.soDoanVien || liveOrg.siSo || 45;
    const soDangKy = reg ? (Number(reg.soDangKy) || 0) : 0;
    const regPct = tongDoanVien > 0 ? Math.min(100, (soDangKy / tongDoanVien) * 100) : 0;
    const maxDk = Number(hs3totConfig?.diemDangKyMax ?? 2.0);
    const maxHs = Number(hs3totConfig?.diemHoSoMax ?? 2.0);
    const minReq = Math.max(1, Number(hs3totConfig?.yeuCauToiThieuDeCu) || 1);

    const regScore = reg ? Number(((regPct / 100) * maxDk).toFixed(2)) : 0;

    const classApps = (hs3totList || []).filter(h =>
      (!h.namHoc || h.namHoc === selectedAcademicYear) &&
      (String(h.lopId) === String(clsId) || (clsName && h.tenLop === clsName))
    );
    const nominatedCount = classApps.length;
    const eligibleCount = classApps.filter(h => checkHs3totEligibility(h).isEligible).length;
    const approvedCount = classApps.filter(h => h.trangThai === 'da_duyet').length;

    let profileScore = 0;
    if (approvedCount >= 1 || nominatedCount >= minReq) {
      profileScore = maxHs;
    } else if (nominatedCount > 0) {
      profileScore = Number(((nominatedCount / minReq) * maxHs).toFixed(2));
    }

    const totalScore = Number(Math.min(4.0, regScore + profileScore).toFixed(2));
    const hasData = Boolean(reg) || nominatedCount > 0;

    return {
      hasData,
      hasReg: Boolean(reg),
      soDangKy,
      tongDoanVien,
      regPct,
      regScore,
      nominatedCount,
      eligibleCount,
      approvedCount,
      minReq,
      profileScore,
      totalScore,
      linkKeHoach: reg?.linkKeHoach || ''
    };
  };

  // v121: Tính điểm Mục VI.2 (Học sinh 3 tốt 4 cấp, chặn cộng trùng nhiều cấp cho cùng 1 HS — chỉ lấy mức cao nhất/HS)
  const getVi2Hs3TotStats = (clsId) => {
    const clsObj = classesList.find(c => String(c.id) === String(clsId)) || DEFAULT_CLASSES.find(c => String(c.id) === String(clsId));
    const clsName = clsObj?.ten_lop || '';
    const approved = (hs3totList || []).filter(h =>
      (!h.namHoc || h.namHoc === selectedAcademicYear) &&
      (String(h.lopId) === String(clsId) || (clsName && h.tenLop === clsName)) &&
      h.trangThai === 'da_duyet'
    );
    const bestByStudent = new Map();
    approved.forEach(h => {
      const cap = String(h.capDanhHieu || '').toLowerCase();
      let pts = 0.5;
      if (cap.includes('trung') || cap.includes('tw')) pts = 3.0;
      else if (cap.includes('thanh') || cap.includes('quan') || cap.includes('tp')) pts = 1.5;
      else if (cap.includes('phuong')) pts = 1.0;
      const skey = getStudentUniqueKey(h) || `id:${h.id}`;
      const prev = bestByStudent.get(skey);
      if (!prev || pts > prev.pts) {
        bestByStudent.set(skey, { pts, item: h });
      }
    });
    let total = 0;
    bestByStudent.forEach(v => { total += v.pts; });
    return {
      count: bestByStudent.size,
      rawApprovedCount: approved.length,
      score: Number(Math.min(10.0, total).toFixed(2))
    };
  };

  // v121: Tính chuỗi 4 tuần liên tục đạt Hạng I khối (điểm cao nhất khối trong tuần) cho mục VI.5 (+1.0đ/lần, tối đa 2.0đ)
  const getVi5StreakStats = (clsId) => {
    const clsObj = classesList.find(c => String(c.id) === String(clsId)) || DEFAULT_CLASSES.find(c => String(c.id) === String(clsId));
    const targetKhoi = clsObj?.khoi;
    const gradeClasses = DEFAULT_CLASSES.filter(c => c.khoi === targetKhoi);
    const minScoredNeeded = Math.max(1, Math.floor(gradeClasses.length * 0.9)); // Điều kiện an toàn: Khối phải nhập >= 90% số lớp

    const weeksList = getAcademicWeeksForYear(selectedAcademicYear);
    const validWeeks = weeksList.filter(w => !w.isHoliday && !w.isBuffer);
    let streak = 0;
    let streakCount = 0;
    let currentRun = [];
    const achievedRuns = [];
    let countedWeeks = 0;

    validWeeks.forEach(w => {
      const wData = disciplineWeeklyScores?.[w.id];
      if (!wData || wData.isSkipped) return;
      const scoresMap = wData.scores || {};

      // Kiểm tra khối của lớp này đã nhập đủ (>=90% số lớp) và tìm điểm cao nhất khối
      let gradeMax = -Infinity;
      let gradeScoredCount = 0;
      gradeClasses.forEach(gc => {
        const raw = scoresMap[gc.id];
        if (raw !== '' && raw !== null && raw !== undefined) {
          const num = parseFloat(raw);
          if (!isNaN(num)) {
            gradeScoredCount++;
            if (num > gradeMax) gradeMax = num;
          }
        }
      });
      if (gradeScoredCount < minScoredNeeded || gradeMax <= 0) return;

      countedWeeks++;
      const rawVal = scoresMap[clsId];
      const val = rawVal !== undefined && rawVal !== '' && rawVal !== null ? parseFloat(rawVal) : NaN;
      if (!isNaN(val) && val >= gradeMax) {
        streak++;
        currentRun.push(`T${w.soTuan}`);
        if (streak === 4) {
          streakCount++;
          achievedRuns.push(`${currentRun[0]}–${currentRun[3]}`);
          streak = 0;
          currentRun = [];
        }
      } else {
        streak = 0;
        currentRun = [];
      }
    });

    const streakScore = Number(Math.min(2.0, streakCount * 1.0).toFixed(2));
    return {
      hasData: countedWeeks > 0,
      countedWeeks,
      streakCount,
      streakScore,
      achievedRuns,
      currentStreak: streak
    };
  };

  // Tính điểm tự động mục II.6: 3.0đ ĐTB Kỷ luật tuần + 2.0đ tham gia hoạt động Thứ tư tình bạn
  const getIi6AutoStats = (clsId) => {
    const stHK1 = getClassDisciplineStats(clsId, 'HK1');
    const stHK2 = getClassDisciplineStats(clsId, 'HK2');
    const totalCounted = stHK1.countedWeeks + stHK2.countedWeeks;
    let avgDisc = 0;
    let discScore = 0;

    if (totalCounted > 0) {
      if (stHK1.countedWeeks > 0 && stHK2.countedWeeks > 0) {
        avgDisc = Number(((stHK1.average + stHK2.average * 2) / 3).toFixed(1));
      } else {
        avgDisc = stHK1.countedWeeks > 0 ? stHK1.average : stHK2.average;
      }
      discScore = avgDisc >= 98 ? 3.0 : Number(Math.max(0, Math.min(3.0, (avgDisc / 100) * 3.0)).toFixed(1));
    }

    // Tìm các hoạt động "Thứ tư tình bạn" (hoặc gắn II.6) trong mục Hoạt động
    const normalizeStr = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const t4tbActs = (activitiesList || []).filter(a => {
      const n = normalizeStr(a.ten);
      const matched = findCriterionByLink(a.tieuChiLienKet);
      return n.includes('thu tu tinh ban') || matched?.ma === 'II.6';
    });

    let t4tbScore = 0;
    let t4tbCount = 0;
    const t4tbNames = [];
    t4tbActs.forEach(act => {
      const res = activityResults?.[act.id]?.[clsId];
      if (res && res.thamGia) {
        t4tbCount++;
        const pts = parseFloat(res.diemCong);
        t4tbScore += (!isNaN(pts) && pts > 0) ? pts : 0.5;
        t4tbNames.push(act.ten);
      }
    });
    t4tbScore = Number(Math.min(2.0, t4tbScore).toFixed(1));

    const hasData = totalCounted > 0 || t4tbCount > 0;
    const totalScore = Number(Math.min(5.0, discScore + t4tbScore).toFixed(1));

    return {
      hasData,
      hasDiscipline: totalCounted > 0,
      avgDisc,
      totalCounted,
      discScore,
      hasT4tb: t4tbCount > 0,
      t4tbCount,
      t4tbScore,
      t4tbNames,
      totalScore
    };
  };

  useEffect(() => {
    if (currentClass?.id) {
      const realSiSo = getLiveClassOrg(currentClass.id).siSo;
      if (realSiSo > 0) {
        setClassRegData(prev => ({ ...prev, soLuong: realSiSo }));
      }
    }
  }, [currentClass?.id, masterStudents.length]);

  // Đồng bộ toàn bộ các tiêu chí có dữ liệu tự động (II.6, IV.3, VI.1a, VI.2, VI.4, VI.5) vào Bàn thẩm định 58 lớp
  const handleSyncAllAutoCriteria = async () => {
    const updatedReviews = { ...reviewScores };
    const changedClassIds = new Set();
    const counts = { ii1: 0, ii6: 0, iv3: 0, vi1a: 0, vi2: 0, vi4: 0, vi5: 0, vi6: 0 };

    DEFAULT_CLASSES.forEach(cls => {
      const cid = cls.id;
      const clsRev = { ...(updatedReviews[cid] || {}) };
      let changed = false;

      const isAutoNote = (cell) => {
        if (!cell) return false;
        const n = String(cell.ghiChu || '').trim();
        return n.startsWith('✓ BCH nghiệm thu') || n.startsWith('✓ Tự động');
      };

      // 0. Mục II.1 (Học sinh 3 tốt: 2.0đ ĐV đăng ký + 2.0đ hồ sơ đề cử)
      if (hs3totConfig?.tinhTuDongII1 !== false) {
        const ii1 = getIi1Hs3TotStats(cid);
        if (ii1.hasData && ii1.totalScore > 0) {
          const nextNote = `✓ BCH nghiệm thu (HS 3 tốt II.1): ĐK ${ii1.soDangKy}/${ii1.tongDoanVien} ĐV (${ii1.regPct.toFixed(0)}% ➜ +${ii1.regScore}đ) + Đề cử ${ii1.nominatedCount}/${ii1.minReq} HS (+${ii1.profileScore}đ)`;
          if (!clsRev[7] || Number(clsRev[7].diem) !== ii1.totalScore || clsRev[7].ghiChu !== nextNote) {
            clsRev[7] = { diem: ii1.totalScore, ghiChu: nextNote };
            changed = true;
          }
          counts.ii1++;
        } else if (isAutoNote(clsRev[7])) {
          delete clsRev[7];
          counts.baseCleaned = (counts.baseCleaned || 0) + 1;
          changed = true;
        }
      }

      // 1. Mục II.6 (3đ Kỷ luật + 2đ Thứ tư tình bạn)
      const ii6 = getIi6AutoStats(cid);
      if (ii6.hasData) {
        const nextNote = `✓ BCH nghiệm thu (Tự động II.6): Kỷ luật ${ii6.hasDiscipline ? `${ii6.avgDisc}đ➜${ii6.discScore}đ` : 'chưa chấm'} + Thứ 4 tình bạn ${ii6.hasT4tb ? `${ii6.t4tbScore}đ` : '0đ'}`;
        if (!clsRev[12] || Number(clsRev[12].diem) !== ii6.totalScore || clsRev[12].ghiChu !== nextNote) {
          clsRev[12] = { diem: ii6.totalScore, ghiChu: nextNote };
          changed = true;
        }
        counts.ii6++;
      } else if (isAutoNote(clsRev[12])) {
        delete clsRev[12];
        counts.baseCleaned = (counts.baseCleaned || 0) + 1;
        changed = true;
      }

      // 2. Mục IV.3 (DS Đoàn viên)
      const iv3 = getIv3AutoStats(cid);
      if (iv3.hasData) {
        const nextNote = `✓ BCH nghiệm thu (DS Đoàn viên): ${iv3.soDoanVien}/${iv3.siSo} ĐV (${iv3.pct.toFixed(1)}% • Mốc ${iv3.tierLabel} ➜ +${iv3.score.toFixed(1)}đ)`;
        if (!clsRev[17] || Number(clsRev[17].diem) !== iv3.score || clsRev[17].ghiChu !== nextNote) {
          clsRev[17] = { diem: iv3.score, ghiChu: nextNote };
          changed = true;
        }
        counts.iv3++;
      } else if (isAutoNote(clsRev[17])) {
        delete clsRev[17];
        counts.baseCleaned = (counts.baseCleaned || 0) + 1;
        changed = true;
      }

      // 3. Mục VI.1a (Học lớp nhận thức về Đảng: +2.0đ/HS)
      const partyCount = (partyNomineesList || []).filter(p => (String(p.lopId) === String(cid) || p.tenLop === cls.ten_lop)).length;
      if (partyCount > 0) {
        const pt = Math.min(10.0, partyCount * 2.0);
        const nextNote = `✓ BCH nghiệm thu (Phát triển Đảng): ${partyCount} ĐV ưu tú (+${pt.toFixed(1)}đ)`;
        if (!clsRev[23] || Number(clsRev[23].diem) !== pt || clsRev[23].ghiChu !== nextNote) {
          clsRev[23] = { diem: pt, ghiChu: nextNote };
          changed = true;
        }
        counts.vi1a++;
      } else if (isAutoNote(clsRev[23])) {
        delete clsRev[23];
        counts.baseCleaned = (counts.baseCleaned || 0) + 1;
        changed = true;
      }

      // 2b. Mục IV.5 (Tuyên dương HS tiêu biểu hàng tháng — Phương án 1)
      const ii1 = getIi1Hs3TotStats(cid);
    const iv5 = getIv5AutoStats(cid);
      if (iv5.hasData && iv5.score > 0) {
        const nextNote = `✓ BCH nghiệm thu (Vinh danh HS tiêu biểu): HK1 ${iv5.hk1Months} tháng (${iv5.hk1Score}đ)${iv5.hk2Months > 0 ? `, HK2 ${iv5.hk2Months} tháng (${iv5.hk2Score}đ)` : ''} ➜ +${iv5.score.toFixed(1)}đ`;
        if (!clsRev[19] || Number(clsRev[19].diem) !== iv5.score || clsRev[19].ghiChu !== nextNote) {
          clsRev[19] = { diem: iv5.score, ghiChu: nextNote };
          changed = true;
        }
        counts.iv5 = (counts.iv5 || 0) + 1;
      } else if (isAutoNote(clsRev[19])) {
        delete clsRev[19];
        counts.baseCleaned = (counts.baseCleaned || 0) + 1;
        changed = true;
      }

      // 4. Mục VI.2 (Học sinh 3 tốt đã duyệt: Trường +0.5đ, Phường +1.0đ, TP +1.5đ, TW +3.0đ — chỉ tính mức cao nhất/HS)
      const vi2Stats = getVi2Hs3TotStats(cid);
      if (vi2Stats.count > 0) {
        const hsScore = vi2Stats.score;
        const nextNote = `✓ BCH nghiệm thu (HS 3 tốt): ${vi2Stats.count} HS đạt danh hiệu (+${hsScore.toFixed(1)}đ)`;
        if (!clsRev[25] || Number(clsRev[25].diem) !== hsScore || clsRev[25].ghiChu !== nextNote) {
          clsRev[25] = { diem: hsScore, ghiChu: nextNote };
          changed = true;
        }
        counts.vi2++;
      } else if (isAutoNote(clsRev[25])) {
        delete clsRev[25];
        counts.baseCleaned = (counts.baseCleaned || 0) + 1;
        changed = true;
      }

      // 5. Mục VI.4 (Thành viên nòng cốt CLB: +0.25đ/HS, tối đa 3.0đ)
      const clbScoreNum = parseFloat(classClbStats[cid]?.score || 0);
      const clbActiveCount = classClbStats[cid]?.activeCount || 0;
      if (clbScoreNum > 0) {
        const nextNote = `✓ BCH nghiệm thu (20 CLB): ${clbActiveCount} thành viên nòng cốt (+${clbScoreNum}đ)`;
        if (!clsRev[27] || Number(clsRev[27].diem) !== clbScoreNum || clsRev[27].ghiChu !== nextNote) {
          clsRev[27] = { diem: clbScoreNum, ghiChu: nextNote };
          changed = true;
        }
        counts.vi4++;
      } else if (isAutoNote(clsRev[27])) {
        delete clsRev[27];
        counts.baseCleaned = (counts.baseCleaned || 0) + 1;
        changed = true;
      }

      // 6. Mục VI.5 (Thi đua nề nếp tuần xuất sắc: 4 tuần Nhất liên tục +1.0đ/lần, tối đa 2.0đ)
      const vi5 = getVi5StreakStats(cid);
      if (vi5.streakScore > 0) {
        const nextNote = `✓ BCH nghiệm thu (VI.5 Nề nếp tuần): ${vi5.streakCount} đợt 4 tuần Hạng I khối (+${vi5.streakScore}đ: ${vi5.achievedRuns.join(', ')})`;
        if (!clsRev[28] || Number(clsRev[28].diem) !== vi5.streakScore || clsRev[28].ghiChu !== nextNote) {
          clsRev[28] = { diem: vi5.streakScore, ghiChu: nextNote };
          changed = true;
        }
        counts.vi5++;
      } else if (isAutoNote(clsRev[28])) {
        delete clsRev[28];
        counts.baseCleaned = (counts.baseCleaned || 0) + 1;
        changed = true;
      }

      // 7. Mục VI.6 (Đạt giải các hội thi, cuộc thi các cấp)
      const actBonus = classActivityBonusStats[cid]?.totalBonus || 0;
      const prizeBonus = (movementPrizeScores && movementPrizeScores[cid]) || 0;
      const totalVi6 = Number(Math.min(10.0, actBonus + prizeBonus).toFixed(2));
      if (totalVi6 > 0) {
        const parts6 = [];
        if (actBonus > 0) parts6.push(`Hoạt động phong trào (+${actBonus.toFixed(1)}đ)`);
        if (prizeBonus > 0) parts6.push(`Giải hội thi (+${prizeBonus.toFixed(1)}đ)`);
        const nextNote = `✓ BCH nghiệm thu (VI.6 Giải thưởng): ${parts6.join(' + ')}`;
        if (!clsRev[29] || Number(clsRev[29].diem) !== totalVi6 || clsRev[29].ghiChu !== nextNote) {
          clsRev[29] = { diem: totalVi6, ghiChu: nextNote };
          changed = true;
        }
        counts.vi6 = (counts.vi6 || 0) + 1;
      } else if (isAutoNote(clsRev[29])) {
        delete clsRev[29];
        counts.baseCleaned = (counts.baseCleaned || 0) + 1;
        changed = true;
      }

      // 8. RÀ SOÁT & LÀM SẠCH ĐIỂM TỪ HOẠT ĐỘNG NHÓM I - V (trừ II.6 & IV.3 đã xử lý riêng)
      const expectedBaseByCrit = {};
      (activitiesList || []).forEach(actObj => {
        const matchedCrit = findCriterionByLink(actObj.tieuChiLienKet);
        if (!matchedCrit || matchedCrit.ma.startsWith('VI.') || matchedCrit.ma === 'II.6' || matchedCrit.ma === 'IV.3') return;
        const res = activityResults?.[actObj.id]?.[cid];
        if (res && res.thamGia) {
          const pts = parseFloat(res.diemCong) || 0;
          if (!expectedBaseByCrit[matchedCrit.id]) {
            expectedBaseByCrit[matchedCrit.id] = { crit: matchedCrit, total: 0, details: [] };
          }
          expectedBaseByCrit[matchedCrit.id].total += pts;
          expectedBaseByCrit[matchedCrit.id].details.push(`${actObj.ten} (+${pts}đ)`);
        }
      });

      DEFAULT_CRITERIA.forEach(crit => {
        if (crit.ma.startsWith('VI.') || crit.ma === 'II.6' || crit.ma === 'IV.3') return;
        const curCell = clsRev[crit.id];
        const noteStr = String(curCell?.ghiChu || '').trim();
        const noteLower = noteStr.toLowerCase();
        const isAutoActivityCell = (
          noteStr === '' ||
          noteLower.includes('nghiệm thu') ||
          noteLower.includes('tự động') ||
          noteLower.includes('kết chuyển') ||
          noteLower.includes('từ hoạt động') ||
          noteLower.startsWith('✓')
        );
        const expected = expectedBaseByCrit[crit.id];

        if (expected && (!curCell || isAutoActivityCell || noteStr === '')) {
          const capped = Math.min(crit.diemMax, Number(expected.total.toFixed(2)));
          const nextNote = `✓ BCH nghiệm thu (${expected.details.length} HĐ): ${expected.details.join(' + ')}`;
          if (!curCell || Number(curCell.diem) !== capped || curCell.ghiChu !== nextNote) {
            clsRev[crit.id] = { diem: capped, ghiChu: nextNote };
            counts.baseCleaned = (counts.baseCleaned || 0) + 1;
            changed = true;
          }
        } else if (!expected && curCell && isAutoActivityCell) {
          // Thu hồi sạch mọi ô tự động bị gán nhầm tiêu chí từ trước
          delete clsRev[crit.id];
          counts.baseCleaned = (counts.baseCleaned || 0) + 1;
          changed = true;
        }
      });

      if (changed) {
        updatedReviews[cid] = clsRev;
        changedClassIds.add(cid);
      }
    });

    if (changedClassIds.size === 0) {
      alert('✓ Toàn bộ dữ liệu 58 lớp đã khớp chuẩn, không có mục nào cần cập nhật hoặc dọn sạch thêm!');
      return;
    }

    setReviewScores(updatedReviews);
    try {
      localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(updatedReviews));
    } catch (e) {}

    let failCount = 0;
    for (const cid of changedClassIds) {
      const res = await syncStateToSupabase(`review_cls_${cid}`, updatedReviews[cid]);
      if (!res?.ok) failCount++;
    }

    const summaryText = [
      `• Mục II.6 (Kỷ luật + Thứ 4 tình bạn): ${counts.ii6} lớp`,
      `• Mục IV.3 (DS Đoàn viên): ${counts.iv3} lớp`,
      `• Mục VI.1a (Phát triển Đảng): ${counts.vi1a} lớp`,
      `• Mục VI.2 (HS 3 tốt đã duyệt): ${counts.vi2} lớp`,
      `• Mục VI.4 (Thành viên CLB): ${counts.vi4} lớp`,
      `• Mục VI.5 (Chuỗi 4 tuần 100đ + Giải thưởng): ${counts.vi5} lớp`,
      `• Mục VI.6 (Giải thưởng & HĐ phong trào): ${counts.vi6 || 0} lớp`,
      `• Đã thu hồi / làm sạch ô gán sai hoặc cập nhật: ${counts.baseCleaned || 0} ô`
    ].join('\n');

    if (failCount === 0) {
      alert(`✓ Đã đồng bộ điểm tự động lên CSDL thành công!\n${summaryText}`);
    } else {
      alert(`✓ Đã đồng bộ trên máy này (${failCount} lớp lỗi mạng chưa lên CSDL):\n${summaryText}`);
    }
  };

  // RÀ SOÁT & THU HỒI TRIỆT ĐỂ CÁC Ô ĐIỂM BỊ GÁN NHẦM TIÊU CHÍ (NHƯ I.2, I.3, I.4, I.6...) CHO TOÀN BỘ 58 LỚP
  const handleCleanupWrongBaseScores = async () => {
    const critStats = {};
    const autoToClean = [];
    const otherToClean = [];

    DEFAULT_CLASSES.forEach(cls => {
      const cid = cls.id;
      const clsRev = reviewScores[cid] || {};

      // Xác định các tiêu chí cơ bản thực sự có hoạt động đã tổng kết cho lớp này
      const validCritIds = new Set();
      (activitiesList || []).forEach(actObj => {
        const matchedCrit = findCriterionByLink(actObj.tieuChiLienKet);
        if (!matchedCrit || matchedCrit.ma.startsWith('VI.') || matchedCrit.ma === 'II.6' || matchedCrit.ma === 'IV.3') return;
        const res = activityResults?.[actObj.id]?.[cid];
        if (res && res.thamGia) {
          validCritIds.add(matchedCrit.id);
        }
      });

      DEFAULT_CRITERIA.forEach(crit => {
        if (crit.ma.startsWith('VI.') || crit.ma === 'II.6' || crit.ma === 'IV.3') return;
        if (validCritIds.has(crit.id)) return;

        const cell = clsRev[crit.id];
        if (!cell || (cell.diem === undefined && !cell.ghiChu)) return;
        const diemNum = parseFloat(cell.diem);
        if (isNaN(diemNum) && !String(cell.ghiChu || '').trim()) return;

        const noteStr = String(cell.ghiChu || '').trim();
        const noteLower = noteStr.toLowerCase();
        const isLikelyAuto = (
          noteStr === '' ||
          noteLower.includes('nghiệm thu') ||
          noteLower.includes('tự động') ||
          noteLower.includes('kết chuyển') ||
          noteLower.includes('từ hoạt động') ||
          noteLower.startsWith('✓')
        );

        if (!critStats[crit.ma]) critStats[crit.ma] = { ma: crit.ma, auto: 0, other: 0 };
        if (isLikelyAuto) {
          critStats[crit.ma].auto++;
          autoToClean.push({ cid, tenLop: cls.ten_lop, critId: crit.id, critMa: crit.ma, diem: cell.diem });
        } else {
          critStats[crit.ma].other++;
          otherToClean.push({ cid, tenLop: cls.ten_lop, critId: crit.id, critMa: crit.ma, diem: cell.diem, ghiChu: noteStr });
        }
      });
    });

    if (autoToClean.length === 0 && otherToClean.length === 0) {
      alert('✓ Không phát hiện ô điểm dư hoặc gán nhầm nào ở các tiêu chí Nhóm I - V trên toàn bộ 58 lớp!');
      return;
    }

    const statLines = Object.values(critStats)
      .sort((a, b) => a.ma.localeCompare(b.ma))
      .map(s => `• Mục ${s.ma}: ${s.auto + s.other} lớp (${s.auto} ô tự động${s.other > 0 ? `, ${s.other} ô có ghi chú khác` : ''})`);

    const confirm1 = window.confirm(
      `PHÁT HIỆN CÁC MỤC ĐANG CÓ ĐIỂM NHƯNG KHÔNG THUỘC HOẠT ĐỘNG NÀO ĐÃ TỔNG KẾT:\n\n` +
      statLines.join('\n') +
      `\n\nBấm [OK] để THU HỒI & XÓA SẠCH các ô gán sai này về trạng thái trống.`
    );
    if (!confirm1) return;

    let includeOther = false;
    if (otherToClean.length > 0) {
      includeOther = window.confirm(
        `Trong số trên có ${otherToClean.length} ô đang có ghi chú khác (có thể do bản cũ hoặc BCH từng bấm lưu lại).\n\n` +
        `• Bấm [OK] để THU HỒI LUÔN cả ${otherToClean.length} ô này (đảm bảo sạch 100%).\n` +
        `• Bấm [Hủy] để chỉ thu hồi ${autoToClean.length} ô tự động.`
      );
    }

    const targets = includeOther ? [...autoToClean, ...otherToClean] : autoToClean;
    if (targets.length === 0) {
      alert('Không có ô nào được chọn để thu hồi.');
      return;
    }

    const updatedReviews = { ...reviewScores };
    const changedClassIds = new Set();

    targets.forEach(t => {
      const clsRev = { ...(updatedReviews[t.cid] || {}) };
      if (clsRev[t.critId]) {
        delete clsRev[t.critId];
        updatedReviews[t.cid] = clsRev;
        changedClassIds.add(t.cid);
      }
    });

    setReviewScores(updatedReviews);
    try {
      localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(updatedReviews));
    } catch (e) {}

    let failCount = 0;
    for (const cid of changedClassIds) {
      const res = await syncStateToSupabase(`review_cls_${cid}`, updatedReviews[cid]);
      if (!res?.ok) failCount++;
    }

    setAuditLogs(prev => [{
      id: Date.now(),
      thoiGian: new Date().toLocaleString('vi-VN'),
      nguoiThucHien: bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : 'Trợ lý thanh niên',
      lopId: 0,
      tenLop: `${changedClassIds.size} Chi đoàn`,
      khoi: 'Toàn trường',
      tieuChiMa: Object.keys(critStats).join(', '),
      tieuChiTen: 'Thu hồi điểm gán nhầm tiêu chí hoạt động',
      diemCu: targets.length,
      diemMoi: 0,
      lyDo: `Thu hồi sạch ${targets.length} ô điểm không thuộc hoạt động tại ${changedClassIds.size} lớp`
    }, ...prev]);

    if (failCount === 0) {
      alert(`✓ Đã thu hồi sạch ${targets.length} ô điểm gán sai tại ${changedClassIds.size} Chi đoàn và đồng bộ lên CSDL thành công!`);
    } else {
      alert(`⚠️ Đã thu hồi trên máy này (${targets.length} ô / ${changedClassIds.size} lớp), nhưng có ${failCount} lớp lỗi mạng chưa lên CSDL. Vui lòng thử lại!`);
    }
  };

  // Tải riêng danh sách học sinh của 1 lớp từ CSDL (tránh sót lớp khi tải cả trường hoặc mạng yếu)
  const fetchClassStudentsFromCloud = async (clsId) => {
    const targetId = parseInt(clsId, 10);
    if (!targetId) return { ok: false, count: 0 };
    setIsLoadingClassStudents(true);
    try {
      const { data, error } = await supabase
        .from('hoc_sinh_toan_truong')
        .select('*')
        .eq('lop_id', targetId)
        .order('id', { ascending: true });
      if (error) {
        setIsLoadingClassStudents(false);
        return { ok: false, error: error.message };
      }
      if (Array.isArray(data) && data.length > 0) {
        const mappedClass = data.map(s => ({
          id: s.id,
          maHs: s.ma_hs || '',
          hoTen: s.ho_ten || '',
          ngaySinh: s.ngay_sinh || '',
          lopId: s.lop_id,
          tenLop: s.ten_lop || '',
          laDoanVien: Boolean(s.la_doan_vien)
        }));
        setMasterStudents(prev => {
          const others = (prev || []).filter(s => String(s.lopId) !== String(targetId));
          const merged = [...others, ...mappedClass];
          try {
            localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(merged));
          } catch (err) {}
          syncClassOrgCountsFromStudents(merged, targetId);
          return merged;
        });
        setIsLoadingClassStudents(false);
        return { ok: true, count: mappedClass.length };
      }
      setIsLoadingClassStudents(false);
      return { ok: true, count: 0 };
    } catch (err) {
      setIsLoadingClassStudents(false);
      return { ok: false, error: err?.message || 'Lỗi kết nối CSDL' };
    }
  };

  // Đẩy toàn bộ danh sách học sinh đang có trên máy hiện tại lên CSDL (giữ nguyên trạng thái Đoàn viên đã tick)
  const handleSyncMasterStudentsToCloud = async () => {
    if (!masterStudents || masterStudents.length === 0) {
      alert('Hiện chưa có danh sách học sinh nào trên máy này để đồng bộ lên CSDL!');
      return;
    }
    setIsSyncingStudentsCloud(true);
    try {
      const rowsForDb = masterStudents.map(s => ({
        id: String(s.id),
        ma_hs: s.maHs || '',
        ho_ten: s.hoTen || '',
        ngay_sinh: s.ngaySinh || '',
        lop_id: s.lopId,
        ten_lop: s.tenLop || '',
        la_doan_vien: Boolean(s.laDoanVien)
      }));
      let failBatch = 0;
      let lastErr = '';
      for (let k = 0; k < rowsForDb.length; k += 200) {
        const { error } = await supabase.from('hoc_sinh_toan_truong').upsert(rowsForDb.slice(k, k + 200));
        if (error) {
          failBatch++;
          lastErr = error.message || 'Lỗi ghi bảng hoc_sinh_toan_truong';
        }
      }
      setIsSyncingStudentsCloud(false);
      if (failBatch === 0) {
        const classCount = new Set(rowsForDb.map(r => r.lop_id)).size;
        alert(`✓ Đã đồng bộ thành công toàn bộ ${rowsForDb.length} học sinh (${classCount} lớp) lên CSDL!\n\nCác Chi đoàn trên điện thoại hoặc máy tính khác chỉ cần tải lại trang là sẽ thấy ngay danh sách lớp và trạng thái Đoàn viên đã tick.`);
      } else {
        alert(`⚠️ Đồng bộ lên CSDL chưa hoàn tất (${failBatch} lô bị lỗi): ${lastErr}\n\nVui lòng kiểm tra xem bảng "hoc_sinh_toan_truong" và quyền RLS trên CSDL đã được tạo đúng chưa.`);
      }
    } catch (err) {
      setIsSyncingStudentsCloud(false);
      alert(`⚠️ Lỗi kết nối khi đồng bộ lên CSDL: ${err?.message || 'Không thể kết nối máy chủ'}`);
    }
  };

  // Mở modal xem danh sách học sinh & Đoàn viên của bất kỳ lớp nào (dành cho Admin, BCH, Chi đoàn)
  const handleOpenClassStudentsModal = (clsId) => {
    const targetId = clsId || currentClass?.id || DEFAULT_CLASSES[0].id;
    setTickDoanVienTargetClassId(targetId);
    setTickDvSearch('');
    setShowTickDoanVienModal(true);
    // Tự động kéo danh sách lớp mới nhất từ CSDL (đặc biệt hữu ích khi máy lớp chưa có DS)
    fetchClassStudentsFromCloud(targetId);
  };

  const handleOpenClassOrgModal = (clsId = currentClass?.id || 1) => {
    const org = getLiveClassOrg(clsId);
    setClassOrgForm({
      lopId: clsId,
      fromMasterList: Boolean(org.fromMasterList),
      siSo: org.siSo ?? 0,
      soDoanVien: org.soDoanVien ?? 0,
      biThu: org.biThu || '',
      sdtBiThu: org.sdtBiThu || '',
      emailBiThu: org.emailBiThu || '',
      phoBiThu: org.phoBiThu || '',
      sdtPhoBiThu: org.sdtPhoBiThu || '',
      uyVienBCH: org.uyVienBCH || '',
      sdtUyVien: org.sdtUyVien || ''
    });
    setShowClassOrgModal(true);
  };

  // Đồng bộ sĩ số & số đoàn viên từ danh sách học sinh vào classOrgData
  const syncClassOrgCountsFromStudents = (studentsArray, targetClassId = null, shouldSyncCloud = true) => {
    setClassOrgData(prev => {
      const next = { ...prev };
      const targetClasses = targetClassId
        ? DEFAULT_CLASSES.filter(c => String(c.id) === String(targetClassId))
        : DEFAULT_CLASSES;
      targetClasses.forEach(c => {
        const classStus = studentsArray.filter(s => String(s.lopId) === String(c.id));
        if (classStus.length > 0) {
          const dvCount = classStus.filter(s => s.laDoanVien).length;
          next[c.id] = {
            ...(next[c.id] || {
              siSo: classStus.length,
              soDoanVien: dvCount,
              biThu: `Bí thư ${c.ten_lop}`,
              sdtBiThu: '',
              emailBiThu: '',
              phoBiThu: '',
              sdtPhoBiThu: '',
              uyVienBCH: '',
              sdtUyVien: ''
            }),
            siSo: classStus.length,
            soDoanVien: dvCount
          };
        }
      });
      try {
        localStorage.setItem('nct_class_org_data_2026_2027', JSON.stringify(next));
        if (shouldSyncCloud) {
          targetClasses.forEach(c => {
            if (next[c.id]) syncDebouncedToSupabase(`org_cls_${c.id}`, next[c.id], 800);
          });
        }
      } catch (e) {}
      return next;
    });
  };

  // Tải file CSV mẫu chuẩn UTF-8 cho danh sách học sinh 58 lớp
  const handleDownloadStudentCsvTemplate = () => {
    const headers = ['STT', 'Ma_HS', 'Ho_Va_Ten', 'Ngay_Sinh', 'Lop', 'La_Doan_Vien'];
    const sampleRows = [
      [1, '261001', 'Nguyễn Văn An', '15/03/2011', '10A1', 'x'],
      [2, '261002', 'Trần Thị Bình', '22/08/2011', '10A1', ''],
      [3, '261101', 'Lê Hoàng Minh', '10/05/2010', '11B5', 'x'],
      [4, '261201', 'Phạm Ngọc Hân', '04/11/2009', '12D11', 'x']
    ];
    const csvContent = "\ufeff" + [
      headers.join(','),
      ...sampleRows.map(r => r.map(v => `"${v}"`).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Mau_Danh_Sach_Hoc_Sinh_58_Lop_UTF8.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Nạp file CSV UTF-8 danh sách học sinh toàn trường
  const handleUploadMasterStudentsCsv = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        let text = evt.target.result || '';
        if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
        const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
        if (lines.length === 0) {
          alert('File CSV trống!');
          return;
        }
        const parsed = [];
        let skipped = 0;
        const existingMap = new Map(masterStudents.map(s => [`${s.tenLop.toLowerCase()}__${s.hoTen.toLowerCase()}__${(s.maHs || '').toLowerCase()}`, s]));

        const findClassMatch = (rawVal) => {
          const clean = (rawVal || '').toLowerCase().replace(/^lớp\s+/i, '').trim();
          return DEFAULT_CLASSES.find(c => c.ten_lop.toLowerCase() === clean);
        };

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          // Hỗ trợ cả dấu phẩy (,) và dấu chấm phẩy (;) khi xuất CSV từ Excel
          let cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.replace(/^"|"$/g, '').trim());
          if (cols.length < 3 && line.includes(';')) {
            cols = line.split(/;(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.replace(/^"|"$/g, '').trim());
          }
          if (cols.length < 3) continue;
          const headerCheck = cols.join(' ').toLowerCase();
          if (
            (headerCheck.includes('stt') && (headerCheck.includes('họ') || headerCheck.includes('ho_va_ten') || headerCheck.includes('ho va ten') || headerCheck.includes('lớp'))) ||
            headerCheck.includes('ma_hs') ||
            headerCheck.includes('mã hs')
          ) continue;

          // Hỗ trợ:
          // Kiểu 7 cột: [STT, ID, Họ tên, Giới tính, Ngày sinh, Lớp học, Đoàn viên]
          // Kiểu 6 cột: [STT, Ma_HS, Ho_Va_Ten, Ngay_Sinh, Lop, La_Doan_Vien]
          // Kiểu 5 cột: [STT, Ma_HS, Ho_Va_Ten, Lop, La_Doan_Vien]
          // Kiểu 3-4 cột: [STT, Ho_Va_Ten, Lop, La_Doan_Vien]
          let maHs = '';
          let hoTen = '';
          let ngaySinh = '';
          let lopRaw = '';
          let dvRaw = '';

          const matchedClassAtCol5 = findClassMatch(cols[5]);
          const matchedClassAtCol4 = findClassMatch(cols[4]);
          const matchedClassAtCol3 = findClassMatch(cols[3]);
          const matchedClassAtCol2 = findClassMatch(cols[2]);
          const matchedClassAtCol1 = findClassMatch(cols[1]);

          if (matchedClassAtCol5) {
            maHs = cols[1] || '';
            hoTen = cols[2] || '';
            ngaySinh = cols[4] || '';
            lopRaw = cols[5] || '';
            dvRaw = cols[6] || '';
          } else if (matchedClassAtCol4) {
            maHs = cols[1] || '';
            hoTen = cols[2] || '';
            ngaySinh = cols[3] || '';
            lopRaw = cols[4] || '';
            dvRaw = cols[5] || '';
          } else if (matchedClassAtCol3) {
            maHs = cols[1] || '';
            hoTen = cols[2] || '';
            lopRaw = cols[3] || '';
            dvRaw = cols[4] || '';
          } else if (matchedClassAtCol2) {
            hoTen = cols[1] || '';
            lopRaw = cols[2] || '';
            dvRaw = cols[3] || '';
          } else if (matchedClassAtCol1) {
            hoTen = cols[0] || '';
            lopRaw = cols[1] || '';
            dvRaw = cols[2] || '';
          } else {
            skipped++;
            continue;
          }

          if (!hoTen) { skipped++; continue; }
          const clsObj = findClassMatch(lopRaw);
          if (!clsObj) { skipped++; continue; }

          const isDv = ['x', '1', 'true', 'có', 'co', 'đoàn viên', 'doan vien', 'dv', 'rồi', 'roi', 'đã kết nạp'].includes((dvRaw || '').toLowerCase());
          const key = `${clsObj.ten_lop.toLowerCase()}__${hoTen.toLowerCase()}__${maHs.toLowerCase()}`;
          const prevStu = existingMap.get(key);
          const stuId = prevStu ? prevStu.id : `HS_${clsObj.ten_lop}_${maHs || (i + '_' + Date.now())}`;

          parsed.push({
            id: stuId,
            maHs,
            hoTen,
            ngaySinh: ngaySinh || prevStu?.ngaySinh || '',
            lopId: clsObj.id,
            tenLop: clsObj.ten_lop,
            laDoanVien: prevStu ? (dvRaw ? isDv : prevStu.laDoanVien) : isDv
          });
        }

        if (parsed.length === 0) {
          alert('Không tìm thấy dòng học sinh hợp lệ! Vui lòng kiểm tra tên lớp (VD: 10A1, 11B5, 12D14) và lưu file ở định dạng CSV UTF-8.');
          return;
        }

        // Gộp với danh sách hiện tại (cập nhật những lớp có trong file, giữ nguyên các lớp khác nếu chỉ up từng phần)
        const uploadedClassIds = new Set(parsed.map(p => p.lopId));
        const merged = [
          ...masterStudents.filter(s => !uploadedClassIds.has(s.lopId)),
          ...parsed
        ];

        setMasterStudents(merged);
        try {
          localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(merged));
        } catch (err) {}
        syncClassOrgCountsFromStudents(merged);

        // Đồng bộ lên CSDL theo lô 200 dòng và kiểm tra lỗi rõ ràng
        let dbFailBatches = 0;
        let dbLastErr = '';
        try {
          const rowsForDb = parsed.map(s => ({
            id: String(s.id),
            ma_hs: s.maHs,
            ho_ten: s.hoTen,
            ngay_sinh: s.ngaySinh || '',
            lop_id: s.lopId,
            ten_lop: s.tenLop,
            la_doan_vien: s.laDoanVien
          }));
          for (let k = 0; k < rowsForDb.length; k += 200) {
            const { error: upsertErr } = await supabase.from('hoc_sinh_toan_truong').upsert(rowsForDb.slice(k, k + 200));
            if (upsertErr) {
              dbFailBatches++;
              dbLastErr = upsertErr.message || 'Lỗi ghi bảng hoc_sinh_toan_truong';
            }
          }
        } catch (err) {
          dbFailBatches++;
          dbLastErr = err?.message || 'Lỗi kết nối CSDL';
        }

        if (dbFailBatches === 0) {
          alert(`✓ Đã nạp và đồng bộ lên CSDL thành công ${parsed.length} học sinh thuộc ${uploadedClassIds.size} lớp từ file CSV!${skipped > 0 ? ` (Bỏ qua ${skipped} dòng không khớp tên lớp)` : ''}`);
        } else {
          alert(`⚠️ Đã nạp ${parsed.length} học sinh (${uploadedClassIds.size} lớp) vào máy này, NHƯNG CHƯA đẩy đủ lên CSDL (${dbFailBatches} lô lỗi: ${dbLastErr}).\n\nCác máy khác sẽ chưa thấy danh sách này cho đến khi đồng bộ thành công!`);
        }
      } catch (err) {
        alert('Lỗi đọc file CSV: ' + err.message);
      }
      e.target.value = '';
    };
    reader.readAsText(file, 'UTF-8');
  };

  // Thêm lẻ 1 học sinh mới (biến động giữa năm)
  const handleAddSingleStudent = async (e) => {
    e.preventDefault();
    if (!newSingleStudentForm.hoTen.trim()) return;
    const clsObj = DEFAULT_CLASSES.find(c => String(c.id) === String(newSingleStudentForm.lopId));
    if (!clsObj) return;
    const newStu = {
      id: `HS_${clsObj.ten_lop}_${Date.now()}`,
      maHs: newSingleStudentForm.maHs.trim(),
      hoTen: newSingleStudentForm.hoTen.trim(),
      ngaySinh: (newSingleStudentForm.ngaySinh || '').trim(),
      lopId: clsObj.id,
      tenLop: clsObj.ten_lop,
      laDoanVien: Boolean(newSingleStudentForm.laDoanVien)
    };
    const updated = [newStu, ...masterStudents];
    setMasterStudents(updated);
    try {
      localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(updated));
    } catch (err) {}
    syncClassOrgCountsFromStudents(updated, clsObj.id);
    try {
      await supabase.from('hoc_sinh_toan_truong').upsert({
        id: String(newStu.id),
        ma_hs: newStu.maHs,
        ho_ten: newStu.hoTen,
        ngay_sinh: newStu.ngaySinh,
        lop_id: newStu.lopId,
        ten_lop: newStu.tenLop,
        la_doan_vien: newStu.laDoanVien
      });
    } catch (err) {}
    setNewSingleStudentForm({ maHs: '', hoTen: '', ngaySinh: '', lopId: clsObj.id, laDoanVien: false });
    alert(`✓ Đã thêm học sinh ${newStu.hoTen} vào lớp ${clsObj.ten_lop}!`);
  };

  // Tick / Bỏ tick trạng thái Đoàn viên của 1 học sinh
  const handleToggleStudentDoanVien = async (studentId) => {
    let targetClassId = null;
    let updatedStu = null;
    const updated = masterStudents.map(s => {
      if (s.id === studentId) {
        targetClassId = s.lopId;
        updatedStu = { ...s, laDoanVien: !s.laDoanVien };
        return updatedStu;
      }
      return s;
    });
    setMasterStudents(updated);
    try {
      localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(updated));
    } catch (err) {}
    if (targetClassId) {
      syncClassOrgCountsFromStudents(updated, targetClassId);
      setClassOrgData(prev => {
        const next = {
          ...prev,
          [targetClassId]: { ...(prev[targetClassId] || {}), daCapNhatDv: true, updatedAtDv: new Date().toISOString() }
        };
        try {
          localStorage.setItem('nct_class_org_data_2026_2027', JSON.stringify(next));
          syncDebouncedToSupabase(`org_cls_${targetClassId}`, next[targetClassId], 600);
        } catch (err) {}
        return next;
      });
    }
    if (updatedStu) {
      try {
        await supabase.from('hoc_sinh_toan_truong').update({ la_doan_vien: updatedStu.laDoanVien }).eq('id', String(updatedStu.id));
      } catch (err) {}
    }
  };

  // Chọn tất cả / Bỏ chọn tất cả Đoàn viên của 1 lớp
  const handleBulkSetDoanVienForClass = async (classId, statusBool) => {
    const updated = masterStudents.map(s => String(s.lopId) === String(classId) ? { ...s, laDoanVien: statusBool } : s);
    setMasterStudents(updated);
    try {
      localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(updated));
    } catch (err) {}
    syncClassOrgCountsFromStudents(updated, classId);
    setClassOrgData(prev => {
      const next = {
        ...prev,
        [classId]: { ...(prev[classId] || {}), daCapNhatDv: true, updatedAtDv: new Date().toISOString() }
      };
      try {
        localStorage.setItem('nct_class_org_data_2026_2027', JSON.stringify(next));
        syncDebouncedToSupabase(`org_cls_${classId}`, next[classId], 600);
      } catch (err) {}
      return next;
    });
    try {
      await supabase.from('hoc_sinh_toan_truong').update({ la_doan_vien: statusBool }).eq('lop_id', classId);
    } catch (err) {}
  };

  // Mở modal chuyển lớp cho 1 học sinh
  const handleOpenTransferStudent = (stu) => {
    setTransferStudentTarget(stu);
    const fallbackClass = DEFAULT_CLASSES.find(c => String(c.id) !== String(stu.lopId)) || DEFAULT_CLASSES[0];
    setTransferTargetClassId(fallbackClass.id);
    setShowTransferStudentModal(true);
  };

  // Chuyển lớp 1 chạm & tự động đồng bộ sang tất cả CLB đang tham gia
  const handleTransferStudent = async (e) => {
    e.preventDefault();
    if (!transferStudentTarget) return;
    const stu = transferStudentTarget;
    const newCls = DEFAULT_CLASSES.find(c => String(c.id) === String(transferTargetClassId));
    if (!newCls) return;
    if (String(stu.lopId) === String(newCls.id)) {
      alert('Học sinh hiện đang ở lớp này rồi!');
      return;
    }

    const oldLopId = stu.lopId;
    const oldTenLop = stu.tenLop;

    // 1. Cập nhật lớp mới trong danh sách học sinh gốc
    const updatedStudents = masterStudents.map(s =>
      s.id === stu.id ? { ...s, lopId: newCls.id, tenLop: newCls.ten_lop } : s
    );
    setMasterStudents(updatedStudents);
    try {
      localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(updatedStudents));
    } catch (err) {}
    syncClassOrgCountsFromStudents(updatedStudents, oldLopId);
    syncClassOrgCountsFromStudents(updatedStudents, newCls.id);

    try {
      await supabase
        .from('hoc_sinh_toan_truong')
        .update({ lop_id: newCls.id, ten_lop: newCls.ten_lop })
        .eq('id', String(stu.id));
    } catch (err) {}

    // 2. Tự động đồng bộ đổi tên lớp trong tất cả Câu lạc bộ mà học sinh này tham gia
    const stuNameNorm = (stu.hoTen || '').trim().toLowerCase();
    const affectedMembers = clbMembers.filter(
      m => String(m.lopId) === String(oldLopId) && (m.hoTen || '').trim().toLowerCase() === stuNameNorm
    );

    if (affectedMembers.length > 0) {
      const updatedClbMembers = clbMembers.map(m =>
        String(m.lopId) === String(oldLopId) && (m.hoTen || '').trim().toLowerCase() === stuNameNorm
          ? { ...m, lopId: newCls.id, tenLop: newCls.ten_lop }
          : m
      );
      setClbMembers(updatedClbMembers);
      try {
        localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(updatedClbMembers));
      } catch (err) {}

      for (const mem of affectedMembers) {
        try {
          await supabase
            .from('thanh_vien_clb')
            .update({ lop_id: newCls.id, ten_lop: newCls.ten_lop })
            .eq('id', String(mem.id));
        } catch (err) {}
      }
    }

    setShowTransferStudentModal(false);
    setTransferStudentTarget(null);
    alert(
      `✓ Đã chuyển học sinh ${stu.hoTen} từ lớp ${oldTenLop} sang lớp ${newCls.ten_lop}!` +
      (affectedMembers.length > 0
        ? `\n✓ Đã tự động cập nhật lớp mới cho học sinh này tại ${affectedMembers.length} Câu lạc bộ đang tham gia.`
        : '')
    );
  };

  // Xóa 1 học sinh khỏi danh sách gốc (nghỉ học / chuyển trường đi) & tự động gỡ khỏi CLB
  const handleDeleteMasterStudent = async (studentId) => {
    const target = masterStudents.find(s => s.id === studentId);
    if (!target) return;

    const targetNameNorm = (target.hoTen || '').trim().toLowerCase();
    const matchedClbMembers = clbMembers.filter(
      m => String(m.lopId) === String(target.lopId) && (m.hoTen || '').trim().toLowerCase() === targetNameNorm
    );

    const confirmMsg = matchedClbMembers.length > 0
      ? `Xác nhận xóa học sinh ${target.hoTen} (${target.tenLop}) khỏi danh sách trường (nghỉ học / chuyển trường đi)?\n\nHệ thống cũng sẽ TỰ ĐỘNG GỠ tên học sinh này khỏi ${matchedClbMembers.length} Câu lạc bộ đang tham gia để đảm bảo điểm thưởng Mục VI.4 chính xác.`
      : `Xác nhận xóa học sinh ${target.hoTen} (${target.tenLop}) khỏi danh sách lớp?`;

    if (!window.confirm(confirmMsg)) return;

    const updated = masterStudents.filter(s => s.id !== studentId);
    setMasterStudents(updated);
    try {
      localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(updated));
    } catch (err) {}
    syncClassOrgCountsFromStudents(updated, target.lopId);
    try {
      await supabase.from('hoc_sinh_toan_truong').delete().eq('id', String(studentId));
    } catch (err) {}

    // Tự động gỡ khỏi tất cả CLB nếu học sinh nghỉ học / chuyển trường đi
    if (matchedClbMembers.length > 0) {
      const removedIds = new Set(matchedClbMembers.map(m => String(m.id)));
      const updatedClbMembers = clbMembers.filter(m => !removedIds.has(String(m.id)));
      setClbMembers(updatedClbMembers);
      try {
        localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(updatedClbMembers));
      } catch (err) {}
      for (const mem of matchedClbMembers) {
        try {
          await supabase.from('thanh_vien_clb').delete().eq('id', String(mem.id));
        } catch (err) {}
      }
    }
  };

  // CLB thêm hàng loạt học sinh đã tick từ Danh sách toàn trường (Lưu LocalStorage + Supabase)
  const handleConfirmPickMasterMembers = async () => {
    if (pickMemberSelectedIds.length === 0) {
      alert('Vui lòng tick chọn ít nhất 1 học sinh!');
      return;
    }
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const existingKeys = new Set(
      clbMembers
        .filter(m => String(m.clbId) === String(targetClbId))
        .map(m => getStudentUniqueKey(m))
    );

    const newMembers = [];
    pickMemberSelectedIds.forEach(stuId => {
      const stu = masterStudents.find(s => s.id === stuId);
      if (!stu) return;
      const key = getStudentUniqueKey(stu);
      if (existingKeys.has(key)) return;
      existingKeys.add(key);
      newMembers.push({
        id: Date.now() + Math.floor(Math.random() * 100000),
        clbId: targetClbId,
        maHs: stu.maHs || '',
        ngaySinh: stu.ngaySinh || '',
        hoTen: stu.hoTen,
        lopId: stu.lopId,
        tenLop: stu.tenLop,
        vaiTro: 'Thành viên',
        laNongCot: Boolean(pickMemberNongCot),
        trangThai: 'tich_cuc'
      });
    });

    if (newMembers.length === 0) {
      alert('Các học sinh được chọn đã có tên trong CLB này!');
      return;
    }

    setClbMembers(prev => {
      const nextMems = [...newMembers, ...prev];
      try {
        localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(nextMems));
      } catch (err) {}
      syncStateToSupabase('clb_members_all', nextMems);
      return nextMems;
    });
    try {
      const rowsForDb = newMembers.map(m => ({
        id: String(m.id),
        clb_id: m.clbId,
        ho_ten: m.hoTen,
        lop_id: m.lopId,
        ten_lop: m.tenLop,
        vai_tro: m.vaiTro,
        la_nong_cot: m.laNongCot,
        trang_thai: m.trangThai
      }));
      for (let k = 0; k < rowsForDb.length; k += 200) {
        await supabase.from('thanh_vien_clb').upsert(rowsForDb.slice(k, k + 200));
      }
    } catch (err) {}
    setPickMemberSelectedIds([]);
    setShowPickMasterMemberModal(false);
    alert(`✓ Đã thêm thành công ${newMembers.length} thành viên vào CLB!`);
  };

  const handleSaveClassOrg = async (e) => {
    e.preventDefault();
    const classStus = (masterStudents || []).filter(s => String(s.lopId) === String(classOrgForm.lopId));
    const finalSiSo = classStus.length > 0 ? classStus.length : (parseInt(classOrgForm.siSo, 10) || 0);
    const finalSoDv = classStus.length > 0 ? classStus.filter(s => s.laDoanVien).length : (parseInt(classOrgForm.soDoanVien, 10) || 0);
    const updated = {
      ...classOrgData,
      [classOrgForm.lopId]: {
        siSo: finalSiSo,
        soDoanVien: finalSoDv,
        biThu: classOrgForm.biThu.trim(),
        sdtBiThu: classOrgForm.sdtBiThu.trim(),
        emailBiThu: classOrgForm.emailBiThu.trim(),
        phoBiThu: classOrgForm.phoBiThu.trim(),
        sdtPhoBiThu: classOrgForm.sdtPhoBiThu.trim(),
        uyVienBCH: classOrgForm.uyVienBCH.trim(),
        sdtUyVien: classOrgForm.sdtUyVien.trim(),
        daCapNhatBch: true,
        updatedAtBch: new Date().toISOString()
      }
    };
    setClassOrgData(updated);
    try {
      localStorage.setItem('nct_class_org_data_2026_2027', JSON.stringify(updated));
    } catch (err) {}
    const syncRes = await syncStateToSupabase(`org_cls_${classOrgForm.lopId}`, updated[classOrgForm.lopId]);
    setShowClassOrgModal(false);
    if (syncRes && syncRes.ok) {
      alert('✓ Đã cập nhật và đồng bộ thành công Sĩ số, Số lượng Đoàn viên & BCH Chi đoàn lên máy chủ (điện thoại & máy tính đều thấy ngay)!');
    } else {
      alert(`⚠️ Đã lưu tạm trên máy này, NHƯNG CHƯA đồng bộ được lên CSDL (${syncRes?.error || 'Lỗi kết nối'}). Thiết bị khác sẽ chưa thấy thông tin mới!`);
    }
  };

  // Tính tổng điểm theo công thức
    // Tự động tính toán số lượng thành viên nòng cốt và điểm thưởng VI.4 cho 58 Chi đoàn từ 20 CLB
  const classClbStats = useMemo(() => {
    const map = {};
    DEFAULT_CLASSES.forEach(c => {
      map[c.id] = {
        lopId: c.id,
        tenLop: c.ten_lop,
        khoi: c.khoi,
        gv: c.gv,
        members: [],
        activeCount: 0,
        score: '0.0',
        clbNames: []
      };
    });

    const seenActiveStudentsByClass = {};
    clbMembers.forEach(m => {
      if (map[m.lopId]) {
        const clbObj = clbList.find(c => String(c.id) === String(m.clbId));
        if (clbObj && clbObj.trangThai === 'giai_the' && clbObj.giaiTheBoDiem) {
          return;
        }
        map[m.lopId].members.push(m);
        if (m.laNongCot && m.trangThai === 'tich_cuc') {
          if (!seenActiveStudentsByClass[m.lopId]) seenActiveStudentsByClass[m.lopId] = new Set();
          const skey = getStudentUniqueKey(m) || `id:${m.id}`;
          if (!seenActiveStudentsByClass[m.lopId].has(skey)) {
            seenActiveStudentsByClass[m.lopId].add(skey);
            map[m.lopId].activeCount += 1;
          }
          if (clbObj && !map[m.lopId].clbNames.includes(clbObj.ten)) {
            map[m.lopId].clbNames.push(clbObj.ten);
          }
        }
      }
    });

    DEFAULT_CLASSES.forEach(c => {
      const active = map[c.id].activeCount;
      map[c.id].score = Number(Math.min(3.0, active * 0.25).toFixed(2)).toString();
    });

    return map;
  }, [clbMembers, clbList]);

  // Hàm chuẩn duy nhất tính điểm Tự Chấm & BCH Thẩm Định cho 1 lớp (đảm bảo giống nhau 100% ở mọi tài khoản)
  const computeClassMovementScore = (cid) => {
    if (!cid) {
      return { selfBase: 0, selfBonus: 0, selfTotal: 0, hasSelf: false, revBase: 0, revBonus: 0, revTotal: 0, hasReview: false, officialTotal: 0 };
    }
    const clsObj = classesList.find(c => String(c.id) === String(cid)) || DEFAULT_CLASSES.find(c => String(c.id) === String(cid));
    const clsName = clsObj?.ten_lop || '';
    const myScores = scores[cid] || {};
    const myRev = reviewScores[cid] || {};

    let selfBase = 0;
    let selfBonusRaw = 0;
    let hasSelf = false;

    let revBase = 0;
    let revBonusRaw = 0;
    let hasReview = false;

    const parseSafe = (entry) => {
      if (entry === undefined || entry === null || entry === '') return NaN;
      if (typeof entry === 'number') return entry;
      if (typeof entry === 'object') {
        if (entry.diem === undefined || entry.diem === null || entry.diem === '') return NaN;
        return parseFloat(entry.diem);
      }
      return parseFloat(entry);
    };

    const ii1 = getIi1Hs3TotStats(cid);
    const iv3 = getIv3AutoStats(cid);
    const ii6 = getIi6AutoStats(cid);
    const vi5 = getVi5StreakStats(cid);
    const clbAuto = parseFloat(classClbStats[cid]?.score || 0) || 0;
    const actBonus = classActivityBonusStats[cid]?.totalBonus || 0;
    const prizeBonus = (movementPrizeScores && movementPrizeScores[cid]) || 0;
    const vi6Auto = Math.min(10.0, actBonus + prizeBonus);

    const iv5 = getIv5AutoStats(cid);
    const vi2Stats = getVi2Hs3TotStats(cid);
    const hs3totAuto = vi2Stats.score;

    const partyCount = (partyNomineesList || []).filter(p => (!p.namHoc || p.namHoc === selectedAcademicYear) && (String(p.lopId) === String(cid) || (clsName && p.tenLop === clsName))).length;
    const partyAuto = Math.min(10.0, partyCount * 2.0);

    DEFAULT_CRITERIA.forEach(c => {
      // 1. Tính Tự Chấm (lấy đúng điểm lớp tự nhập cho cả 29/29 tiêu chí để đối sánh với hệ thống)
      const rawSelf = parseSafe(myScores[c.id]);
      let sVal = 0;
      if (!isNaN(rawSelf)) {
        hasSelf = true;
        sVal = rawSelf;
      } else {
        sVal = 0;
      }
      sVal = Math.max(0, Math.min(c.diemMax, sVal || 0));
      if (c.ma.startsWith('VI.')) selfBonusRaw += sVal;
      else selfBase += sVal;

      // 2. Tính BCH Thẩm Định (nếu ô tự động hoặc chưa chấm ở VI.4/VI.5/VI.6 thì luôn ưu tiên số liệu thực tế mới nhất)
      const revEntry = myRev[c.id];
      const revNote = String((revEntry && typeof revEntry === 'object' ? revEntry.ghiChu : '') || '').trim();
      const isAutoRevEntry = !revEntry || revNote.startsWith('✓ BCH nghiệm thu') || revNote.startsWith('✓ Tự động');
      const rawRev = parseSafe(revEntry);
      let rVal = 0;
      if (c.ma === 'II.1' && isAutoRevEntry && hs3totConfig?.tinhTuDongII1 !== false) {
        rVal = ii1.hasData ? ii1.totalScore : 0;
        if (ii1.hasData || !isNaN(rawRev)) hasReview = true;
      } else if (c.ma === 'II.6' && isAutoRevEntry) {
        rVal = ii6.hasData ? ii6.totalScore : 0;
        if (ii6.hasData || !isNaN(rawRev)) hasReview = true;
      } else if (c.ma === 'IV.3' && isAutoRevEntry) {
        rVal = iv3.hasData ? iv3.score : 0;
        if (iv3.hasData || !isNaN(rawRev)) hasReview = true;
      } else if (c.ma === 'IV.5' && isAutoRevEntry) {
        rVal = iv5.hasData ? iv5.score : 0;
        if (iv5.hasData || !isNaN(rawRev)) hasReview = true;
      } else if (c.ma === 'VI.1a' && isAutoRevEntry) {
        rVal = partyAuto;
        if (partyAuto > 0 || !isNaN(rawRev)) hasReview = true;
      } else if (c.ma === 'VI.2' && isAutoRevEntry) {
        rVal = hs3totAuto;
        if (hs3totAuto > 0 || !isNaN(rawRev)) hasReview = true;
      } else if (c.ma === 'VI.4' && isAutoRevEntry) {
        rVal = clbAuto;
        if (clbAuto > 0 || !isNaN(rawRev)) hasReview = true;
      } else if (c.ma === 'VI.5' && isAutoRevEntry) {
        rVal = vi5.streakScore;
        if (vi5.streakScore > 0 || !isNaN(rawRev)) hasReview = true;
      } else if (c.ma === 'VI.6' && isAutoRevEntry) {
        rVal = vi6Auto;
        if (vi6Auto > 0 || !isNaN(rawRev)) hasReview = true;
      } else if (!isNaN(rawRev)) {
        hasReview = true;
        rVal = rawRev;
      }
      rVal = Math.max(0, Math.min(c.diemMax, rVal || 0));
      if (c.ma.startsWith('VI.')) revBonusRaw += rVal;
      else revBase += rVal;
    });

    const selfBonus = Math.min(10.0, selfBonusRaw);
    const selfTotal = Number((selfBase + selfBonus).toFixed(1));
    const revBonus = Math.min(10.0, revBonusRaw);
    const revTotal = Number((revBase + revBonus).toFixed(1));
    const officialTotal = hasReview ? revTotal : (hasSelf ? selfTotal : 0);

    return {
      selfBase: Number(selfBase.toFixed(1)),
      selfBonus: Number(selfBonus.toFixed(1)),
      selfTotal,
      hasSelf,
      revBase: Number(revBase.toFixed(1)),
      revBonus: Number(revBonus.toFixed(1)),
      revTotal,
      hasReview,
      officialTotal
    };
  };

  // Cập nhật tính toán tổng điểm tự động cho lớp đang đăng nhập (dùng chung computeClassMovementScore)
  const totalSummary = useMemo(() => {
    const res = computeClassMovementScore(currentClass?.id);
    return {
      base: res.selfBase.toFixed(1),
      bonus: res.selfBonus.toFixed(1),
      total: res.selfTotal.toFixed(1)
    };
  }, [scores, reviewScores, currentClass, classesList, classClbStats, classActivityBonusStats, movementPrizeScores, hs3totList, partyNomineesList, masterStudents, classOrgData, disciplineWeeklyScores, activitiesList, activityResults]);

  // Lưu bảng điểm lên CSDL
    // Lọc danh sách lớp theo thẩm quyền của cán bộ BCH đang đăng nhập
  const assignedClasses = useMemo(() => {
    if (!bchProfile) return [];
    if (bchProfile.cacLop && bchProfile.cacLop.includes('ALL')) {
      return classesList;
    }
    return classesList.filter(c => bchProfile.cacLop && bchProfile.cacLop.includes(c.ten_lop));
  }, [bchProfile, classesList]);

  // Danh sách tài khoản trong trang Quản trị Admin (58 Chi đoàn + 16 BCH/Trợ lý + 20 CLB)
  const filteredAccounts = useMemo(() => {
    let list = [];
    if (adminFilterType === 'all' || adminFilterType === 'chidoan') {
      classesList.forEach(c => {
        const isCustom = Boolean(c.daKichHoat) || (c.matKhau && c.matKhau !== '123456' && c.matKhau !== c.ten_lop.toLowerCase());
        list.push({
          type: 'chidoan',
          id: c.id,
          ten: `Chi đoàn ${c.ten_lop}`,
          ma: c.ten_lop,
          khoi: `Khối ${c.khoi}`,
          phuTrach: `GVCN: ${c.gv}`,
          email: c.email || 'Chưa liên kết',
          sdt: c.sdt || 'Chưa liên kết',
          hoTen: c.hoTen || (classOrgData[c.id]?.biThu?.hoTen) || 'Bí thư chi đoàn',
          daKichHoat: isCustom,
          matKhauDefault: '123456'
        });
      });
    }
    if (adminFilterType === 'all' || adminFilterType === 'bch') {
      bchList.forEach(b => {
        const defaultBchPass = b.username === 'troly.leminhtrong' 
          ? 'NCT@2026' 
          : (b.username.startsWith('bithu') ? 'NCT@bithu2026' : (b.username.startsWith('phobithu') ? 'NCT@phobithu2026' : (b.username === 'bch.phuongtra' ? 'clb@nct2026' : `bch@${b.username.replace('bch.', '')}`)));
        const isCustom = Boolean(b.daKichHoat) || (b.matKhau && b.matKhau !== defaultBchPass && b.matKhau !== 'NCT@2026');
        list.push({
          type: 'bch',
          id: b.username,
          ten: b.hoTen,
          ma: b.username,
          khoi: b.chucVu,
          phuTrach: (b.cacLop || []).includes('ALL') ? 'Toàn quyền 58 lớp' : `Lớp: ${(b.cacLop || []).join(', ')}`,
          email: b.email || 'Chưa liên kết',
          sdt: b.sdt || 'Chưa liên kết',
          hoTen: b.hoTen,
          daKichHoat: isCustom,
          matKhauDefault: defaultBchPass
        });
      });
    }
    if (adminFilterType === 'all' || adminFilterType === 'clb') {
      clbList.forEach(c => {
        const defaultClbPass = `NCT@${c.ma.toLowerCase()}`;
        const isCustom = Boolean(c.daKichHoat) || (c.matKhau && c.matKhau !== defaultClbPass);
        list.push({
          type: 'clb',
          id: c.id,
          ten: `CLB ${c.ten}`,
          tenGoc: c.ten,
          maClb: c.ma,
          ma: c.username || `clb.${c.ma.toLowerCase()}`,
          khoi: c.linhVuc,
          phuTrach: c.gvHuongDan && c.gvHuongDan !== 'Chưa cập nhật (Đang kiện toàn)' ? `GV: ${c.gvHuongDan}` : (c.toChuyenMon || 'Ban Chủ nhiệm CLB'),
          email: c.email || 'Chưa liên kết',
          sdt: c.sdt || 'Chưa liên kết',
          hoTen: c.chuNhiem || (c.bcnMembers && c.bcnMembers[0]?.hoTen) || 'Chủ nhiệm CLB',
          daKichHoat: isCustom,
          matKhauDefault: defaultClbPass,
          trangThai: c.trangThai || 'hoat_dong'
        });
      });
    }

    if (adminSearchText.trim()) {
      const q = adminSearchText.toLowerCase();
      return list.filter(item => 
        item.ten.toLowerCase().includes(q) ||
        item.ma.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.sdt.toLowerCase().includes(q)
      );
    }
    return list;
  }, [adminFilterType, adminSearchText, classesList, bchList, clbList, classOrgData]);

  const isSuperAdmin = bchProfile?.vaiTro === 'tro_ly' || bchProfile?.username === 'troly.leminhtrong' || bchProfile?.username === 'admin';
  // Thường trực Đoàn trường (Trợ lý, Bí thư, Phó Bí thư) có quyền tạo hoạt động, phong trào mới và thẩm định toàn trường
  const isExecutiveLeader = isSuperAdmin || bchProfile?.vaiTro === 'thuong_truc_doan' || bchProfile?.username === 'bithu.hathuyduong' || bchProfile?.username === 'phobithu.hoangtandat';

  const handleReviewScoreChange = (classId, criteriaId, field, value) => {
    let finalValue = value;
    if (field === 'diem' && value !== '' && value !== null && value !== undefined) {
      const crit = DEFAULT_CRITERIA.find(c => String(c.id) === String(criteriaId));
      const maxDiem = crit ? Number(crit.diemMax) : 10;
      const numVal = parseFloat(value);
      if (!isNaN(numVal)) {
        if (numVal > maxDiem) {
          finalValue = String(maxDiem);
          setReviewSaveStatus(`⚠️ Điểm thẩm định mục ${crit?.ma || criteriaId} tối đa là ${maxDiem}đ (đã tự động giới hạn).`);
        } else if (numVal < 0) {
          finalValue = '0';
        }
      }
    }
    setReviewScores(prev => {
      const updated = {
        ...prev,
        [classId]: {
          ...(prev[classId] || {}),
          [criteriaId]: {
            ...(prev[classId]?.[criteriaId] || {}),
            [field]: finalValue
          }
        }
      };
      try {
        localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(updated));
        syncDebouncedToSupabase(`review_cls_${classId}`, updated[classId]);
      } catch (e) {}
      return updated;
    });
  };

  
  // Helper: Tính điểm thi đua và xếp loại thống nhất cho mọi tài khoản
  const getClassEmulationData = (cls, idx, academicYear) => {
    const bchName = getBchForClass(cls.ten_lop);
    const comp = computeClassMovementScore(cls.id);
    const clbScore = classClbStats[cls.id]?.score || '0.0';
    const prizeScore = (movementPrizeScores && movementPrizeScores[cls.id]) || 0;
    const vi5Streak = getVi5StreakStats(cls.id).streakScore || 0;
    const actBonusScore = (classActivityBonusStats[cls.id]?.totalBonus || 0) + vi5Streak;

    const finalScore = comp.officialTotal;
    const officialScore = finalScore > 0 ? finalScore.toFixed(1) : '0.0';
    const selfScore = comp.hasSelf ? comp.selfTotal.toFixed(1) : '—';

    let xepLoai = 'Chưa xếp loại';
    if (finalScore >= 90) xepLoai = 'Hoàn thành xuất sắc nhiệm vụ';
    else if (finalScore >= 70) xepLoai = 'Hoàn thành tốt nhiệm vụ';
    else if (finalScore >= 50) xepLoai = 'Hoàn thành nhiệm vụ';
    else if (comp.hasReview || comp.hasSelf) xepLoai = 'Không hoàn thành nhiệm vụ';

    return {
      officialScore,
      selfScore,
      clbScore,
      prizeScore: prizeScore.toFixed(1),
      actBonusScore: actBonusScore.toFixed(1),
      xepLoai,
      bchName,
      rank: idx + 1,
      hasEvaluated: finalScore > 0 || comp.hasReview
    };
  };

  // TOP 10 CHI ĐOÀN TÍCH CỰC NHẤT HỌC KỲ (Chỉ tính điểm Đoàn trường đã chấm & xác nhận, chưa xếp loại cuối kỳ)
  const topActiveClasses = useMemo(() => {
    const list = [];
    DEFAULT_CLASSES.forEach(c => {
      const comp = computeClassMovementScore(c.id);
      const confirmedScore = comp.revTotal;
      if (confirmedScore > 0) {
        list.push({
          id: c.id,
          ten: c.ten_lop,
          khoi: c.khoi,
          gv: c.gv,
          soHoatDong: 'Đã xác nhận',
          diem: confirmedScore.toFixed(1)
        });
      }
    });

    list.sort((a, b) => parseFloat(b.diem) - parseFloat(a.diem));
    return list.slice(0, 10).map((item, idx) => ({ ...item, hang: idx + 1 }));
  }, [selectedAcademicYear, reviewScores, classClbStats, classActivityBonusStats, movementPrizeScores, hs3totList, partyNomineesList, masterStudents, classOrgData, disciplineWeeklyScores, activitiesList, activityResults, honoredStudents, leaderboardPeriod]);

  // v121: Top 5 Chi đoàn tích cực nhất mỗi khối (Cách B — 3 cột Khối 10 | 11 | 12)
  const topActiveByGrade = useMemo(() => {
    const result = { 10: [], 11: [], 12: [] };
    [10, 11, 12].forEach(khoi => {
      const gradeList = [];
      DEFAULT_CLASSES.filter(c => c.khoi === khoi).forEach(c => {
        const comp = computeClassMovementScore(c.id);
        if (comp.revTotal > 0) {
          gradeList.push({
            id: c.id,
            ten: c.ten_lop,
            khoi: c.khoi,
            gv: c.gv,
            diemNum: comp.revTotal,
            viBonus: comp.revBonus || 0,
            diem: comp.revTotal.toFixed(1)
          });
        }
      });
      gradeList.sort((a, b) => {
        if (b.diemNum !== a.diemNum) return b.diemNum - a.diemNum;
        if (b.viBonus !== a.viBonus) return b.viBonus - a.viBonus;
        return a.ten.localeCompare(b.ten, 'vi');
      });
      result[khoi] = gradeList.slice(0, 5).map((item, idx) => ({ ...item, hang: idx + 1 }));
    });
    return result;
  }, [selectedAcademicYear, reviewScores, classClbStats, classActivityBonusStats, movementPrizeScores, hs3totList, partyNomineesList, masterStudents, classOrgData, disciplineWeeklyScores, activitiesList, activityResults, honoredStudents, leaderboardPeriod]);

  // v121: Bảng công khai Trật tự Kỷ luật Tuần (Top 5 mỗi khối, Hạng I theo điểm cao nhất khối, ưu tiên ĐTB các tuần trước khi đồng điểm)
  const publicDisciplineRanking = useMemo(() => {
    const weeksList = getAcademicWeeksForYear(selectedAcademicYear).filter(w => !w.isHoliday && !w.isBuffer);
    const scoredWeeks = weeksList.filter(w => {
      const wData = disciplineWeeklyScores?.[w.id];
      if (!wData || wData.isSkipped || !wData.scores) return false;
      return Object.values(wData.scores).some(v => v !== '' && v !== null && v !== undefined);
    });
    const latestWeek = scoredWeeks.length > 0 ? scoredWeeks[scoredWeeks.length - 1] : null;
    const activeWeekId = (selectedPublicDiscWeek === 'HK_AVG')
      ? 'HK_AVG'
      : (selectedPublicDiscWeek === 'LATEST' || !scoredWeeks.some(w => w.id === selectedPublicDiscWeek))
        ? (latestWeek ? latestWeek.id : null)
        : selectedPublicDiscWeek;

    const targetWeekObj = activeWeekId && activeWeekId !== 'HK_AVG'
      ? scoredWeeks.find(w => w.id === activeWeekId)
      : null;

    const byGrade = { 10: { rows: [], extraRankOne: 0, maxScore: null }, 11: { rows: [], extraRankOne: 0, maxScore: null }, 12: { rows: [], extraRankOne: 0, maxScore: null } };

    if (activeWeekId) {
      [10, 11, 12].forEach(khoi => {
        const gradeClasses = DEFAULT_CLASSES.filter(c => c.khoi === khoi);
        const rows = [];
        gradeClasses.forEach(cls => {
          let currentScore = null;
          let prevTotal = 0;
          let prevCount = 0;

          if (activeWeekId === 'HK_AVG') {
            scoredWeeks.forEach(w => {
              const val = parseFloat(disciplineWeeklyScores?.[w.id]?.scores?.[cls.id]);
              if (!isNaN(val)) {
                prevTotal += val;
                prevCount++;
              }
            });
            if (prevCount > 0) currentScore = Number((prevTotal / prevCount).toFixed(2));
          } else if (targetWeekObj) {
            const rawCur = disciplineWeeklyScores?.[targetWeekObj.id]?.scores?.[cls.id];
            const valCur = rawCur !== '' && rawCur !== null && rawCur !== undefined ? parseFloat(rawCur) : NaN;
            if (!isNaN(valCur)) currentScore = valCur;
            scoredWeeks.forEach(w => {
              if (w.soTuan < targetWeekObj.soTuan) {
                const valPrev = parseFloat(disciplineWeeklyScores?.[w.id]?.scores?.[cls.id]);
                if (!isNaN(valPrev)) {
                  prevTotal += valPrev;
                  prevCount++;
                }
              }
            });
          }

          if (currentScore !== null) {
            const prevAvg = prevCount > 0 ? Number((prevTotal / prevCount).toFixed(2)) : currentScore;
            rows.push({
              id: cls.id,
              ten: cls.ten_lop,
              khoi: cls.khoi,
              gv: cls.gv,
              score: currentScore,
              prevAvg,
              prevCount
            });
          }
        });

        if (rows.length > 0) {
          const maxScore = Math.max(...rows.map(r => r.score));
          rows.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (b.prevAvg !== a.prevAvg) return b.prevAvg - a.prevAvg;
            return a.ten.localeCompare(b.ten, 'vi');
          });
          let currentRank = 1;
          const rankedRows = rows.map((r, idx) => {
            if (idx > 0 && r.score < rows[idx - 1].score) {
              currentRank = idx + 1;
            }
            return { ...r, hang: currentRank, isRankOne: r.score >= maxScore };
          });
          const totalRankOne = rankedRows.filter(r => r.isRankOne).length;
          const top5 = rankedRows.slice(0, 5);
          const top5RankOne = top5.filter(r => r.isRankOne).length;
          byGrade[khoi] = {
            rows: top5,
            extraRankOne: Math.max(0, totalRankOne - top5RankOne),
            maxScore
          };
        }
      });
    }

    return {
      scoredWeeks,
      activeWeekId,
      targetWeekObj,
      byGrade
    };
  }, [selectedAcademicYear, disciplineWeeklyScores, selectedPublicDiscWeek]);

  // Danh sách 58 lớp được sắp xếp theo điểm thi đua thực tế của năm học đã chọn
  const sortedClassesByScore = useMemo(() => {
    return [...DEFAULT_CLASSES].sort((a, b) => {
      const scoreA = parseFloat(getClassEmulationData(a, 0, selectedAcademicYear).officialScore);
      const scoreB = parseFloat(getClassEmulationData(b, 0, selectedAcademicYear).officialScore);
      return scoreB - scoreA;
    });
  }, [selectedAcademicYear, classClbStats, classActivityBonusStats, scores, reviewScores, movementPrizeScores]);

// Xuất Báo Cáo Thi Đua Ra File Excel (CSV có UTF-8 BOM chuẩn tiếng Việt)
  const exportEmulationToExcel = (classesToExport = sortedClassesByScore, period = leaderboardPeriod) => {
    const periodLabel = period === 'CANAM' ? 'CẢ NĂM HỌC 2026 - 2027' : (period === 'HK2' ? 'HỌC KỲ II' : 'HỌC KỲ I');
    const headers = [
      "Hạng",
      "Chi đoàn",
      "Khối",
      "Giáo viên chủ nhiệm",
      "Cán bộ BCH phụ trách",
      "Điểm Kỷ luật nề nếp (x3)",
      "Điểm Học tập (x3)",
      "Điểm Phong trào Đoàn (x1)",
      "ĐIỂM THI ĐUA TOÀN DIỆN",
      "Xếp loại thi đua toàn diện",
      "Công thức tính"
    ];

    const gradeBlocks = [10, 11, 12]
      .map(khoi => {
        const listInGrade = classesToExport
          .filter(c => c.khoi === khoi)
          .sort((a, b) => {
            const rawA = parseFloat(getComprehensiveEmulationData(a, period).finalScore);
            const rawB = parseFloat(getComprehensiveEmulationData(b, period).finalScore);
            const sA = isNaN(rawA) ? -Infinity : rawA;
            const sB = isNaN(rawB) ? -Infinity : rawB;
            return sB - sA;
          });
        if (listInGrade.length === 0) return [];
        const gradeRows = listInGrade.map((cls, idx) => {
          const comp = getComprehensiveEmulationData(cls, period);
          return [
            idx + 1,
            cls.ten_lop,
            `Khối ${cls.khoi}`,
            `"${cls.gv}"`,
            `"${comp.bchName}"`,
            comp.kyLuat,
            comp.hocTap,
            comp.phongTrao,
            comp.finalScore,
            `"${comp.xepLoai}"`,
            period === 'CANAM' ? `"(Toàn diện HK1 + Toàn diện HK2 x 2) / 3"` : `"(Kỷ luật x 3 + Học tập x 3 + Phong trào) / 7"`
          ].join(",");
        });
        return ["", `"--- BẢNG XẾP HẠNG KHỐI ${khoi} (${listInGrade.length} CHI ĐOÀN) ---"`, headers.join(","), ...gradeRows];
      })
      .flat();

    const csvContent = "\ufeff" + [
      `"BẢNG XẾP HẠNG THI ĐUA THEO KHỐI TRƯỜNG THPT NGUYỄN CÔNG TRỨ — ${periodLabel}"`,
      `"Công thức: Toàn diện HK = (Kỷ luật x 3 + Học tập x 3 + Phong trào) / 7 | Toàn diện Cả năm = (HK1 + HK2 x 2) / 3"`,
      `"Xuất bản ngày: ${new Date().toLocaleDateString("vi-VN")} — Tổng số: ${classesToExport.length} Chi đoàn"`,
      ...gradeBlocks
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Bao_Cao_Thi_Dua_Toan_Dien_${period}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

// Chi đoàn nộp đơn phản hồi / phúc khảo điểm
  const handleSubmitAppeal = (e) => {
    e.preventDefault();
    if (!currentClass) return;
    if (!newAppealForm.noiDung.trim()) {
      alert("Vui lòng nhập nội dung giải trình hoặc lý do phúc khảo!");
      return;
    }

    const driveCheck = validateGoogleDriveLink(newAppealForm.linkMinhChung);
    if (!driveCheck.isValid) {
      alert(driveCheck.warning);
      return;
    }

    const targetCrit = DEFAULT_CRITERIA.find(c => c.ma === newAppealForm.tieuChiMa) || DEFAULT_CRITERIA[0];
    const rawSelfEntry = scores[currentClass.id]?.[targetCrit.id];
    const rawSelfVal = (rawSelfEntry && typeof rawSelfEntry === 'object') ? rawSelfEntry.diem : rawSelfEntry;
    const parsedSelfScore = (rawSelfVal !== undefined && rawSelfVal !== null && rawSelfVal !== '') ? parseFloat(rawSelfVal) : 0;

    const rawRevEntry = reviewScores[currentClass.id]?.[targetCrit.id];
    const rawRevVal = (rawRevEntry && typeof rawRevEntry === 'object') ? rawRevEntry.diem : rawRevEntry;
    const parsedRevScore = (rawRevVal !== undefined && rawRevVal !== null && rawRevVal !== '') ? parseFloat(rawRevVal) : 0;

    const newAppeal = {
      id: Date.now(),
      namHoc: selectedAcademicYear,
      lopId: currentClass.id,
      tenLop: currentClass.ten_lop,
      khoi: currentClass.khoi,
      tieuChiMa: targetCrit.ma,
      tieuChiTen: targetCrit.ten,
      diemTuCham: isNaN(parsedSelfScore) ? 0 : parsedSelfScore,
      diemThamDinh: isNaN(parsedRevScore) ? 0 : parsedRevScore,
      noiDung: newAppealForm.noiDung.trim(),
      linkMinhChung: newAppealForm.linkMinhChung.trim(),
      thoiGianGui: new Date().toLocaleString("vi-VN"),
      trangThai: "cho_xem_xet",
      nguoiXuLy: "",
      traLoi: "",
      diemSauPhucKhao: null,
      thoiGianXuLy: ""
    };

    setAppealsList(prev => {
      const next = [newAppeal, ...prev];
      upsertAppealToDb(newAppeal, selectedAcademicYear);
      return next;
    });
    setShowAppealModal(false);
    setNewAppealForm({ tieuChiMa: "I.1", noiDung: "", linkMinhChung: "" });
    alert(`✓ Đã gửi đơn phúc khảo tiêu chí ${targetCrit.ma} đến Ban Chấp hành Đoàn trường thành công!`);
  };

  // BCH / Admin xử lý đơn phúc khảo và điều chỉnh điểm
  const handleResolveAppeal = (e) => {
    e.preventDefault();
    if (!selectedAppeal) return;

    const newScoreNum = appealReplyForm.chapThuan && appealReplyForm.diemMoi !== ""
      ? parseFloat(appealReplyForm.diemMoi)
      : selectedAppeal.diemThamDinh;

    const reviewerName = bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : "Trợ lý thanh niên";

    // 1. Cập nhật trạng thái đơn phúc khảo & đồng bộ bảng don_phuc_khao
    setAppealsList(prev => {
      const next = prev.map(a => {
        if (a.id === selectedAppeal.id) {
          return {
            ...a,
            trangThai: "da_giai_quyet",
            nguoiXuLy: reviewerName,
            traLoi: appealReplyForm.traLoi.trim() || (appealReplyForm.chapThuan ? "BCH đã xem xét và đồng ý điều chỉnh điểm." : "BCH giữ nguyên điểm sau khi đối soát."),
            diemSauPhucKhao: appealReplyForm.chapThuan ? newScoreNum : a.diemThamDinh,
            thoiGianXuLy: new Date().toLocaleString("vi-VN")
          };
        }
        return a;
      });
      const resolvedItem = next.find(a => a.id === selectedAppeal.id);
      if (resolvedItem) upsertAppealToDb(resolvedItem, selectedAppeal.namHoc || selectedAcademicYear);
      return next;
    });

    // 2. Nếu chấp thuận sửa điểm, cập nhật reviewScores & đồng bộ NGAY lên CSDL review_cls_X
    const critObj = DEFAULT_CRITERIA.find(c => c.ma === selectedAppeal.tieuChiMa);
    if (critObj && appealReplyForm.chapThuan) {
      setReviewScores(prev => {
        const nextClsRev = {
          ...(prev[selectedAppeal.lopId] || {}),
          [critObj.id]: {
            diem: newScoreNum,
            ghiChu: `[Phúc khảo] ${appealReplyForm.traLoi.trim() || 'Đã điều chỉnh sau phúc khảo'}`
          }
        };
        const nextAll = { ...prev, [selectedAppeal.lopId]: nextClsRev };
        try { localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(nextAll)); } catch (err) {}
        syncStateToSupabase(`review_cls_${selectedAppeal.lopId}`, nextClsRev);
        return nextAll;
      });

      // 3. Tự động ghi nhật ký lưu vết chỉnh sửa điểm (Audit Log) lên bảng nhat_ky_tham_dinh
      const auditEntry = {
        id: Date.now(),
        namHoc: selectedAppeal.namHoc || selectedAcademicYear,
        thoiGian: new Date().toLocaleString("vi-VN"),
        nguoiThucHien: reviewerName,
        lopId: selectedAppeal.lopId,
        tenLop: selectedAppeal.tenLop,
        khoi: selectedAppeal.khoi,
        tieuChiMa: selectedAppeal.tieuChiMa,
        tieuChiTen: selectedAppeal.tieuChiTen,
        diemCu: selectedAppeal.diemThamDinh,
        diemMoi: newScoreNum,
        lyDo: `[Phúc khảo hoàn tất] ${appealReplyForm.traLoi.trim() || "Điều chỉnh điểm sau khi kiểm tra minh chứng"}`
      };
      setAuditLogs(prev => [auditEntry, ...prev]);
      insertAuditLogToDb(auditEntry, selectedAppeal.namHoc || selectedAcademicYear);
    }

    setShowAdminAppealModal(false);
    setSelectedAppeal(null);
    setAppealReplyForm({ traLoi: "", diemMoi: "", chapThuan: true });
    alert("✓ Đã giải quyết đơn phúc khảo và lưu kết quả thành công!");
  };

  const handleSaveReview = async () => {
    let syncOk = true;
    let syncErr = '';
    if (reviewClassId) {
      const targetClass = classesList.find(c => c.id === reviewClassId);
      const reviewerName = bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : "Ban Giám Khảo";
      const curClassReviews = {
        ...(reviewScores[reviewClassId] || {}),
        _daChotThamDinh: true,
        _thoiGianChot: new Date().toISOString(),
        _trangThaiTraVe: null,
        _lyDoTraVe: '',
        _nguoiTraVe: '',
        _thoiGianTraVe: '',
        _thoiGianNopLai: ''
      };
      const nextReviewAll = {
        ...reviewScores,
        [reviewClassId]: curClassReviews
      };
      setReviewScores(nextReviewAll);

      const newLogs = [];
      DEFAULT_CRITERIA.slice(0, 4).forEach(c => {
        const entry = curClassReviews[c.id];
        if (entry && entry.diem !== undefined) {
          newLogs.push({
            id: Date.now() + Math.random(),
            thoiGian: new Date().toLocaleString("vi-VN"),
            nguoiThucHien: reviewerName,
            lopId: reviewClassId,
            tenLop: targetClass?.ten_lop || `Lớp #${reviewClassId}`,
            khoi: targetClass?.khoi || 10,
            tieuChiMa: c.ma,
            tieuChiTen: c.ten,
            diemCu: c.diemMax,
            diemMoi: parseFloat(entry.diem || c.diemMax),
            lyDo: entry.ghiChu || "Thẩm định hồ sơ minh chứng chính thức"
          });
        }
      });
      if (newLogs.length > 0) {
        setAuditLogs(prev => {
          const nextLogs = [...newLogs, ...prev].slice(0, 300);
          syncStateToSupabase('audit_logs', nextLogs);
          return nextLogs;
        });
      }
      try {
        localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(nextReviewAll));
      } catch (e) {}
      const res = await syncStateToSupabase(`review_cls_${reviewClassId}`, curClassReviews);
      if (!res?.ok) {
        syncOk = false;
        syncErr = res?.error || 'Lỗi kết nối';
      }
    }
    setReviewSaveStatus(syncOk
      ? "✓ Đã lưu và đồng bộ kết quả thẩm định lên CSDL!"
      : `⚠️ Đã lưu tạm trên máy này, CHƯA đồng bộ được lên CSDL (${syncErr})!`);
    setTimeout(() => setReviewSaveStatus(""), 5000);
  };

  const handleRejectReview = async (targetClsId, reason) => {
    const clsId = targetClsId || reviewClassId;
    if (!clsId) return { ok: false, error: 'Chưa chọn lớp' };
    const cleanReason = (reason || '').trim();
    if (!cleanReason) return { ok: false, error: 'Vui lòng nhập lý do trả về' };

    const targetClass = classesList.find(c => c.id === clsId);
    const reviewerName = bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : "BCH Đoàn trường";
    const timeStr = new Date().toLocaleString("vi-VN");

    const curClassReviews = {
      ...(reviewScores[clsId] || {}),
      _daChotThamDinh: false,
      _trangThaiTraVe: 'tra_ve',
      _lyDoTraVe: cleanReason,
      _nguoiTraVe: reviewerName,
      _thoiGianTraVe: timeStr
    };
    const nextReviewAll = {
      ...reviewScores,
      [clsId]: curClassReviews
    };
    setReviewScores(nextReviewAll);

    const logEntry = {
      id: Date.now() + Math.random(),
      thoiGian: timeStr,
      nguoiThucHien: reviewerName,
      lopId: clsId,
      tenLop: targetClass?.ten_lop || `Lớp #${clsId}`,
      khoi: targetClass?.khoi || 10,
      tieuChiMa: 'HỒ SƠ',
      tieuChiTen: 'Không duyệt & Trả về lớp làm lại',
      diemCu: 'Chờ duyệt',
      diemMoi: 'Trả về',
      lyDo: cleanReason
    };
    setAuditLogs(prev => {
      const nextLogs = [logEntry, ...prev].slice(0, 300);
      syncStateToSupabase('audit_logs', nextLogs);
      return nextLogs;
    });

    try {
      localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(nextReviewAll));
    } catch (e) {}

    const res = await syncStateToSupabase(`review_cls_${clsId}`, curClassReviews);
    if (res?.ok) {
      setReviewSaveStatus(`↩️ Đã trả hồ sơ Chi đoàn ${targetClass?.ten_lop || ''} về làm lại và đồng bộ lên CSDL!`);
    } else {
      setReviewSaveStatus(`⚠️ Đã lưu trạng thái trả về trên máy này, CHƯA đồng bộ lên CSDL (${res?.error || 'Lỗi kết nối'})!`);
    }
    setTimeout(() => setReviewSaveStatus(""), 5500);
    return res;
  };

  const handleWithdrawAssessment = async () => {
    if (systemConfig.daKhoaNopBai) {
      alert('Đợt nộp báo cáo đã bị khóa bởi Ban Thường Vụ Đoàn trường. Không thể rút lại!');
      return;
    }
    const cid = currentClass?.id || 1;
    const curRev = reviewScores[cid] || {};
    if (curRev._daChotThamDinh) {
      alert('Bảng tự đánh giá này đã được BCH chốt thẩm định nên không thể rút lại!');
      return;
    }
    const nextClsScores = { ...(scores[cid] || {}), _trangThaiNop: 'nhap' };
    const nextScores = { ...scores, [cid]: nextClsScores };
    setScores(nextScores);
    try { localStorage.setItem('nct_scores_2026_2027', JSON.stringify(nextScores)); } catch (e) {}
    const res = await syncStateToSupabase(`scores_cls_${cid}`, nextClsScores);
    setSaveStatus(res?.ok
      ? '📝 Đã chuyển về trạng thái Lưu Nháp — Chi đoàn có thể tiếp tục chỉnh sửa và gửi lại sau!'
      : '📝 Đã mở khóa chỉnh sửa trên máy này (Lưu nháp).');
    setTimeout(() => setSaveStatus(''), 4500);
  };

  const handleSaveAssessment = async (isFinalSubmit = false) => {
    if (systemConfig.daKhoaNopBai) {
      alert('Đợt nộp báo cáo đã bị khóa bởi Ban Thường Vụ Đoàn trường. Không thể lưu thay đổi!');
      return;
    }
    const cid = currentClass?.id || 1;
    const rawClsScores = { ...(scores[cid] || {}) };
    const fixedItems = [];
    const sanitizedScores = { ...scores };
    const sanitizedClsScores = { ...rawClsScores };

    DEFAULT_CRITERIA.forEach(c => {
      const entry = sanitizedClsScores[c.id];
      if (entry && entry.diem !== undefined && entry.diem !== '') {
        const numVal = parseFloat(entry.diem);
        if (!isNaN(numVal)) {
          if (numVal > c.diemMax) {
            fixedItems.push(`${c.ma} (${numVal}đ ➜ tối đa ${c.diemMax}đ)`);
            sanitizedClsScores[c.id] = { ...entry, diem: String(c.diemMax) };
          } else if (numVal < 0) {
            fixedItems.push(`${c.ma} (${numVal}đ ➜ 0đ)`);
            sanitizedClsScores[c.id] = { ...entry, diem: '0' };
          }
        }
      }
    });

    if (isFinalSubmit) {
      const emptyBaseCount = DEFAULT_CRITERIA.filter(c => c.id <= 22 && (!sanitizedClsScores[c.id] || sanitizedClsScores[c.id].diem === undefined || sanitizedClsScores[c.id].diem === '')).length;
      if (emptyBaseCount > 0) {
        if (!window.confirm(`Chi đoàn vẫn còn ${emptyBaseCount}/22 tiêu chí cơ bản chưa nhập điểm tự đánh giá.\n\nBạn có chắc chắn muốn GỬI CHÍNH THỨC lên BCH ngay bây giờ không? (Bấm Cancel để quay lại Lưu nháp và bổ sung tiếp)`)) {
          return;
        }
      }
      sanitizedClsScores._trangThaiNop = 'da_gui';
      sanitizedClsScores._thoiGianGui = new Date().toLocaleString('vi-VN');
    } else {
      sanitizedClsScores._trangThaiNop = 'nhap';
    }

    sanitizedScores[cid] = sanitizedClsScores;
    setScores(sanitizedScores);
    if (fixedItems.length > 0) {
      alert(`⛔ Phát hiện mục điểm vượt quá quy định tối đa:\n• ${fixedItems.join('\n• ')}\n\nHệ thống đã tự động điều chỉnh về mức điểm tối đa cho phép trước khi lưu!`);
    }

    setSaveStatus(isFinalSubmit ? 'Đang gửi chính thức bảng tự đánh giá...' : 'Đang lưu bản nháp...');
    try {
      localStorage.setItem('nct_scores_2026_2027', JSON.stringify(sanitizedScores));
      const res = await syncStateToSupabase(`scores_cls_${cid}`, sanitizedClsScores);
      const curRev = reviewScores[cid] || {};
      let isResubmit = false;
      if (isFinalSubmit && curRev._trangThaiTraVe === 'tra_ve') {
        isResubmit = true;
        const nextRevCls = {
          ...curRev,
          _daChotThamDinh: false,
          _trangThaiTraVe: 'da_nop_lai',
          _thoiGianNopLai: new Date().toLocaleString('vi-VN')
        };
        const nextReviewAll = { ...reviewScores, [cid]: nextRevCls };
        setReviewScores(nextReviewAll);
        try {
          localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(nextReviewAll));
        } catch (e) {}
        await syncStateToSupabase(`review_cls_${cid}`, nextRevCls);
      }
      if (res && res.ok) {
        if (!isFinalSubmit) {
          setSaveStatus('💾 Đã lưu nháp lên CSDL! Chi đoàn vẫn có thể tiếp tục chỉnh sửa.');
        } else {
          setSaveStatus(isResubmit
            ? '🔄 Đã nộp lại bảng tự đánh giá lên CSDL để BCH thẩm định lại!'
            : '📤 Đã gửi chính thức bảng tự đánh giá lên BCH Đoàn trường!');
        }
      } else {
        setSaveStatus(`⚠️ Đã lưu tạm trên máy này, CHƯA đồng bộ lên CSDL (${res?.error || 'Lỗi kết nối'})!`);
      }
      setTimeout(() => setSaveStatus(''), 5500);
    } catch (err) {
      setSaveStatus('Đã lưu dữ liệu vào bộ nhớ máy.');
      setTimeout(() => setSaveStatus(''), 4500);
    }
  };


  const PRIZE_SCORE_RATES = {
    truong: { nhat: 0.5, nhi: 0.3, ba: 0.1, khuyen_khich: 0.1, label: 'Cấp Trường' },
    phuong: { nhat: 0.7, nhi: 0.5, ba: 0.2, khuyen_khich: 0.2, label: 'Cấp Phường' },
    thanh_pho: { nhat: 1.5, nhi: 1.0, ba: 0.5, khuyen_khich: 0.5, label: 'Cấp Thành Phố' },
    khu_vuc: { nhat: 1.5, nhi: 1.0, ba: 0.5, khuyen_khich: 0.5, label: 'Cấp Khu Vực' },
    quoc_gia: { nhat: 1.5, nhi: 1.0, ba: 0.5, khuyen_khich: 0.5, label: 'Cấp Quốc Gia' },
    quoc_te: { nhat: 1.5, nhi: 1.0, ba: 0.5, khuyen_khich: 0.5, label: 'Cấp Quốc Tế' }
  };

  const recalcMovementPrizeScores = (list, targetYear = selectedAcademicYear) => {
    const nextScores = {};
    (list || []).forEach(pz => {
      if (pz.namHoc && targetYear && pz.namHoc !== targetYear) return;
      const st = pz.trangThai || 'da_duyet';
      if (st === 'da_duyet') {
        const rawPts = parseFloat(pz.diemCong) || 0;
        if (pz.hinhThuc === 'lien_minh' && Array.isArray(pz.lienMinhLopIds) && pz.lienMinhLopIds.length > 0) {
          const sharePts = pz.cheDoChiaDiem === 'cong_tron'
            ? rawPts
            : Number((rawPts / pz.lienMinhLopIds.length).toFixed(2));
          pz.lienMinhLopIds.forEach(lid => {
            const cur = nextScores[lid] || 0;
            nextScores[lid] = Number(Math.min(10.0, cur + sharePts).toFixed(2));
          });
        } else {
          const cur = nextScores[pz.lopId] || 0;
          nextScores[pz.lopId] = Number(Math.min(10.0, cur + rawPts).toFixed(2));
        }
      }
    });
    return nextScores;
  };

  useEffect(() => {
    setMovementPrizeScores(recalcMovementPrizeScores(movementPrizesList, selectedAcademicYear));
  }, [movementPrizesList, selectedAcademicYear]);

  const handleOpenPrizeModal = (prizeObj = null) => {
    if (prizeObj) {
      setEditingPrizeId(prizeObj.id);
      setNewPrizeForm({
        tenPhongTrao: prizeObj.tenPhongTrao || '',
        capGiai: prizeObj.capGiai || 'truong',
        hangGiai: prizeObj.hangGiai || 'nhat',
        hinhThuc: prizeObj.hinhThuc || 'tap_the',
        thanhVienIds: Array.isArray(prizeObj.thanhVienIds) ? prizeObj.thanhVienIds : [],
        thanhVienNames: Array.isArray(prizeObj.thanhVienNames) ? prizeObj.thanhVienNames : [],
        lienMinhLopIds: Array.isArray(prizeObj.lienMinhLopIds) ? prizeObj.lienMinhLopIds : [],
        cheDoChiaDiem: prizeObj.cheDoChiaDiem || 'chia_deu',
        lopId: prizeObj.lopId || (currentClass?.id || 1),
        ngayQuyetDinh: prizeObj.ngayQuyetDinh || new Date().toISOString().slice(0, 10),
        soQuyetDinh: prizeObj.soQuyetDinh === 'Đang cập nhật' ? '' : (prizeObj.soQuyetDinh || ''),
        minhChung: prizeObj.minhChung || ''
      });
    } else {
      setEditingPrizeId(null);
      setNewPrizeForm({
        tenPhongTrao: '',
        capGiai: 'truong',
        hangGiai: 'nhat',
        hinhThuc: 'tap_the',
        thanhVienIds: [],
        thanhVienNames: [],
        lienMinhLopIds: [],
        cheDoChiaDiem: 'chia_deu',
        lopId: (userRole === 'chidoan' && currentClass?.id) ? currentClass.id : 1,
        ngayQuyetDinh: new Date().toISOString().slice(0, 10),
        soQuyetDinh: '',
        minhChung: ''
      });
    }
    setShowPrizeModal(true);
  };

  const handleAwardPrizeSubmit = (e) => {
    e.preventDefault();
    const isClassRole = userRole === 'chidoan' && currentClass;
    if (isClassRole && !String(newPrizeForm.minhChung || '').trim()) {
      alert('⚠️ Vui lòng nhập Link minh chứng / Giấy khen để Trợ lý Thanh niên kiểm tra và phê duyệt!');
      return;
    }

    const hinhThuc = newPrizeForm.hinhThuc || 'tap_the';
    const cleanNames = (newPrizeForm.thanhVienNames || []).map(n => String(n || '').trim()).filter(Boolean);
    if (hinhThuc === 'ca_nhan' && cleanNames.length === 0) {
      alert('⚠️ Vui lòng chọn học sinh đạt giải cá nhân!');
      return;
    }
    if (hinhThuc === 'nhom_tac_gia' && cleanNames.length < 2) {
      alert('⚠️ Giải Nhóm cần chọn ít nhất 2 học sinh tham gia (hoặc chọn Giải Cá nhân nếu chỉ có 1 học sinh)!');
      return;
    }
    const lienMinhLopIds = hinhThuc === 'lien_minh'
      ? Array.from(new Set([...(newPrizeForm.lienMinhLopIds || []).map(Number), ...(isClassRole ? [currentClass.id] : [])].filter(Boolean)))
      : [];
    if (hinhThuc === 'lien_minh' && lienMinhLopIds.length < 2) {
      alert('⚠️ Đội Liên minh cần chọn ít nhất 2 Chi đoàn tham gia!');
      return;
    }
    const lienMinhTenLops = lienMinhLopIds.map(lid => DEFAULT_CLASSES.find(c => c.id === lid)?.ten_lop).filter(Boolean);
    const cheDoChiaDiem = hinhThuc === 'lien_minh' ? (newPrizeForm.cheDoChiaDiem || 'chia_deu') : 'cong_tron';
    const hinhThucLabel = hinhThuc === 'ca_nhan'
      ? 'Cá nhân'
      : (hinhThuc === 'nhom_tac_gia'
        ? 'Nhóm'
        : (hinhThuc === 'lien_minh' ? `Đội Liên minh (${lienMinhTenLops.join(' – ')})` : 'Tập thể'));

    const capInfo = PRIZE_SCORE_RATES[newPrizeForm.capGiai] || PRIZE_SCORE_RATES.truong;
    const diemCong = capInfo[newPrizeForm.hangGiai] || 0.1;
    const targetCls = isClassRole
      ? currentClass
      : (DEFAULT_CLASSES.find(c => c.id === parseInt(newPrizeForm.lopId, 10)) || DEFAULT_CLASSES[0]);

    const hangGiaiLabel = newPrizeForm.hangGiai === 'nhat'
      ? '🥇 Giải Nhất'
      : (newPrizeForm.hangGiai === 'nhi' ? '🥈 Giải Nhì' : (newPrizeForm.hangGiai === 'ba' ? '🥉 Giải Ba' : '🎖️ Khuyến Khích'));

    if (editingPrizeId) {
      const existing = movementPrizesList.find(p => p.id === editingPrizeId);
      if (!existing) {
        setShowPrizeModal(false);
        setEditingPrizeId(null);
        return;
      }
      if (isClassRole && (String(existing.lopId) !== String(currentClass.id) || (existing.trangThai || 'da_duyet') === 'da_duyet')) {
        alert('Giải thưởng này đã được duyệt hoặc không thuộc lớp của bạn nên không thể chỉnh sửa!');
        return;
      }

      const nextStatus = isClassRole ? 'cho_duyet' : (existing.trangThai || 'da_duyet');
      const updatedRecord = {
        ...existing,
        tenPhongTrao: newPrizeForm.tenPhongTrao,
        capGiai: newPrizeForm.capGiai,
        capGiaiLabel: capInfo.label,
        hangGiai: newPrizeForm.hangGiai,
        hangGiaiLabel,
        hinhThuc,
        hinhThucLabel,
        namHoc: existing.namHoc || selectedAcademicYear,
        thanhVienIds: hinhThuc === 'tap_the' ? [] : (newPrizeForm.thanhVienIds || []),
        thanhVienNames: hinhThuc === 'tap_the' ? [] : cleanNames,
        lienMinhLopIds,
        lienMinhTenLops,
        cheDoChiaDiem,
        lopId: hinhThuc === 'lien_minh' ? (lienMinhLopIds[0] || targetCls.id) : (targetCls ? targetCls.id : existing.lopId),
        tenLop: hinhThuc === 'lien_minh' ? lienMinhTenLops.join(' – ') : (targetCls ? targetCls.ten_lop : existing.tenLop),
        khoi: targetCls ? targetCls.khoi : existing.khoi,
        diemCong,
        ngayQuyetDinh: newPrizeForm.ngayQuyetDinh,
        soQuyetDinh: newPrizeForm.soQuyetDinh || 'Đang cập nhật',
        minhChung: newPrizeForm.minhChung || '',
        trangThai: nextStatus,
        lyDoTuChoi: isClassRole ? '' : (existing.lyDoTuChoi || ''),
        nguoiXacNhan: isClassRole
          ? `Bí thư Chi đoàn ${targetCls.ten_lop} (Chờ duyệt)`
          : (bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : 'Trợ lý thanh niên')
      };

      const nextList = movementPrizesList.map(p => (p.id === editingPrizeId ? updatedRecord : p));
      const nextScores = recalcMovementPrizeScores(nextList);
      setMovementPrizesList(nextList);
      setMovementPrizeScores(nextScores);
      syncStateToSupabase('movement_prizes_list', nextList);
      syncStateToSupabase('movement_prize_scores', nextScores);

      setAuditLogs(prev => [{
        id: Date.now() + 1,
        thoiGian: new Date().toLocaleString('vi-VN'),
        nguoiThucHien: updatedRecord.nguoiXacNhan,
        lopId: updatedRecord.lopId,
        tenLop: updatedRecord.tenLop,
        khoi: updatedRecord.khoi,
        tieuChiMa: 'VI.6',
        tieuChiTen: 'Chỉnh sửa giải thưởng phong trào',
        diemCu: existing.diemCong,
        diemMoi: diemCong,
        lyDo: `Cập nhật ${updatedRecord.hangGiaiLabel} (${updatedRecord.capGiaiLabel}): ${updatedRecord.tenPhongTrao}`
      }, ...prev]);

      setEditingPrizeId(null);
      setShowPrizeModal(false);
      alert(isClassRole
        ? '✓ Đã cập nhật thông tin giải thưởng và gửi lại Trợ lý Thanh niên phê duyệt!'
        : '✓ Đã cập nhật giải thưởng và tính lại điểm Mục VI.6 thành công!');
    } else {
      const firstLienMinhCls = hinhThuc === 'lien_minh' && lienMinhLopIds.length > 0
        ? DEFAULT_CLASSES.find(c => c.id === lienMinhLopIds[0])
        : null;
      const prizeRecord = {
        id: Date.now(),
        namHoc: selectedAcademicYear,
        tenPhongTrao: newPrizeForm.tenPhongTrao,
        capGiai: newPrizeForm.capGiai,
        capGiaiLabel: capInfo.label,
        hangGiai: newPrizeForm.hangGiai,
        hangGiaiLabel,
        hinhThuc,
        hinhThucLabel,
        thanhVienIds: hinhThuc === 'tap_the' ? [] : (newPrizeForm.thanhVienIds || []),
        thanhVienNames: hinhThuc === 'tap_the' ? [] : cleanNames,
        lienMinhLopIds,
        lienMinhTenLops,
        cheDoChiaDiem,
        lopId: hinhThuc === 'lien_minh' ? (lienMinhLopIds[0] || (targetCls ? targetCls.id : 1)) : (targetCls ? targetCls.id : 1),
        tenLop: hinhThuc === 'lien_minh' ? lienMinhTenLops.join(' – ') : (targetCls ? targetCls.ten_lop : '10A1'),
        khoi: firstLienMinhCls ? firstLienMinhCls.khoi : (targetCls ? targetCls.khoi : 10),
        diemCong: diemCong,
        ngayQuyetDinh: newPrizeForm.ngayQuyetDinh,
        soQuyetDinh: newPrizeForm.soQuyetDinh || 'Đang cập nhật',
        minhChung: newPrizeForm.minhChung || '',
        trangThai: isClassRole ? 'cho_duyet' : 'da_duyet',
        nguoiKhaiBao: isClassRole ? `Chi đoàn ${targetCls?.ten_lop || ''}` : 'Trợ lý thanh niên',
        nguoiXacNhan: isClassRole
          ? `Chờ Trợ lý TN duyệt`
          : (bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : 'Ban Chấp Hành Đoàn trường')
      };

      const nextList = [prizeRecord, ...movementPrizesList];
      const nextScores = recalcMovementPrizeScores(nextList);
      setMovementPrizesList(nextList);
      setMovementPrizeScores(nextScores);
      syncStateToSupabase('movement_prizes_list', nextList);
      syncStateToSupabase('movement_prize_scores', nextScores);

      if (!isClassRole) {
        setAuditLogs(prev => [{
          id: Date.now() + 1,
          thoiGian: new Date().toLocaleString('vi-VN'),
          nguoiThucHien: prizeRecord.nguoiXacNhan,
          lopId: prizeRecord.lopId,
          tenLop: prizeRecord.tenLop,
          khoi: prizeRecord.khoi,
          tieuChiMa: 'VI.6',
          tieuChiTen: 'Thành tích giải thưởng phong trào',
          diemCu: 0,
          diemMoi: diemCong,
          lyDo: `Xác nhận đạt ${prizeRecord.hangGiaiLabel} (${prizeRecord.capGiaiLabel}): ${prizeRecord.tenPhongTrao}`
        }, ...prev]);
      }

      setShowPrizeModal(false);
      if (isClassRole) {
        alert(`✓ Đã gửi khai báo "${prizeRecord.tenPhongTrao}" (${prizeRecord.hangGiaiLabel})! Giải sẽ được cộng điểm Mục VI.6 sau khi Trợ lý Thanh niên phê duyệt.`);
      }
    }

      setNewPrizeForm({
        tenPhongTrao: '',
        capGiai: 'truong',
        hangGiai: 'nhat',
        hinhThuc: 'tap_the',
        thanhVienIds: [],
        thanhVienNames: [],
        lienMinhLopIds: [],
        cheDoChiaDiem: 'chia_deu',
        lopId: (userRole === 'chidoan' && currentClass?.id) ? currentClass.id : 1,
        ngayQuyetDinh: new Date().toISOString().slice(0, 10),
        soQuyetDinh: '',
        minhChung: ''
      });
  };

  const handleDeletePrize = (prizeId) => {
    const target = movementPrizesList.find(p => p.id === prizeId);
    if (!target) return;
    const isClassRole = userRole === 'chidoan' && currentClass;
    if (isClassRole && (String(target.lopId) !== String(currentClass.id) || (target.trangThai || 'da_duyet') === 'da_duyet')) {
      alert('Không thể xóa giải thưởng đã được Trợ lý Thanh niên phê duyệt!');
      return;
    }
    if (!window.confirm(`Xác nhận XÓA giải "${target.tenPhongTrao}" (${target.hangGiaiLabel}) của Chi đoàn ${target.tenLop}?`)) return;

    const nextList = movementPrizesList.filter(p => p.id !== prizeId);
    const nextScores = recalcMovementPrizeScores(nextList);
    setMovementPrizesList(nextList);
    setMovementPrizeScores(nextScores);
    syncStateToSupabase('movement_prizes_list', nextList);
    syncStateToSupabase('movement_prize_scores', nextScores);

    setAuditLogs(prev => [{
      id: Date.now() + 1,
      thoiGian: new Date().toLocaleString('vi-VN'),
      nguoiThucHien: isClassRole ? `Chi đoàn ${currentClass.ten_lop}` : (bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : 'Trợ lý thanh niên'),
      lopId: target.lopId,
      tenLop: target.tenLop,
      khoi: target.khoi,
      tieuChiMa: 'VI.6',
      tieuChiTen: 'Xóa giải thưởng phong trào',
      diemCu: target.diemCong,
      diemMoi: 0,
      lyDo: `Đã xóa giải: ${target.tenPhongTrao} (${target.hangGiaiLabel})`
    }, ...prev]);
  };

  const handleApprovePrize = (prizeId, isApprove = true) => {
    const target = movementPrizesList.find(p => p.id === prizeId);
    if (!target) return;
    let rejectReason = '';
    if (!isApprove) {
      const input = window.prompt(`Nhập lý do từ chối giải "${target.tenPhongTrao}" của Chi đoàn ${target.tenLop}:`, target.lyDoTuChoi || 'Link minh chứng chưa hợp lệ hoặc chưa đủ căn cứ');
      if (input === null) return;
      rejectReason = input.trim() || 'Minh chứng chưa hợp lệ';
    }

    const reviewerName = bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : 'Trợ lý thanh niên';
    const nextList = movementPrizesList.map(p => {
      if (p.id !== prizeId) return p;
      return {
        ...p,
        trangThai: isApprove ? 'da_duyet' : 'tu_choi',
        lyDoTuChoi: isApprove ? '' : rejectReason,
        nguoiXacNhan: reviewerName
      };
    });

    const nextScores = recalcMovementPrizeScores(nextList);
    setMovementPrizesList(nextList);
    setMovementPrizeScores(nextScores);
    syncStateToSupabase('movement_prizes_list', nextList);
    syncStateToSupabase('movement_prize_scores', nextScores);

    setAuditLogs(prev => [{
      id: Date.now() + 1,
      thoiGian: new Date().toLocaleString('vi-VN'),
      nguoiThucHien: reviewerName,
      lopId: target.lopId,
      tenLop: target.tenLop,
      khoi: target.khoi,
      tieuChiMa: 'VI.6',
      tieuChiTen: isApprove ? 'Phê duyệt giải thưởng phong trào' : 'Từ chối giải thưởng phong trào',
      diemCu: 0,
      diemMoi: isApprove ? target.diemCong : 0,
      lyDo: isApprove
        ? `Phê duyệt ${target.hangGiaiLabel} (${target.capGiaiLabel}): ${target.tenPhongTrao}`
        : `Từ chối giải "${target.tenPhongTrao}": ${rejectReason}`
    }, ...prev]);

    alert(isApprove
      ? `✓ Đã phê duyệt giải "${target.tenPhongTrao}" và cộng +${target.diemCong}đ Mục VI.6 cho Chi đoàn ${target.tenLop}!`
      : `✕ Đã từ chối giải "${target.tenPhongTrao}" của Chi đoàn ${target.tenLop}.`);
  };

  // v121: Trợ lý Thanh niên ghi nhận trực tiếp / sửa Học sinh 3 tốt (4 cấp - xét thành tích năm học cũ, miễn khai báo 3 tiêu chuẩn)
  // v121: Quản lý phiên & điểm danh QR đa chế độ
  const handleSaveQrSession = async (sessionObj) => {
    const item = {
      ...sessionObj,
      id: sessionObj.id || String(Date.now()),
      namHoc: sessionObj.namHoc || selectedAcademicYear,
      trangThai: sessionObj.trangThai || 'dang_mo',
      ngayTao: sessionObj.ngayTao || new Date().toISOString().slice(0, 10)
    };
    const next = qrSessions.some(s => String(s.id) === String(item.id))
      ? qrSessions.map(s => String(s.id) === String(item.id) ? item : s)
      : [item, ...qrSessions];
    setQrSessions(next);
    try { localStorage.setItem('nct_qr_sessions_2026_2027', JSON.stringify(next)); } catch (e) {}
    await syncStateToSupabase('qr_attendance_sessions', next);
    return item;
  };

  const handleDeleteQrSession = async (sessId) => {
    const nextSess = qrSessions.filter(s => String(s.id) !== String(sessId));
    const nextRecs = qrRecords.filter(r => String(r.sessionId) !== String(sessId));
    setQrSessions(nextSess);
    setQrRecords(nextRecs);
    try {
      localStorage.setItem('nct_qr_sessions_2026_2027', JSON.stringify(nextSess));
      localStorage.setItem('nct_qr_records_2026_2027', JSON.stringify(nextRecs));
    } catch (e) {}
    await syncStateToSupabase('qr_attendance_sessions', nextSess);
    await deleteQrSessionRecordsFromDb(sessId);
    if (!qrDedicatedTableReady) {
      await syncStateToSupabase('qr_attendance_records', nextRecs);
    }
  };

  const handleToggleQrSessionStatus = async (sessId) => {
    const next = qrSessions.map(s => String(s.id) === String(sessId) ? { ...s, trangThai: s.trangThai === 'dang_mo' ? 'da_dong' : 'dang_mo' } : s);
    setQrSessions(next);
    try { localStorage.setItem('nct_qr_sessions_2026_2027', JSON.stringify(next)); } catch (e) {}
    await syncStateToSupabase('qr_attendance_sessions', next);
  };

  const handleSubmitQrAttendance = async (payload) => {
    const sess = qrSessions.find(s => String(s.id) === String(payload.sessionId));
    if (!sess) return { ok: false, message: 'Phiên điểm danh không tồn tại!' };
    if (sess.trangThai !== 'dang_mo') return { ok: false, message: 'Cổng điểm danh của phiên này đã đóng!' };

    const nowMs = Date.now();
    if (sess.moTu) {
      const openMs = new Date(sess.moTu).getTime();
      if (!isNaN(openMs) && nowMs < openMs) {
        return { ok: false, message: 'Chưa đến giờ mở cổng điểm danh!' };
      }
    }
    if (sess.dongLuc) {
      const closeMs = new Date(sess.dongLuc).getTime();
      if (!isNaN(closeMs) && nowMs > closeMs) {
        return { ok: false, message: 'Đã quá thời gian điểm danh quy định!' };
      }
    }
    if (sess.batMaPin && String(payload.pinInput || '').trim() !== String(sess.maPin || '').trim()) {
      return { ok: false, message: 'Mã PIN hội trường không chính xác!' };
    }

    const votedKey = `nct_qr_voted_${sess.id}`;
    if (payload.isCheckOut && payload.existingRecordId) {
      const nowIso = new Date().toISOString();
      const next = qrRecords.map(r => String(r.id) === String(payload.existingRecordId) ? { ...r, thoiGianRa: nowIso } : r);
      setQrRecords(next);
      try {
        localStorage.setItem('nct_qr_records_2026_2027', JSON.stringify(next));
        const prevVote = JSON.parse(localStorage.getItem(votedKey) || '{}');
        localStorage.setItem(votedKey, JSON.stringify({ ...prevVote, checkedOut: true, thoiGianRa: nowIso }));
      } catch (e) {}
      const updatedRec = next.find(r => String(r.id) === String(payload.existingRecordId));
      const dbRes = updatedRec ? await upsertQrRecordToDb(updatedRec, selectedAcademicYear) : { ok: false };
      if (dbRes.ok) {
        setQrDedicatedTableReady(true);
      } else {
        await syncStateToSupabase('qr_attendance_records', next);
      }
      return { ok: true, message: '✓ Đã xác nhận điểm danh cuối buổi (Lượt 2) thành công!' };
    }

    if (sess.loaiPhien === 'chi_doan_dai_dien' && payload.lopId) {
      const maxU = Math.max(1, parseInt(sess.maxPerUnit, 10) || 1);
      const existingClassCount = qrRecords.filter(r => String(r.sessionId) === String(sess.id) && String(r.lopId) === String(payload.lopId)).length;
      if (existingClassCount >= maxU) {
        return { ok: false, message: `Chi đoàn ${payload.tenLop} đã điểm danh đủ ${maxU} đại diện cho phiên này!` };
      }
    }

    if (sess.loaiPhien === 'chi_doan_dong' && payload.studentId) {
      const dupStu = qrRecords.some(r => String(r.sessionId) === String(sess.id) && String(r.studentId) === String(payload.studentId));
      if (dupStu) {
        return { ok: false, message: `Học sinh ${payload.hoTen} đã được điểm danh trong phiên này rồi!` };
      }
    }

    let status = 'dung_gio';
    if (sess.mocDiTre) {
      const lateMs = new Date(sess.mocDiTre).getTime();
      if (!isNaN(lateMs) && nowMs > lateMs) status = 'di_tre';
    }

    const newRec = {
      id: String(Date.now()) + '_' + Math.random().toString(36).slice(2, 6),
      sessionId: sess.id,
      lopId: payload.lopId || null,
      tenLop: payload.tenLop || '',
      clbId: payload.clbId || null,
      bchUsername: payload.bchUsername || null,
      nhomDoiTuong: payload.nhomDoiTuong || 'chidoan',
      hoTen: payload.hoTen,
      chucVu: payload.chucVu || '',
      studentId: payload.studentId || null,
      trangThai: status,
      thoiGianVao: new Date().toISOString(),
      thoiGianRa: null,
      hinhThuc: 'qr_scan'
    };

    const next = [newRec, ...qrRecords];
    setQrRecords(next);
    try {
      localStorage.setItem('nct_qr_records_2026_2027', JSON.stringify(next));
      localStorage.setItem(votedKey, JSON.stringify({
        recordId: newRec.id,
        hoTen: newRec.hoTen,
        tenLop: newRec.tenLop,
        thoiGianVao: newRec.thoiGianVao,
        checkedOut: false
      }));
    } catch (e) {}
    const dbRes = await upsertQrRecordToDb(newRec, selectedAcademicYear);
    if (dbRes.ok) {
      setQrDedicatedTableReady(true);
    } else {
      if (dbRes.missingTable) setQrDedicatedTableReady(false);
      await syncStateToSupabase('qr_attendance_records', next);
    }
    return {
      ok: true,
      message: status === 'di_tre'
        ? `⚠️ Đã ghi nhận điểm danh (Đi trễ) cho ${newRec.hoTen} — ${newRec.tenLop}!`
        : `✓ Điểm danh Đúng giờ thành công cho ${newRec.hoTen} — ${newRec.tenLop}!`
    };
  };

  const handleManualQrMark = async (sessId, cls, status = 'dung_gio') => {
    const newRec = {
      id: String(Date.now()) + '_' + Math.random().toString(36).slice(2, 6),
      sessionId: sessId,
      lopId: cls.id,
      tenLop: cls.ten_lop,
      nhomDoiTuong: 'chidoan',
      hoTen: status === 'co_phep' ? `Vắng có phép (${cls.ten_lop})` : `Đại diện ${cls.ten_lop}`,
      chucVu: status === 'co_phep' ? 'Báo vắng trước' : 'Admin tích tay',
      trangThai: status,
      thoiGianVao: new Date().toISOString(),
      thoiGianRa: null,
      hinhThuc: 'admin_manual'
    };
    const next = [newRec, ...qrRecords];
    setQrRecords(next);
    try { localStorage.setItem('nct_qr_records_2026_2027', JSON.stringify(next)); } catch (e) {}
    const dbRes = await upsertQrRecordToDb(newRec, selectedAcademicYear);
    if (dbRes.ok) {
      setQrDedicatedTableReady(true);
    } else {
      if (dbRes.missingTable) setQrDedicatedTableReady(false);
      await syncStateToSupabase('qr_attendance_records', next);
    }
  };

  const handleDeleteQrRecord = async (recId) => {
    const next = qrRecords.filter(r => String(r.id) !== String(recId));
    setQrRecords(next);
    try { localStorage.setItem('nct_qr_records_2026_2027', JSON.stringify(next)); } catch (e) {}
    const delRes = await deleteQrRecordFromDb(recId);
    if (!delRes.ok || !qrDedicatedTableReady) {
      await syncStateToSupabase('qr_attendance_records', next);
    }
  };

  const handleCheckAndMigrateQrTable = async () => {
    const ready = await checkQrTableReady();
    setQrDedicatedTableReady(ready);
    if (!ready) {
      alert('⚠️ Bảng diem_danh_qr chưa được tạo trên Supabase. Thầy/Cô vui lòng chạy đoạn SQL trong Supabase SQL Editor trước!');
      return false;
    }
    let okCount = 0;
    for (const r of qrRecords) {
      const res = await upsertQrRecordToDb(r, selectedAcademicYear);
      if (res.ok) okCount++;
    }
    await fetchQrDedicatedRecords();
    alert(`✓ Kết nối thành công bảng riêng diem_danh_qr! Đã đồng bộ ${okCount} lượt điểm danh.`);
    return true;
  };

  const handleApplyQrToEmulation = async (sess) => {
    if (!sess) return;
    const isV1 = sess.tieuChiLienKet === 'V.1';
    const critId = isV1 ? 20 : 21;
    const sessRecs = qrRecords.filter(r => String(r.sessionId) === String(sess.id));
    if (!window.confirm(`Áp dụng kết quả điểm danh "${sess.tieuDe}" vào Bảng thẩm định Mục ${sess.tieuChiLienKet} cho toàn bộ 58 Chi đoàn?`)) return;

    const updated = { ...reviewScores };
    let changedCount = 0;
    for (const cls of DEFAULT_CLASSES) {
      const clsRecs = sessRecs.filter(r => String(r.lopId) === String(cls.id));
      const clsRev = { ...(updated[cls.id] || {}) };
      if (isV1) {
        const hasPresent = clsRecs.some(r => r.trangThai === 'dung_gio' || r.trangThai === 'di_tre' || r.trangThai === 'co_phep');
        const currentScore = clsRev[critId]?.diem !== undefined ? Number(clsRev[critId].diem) : 8.0;
        const newScore = hasPresent ? Math.min(8.0, currentScore) : Math.max(0, Number((currentScore - 2.0).toFixed(1)));
        const note = hasPresent
          ? `✓ QR "${sess.tieuDe}": Có mặt (${clsRecs[0]?.hoTen || cls.ten_lop})`
          : `✕ QR "${sess.tieuDe}": Vắng không phép (-2.0đ)`;
        clsRev[critId] = { diem: newScore, ghiChu: note };
        updated[cls.id] = clsRev;
        changedCount++;
        syncDebouncedToSupabase(`review_cls_${cls.id}`, clsRev, 250);
      } else {
        const liveOrg = getLiveClassOrg(cls.id);
        const siSo = liveOrg.siSo || 45;
        const cnt = clsRecs.filter(r => r.trangThai === 'dung_gio' || r.trangThai === 'di_tre').length;
        const pct = siSo > 0 ? Math.min(100, (cnt / siSo) * 100) : 0;
        const newScore = Number(((pct / 100) * 8.0).toFixed(1));
        clsRev[critId] = { diem: newScore, ghiChu: `✓ QR "${sess.tieuDe}": ${cnt}/${siSo} HS (${pct.toFixed(0)}%)` };
        updated[cls.id] = clsRev;
        changedCount++;
        syncDebouncedToSupabase(`review_cls_${cls.id}`, clsRev, 250);
      }
    }
    setReviewScores(updated);
    try { localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(updated)); } catch (e) {}
    await flushPendingSyncs();
    alert(`✓ Đã kết chuyển kết quả điểm danh QR vào Mục ${sess.tieuChiLienKet} cho ${changedCount} Chi đoàn!`);
  };

  const handleDirectAddHs3tot = async (formObj) => {
    if (!formObj || !String(formObj.hoTen || '').trim()) {
      alert('Vui lòng chọn hoặc nhập họ tên học sinh!');
      return false;
    }
    const targetClass = DEFAULT_CLASSES.find(c => String(c.id) === String(formObj.lopId)) || DEFAULT_CLASSES[0];
    const normalizeDbDate = (raw) => {
      const s = String(raw || '').trim();
      if (!s) return null;
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
      const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      return null;
    };
    const isEdit = Boolean(formObj.id);
    const capCode = formObj.capDanhHieu || 'truong';
    const capLabelMap = {
      truong: 'Cấp Trường (+0.5đ)',
      phuong: 'Cấp Phường (+1.0đ)',
      thanh_pho: 'Cấp Thành phố (+1.5đ)',
      trung_uong: 'Cấp Trung ương (+3.0đ)'
    };
    const capLabel = capLabelMap[capCode] || 'Cấp Trường (+0.5đ)';
    const noteText = String(formObj.thanhTichNoiBat || '').trim() || `Cấp trên công nhận danh hiệu Học sinh 3 tốt — ${capLabel}`;
    const newRecord = {
      id: formObj.id || Date.now(),
      namHoc: selectedAcademicYear,
      lopId: targetClass.id,
      tenLop: targetClass.ten_lop,
      khoi: targetClass.khoi,
      hoTen: String(formObj.hoTen).trim(),
      maHs: String(formObj.maHs || '').trim(),
      gioiTinh: formObj.gioiTinh || 'Nam',
      ngaySinh: String(formObj.ngaySinh || '').trim(),
      ngayVaoDoan: String(formObj.ngayVaoDoan || '').trim(),
      capDanhHieu: capCode,
      isDirectAward: true,
      doanVienXuatSac: true,
      daoDucDuyet: true,
      hocTapDuyet: true,
      theLucDuyet: true,
      tomTatThanhTich: noteText,
      thanhTichNoiBat: noteText,
      linkMinhChung: String(formObj.linkMinhChung || '').trim(),
      trangThai: 'da_duyet',
      nhanXetBCH: `✓ Cấp trên công nhận (${capLabel}) — Miễn khai báo 3 tiêu chuẩn: ${noteText}`,
      nguoiThamDinh: bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : 'Trợ lý thanh niên',
      nguoiDuyet: bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : 'Trợ lý thanh niên',
      ngayThamDinh: new Date().toLocaleDateString('vi-VN'),
      ngayNop: new Date().toLocaleDateString('vi-VN')
    };
    setHs3totList(prev => {
      const next = isEdit
        ? prev.map(h => String(h.id) === String(newRecord.id) ? { ...h, ...newRecord } : h)
        : [newRecord, ...prev];
      try { localStorage.setItem('nct_hs3tot_list_2026_2027', JSON.stringify(next)); } catch (e) {}
      return next;
    });
    const syncRes = await upsertVinhDanhRows([{
      id: newRecord.id,
      thang: null,
      nam_hoc: newRecord.namHoc || selectedAcademicYear || '2026-2027',
      lop_id: newRecord.lopId,
      ten_lop: newRecord.tenLop,
      khoi: newRecord.khoi,
      ho_ten: newRecord.hoTen,
      gioi_tinh: newRecord.gioiTinh || 'Nam',
      ngay_sinh: normalizeDbDate(newRecord.ngaySinh),
      ngay_vao_doan: normalizeDbDate(newRecord.ngayVaoDoan),
      danh_muc: 'hs3tot',
      danh_muc_ten: 'Học sinh 3 tốt',
      thanh_tich: newRecord.thanhTichNoiBat,
      trang_thai: 'da_duyet',
      chi_tiet: newRecord
    }]);
    if (!syncRes.ok) {
      alert(`⚠️ Đã lưu tạm trên máy này (${newRecord.hoTen} - ${newRecord.tenLop}), NHƯNG CHƯA gửi được lên CSDL (${syncRes.error}).`);
      return true;
    }
    alert(isEdit
      ? `✓ Đã cập nhật lại hồ sơ Học sinh 3 tốt (${newRecord.hoTen} - ${newRecord.tenLop} • ${capLabel})!`
      : `✓ Đã ghi nhận Học sinh 3 tốt (${newRecord.hoTen} - ${newRecord.tenLop} • ${capLabel}) và đồng bộ CSDL!`);
    return true;
  };

  // v121: Xóa hồ sơ Học sinh 3 tốt (cho phép xóa dòng nhập sai)
  const handleDeleteHs3tot = async (id) => {
    const target = (hs3totList || []).find(h => String(h.id) === String(id));
    const label = target ? `${target.hoTen} (${target.tenLop})` : 'hồ sơ này';
    if (!window.confirm(`Đồng chí có chắc chắn muốn XÓA hồ sơ Học sinh 3 tốt của ${label}?\nĐiểm cộng Mục VI.2 (nếu có) sẽ tự động cập nhật lại.`)) {
      return;
    }
    setHs3totList(prev => {
      const next = prev.filter(item => String(item.id) !== String(id));
      try { localStorage.setItem('nct_hs3tot_list_2026_2027', JSON.stringify(next)); } catch (e) {}
      return next;
    });
    const delRes = await deleteVinhDanhRow(id);
    if (!delRes.ok) {
      alert(`⚠️ Đã xóa khỏi màn hình, nhưng chưa xóa được trên CSDL (${delRes.error}).`);
    }
  };

  // v121: Kết chuyển Năm học mới (Khóa lưu trữ năm cũ, đôn lớp 10->11, 11->12, lọc 12, giữ Đoàn viên & CLB, tạo trắng năm mới)
  const handleExecuteAcademicYearRollover = async (newYearId) => {
    const cleanNewYear = String(newYearId || '').trim();
    if (!cleanNewYear || !/^\d{4}-\d{4}$/.test(cleanNewYear)) {
      alert('⚠️ Vui lòng nhập đúng định dạng năm học mới (Ví dụ: 2027-2028)!');
      return;
    }
    if (academicYearsList.some(y => y.id === cleanNewYear)) {
      alert(`⚠️ Năm học ${cleanNewYear} đã tồn tại trong hệ thống!`);
      return;
    }
    const oldYearId = selectedAcademicYear;
    const ok = window.confirm(
      `🚀 XÁC NHẬN KẾT CHUYỂN TỪ NĂM HỌC ${oldYearId} SANG ${cleanNewYear}:\n\n` +
      `1. Toàn bộ điểm, hoạt động, kỷ luật năm ${oldYearId} được KHÓA LƯU TRỮ an toàn.\n` +
      `2. Học sinh Khối 12 chuyển sang Đã tốt nghiệp; Khối 10 & 11 được đôn lên Khối 11 & 12 (giữ nguyên dấu tick Đoàn viên & thành viên CLB).\n` +
      `3. Tạo trắng bảng điểm, hoạt động và tuần kỷ luật cho năm học mới ${cleanNewYear}.\n\n` +
      `Bạn có chắc chắn muốn thực hiện kết chuyển ngay bây giờ không?`
    );
    if (!ok) return;

    // 1. Lưu trữ snapshot năm cũ lên Supabase
    try {
      await syncStateToSupabase(`archive_${oldYearId}_summary`, {
        archivedAt: new Date().toISOString(),
        academicYear: oldYearId,
        totalClasses: classesList.length,
        disciplinePublished: isDisciplinePublished
      });
    } catch (e) {}

    // 2. Đôn lớp học sinh (10 -> 11, 11 -> 12, loại 12) & giữ nguyên laDoanVien
    const graduatedIds = new Set();
    const promotedStudents = [];
    (masterStudents || []).forEach(st => {
      const k = parseInt(st.khoi, 10);
      if (k === 12) {
        graduatedIds.add(String(st.id));
        return;
      }
      const nextKhoi = k + 1;
      const oldName = String(st.tenLop || '');
      const nextName = oldName.replace(/^(10|11)/, String(nextKhoi));
      const matchedCls = DEFAULT_CLASSES.find(c => c.ten_lop === nextName);
      promotedStudents.push({
        ...st,
        khoi: nextKhoi,
        tenLop: matchedCls ? matchedCls.ten_lop : nextName,
        lopId: matchedCls ? matchedCls.id : st.lopId
      });
    });

    // 3. Cập nhật thành viên CLB (lọc Khối 12 đã ra trường, đôn lớp 10->11, 11->12)
    const promotedClbMembers = [];
    (clbMembers || []).forEach(m => {
      const matchedClsOld = DEFAULT_CLASSES.find(c => String(c.id) === String(m.lopId));
      const k = matchedClsOld ? matchedClsOld.khoi : parseInt(String(m.tenLop || '').slice(0, 2), 10);
      if (k === 12) return;
      const nextKhoi = (k === 10 || k === 11) ? k + 1 : k;
      const nextName = String(m.tenLop || '').replace(/^(10|11)/, String(nextKhoi));
      const matchedClsNew = DEFAULT_CLASSES.find(c => c.ten_lop === nextName);
      promotedClbMembers.push({
        ...m,
        lopId: matchedClsNew ? matchedClsNew.id : m.lopId,
        tenLop: matchedClsNew ? matchedClsNew.ten_lop : nextName
      });
    });

    // 4. Cập nhật danh mục năm học
    const nextYearsList = [
      {
        id: cleanNewYear,
        ten: `Năm học ${cleanNewYear.replace('-', ' - ')}`,
        trangThai: 'hien_tai',
        moTa: `Năm học mới ${cleanNewYear} — Đã kết chuyển từ ${oldYearId}`,
        tongLop: 58
      },
      ...academicYearsList.map(y => ({ ...y, trangThai: 'luu_tru', moTa: `Đã khóa lưu trữ dữ liệu năm học ${y.id}` }))
    ];
    setAcademicYearsList(nextYearsList);
    try { localStorage.setItem('nct_academic_years_list', JSON.stringify(nextYearsList)); } catch (e) {}
    await syncStateToSupabase('academic_years_list', nextYearsList);

    // 5. Cập nhật học sinh & thành viên CLB mới
    setMasterStudents(promotedStudents);
    setClbMembers(promotedClbMembers);
    try {
      localStorage.setItem('nct_master_students_2026_2027', JSON.stringify(promotedStudents));
      localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(promotedClbMembers));
    } catch (e) {}
    await syncStateToSupabase('clb_members_all', promotedClbMembers);

    // 6. Chuyển sang năm học mới & làm mới bảng điểm hiện hành
    setSelectedAcademicYear(cleanNewYear);
    setScores({});
    setReviewScores({});
    setDisciplineWeeklyScores({});
    setAcademicSemesterScores({ HK1: {}, HK2: {}, notesHK1: {}, notesHK2: {} });
    setIsDisciplinePublished(false);
    setShowRolloverModal(false);
    alert(`✅ Đã kết chuyển thành công sang Năm học ${cleanNewYear}!\n• Đã giữ lại ${promotedStudents.length} học sinh (Khối 11 & 12 mới) cùng trạng thái Đoàn viên.\n• Đã giữ lại ${promotedClbMembers.length} thành viên CLB đang theo học.\n• Thầy/Cô có thể nạp thêm danh sách tân học sinh Khối 10 mới ở mục Quản lý Học sinh.`);
  };

  const ctx = {
    academicYearsList,
    clbBackfillConfig,
    setClbBackfillConfig,
    selectedPublicDiscWeek,
    setSelectedPublicDiscWeek,
    publicPrizesExpanded,
    setPublicPrizesExpanded,
    publicPrizeFilterGrade,
    setPublicPrizeFilterGrade,
    publicPrizeFilterCap,
    setPublicPrizeFilterCap,
    publicPrizeSearch,
    setPublicPrizeSearch,
    topActiveByGrade,
    publicDisciplineRanking,
    getIv5AutoStats,
    getVi2Hs3TotStats,
    handleDirectAddHs3tot,
    handleDeleteHs3tot,
    handleExecuteAcademicYearRollover,
    isSameStudent,
    PRIZE_SCORE_RATES,
    academicSemesterScores,
    academicTargetSemester,
    actClassSearch,
    actDetailTab,
    actFilterStatus,
    activeClubTarget,
    activeTab,
    activitiesList,
    activityRegistrations,
    activityResults,
    activityRoster,
    activitySummaryStats,
    adminConfigMsg,
    adminConsoleSubTab,
    adminFilterType,
    adminPass,
    adminResetMsg,
    adminSearchText,
    adminSelectedClassHonored,
    adminSelectedClbId,
    adminUser,
    appealReplyForm,
    appealsList,
    assignedClasses,
    auditLogs,
    auditTargetClassId,
    bchList,
    bchProfile,
    checkHs3totEligibility,
    classActivityBonusStats,
    classClbStats,
    classOrgData,
    classOrgForm,
    classRegData,
    classesList,
    clbActivityRegData,
    clbGlobalSuspension,
    clbList,
    clbLoginPass,
    clbMemberRoleFilter,
    clbMemberSearch,
    clbMembers,
    clbSelectedId,
    clbSessions,
    clbSubTab,
    clbViewingId,
    contactTargetClass,
    currentClass,
    currentClb,
    currentTime,
    dashboardHonoredPeriod,
    dashboardKPIs,
    delegateRegList,
    dialogueDelegates,
    dialogueEventForm,
    dialogueEvents,
    dialogueList,
    dialoguePeriodFilter,
    dialogueScopeTab,
    dialogueSearch,
    dialogueStatusFilter,
    dialogueTopicFilter,
    disciplineFilterGrade,
    disciplineSubTab,
    disciplineWeeklyScores,
    dissolveClbTarget,
    dissolveKeepPoints,
    dissolveReason,
    editActForm,
    editClbInfoForm,
    editClbMetaForm,
    editGvcnForm,
    exportEmulationToExcel,
    exportHonoredStudentsToExcel,
    filteredAccounts,
    filteredMilestones,
    getClassDisciplineStats,
    getClassDisciplineYearStats,
    computeClassMovementScore,
    getClassEmulationData,
    getComprehensiveEmulationData,
    getEligibleClasses,
    handleAddBcnMember,
    handleAddMemberSubmit,
    handleAddSessionSubmit,
    handleAddSingleStudent,
    handleAdminConfirmReset,
    handleApproveSession,
    handleExportClbLogCsv,
    handleAuditHs3totSubmit,
    editingPrizeId,
    handleApprovePrize,
    handleAwardPrizeSubmit,
    handleDeletePrize,
    handleOpenPrizeModal,
    handleBulkSetDoanVienForClass,
    handleConfirmDissolveClb,
    handleConfirmExtractedRoster,
    handleSelectRosterFromMaster,
    handleConfirmPickMasterMembers,
    handleCreateActivitySubmit,
    handleCreateBchAccount,
    handleCreateClbSubmit,
    handleDeleteActivity,
    handleDeleteBchAccount,
    handleDeleteBcnMember,
    handleDeleteClbAccount,
    handleDeleteHonoredStudent,
    handleDeleteMasterStudent,
    handleDeleteMember,
    handleDeleteSession,
    handleDownloadDelegateTemplate,
    handleDownloadHs3totTemplate,
    handleDownloadRosterTemplate,
    handleDownloadStudentCsvTemplate,
    handleEditActivitySubmit,
    handleExportDelegatesToExcel,
    handleExportDialoguesToExcel,
    handleExportHs3totExcel,
    handleExportMasterRosterToExcel,
    handleHs3totFileUpload,
    handleLogin,
    handleLogoFileUpload,
    handleLogout,
    handleNominateHs3totSubmit,
    handleOpenClassOrgModal,
    handleOpenConfigEventModal,
    handleOpenDelegateModal,
    handleOpenEditModal,
    handleOpenHonoredModal,
    honoredConfig,
    handleSaveHonoredConfig,
    honoredSchoolApprovals,
    handleAuditSchoolHonored,
    handleBulkApproveSchoolHonored,
    handleOpenProfileModal,
    handleOpenReportModal,
    handleOpenResetModal,
    handleOpenResultModal,
    handleOpenTransferStudent,
    handleReactivateClb,
    handleRegisterActivitySubmit,
    handleRegisterActivitySubmitClb,
    handleReportSessionSubmit,
    handleResolveAppeal,
    handleReviewScoreChange,
    handleRosterFileUpload,
    handleSaveActivityResults,
    handleSaveAssessment,
    handleWithdrawAssessment,
    handleSaveClassOrg,
    handleSaveClbInfo,
    handleSaveClbMeta,
    handleSaveDelegates,
    handleSaveDialogueEventConfig,
    handleSaveGvcn,
    handleSaveProfile,
    handleSaveReview,
    handleRejectReview,
    handleSaveSystemConfig,
    handleScoreChange,
    handleSubmitAppeal,
    handleSubmitDialogue,
    handleSubmitHonoredStudent,
    handleToggleMemberActive,
    handleTogglePublishDiscipline,
    handleToggleStudentDoanVien,
    handleTransferStudent,
    handleUpdateClbGlobalSuspension,
    handleUploadDelegateCsv,
    handleUploadMasterStudentsCsv,
    honoredCategoryFilter,
    honoredForm,
    honoredGradeFilter,
    honoredMonthFilter,
    honoredMsg,
    honoredSearch,
    honoredStudents,
    hs3totAuditForm,
    hs3totFilterGrade,
    hs3totFilterStatus,
    hs3totConfig,
    hs3totClassRegs,
    handleSaveHs3totConfig,
    handleSaveHs3totClassReg,
    getIi1Hs3TotStats,
    hs3totList,
    hs3totNominateForm,
    hs3totSearch,
    isArchiveYear,
    isCurrentClassEligible,
    isDisciplinePublished,
    isExecutiveLeader,
    isSuperAdmin,
    leaderboardGradeFilter,
    leaderboardMode,
    leaderboardPeriod,
    leaderboardSearch,
    loginError,
    loginPass,
    loginRoleTab,
    masterStudents,
    movementPrizesList,
    newActForm,
    newAdminAssignedPass,
    newAppealForm,
    newBchForm,
    newBcnForm,
    newClbForm,
    newDialogueForm,
    newMemberForm,
    newPrizeForm,
    newSessionForm,
    newSingleStudentForm,
    nominateSubTab,
    dvUuTuList,
    qrSessions,
    qrRecords,
    qrScanSessionId,
    setQrScanSessionId,
    handleSaveQrSession,
    handleDeleteQrSession,
    handleToggleQrSessionStatus,
    handleSubmitQrAttendance,
    handleManualQrMark,
    handleDeleteQrRecord,
    handleApplyQrToEmulation,
    qrDedicatedTableReady,
    handleCheckAndMigrateQrTable,
    nominationCampaigns,
    nominationEntries,
    handleSaveNominationCampaign,
    handleDeleteNominationCampaign,
    handleSubmitNominationEntries,
    handleAuditNominationEntry,
    handleDeleteNominationEntry,
    handleAdmitDoanVienFromCampaign,
    handleAddDvUuTu,
    handleDeleteDvUuTu,
    partyNomineesList,
    pickMemberClassFilter,
    pickMemberNongCot,
    pickMemberSearch,
    pickMemberSelectedIds,
    previewExtractedList,
    previewFileName,
    profileForm,
    profileMsg,
    reportSessionForm,
    reportSessionTarget,
    resetTarget,
    resultActTarget,
    resultFilterGrade,
    resultFormMap,
    resultMsg,
    cloudSyncStatus,
    isRefreshingCloud,
    refreshClassDataFromCloud,
    refreshAllCloudData,
    reviewClassId,
    reviewSaveStatus,
    reviewScores,
    rosterGradeFilter,
    rosterSearch,
    saveStatus,
    schoolHonoredRankings,
    scores,
    selectedAcademicYear,
    selectedActId,
    selectedAppeal,
    selectedClassId,
    selectedDisciplineWeek,
    selectedHs3totTarget,
    setAcademicSemesterScores,
    setAcademicTargetSemester,
    setActClassSearch,
    setActDetailTab,
    setActFilterStatus,
    setActMsg,
    setActiveTab,
    setAdminConsoleSubTab,
    setAdminFilterType,
    setAdminPass,
    setAdminSearchText,
    setAdminSelectedClassHonored,
    setAdminSelectedClbId,
    setAdminUser,
    setAppealReplyForm,
    setAuditTargetClassId,
    setChidoanAuthMode,
    setClassOrgForm,
    setClassRegData,
    setClbActivityRegData,
    setClbGlobalSuspension,
    setClbList,
    setClbLoginPass,
    setClbMemberRoleFilter,
    setClbMemberSearch,
    setClbMembers,
    setClbSelectedId,
    setClbSessions,
    setClbSubTab,
    setClbViewingId,
    setContactTargetClass,
    setCurrentClass,
    setDashboardHonoredPeriod,
    setDelegateRegList,
    setDialogueEventForm,
    setDialoguePeriodFilter,
    setDialogueScopeTab,
    setDialogueSearch,
    setDialogueStatusFilter,
    setDialogueTopicFilter,
    setDisciplineFilterGrade,
    setDisciplineSubTab,
    setDisciplineWeeklyScores,
    setDissolveClbTarget,
    setDissolveKeepPoints,
    setDissolveReason,
    setEditActForm,
    setEditClbInfoForm,
    setEditClbMetaForm,
    setEditGvcnForm,
    setHonoredCategoryFilter,
    setHonoredForm,
    setHonoredGradeFilter,
    setHonoredMonthFilter,
    setHonoredSearch,
    setHs3totAuditForm,
    setHs3totFilterGrade,
    setHs3totFilterStatus,
    setHs3totNominateForm,
    setHs3totSearch,
    setLeaderboardGradeFilter,
    setLeaderboardMode,
    setLeaderboardPeriod,
    setLeaderboardSearch,
    setLoginError,
    setLoginPass,
    setLoginRoleTab,
    setMasterStudents,
    setNewActForm,
    setNewAdminAssignedPass,
    setNewAppealForm,
    setNewBchForm,
    setNewBcnForm,
    setNewClbForm,
    setNewDialogueForm,
    setNewMemberForm,
    setNewPrizeForm,
    setNewSessionForm,
    setNewSingleStudentForm,
    setNominateSubTab,
    setPickMemberClassFilter,
    setPickMemberNongCot,
    setPickMemberSearch,
    setPickMemberSelectedIds,
    setProfileForm,
    setReplyDialogueForm,
    setReportSessionForm,
    setResultFilterGrade,
    setResultFormMap,
    setReviewClassId,
    setRosterGradeFilter,
    setRosterSearch,
    setSelectedAcademicYear,
    setSelectedActId,
    setSelectedAppeal,
    setSelectedClassId,
    setSelectedDialogueForReply,
    setSelectedDisciplineWeek,
    setSelectedHs3totTarget,
    setShowAddBcnModal,
    setShowAddMemberModal,
    setShowAddSessionModal,
    setShowAdminAppealModal,
    setShowAppealModal,
    setShowAuditModal,
    setShowClassOrgModal,
    setShowClbClassBreakdown,
    setShowConfigDialogueEventModal,
    setShowContactModal,
    setShowCreateActModal,
    setShowCreateBchModal,
    setShowCreateClbModal,
    setShowDelegateRegModal,
    setShowDissolveClbModal,
    setShowEditActModal,
    setShowEditClbInfoModal,
    setShowEditClbMetaModal,
    setShowEditGvcnModal,
    setShowHonoredModal,
    setShowHs3totAuditModal,
    setShowHs3totModal,
    setShowLoginModal,
    setShowNewDialogueModal,
    setShowPickMasterMemberModal,
    setShowPrizeModal,
    setShowProfileModal,
    setShowReplyDialogueModal,
    setShowReportSessionModal,
    setShowResetModal,
    setShowResultModal,
    setShowRolloverModal,
    setShowTickDoanVienModal,
    setShowTransferStudentModal,
    setStudentFilterClass,
    setStudentFilterGrade,
    setStudentSearchQuery,
    setSystemConfig,
    setTickDvSearch,
    setTimelineMonthFilter,
    setTimelineTypeFilter,
    setTransferTargetClassId,
    showAddBcnModal,
    showAddMemberModal,
    showAddSessionModal,
    showAdminAppealModal,
    showAppealModal,
    showAuditModal,
    showClassOrgModal,
    showClbClassBreakdown,
    showConfigDialogueEventModal,
    showContactModal,
    showCreateActModal,
    showCreateBchModal,
    showCreateClbModal,
    showDelegateRegModal,
    showDissolveClbModal,
    showEditActModal,
    showEditClbInfoModal,
    showEditClbMetaModal,
    showEditGvcnModal,
    showHonoredModal,
    showHs3totAuditModal,
    showHs3totModal,
    showLoginModal,
    showNewDialogueModal,
    showPickMasterMemberModal,
    showPrizeModal,
    showProfileModal,
    mustChangePassword,
    setMustChangePassword,
    showReportSessionModal,
    showResetModal,
    showResultModal,
    getLiveClassOrg,
    getIv3AutoStats,
    getVi5StreakStats,
    getIi6AutoStats,
    handleSyncAllIv3FromStudents,
    handleSyncAllAutoCriteria,
    handleCleanupWrongBaseScores,
    handleOpenClassStudentsModal,
    fetchClassStudentsFromCloud,
    handleSyncMasterStudentsToCloud,
    isSyncingStudentsCloud,
    isLoadingClassStudents,
    tickDoanVienTargetClassId,
    setTickDoanVienTargetClassId,
    showTickDoanVienModal,
    showTransferStudentModal,
    sortedClassesByScore,
    studentFilterClass,
    studentFilterGrade,
    studentSearchQuery,
    systemConfig,
    tickDvSearch,
    timelineMonthFilter,
    timelineTypeFilter,
    topActiveClasses,
    topLaggingClasses,
    totalSummary,
    transferStudentTarget,
    transferTargetClassId,
    userRole
  };

  if (qrScanSessionId) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)', color: '#1e293b', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', padding: '20px 14px 40px' }}>
        <QrAttendanceTab ctx={ctx} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#1e293b', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      <HeaderNav ctx={ctx} />
      <main style={{ maxWidth: '1200px', margin: '-25px auto 40px', padding: '0 20px' }}>
        <NavTabBar ctx={ctx} />
        <HomeTab ctx={ctx} />
        <DisciplineAcademicTab ctx={ctx} />
        <AdminConsoleTab ctx={ctx} />
        <ReviewTab ctx={ctx} />
        <ActivitiesTab ctx={ctx} />
        <ScoresTab ctx={ctx} />
        <ClubsTab ctx={ctx} />
        <NominateTab ctx={ctx} />
        <LeaderboardTab ctx={ctx} />
        <QrAttendanceTab ctx={ctx} />
        <DialogueTab ctx={ctx} />
      </main>
      <AuthAndStudentModals ctx={ctx} />
      <ClubAndLoginModals ctx={ctx} />
      <AdminAndHonoredModals ctx={ctx} />
      <Footer ctx={ctx} />
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        title="Quay lại đầu trang"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 950,
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          background: '#005baa',
          color: '#fff',
          border: '2px solid #fff',
          boxShadow: '0 4px 12px rgba(0,91,170,0.35)',
          fontSize: '18px',
          fontWeight: 'bold',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        ⬆️
      </button>
    </div>
  );
}
