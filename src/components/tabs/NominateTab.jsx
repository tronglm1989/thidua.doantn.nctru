import React, { useState } from 'react';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { HONORED_CATEGORIES } from '../../data/criteriaAndYears';

export default function NominateTab({ ctx }) {
  const {
    activeTab, adminSelectedClassHonored, dvUuTuList, handleAddDvUuTu, handleDeleteDvUuTu, nominationCampaigns = [], nominationEntries = [], handleSaveNominationCampaign, handleDeleteNominationCampaign, handleSubmitNominationEntries, handleAuditNominationEntry, handleDeleteNominationEntry, handleAdmitDoanVienFromCampaign, handleDirectAddHs3tot, handleDeleteHs3tot, checkHs3totEligibility, currentClass, exportHonoredStudentsToExcel, handleDeleteHonoredStudent, handleDownloadHs3totTemplate, handleExportHs3totExcel, handleHs3totFileUpload, handleOpenHonoredModal, honoredConfig = { maxPerClassPerMonth: 1, minMonthsStandard: 2, minMonthsExcellent: 3 }, handleSaveHonoredConfig, honoredSchoolApprovals = {}, handleAuditSchoolHonored, handleBulkApproveSchoolHonored, honoredCategoryFilter, honoredGradeFilter, honoredMonthFilter, honoredSearch, honoredStudents,     hs3totConfig = { moNhanHoSo: '', hanChotNopHoSo: '', khoaNopHoSo: false, tinhTuDongII1: true, diemDangKyMax: 2.0, diemHoSoMax: 2.0, yeuCauToiThieuDeCu: 1 }, hs3totClassRegs = {}, handleSaveHs3totConfig, handleSaveHs3totClassReg, getIi1Hs3TotStats, hs3totFilterGrade, hs3totFilterStatus, hs3totList, hs3totSearch, masterStudents, nominateSubTab, schoolHonoredRankings, selectedAcademicYear, setAdminSelectedClassHonored, setHonoredCategoryFilter, setHonoredGradeFilter, setHonoredMonthFilter, setHonoredSearch, setHs3totAuditForm, setHs3totFilterGrade, setHs3totFilterStatus, setHs3totNominateForm, setHs3totSearch, setNominateSubTab, setSelectedHs3totTarget, setShowHs3totAuditModal, setShowHs3totModal, userRole
  } = ctx;

  const [dvHoTen, setDvHoTen] = useState('');
  const [dvThanhTich, setDvThanhTich] = useState('');
  const [dvMultiMode, setDvMultiMode] = useState(false);
  const [dvSelectedIds, setDvSelectedIds] = useState([]);
  const [dvMultiSearch, setDvMultiSearch] = useState('');
  const [honoredCfgDraft, setHonoredCfgDraft] = useState(null);
  const [honoredCfgMsg, setHonoredCfgMsg] = useState('');
  const [schoolApprovalFilter, setSchoolApprovalFilter] = useState('all');
  const [onlyOverQuotaFilter, setOnlyOverQuotaFilter] = useState(false);
  const [showDirectHs3totBox, setShowDirectHs3totBox] = useState(false);
  const [directHs3totForm, setDirectHs3totForm] = useState({
    id: null,
    lopId: 1,
    selectedStudentId: '',
    hoTen: '',
    maHs: '',
    ngaySinh: '',
    gioiTinh: 'Nam',
    ngayVaoDoan: '',
    capDanhHieu: 'truong',
    thanhTichNoiBat: ''
  });
  const [selectedCampId, setSelectedCampId] = useState(null);
  const [showCreateCampForm, setShowCreateCampForm] = useState(false);
  const [campForm, setCampForm] = useState({
    ten: '',
    loaiMau: 'cam_tinh_doan',
    tieuChiLienKet: 'IV.3',
    doiTuongLoc: 'chua_dv',
    gioiHanMoiLop: 0,
    yeuCauDuyet: true,
    yeuCauMinhChung: false,
    hanChot: '',
    moTa: '',
    customColumns: [
      { id: 'rl', label: 'Xếp loại Rèn luyện', type: 'select', options: 'Tốt, Khá, Đạt', required: true },
      { id: 'ht', label: 'Xếp loại Học tập', type: 'select', options: 'Tốt, Khá, Đạt', required: true },
      { id: 'nx', label: 'Nhận xét của GVCN', type: 'text', options: '', required: false }
    ]
  });
  const [campPickIds, setCampPickIds] = useState([]);
  const [campPickSearch, setCampPickSearch] = useState('');
  const [campEntryValues, setCampEntryValues] = useState({});
  const [campEntryLinks, setCampEntryLinks] = useState({});
  const [campAdminGradeFilter, setCampAdminGradeFilter] = useState('all');
  const [campAdminStatusFilter, setCampAdminStatusFilter] = useState('all');
  const [hs3totCfgDraft, setHs3totCfgDraft] = useState(null);
  const [hs3totCfgMsg, setHs3totCfgMsg] = useState('');
  const [showHs3totProgressTable, setShowHs3totProgressTable] = useState(false);
  const [hs3totRegForm, setHs3totRegForm] = useState({ lopId: '', soDangKy: '', linkKeHoach: '', ghiChu: '' });
  const [hs3totRegMsg, setHs3totRegMsg] = useState('');

  return (
    <>
        {activeTab === 'nominate' && (() => {
          // Thống kê phát hiện các lượt (Lớp - Tháng - Nội dung vinh danh) vượt định mức
          const maxQuotaLimit = Math.max(1, parseInt(honoredConfig?.maxPerClassPerMonth, 10) || 1);
          const quotaCountMap = {};
          honoredStudents.forEach(item => {
            if (item.namHoc && item.namHoc !== selectedAcademicYear) return;
            if (userRole === 'chidoan' && currentClass && item.lopId !== currentClass.id) return;
            const catId = item.danhMuc || 'toan_dien';
            const key = `${item.lopId}_${item.thang}_${catId}`;
            if (!quotaCountMap[key]) {
              const catObj = HONORED_CATEGORIES.find(c => c.id === catId);
              quotaCountMap[key] = {
                key,
                lopId: item.lopId,
                tenLop: item.tenLop,
                thang: item.thang,
                danhMuc: catId,
                catTen: catObj ? catObj.ten : (item.danhMucTen || catId),
                count: 0
              };
            }
            quotaCountMap[key].count += 1;
          });
          const overQuotaAlerts = Object.values(quotaCountMap)
            .filter(g => g.count > maxQuotaLimit)
            .sort((a, b) => Number(a.thang) - Number(b.thang) || String(a.tenLop).localeCompare(String(b.tenLop)));
          const overQuotaKeySet = new Set(overQuotaAlerts.map(g => g.key));

          // Lọc danh sách vinh danh cấp lớp
          const classFilteredStudents = honoredStudents.filter(item => {
            if (item.namHoc && item.namHoc !== selectedAcademicYear) return false;
            if (userRole === 'chidoan' && currentClass) {
              if (item.lopId !== currentClass.id) return false;
            } else if (userRole === 'admin' && adminSelectedClassHonored !== 'all') {
              if (item.lopId !== parseInt(adminSelectedClassHonored)) return false;
            }
            if (onlyOverQuotaFilter && !overQuotaKeySet.has(`${item.lopId}_${item.thang}_${item.danhMuc || 'toan_dien'}`)) return false;
            if (honoredMonthFilter !== 'all' && String(item.thang) !== honoredMonthFilter) return false;
            if (honoredCategoryFilter !== 'all' && item.danhMuc !== honoredCategoryFilter) return false;
            if (honoredSearch) {
              const s = honoredSearch.toLowerCase();
              return item.hoTen.toLowerCase().includes(s) || item.tenLop.toLowerCase().includes(s) || (item.thanhTich || '').toLowerCase().includes(s);
            }
            return true;
          });

          // Lọc danh sách đề xuất cấp trường
          const filteredSchoolRankings = schoolHonoredRankings.filter(item => {
            if (honoredGradeFilter !== 'all' && String(item.khoi) !== honoredGradeFilter) return false;
            if (schoolApprovalFilter !== 'all' && item.approvalStatus !== schoolApprovalFilter) return false;
            if (honoredSearch) {
              const s = honoredSearch.toLowerCase();
              return item.hoTen.toLowerCase().includes(s) || item.tenLop.toLowerCase().includes(s);
            }
            return true;
          });

          const totalHonoredInSchool = honoredStudents.length;
          const qualifiedSchoolCount = schoolHonoredRankings.filter(s => s.recognitionsCount >= 2).length;

          return (
            <div style={{ marginBottom: '35px' }}>
              
              {/* HEADER PHÂN HỆ VINH DANH HỌC SINH TIÊU BIỂU */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '18px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ background: '#f59e0b', color: '#000', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                        🌟 PHONG TRÀO THI ĐUA HỌC SINH
                      </span>
                      <h2 style={{ margin: 0, color: '#005baa', fontSize: '22px' }}>
                        VINH DANH HỌC SINH TIÊU BIỂU & ĐỀ CỬ KHEN THƯỞNG
                      </h2>
                    </div>
                    <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '13px' }}>
                      Chi đoàn bình chọn định kỳ hàng tháng cho 5 hạng mục tiêu biểu; hệ thống tự động tổng hợp số lượt vinh danh để đề xuất danh hiệu Học sinh tiêu biểu cấp trường.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenHonoredModal()}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                    >
                      <span>➕</span> Nộp Hồ Sơ Vinh Danh Cấp Lớp
                    </button>
                    <button
                      type="button"
                      onClick={() => exportHonoredStudentsToExcel(filteredSchoolRankings)}
                      style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(2,132,199,0.3)' }}
                      title="Xuất danh sách học sinh tiêu biểu đề xuất cấp trường ra file Excel"
                    >
                      <span>📥</span> Xuất Excel Đề Xuất
                    </button>
                  </div>
                </div>

                {/* THANH ĐIỀU HƯỚNG 4 PHÂN HỆ NGHIỆP VỤ DẠNG LƯỚI TRỰC QUAN 100% (KHÔNG CUỘN NGANG) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setNominateSubTab('class_monthly')}
                    style={{ padding: '12px 14px', borderRadius: '8px', border: nominateSubTab === 'class_monthly' ? '2px solid #005baa' : '1px solid #cbd5e1', background: nominateSubTab === 'class_monthly' ? '#eff6ff' : '#fff', color: nominateSubTab === 'class_monthly' ? '#005baa' : '#334155', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: nominateSubTab === 'class_monthly' ? '0 2px 6px rgba(0,91,170,0.15)' : 'none' }}
                  >
                    <span style={{ fontSize: '22px' }}>🌟</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>01. Vinh Danh Tiêu Biểu Tháng</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Cấp Chi đoàn hàng tháng ({honoredStudents.filter(s => !s.namHoc || s.namHoc === selectedAcademicYear).length} lượt)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNominateSubTab('school_ranking')}
                    style={{ padding: '12px 14px', borderRadius: '8px', border: nominateSubTab === 'school_ranking' ? '2px solid #005baa' : '1px solid #cbd5e1', background: nominateSubTab === 'school_ranking' ? '#eff6ff' : '#fff', color: nominateSubTab === 'school_ranking' ? '#005baa' : '#334155', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: nominateSubTab === 'school_ranking' ? '0 2px 6px rgba(0,91,170,0.15)' : 'none' }}
                  >
                    <span style={{ fontSize: '22px' }}>🏆</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>02. Bảng Vàng & Đề Xuất Trường</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Tổng hợp toàn trường ({schoolHonoredRankings.length} học sinh)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNominateSubTab('hs3tot')}
                    style={{ padding: '12px 14px', borderRadius: '8px', border: nominateSubTab === 'hs3tot' ? '2px solid #005baa' : '1px solid #cbd5e1', background: nominateSubTab === 'hs3tot' ? '#eff6ff' : '#fff', color: nominateSubTab === 'hs3tot' ? '#005baa' : '#334155', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: nominateSubTab === 'hs3tot' ? '0 2px 6px rgba(0,91,170,0.15)' : 'none' }}
                  >
                    <span style={{ fontSize: '22px' }}>🎖️</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>03. Đề Cử "Học Sinh 3 Tốt"</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Đạo đức, học tập & thể lực ({hs3totList.filter(item => !item.namHoc || item.namHoc === selectedAcademicYear).length} hồ sơ)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNominateSubTab('khen_thuong')}
                    style={{ padding: '12px 14px', borderRadius: '8px', border: nominateSubTab === 'khen_thuong' ? '2px solid #b91c1c' : '1.5px solid #fca5a5', background: nominateSubTab === 'khen_thuong' ? '#fef2f2' : '#fff', color: nominateSubTab === 'khen_thuong' ? '#b91c1c' : '#991b1b', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: nominateSubTab === 'khen_thuong' ? '0 2px 6px rgba(185,28,28,0.2)' : 'none' }}
                  >
                    <span style={{ fontSize: '22px' }}>🚩</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>04. Nhận Thức Đảng & ĐV Ưu Tú</div>
                      <div style={{ fontSize: '11px', color: '#dc2626' }}>Phát triển Đảng & Đoàn viên ưu tú</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNominateSubTab('campaigns')}
                    style={{ padding: '12px 14px', borderRadius: '8px', border: nominateSubTab === 'campaigns' ? '2px solid #7c3aed' : '1.5px solid #ddd6fe', background: nominateSubTab === 'campaigns' ? '#f5f3ff' : '#fff', color: nominateSubTab === 'campaigns' ? '#6d28d9' : '#5b21b6', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: nominateSubTab === 'campaigns' ? '0 2px 6px rgba(124,58,237,0.2)' : 'none' }}
                  >
                    <span style={{ fontSize: '22px' }}>📋</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>05. Đợt Đề Cử & Nộp Danh Sách</div>
                      <div style={{ fontSize: '11px', color: '#7c3aed' }}>Cảm tình Đoàn, Quà Tết, Học bổng ({(nominationCampaigns || []).filter(c => !c.namHoc || c.namHoc === selectedAcademicYear).length} đợt)</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* PHÂN HỆ 1: VINH DANH HỌC SINH TIÊU BIỂU CẤP LỚP HÀNG THÁNG */}
              {nominateSubTab === 'class_monthly' && (
                <div>
                  {/* Banner hướng dẫn linh hoạt các tháng & định mức */}
                  <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '14px 18px', marginBottom: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>📅</span>
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#166534', fontSize: '14px' }}>
                          CƠ CHẾ VINH DANH ĐỊNH KỲ & ĐỊNH MỨC ĐỀ XUẤT (TỐI ĐA {honoredConfig?.maxPerClassPerMonth || 1} EM/NỘI DUNG/LỚP/THÁNG)
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#15803d', marginTop: '2px' }}>
                          Mỗi Chi đoàn đề xuất tối đa <strong>{honoredConfig?.maxPerClassPerMonth || 1} học sinh / nội dung vinh danh / tháng</strong>. Học sinh đạt từ <strong>{honoredConfig?.minMonthsStandard || 2} tháng</strong> trở lên được đưa vào danh sách xét duyệt cấp trường.
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenHonoredModal()}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                    >
                      ➕ Thêm Học Sinh Vinh Danh
                    </button>
                  </div>

                  {userRole === 'admin' && handleSaveHonoredConfig && (() => {
                    const cfg = honoredCfgDraft || honoredConfig || { maxPerClassPerMonth: 1, minMonthsStandard: 2, minMonthsExcellent: 3 };
                    return (
                      <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '12.5px', color: '#92400e' }}>
                          <span style={{ fontWeight: 'bold' }}>⚙️ Tiêu chí & Định mức:</span>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <span>Tối đa/nội dung/lớp/tháng:</span>
                            <input
                              type="number"
                              min="1"
                              max="10"
                              value={cfg.maxPerClassPerMonth}
                              onChange={(e) => setHonoredCfgDraft({ ...cfg, maxPerClassPerMonth: parseInt(e.target.value, 10) || 1 })}
                              style={{ width: '52px', padding: '4px 6px', borderRadius: '4px', border: '1px solid #f59e0b', textAlign: 'center', fontWeight: 'bold' }}
                            />
                            <span>em</span>
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <span>Ngưỡng đề xuất trường:</span>
                            <input
                              type="number"
                              min="1"
                              max="9"
                              value={cfg.minMonthsStandard}
                              onChange={(e) => setHonoredCfgDraft({ ...cfg, minMonthsStandard: parseInt(e.target.value, 10) || 2 })}
                              style={{ width: '52px', padding: '4px 6px', borderRadius: '4px', border: '1px solid #f59e0b', textAlign: 'center', fontWeight: 'bold' }}
                            />
                            <span>tháng</span>
                          </label>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <span>Ngưỡng Xuất sắc:</span>
                            <input
                              type="number"
                              min="2"
                              max="9"
                              value={cfg.minMonthsExcellent}
                              onChange={(e) => setHonoredCfgDraft({ ...cfg, minMonthsExcellent: parseInt(e.target.value, 10) || 3 })}
                              style={{ width: '52px', padding: '4px 6px', borderRadius: '4px', border: '1px solid #f59e0b', textAlign: 'center', fontWeight: 'bold' }}
                            />
                            <span>tháng</span>
                          </label>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {honoredCfgMsg && <span style={{ fontSize: '12px', color: '#15803d', fontWeight: 'bold' }}>{honoredCfgMsg}</span>}
                          <button
                            type="button"
                            onClick={() => {
                              handleSaveHonoredConfig(cfg);
                              setHonoredCfgDraft(null);
                              setHonoredCfgMsg('✓ Đã lưu & đồng bộ!');
                              setTimeout(() => setHonoredCfgMsg(''), 3000);
                            }}
                            style={{ background: '#d97706', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                          >
                            💾 Lưu Tiêu Chí
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Dải cảnh báo & Bộ lọc phát hiện lớp–tháng vượt định mức */}
                  {overQuotaAlerts.length > 0 && (
                    <div style={{ background: onlyOverQuotaFilter ? '#fef2f2' : '#fff7ed', border: `1.5px solid ${onlyOverQuotaFilter ? '#ef4444' : '#fb923c'}`, borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div style={{ flex: 1, minWidth: '240px' }}>
                        <div style={{ fontWeight: 'bold', color: '#b91c1c', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>⚠️</span>
                          {userRole === 'chidoan'
                            ? `Chi đoàn ${currentClass?.ten_lop || ''} đang có ${overQuotaAlerts.length} mục vượt định mức (> ${maxQuotaLimit} em/nội dung/tháng)!`
                            : `Phát hiện ${overQuotaAlerts.length} lượt Lớp–Tháng–Nội dung đang vượt định mức (> ${maxQuotaLimit} em/nội dung/lớp/tháng):`}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                          {overQuotaAlerts.slice(0, 12).map(al => (
                            <button
                              key={al.key}
                              type="button"
                              onClick={() => {
                                if (userRole === 'admin') setAdminSelectedClassHonored(String(al.lopId));
                                setHonoredMonthFilter(String(al.thang));
                                setHonoredCategoryFilter(al.danhMuc);
                                setOnlyOverQuotaFilter(true);
                              }}
                              style={{ background: '#fff', border: '1px solid #fca5a5', color: '#991b1b', padding: '2px 8px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                              title="Nhấp để xem và xóa bớt hồ sơ thừa của nội dung–lớp–tháng này"
                            >
                              {al.tenLop} • T{al.thang} • {al.catTen} ({al.count}/{maxQuotaLimit})
                            </button>
                          ))}
                          {overQuotaAlerts.length > 12 && (
                            <span style={{ fontSize: '11.5px', color: '#9a3412', fontWeight: 'bold', alignSelf: 'center' }}>
                              +{overQuotaAlerts.length - 12} lượt khác...
                            </span>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (!onlyOverQuotaFilter) {
                              if (userRole === 'admin') setAdminSelectedClassHonored('all');
                              setHonoredMonthFilter('all');
                              setHonoredCategoryFilter('all');
                            }
                            setOnlyOverQuotaFilter(!onlyOverQuotaFilter);
                          }}
                          style={{
                            background: onlyOverQuotaFilter ? '#dc2626' : '#fff',
                            color: onlyOverQuotaFilter ? '#fff' : '#b91c1c',
                            border: '1.5px solid #dc2626',
                            padding: '7px 14px',
                            borderRadius: '6px',
                            fontWeight: 'bold',
                            fontSize: '12.5px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {onlyOverQuotaFilter ? '✕ Đang lọc vượt định mức (Bấm để xem tất cả)' : `🔍 Lọc Mục Vượt Định Mức (${overQuotaAlerts.length})`}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Thanh bộ lọc tháng & Hạng mục & Chọn Chi đoàn */}
                  <div style={{ background: '#fff', borderRadius: '10px', padding: '16px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginBottom: '14px' }}>
                      {/* Chọn Chi đoàn đối với Admin */}
                      {userRole === 'admin' ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Chọn Chi đoàn:</label>
                          <select id="nct_nominatetab_select_1" name="nct_nominatetab_select_1"
                            value={adminSelectedClassHonored}
                            onChange={(e) => setAdminSelectedClassHonored(e.target.value)}
                            style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                          >
                            <option value="all">Toàn trường (Tất cả 58 Chi đoàn)</option>
                            <optgroup label="Khối 10">
                              {DEFAULT_CLASSES.filter(c => c.khoi === 10).map(c => (
                                <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop} (GVCN: {c.gv})</option>
                              ))}
                            </optgroup>
                            <optgroup label="Khối 11">
                              {DEFAULT_CLASSES.filter(c => c.khoi === 11).map(c => (
                                <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop} (GVCN: {c.gv})</option>
                              ))}
                            </optgroup>
                            <optgroup label="Khối 12">
                              {DEFAULT_CLASSES.filter(c => c.khoi === 12).map(c => (
                                <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop} (GVCN: {c.gv})</option>
                              ))}
                            </optgroup>
                          </select>
                        </div>
                      ) : (
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#005baa' }}>
                          Chi đoàn: <strong>{currentClass?.ten_lop}</strong> — GVCN: <strong>{currentClass?.gv}</strong>
                        </div>
                      )}

                      {/* Ô tìm kiếm */}
                      <input id="nct_nominatetab_input_2" name="nct_nominatetab_input_2"
                        type="text"
                        placeholder="🔍 Tìm theo tên học sinh, thành tích..."
                        value={honoredSearch}
                        onChange={(e) => setHonoredSearch(e.target.value)}
                        style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', width: '260px' }}
                      />
                    </div>

                    {/* Bộ lọc tháng */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', marginRight: '6px' }}>Tháng vinh danh:</span>
                      <button
                        type="button"
                        onClick={() => setHonoredMonthFilter('all')}
                        style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', background: honoredMonthFilter === 'all' ? '#005baa' : '#f8fafc', color: honoredMonthFilter === 'all' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Tất cả
                      </button>
                      {[9, 10, 11, 12, 1, 2, 3, 4, 5].map(m => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setHonoredMonthFilter(String(m))}
                          style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', background: honoredMonthFilter === String(m) ? '#005baa' : '#f8fafc', color: honoredMonthFilter === String(m) ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                          Tháng {m}
                        </button>
                      ))}
                    </div>

                    {/* Bộ lọc 5 Hạng mục */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', marginRight: '6px' }}>Hạng mục:</span>
                      <button
                        type="button"
                        onClick={() => setHonoredCategoryFilter('all')}
                        style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', background: honoredCategoryFilter === 'all' ? '#0284c7' : '#f8fafc', color: honoredCategoryFilter === 'all' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Tất cả (5 danh mục)
                      </button>
                      {HONORED_CATEGORIES.map(cat => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setHonoredCategoryFilter(cat.id)}
                          style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', background: honoredCategoryFilter === cat.id ? cat.mau : '#f8fafc', color: honoredCategoryFilter === cat.id ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <span>{cat.icon}</span> {cat.ten}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bảng danh sách vinh danh cấp lớp */}
                  <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '15px' }}>
                        DANH SÁCH HỌC SINH ĐƯỢC VINH DANH ({classFilteredStudents.length} LƯỢT)
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Hiển thị theo tháng & tiêu chuẩn bình xét của Chi đoàn
                      </div>
                    </div>

                    {classFilteredStudents.length === 0 ? (
                      <div style={{ padding: '36px', textAlign: 'center', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                        <div style={{ fontSize: '36px', marginBottom: '8px' }}>🌟</div>
                        <div style={{ fontWeight: 'bold', color: '#475569', fontSize: '15px', marginBottom: '4px' }}>
                          Chưa có hồ sơ vinh danh nào phù hợp với bộ lọc!
                        </div>
                        <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 14px' }}>
                          Chi đoàn hãy bình chọn và nộp hồ sơ vinh danh học sinh tiêu biểu hàng tháng để kịp thời ghi nhận thành tích của các bạn.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleOpenHonoredModal()}
                          style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                        >
                          ➕ Nộp Hồ Sơ Vinh Danh Ngay
                        </button>
                      </div>
                    ) : (
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '10px 8px', width: '45px', textAlign: 'center' }}>STT</th>
                            <th style={{ padding: '10px', width: '85px', textAlign: 'center' }}>Tháng</th>
                            <th style={{ padding: '10px', width: '80px' }}>Chi đoàn</th>
                            <th style={{ padding: '10px', minWidth: '160px' }}>Học sinh vinh danh</th>
                            <th style={{ padding: '10px', width: '190px' }}>Hạng mục tiêu biểu</th>
                            <th style={{ padding: '10px' }}>Tóm tắt thành tích nổi bật</th>
                            <th style={{ padding: '10px', width: '80px', textAlign: 'center' }}>Thao tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          {classFilteredStudents.map((item, idx) => {
                            const cat = HONORED_CATEGORIES.find(c => c.id === item.danhMuc) || HONORED_CATEGORIES[0];
                            return (
                              <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                                <td style={{ padding: '10px 8px', textAlign: 'center', color: '#64748b', fontWeight: 'bold' }}>
                                  {idx + 1}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '3px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #bfdbfe' }}>
                                    Tháng {item.thang}
                                  </span>
                                </td>
                                <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>
                                  <div>{item.tenLop}</div>
                                  {overQuotaKeySet.has(`${item.lopId}_${item.thang}_${item.danhMuc || 'toan_dien'}`) && (
                                    <span style={{ display: 'inline-block', marginTop: '2px', background: '#fee2e2', color: '#b91c1c', padding: '1px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>
                                      ⚠️ Dư ({quotaCountMap[`${item.lopId}_${item.thang}_${item.danhMuc || 'toan_dien'}`]?.count}/{maxQuotaLimit})
                                    </span>
                                  )}
                                </td>
                                <td style={{ padding: '10px' }}>
                                  <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '14px' }}>
                                    {item.hoTen}
                                  </div>
                                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                    {item.gioiTinh} • Sinh: {item.ngaySinh || '—'}
                                  </div>
                                  <div style={{ fontSize: '11px', color: item.ngayVaoDoan ? '#15803d' : '#94a3b8', marginTop: '1px' }}>
                                    {item.ngayVaoDoan ? `✓ Ngày vào Đoàn: ${item.ngayVaoDoan}` : '○ Chưa kết nạp Đoàn'}
                                  </div>
                                </td>
                                <td style={{ padding: '10px' }}>
                                  <span style={{ background: cat.bg, color: cat.mau, border: `1px solid ${cat.mau}40`, padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                    <span>{cat.icon}</span> {cat.ten}
                                  </span>
                                </td>
                                <td style={{ padding: '10px', color: '#334155', lineHeight: 1.5 }}>
                                  {item.thanhTich}
                                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
                                    Nộp ngày: {item.ngayNop || '—'}
                                  </div>
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenHonoredModal(item)}
                                      style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', color: '#0284c7', fontWeight: 'bold' }}
                                      title="Sửa hồ sơ vinh danh"
                                    >
                                      ✏️
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteHonoredStudent(item.id)}
                                      style={{ background: '#fee2e2', border: '1px solid #fecaca', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', color: '#dc2626', fontWeight: 'bold' }}
                                      title="Xóa hồ sơ"
                                    >
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 2: BẢNG VÀNG & ĐỀ XUẤT HỌC SINH TIÊU BIỂU CẤP TRƯỜNG */}
              {nominateSubTab === 'school_ranking' && (
                <div>
                  {/* Banner tiêu chuẩn đề xuất cấp trường */}
                  <div style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fefce8 100%)', border: '1.5px solid #f59e0b', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>🏆</span> TIÊU CHUẨN XÉT CHỌN & PHÊ DUYỆT HỌC SINH TIÊU BIỂU CẤP TRƯỜNG
                      </div>
                      <div style={{ fontSize: '13px', color: '#78350f', marginTop: '4px', lineHeight: 1.55, maxWidth: '780px' }}>
                        • <strong>Định mức cấp lớp:</strong> Mỗi Chi đoàn bình chọn tối đa <strong>{honoredConfig?.maxPerClassPerMonth || 1} học sinh / nội dung vinh danh / tháng</strong> (không vi phạm nề nếp).
                        <br />
                        • <strong>Ngưỡng đề xuất cấp trường:</strong> Đạt vinh danh cấp lớp từ <strong>{honoredConfig?.minMonthsStandard || 2} tháng trở lên</strong> (từ <strong>{honoredConfig?.minMonthsExcellent || 3} tháng</strong>: mức <em>Xuất sắc</em>).
                        <br />
                        • <strong>Phê duyệt chính thức:</strong> Thường trực Đoàn trường thẩm định và bấm duyệt từng hồ sơ trước khi xuất báo cáo trình BGH.
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      {userRole === 'admin' && handleBulkApproveSchoolHonored && schoolHonoredRankings.some(s => s.isQualifiedSchool && s.approvalStatus === 'cho_duyet') && (
                        <button
                          type="button"
                          onClick={() => {
                            const pendingList = schoolHonoredRankings.filter(s => s.isQualifiedSchool && s.approvalStatus === 'cho_duyet');
                            if (window.confirm(`Xác nhận duyệt cấp trường cho ${pendingList.length} học sinh đạt chuẩn đang chờ duyệt?`)) {
                              handleBulkApproveSchoolHonored(pendingList);
                            }
                          }}
                          style={{ background: '#005baa', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                          <span>✓</span> Duyệt Nhanh Đạt Chuẩn ({schoolHonoredRankings.filter(s => s.isQualifiedSchool && s.approvalStatus === 'cho_duyet').length})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => exportHonoredStudentsToExcel(filteredSchoolRankings)}
                        style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                      >
                        <span>📥</span> Tải Báo Cáo Excel Đề Xuất
                      </button>
                    </div>
                  </div>

                  {/* Thanh bộ lọc theo khối & tìm kiếm */}
                  <div style={{ background: '#fff', borderRadius: '10px', padding: '14px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: '20px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155', marginRight: '6px' }}>Lọc theo khối:</span>
                      <button
                        type="button"
                        onClick={() => setHonoredGradeFilter('all')}
                        style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: honoredGradeFilter === 'all' ? '#005baa' : '#fff', color: honoredGradeFilter === 'all' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        Toàn trường ({schoolHonoredRankings.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setHonoredGradeFilter('10')}
                        style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: honoredGradeFilter === '10' ? '#005baa' : '#fff', color: honoredGradeFilter === '10' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        Khối 10
                      </button>
                      <button
                        type="button"
                        onClick={() => setHonoredGradeFilter('11')}
                        style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: honoredGradeFilter === '11' ? '#005baa' : '#fff', color: honoredGradeFilter === '11' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        Khối 11
                      </button>
                      <button
                        type="button"
                        onClick={() => setHonoredGradeFilter('12')}
                        style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: honoredGradeFilter === '12' ? '#005baa' : '#fff', color: honoredGradeFilter === '12' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        Khối 12
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <select
                        value={schoolApprovalFilter}
                        onChange={(e) => setSchoolApprovalFilter(e.target.value)}
                        style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff', fontWeight: 'bold', color: '#334155' }}
                      >
                        <option value="all">Tất cả trạng thái duyệt</option>
                        <option value="cho_duyet">⏳ Chờ duyệt cấp trường</option>
                        <option value="da_duyet">✓ Đã duyệt cấp trường</option>
                        <option value="khong_dat">✕ Không đạt</option>
                        <option value="chua_dat_chuan">— Chưa đủ số tháng</option>
                      </select>
                      <input id="nct_nominatetab_input_3" name="nct_nominatetab_input_3"
                        type="text"
                        placeholder="🔍 Tìm tên học sinh, lớp..."
                        value={honoredSearch}
                        onChange={(e) => setHonoredSearch(e.target.value)}
                        style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', width: '220px' }}
                      />
                    </div>
                  </div>

                  {/* Bảng xếp hạng đề xuất toàn trường */}
                  <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '16px' }}>
                        BẢNG TỔNG HỢP XẾP HẠNG & ĐỀ XUẤT DANH HIỆU CẤP TRƯỜNG ({filteredSchoolRankings.length} HỌC SINH)
                      </div>
                      <div style={{ fontSize: '12px', color: '#16a34a', fontWeight: 'bold' }}>
                        ★ Có {qualifiedSchoolCount} học sinh đạt chuẩn đề xuất cấp trường
                      </div>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '10px 8px', width: '50px', textAlign: 'center' }}>Hạng</th>
                          <th style={{ padding: '10px', minWidth: '160px' }}>Họ và tên học sinh</th>
                          <th style={{ padding: '10px', width: '80px' }}>Chi đoàn</th>
                          <th style={{ padding: '10px', width: '70px' }}>Khối</th>
                          <th style={{ padding: '10px', width: '100px', textAlign: 'center' }}>Số lượt vinh danh</th>
                          <th style={{ padding: '10px', minWidth: '150px' }}>Các tháng đạt danh hiệu</th>
                          <th style={{ padding: '10px', minWidth: '180px' }}>Hạng mục đã đạt</th>
                          <th style={{ padding: '10px', width: '180px', textAlign: 'center' }}>Mức đề xuất cấp trường</th>
                          <th style={{ padding: '10px', width: '175px', textAlign: 'center' }}>Thẩm định cấp trường</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSchoolRankings.map((item, idx) => (
                          <tr key={item.key} style={{ borderBottom: '1px solid #f1f5f9', background: idx < 3 ? '#fffbeb' : (idx % 2 === 0 ? '#fff' : '#fafafa') }}>
                            <td style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', color: idx < 3 ? '#d97706' : '#64748b' }}>
                              {idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : idx + 1}
                            </td>
                            <td style={{ padding: '12px 10px' }}>
                              <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '14px' }}>
                                {item.hoTen}
                              </div>
                              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                {item.gioiTinh} • Sinh: {item.ngaySinh || '—'} • {item.ngayVaoDoan ? `Đoàn viên (${item.ngayVaoDoan})` : 'Học sinh'}
                              </div>
                            </td>
                            <td style={{ padding: '12px 10px', fontWeight: 'bold', color: '#1e293b' }}>
                              {item.tenLop}
                            </td>
                            <td style={{ padding: '12px 10px' }}>
                              Khối {item.khoi}
                            </td>
                            <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                              <span style={{ background: item.recognitionsCount >= 3 ? '#fef3c7' : '#eff6ff', color: item.recognitionsCount >= 3 ? '#b45309' : '#1d4ed8', border: item.recognitionsCount >= 3 ? '1px solid #f59e0b' : '1px solid #bfdbfe', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold', fontSize: '13px' }}>
                                {item.recognitionsCount} tháng
                              </span>
                            </td>
                            <td style={{ padding: '12px 10px' }}>
                              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                {item.months.sort((a,b) => a-b).map(m => (
                                  <span key={m} style={{ background: '#f1f5f9', color: '#334155', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>
                                    Tháng {m}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td style={{ padding: '12px 10px' }}>
                              <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
                                {item.categories.join(' • ')}
                              </div>
                            </td>
                            <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                              <span style={{ background: item.badgeBg, color: item.badgeColor, border: `1px solid ${item.badgeColor}40`, padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                {item.deXuatCapTruong}
                              </span>
                            </td>
                            <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                              {item.approvalStatus === 'da_duyet' && (
                                <div style={{ marginBottom: userRole === 'admin' ? '5px' : '0' }}>
                                  <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                    ✓ Đã duyệt cấp trường
                                  </span>
                                </div>
                              )}
                              {item.approvalStatus === 'khong_dat' && (
                                <div style={{ marginBottom: userRole === 'admin' ? '5px' : '0' }}>
                                  <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                    ✕ Không đạt
                                  </span>
                                  {item.approvalNote && <div style={{ fontSize: '10.5px', color: '#b91c1c', marginTop: '2px' }}>{item.approvalNote}</div>}
                                </div>
                              )}
                              {item.approvalStatus === 'cho_duyet' && (
                                <div style={{ marginBottom: userRole === 'admin' ? '5px' : '0' }}>
                                  <span style={{ background: '#fef3c7', color: '#b45309', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                    ⏳ Chờ duyệt cấp trường
                                  </span>
                                </div>
                              )}
                              {item.approvalStatus === 'chua_dat_chuan' && (
                                <span style={{ color: '#94a3b8', fontSize: '11.5px' }}>— Chưa đủ tháng</span>
                              )}
                              {userRole === 'admin' && handleAuditSchoolHonored && item.isQualifiedSchool && (
                                <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', marginTop: '4px' }}>
                                  {item.approvalStatus !== 'da_duyet' && (
                                    <button
                                      type="button"
                                      onClick={() => handleAuditSchoolHonored(item.key, 'da_duyet', item.deXuatCapTruong)}
                                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      ✓ Duyệt
                                    </button>
                                  )}
                                  {item.approvalStatus !== 'khong_dat' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const reason = window.prompt(`Nhập lý do không duyệt đề xuất cấp trường cho ${item.hoTen} (${item.tenLop}):`, 'Chưa đảm bảo tiêu chí nề nếp');
                                        if (reason !== null) handleAuditSchoolHonored(item.key, 'khong_dat', reason.trim());
                                      }}
                                      style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      ✕ Loại
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 3: ĐỀ CỬ DANH HIỆU KHEN THƯỞNG KHÁC */}
              
              {/* PHÂN HỆ 3: ĐỀ CỬ & THẨM ĐỊNH HỌC SINH 3 TỐT CẤP TRƯỜNG */}
              {nominateSubTab === 'hs3tot' && (() => {
                const yearApps = hs3totList.filter(item => !item.namHoc || item.namHoc === selectedAcademicYear);
                
                // Lọc theo lớp, khối, trạng thái và từ khóa
                const filteredApps = yearApps.filter(item => {
                  if (userRole === 'chidoan' && currentClass && item.lopId !== currentClass.id) return false;
                  if (hs3totFilterGrade !== 'all' && String(item.khoi) !== hs3totFilterGrade) return false;
                  if (hs3totFilterStatus !== 'all' && item.trangThai !== hs3totFilterStatus) return false;
                  if (hs3totSearch) {
                    const s = hs3totSearch.toLowerCase();
                    return item.hoTen.toLowerCase().includes(s) || item.tenLop.toLowerCase().includes(s) || (item.giaiHocTap || '').toLowerCase().includes(s) || (item.giaiCuocThi || '').toLowerCase().includes(s);
                  }
                  return true;
                });

                const totalApps = yearApps.length;
                const autoPassCount = yearApps.filter(a => checkHs3totEligibility(a).isEligible).length;
                const approvedCount = yearApps.filter(a => a.trangThai === 'da_duyet').length;
                const pendingCount = yearApps.filter(a => a.trangThai === 'cho_tham_dinh' || a.trangThai === 'yeu_cau_bo_sung').length;

                return (
                  <div>
                    {/* BANNER GIỚI THIỆU QUY CHẾ HỌC SINH 3 TỐT CẤP TRƯỜNG */}
                    <div style={{ background: 'linear-gradient(135deg, #005baa 0%, #0284c7 100%)', color: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '22px', boxShadow: '0 4px 15px rgba(0,91,170,0.18)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
                        <div>
                          <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.8px', opacity: 0.9 }}>
                            ĐOÀN TRƯỜNG THPT NGUYỄN CÔNG TRỨ — NĂM HỌC {selectedAcademicYear}
                          </div>
                          <h2 style={{ margin: '6px 0 8px', fontSize: '22px', fontWeight: '800' }}>
                            QUY TRÌNH XÉT CHỌN & THẨM ĐỊNH DANH HIỆU "HỌC SINH 3 TỐT" CẤP TRƯỜNG
                          </h2>
                          <p style={{ margin: 0, fontSize: '13.5px', opacity: 0.95, maxWidth: '850px', lineHeight: 1.5 }}>
                            Căn cứ Tiêu chuẩn cụ thể do Đoàn trường ban hành: Xét chọn học sinh tiêu biểu toàn diện trên 3 trụ cột <strong>Đạo đức tốt</strong> — <strong>Học tập tốt</strong> — <strong>Thể lực tốt</strong>. Học sinh được công nhận cấp trường sẽ được tự động cộng <strong>+0.5 điểm vào Tiêu chí VI.2</strong> (Phường +1.0đ, TP +1.5đ, TW +3.0đ) của Chi đoàn.
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={handleExportHs3totExcel}
                            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                          >
                            <span>📥</span> Xuất Danh Sách Excel ({yearApps.length})
                          </button>
                        </div>
                      </div>

                      {/* Tóm tắt 3 nhóm tiêu chuẩn */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '14px', marginTop: '20px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.12)', padding: '12px 14px', borderRadius: '8px', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                          <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '4px' }}>🌟 2.1. Đạo Đức Tốt</div>
                          <div style={{ fontSize: '12px', opacity: 0.9, lineHeight: 1.4 }}>
                            • Hạnh kiểm Tốt, ĐV Hoàn thành xuất sắc NV.<br />
                            • Không vi phạm nội quy/pháp luật.<br />
                            • Đạt giải cá nhân cuộc thi nhận thức/Đoàn/Bác Hồ/Lịch sử cấp trường trở lên.<br />
                            • +01 Tiêu chí tình nguyện hoặc thanh niên tiên tiến.
                          </div>
                        </div>

                        <div style={{ background: 'rgba(255,255,255,0.12)', padding: '12px 14px', borderRadius: '8px', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                          <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '4px' }}>📚 2.2. Học Tập Tốt</div>
                          <div style={{ fontSize: '12px', opacity: 0.9, lineHeight: 1.4 }}>
                            • Học lực cả năm đạt loại Tốt.<br />
                            • <strong>ĐTB Toán, Ngữ văn, Ngoại ngữ đều ≥ 8.0</strong>.<br />
                            • +01 Tiêu chí: Đạt giải HSG cấp Thành phố trở lên <em>HOẶC</em> giải Cuộc thi KHKT cấp trường trở lên.
                          </div>
                        </div>

                        <div style={{ background: 'rgba(255,255,255,0.12)', padding: '12px 14px', borderRadius: '8px', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                          <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '4px' }}>🏃 2.3. Thể Lực Tốt</div>
                          <div style={{ fontSize: '12px', opacity: 0.9, lineHeight: 1.4 }}>
                            • Đánh giá đạt yêu cầu về Thể lực.<br />
                            • +01 Tiêu chí: Đạt danh hiệu <em>"Thanh niên khỏe"</em> cấp trường trở lên <em>HOẶC</em> đạt giải cá nhân (Nhất/Nhì/Ba) thể thao phong trào cấp trường trở lên.
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* BANNER THỜI GIAN NHẬN HỒ SƠ & CẤU HÌNH ADMIN + TIẾN ĐỘ MỤC II.1 */}
                    {(() => {
                      const nowTs = Date.now();
                      const startTs = hs3totConfig?.moNhanHoSo ? new Date(hs3totConfig.moNhanHoSo).getTime() : null;
                      const endTs = hs3totConfig?.hanChotNopHoSo ? new Date(hs3totConfig.hanChotNopHoSo).getTime() : null;
                      const isLocked = Boolean(hs3totConfig?.khoaNopHoSo);
                      const isBeforeStart = startTs && !isNaN(startTs) && nowTs < startTs;
                      const isPastEnd = endTs && !isNaN(endTs) && nowTs > endTs;
                      const isOpenForClass = !isLocked && !isBeforeStart && !isPastEnd;

                      const cfg = hs3totCfgDraft || hs3totConfig || { moNhanHoSo: '', hanChotNopHoSo: '', khoaNopHoSo: false, tinhTuDongII1: true, diemDangKyMax: 2.0, diemHoSoMax: 2.0, yeuCauToiThieuDeCu: 1 };

                      // Thống kê tiến độ 58 lớp
                      let classesRegisteredCount = 0;
                      let totalDvRegistered = 0;
                      let totalDvSchool = 0;
                      let classesWithNomineeCount = 0;
                      DEFAULT_CLASSES.forEach(c => {
                        const st = getIi1Hs3TotStats ? getIi1Hs3TotStats(c.id) : { hasReg: false, soDangKy: 0, tongDoanVien: 45, nominatedCount: 0 };
                        totalDvSchool += st.tongDoanVien || 0;
                        if (st.hasReg) {
                          classesRegisteredCount += 1;
                          totalDvRegistered += st.soDangKy || 0;
                        }
                        if (st.nominatedCount > 0) classesWithNomineeCount += 1;
                      });

                      const targetRegLopId = (userRole === 'chidoan' && currentClass) ? String(currentClass.id) : (hs3totRegForm.lopId || '1');
                      const existingClsReg = (hs3totClassRegs && hs3totClassRegs[targetRegLopId]) || null;
                      const targetClsStats = getIi1Hs3TotStats ? getIi1Hs3TotStats(targetRegLopId) : { tongDoanVien: 45, soDangKy: 0, regPct: 0, regScore: 0, nominatedCount: 0, eligibleCount: 0, approvedCount: 0, profileScore: 0, totalScore: 0, minReq: 1 };
                      const curSoDangKy = hs3totRegForm.soDangKy !== '' ? hs3totRegForm.soDangKy : (existingClsReg ? String(existingClsReg.soDangKy) : '');
                      const curLinkKh = hs3totRegForm.linkKeHoach !== '' ? hs3totRegForm.linkKeHoach : (existingClsReg?.linkKeHoach || '');

                      return (
                        <div style={{ marginBottom: '20px' }}>
                          {/* Dải trạng thái thời gian nhận hồ sơ */}
                          <div style={{
                            background: isOpenForClass ? '#f0fdf4' : '#fef2f2',
                            border: `1.5px solid ${isOpenForClass ? '#86efac' : '#fca5a5'}`,
                            borderRadius: '10px',
                            padding: '12px 16px',
                            marginBottom: '14px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '10px'
                          }}>
                            <div style={{ fontSize: '13px', color: isOpenForClass ? '#166534' : '#991b1b' }}>
                              <strong>
                                {isLocked
                                  ? '🔒 ĐÃ KHÓA NHẬN HỒ SƠ HỌC SINH 3 TỐT'
                                  : isBeforeStart
                                    ? '⏳ CHƯA ĐẾN THỜI GIAN NHẬN HỒ SƠ'
                                    : isPastEnd
                                      ? '⏰ ĐÃ HẾT HẠN NỘP HỒ SƠ HỌC SINH 3 TỐT'
                                      : '🟢 ĐANG MỞ NHẬN HỒ SƠ & KHAI BÁO TIẾN ĐỘ HỌC SINH 3 TỐT'}
                              </strong>
                              <div style={{ fontSize: '12px', marginTop: '3px', color: '#475569' }}>
                                {hs3totConfig?.moNhanHoSo ? `Mở từ: ${new Date(hs3totConfig.moNhanHoSo).toLocaleString('vi-VN')}` : 'Mở nhận: Tự do'}
                                {' • '}
                                {hs3totConfig?.hanChotNopHoSo ? `Hạn chót: ${new Date(hs3totConfig.hanChotNopHoSo).toLocaleString('vi-VN')}` : 'Chưa đặt hạn chót'}
                                {' • '}
                                Mục II.1 (4.0đ): <strong>{hs3totConfig?.diemDangKyMax ?? 2.0}đ</strong> tỷ lệ ĐV đăng ký + <strong>{hs3totConfig?.diemHoSoMax ?? 2.0}đ</strong> hồ sơ đề cử (tối thiểu {hs3totConfig?.yeuCauToiThieuDeCu || 1} HS/lớp)
                              </div>
                            </div>
                            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#0369a1', background: '#e0f2fe', padding: '5px 10px', borderRadius: '6px' }}>
                              📊 Toàn trường: {classesRegisteredCount}/58 lớp đã nhập SL ĐK • {classesWithNomineeCount}/58 lớp đã đề cử HS
                            </div>
                          </div>

                          {/* Khung Cấu hình Admin: Thời gian nhận hồ sơ & Quy tắc tính thi đua II.1 */}
                          {userRole === 'admin' && handleSaveHs3totConfig && (
                            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '14px 16px', marginBottom: '14px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                                <span style={{ fontWeight: 'bold', fontSize: '13px', color: '#92400e' }}>
                                  ⚙️ THIẾT LẬP THỜI GIAN NHẬN HỒ SƠ & TÍNH ĐIỂM THI ĐUA (MỤC II.1)
                                </span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  {hs3totCfgMsg && <span style={{ fontSize: '12px', color: '#15803d', fontWeight: 'bold' }}>{hs3totCfgMsg}</span>}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleSaveHs3totConfig(cfg);
                                      setHs3totCfgDraft(null);
                                      setHs3totCfgMsg('✓ Đã lưu & đồng bộ cấu hình!');
                                      setTimeout(() => setHs3totCfgMsg(''), 3000);
                                    }}
                                    style={{ background: '#d97706', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                                  >
                                    💾 Lưu Thiết Lập
                                  </button>
                                </div>
                              </div>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', fontSize: '12px', color: '#78350f' }}>
                                <div>
                                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '3px' }}>Bắt đầu nhận hồ sơ:</label>
                                  <input
                                    type="datetime-local"
                                    value={cfg.moNhanHoSo || ''}
                                    onChange={(e) => setHs3totCfgDraft({ ...cfg, moNhanHoSo: e.target.value })}
                                    style={{ width: '100%', padding: '5px 8px', borderRadius: '5px', border: '1px solid #f59e0b', boxSizing: 'border-box' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '3px' }}>Hạn chót nộp hồ sơ:</label>
                                  <input
                                    type="datetime-local"
                                    value={cfg.hanChotNopHoSo || ''}
                                    onChange={(e) => setHs3totCfgDraft({ ...cfg, hanChotNopHoSo: e.target.value })}
                                    style={{ width: '100%', padding: '5px 8px', borderRadius: '5px', border: '1px solid #f59e0b', boxSizing: 'border-box' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '3px' }}>Điểm tối đa SL ĐK / Hồ sơ:</label>
                                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                    <input
                                      type="number" step="0.5" min="0" max="4"
                                      value={cfg.diemDangKyMax ?? 2.0}
                                      onChange={(e) => setHs3totCfgDraft({ ...cfg, diemDangKyMax: parseFloat(e.target.value) || 0 })}
                                      style={{ width: '58px', padding: '5px', borderRadius: '5px', border: '1px solid #f59e0b', textAlign: 'center', fontWeight: 'bold' }}
                                    />
                                    <span>+</span>
                                    <input
                                      type="number" step="0.5" min="0" max="4"
                                      value={cfg.diemHoSoMax ?? 2.0}
                                      onChange={(e) => setHs3totCfgDraft({ ...cfg, diemHoSoMax: parseFloat(e.target.value) || 0 })}
                                      style={{ width: '58px', padding: '5px', borderRadius: '5px', border: '1px solid #f59e0b', textAlign: 'center', fontWeight: 'bold' }}
                                    />
                                    <span>đ</span>
                                  </div>
                                </div>
                                <div>
                                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '3px' }}>Số HS đề cử tối thiểu/lớp:</label>
                                  <input
                                    type="number" min="1" max="20"
                                    value={cfg.yeuCauToiThieuDeCu || 1}
                                    onChange={(e) => setHs3totCfgDraft({ ...cfg, yeuCauToiThieuDeCu: parseInt(e.target.value, 10) || 1 })}
                                    style={{ width: '70px', padding: '5px', borderRadius: '5px', border: '1px solid #f59e0b', textAlign: 'center', fontWeight: 'bold' }}
                                  />
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', marginTop: '10px', fontSize: '12px', color: '#78350f' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                  <input
                                    type="checkbox"
                                    checked={Boolean(cfg.khoaNopHoSo)}
                                    onChange={(e) => setHs3totCfgDraft({ ...cfg, khoaNopHoSo: e.target.checked })}
                                  />
                                  🔒 Khóa không cho Chi đoàn nộp/sửa thêm hồ sơ
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                  <input
                                    type="checkbox"
                                    checked={cfg.tinhTuDongII1 !== false}
                                    onChange={(e) => setHs3totCfgDraft({ ...cfg, tinhTuDongII1: e.target.checked })}
                                  />
                                  ⚡ Tự động tính & kết chuyển điểm Mục II.1 (4.0đ) vào Bảng thi đua
                                </label>
                              </div>
                            </div>
                          )}

                          {/* Khung Khai báo SL Đoàn viên đăng ký rèn luyện HS 3 tốt (Tính 2.0đ Mục II.1) & Nút xem Tiến độ 58 lớp */}
                          <div style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '14px 16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                              <div>
                                <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '13.5px' }}>
                                  📈 KHAI BÁO SỐ LƯỢNG ĐĂNG KÝ RÈN LUYỆN & TIẾN ĐỘ HOÀN THÀNH (MỤC II.1)
                                </div>
                                <div style={{ fontSize: '12px', color: '#64748b' }}>
                                  Ghi nhận SL Đoàn viên đăng ký tham gia phong trào "Học sinh 3 tốt" tại lớp để tính điểm tỷ lệ (tối đa {hs3totConfig?.diemDangKyMax ?? 2.0}đ) kết hợp hồ sơ đề cử ({hs3totConfig?.diemHoSoMax ?? 2.0}đ).
                                </div>
                              </div>
                              {userRole === 'admin' && (
                                <button
                                  type="button"
                                  onClick={() => setShowHs3totProgressTable(!showHs3totProgressTable)}
                                  style={{ background: showHs3totProgressTable ? '#005baa' : '#eff6ff', color: showHs3totProgressTable ? '#fff' : '#005baa', border: '1px solid #bfdbfe', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                                >
                                  {showHs3totProgressTable ? '▲ Ẩn Bảng Tiến Độ 58 Lớp' : `📋 Xem Tiến Độ 58 Lớp (${classesRegisteredCount}/58)`}
                                </button>
                              )}
                            </div>

                            {(userRole === 'chidoan' || userRole === 'admin') && handleSaveHs3totClassReg && (
                              <form
                                onSubmit={async (e) => {
                                  e.preventDefault();
                                  if (userRole === 'chidoan' && !isOpenForClass) {
                                    alert('⚠️ Ngoài thời gian nhận hồ sơ hoặc Admin đã khóa nộp bài!');
                                    return;
                                  }
                                  await handleSaveHs3totClassReg(targetRegLopId, {
                                    soDangKy: curSoDangKy,
                                    tongDoanVien: targetClsStats.tongDoanVien,
                                    linkKeHoach: curLinkKh
                                  });
                                  setHs3totRegMsg('✓ Đã lưu SL đăng ký & cập nhật tiến độ Mục II.1!');
                                  setTimeout(() => setHs3totRegMsg(''), 3500);
                                }}
                                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px', alignItems: 'end', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                              >
                                {userRole === 'admin' && (
                                  <div>
                                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 'bold', marginBottom: '3px', color: '#334155' }}>Chọn Chi đoàn:</label>
                                    <select
                                      value={targetRegLopId}
                                      onChange={(e) => setHs3totRegForm({ lopId: e.target.value, soDangKy: '', linkKeHoach: '', ghiChu: '' })}
                                      style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff' }}
                                    >
                                      {DEFAULT_CLASSES.map(c => (
                                        <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop}</option>
                                      ))}
                                    </select>
                                  </div>
                                )}
                                <div>
                                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 'bold', marginBottom: '3px', color: '#334155' }}>
                                    SL ĐV đăng ký / {targetClsStats.tongDoanVien} ĐV lớp:
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    max={targetClsStats.tongDoanVien}
                                    required
                                    disabled={userRole === 'chidoan' && !isOpenForClass}
                                    value={curSoDangKy}
                                    onChange={(e) => setHs3totRegForm({ ...hs3totRegForm, lopId: targetRegLopId, soDangKy: e.target.value, linkKeHoach: curLinkKh })}
                                    placeholder={`Tối đa ${targetClsStats.tongDoanVien}`}
                                    style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 'bold', marginBottom: '3px', color: '#334155' }}>
                                    Link kế hoạch / DS đăng ký (Drive):
                                  </label>
                                  <input
                                    type="text"
                                    disabled={userRole === 'chidoan' && !isOpenForClass}
                                    value={curLinkKh}
                                    onChange={(e) => setHs3totRegForm({ ...hs3totRegForm, lopId: targetRegLopId, soDangKy: curSoDangKy, linkKeHoach: e.target.value })}
                                    placeholder="https://drive.google.com/..."
                                    style={{ width: '100%', padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                                  />
                                </div>
                                <div>
                                  <div style={{ fontSize: '11.5px', color: '#0369a1', fontWeight: 'bold', marginBottom: '4px' }}>
                                    Mức hoàn thành II.1: {targetClsStats.totalScore}/4.0đ
                                  </div>
                                  <button
                                    type="submit"
                                    disabled={userRole === 'chidoan' && !isOpenForClass}
                                    style={{ width: '100%', padding: '7px 12px', background: (userRole === 'chidoan' && !isOpenForClass) ? '#94a3b8' : '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: (userRole === 'chidoan' && !isOpenForClass) ? 'not-allowed' : 'pointer' }}
                                  >
                                    💾 Lưu SL Đăng Ký
                                  </button>
                                </div>
                                {hs3totRegMsg && (
                                  <div style={{ gridColumn: '1 / -1', fontSize: '12px', color: '#15803d', fontWeight: 'bold' }}>{hs3totRegMsg}</div>
                                )}
                              </form>
                            )}

                            {userRole === 'admin' && showHs3totProgressTable && (
                              <div style={{ marginTop: '12px', maxHeight: '320px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                                  <thead style={{ background: '#f1f5f9', position: 'sticky', top: 0 }}>
                                    <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                                      <th style={{ padding: '8px' }}>Chi đoàn</th>
                                      <th style={{ padding: '8px', textAlign: 'center' }}>SL ĐK / Tổng ĐV</th>
                                      <th style={{ padding: '8px', textAlign: 'center' }}>Tỷ lệ ĐK</th>
                                      <th style={{ padding: '8px', textAlign: 'center' }}>Hồ sơ đề cử</th>
                                      <th style={{ padding: '8px', textAlign: 'center' }}>Đạt chuẩn / Đã duyệt</th>
                                      <th style={{ padding: '8px', textAlign: 'center' }}>Điểm Mục II.1</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {DEFAULT_CLASSES.map((c, idx) => {
                                      const st = getIi1Hs3TotStats ? getIi1Hs3TotStats(c.id) : { hasReg: false, soDangKy: 0, tongDoanVien: 45, regPct: 0, nominatedCount: 0, eligibleCount: 0, approvedCount: 0, totalScore: 0 };
                                      return (
                                        <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                                          <td style={{ padding: '7px 8px', fontWeight: 'bold', color: '#005baa' }}>{c.ten_lop}</td>
                                          <td style={{ padding: '7px 8px', textAlign: 'center' }}>
                                            {st.hasReg ? <strong>{st.soDangKy}/{st.tongDoanVien} ĐV</strong> : <span style={{ color: '#94a3b8' }}>Chưa nhập</span>}
                                          </td>
                                          <td style={{ padding: '7px 8px', textAlign: 'center', fontWeight: 'bold', color: st.regPct >= 100 ? '#16a34a' : '#d97706' }}>
                                            {st.hasReg ? `${st.regPct.toFixed(1)}%` : '—'}
                                          </td>
                                          <td style={{ padding: '7px 8px', textAlign: 'center' }}>
                                            {st.nominatedCount > 0 ? <span style={{ fontWeight: 'bold', color: '#0284c7' }}>{st.nominatedCount} HS</span> : '0'}
                                          </td>
                                          <td style={{ padding: '7px 8px', textAlign: 'center' }}>
                                            {st.eligibleCount} đạt 3/3 • <strong style={{ color: '#15803d' }}>{st.approvedCount} duyệt</strong>
                                          </td>
                                          <td style={{ padding: '7px 8px', textAlign: 'center', fontWeight: 'bold', color: st.totalScore > 0 ? '#15803d' : '#64748b' }}>
                                            {st.totalScore.toFixed(2)} / 4.0đ
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {/* 4 THẺ THỐNG KÊ BENTO */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '22px' }}>
                      <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)', borderLeft: '4px solid #005baa' }}>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Tổng Hồ Sơ Đề Cử</div>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#005baa', marginTop: '4px' }}>
                          {totalApps} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>học sinh</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)', borderLeft: '4px solid #16a34a' }}>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Đạt Chuẩn Sàng Lọc (3/3 TC)</div>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#16a34a', marginTop: '4px' }}>
                          {autoPassCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>đủ điều kiện</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)', borderLeft: '4px solid #f59e0b' }}>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Đã Công Nhận Cấp Trường</div>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#b45309', marginTop: '4px' }}>
                          {approvedCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>đạt danh hiệu</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)', borderLeft: '4px solid #0284c7' }}>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Chờ Thẩm Định / Bổ Sung</div>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#0284c7', marginTop: '4px' }}>
                          {pendingCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>hồ sơ</span>
                        </div>
                      </div>
                    </div>

                    {/* THANH CÔNG CỤ & NỘP HỒ SƠ */}
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const nowTs = Date.now();
                            const sTs = hs3totConfig?.moNhanHoSo ? new Date(hs3totConfig.moNhanHoSo).getTime() : null;
                            const eTs = hs3totConfig?.hanChotNopHoSo ? new Date(hs3totConfig.hanChotNopHoSo).getTime() : null;
                            if (userRole === 'chidoan' && (hs3totConfig?.khoaNopHoSo || (sTs && !isNaN(sTs) && nowTs < sTs) || (eTs && !isNaN(eTs) && nowTs > eTs))) {
                              alert('⚠️ Hiện đang ngoài thời gian nhận hồ sơ Học sinh 3 tốt hoặc Ban Tổ chức đã khóa nộp hồ sơ!');
                              return;
                            }
                            setHs3totNominateForm({
                              id: null,
                              namHoc: selectedAcademicYear,
                              lopId: currentClass ? String(currentClass.id) : '1',
                              tenLop: currentClass ? currentClass.ten_lop : '10A1',
                              khoi: currentClass ? currentClass.khoi : 10,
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
                            setShowHs3totModal(true);
                          }}
                          style={{ background: '#005baa', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(0,91,170,0.2)' }}
                        >
                          <span>➕</span> Nộp Hồ Sơ Đề Cử Mới
                        </button>
                        {userRole === 'admin' && (
                          <button
                            type="button"
                            onClick={() => setShowDirectHs3totBox(!showDirectHs3totBox)}
                            style={{ background: '#15803d', color: '#fff', border: 'none', padding: '9px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                          >
                            <span>🏅</span> Ghi Nhận Trực Tiếp (4 Cấp)
                          </button>
                        )}
                      </div>

                      {userRole === 'admin' && showDirectHs3totBox && (() => {
                        const clsStudentsForDirect = (masterStudents || []).filter(s => String(s.lopId) === String(directHs3totForm.lopId));
                        return (
                        <div style={{ width: '100%', background: directHs3totForm.id ? '#fffbeb' : '#f0fdf4', border: `1.5px solid ${directHs3totForm.id ? '#f59e0b' : '#86efac'}`, borderRadius: '10px', padding: '14px', marginTop: '8px' }}>
                          <div style={{ fontWeight: 'bold', color: directHs3totForm.id ? '#b45309' : '#166534', fontSize: '13px', marginBottom: '4px' }}>
                            {directHs3totForm.id
                              ? '✏️ CHỈNH SỬA DÒNG GHI NHẬN TRỰC TIẾP HỌC SINH 3 TỐT (4 CẤP)'
                              : '🏅 GHI NHẬN TRỰC TIẾP HỌC SINH 3 TỐT CẤP CAO HƠN (XÉT THÀNH TÍCH NĂM HỌC CŨ)'}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#475569', marginBottom: '10px' }}>
                            Dành cho học sinh đã được cấp trên công nhận — <strong>không cần khai báo 3 tiêu chuẩn</strong> (Trường +0.5đ • Phường +1.0đ • Thành phố +1.5đ • Trung ương +3.0đ).
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '8px', marginBottom: '10px' }}>
                            <select
                              value={directHs3totForm.lopId}
                              onChange={(e) => setDirectHs3totForm({ ...directHs3totForm, lopId: Number(e.target.value), selectedStudentId: '', hoTen: '', maHs: '', ngaySinh: '', gioiTinh: 'Nam', ngayVaoDoan: '' })}
                              style={{ padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff' }}
                            >
                              {DEFAULT_CLASSES.map(c => (
                                <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop}</option>
                              ))}
                            </select>
                            {clsStudentsForDirect.length > 0 ? (
                              <select
                                value={directHs3totForm.selectedStudentId || ''}
                                onChange={(e) => {
                                  const st = clsStudentsForDirect.find(s => String(s.id) === String(e.target.value));
                                  if (st) {
                                    setDirectHs3totForm({
                                      ...directHs3totForm,
                                      selectedStudentId: String(st.id),
                                      hoTen: st.hoTen,
                                      maHs: st.maHs || '',
                                      ngaySinh: st.ngaySinh || '',
                                      gioiTinh: st.gioiTinh || 'Nam',
                                      ngayVaoDoan: st.ngayVaoDoan || ''
                                    });
                                  } else {
                                    setDirectHs3totForm({ ...directHs3totForm, selectedStudentId: '', hoTen: '', maHs: '', ngaySinh: '' });
                                  }
                                }}
                                style={{ padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff' }}
                              >
                                <option value="">-- Chọn học sinh trong lớp ({clsStudentsForDirect.length} HS) --</option>
                                {clsStudentsForDirect.map(s => (
                                  <option key={s.id} value={String(s.id)}>
                                    {s.hoTen}{s.ngaySinh ? ` (${s.ngaySinh})` : (s.maHs ? ` (${s.maHs})` : '')}{s.laDoanVien ? ' ★ĐV' : ''}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                placeholder="Nhập họ và tên học sinh..."
                                value={directHs3totForm.hoTen}
                                onChange={(e) => setDirectHs3totForm({ ...directHs3totForm, hoTen: e.target.value })}
                                style={{ padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff' }}
                              />
                            )}
                            <select
                              value={directHs3totForm.capDanhHieu}
                              onChange={(e) => setDirectHs3totForm({ ...directHs3totForm, capDanhHieu: e.target.value })}
                              style={{ padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff', fontWeight: 'bold' }}
                            >
                              <option value="truong">Cấp Trường (+0.5đ)</option>
                              <option value="phuong">Cấp Phường (+1.0đ)</option>
                              <option value="thanh_pho">Cấp Thành phố (+1.5đ)</option>
                              <option value="trung_uong">Cấp Trung ương (+3.0đ)</option>
                            </select>
                            <input
                              type="text"
                              placeholder="Ghi chú thành tích / Số QĐ..."
                              value={directHs3totForm.thanhTichNoiBat}
                              onChange={(e) => setDirectHs3totForm({ ...directHs3totForm, thanhTichNoiBat: e.target.value })}
                              style={{ padding: '7px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px' }}
                            />
                          </div>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setDirectHs3totForm({
                                  id: null,
                                  lopId: directHs3totForm.lopId,
                                  selectedStudentId: '',
                                  hoTen: '',
                                  maHs: '',
                                  ngaySinh: '',
                                  gioiTinh: 'Nam',
                                  ngayVaoDoan: '',
                                  capDanhHieu: 'truong',
                                  thanhTichNoiBat: ''
                                });
                                setShowDirectHs3totBox(false);
                              }}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', cursor: 'pointer' }}
                            >
                              Đóng
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!String(directHs3totForm.hoTen || '').trim()) {
                                  alert('Vui lòng chọn hoặc nhập họ tên học sinh!');
                                  return;
                                }
                                if (handleDirectAddHs3tot) {
                                  const ok = await handleDirectAddHs3tot(directHs3totForm);
                                  if (ok !== false) {
                                    setDirectHs3totForm({
                                      id: null,
                                      lopId: directHs3totForm.lopId,
                                      selectedStudentId: '',
                                      hoTen: '',
                                      maHs: '',
                                      ngaySinh: '',
                                      gioiTinh: 'Nam',
                                      ngayVaoDoan: '',
                                      capDanhHieu: 'truong',
                                      thanhTichNoiBat: ''
                                    });
                                    setShowDirectHs3totBox(false);
                                  }
                                }
                              }}
                              style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', background: directHs3totForm.id ? '#d97706' : '#15803d', color: '#fff', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                            >
                              {directHs3totForm.id ? '💾 Lưu Chỉnh Sửa' : '✓ Lưu & Duyệt Ngay'}
                            </button>
                          </div>
                        </div>
                        );
                      })()}

                      {/* Bộ lọc tìm kiếm & Khối */}
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <select id="nct_nominatetab_select_5" name="nct_nominatetab_select_5"
                          value={hs3totFilterGrade}
                          onChange={(e) => setHs3totFilterGrade(e.target.value)}
                          style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                        >
                          <option value="all">Tất cả Khối</option>
                          <option value="10">Khối 10 (19 lớp)</option>
                          <option value="11">Khối 11 (19 lớp)</option>
                          <option value="12">Khối 12 (20 lớp)</option>
                        </select>

                        <select id="nct_nominatetab_select_6" name="nct_nominatetab_select_6"
                          value={hs3totFilterStatus}
                          onChange={(e) => setHs3totFilterStatus(e.target.value)}
                          style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                        >
                          <option value="all">Tất cả Trạng thái</option>
                          <option value="cho_tham_dinh">Đủ chuẩn vòng 1 (Chờ duyệt)</option>
                          <option value="da_duyet">🌟 Đã công nhận cấp trường</option>
                          <option value="yeu_cau_bo_sung">📝 Yêu cầu bổ sung minh chứng</option>
                          <option value="chua_dat">✕ Chưa đạt tiêu chuẩn</option>
                        </select>

                        <input id="nct_nominatetab_input_7" name="nct_nominatetab_input_7"
                          type="text"
                          placeholder="🔍 Tìm kiếm học sinh, lớp, giải..."
                          value={hs3totSearch}
                          onChange={(e) => setHs3totSearch(e.target.value)}
                          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', width: '200px' }}
                        />
                      </div>
                    </div>

                    {/* BẢNG DANH SÁCH HỒ SƠ ĐỀ CỬ & THẨM ĐỊNH */}
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', overflowX: 'auto', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                            <th style={{ padding: '10px', width: '40px', textAlign: 'center' }}>STT</th>
                            <th style={{ padding: '10px', minWidth: '150px' }}>Học sinh & Chi đoàn</th>
                            <th style={{ padding: '10px', minWidth: '170px' }}>2.1. Đạo đức tốt</th>
                            <th style={{ padding: '10px', minWidth: '180px' }}>2.2. Học tập tốt</th>
                            <th style={{ padding: '10px', minWidth: '150px' }}>2.3. Thể lực tốt</th>
                            <th style={{ padding: '10px', textAlign: 'center', minWidth: '130px' }}>Sàng lọc tự động</th>
                            <th style={{ padding: '10px', textAlign: 'center', minWidth: '140px' }}>Trạng thái thẩm định</th>
                            <th style={{ padding: '10px', textAlign: 'center', width: '110px' }}>Thao tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredApps.length === 0 ? (
                            <tr>
                              <td colSpan="8" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                                Không tìm thấy hồ sơ đề cử nào phù hợp với bộ lọc.
                              </td>
                            </tr>
                          ) : (
                            filteredApps.map((item, idx) => {
                              const screening = checkHs3totEligibility(item);
                              const isDirect = Boolean(item.isDirectAward || item.nguoiDuyet || (!item.diemToan && !item.giaiCuocThi && item.trangThai === 'da_duyet' && item.thanhTichNoiBat));
                              const isApproved = item.trangThai === 'da_duyet';
                              const isPending = item.trangThai === 'cho_tham_dinh';
                              const isNeedInfo = item.trangThai === 'yeu_cau_bo_sung';

                              return (
                                <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0', background: isDirect ? '#f0fdf4' : (idx % 2 === 0 ? '#fff' : '#fafafa') }}>
                                  <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: '#64748b' }}>
                                    {idx + 1}
                                  </td>
                                  <td style={{ padding: '10px' }}>
                                    <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '14px' }}>
                                      {item.hoTen}
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#334155', marginTop: '2px' }}>
                                      Chi đoàn <strong>{item.tenLop}</strong> (Khối {item.khoi}) • {item.gioiTinh || 'Nam'}
                                    </div>
                                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                      {isDirect
                                        ? (item.ngaySinh ? `Sinh: ${item.ngaySinh}` : 'Ghi nhận trực tiếp cấp cao hơn')
                                        : `Đoàn viên: ${item.doanVienXuatSac ? '✓ Hoàn thành xuất sắc NV' : 'Khá'}`}
                                    </div>
                                  </td>
                                  {isDirect ? (
                                    <td colSpan="3" style={{ padding: '10px 12px', fontSize: '12px', background: '#f0fdf4' }}>
                                      <div style={{ fontWeight: 'bold', color: '#15803d', marginBottom: '4px' }}>
                                        🏅 Đã được cấp trên công nhận (Xét thành tích năm học cũ)
                                      </div>
                                      <div style={{ color: '#475569', fontSize: '11.5px', marginBottom: '3px' }}>
                                        • <em>Miễn khai báo 3 tiêu chuẩn (Đạo đức, Học tập, Thể lực)</em>
                                      </div>
                                      <div style={{ color: '#1e293b' }}>
                                        • Ghi chú / Số QĐ: <strong>{item.thanhTichNoiBat || item.tomTatThanhTich || '—'}</strong>
                                      </div>
                                    </td>
                                  ) : (
                                    <>
                                      <td style={{ padding: '10px', fontSize: '12px' }}>
                                        <div style={{ fontWeight: 'bold', color: item.hanhKiem === 'Tốt' ? '#16a34a' : '#dc2626' }}>
                                          Hạnh kiểm: {item.hanhKiem}
                                        </div>
                                        <div style={{ color: '#475569', marginTop: '3px' }}>
                                          • Cuộc thi: {item.giaiCuocThi || 'Chưa khai'}
                                        </div>
                                        <div style={{ color: '#475569', marginTop: '2px' }}>
                                          • Bổ sung: {item.tieuChiBoSungDaoDuc || 'Chưa khai'}
                                        </div>
                                      </td>
                                      <td style={{ padding: '10px', fontSize: '12px' }}>
                                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '3px', flexWrap: 'wrap' }}>
                                          <span style={{ fontWeight: 'bold', color: item.hocLuc === 'Tốt' ? '#16a34a' : '#dc2626' }}>
                                            Học lực: {item.hocLuc || '—'}
                                          </span>
                                          {(item.diemToan !== undefined && item.diemToan !== '') && (
                                            <span style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                                              T: <strong style={{ color: parseFloat(item.diemToan) >= 8.0 ? '#16a34a' : '#dc2626' }}>{item.diemToan}</strong> | 
                                              V: <strong style={{ color: parseFloat(item.diemVan) >= 8.0 ? '#16a34a' : '#dc2626' }}>{item.diemVan}</strong> | 
                                              A: <strong style={{ color: parseFloat(item.diemAnh) >= 8.0 ? '#16a34a' : '#dc2626' }}>{item.diemAnh}</strong>
                                            </span>
                                          )}
                                        </div>
                                        <div style={{ color: '#475569' }}>
                                          • Giải: <strong>{item.giaiHocTap || 'Chưa khai'}</strong>
                                        </div>
                                      </td>
                                      <td style={{ padding: '10px', fontSize: '12px' }}>
                                        <div style={{ color: item.theLucDat ? '#16a34a' : '#dc2626', fontWeight: 'bold', marginBottom: '3px' }}>
                                          {item.theLucDat ? '✓ Thể lực đạt chuẩn' : '✕ Chưa đạt'}
                                        </div>
                                        <div style={{ color: '#475569' }}>
                                          • {item.tieuChiBoSungTheLuc || 'Chưa khai'}
                                        </div>
                                      </td>
                                    </>
                                  )}
                                  <td style={{ padding: '10px', textAlign: 'center' }}>
                                    {isDirect ? (
                                      <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                        ✓ Miễn sàng lọc (Cấp trên công nhận)
                                      </span>
                                    ) : screening.isEligible ? (
                                      <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                        ✓ Đạt 3/3 Tiêu Chuẩn
                                      </span>
                                    ) : (
                                      <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }} title={screening.missingReasons.join('\n')}>
                                        ⚠️ Thiếu tiêu chuẩn
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center' }}>
                                    {isApproved ? (() => {
                                      const capStr = String(item.capDanhHieu || 'truong').toLowerCase();
                                      let ptsLabel = '+0.5đ (Trường)';
                                      if (capStr.includes('trung') || capStr.includes('tw')) ptsLabel = '+3.0đ (Trung ương)';
                                      else if (capStr.includes('thanh') || capStr.includes('quan') || capStr.includes('tp')) ptsLabel = '+1.5đ (Thành phố)';
                                      else if (capStr.includes('phuong')) ptsLabel = '+1.0đ (Phường)';
                                      return (
                                      <div>
                                        <span style={{ background: '#fef3c7', color: '#b45309', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '800', border: '1px solid #fde047', display: 'inline-block' }}>
                                          🌟 ĐÃ CÔNG NHẬN
                                        </span>
                                        <div style={{ fontSize: '10.5px', color: '#16a34a', marginTop: '3px', fontWeight: 'bold' }}>
                                          ✓ {ptsLabel} Mục VI.2
                                        </div>
                                      </div>
                                      );
                                    })() : isPending ? (
                                      <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                                        ⏳ Chờ BCH thẩm định
                                      </span>
                                    ) : isNeedInfo ? (
                                      <span style={{ background: '#ffedd5', color: '#c2410c', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                                        📝 Cần bổ sung minh chứng
                                      </span>
                                    ) : (
                                      <span style={{ background: '#f1f5f9', color: '#64748b', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                                        ✕ Chưa đạt
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center' }}>
                                    {userRole === 'admin' ? (
                                      <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                        {isDirect ? (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const matchedStu = (masterStudents || []).find(s => String(s.lopId) === String(item.lopId) && s.hoTen === item.hoTen);
                                              setDirectHs3totForm({
                                                id: item.id,
                                                lopId: Number(item.lopId) || 1,
                                                selectedStudentId: matchedStu ? String(matchedStu.id) : '',
                                                hoTen: item.hoTen || '',
                                                maHs: item.maHs || matchedStu?.maHs || '',
                                                ngaySinh: item.ngaySinh || matchedStu?.ngaySinh || '',
                                                gioiTinh: item.gioiTinh || matchedStu?.gioiTinh || 'Nam',
                                                ngayVaoDoan: item.ngayVaoDoan || matchedStu?.ngayVaoDoan || '',
                                                capDanhHieu: item.capDanhHieu || 'truong',
                                                thanhTichNoiBat: item.thanhTichNoiBat || item.tomTatThanhTich || ''
                                              });
                                              setShowDirectHs3totBox(true);
                                            }}
                                            style={{ background: '#f59e0b', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                            title="Sửa thông tin hoặc cấp danh hiệu"
                                          >
                                            ✏️ Sửa
                                          </button>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setSelectedHs3totTarget(item);
                                              setHs3totAuditForm({
                                                daoDucDuyet: item.daoDucDuyet ?? true,
                                                hocTapDuyet: item.hocTapDuyet ?? true,
                                                theLucDuyet: item.theLucDuyet ?? true,
                                                ketLuan: item.trangThai === 'da_duyet' ? 'da_duyet' : (screening.isEligible ? 'da_duyet' : 'yeu_cau_bo_sung'),
                                                ghiChu: item.nhanXetBCH || ''
                                              });
                                              setShowHs3totAuditModal(true);
                                            }}
                                            style={{ background: '#005baa', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                          >
                                            🔍 Thẩm định
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteHs3tot && handleDeleteHs3tot(item.id)}
                                          style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5', padding: '5px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                          title="Xóa hồ sơ này"
                                        >
                                          🗑️ Xóa
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedHs3totTarget(item);
                                          setShowHs3totAuditModal(true);
                                        }}
                                        style={{ background: '#f1f5f9', color: '#005baa', border: '1px solid #cbd5e1', padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                      >
                                        👁️ Xem xét
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}


              {/* PHÂN HỆ 4: ĐỀ CỬ ĐOÀN VIÊN ƯU TÚ & GIỚI THIỆU HỌC NHẬN THỨC VỀ ĐẢNG (KHỐI 10, 11, 12) */}
              {nominateSubTab === 'khen_thuong' && (
                <div>
                  <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: '10px', padding: '16px 20px', marginBottom: '22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '28px' }}>🚩</span>
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#991b1b', fontSize: '15px' }}>
                          CÔNG TÁC PHÁT TRIỂN ĐẢNG & TUYÊN DƯƠNG ĐOÀN VIÊN ƯU TÚ NĂM HỌC 2026 - 2027
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#7f1d1d', marginTop: '3px' }}>
                          Chi đoàn tiến hành rà soát, bình chọn và giới thiệu đoàn viên ưu tú xuất sắc từ <strong>cả 3 Khối (Khối 10, Khối 11, Khối 12)</strong> có hạnh kiểm Tốt, học lực Giỏi và tích cực phong trào để Chi bộ xem xét bồi dưỡng nhận thức về Đảng.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '22px' }}>
                    {/* CỘT 1: ĐỀ CỬ DANH SÁCH ĐOÀN VIÊN ƯU TÚ */}
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <span style={{ fontSize: '22px' }}>🎖️</span>
                        <div>
                          <h3 style={{ color: '#005baa', margin: 0, fontSize: '17px', fontWeight: 'bold' }}>
                            1. Đề Cử Danh Sách Đoàn Viên Ưu Tú
                          </h3>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>Chi đoàn lập danh sách đề cử đoàn viên xuất sắc</div>
                        </div>
                      </div>

                      <p style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.6, marginBottom: '12px' }}>
                        Căn cứ kết quả phân loại đoàn viên xuất sắc, tích cực tham gia hoạt động Đoàn và giữ gìn kỷ cương học đường. Chi đoàn chọn trực tiếp từ danh sách Đoàn viên của lớp để đảm bảo chính xác họ tên.
                      </p>

                      {(() => {
                        const dvList = (masterStudents || []).filter(s => (!currentClass || String(s.lopId) === String(currentClass.id)) && s.laDoanVien);
                        const filteredMultiDv = dvList.filter(s => !dvMultiSearch.trim() || s.hoTen.toLowerCase().includes(dvMultiSearch.trim().toLowerCase()));
                        return (
                          <>
                            {dvList.length > 0 && (
                              <div style={{ marginBottom: '12px' }}>
                                <button
                                  type="button"
                                  onClick={() => { setDvMultiMode(!dvMultiMode); setDvSelectedIds([]); setDvMultiSearch(''); }}
                                  style={{ width: '100%', padding: '8px 12px', background: dvMultiMode ? '#005baa' : '#eff6ff', color: dvMultiMode ? '#fff' : '#005baa', border: '1px solid #bfdbfe', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                                >
                                  {dvMultiMode ? '✕ Đóng chế độ chọn nhiều (Chuyển sang chọn từng em)' : `☑️ Chọn nhiều Đoàn viên cùng lúc (${dvList.length} ĐV)`}
                                </button>
                              </div>
                            )}

                            {dvMultiMode && dvList.length > 0 ? (
                              <form onSubmit={(e) => {
                                e.preventDefault();
                                const picked = dvList.filter(s => dvSelectedIds.includes(s.id));
                                if (picked.length === 0) {
                                  alert('Vui lòng tick chọn ít nhất 1 Đoàn viên!');
                                  return;
                                }
                                if (handleAddDvUuTu) {
                                  handleAddDvUuTu(picked.map(s => ({
                                    lopId: s.lopId,
                                    tenLop: s.tenLop,
                                    hoTen: s.hoTen,
                                    thanhTich: dvThanhTich.trim() || 'Đoàn viên xuất sắc, tích cực tham gia hoạt động Chi đoàn'
                                  })));
                                }
                                setDvSelectedIds([]);
                                setDvThanhTich('');
                                setDvMultiMode(false);
                                alert(`✓ Đã đề cử thành công ${picked.length} Đoàn viên ưu tú từ danh sách lớp!`);
                              }}>
                                <input
                                  type="text"
                                  placeholder="🔍 Tìm nhanh tên Đoàn viên trong lớp..."
                                  value={dvMultiSearch}
                                  onChange={(e) => setDvMultiSearch(e.target.value)}
                                  style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', marginBottom: '8px', boxSizing: 'border-box' }}
                                />
                                <div style={{ maxHeight: '190px', overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '6px', background: '#f8fafc', marginBottom: '10px' }}>
                                  {filteredMultiDv.map(s => {
                                    const checked = dvSelectedIds.includes(s.id);
                                    return (
                                      <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 8px', borderRadius: '4px', cursor: 'pointer', background: checked ? '#dbeafe' : 'transparent', fontSize: '12.5px' }}>
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          onChange={() => setDvSelectedIds(prev => checked ? prev.filter(id => id !== s.id) : [...prev, s.id])}
                                        />
                                        <span style={{ fontWeight: checked ? 'bold' : 'normal', color: '#0f172a' }}>{s.hoTen}</span>
                                        <span style={{ fontSize: '11px', color: '#64748b', marginLeft: 'auto' }}>{s.ngaySinh ? `${s.ngaySinh} • ` : ''}{s.tenLop}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                                <div style={{ marginBottom: '10px' }}>
                                  <textarea rows="2" value={dvThanhTich} onChange={(e) => setDvThanhTich(e.target.value)} placeholder="Thành tích / nhận xét chung cho nhóm Đoàn viên được chọn (không bắt buộc)..." style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}></textarea>
                                </div>
                                <button type="submit" style={{ width: '100%', background: '#16a34a', color: '#fff', border: 'none', padding: '9px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                                  Gửi Đề Cử ({dvSelectedIds.length}) Đoàn Viên Đã Chọn ➜
                                </button>
                              </form>
                            ) : (
                              <form onSubmit={(e) => {
                                e.preventDefault();
                                if (!dvHoTen.trim()) return;
                                if (handleAddDvUuTu) {
                                  handleAddDvUuTu([{ hoTen: dvHoTen.trim(), thanhTich: dvThanhTich.trim() }]);
                                }
                                setDvHoTen('');
                                setDvThanhTich('');
                                alert('✓ Đã lưu hồ sơ đề cử Đoàn viên ưu tú vào CSDL!');
                              }}>
                                <div style={{ marginBottom: '10px' }}>
                                  {dvList.length > 0 ? (
                                    <select id="nct_nominatetab_input_9" name="nct_nominatetab_input_9" required value={dvHoTen} onChange={(e) => setDvHoTen(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', boxSizing: 'border-box' }}>
                                      <option value="">-- Chọn Đoàn viên ưu tú từ danh sách Đoàn viên lớp ({dvList.length} ĐV) --</option>
                                      {dvList.map(s => (
                                        <option key={s.id} value={s.hoTen}>{s.hoTen}{s.ngaySinh ? ` — ${s.ngaySinh}` : ''} ({s.tenLop})</option>
                                      ))}
                                    </select>
                                  ) : (
                                    <input id="nct_nominatetab_input_9" name="nct_nominatetab_input_9" type="text" required value={dvHoTen} onChange={(e) => setDvHoTen(e.target.value)} placeholder="Họ và tên đoàn viên ưu tú (Chưa có DS Đoàn viên lớp)..." style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                  )}
                                </div>
                                <div style={{ marginBottom: '10px' }}>
                                  <textarea id="nct_nominatetab_textarea_10" name="nct_nominatetab_textarea_10" rows="2" value={dvThanhTich} onChange={(e) => setDvThanhTich(e.target.value)} placeholder="Tóm tắt thành tích nổi bật, xếp loại đoàn viên và đóng góp tại Chi đoàn..." style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}></textarea>
                                </div>
                                <button type="submit" style={{ width: '100%', background: '#005baa', color: '#fff', border: 'none', padding: '9px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                                  Gửi Đề Cử Đoàn Viên Ưu Tú ➜
                                </button>
                              </form>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    {/* CỘT 2: DANH SÁCH ĐOÀN VIÊN ƯU TÚ ĐÃ LƯU TRÊN HỆ THỐNG */}
                    {(() => {
                      const visibleDvList = (dvUuTuList || []).filter(item => {
                        if (item.namHoc && item.namHoc !== selectedAcademicYear) return false;
                        if (userRole === 'chidoan' && currentClass) {
                          return String(item.lopId) === String(currentClass.id);
                        }
                        return true;
                      });
                      return (
                        <div style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                            <div>
                              <h3 style={{ color: '#15803d', margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
                                📋 Danh Sách Đã Đề Cử ({visibleDvList.length} ĐV)
                              </h3>
                              <div style={{ fontSize: '12px', color: '#64748b' }}>
                                {userRole === 'chidoan' ? `Chi đoàn ${currentClass?.ten_lop}` : 'Tổng hợp tất cả các Chi đoàn gửi lên'}
                              </div>
                            </div>
                            {userRole === 'admin' && visibleDvList.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const headers = ['STT', 'Ho_Va_Ten', 'Chi_Doan', 'Khoi', 'Thanh_Tich', 'Ngay_Gui'];
                                  const rows = visibleDvList.map((d, i) => [i + 1, `"${d.hoTen}"`, d.tenLop, d.khoi, `"${(d.thanhTich || '').replace(/"/g, '""')}"`, d.ngayDeCu || '']);
                                  const csv = "\ufeff" + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
                                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = `Tong_Hop_Doan_Vien_Uu_Tu_${selectedAcademicYear}.csv`;
                                  a.click();
                                }}
                                style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                              >
                                📥 Xuất Excel
                              </button>
                            )}
                          </div>

                          {visibleDvList.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '24px 12px', color: '#64748b', fontSize: '13px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                              Chưa có hồ sơ Đoàn viên ưu tú nào được gửi lên trong năm học này.
                            </div>
                          ) : (
                            <div style={{ maxHeight: '340px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {visibleDvList.map((dv, idx) => (
                                <div key={dv.id} style={{ padding: '10px 12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                                  <div>
                                    <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '13.5px' }}>
                                      {idx + 1}. {dv.hoTen} <span style={{ color: '#475569', fontWeight: '600', fontSize: '12px' }}>({dv.tenLop})</span>
                                    </div>
                                    {dv.thanhTich && (
                                      <div style={{ fontSize: '12px', color: '#334155', marginTop: '3px' }}>{dv.thanhTich}</div>
                                    )}
                                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>Ngày gửi: {dv.ngayDeCu}</div>
                                  </div>
                                  {(userRole === 'admin' || (userRole === 'chidoan' && currentClass && String(dv.lopId) === String(currentClass.id))) && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (window.confirm(`Xóa đề cử "${dv.hoTen}"?`) && handleDeleteDvUuTu) {
                                          handleDeleteDvUuTu(dv.id);
                                        }
                                      }}
                                      style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '4px 8px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer', flexShrink: 0 }}
                                    >
                                      🗑️
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                                      </div>
                </div>
              )}

              {/* PHÂN HỆ 5: ĐỢT ĐỀ CỬ & NỘP DANH SÁCH (3 MẪU CHUẨN + MẪU TỰ DO CỘT ĐỘNG) */}
              {nominateSubTab === 'campaigns' && (() => {
                const yearCampaigns = (nominationCampaigns || []).filter(c => !c.namHoc || c.namHoc === selectedAcademicYear);
                const activeCamp = yearCampaigns.find(c => String(c.id) === String(selectedCampId)) || yearCampaigns[0] || null;
                const applyCampaignPreset = (presetKey) => {
                  if (presetKey === 'cam_tinh_doan') {
                    setCampForm({
                      ten: 'Đăng ký lớp học Cảm tình Đoàn đợt ...',
                      loaiMau: 'cam_tinh_doan',
                      tieuChiLienKet: 'IV.3',
                      doiTuongLoc: 'chua_dv',
                      gioiHanMoiLop: 0,
                      yeuCauDuyet: true,
                      yeuCauMinhChung: false,
                      hanChot: '',
                      moTa: 'Các Chi đoàn lập danh sách thanh niên ưu tú đủ điều kiện (chưa là Đoàn viên) đăng ký tham gia lớp Cảm tình Đoàn.',
                      customColumns: [
                        { id: 'rl', label: 'Xếp loại Rèn luyện', type: 'select', options: 'Tốt, Khá, Đạt', required: true },
                        { id: 'ht', label: 'Xếp loại Học tập', type: 'select', options: 'Tốt, Khá, Đạt', required: true },
                        { id: 'nx', label: 'Nhận xét của GVCN', type: 'text', options: '', required: false }
                      ]
                    });
                  } else if (presetKey === 'qua_tet') {
                    setCampForm({
                      ten: 'Đề cử học sinh nhận Quà Tết / Hỗ trợ khó khăn',
                      loaiMau: 'qua_tet',
                      tieuChiLienKet: 'II.5',
                      doiTuongLoc: 'tat_ca',
                      gioiHanMoiLop: 2,
                      yeuCauDuyet: true,
                      yeuCauMinhChung: true,
                      hanChot: '',
                      moTa: 'Mỗi Chi đoàn đề cử tối đa 02 học sinh có hoàn cảnh khó khăn, vươn lên trong học tập kèm link ảnh/đơn xác nhận.',
                      customColumns: [
                        { id: 'hc', label: 'Diện hoàn cảnh', type: 'select', options: 'Hộ nghèo, Cận nghèo, Mồ côi, Khó khăn đột xuất, Khác', required: true },
                        { id: 'sdt', label: 'SĐT liên hệ (PH/HS)', type: 'text', options: '', required: true },
                        { id: 'gc', label: 'Mô tả hoàn cảnh cụ thể', type: 'text', options: '', required: true }
                      ]
                    });
                  } else if (presetKey === 'hoc_bong') {
                    setCampForm({
                      ten: 'Đề cử học sinh nhận Học bổng khuyến học',
                      loaiMau: 'hoc_bong',
                      tieuChiLienKet: 'II.5',
                      doiTuongLoc: 'tat_ca',
                      gioiHanMoiLop: 2,
                      yeuCauDuyet: true,
                      yeuCauMinhChung: true,
                      hanChot: '',
                      moTa: 'Chi đoàn đề cử học sinh đạt thành tích cao vượt khó kèm link minh chứng học bạ/giấy khen.',
                      customColumns: [
                        { id: 'dtb', label: 'Điểm TB học kỳ', type: 'number', options: '', required: true },
                        { id: 'tt', label: 'Thành tích nổi bật', type: 'text', options: '', required: true },
                        { id: 'hc', label: 'Hoàn cảnh gia đình', type: 'text', options: '', required: false }
                      ]
                    });
                  } else {
                    setCampForm({
                      ten: '',
                      loaiMau: 'tu_do',
                      tieuChiLienKet: '',
                      doiTuongLoc: 'tat_ca',
                      gioiHanMoiLop: 0,
                      yeuCauDuyet: false,
                      yeuCauMinhChung: false,
                      hanChot: '',
                      moTa: 'Chi đoàn chọn danh sách học sinh và điền các cột thông tin bên dưới.',
                      customColumns: [
                        { id: 'col_1', label: 'Thông tin bổ sung', type: 'text', options: '', required: false }
                      ]
                    });
                  }
                };

                const campEntries = activeCamp
                  ? (nominationEntries || []).filter(e => String(e.campaignId) === String(activeCamp.id))
                  : [];

                const exportCampaignExcel = () => {
                  if (!activeCamp) return;
                  const cols = activeCamp.customColumns || [];
                  const headers = ['STT', 'Khoi', 'Chi_Doan', 'Ho_Va_Ten', 'Ngay_Sinh', 'Gioi_Tinh', 'Doan_Vien', ...cols.map(c => `"${c.label.replace(/"/g, '""')}"`), 'Link_Minh_Chung', 'Trang_Thai', 'Ngay_Nop'];
                  const statusLabelMap = { cho_duyet: 'Chờ duyệt', da_duyet: 'Đã duyệt', du_phong: 'Dự phòng', tu_choi: 'Từ chối' };
                  const rows = campEntries.map((en, idx) => [
                    idx + 1,
                    en.khoi || '',
                    en.tenLop || '',
                    `"${(en.hoTen || '').replace(/"/g, '""')}"`,
                    en.ngaySinh || '',
                    en.gioiTinh || '',
                    en.laDoanVien ? 'Đoàn viên' : 'Thanh niên',
                    ...cols.map(c => `"${String(en.customData?.[c.id] ?? '').replace(/"/g, '""')}"`),
                    `"${(en.linkMinhChung || '').replace(/"/g, '""')}"`,
                    `"${statusLabelMap[en.trangThai] || en.trangThai || ''}"`,
                    en.ngayNop || ''
                  ]);
                  const csv = "\ufeff" + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `Danh_Sach_${(activeCamp.ten || 'De_Cu').replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]+/g, '_')}.csv`;
                  a.click();
                };

                return (
                  <div>
                    {/* Thanh điều khiển Đợt Đề Cử */}
                    <div style={{ background: '#fff', border: '1.5px solid #ddd6fe', borderRadius: '12px', padding: '18px 20px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(124,58,237,0.06)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: showCreateCampForm ? '16px' : '10px' }}>
                        <div>
                          <h3 style={{ margin: 0, color: '#6d28d9', fontSize: '17px', fontWeight: '800' }}>
                            📋 QUẢN LÝ ĐỢT ĐỀ CỬ & NỘP DANH SÁCH HỌC SINH
                          </h3>
                          <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '2px' }}>
                            Tạo và tiếp nhận danh sách Cảm tình Đoàn, Quà Tết, Học bổng hoặc các đợt nộp danh sách tùy chỉnh cột động.
                          </div>
                        </div>
                        {userRole === 'admin' && (
                          <button
                            type="button"
                            onClick={() => setShowCreateCampForm(prev => !prev)}
                            style={{ background: showCreateCampForm ? '#f1f5f9' : '#7c3aed', color: showCreateCampForm ? '#475569' : '#fff', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                          >
                            {showCreateCampForm ? '✕ Đóng biểu mẫu tạo đợt' : '➕ Tạo Đợt Nộp Danh Sách Mới'}
                          </button>
                        )}
                      </div>

                      {/* Form Admin tạo đợt mới */}
                      {userRole === 'admin' && showCreateCampForm && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!campForm.ten.trim()) return;
                            const newId = Date.now();
                            handleSaveNominationCampaign({ ...campForm, id: newId, ten: campForm.ten.trim() });
                            setSelectedCampId(newId);
                            setShowCreateCampForm(false);
                            alert('✓ Đã tạo và mở đợt nộp danh sách mới thành công!');
                          }}
                          style={{ background: '#faf5ff', border: '1.5px solid #c4b5fd', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}
                        >
                          <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#5b21b6', marginBottom: '8px' }}>
                            ⚡ Chọn nhanh Mẫu Đợt Nộp Danh Sách:
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                            {[
                              { id: 'cam_tinh_doan', label: '🎓 Cảm tình Đoàn (IV.3)' },
                              { id: 'qua_tet', label: '🎁 Quà Tết / Hỗ trợ (II.5)' },
                              { id: 'hoc_bong', label: '🏅 Đề cử Học bổng (II.5)' },
                              { id: 'tu_do', label: '➕ Mẫu Tự Do (Tùy chỉnh cột)' }
                            ].map(p => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => applyCampaignPreset(p.id)}
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  border: campForm.loaiMau === p.id ? '2px solid #6d28d9' : '1px solid #cbd5e1',
                                  background: campForm.loaiMau === p.id ? '#ede9fe' : '#fff',
                                  color: campForm.loaiMau === p.id ? '#5b21b6' : '#334155',
                                  fontWeight: 'bold',
                                  fontSize: '12px',
                                  cursor: 'pointer'
                                }}
                              >
                                {p.label}
                              </button>
                            ))}
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '3px' }}>Tên đợt đề cử / nộp danh sách: *</label>
                              <input type="text" required value={campForm.ten} onChange={e => setCampForm({ ...campForm, ten: e.target.value })} placeholder="VD: Đề cử học bổng đợt 1..." style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '3px' }}>Lọc học sinh:</label>
                              <select value={campForm.doiTuongLoc} onChange={e => setCampForm({ ...campForm, doiTuongLoc: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff' }}>
                                <option value="tat_ca">Tất cả HS lớp</option>
                                <option value="chi_dv">Chỉ Đoàn viên</option>
                                <option value="chua_dv">Chỉ HS chưa là ĐV</option>
                              </select>
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '3px' }}>Giới hạn tối đa / lớp (0 = KGH):</label>
                              <input type="number" min="0" max="55" value={campForm.gioiHanMoiLop} onChange={e => setCampForm({ ...campForm, gioiHanMoiLop: parseInt(e.target.value, 10) || 0 })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '3px' }}>Hạn chót nộp:</label>
                              <input type="date" value={campForm.hanChot} onChange={e => setCampForm({ ...campForm, hanChot: e.target.value })} style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                            </div>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: '600', cursor: 'pointer', marginTop: '16px' }}>
                              <input type="checkbox" checked={Boolean(campForm.yeuCauDuyet)} onChange={e => setCampForm({ ...campForm, yeuCauDuyet: e.target.checked })} />
                              <span>Chờ Admin duyệt từng học sinh</span>
                            </label>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: '600', cursor: 'pointer', marginTop: '16px' }}>
                              <input type="checkbox" checked={Boolean(campForm.yeuCauMinhChung)} onChange={e => setCampForm({ ...campForm, yeuCauMinhChung: e.target.checked })} />
                              <span>Bắt buộc Link Drive minh chứng</span>
                            </label>
                          </div>

                          <div style={{ marginBottom: '10px' }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '3px' }}>Hướng dẫn / Tiêu chuẩn nộp:</label>
                            <textarea rows="2" value={campForm.moTa} onChange={e => setCampForm({ ...campForm, moTa: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                          </div>

                          {/* Tùy chỉnh cột thông tin động cho từng học sinh */}
                          <div style={{ background: '#fff', border: '1px solid #ddd6fe', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                              <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#5b21b6' }}>🧩 Các cột thông tin đi kèm từng học sinh ({(campForm.customColumns || []).length} cột):</span>
                              <button
                                type="button"
                                onClick={() => setCampForm(prev => ({
                                  ...prev,
                                  customColumns: [...(prev.customColumns || []), { id: 'col_' + Date.now(), label: '', type: 'text', options: '', required: false }]
                                }))}
                                style={{ background: '#ede9fe', color: '#5b21b6', border: '1px solid #c4b5fd', padding: '4px 10px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                              >
                                + Thêm cột
                              </button>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              {(campForm.customColumns || []).map((col, cIdx) => (
                                <div key={col.id} style={{ display: 'grid', gridTemplateColumns: '1.6fr 0.9fr 1.4fr auto auto', gap: '6px', alignItems: 'center' }}>
                                  <input
                                    type="text"
                                    placeholder="Tên cột (VD: Size áo, Hoàn cảnh...)"
                                    value={col.label}
                                    onChange={e => {
                                      const next = [...campForm.customColumns];
                                      next[cIdx] = { ...col, label: e.target.value };
                                      setCampForm({ ...campForm, customColumns: next });
                                    }}
                                    style={{ padding: '5px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                                  />
                                  <select
                                    value={col.type}
                                    onChange={e => {
                                      const next = [...campForm.customColumns];
                                      next[cIdx] = { ...col, type: e.target.value };
                                      setCampForm({ ...campForm, customColumns: next });
                                    }}
                                    style={{ padding: '5px 6px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', background: '#fff' }}
                                  >
                                    <option value="text">Chữ ngắn</option>
                                    <option value="number">Số</option>
                                    <option value="select">Danh sách chọn</option>
                                    <option value="link">Link URL</option>
                                  </select>
                                  <input
                                    type="text"
                                    disabled={col.type !== 'select'}
                                    placeholder={col.type === 'select' ? 'Các lựa chọn (cách dấu phẩy)' : '—'}
                                    value={col.options || ''}
                                    onChange={e => {
                                      const next = [...campForm.customColumns];
                                      next[cIdx] = { ...col, options: e.target.value };
                                      setCampForm({ ...campForm, customColumns: next });
                                    }}
                                    style={{ padding: '5px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', background: col.type === 'select' ? '#fff' : '#f1f5f9' }}
                                  />
                                  <label style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '3px', cursor: 'pointer' }}>
                                    <input
                                      type="checkbox"
                                      checked={Boolean(col.required)}
                                      onChange={e => {
                                        const next = [...campForm.customColumns];
                                        next[cIdx] = { ...col, required: e.target.checked };
                                        setCampForm({ ...campForm, customColumns: next });
                                      }}
                                    />
                                    <span>Bắt buộc</span>
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => setCampForm(prev => ({ ...prev, customColumns: prev.customColumns.filter((_, i) => i !== cIdx) }))}
                                    style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          <button type="submit" style={{ width: '100%', padding: '10px', background: '#6d28d9', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13.5px', cursor: 'pointer' }}>
                            💾 Lưu & Mở Đợt Nộp Danh Sách
                          </button>
                        </form>
                      )}

                      {/* Danh sách chọn đợt */}
                      {yearCampaigns.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '24px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1', color: '#64748b', fontSize: '13px' }}>
                          Hiện chưa có đợt đề cử / nộp danh sách nào được mở. {userRole === 'admin' ? 'Bấm "➕ Tạo Đợt Nộp Danh Sách Mới" để khởi tạo.' : ''}
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                          {yearCampaigns.map(c => {
                            const isActive = activeCamp && String(activeCamp.id) === String(c.id);
                            const cnt = (nominationEntries || []).filter(e => String(e.campaignId) === String(c.id)).length;
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => { setSelectedCampId(c.id); setCampPickIds([]); setCampEntryValues({}); setCampEntryLinks({}); }}
                                style={{
                                  padding: '9px 14px',
                                  borderRadius: '8px',
                                  border: isActive ? '2px solid #6d28d9' : '1px solid #cbd5e1',
                                  background: isActive ? '#f5f3ff' : '#fff',
                                  color: isActive ? '#5b21b6' : '#334155',
                                  fontWeight: 'bold',
                                  fontSize: '12.5px',
                                  cursor: 'pointer',
                                  flexShrink: 0,
                                  textAlign: 'left'
                                }}
                              >
                                <div>{c.ten}</div>
                                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal', marginTop: '2px' }}>
                                  {cnt} hồ sơ đã nộp{c.hanChot ? ` • Hạn: ${c.hanChot}` : ''}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Chi tiết đợt đang chọn */}
                    {activeCamp && (
                      <div style={{ display: 'grid', gridTemplateColumns: userRole === 'chidoan' ? '1.15fr 1fr' : '1fr', gap: '18px' }}>
                        {/* Khối Chi đoàn nộp danh sách */}
                        {userRole === 'chidoan' && currentClass && (() => {
                          const myEntries = campEntries.filter(e => String(e.lopId) === String(currentClass.id));
                          const classStudents = (masterStudents || []).filter(s => {
                            if (String(s.lopId) !== String(currentClass.id)) return false;
                            if (activeCamp.doiTuongLoc === 'chi_dv') return Boolean(s.laDoanVien);
                            if (activeCamp.doiTuongLoc === 'chua_dv') return !s.laDoanVien;
                            return true;
                          });
                          const filteredStu = classStudents.filter(s => !campPickSearch.trim() || s.hoTen.toLowerCase().includes(campPickSearch.trim().toLowerCase()));
                          const pickedStudents = classStudents.filter(s => campPickIds.includes(s.id));
                          const maxPerClass = Number(activeCamp.gioiHanMoiLop) || 0;

                          return (
                            <div style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                              <h4 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '15.5px' }}>
                                ✍️ CHI ĐOÀN {currentClass.ten_lop} NỘP DANH SÁCH
                              </h4>
                              <p style={{ margin: '0 0 10px', fontSize: '12.5px', color: '#475569', lineHeight: 1.45 }}>{activeCamp.moTa}</p>
                              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px', fontSize: '11.5px' }}>
                                <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '5px', fontWeight: 'bold' }}>
                                  Đối tượng: {activeCamp.doiTuongLoc === 'chi_dv' ? 'Chỉ Đoàn viên' : (activeCamp.doiTuongLoc === 'chua_dv' ? 'Chỉ HS chưa là ĐV' : 'Tất cả HS lớp')}
                                </span>
                                <span style={{ background: '#fef3c7', color: '#b45309', padding: '3px 8px', borderRadius: '5px', fontWeight: 'bold' }}>
                                  Chỉ tiêu: {maxPerClass > 0 ? `Tối đa ${maxPerClass} HS/lớp (Đã nộp ${myEntries.length})` : 'Không giới hạn'}
                                </span>
                              </div>

                              <input
                                type="text"
                                placeholder="🔍 Tìm nhanh tên học sinh trong lớp..."
                                value={campPickSearch}
                                onChange={e => setCampPickSearch(e.target.value)}
                                style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', marginBottom: '8px', boxSizing: 'border-box' }}
                              />
                              <div style={{ maxHeight: '165px', overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '6px', background: '#f8fafc', marginBottom: '12px' }}>
                                {filteredStu.length === 0 ? (
                                  <div style={{ fontSize: '12px', color: '#64748b', padding: '8px' }}>Không có học sinh phù hợp điều kiện lọc.</div>
                                ) : filteredStu.map(stu => {
                                  const checked = campPickIds.includes(stu.id);
                                  const alreadySubmitted = myEntries.some(e => String(e.studentId) === String(stu.id) || String(e.hoTen).toLowerCase() === String(stu.hoTen).toLowerCase());
                                  return (
                                    <label key={stu.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 6px', borderRadius: '4px', cursor: alreadySubmitted ? 'not-allowed' : 'pointer', background: checked ? '#ede9fe' : 'transparent', opacity: alreadySubmitted ? 0.55 : 1, fontSize: '12.5px' }}>
                                      <input
                                        type="checkbox"
                                        disabled={alreadySubmitted}
                                        checked={checked}
                                        onChange={() => {
                                          if (!checked && maxPerClass > 0 && myEntries.length + campPickIds.length >= maxPerClass) {
                                            alert(`⚠️ Đợt này giới hạn tối đa ${maxPerClass} học sinh mỗi lớp!`);
                                            return;
                                          }
                                          setCampPickIds(prev => checked ? prev.filter(id => id !== stu.id) : [...prev, stu.id]);
                                        }}
                                      />
                                      <span style={{ fontWeight: checked ? 'bold' : 'normal' }}>{stu.hoTen}</span>
                                      <span style={{ fontSize: '11px', color: '#64748b', marginLeft: 'auto' }}>
                                        {alreadySubmitted ? '✓ Đã nộp' : (stu.ngaySinh || '')}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>

                              {pickedStudents.length > 0 && (
                                <form
                                  onSubmit={e => {
                                    e.preventDefault();
                                    const cols = (activeCamp.customColumns || []).filter(c => c.label.trim());
                                    for (const stu of pickedStudents) {
                                      const vals = campEntryValues[stu.id] || {};
                                      for (const col of cols) {
                                        if (col.required && !String(vals[col.id] || '').trim()) {
                                          alert(`⚠️ Vui lòng điền "${col.label}" cho học sinh ${stu.hoTen}!`);
                                          return;
                                        }
                                      }
                                      if (activeCamp.yeuCauMinhChung && !String(campEntryLinks[stu.id] || '').trim()) {
                                        alert(`⚠️ Vui lòng dán Link Google Drive minh chứng cho học sinh ${stu.hoTen}!`);
                                        return;
                                      }
                                    }
                                    const newItems = pickedStudents.map((stu, idx) => ({
                                      id: Date.now() + idx,
                                      campaignId: activeCamp.id,
                                      lopId: currentClass.id,
                                      tenLop: currentClass.ten_lop,
                                      khoi: currentClass.khoi,
                                      studentId: stu.id,
                                      hoTen: stu.hoTen,
                                      ngaySinh: stu.ngaySinh || '',
                                      gioiTinh: stu.gioiTinh || '',
                                      laDoanVien: Boolean(stu.laDoanVien),
                                      customData: campEntryValues[stu.id] || {},
                                      linkMinhChung: campEntryLinks[stu.id] || '',
                                      trangThai: activeCamp.yeuCauDuyet ? 'cho_duyet' : 'da_duyet',
                                      ngayNop: new Date().toLocaleDateString('vi-VN'),
                                      nguoiNop: `Chi đoàn ${currentClass.ten_lop}`
                                    }));
                                    handleSubmitNominationEntries(activeCamp.id, newItems);
                                    setCampPickIds([]);
                                    setCampEntryValues({});
                                    setCampEntryLinks({});
                                    alert(`✓ Đã nộp thành công ${newItems.length} học sinh vào đợt "${activeCamp.ten}"!`);
                                  }}
                                >
                                  <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#5b21b6', marginBottom: '8px' }}>
                                    📝 Điền thông tin chi tiết cho {pickedStudents.length} học sinh đã chọn:
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '260px', overflowY: 'auto', marginBottom: '12px' }}>
                                    {pickedStudents.map(stu => (
                                      <div key={stu.id} style={{ background: '#faf5ff', border: '1px solid #ddd6fe', borderRadius: '8px', padding: '10px' }}>
                                        <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '13px', marginBottom: '6px' }}>{stu.hoTen}</div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
                                          {(activeCamp.customColumns || []).filter(c => c.label.trim()).map(col => (
                                            <div key={col.id}>
                                              <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#475569', marginBottom: '2px' }}>
                                                {col.label}{col.required ? ' *' : ''}:
                                              </label>
                                              {col.type === 'select' ? (
                                                <select
                                                  value={campEntryValues[stu.id]?.[col.id] || ''}
                                                  onChange={e => setCampEntryValues(prev => ({ ...prev, [stu.id]: { ...(prev[stu.id] || {}), [col.id]: e.target.value } }))}
                                                  style={{ width: '100%', padding: '5px 7px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', background: '#fff' }}
                                                >
                                                  <option value="">-- Chọn --</option>
                                                  {String(col.options || '').split(',').map(opt => opt.trim()).filter(Boolean).map(opt => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                  ))}
                                                </select>
                                              ) : (
                                                <input
                                                  type={col.type === 'number' ? 'number' : (col.type === 'link' ? 'url' : 'text')}
                                                  step={col.type === 'number' ? '0.1' : undefined}
                                                  value={campEntryValues[stu.id]?.[col.id] || ''}
                                                  onChange={e => setCampEntryValues(prev => ({ ...prev, [stu.id]: { ...(prev[stu.id] || {}), [col.id]: e.target.value } }))}
                                                  style={{ width: '100%', padding: '5px 7px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                                                />
                                              )}
                                            </div>
                                          ))}
                                          {activeCamp.yeuCauMinhChung && (
                                            <div>
                                              <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', color: '#b91c1c', marginBottom: '2px' }}>Link Drive minh chứng *</label>
                                              <input
                                                type="text"
                                                placeholder="https://drive.google.com/..."
                                                value={campEntryLinks[stu.id] || ''}
                                                onChange={e => setCampEntryLinks(prev => ({ ...prev, [stu.id]: e.target.value }))}
                                                style={{ width: '100%', padding: '5px 7px', borderRadius: '5px', border: '1px solid #fca5a5', fontSize: '12px', boxSizing: 'border-box' }}
                                              />
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  <button type="submit" style={{ width: '100%', padding: '10px', background: '#6d28d9', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13.5px', cursor: 'pointer' }}>
                                    Gửi Danh Sách ({pickedStudents.length} HS) ➜
                                  </button>
                                </form>
                              )}
                            </div>
                          );
                        })()}

                        {/* Bảng tổng hợp danh sách đã nộp (Admin xem toàn trường & duyệt; Chi đoàn xem lớp mình) */}
                        <div style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '18px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                          {(() => {
                            const visibleEntries = campEntries.filter(en => {
                              if (userRole === 'chidoan' && currentClass && String(en.lopId) !== String(currentClass.id)) return false;
                              if (userRole === 'admin' && campAdminGradeFilter !== 'all' && String(en.khoi) !== String(campAdminGradeFilter)) return false;
                              if (campAdminStatusFilter !== 'all' && en.trangThai !== campAdminStatusFilter) return false;
                              return true;
                            });
                            const submittedClassesCount = new Set(campEntries.map(e => String(e.lopId))).size;
                            const statusBadge = (st) => {
                              if (st === 'da_duyet') return { bg: '#dcfce7', color: '#15803d', txt: '✓ Đã duyệt' };
                              if (st === 'du_phong') return { bg: '#fef3c7', color: '#b45309', txt: '⏳ Dự phòng' };
                              if (st === 'tu_choi') return { bg: '#fee2e2', color: '#b91c1c', txt: '✕ Từ chối' };
                              return { bg: '#e0f2fe', color: '#0369a1', txt: '⏳ Chờ duyệt' };
                            };

                            return (
                              <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                                  <div>
                                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '15.5px' }}>
                                      📊 {userRole === 'admin' ? `Tổng Hợp Toàn Trường (${visibleEntries.length} HS • ${submittedClassesCount}/58 lớp đã nộp)` : `Danh Sách Lớp Đã Nộp (${visibleEntries.length} HS)`}
                                    </h4>
                                  </div>
                                  {userRole === 'admin' && (
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                      {activeCamp.loaiMau === 'cam_tinh_doan' && (
                                        <button
                                          type="button"
                                          onClick={() => handleAdmitDoanVienFromCampaign(activeCamp.id)}
                                          style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                        >
                                          🎖️ Kết nạp ĐV cho HS đã duyệt
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={exportCampaignExcel}
                                        style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                      >
                                        📥 Xuất Excel Tổng Hợp
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (window.confirm(`Xóa đợt "${activeCamp.ten}" và toàn bộ hồ sơ trong đợt này?`)) {
                                            handleDeleteNominationCampaign(activeCamp.id);
                                          }
                                        }}
                                        style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                      >
                                        🗑️ Xóa đợt
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {userRole === 'admin' && (
                                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                                    <select value={campAdminGradeFilter} onChange={e => setCampAdminGradeFilter(e.target.value)} style={{ padding: '5px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px' }}>
                                      <option value="all">Tất cả Khối</option>
                                      <option value="10">Khối 10</option>
                                      <option value="11">Khối 11</option>
                                      <option value="12">Khối 12</option>
                                    </select>
                                    <select value={campAdminStatusFilter} onChange={e => setCampAdminStatusFilter(e.target.value)} style={{ padding: '5px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px' }}>
                                      <option value="all">Tất cả trạng thái</option>
                                      <option value="cho_duyet">Chờ duyệt</option>
                                      <option value="da_duyet">Đã duyệt</option>
                                      <option value="du_phong">Dự phòng</option>
                                      <option value="tu_choi">Từ chối</option>
                                    </select>
                                  </div>
                                )}

                                {visibleEntries.length === 0 ? (
                                  <div style={{ textAlign: 'center', padding: '20px', color: '#64748b', fontSize: '13px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                                    Chưa có hồ sơ nào trong danh sách này.
                                  </div>
                                ) : (
                                  <div style={{ maxHeight: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {visibleEntries.map((en, idx) => {
                                      const sb = statusBadge(en.trangThai);
                                      return (
                                        <div key={en.id} style={{ padding: '10px 12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
                                          <div style={{ flex: '1 1 260px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                              <strong style={{ color: '#005baa', fontSize: '13.5px' }}>{idx + 1}. {en.hoTen} ({en.tenLop})</strong>
                                              <span style={{ background: sb.bg, color: sb.color, padding: '2px 7px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}>{sb.txt}</span>
                                            </div>
                                            <div style={{ fontSize: '12px', color: '#334155', marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                              {(activeCamp.customColumns || []).filter(c => c.label.trim()).map(col => (
                                                <span key={col.id}><strong>{col.label}:</strong> {en.customData?.[col.id] || '—'}</span>
                                              ))}
                                            </div>
                                            {en.linkMinhChung && (
                                              <div style={{ fontSize: '11.5px', marginTop: '3px' }}>
                                                <a href={en.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: '#0284c7', fontWeight: 'bold' }}>🔗 Xem minh chứng ↗</a>
                                              </div>
                                            )}
                                            {en.ghiChuAdmin && (
                                              <div style={{ fontSize: '11.5px', color: '#b45309', marginTop: '2px' }}>Ghi chú BTC: {en.ghiChuAdmin}</div>
                                            )}
                                          </div>

                                          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                                            {userRole === 'admin' && (
                                              <>
                                                <button type="button" onClick={() => handleAuditNominationEntry(en.id, 'da_duyet')} style={{ background: '#dcfce7', color: '#15803d', border: 'none', padding: '4px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>✓ Duyệt</button>
                                                <button type="button" onClick={() => handleAuditNominationEntry(en.id, 'du_phong')} style={{ background: '#fef3c7', color: '#b45309', border: 'none', padding: '4px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>⏳ Dự phòng</button>
                                                <button type="button" onClick={() => {
                                                  const lyDo = window.prompt(`Nhập lý do từ chối ${en.hoTen}:`, en.ghiChuAdmin || '');
                                                  if (lyDo !== null) handleAuditNominationEntry(en.id, 'tu_choi', lyDo);
                                                }} style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '4px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>✕ Từ chối</button>
                                              </>
                                            )}
                                            {(userRole === 'admin' || (userRole === 'chidoan' && en.trangThai !== 'da_duyet')) && (
                                              <button type="button" onClick={() => { if (window.confirm(`Xóa hồ sơ "${en.hoTen}"?`)) handleDeleteNominationEntry(en.id); }} style={{ background: '#f1f5f9', color: '#dc2626', border: 'none', padding: '4px 7px', borderRadius: '5px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}>🗑️</button>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

            </div>
          );
        })()}

    </>
  );
}
