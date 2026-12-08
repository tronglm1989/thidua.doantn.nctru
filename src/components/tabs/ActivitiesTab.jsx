import React, { useState } from 'react';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { getActivityDeadlineInfo } from '../../data/criteriaAndYears';

export default function ActivitiesTab({ ctx }) {
  const {
    actClassSearch, actDetailTab, actFilterStatus, activeTab, activitiesList, activityRegistrations, activityResults, getLiveClassOrg, activityRoster, classRegData, clbActivityRegData, currentClass, currentClb, currentTime, getEligibleClasses, handleConfirmExtractedRoster, handleSelectRosterFromMaster, handleApprovePrize, handleDeleteActivity, handleDeletePrize, handleOpenPrizeModal, handleDownloadRosterTemplate, handleExportMasterRosterToExcel, handleOpenEditModal, handleOpenResultModal, handleRegisterActivitySubmit, handleRegisterActivitySubmitClb, handleRosterFileUpload, isArchiveYear, isCurrentClassEligible, isExecutiveLeader, masterStudents, movementPrizesList, previewExtractedList, previewFileName, rosterGradeFilter, rosterSearch, selectedAcademicYear, selectedActId, setActClassSearch, setActDetailTab, setActFilterStatus, setActMsg, setClassRegData, setClbActivityRegData, setRosterGradeFilter, setRosterSearch, setSelectedActId, setShowCreateActModal, setShowPrizeModal, userRole
  } = ctx;
  const [prizeTypeFilter, setPrizeTypeFilter] = useState('all');
  const [prizeLevelFilter, setPrizeLevelFilter] = useState('all');
  const [actPickSearch, setActPickSearch] = useState('');
  const [editingRegActId, setEditingRegActId] = useState(null);
  const [actPickIds, setActPickIds] = useState([]);
  const [showPrizeBoard, setShowPrizeBoard] = useState(false);

  return (
    <>
        {activeTab === 'activities' && (
          <div style={{ marginBottom: '35px' }}>
            {/* Header phân hệ hoạt động */}
            <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ background: '#0284c7', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                      CỔNG ĐIỀU HÀNH PHONG TRÀO
                    </span>
                    <h2 style={{ margin: 0, color: '#005baa', fontSize: '22px' }}>
                      ĐĂNG KÝ HOẠT ĐỘNG ĐOÀN & PHONG TRÀO HỌC SINH
                    </h2>
                  </div>
                  <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '14px' }}>
                    Theo dõi tiến độ đăng ký, thời gian diễn ra và kết chuyển điểm thi đua cho 58 Chi đoàn THPT Nguyễn Công Trứ.
                  </p>
                </div>

                {userRole === 'admin' && isExecutiveLeader && !isArchiveYear && (
                  <button
                    onClick={() => setShowCreateActModal(true)}
                    style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                  >
                    <span>➕</span> Tạo Hoạt Động / Phong Trào Mới
                  </button>
                )}
              </div>

              {/* KHỐI VINH DANH THÀNH TÍCH PHONG TRÀO CÁC CẤP & ĐIỂM THƯỞNG MỤC VI.6 (Mặc định thu gọn 1 dòng) */}
              <div style={{ background: 'linear-gradient(135deg, #fefce8 0%, #fff 100%)', border: '1.5px solid #fde68a', borderRadius: '12px', padding: showPrizeBoard ? '18px 20px' : '12px 18px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(234,179,8,0.08)' }}>
                {(() => {
                  const yearPrizesAll = (movementPrizesList || []).filter(pz => !pz.namHoc || pz.namHoc === selectedAcademicYear);
                  const pendingCnt = yearPrizesAll.filter(p => p.trangThai === 'cho_duyet').length;
                  const myClassCnt = (userRole === 'chidoan' && currentClass)
                    ? yearPrizesAll.filter(p => String(p.lopId) === String(currentClass.id) || (Array.isArray(p.lienMinhLopIds) && p.lienMinhLopIds.map(String).includes(String(currentClass.id)))).length
                    : 0;
                  return (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: showPrizeBoard ? '14px' : '0', borderBottom: showPrizeBoard ? '1.5px solid #fef08a' : 'none', paddingBottom: showPrizeBoard ? '12px' : '0' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '20px' }}>🏆</span>
                        <h3 style={{ margin: 0, color: '#b45309', fontSize: '15.5px', fontWeight: '800' }}>
                          BẢNG VINH DANH GIẢI THƯỞNG PHONG TRÀO (MỤC VI.6)
                        </h3>
                        <span style={{ background: '#fef3c7', color: '#92400e', padding: '2px 9px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold' }}>
                          🏅 {yearPrizesAll.length} giải
                        </span>
                        {userRole === 'chidoan' && currentClass && (
                          <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 9px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold' }}>
                            Lớp {currentClass.ten_lop}: {myClassCnt} giải
                          </span>
                        )}
                        {userRole === 'admin' && pendingCnt > 0 && (
                          <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '2px 9px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold' }}>
                            ⏳ {pendingCnt} chờ duyệt
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {userRole === 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleOpenPrizeModal(null)}
                            style={{ background: '#d97706', color: '#fff', border: 'none', padding: '7px 13px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                          >
                            <span>🎖️</span> Trao Giải VI.6
                          </button>
                        )}
                        {userRole === 'chidoan' && currentClass && (
                          <button
                            type="button"
                            onClick={() => handleOpenPrizeModal(null)}
                            style={{ background: '#005baa', color: '#fff', border: 'none', padding: '7px 13px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                          >
                            <span>🏅</span> Khai Báo Giải Thưởng Của Lớp
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowPrizeBoard(prev => !prev)}
                          style={{ background: showPrizeBoard ? '#f1f5f9' : '#fff', color: '#b45309', border: '1.5px solid #f59e0b', padding: '6px 13px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                        >
                          <span>{showPrizeBoard ? '🔼 Thu gọn' : `🔽 Xem Bảng Vinh Danh (${yearPrizesAll.length})`}</span>
                        </button>
                      </div>
                    </div>
                  );
                })()}
                {showPrizeBoard && (
                  <>

                {movementPrizesList.length > 0 && (() => {
                  const CAP_OPTIONS = [
                    { id: 'quoc_te', label: '🌍 Cấp Quốc Tế' },
                    { id: 'quoc_gia', label: '🇻🇳 Cấp Quốc Gia' },
                    { id: 'khu_vuc', label: '🏅 Cấp Khu Vực' },
                    { id: 'thanh_pho', label: '🏙️ Cấp Thành Phố' },
                    { id: 'phuong', label: '🏘️ Cấp Phường' },
                    { id: 'truong', label: '🏫 Cấp Trường' }
                  ];
                  const presentCaps = CAP_OPTIONS.filter(c => movementPrizesList.some(p => (p.capGiai || 'truong') === c.id));
                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginRight: '4px' }}>Lọc hình thức:</span>
                        {[
                          { id: 'all', label: `Tất cả (${movementPrizesList.length})` },
                          { id: 'tap_the', label: `🏆 Tập thể (${movementPrizesList.filter(p => (p.hinhThuc || 'tap_the') === 'tap_the').length})` },
                          { id: 'ca_nhan', label: `👤 Cá nhân (${movementPrizesList.filter(p => p.hinhThuc === 'ca_nhan').length})` },
                          { id: 'nhom_tac_gia', label: `👥 Nhóm (${movementPrizesList.filter(p => p.hinhThuc === 'nhom_tac_gia').length})` },
                          { id: 'lien_minh', label: `🤝 Đội Liên minh (${movementPrizesList.filter(p => p.hinhThuc === 'lien_minh').length})` }
                        ].map(f => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setPrizeTypeFilter(f.id)}
                            style={{
                              padding: '4px 10px',
                              borderRadius: '6px',
                              border: 'none',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              background: prizeTypeFilter === f.id ? '#b45309' : '#fef3c7',
                              color: prizeTypeFilter === f.id ? '#fff' : '#92400e'
                            }}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      {presentCaps.length > 1 && (
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginRight: '4px' }}>Lọc cấp giải:</span>
                          <button
                            type="button"
                            onClick={() => setPrizeLevelFilter('all')}
                            style={{
                              padding: '4px 10px',
                              borderRadius: '6px',
                              border: 'none',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              background: prizeLevelFilter === 'all' ? '#005baa' : '#e0f2fe',
                              color: prizeLevelFilter === 'all' ? '#fff' : '#0369a1'
                            }}
                          >
                            Tất cả cấp
                          </button>
                          {presentCaps.map(c => {
                            const cnt = movementPrizesList.filter(p => (p.capGiai || 'truong') === c.id).length;
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => setPrizeLevelFilter(c.id)}
                                style={{
                                  padding: '4px 10px',
                                  borderRadius: '6px',
                                  border: 'none',
                                  fontSize: '12px',
                                  fontWeight: 'bold',
                                  cursor: 'pointer',
                                  background: prizeLevelFilter === c.id ? '#005baa' : '#e0f2fe',
                                  color: prizeLevelFilter === c.id ? '#fff' : '#0369a1'
                                }}
                              >
                                {c.label} ({cnt})
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {(() => {
                  const pendingCount = movementPrizesList.filter(p => p.trangThai === 'cho_duyet').length;
                  if (pendingCount > 0 && (userRole === 'admin' || userRole === 'chidoan')) {
                    return (
                      <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '9px 14px', marginBottom: '14px', fontSize: '12.5px', color: '#92400e', fontWeight: '600' }}>
                        ⏳ Hiện có <strong>{pendingCount}</strong> giải thưởng do Chi đoàn khai báo đang chờ Trợ lý Thanh niên kiểm tra minh chứng & phê duyệt.
                      </div>
                    );
                  }
                  return null;
                })()}

                {movementPrizesList.length === 0 ? (
                  <div style={{ background: '#fff', border: '1px dashed #cbd5e1', borderRadius: '10px', padding: '24px 20px', textAlign: 'center', color: '#64748b' }}>
                    <div style={{ fontSize: '28px', marginBottom: '6px' }}>🌟</div>
                    <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '14px' }}>
                      Chưa có Chi đoàn nào được ghi nhận giải thưởng phong trào trong đợt này.
                    </div>
                    <div style={{ fontSize: '12px', marginTop: '4px' }}>
                      Bí thư lớp có thể bấm "Khai Báo Giải Thưởng Của Lớp" (kèm link minh chứng) để gửi Trợ lý Thanh niên phê duyệt cộng điểm Mục VI.6.
                    </div>
                  </div>
                ) : (() => {
                  const CAP_ORDER = { quoc_te: 1, quoc_gia: 2, khu_vuc: 3, thanh_pho: 4, phuong: 5, truong: 6 };
                  const HANG_ORDER = { nhat: 1, nhi: 2, ba: 3, khuyen_khich: 4 };

                  const filteredPrizes = movementPrizesList.filter(pz => {
                    if (pz.namHoc && pz.namHoc !== selectedAcademicYear) return false;
                    const matchType = prizeTypeFilter === 'all' || (pz.hinhThuc || 'tap_the') === prizeTypeFilter;
                    const matchLevel = prizeLevelFilter === 'all' || (pz.capGiai || 'truong') === prizeLevelFilter;
                    return matchType && matchLevel;
                  });

                  if (filteredPrizes.length === 0) {
                    return (
                      <div style={{ background: '#fff', border: '1px dashed #cbd5e1', borderRadius: '10px', padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                        Không có giải thưởng nào khớp với bộ lọc đang chọn.
                      </div>
                    );
                  }

                  const groupMap = new Map();
                  filteredPrizes.forEach(pz => {
                    const cap = pz.capGiai || 'truong';
                    const contestName = (pz.tenPhongTrao || 'Cuộc thi / Phong trào khác').trim();
                    const key = `${cap}__${contestName.toLowerCase()}`;
                    if (!groupMap.has(key)) {
                      groupMap.set(key, {
                        key,
                        capGiai: cap,
                        capGiaiLabel: pz.capGiaiLabel || 'Cấp Trường',
                        tenPhongTrao: contestName,
                        items: []
                      });
                    }
                    groupMap.get(key).items.push(pz);
                  });

                  const groupedContests = Array.from(groupMap.values()).sort((a, b) => {
                    const ca = CAP_ORDER[a.capGiai] || 99;
                    const cb = CAP_ORDER[b.capGiai] || 99;
                    if (ca !== cb) return ca - cb;
                    return a.tenPhongTrao.localeCompare(b.tenPhongTrao, 'vi');
                  });

                  groupedContests.forEach(grp => {
                    grp.items.sort((a, b) => {
                      const ha = HANG_ORDER[a.hangGiai] || 99;
                      const hb = HANG_ORDER[b.hangGiai] || 99;
                      if (ha !== hb) return ha - hb;
                      return String(a.tenLop || '').localeCompare(String(b.tenLop || ''), 'vi');
                    });
                  });

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {groupedContests.map(grp => (
                        <div
                          key={grp.key}
                          style={{
                            background: '#fff',
                            border: '1.5px solid #fde68a',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            boxShadow: '0 2px 8px rgba(217,119,6,0.06)'
                          }}
                        >
                          {/* Tiêu đề nhóm cuộc thi */}
                          <div style={{ background: 'linear-gradient(90deg, #fffbeb 0%, #fef3c7 100%)', padding: '10px 16px', borderBottom: '1px solid #fde68a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <span style={{ background: '#b45309', color: '#fff', padding: '3px 9px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 'bold' }}>
                                {grp.capGiaiLabel}
                              </span>
                              <span style={{ fontWeight: '800', color: '#1e293b', fontSize: '14.5px' }}>
                                {grp.tenPhongTrao}
                              </span>
                            </div>
                            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#92400e', background: '#fff', padding: '2px 10px', borderRadius: '12px', border: '1px solid #fcd34d' }}>
                              {grp.items.length} giải thưởng
                            </span>
                          </div>

                          {/* Danh sách xếp hạng từ trên xuống dưới (Nhất -> Nhì -> Ba -> Khuyến Khích) */}
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {grp.items.map((pz, rIdx) => {
                              const st = pz.trangThai || 'da_duyet';
                              const isPending = st === 'cho_duyet';
                              const isRejected = st === 'tu_choi';
                              const isApproved = st === 'da_duyet';
                              const isMyPrize = userRole === 'chidoan' && currentClass && (String(pz.lopId) === String(currentClass.id) || (Array.isArray(pz.lienMinhLopIds) && pz.lienMinhLopIds.includes(currentClass.id)));
                              const canClassEdit = isMyPrize && !isApproved;
                              const canAdminManage = userRole === 'admin';
                              const hangBg = pz.hangGiai === 'nhat' ? '#fef3c7' : (pz.hangGiai === 'nhi' ? '#f1f5f9' : (pz.hangGiai === 'ba' ? '#ffedd5' : '#f8fafc'));
                              const hangColor = pz.hangGiai === 'nhat' ? '#b45309' : (pz.hangGiai === 'nhi' ? '#334155' : (pz.hangGiai === 'ba' ? '#c2410c' : '#475569'));

                              return (
                                <div
                                  key={pz.id}
                                  style={{
                                    padding: '11px 16px',
                                    borderTop: rIdx > 0 ? '1px solid #f1f5f9' : 'none',
                                    background: isPending ? '#fffdf5' : (isRejected ? '#fff5f5' : '#fff'),
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: '10px'
                                  }}
                                >
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: '1 1 320px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                      <span style={{ background: hangBg, color: hangColor, border: '1px solid rgba(0,0,0,0.08)', padding: '3px 9px', borderRadius: '6px', fontSize: '12.5px', fontWeight: '800' }}>
                                        {pz.hangGiaiLabel}
                                      </span>
                                      <span style={{ fontSize: '14.5px', fontWeight: '800', color: '#005baa' }}>
                                        {pz.hinhThuc === 'lien_minh' && Array.isArray(pz.lienMinhTenLops) && pz.lienMinhTenLops.length > 0
                                          ? `🤝 Liên minh ${pz.lienMinhTenLops.join(' – ')}`
                                          : `Chi đoàn ${pz.tenLop}`}
                                      </span>
                                      <span style={{
                                        background: pz.hinhThuc === 'ca_nhan' ? '#e0f2fe' : (pz.hinhThuc === 'nhom_tac_gia' ? '#f3e8ff' : (pz.hinhThuc === 'lien_minh' ? '#dbeafe' : '#f1f5f9')),
                                        color: pz.hinhThuc === 'ca_nhan' ? '#0369a1' : (pz.hinhThuc === 'nhom_tac_gia' ? '#7e22ce' : (pz.hinhThuc === 'lien_minh' ? '#1d4ed8' : '#475569')),
                                        padding: '2px 7px',
                                        borderRadius: '4px',
                                        fontSize: '11px',
                                        fontWeight: 'bold'
                                      }}>
                                        {pz.hinhThuc === 'ca_nhan' ? '👤 Cá nhân' : (pz.hinhThuc === 'nhom_tac_gia' ? '👥 Nhóm' : (pz.hinhThuc === 'lien_minh' ? '🤝 Đội Liên minh' : '🏆 Tập thể'))}
                                      </span>
                                      {pz.hinhThuc === 'lien_minh' && Array.isArray(pz.lienMinhLopIds) && pz.lienMinhLopIds.length > 0 && (
                                        <span style={{ fontSize: '11px', color: '#0369a1', background: '#f0f9ff', padding: '2px 7px', borderRadius: '4px', fontWeight: '600' }}>
                                          {pz.cheDoChiaDiem === 'cong_tron'
                                            ? `Cộng trọn +${pz.diemCong}đ/lớp`
                                            : `Chia đều +${(parseFloat(pz.diemCong) / pz.lienMinhLopIds.length).toFixed(2)}đ/lớp`}
                                        </span>
                                      )}
                                    </div>

                                    {Array.isArray(pz.thanhVienNames) && pz.thanhVienNames.length > 0 && (
                                      <div style={{ fontSize: '12.5px', color: '#0f172a' }}>
                                        <strong>{(pz.hinhThuc === 'nhom_tac_gia' || pz.hinhThuc === 'lien_minh') ? '👥 Thành viên đạt giải:' : '👤 Học sinh đạt giải:'}</strong> {pz.thanhVienNames.join(', ')}
                                      </div>
                                    )}

                                    {isRejected && pz.lyDoTuChoi && (
                                      <div style={{ fontSize: '11.5px', color: '#b91c1c', background: '#fef2f2', padding: '3px 8px', borderRadius: '4px', display: 'inline-block' }}>
                                        Lý do từ chối: {pz.lyDoTuChoi}
                                      </div>
                                    )}

                                    <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                                      <span>Ngày: {pz.ngayQuyetDinh} • Số: {pz.soQuyetDinh}</span>
                                      {pz.minhChung && (
                                        <a href={pz.minhChung} target="_blank" rel="noopener noreferrer" style={{ color: '#0284c7', fontWeight: 'bold', textDecoration: 'none' }}>
                                          🔗 Xem minh chứng
                                        </a>
                                      )}
                                    </div>
                                  </div>

                                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                                    {isApproved ? (
                                      <span style={{ fontWeight: '800', color: '#16a34a', fontSize: '12.5px', background: '#f0fdf4', padding: '3px 9px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                                        ✅ +{pz.diemCong} đ (Mục VI.6)
                                      </span>
                                    ) : isPending ? (
                                      <span style={{ background: '#fef3c7', color: '#b45309', padding: '3px 9px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 'bold' }}>
                                        ⏳ Chờ Trợ lý TN duyệt (+{pz.diemCong}đ)
                                      </span>
                                    ) : (
                                      <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '3px 9px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 'bold' }}>
                                        ❌ Từ chối duyệt
                                      </span>
                                    )}

                                    {(canAdminManage || canClassEdit) && (
                                      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                                        {canAdminManage && !isApproved && (
                                          <button
                                            type="button"
                                            onClick={() => handleApprovePrize(pz.id, true)}
                                            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '4px 9px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                          >
                                            ✓ Duyệt & Cộng điểm
                                          </button>
                                        )}
                                        {canAdminManage && isPending && (
                                          <button
                                            type="button"
                                            onClick={() => handleApprovePrize(pz.id, false)}
                                            style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '4px 9px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                          >
                                            ✕ Từ chối
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => handleOpenPrizeModal(pz)}
                                          style={{ background: '#eff6ff', color: '#005baa', border: '1px solid #bfdbfe', padding: '4px 9px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                        >
                                          ✏️ Sửa
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeletePrize(pz.id)}
                                          style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '4px 9px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                        >
                                          🗑️ Xóa
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
                  </>
                )}
              </div>

              {/* Danh sách tabs các hoạt động */}
              <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '6px' }}>
                {activitiesList.filter(act => !act.namHoc || act.namHoc === selectedAcademicYear).map(act => {
                  const isSelected = selectedActId === act.id;
                  const isBatBuoc = act.tinhChat === 'BAT_BUOC';
                  const statusInfo = getActivityDeadlineInfo(act, currentTime);
                  return (
                    <button
                      key={act.id}
                      onClick={() => { setSelectedActId(act.id); setActFilterStatus('all'); setActMsg({ type: '', text: '' }); }}
                      style={{
                        padding: '12px 18px',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid #005baa' : (statusInfo.isUrgent ? '2px solid #ea580c' : '1px solid #cbd5e1'),
                        background: isSelected ? '#eff6ff' : (statusInfo.isUrgent ? '#fff7ed' : '#f8fafc'),
                        textAlign: 'left',
                        cursor: 'pointer',
                        minWidth: '250px',
                        flexShrink: 0,
                        boxShadow: statusInfo.isUrgent ? '0 2px 8px rgba(234,88,12,0.15)' : 'none'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: isSelected ? '#005baa' : '#64748b' }}>
                          {act.ma}
                        </span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', background: isBatBuoc ? '#fee2e2' : '#dcfce7', color: isBatBuoc ? '#b91c1c' : '#15803d' }}>
                            {isBatBuoc ? 'Bắt buộc' : 'Khuyến khích'}
                          </span>
                          <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', background: statusInfo.bgColor, color: statusInfo.color, border: `1px solid ${statusInfo.badgeColor}` }}>
                            {statusInfo.icon} {statusInfo.shortLabel}
                          </span>
                        </div>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e293b', lineHeight: 1.3, marginBottom: '6px' }}>
                        {act.ten.length > 40 ? act.ten.slice(0, 40) + '...' : act.ten}
                      </div>
                      <div style={{ fontSize: '11px', color: statusInfo.isUrgent ? '#ea580c' : '#64748b', fontWeight: statusInfo.isUrgent ? 'bold' : 'normal', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span>⏳</span> {statusInfo.countdownText}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chi tiết hoạt động được chọn */}
            {(() => {
              const yearActs = activitiesList.filter(a => !a.namHoc || a.namHoc === selectedAcademicYear);
              const act = yearActs.find(a => a.id === selectedActId) || yearActs[0];
              if (!act) return null;

              const eligibleClasses = getEligibleClasses(act);
              const totalEligibleCount = eligibleClasses.length;
              const actRegs = activityRegistrations[act.id] || {};
              const registeredCount = Object.keys(actRegs).filter(k => eligibleClasses.some(c => String(c.id) === String(k))).length;
              const percent = totalEligibleCount > 0 ? ((registeredCount / totalEligibleCount) * 100).toFixed(1) : 0;
              const isEligibleForMe = isCurrentClassEligible(act);
              const myReg = (userRole === 'chidoan' && currentClass) ? actRegs[currentClass.id] : null;

              // Lọc danh sách lớp
              const filteredEligible = eligibleClasses.filter(c => {
                const isReg = Boolean(actRegs[c.id]);
                if (actFilterStatus === 'registered' && !isReg) return false;
                if (actFilterStatus === 'not_registered' && isReg) return false;
                if (actClassSearch) {
                  const s = actClassSearch.toLowerCase();
                  return c.ten_lop.toLowerCase().includes(s) || c.gv.toLowerCase().includes(s);
                }
                return true;
              });

              return (
                <div>
                  {/* THANH CHUYỂN TAB XEM: CHI TIẾT TIẾN ĐỘ VS BẢNG TỔNG HỢP MASTER TOÀN TRƯỜNG */}
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '18px', background: '#fff', padding: '6px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0' }}>
                    <button
                      type="button"
                      onClick={() => setActDetailTab('info')}
                      style={{ flex: 1, padding: '10px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: actDetailTab === 'info' ? '#005baa' : 'transparent', color: actDetailTab === 'info' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                      <span>📋</span> 01. Chi Tiết Hoạt Động & Tiến Độ 58 Lớp ({registeredCount}/{totalEligibleCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActDetailTab('roster')}
                      style={{ flex: 1, padding: '10px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: actDetailTab === 'roster' ? '#005baa' : 'transparent', color: actDetailTab === 'roster' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                      <span>👥</span> 02. Bảng Tổng Hợp Danh Sách Toàn Trường ({activityRoster.filter(r => r.actId === act.id).length} học sinh)
                    </button>
                  </div>

                  {actDetailTab === 'roster' ? (
                    /* VIEW 2: MASTER ROSTER TOÀN TRƯỜNG */
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '25px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '18px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              DANH SÁCH MASTER TOÀN TRƯỜNG
                            </span>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>Mã: {act.ma}</span>
                          </div>
                          <h3 style={{ margin: '4px 0 0', color: '#005baa', fontSize: '20px' }}>
                            DANH SÁCH TỔNG HỢP HỌC SINH THAM GIA: {act.ten.toUpperCase()}
                          </h3>
                          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
                            Hệ thống tự động hợp nhất danh sách từ các Chi đoàn đã nộp file. Đánh số thứ tự liên tục 1 đến hết phục vụ in thẻ và biên bản thi đấu.
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleExportMasterRosterToExcel(act)}
                            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                          >
                            <span>📥</span> Xuất Danh Sách Master (Excel)
                          </button>

                        </div>
                      </div>

                      {/* Bộ lọc Khối & Tìm kiếm trong Master Roster */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155', marginRight: '4px' }}>Lọc theo khối:</span>
                          <button
                            type="button"
                            onClick={() => setRosterGradeFilter('all')}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: rosterGradeFilter === 'all' ? '#005baa' : '#fff', color: rosterGradeFilter === 'all' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                          >
                            Tất cả ({activityRoster.filter(r => r.actId === act.id).length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setRosterGradeFilter('10')}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: rosterGradeFilter === '10' ? '#005baa' : '#fff', color: rosterGradeFilter === '10' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                          >
                            Khối 10 ({activityRoster.filter(r => r.actId === act.id && r.khoi === 10).length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setRosterGradeFilter('11')}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: rosterGradeFilter === '11' ? '#005baa' : '#fff', color: rosterGradeFilter === '11' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                          >
                            Khối 11 ({activityRoster.filter(r => r.actId === act.id && r.khoi === 11).length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setRosterGradeFilter('12')}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: rosterGradeFilter === '12' ? '#005baa' : '#fff', color: rosterGradeFilter === '12' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                          >
                            Khối 12 ({activityRoster.filter(r => r.actId === act.id && r.khoi === 12).length})
                          </button>
                        </div>

                        <div style={{ minWidth: '240px' }}>
                          <input id="nct_activitiestab_input_1" name="nct_activitiestab_input_1"
                            type="text"
                            placeholder="🔍 Tìm theo tên học sinh, lớp..."
                            value={rosterSearch}
                            onChange={(e) => setRosterSearch(e.target.value)}
                            style={{ width: '100%', padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>

                      {/* BẢNG MASTER ROSTER */}
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                          <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                              <th style={{ padding: '10px 8px', width: '60px', textAlign: 'center' }}>STT</th>
                              <th style={{ padding: '10px' }}>Chi đoàn</th>
                              <th style={{ padding: '10px' }}>Họ và tên học sinh</th>
                              <th style={{ padding: '10px', textAlign: 'center', width: '70px' }}>Giới tính</th>
                              <th style={{ padding: '10px', width: '100px' }}>Ngày sinh</th>
                              <th style={{ padding: '10px' }}>Môn thi đấu / Vị trí</th>
                              <th style={{ padding: '10px', width: '110px' }}>Số điện thoại</th>
                              <th style={{ padding: '10px' }}>GVCN</th>
                              <th style={{ padding: '10px' }}>Ghi chú</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(() => {
                              const list = activityRoster.filter(r => {
                                if (r.actId !== act.id) return false;
                                if (rosterGradeFilter !== 'all' && String(r.khoi) !== rosterGradeFilter) return false;
                                if (rosterSearch) {
                                  const s = rosterSearch.toLowerCase();
                                  return r.hoTen.toLowerCase().includes(s) || r.tenLop.toLowerCase().includes(s) || (r.viTri || '').toLowerCase().includes(s);
                                }
                                return true;
                              });

                              if (list.length === 0) {
                                return (
                                  <tr>
                                    <td colSpan="9" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                                      Chưa có học sinh nào trong danh sách thuộc bộ lọc này.
                                    </td>
                                  </tr>
                                );
                              }

                              return list.map((item, idx) => {
                                const cls = DEFAULT_CLASSES.find(c => c.id === item.lopId) || { gv: '' };
                                return (
                                  <tr key={item.id || idx} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                                    <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 'bold', color: '#64748b' }}>
                                      {idx + 1}
                                    </td>
                                    <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>
                                      {item.tenLop}
                                    </td>
                                    <td style={{ padding: '10px', fontWeight: '600', color: '#1e293b' }}>
                                      {item.hoTen}
                                    </td>
                                    <td style={{ padding: '10px', textAlign: 'center' }}>
                                      <span style={{ background: item.gioiTinh === 'Nữ' ? '#fdf2f8' : '#eff6ff', color: item.gioiTinh === 'Nữ' ? '#db2777' : '#0284c7', padding: '2px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold' }}>
                                        {item.gioiTinh}
                                      </span>
                                    </td>
                                    <td style={{ padding: '10px', color: '#475569' }}>
                                      {item.ngaySinh}
                                    </td>
                                    <td style={{ padding: '10px', fontWeight: '500', color: '#15803d' }}>
                                      {item.viTri}
                                    </td>
                                    <td style={{ padding: '10px', color: '#0284c7', fontSize: '12px' }}>
                                      {item.sdt || '—'}
                                    </td>
                                    <td style={{ padding: '10px', color: '#475569', fontSize: '12px' }}>
                                      {cls.gv}
                                    </td>
                                    <td style={{ padding: '10px', color: '#64748b', fontSize: '12px' }}>
                                      {item.ghiChu || '—'}
                                    </td>
                                  </tr>
                                );
                              });
                            })()}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    /* VIEW 1: CHI TIẾT & TIẾN ĐỘ THÔNG THƯỜNG */
                    <div style={{ display: 'grid', gridTemplateColumns: (userRole === 'chidoan' || userRole === 'clb') ? '1fr 340px' : '1fr', gap: '20px' }}>
                  
                  {/* CỘT TRÁI: THÔNG TIN CHI TIẾT & TIẾN ĐỘ 58 LỚP */}
                  <div>
                    {/* Bảng thông tin hoạt động */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
                      
                      {/* Tiêu đề & Badges */}
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                        <span style={{ background: act.trangThai === 'da_tong_ket' ? '#475569' : (act.tinhChat === 'BAT_BUOC' ? '#ef4444' : '#10b981'), color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                          {act.trangThai === 'da_tong_ket' ? '✓ ĐÃ TỔNG KẾT & CỘNG ĐIỂM' : (act.tinhChat === 'BAT_BUOC' ? '🔴 BẮT BUỘC THAM GIA (100% ĐỐI TƯỢNG)' : '🟢 KHUYẾN KHÍCH / TỰ NGUYỆN (+CỘNG ĐIỂM)')}
                        </span>
                        {act.isPastActivity && (
                          <span style={{ background: '#7c3aed', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                            📜 HOẠT ĐỘNG QUÁ KHỨ (NHẬP BÙ)
                          </span>
                        )}
                        <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                          👥 Đối tượng: {
                            act.doiTuong === 'TOAN_TRUONG' ? 'Toàn trường (58 Chi đoàn)' :
                            act.doiTuong === 'KHOI_10' ? 'Khối 10 (19 Chi đoàn)' :
                            act.doiTuong === 'KHOI_11' ? 'Khối 11 (19 Chi đoàn)' :
                            act.doiTuong === 'KHOI_12' ? 'Khối 12 (20 Chi đoàn)' :
                            act.doiTuong === 'KHOI_10_11' ? 'Khối 10 & 11 (38 Chi đoàn)' :
                            act.doiTuong === 'CLB_ONLY' ? 'Dành riêng cho 20 Câu Lạc Bộ' :
                            act.doiTuong === 'LOP_VA_CLB' ? 'Cả Chi đoàn lớp & 20 Câu Lạc Bộ' : 'Nhóm chỉ định'
                          }
                        </span>
                        <span style={{ background: '#fef3c7', color: '#b45309', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                          🏆 Thi đua: {act.tieuChiLienKet}
                        </span>
                        {act.cachTinhDiem === 'ty_le' && (
                          <span style={{ background: '#f3e8ff', color: '#7e22ce', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                            📊 {(act.mauSoTyLe || 'doan_vien') === 'doan_vien' ? 'Chỉ tính tỷ lệ trên Đoàn viên lớp' : 'Tính tỷ lệ trên Sĩ số cả lớp'}
                          </span>
                        )}
                      </div>

                      {userRole === 'admin' && (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#334155', marginRight: '6px' }}>
                            ⚙️ Quản trị hoạt động:
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(act)}
                            style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            ✏️ Sửa thông tin
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenResultModal(act)}
                            style={{ background: '#f59e0b', color: '#000', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            🏆 Nhập bù kết quả & Điểm thưởng
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteActivity(act.id)}
                            style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            🗑️ Xóa hoạt động
                          </button>
                        </div>
                      )}

                      <h3 style={{ margin: '0 0 10px', fontSize: '22px', color: '#1e293b', lineHeight: 1.3 }}>
                        {act.ten}
                      </h3>
                      <p style={{ margin: '0 0 16px', color: '#475569', fontSize: '14px', lineHeight: 1.6 }}>
                        {act.moTa}
                      </p>

                      {/* ĐỒNG HỒ ĐẾM NGƯỢC THỜI GIAN THỰC ĐẾN THỜI HẠN ĐÓNG CỦA HOẠT ĐỘNG */}
                      {(() => {
                        const statusInfo = getActivityDeadlineInfo(act, currentTime);
                        return (
                          <div style={{
                            background: statusInfo.statusType === 'EXPIRING_SOON' ? '#fff7ed' : (statusInfo.statusType === 'OPEN' ? '#f0fdf4' : '#f8fafc'),
                            border: `2px solid ${statusInfo.statusType === 'EXPIRING_SOON' ? '#ea580c' : (statusInfo.statusType === 'OPEN' ? '#16a34a' : '#cbd5e1')}`,
                            borderRadius: '12px',
                            padding: '16px 20px',
                            marginBottom: '20px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '15px',
                            boxShadow: statusInfo.statusType === 'EXPIRING_SOON' ? '0 4px 15px rgba(234,88,12,0.18)' : '0 2px 6px rgba(0,0,0,0.04)'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                              <div style={{ 
                                width: '48px', 
                                height: '48px', 
                                borderRadius: '50%', 
                                background: statusInfo.statusType === 'EXPIRING_SOON' ? '#ffedd5' : (statusInfo.statusType === 'OPEN' ? '#dcfce7' : '#e2e8f0'), 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                fontSize: '24px' 
                              }}>
                                {statusInfo.icon}
                              </div>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontSize: '13px', fontWeight: '800', color: statusInfo.color, letterSpacing: '0.5px' }}>
                                    {statusInfo.label}
                                  </span>
                                  {statusInfo.statusType === 'EXPIRING_SOON' && (
                                    <span style={{ background: '#ea580c', color: '#fff', fontSize: '10px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '10px' }}>
                                      CÒN DƯỚI 24 GIỜ
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>
                                  {statusInfo.statusType === 'CLOSED'
                                    ? 'Cổng đăng ký đã đóng. Các Chi đoàn không thể đăng ký thêm.'
                                    : `Hạn chót đóng cổng: ${String(act.hanChot || '').replace('T', ' ')}`}
                                </div>
                              </div>
                            </div>

                            {/* Khối các ô số đếm ngược thời gian thực */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {statusInfo.statusType !== 'CLOSED' ? (
                                <>
                                  <div style={{ textAlign: 'center', background: '#fff', border: `1.5px solid ${statusInfo.badgeColor}`, borderRadius: '8px', padding: '8px 12px', minWidth: '55px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }}>
                                    <div style={{ fontSize: '20px', fontWeight: '800', color: statusInfo.color, fontFamily: 'monospace', lineHeight: 1 }}>
                                      {statusInfo.days}
                                    </div>
                                    <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', marginTop: '3px' }}>NGÀY</div>
                                  </div>
                                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#64748b' }}>:</div>
                                  <div style={{ textAlign: 'center', background: '#fff', border: `1.5px solid ${statusInfo.badgeColor}`, borderRadius: '8px', padding: '8px 12px', minWidth: '55px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }}>
                                    <div style={{ fontSize: '20px', fontWeight: '800', color: statusInfo.color, fontFamily: 'monospace', lineHeight: 1 }}>
                                      {statusInfo.hours.toString().padStart(2, '0')}
                                    </div>
                                    <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', marginTop: '3px' }}>GIỜ</div>
                                  </div>
                                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#64748b' }}>:</div>
                                  <div style={{ textAlign: 'center', background: '#fff', border: `1.5px solid ${statusInfo.badgeColor}`, borderRadius: '8px', padding: '8px 12px', minWidth: '55px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }}>
                                    <div style={{ fontSize: '20px', fontWeight: '800', color: statusInfo.color, fontFamily: 'monospace', lineHeight: 1 }}>
                                      {statusInfo.minutes.toString().padStart(2, '0')}
                                    </div>
                                    <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', marginTop: '3px' }}>PHÚT</div>
                                  </div>
                                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#64748b' }}>:</div>
                                  <div style={{ textAlign: 'center', background: '#fff', border: `1.5px solid ${statusInfo.badgeColor}`, borderRadius: '8px', padding: '8px 12px', minWidth: '55px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }}>
                                    <div style={{ fontSize: '20px', fontWeight: '800', color: statusInfo.color, fontFamily: 'monospace', lineHeight: 1 }}>
                                      {statusInfo.seconds.toString().padStart(2, '0')}
                                    </div>
                                    <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', marginTop: '3px' }}>GIÂY</div>
                                  </div>
                                </>
                              ) : (
                                <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '8px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span>🔒</span> CỔNG ĐĂNG KÝ ĐÃ ĐÓNG
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {/* 4 Mốc thời gian quan trọng */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '24px' }}>
                        <div>
                          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>⏳ HẠN CHÓT ĐĂNG KÝ:</div>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#dc2626', marginTop: '2px' }}>
                            {String(act.hanChot || '').replace('T', ' ')}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>📅 THỜI GIAN DIỄN RA:</div>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#0284c7', marginTop: '2px' }}>
                            {String(act.thoiGianBatDau || '').replace('T', ' ')} ➜ {String(act.thoiGianKetThuc || '').split('T')[1] || ''}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>📍 ĐỊA ĐIỂM TỔ CHỨC:</div>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginTop: '2px' }}>
                            {act.diaDiem}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>📢 CÔNG BỐ KẾT QUẢ:</div>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#16a34a', marginTop: '2px' }}>
                            {act.ngayCongBo}
                          </div>
                        </div>
                      </div>

                      {/* THANH TIẾN ĐỘ ĐĂNG KÝ THÔNG MINH */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#334155' }}>
                            Tiến độ đăng ký ({act.doiTuong === 'TOAN_TRUONG' ? 'Toàn trường' : 'Nhóm đối tượng'}):
                          </span>
                          <span style={{ fontSize: '15px', fontWeight: '800', color: '#005baa' }}>
                            {registeredCount} / {totalEligibleCount} Chi đoàn ({percent}%)
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '12px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden', marginBottom: '16px' }}>
                          <div style={{ width: `${percent}%`, height: '100%', background: percent >= 80 ? '#16a34a' : (percent >= 50 ? '#0284c7' : '#f59e0b'), transition: 'width 0.4s ease' }}></div>
                        </div>

                        {/* Bộ lọc trạng thái & tìm kiếm */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              onClick={() => setActFilterStatus('all')}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: actFilterStatus === 'all' ? '#005baa' : '#f1f5f9', color: actFilterStatus === 'all' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                              Tất cả ({totalEligibleCount})
                            </button>
                            <button
                              onClick={() => setActFilterStatus('registered')}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: actFilterStatus === 'registered' ? '#16a34a' : '#f1f5f9', color: actFilterStatus === 'registered' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                              ✓ Đã đăng ký ({registeredCount})
                            </button>
                            <button
                              onClick={() => setActFilterStatus('not_registered')}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: actFilterStatus === 'not_registered' ? '#ef4444' : '#f1f5f9', color: actFilterStatus === 'not_registered' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                              🔴 Chưa đăng ký ({totalEligibleCount - registeredCount})
                            </button>
                          </div>

                          <input id="nct_activitiestab_input_2" name="nct_activitiestab_input_2"
                            type="text"
                            placeholder="Tìm kiếm lớp, GVCN..."
                            value={actClassSearch}
                            onChange={(e) => setActClassSearch(e.target.value)}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', width: '180px' }}
                          />
                        </div>

                        {/* Bảng danh sách tiến độ các lớp */}
                        <div style={{ maxHeight: '420px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                            <thead style={{ background: '#f8fafc', position: 'sticky', top: 0, zIndex: 10 }}>
                              <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                                <th style={{ padding: '10px 12px' }}>Chi đoàn</th>
                                <th style={{ padding: '10px' }}>Khối</th>
                                <th style={{ padding: '10px' }}>GVCN</th>
                                <th style={{ padding: '10px', textAlign: 'center' }}>Trạng thái đăng ký</th>
                                <th style={{ padding: '10px' }}>Trưởng đoàn & SĐT</th>
                                <th style={{ padding: '10px', textAlign: 'center' }}>Số lượng</th>
                                <th style={{ padding: '10px', textAlign: 'center' }}>Kết quả & Điểm thưởng (+đ)</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredEligible.map(cls => {
                                const reg = actRegs[cls.id];
                                const isMyClass = currentClass && currentClass.id === cls.id;
                                return (
                                  <tr key={cls.id} style={{ borderBottom: '1px solid #f1f5f9', background: isMyClass ? '#f0fdf4' : '#fff' }}>
                                    <td style={{ padding: '10px 12px', fontWeight: 'bold', color: '#005baa' }}>
                                      {cls.ten_lop} {isMyClass && <span style={{ color: '#16a34a' }}>★ (Lớp bạn)</span>}
                                    </td>
                                    <td style={{ padding: '10px' }}>Khối {cls.khoi}</td>
                                    <td style={{ padding: '10px' }}>{cls.gv}</td>
                                    <td style={{ padding: '10px', textAlign: 'center' }}>
                                      {reg ? (
                                        <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                          ✓ Đã nộp ({String(reg.thoiGian || '').split(' ')[0]})
                                        </span>
                                      ) : (
                                        <span style={{ background: act.tinhChat === 'BAT_BUOC' ? '#fee2e2' : '#f1f5f9', color: act.tinhChat === 'BAT_BUOC' ? '#b91c1c' : '#64748b', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                          {act.tinhChat === 'BAT_BUOC' ? '🔴 Chưa đăng ký' : '○ Chưa tham gia'}
                                        </span>
                                      )}
                                    </td>
                                    <td style={{ padding: '10px', fontSize: '12px' }}>
                                      {reg ? (
                                        <div>
                                          <div style={{ fontWeight: '600' }}>{reg.truongDoan}</div>
                                          <div style={{ color: '#64748b' }}>{reg.sdt}</div>
                                        </div>
                                      ) : (
                                        <span style={{ color: '#94a3b8' }}>—</span>
                                      )}
                                    </td>
                                    <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold' }}>
                                      {reg ? (() => {
                                        const orgInfo = getLiveClassOrg ? getLiveClassOrg(cls.id) : { siSo: 0, soDoanVien: 0 };
                                        const liveSiSo = orgInfo.siSo || 0;
                                        const liveDv = orgInfo.soDoanVien || liveSiSo;
                                        const displayQty = (reg.thoiGian === 'Cập nhật từ biên bản kết quả' && reg.soLuong === 45 && liveSiSo > 0) ? liveSiSo : reg.soLuong;
                                        if (act.cachTinhDiem === 'ty_le') {
                                          const isDvOnly = (act.mauSoTyLe || 'doan_vien') === 'doan_vien';
                                          const resObj = activityResults[act.id]?.[cls.id];
                                          const fallbackDenom = isDvOnly ? (reg.snapshotSoDoanVien || liveDv || 45) : (reg.snapshotSiSo || liveSiSo || 45);
                                          const denom = (resObj?.tongMauSo > 0) ? resObj.tongMauSo : ((reg.tongMauSo > 0) ? reg.tongMauSo : fallbackDenom);
                                          const qtyVal = resObj?.soThamGia !== undefined ? resObj.soThamGia : displayQty;
                                          const pct = denom > 0 ? Math.min(100, ((Number(qtyVal) || 0) / denom) * 100).toFixed(1) : '0.0';
                                          return (
                                            <div>
                                              <span>{qtyVal}/{denom} {isDvOnly ? 'ĐV' : 'HS'}</span>
                                              <div style={{ fontSize: '11px', color: '#7e22ce' }}>({pct}%)</div>
                                            </div>
                                          );
                                        }
                                        return `${displayQty} HS`;
                                      })() : '—'}
                                    </td>
                                    <td style={{ padding: '10px', textAlign: 'center' }}>
                                      {(() => {
                                        const res = activityResults[act.id]?.[cls.id];
                                        if (!res || !res.thamGia) {
                                          return <span style={{ color: '#94a3b8', fontSize: '12px' }}>—</span>;
                                        }
                                        const awardLabels = {
                                          GiaiNhat: '🥇 Giải Nhất',
                                          GiaiNhi: '🥈 Giải Nhì',
                                          GiaiBa: '🥉 Giải Ba',
                                          KhuyenKhich: '🎖️ Khuyến Khích',
                                          PhongTrao: '🏅 Phong Trào',
                                          XuatSac: '⭐ Xuất Sắc',
                                          KhongGiai: '✓ Tham gia'
                                        };
                                        return (
                                          <div>
                                            <span style={{ background: '#ecfdf5', color: '#047857', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                              {awardLabels[res.giaiThuong] || res.giaiThuong || '✓ Tham gia'} (+{res.diemCong}đ)
                                            </span>
                                            {res.ghiChu && (
                                              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                                {res.ghiChu}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })()}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                      </div>

                    </div>
                  </div>

                  {/* CỘT PHẢI: FORM ĐĂNG KÝ (DÀNH CHO CHI ĐOÀN LỚP HOẶC CÂU LẠC BỘ) */}
                  {(userRole === 'chidoan' || userRole === 'clb') && (
                    <div>
                      <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', position: 'sticky', top: '80px' }}>
                        
                        {/* TRƯỜNG HỢP 1: CHI ĐOÀN LỚP ĐĂNG NHẬP */}
                        {userRole === 'chidoan' && (
                          <>
                            <h4 style={{ margin: '0 0 12px', color: '#005baa', fontSize: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                              CHI ĐOÀN {currentClass?.ten_lop} ĐĂNG KÝ
                            </h4>

                            {act.doiTuong === 'CLB_ONLY' ? (
                              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
                                <div style={{ fontSize: '28px', marginBottom: '8px' }}>🔒</div>
                                <div style={{ fontWeight: 'bold', color: '#475569', fontSize: '14px', marginBottom: '6px' }}>
                                  Dành riêng cho 20 Câu Lạc Bộ
                                </div>
                                <p style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
                                  Hoạt động này do Đoàn trường tổ chức dành riêng cho 20 Câu lạc bộ, Đội, Nhóm. Chi đoàn các lớp không thuộc diện đăng ký tham gia.
                                </p>
                              </div>
                            ) : !isEligibleForMe ? (
                              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
                                <div style={{ fontSize: '28px', marginBottom: '8px' }}>🔒</div>
                                <div style={{ fontWeight: 'bold', color: '#475569', fontSize: '14px', marginBottom: '6px' }}>
                                  Không thuộc đối tượng tham gia
                                </div>
                                <p style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
                                  Hoạt động này không áp dụng cho Chi đoàn {currentClass?.ten_lop}. Vui lòng xem các hoạt động khác của trường!
                                </p>
                              </div>
                            ) : (() => {
                              const allianceReg = !myReg && currentClass
                                ? Object.values(actRegs).find(r => r && r.isLienMinh && Array.isArray(r.lienMinhLopIds) && r.lienMinhLopIds.includes(currentClass.id))
                                : null;
                              return Boolean(allianceReg) && editingRegActId !== act.id;
                            })() ? (
                              (() => {
                                const allianceReg = Object.values(actRegs).find(r => r && r.isLienMinh && Array.isArray(r.lienMinhLopIds) && r.lienMinhLopIds.includes(currentClass.id));
                                return (
                                  <div style={{ background: '#eff6ff', border: '1px solid #93c5fd', borderRadius: '8px', padding: '16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1d4ed8', fontWeight: 'bold', fontSize: '14px', marginBottom: '10px' }}>
                                      <span>🤝</span> ĐÃ ĐĂNG KÝ THEO ĐỘI LIÊN MINH!
                                    </div>
                                    <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
                                      <div>• Đại diện nộp: <strong>Chi đoàn {allianceReg.tenLop}</strong></div>
                                      <div>• Các lớp trong liên minh: <strong style={{ color: '#005baa' }}>{(allianceReg.lienMinhTenLops || []).join(' – ')}</strong></div>
                                      <div>• Số lượng chung: <strong>{allianceReg.soLuong} học sinh</strong></div>
                                      <div>• Người phụ trách: <strong>{allianceReg.truongDoan}</strong> ({allianceReg.sdt || '—'})</div>
                                      <div>• Thời gian nộp: <strong>{allianceReg.thoiGian}</strong></div>
                                      {allianceReg.linkMinhChung && (
                                        <div style={{ marginTop: '6px' }}>
                                          • <a href={allianceReg.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: '#0284c7', textDecoration: 'underline' }}>Xem bài dự thi đã nộp ↗</a>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })()
                            ) : (myReg && editingRegActId !== act.id) ? (
                              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontWeight: 'bold', fontSize: '14px', marginBottom: '10px' }}>
                                  <span>✓</span> ĐÃ ĐĂNG KÝ THÀNH CÔNG!
                                </div>
                                <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6, marginBottom: '14px' }}>
                                  <div>• Số lượng: <strong>{myReg.soLuong} học sinh</strong></div>
                                  <div>• Người phụ trách: <strong>{myReg.truongDoan}</strong></div>
                                  <div>• Số điện thoại: <strong>{myReg.sdt}</strong></div>
                                  <div>• Thời gian nộp: <strong>{myReg.thoiGian}</strong></div>
                                  {myReg.isLienMinh && Array.isArray(myReg.lienMinhTenLops) && myReg.lienMinhTenLops.length > 0 && (
                                    <div>• Đội Liên minh: <strong style={{ color: '#005baa' }}>{myReg.lienMinhTenLops.join(' – ')}</strong></div>
                                  )}
                                  {myReg.customAnswers && Object.keys(myReg.customAnswers).length > 0 && Array.isArray(act.regConfig?.customFields) && (
                                    <div style={{ marginTop: '4px', paddingTop: '4px', borderTop: '1px dashed #bbf7d0' }}>
                                      {act.regConfig.customFields.map(fld => myReg.customAnswers[fld.id] ? (
                                        <div key={fld.id}>• {fld.label}: <strong>{myReg.customAnswers[fld.id]}</strong></div>
                                      ) : null)}
                                    </div>
                                  )}
                                  {myReg.linkMinhChung && (
                                    <div style={{ marginTop: '6px' }}>
                                      • <a href={myReg.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: '#0284c7', textDecoration: 'underline' }}>Xem bài dự thi đã nộp ↗</a>
                                    </div>
                                  )}
                                </div>
                                {getActivityDeadlineInfo(act, currentTime).statusType !== 'CLOSED' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setClassRegData({
                                        soLuong: myReg.soLuong || 40,
                                        truongDoan: myReg.truongDoan || '',
                                        sdt: myReg.sdt || '',
                                        linkMinhChung: myReg.linkMinhChung || '',
                                        ghiChu: myReg.ghiChu || '',
                                        isLienMinh: Boolean(myReg.isLienMinh),
                                        lienMinhLopIds: Array.isArray(myReg.lienMinhLopIds) ? myReg.lienMinhLopIds : [],
                                        customAnswers: myReg.customAnswers || {}
                                      });
                                      setEditingRegActId(act.id);
                                    }}
                                    style={{ background: '#fff', color: '#005baa', border: '1px solid #005baa', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                                  >
                                    ✏️ Cập nhật / Sửa đăng ký
                                  </button>
                                )}
                              </div>
                            ) : (
                              <form onSubmit={(e) => { handleRegisterActivitySubmit(e, act.id); setEditingRegActId(null); }}>
                                {/* v121: Tùy chọn đăng ký theo Đội Liên minh */}
                                {(act.regConfig?.allowLienMinh !== false) && (
                                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px' }}>
                                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 'bold', color: '#1d4ed8', cursor: 'pointer' }}>
                                    <input
                                      type="checkbox"
                                      checked={Boolean(classRegData.isLienMinh)}
                                      onChange={(e) => setClassRegData({ ...classRegData, isLienMinh: e.target.checked, lienMinhLopIds: e.target.checked ? (classRegData.lienMinhLopIds || []) : [] })}
                                    />
                                    <span>🤝 Đăng ký theo Đội Liên minh (Ghép nhiều Chi đoàn)</span>
                                  </label>
                                  {classRegData.isLienMinh && (
                                    <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '4px', maxHeight: '100px', overflowY: 'auto' }}>
                                      {DEFAULT_CLASSES.filter(c => currentClass && c.id !== currentClass.id).map(c => {
                                        const picked = (classRegData.lienMinhLopIds || []).includes(c.id);
                                        return (
                                          <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => {
                                              const curIds = classRegData.lienMinhLopIds || [];
                                              const nextIds = picked ? curIds.filter(id => id !== c.id) : [...curIds, c.id];
                                              setClassRegData({ ...classRegData, lienMinhLopIds: nextIds });
                                            }}
                                            style={{
                                              padding: '2px 7px',
                                              borderRadius: '10px',
                                              fontSize: '11px',
                                              fontWeight: 'bold',
                                              cursor: 'pointer',
                                              border: picked ? '1.5px solid #005baa' : '1px solid #cbd5e1',
                                              background: picked ? '#dbeafe' : '#fff',
                                              color: picked ? '#005baa' : '#475569'
                                            }}
                                          >
                                            {picked ? '✓ ' : ''}{c.ten_lop}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                                )}
                                {/* PHÂN HỆ CHỌN HỌC SINH THAM GIA TỪ DANH SÁCH LỚP (HỖ TRỢ ĐỘI LIÊN MINH) */}
                                {(act.regConfig?.rosterMode !== 'hidden') && (() => {
                                  const allowedLopIds = new Set(
                                    [
                                      currentClass ? String(currentClass.id) : '',
                                      ...(classRegData.isLienMinh ? (classRegData.lienMinhLopIds || []).map(String) : [])
                                    ].filter(Boolean)
                                  );
                                  const onlyDoanVien = act.cachTinhDiem === 'ty_le' && (act.mauSoTyLe || 'doan_vien') === 'doan_vien';
                                  const clsStudents = (masterStudents || []).filter(s => allowedLopIds.has(String(s.lopId)) && (!onlyDoanVien || s.laDoanVien));
                                  const currentSaved = (activityRoster || []).filter(r => r.actId === act.id && allowedLopIds.has(String(r.lopId)));
                                  const filteredCls = clsStudents.filter(s => !actPickSearch.trim() || `${s.hoTen} ${s.tenLop || ''}`.toLowerCase().includes(actPickSearch.trim().toLowerCase()));
                                  return (
                                    <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '12px', marginBottom: '14px' }}>
                                      <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#166534', marginBottom: '6px' }}>
                                        ☑️ {classRegData.isLienMinh && (classRegData.lienMinhLopIds || []).length > 0
                                          ? `CHỌN HỌC SINH ĐỘI LIÊN MINH (${allowedLopIds.size} LỚP):`
                                          : `CHỌN HỌC SINH THAM GIA TỪ DANH SÁCH LỚP ${currentClass?.ten_lop || ''}:`}
                                        {act.regConfig?.rosterMode === 'required' && <span style={{ color: '#dc2626', marginLeft: '4px' }}>* (Bắt buộc)</span>}
                                      </div>
                                      {currentSaved.length > 0 && (
                                        <div style={{ fontSize: '11.5px', color: '#15803d', fontWeight: 'bold', marginBottom: '6px', background: '#dcfce7', padding: '4px 8px', borderRadius: '4px' }}>
                                          ✓ Đã chọn {currentSaved.length} học sinh vào danh sách tham gia.
                                        </div>
                                      )}
                                      {clsStudents.length > 0 ? (
                                        <>
                                          <input
                                            type="text"
                                            placeholder="🔍 Tìm nhanh tên học sinh trong lớp..."
                                            value={actPickSearch}
                                            onChange={(e) => setActPickSearch(e.target.value)}
                                            style={{ width: '100%', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', marginBottom: '6px', boxSizing: 'border-box' }}
                                          />
                                          <div style={{ maxHeight: '140px', overflowY: 'auto', background: '#fff', border: '1px solid #bbf7d0', borderRadius: '6px', padding: '6px', marginBottom: '8px' }}>
                                            {filteredCls.map(s => {
                                              const checked = actPickIds.includes(s.id);
                                              return (
                                                <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '3px 6px', borderRadius: '4px', cursor: 'pointer', background: checked ? '#dcfce7' : 'transparent', fontSize: '12px' }}>
                                                  <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => setActPickIds(prev => checked ? prev.filter(id => id !== s.id) : [...prev, s.id])}
                                                  />
                                                  <span>{s.hoTen}{classRegData.isLienMinh && s.tenLop ? ` — ${s.tenLop}` : ''}{s.ngaySinh ? ` (${s.ngaySinh})` : ''}</span>
                                                </label>
                                              );
                                            })}
                                          </div>
                                          <button
                                            type="button"
                                            disabled={actPickIds.length === 0}
                                            onClick={() => {
                                              const picked = clsStudents.filter(s => actPickIds.includes(s.id));
                                              if (picked.length > 0 && handleSelectRosterFromMaster) {
                                                handleSelectRosterFromMaster(act.id, picked);
                                              }
                                            }}
                                            style={{ width: '100%', background: actPickIds.length > 0 ? '#15803d' : '#94a3b8', color: '#fff', border: 'none', padding: '7px', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px', cursor: actPickIds.length > 0 ? 'pointer' : 'not-allowed' }}
                                          >
                                            ✓ Xác Nhận Chọn ({actPickIds.length}) Học Sinh Tham Gia ➜
                                          </button>
                                        </>
                                      ) : (
                                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                                          Lớp chưa có danh sách học sinh trên CSDL — vui lòng nhập số lượng bên dưới.
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}

                                {(() => {
                                  const isTyLe = act.cachTinhDiem === 'ty_le';
                                  const isDvOnly = (act.mauSoTyLe || 'doan_vien') === 'doan_vien';
                                  const myOrg = (currentClass && getLiveClassOrg) ? getLiveClassOrg(currentClass.id) : { siSo: 45, soDoanVien: 45 };
                                  const denom = isDvOnly ? (myOrg.soDoanVien || myOrg.siSo || 45) : (myOrg.siSo || 45);
                                  const curQty = parseInt(classRegData.soLuong, 10) || 0;
                                  const pctPreview = denom > 0 ? Math.min(100, ((curQty / denom) * 100)).toFixed(1) : '0.0';
                                  return (
                                    <div style={{ marginBottom: '12px' }}>
                                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                                        {isTyLe
                                          ? (isDvOnly ? `Số Đoàn viên tham gia (Chỉ tính trên ${denom} ĐV lớp):` : `Số học sinh tham gia (Tính trên ${denom} HS cả lớp):`)
                                          : 'Số lượng đoàn viên tham gia:'}
                                      </label>
                                      <input id="nct_activitiestab_input_4" name="nct_activitiestab_input_4" type="number" min="1" max={isTyLe ? denom : 55} required value={classRegData.soLuong} onChange={(e) => setClassRegData({ ...classRegData, soLuong: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                      {isTyLe && (
                                        <div style={{ fontSize: '11.5px', color: '#7e22ce', fontWeight: 'bold', marginTop: '4px' }}>
                                          📊 Tỷ lệ thống kê dự kiến: {curQty}/{denom} {isDvOnly ? 'ĐV' : 'HS'} ({pctPreview}%)
                                        </div>
                                      )}
                                    </div>
                                  );
                                })()}
                                <div style={{ marginBottom: '12px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Người phụ trách / Trưởng đoàn:</label>
                                  <input id="nct_activitiestab_input_5" name="nct_activitiestab_input_5" type="text" placeholder="Họ và tên Bí thư hoặc Lớp trưởng..." value={classRegData.truongDoan} onChange={(e) => setClassRegData({ ...classRegData, truongDoan: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                </div>
                                <div style={{ marginBottom: '12px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số điện thoại liên hệ (Zalo):</label>
                                  <input id="nct_activitiestab_input_6" name="nct_activitiestab_input_6" type="tel" placeholder="Số điện thoại nhận thông báo..." value={classRegData.sdt} onChange={(e) => setClassRegData({ ...classRegData, sdt: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                </div>
                                {Array.isArray(act.regConfig?.customFields) && act.regConfig.customFields.filter(f => f.label && f.label.trim()).map(fld => (
                                  <div key={fld.id} style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                                      {fld.label}{fld.required ? ' *' : ''}:
                                    </label>
                                    {fld.type === 'select' ? (
                                      <select
                                        required={Boolean(fld.required)}
                                        value={(classRegData.customAnswers || {})[fld.id] || ''}
                                        onChange={(e) => setClassRegData({ ...classRegData, customAnswers: { ...(classRegData.customAnswers || {}), [fld.id]: e.target.value } })}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', boxSizing: 'border-box' }}
                                      >
                                        <option value="">-- Chọn {fld.label} --</option>
                                        {String(fld.options || '').split(',').map(opt => opt.trim()).filter(Boolean).map(opt => (
                                          <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                      </select>
                                    ) : (
                                      <input
                                        type={fld.type === 'number' ? 'number' : 'text'}
                                        required={Boolean(fld.required)}
                                        placeholder={fld.placeholder || `Nhập ${fld.label.toLowerCase()}...`}
                                        value={(classRegData.customAnswers || {})[fld.id] || ''}
                                        onChange={(e) => setClassRegData({ ...classRegData, customAnswers: { ...(classRegData.customAnswers || {}), [fld.id]: e.target.value } })}
                                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                                      />
                                    )}
                                  </div>
                                ))}
                                {(act.regConfig?.driveMode !== 'hidden') && (
                                <div style={{ marginBottom: '12px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                                    {act.regConfig?.driveLabel || 'Link bài thi / Danh sách (Google Drive)'}{act.regConfig?.driveMode === 'required' ? ' *' : ''}:
                                  </label>
                                  <input id="nct_activitiestab_input_7" name="nct_activitiestab_input_7" type="text" required={act.regConfig?.driveMode === 'required'} placeholder="Dán link Drive..." value={classRegData.linkMinhChung} onChange={(e) => setClassRegData({ ...classRegData, linkMinhChung: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                  <div style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px' }}>* Bắt buộc mở quyền: Bất kỳ ai có liên kết đều xem được</div>
                                </div>
                                )}
                                <div style={{ marginBottom: '16px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ghi chú gửi Ban Tổ Chức:</label>
                                  <textarea id="nct_activitiestab_textarea_8" name="nct_activitiestab_textarea_8" rows="2" placeholder="Tên tiết mục, danh sách phụ, lưu ý..." value={classRegData.ghiChu} onChange={(e) => setClassRegData({ ...classRegData, ghiChu: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}></textarea>
                                </div>
                                <button type="submit" style={{ width: '100%', padding: '10px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}>
                                  Nộp Đăng Ký Tham Gia ➜
                                </button>
                              </form>
                            )}
                          </>
                        )}

                        {/* TRƯỜNG HỢP 2: CÂU LẠC BỘ ĐĂNG NHẬP */}
                        {userRole === 'clb' && (() => {
                          const isClbEligible = act.doiTuong === 'CLB_ONLY' || act.doiTuong === 'LOP_VA_CLB';
                          const myClbReg = currentClb ? actRegs['clb_' + currentClb.id] : null;

                          return (
                            <>
                              <h4 style={{ margin: '0 0 12px', color: '#10b981', fontSize: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                                CÂU LẠC BỘ {currentClb?.ten} ĐĂNG KÝ
                              </h4>

                              {!isClbEligible ? (
                                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
                                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>🔒</div>
                                  <div style={{ fontWeight: 'bold', color: '#475569', fontSize: '14px', marginBottom: '6px' }}>
                                    Hoạt động dành cho Chi đoàn các lớp
                                  </div>
                                  <p style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
                                    Hoạt động này do Đoàn trường tổ chức dành riêng cho Chi đoàn các lớp học. Câu lạc bộ {currentClb?.ten} không thuộc diện đăng ký tham gia.
                                  </p>
                                </div>
                              ) : myClbReg ? (
                                <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '16px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontWeight: 'bold', fontSize: '14px', marginBottom: '10px' }}>
                                    <span>✓</span> CLB ĐÃ ĐĂNG KÝ THÀNH CÔNG!
                                  </div>
                                  <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6, marginBottom: '14px' }}>
                                    <div>• Số lượng: <strong>{myClbReg.soLuong} thành viên</strong></div>
                                    <div>• Đại diện phụ trách: <strong>{myClbReg.truongDoan}</strong></div>
                                    <div>• Số điện thoại: <strong>{myClbReg.sdt}</strong></div>
                                    <div>• Thời gian nộp: <strong>{myClbReg.thoiGian}</strong></div>
                                    {myClbReg.linkMinhChung && (
                                      <div style={{ marginTop: '6px' }}>
                                        • <a href={myClbReg.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: '#0284c7', textDecoration: 'underline' }}>Xem kế hoạch / bài thi CLB ↗</a>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <form onSubmit={(e) => handleRegisterActivitySubmitClb(e, act.id)}>
                                  <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số lượng thành viên CLB tham gia:</label>
                                    <input id="nct_activitiestab_input_9" name="nct_activitiestab_input_9" type="number" min="1" max="100" required value={clbActivityRegData.soLuong} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, soLuong: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                  </div>
                                  <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Đại diện Ban Chủ Nhiệm / Trưởng đoàn:</label>
                                    <input id="nct_activitiestab_input_10" name="nct_activitiestab_input_10" type="text" placeholder="Họ và tên người phụ trách CLB..." value={clbActivityRegData.truongDoan} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, truongDoan: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                  </div>
                                  <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số điện thoại liên hệ (Zalo):</label>
                                    <input id="nct_activitiestab_input_11" name="nct_activitiestab_input_11" type="tel" placeholder="Số điện thoại..." value={clbActivityRegData.sdt} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, sdt: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                  </div>
                                  <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive kế hoạch / bài thi CLB:</label>
                                    <input id="nct_activitiestab_input_12" name="nct_activitiestab_input_12" type="text" placeholder="Dán link Drive..." value={clbActivityRegData.linkMinhChung} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, linkMinhChung: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                    <div style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px' }}>* Bắt buộc mở quyền: Bất kỳ ai có liên kết đều xem được</div>
                                  </div>
                                  <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Nội dung đăng ký / Tiết mục / Gian hàng:</label>
                                    <textarea id="nct_activitiestab_textarea_13" name="nct_activitiestab_textarea_13" rows="2" placeholder="Mô tả tiết mục, gian hàng trải nghiệm hoặc nội dung tham gia..." value={clbActivityRegData.ghiChu} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, ghiChu: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}></textarea>
                                  </div>
                                  <button type="submit" style={{ width: '100%', padding: '10px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}>
                                    Nộp Đăng Ký Tham Gia CLB ➜
                                  </button>
                                </form>
                              )}
                            </>
                          );
                        })()}

                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
              );
            })()}

          </div>
        )}

    </>
  );
}
