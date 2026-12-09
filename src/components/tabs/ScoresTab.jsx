import React from 'react';
import { DEFAULT_CLASSES, getBchForClass } from '../../data/classesAndBch';
import { DEFAULT_CRITERIA } from '../../data/criteriaAndYears';

export default function ScoresTab({ ctx }) {
  const {
    activeTab, adminSelectedClbId, appealsList, classActivityBonusStats, classClbStats, classOrgData, cloudSyncStatus, currentClass, getClassEmulationData, getIi6AutoStats, getIv3AutoStats, getLiveClassOrg, getVi5StreakStats, handleOpenClassOrgModal, handleOpenClassStudentsModal, handleSaveAssessment, handleWithdrawAssessment, handleScoreChange, hs3totList, isArchiveYear, isRefreshingCloud, partyNomineesList, refreshClassDataFromCloud, reviewScores, saveStatus, scores, selectedAcademicYear, setAdminSelectedClbId, setChidoanAuthMode, setCurrentClass, setLoginRoleTab, setShowAppealModal, setShowLoginModal, setShowTickDoanVienModal, setTickDvSearch, systemConfig, totalSummary, userRole
  } = ctx;

  return (
    <>
{activeTab === 'scores' && (() => {
          // Cho phép Chi đoàn tự chấm, Admin/Trợ lý chọn lớp kiểm tra, và Khách xem mẫu
          const isChidoan = userRole === 'chidoan';
          const isAdminView = userRole === 'admin';
          const isGuest = !userRole;

          // Nếu là Admin hoặc Khách chưa chọn lớp, lấy lớp đang chọn hoặc lớp 10A1 mặc định
          const activeScoreClass = isChidoan 
            ? currentClass 
            : (DEFAULT_CLASSES.find(c => c.id === (adminSelectedClbId || 1)) || DEFAULT_CLASSES[0]);

          return (
          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            
            {/* THANH ĐIỀU HƯỚNG DÀNH CHO ADMIN / TRỢ LÝ XEM BẢNG TỰ ĐÁNH GIÁ 58 LỚP */}
            {isAdminView && (
              <div style={{ background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>👁️</span>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '14px' }}>
                      CHẾ ĐỘ QUẢN TRỊ VIÊN / TRỢ LÝ THANH NIÊN XEM BẢNG ĐIỂM CHI ĐOÀN
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Đang xem bảng tự đánh giá 29 tiêu chí và minh chứng của lớp. Cán bộ BCH có thể đối soát nhanh hoặc chấm trực tiếp tại tab Thẩm Định.
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Chọn Chi đoàn xem:</label>
                  <select
                    value={activeScoreClass?.id || 1}
                    onChange={(e) => {
                      const selectedId = parseInt(e.target.value, 10);
                      setAdminSelectedClbId(selectedId);
                      const target = DEFAULT_CLASSES.find(c => c.id === selectedId);
                      if (target) setCurrentClass(target);
                    }}
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #005baa', fontSize: '13px', fontWeight: 'bold', color: '#005baa', background: '#fff' }}
                  >
                    {DEFAULT_CLASSES.map(cls => (
                      <option key={cls.id} value={cls.id}>
                        {cls.ten_lop} (Khối {cls.khoi} — GVCN: {cls.gv})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* THÔNG BÁO CHO KHÁCH CHƯA ĐĂNG NHẬP */}
            {isGuest && (
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '12px 16px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ fontSize: '13px', color: '#92400e' }}>
                  👁️ <strong>Chế độ xem mẫu:</strong> Quý Thầy/Cô, đoàn viên đang xem khung 29 tiêu chí thi đua năm học 2026 - 2027. Để tự chấm điểm và đính kèm link minh chứng, vui lòng đăng nhập tài khoản Chi đoàn lớp.
                </div>
                <button
                  type="button"
                  onClick={() => { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); }}
                  style={{ background: '#005baa', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                >
                  Đăng Nhập Chi Đoàn ➜
                </button>
              </div>
            )}

            {/* Thanh trạng thái Lưu nháp / Đã gửi chính thức */}
            {(() => {
              const targetCid = activeScoreClass?.id;
              const clsSc = targetCid ? (scores[targetCid] || {}) : {};
              const revSt = targetCid ? (reviewScores[targetCid] || {}) : {};
              const isSubmitted = clsSc._trangThaiNop === 'da_gui' && revSt._trangThaiTraVe !== 'tra_ve';
              const isDraft = clsSc._trangThaiNop === 'nhap';
              if (isSubmitted && !revSt._daChotThamDinh) {
                return (
                  <div style={{ background: '#f0fdf4', border: '1.5px solid #16a34a', color: '#166534', padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ fontSize: '13px' }}>
                      ⏳ <strong>ĐÃ GỬI BẢNG TỰ ĐÁNH GIÁ CHÍNH THỨC</strong> {clsSc._thoiGianGui ? `(lúc ${clsSc._thoiGianGui})` : ''} — Đang tạm khóa chỉnh sửa để chờ BCH thẩm định.
                    </div>
                    {!systemConfig.daKhoaNopBai && !isArchiveYear && userRole === 'chidoan' && (
                      <button
                        type="button"
                        onClick={handleWithdrawAssessment}
                        style={{ background: '#fff', color: '#b45309', border: '1px solid #f59e0b', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        🔓 Rút lại để chỉnh sửa (Lưu nháp)
                      </button>
                    )}
                  </div>
                );
              }
              if (isDraft) {
                return (
                  <div style={{ background: '#eff6ff', border: '1.5px solid #3b82f6', color: '#1e40af', padding: '10px 16px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
                    📝 <strong>Trạng thái: Đang lưu nháp</strong> — Chi đoàn có thể tiếp tục nhập và chỉnh sửa. Khi hoàn tất hãy bấm nút <strong>"📤 Gửi Bảng Tự Đánh Giá Lên BCH"</strong> ở cuối trang.
                  </div>
                );
              }
              return null;
            })()}

            {/* Thông báo khi hồ sơ bị BCH trả về làm lại hoặc vừa nộp lại */}
            {(() => {
              const targetCid = activeScoreClass?.id;
              const revState = targetCid ? (reviewScores[targetCid] || {}) : {};
              if (revState._trangThaiTraVe === 'tra_ve') {
                return (
                  <div style={{ background: '#fef2f2', border: '2px solid #ef4444', color: '#991b1b', padding: '14px 18px', borderRadius: '10px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(239,68,68,0.12)' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '14.5px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span>↩️</span> BẢNG TỰ ĐÁNH GIÁ ĐÃ BỊ TRẢ VỀ ĐỂ LÀM LẠI
                    </div>
                    <div style={{ fontSize: '13px', marginBottom: '4px' }}>
                      <strong>Lý do từ BCH:</strong> {revState._lyDoTraVe || 'Cần bổ sung hoặc chỉnh sửa lại minh chứng.'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#7f1d1d' }}>
                      Người trả: <strong>{revState._nguoiTraVe || 'BCH Đoàn trường'}</strong> • Lúc: {revState._thoiGianTraVe || '—'}. Vui lòng chỉnh sửa bên dưới và bấm <strong>"Lưu & Nộp Lại Bảng Tự Đánh Giá"</strong>.
                    </div>
                  </div>
                );
              }
              if (revState._trangThaiTraVe === 'da_nop_lai') {
                return (
                  <div style={{ background: '#eff6ff', border: '1.5px solid #3b82f6', color: '#1e40af', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px' }}>
                    🔄 <strong>Chi đoàn đã nộp lại bảng tự đánh giá</strong> lúc {revState._thoiGianNopLai || 'vừa xong'} — Đang chờ cán bộ BCH thẩm định lại.
                  </div>
                );
              }
              return null;
            })()}

            {/* Cảnh báo khóa nộp bài nếu Admin đã bật khóa */}
            {systemConfig.daKhoaNopBai && (
              <div style={{ background: '#fee2e2', border: '1px solid #ef4444', color: '#991b1b', padding: '12px 18px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '20px' }}>🔒</span>
                <div>
                  <strong>HỆ THỐNG ĐÃ KHÓA NỘP BÀI TỰ ĐÁNH GIÁ:</strong> Thời hạn tự nộp bài đã kết thúc. Chi đoàn chỉ có thể tra cứu và xem lại điểm đã nộp, không thể chỉnh sửa hoặc lưu lại.
                </div>
              </div>
            )}
            {/* 1. HEADER BẢNG ĐIỂM KÈM DUAL SCORECARD */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ background: '#005baa', color: '#fff', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                    CHI ĐOÀN {currentClass?.ten_lop} • KHỐI {currentClass?.khoi}
                  </span>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Học kỳ I — Năm học 2026 - 2027</span>
                  {cloudSyncStatus && (
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      background: cloudSyncStatus.lastError ? '#fee2e2' : (cloudSyncStatus.pendingCount > 0 || cloudSyncStatus.isSyncing ? '#fef3c7' : '#dcfce7'),
                      color: cloudSyncStatus.lastError ? '#b91c1c' : (cloudSyncStatus.pendingCount > 0 || cloudSyncStatus.isSyncing ? '#92400e' : '#15803d')
                    }}>
                      {cloudSyncStatus.lastError
                        ? '⚠️ Lỗi đồng bộ đám mây'
                        : (cloudSyncStatus.pendingCount > 0 || cloudSyncStatus.isSyncing
                          ? '⏳ Đang đồng bộ lên máy chủ...'
                          : `☁️ Đã đồng bộ${cloudSyncStatus.lastSyncedAt ? ` (${cloudSyncStatus.lastSyncedAt})` : ''}`)}
                    </span>
                  )}
                  {activeScoreClass?.id && refreshClassDataFromCloud && (
                    <button
                      type="button"
                      disabled={isRefreshingCloud}
                      onClick={() => refreshClassDataFromCloud(activeScoreClass.id, true)}
                      style={{ background: '#eff6ff', color: '#005baa', border: '1px solid #bfdbfe', padding: '3px 9px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                      title="Kéo dữ liệu mới nhất từ CSDL về thiết bị này"
                    >
                      {isRefreshingCloud ? '⏳ Đang tải...' : '🔄 Tải lại từ máy chủ'}
                    </button>
                  )}
                </div>
                <h2 style={{ margin: 0, color: '#005baa', fontSize: '22px' }}>BẢNG TỰ ĐÁNH GIÁ THI ĐUA & THẨM ĐỊNH MINH CHỨNG</h2>
                <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                  Giáo viên chủ nhiệm: <strong style={{ color: '#1e293b' }}>{currentClass?.gv}</strong>
                  <span style={{ marginLeft: '12px', color: '#0284c7' }}>• Cán bộ BCH phụ trách: <strong>{getBchForClass(currentClass?.ten_lop)}</strong></span>
                </div>
              </div>

              {/* DUAL SCORECARD: TỰ CHẤM & BCH THẨM ĐỊNH */}
              {(() => {
                const myEmul = currentClass ? getClassEmulationData(currentClass, 0, selectedAcademicYear) : null;
                return (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '10px 16px', borderRadius: '8px', textAlign: 'right' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>TỰ CHẤM (29 TIÊU CHÍ):</div>
                      <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#005baa' }}>
                        {totalSummary.total} <span style={{ fontSize: '13px', color: '#64748b' }}>/ 110 đ</span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Cơ bản: {totalSummary.base}đ • Thưởng: +{totalSummary.bonus}đ</div>
                    </div>

                    <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', padding: '10px 16px', borderRadius: '8px', textAlign: 'right' }}>
                      <div style={{ fontSize: '11.5px', color: '#15803d', fontWeight: 'bold' }}>BCH THẨM ĐỊNH CHÍNH THỨC:</div>
                      <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#16a34a' }}>
                        {myEmul ? myEmul.officialScore : '0.0'} <span style={{ fontSize: '13px', color: '#15803d' }}>/ 110 đ</span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#15803d', fontWeight: '600' }}>
                        {myEmul?.hasEvaluated ? `★ ${myEmul.xepLoai}` : '⏳ Chờ hoàn tất thẩm định'}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 2. THẺ HỒ SƠ TỔ CHỨC CHI ĐOÀN & BAN CHẤP HÀNH LỚP */}
            {(() => {
              const org = currentClass ? getLiveClassOrg(currentClass.id) : {
                siSo: 0, soDoanVien: 0, biThu: 'Chưa cập nhật', sdtBiThu: '—', emailBiThu: '—', phoBiThu: '—', sdtPhoBiThu: '—', uyVienBCH: '—', sdtUyVien: '—'
              };
              const tyLeDoanVien = org.siSo > 0 ? ((org.soDoanVien / org.siSo) * 100).toFixed(1) : 0;
              return (
                <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>📋</span>
                      <h3 style={{ margin: 0, color: '#005baa', fontSize: '16px' }}>
                        HỒ SƠ TỔ CHỨC CHI ĐOÀN & BAN CHẤP HÀNH LỚP
                      </h3>
                      <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        Năm học 2026 - 2027
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenClassStudentsModal(currentClass?.id)}
                        style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                      >
                        <span>☑️</span> Tick Chọn Đoàn Viên (Từ DS Lớp)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenClassOrgModal(currentClass?.id)}
                        style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                      >
                        <span>✏️</span> Cập Nhật Sĩ Số & BCH Chi Đoàn
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                    <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>SĨ SỐ & ĐOÀN VIÊN</div>
                      <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#005baa', marginTop: '3px' }}>
                        {org.siSo} HS • {org.soDoanVien} ĐV ({tyLeDoanVien}%)
                      </div>
                      <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>
                        {parseFloat(tyLeDoanVien) >= 80 ? '✓ Đạt tỷ lệ kết nạp chuẩn (Tiêu chí IV.3: 4.0đ)' : '⚠️ Cần phát triển thêm ĐV'}
                      </div>
                    </div>

                    <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>BÍ THƯ CHI ĐOÀN</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginTop: '3px' }}>
                        {org.biThu || 'Chưa khai báo'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                        📞 SĐT: <strong>{org.sdtBiThu || 'Chưa có'}</strong> {org.emailBiThu ? `• ✉️ ${org.emailBiThu}` : ''}
                      </div>
                    </div>

                    <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>PHÓ BÍ THƯ CHI ĐOÀN</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginTop: '3px' }}>
                        {org.phoBiThu || 'Chưa khai báo'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                        📞 SĐT/Zalo: <strong>{org.sdtPhoBiThu || 'Chưa có'}</strong>
                      </div>
                    </div>

                    <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>ỦY VIÊN BAN CHẤP HÀNH</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginTop: '3px' }}>
                        {org.uyVienBCH || 'Chưa khai báo'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                        📞 SĐT/Zalo: <strong>{org.sdtUyVien || 'Chưa có'}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Bảng danh sách tiêu chí */}
            {/* CHÚ THÍCH MÀU SẮC NHẬN DIỆN TIÊU CHÍ */}
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '14px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}>
              <span style={{ fontWeight: 'bold', color: '#334155' }}>🎨 Quy ước màu sắc:</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '14px', height: '14px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '3px' }}></span>
                <span><strong>Màu trắng:</strong> Tiêu chí Chi đoàn tự chấm & đính kèm link minh chứng</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '14px', height: '14px', background: '#f0fdf4', border: '1.5px solid #16a34a', borderRadius: '3px' }}></span>
                <span style={{ color: '#15803d', fontWeight: 'bold' }}>Màu xanh viền nổi bật:</span>
                <span style={{ color: '#166534' }}>Điểm Đoàn trường / BCH nghiệm thu trực tiếp từ hoạt động (Được cộng thẳng vào bảng điểm)</span>
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              {/* CẢNH BÁO QUYỀN TRUY CẬP GOOGLE DRIVE MINH CHỨNG */}
            <div style={{ background: "#fef3c7", border: "1.5px solid #f59e0b", borderRadius: "10px", padding: "14px 18px", marginBottom: "20px", display: "flex", alignItems: "flex-start", gap: "12px" }}>
              <span style={{ fontSize: "24px", lineHeight: 1 }}>⚠️</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: "bold", color: "#92400e", fontSize: "13px", marginBottom: "3px" }}>
                  LƯU Ý BẮT BUỘC VỀ QUYỀN TRUY CẬP MINH CHỨNG GOOGLE DRIVE:
                </div>
                <div style={{ fontSize: "12.5px", color: "#78350f", lineHeight: 1.5 }}>
                  Toàn bộ liên kết thư mục hoặc tệp trên Google Drive bắt buộc phải bật quyền: 
                  <strong style={{ background: "#fff", padding: "2px 6px", borderRadius: "4px", margin: "0 4px", border: "1px solid #f59e0b" }}>
                    "Bất kỳ ai có đường liên kết đều có thể xem" (Anyone with the link can view)
                  </strong>. 
                  Tuyệt đối <strong>không để chế độ "Hạn chế" (Restricted)</strong>. Nếu Ban Giám khảo không mở được link minh chứng do bị chặn quyền, tiêu chí đó sẽ bị <strong>0 điểm</strong>!
                </div>
              </div>

              {/* Nút gửi đơn phúc khảo */}
              <button
                type="button"
                onClick={() => setShowAppealModal(true)}
                style={{ background: "#d97706", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}
              >
                💬 Gửi Đơn Phúc Khảo Điểm
              </button>
            </div>

            {saveStatus && (saveStatus.startsWith('⚠️') || saveStatus.startsWith('⛔')) && (
              <div style={{ background: '#fef2f2', border: '1.5px solid #ef4444', color: '#b91c1c', padding: '10px 14px', borderRadius: '8px', marginBottom: '12px', fontWeight: 'bold', fontSize: '13px' }}>
                {saveStatus}
              </div>
            )}
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                    <th style={{ padding: '12px 8px', width: '60px' }}>Mã</th>
                    <th style={{ padding: '12px 10px' }}>Nội dung tiêu chí & Yêu cầu</th>
                    <th style={{ padding: '12px 8px', width: '80px', textAlign: 'center' }}>Tối đa</th>
                    <th style={{ padding: '12px 8px', width: '110px', textAlign: 'center' }}>Chi đoàn tự chấm</th>
                    <th style={{ padding: '12px 10px', width: '250px' }}>Minh chứng (Link Drive / Giải trình)</th>
                    <th style={{ padding: '12px 10px', width: '230px', textAlign: 'center' }}>BCH Thẩm Định & Điểm Đồng Bộ</th>
                  </tr>
                </thead>
                <tbody>
                  {DEFAULT_CRITERIA.map((c) => {
                    const cid = currentClass?.id;
                    const rev = (cid && reviewScores[cid]?.[c.id]) || null;
                    const isBchActivityDirect = (rev?.ghiChu && rev.ghiChu.includes('nghiệm thu')) || 
                                               (c.ma === 'VI.4' && parseFloat(classClbStats[cid]?.score || 0) > 0) ||
                                               ((c.ma === 'VI.6' && (classActivityBonusStats[cid]?.totalBonus || 0) > 0)) ||
                                               (c.ma === 'VI.2' && (hs3totList || []).some(h => (String(h.lopId) === String(cid) || h.tenLop === currentClass?.ten_lop) && h.trangThai === 'da_duyet')) ||
                                               (c.ma === 'VI.1a' && (partyNomineesList || []).some(p => (String(p.lopId) === String(cid) || p.tenLop === currentClass?.ten_lop)));

                    const rowBg = isBchActivityDirect ? '#f0fdf4' : 'transparent';
                    const rowBorderLeft = isBchActivityDirect ? '4px solid #16a34a' : '4px solid transparent';

                    return (
                    <tr key={c.id} style={{ borderBottom: '1px solid #e2e8f0', background: rowBg, borderLeft: rowBorderLeft, transition: 'all 0.2s' }}>
                      <td style={{ padding: '12px 8px', fontWeight: 'bold', color: '#005baa' }}>{c.ma}</td>
                      <td style={{ padding: '12px 10px' }}>
                        <div style={{ fontWeight: '600', color: '#1e293b' }}>{c.ten}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>{c.yeuCau}</div>
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 'bold' }}>{c.diemMax}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                        {(() => {
                          const critData = (cid && scores[cid]?.[c.id]) || {};
                          const rawVal = critData.diem ?? '';
                          const parsedSelf = rawVal !== '' && !isNaN(parseFloat(rawVal)) ? parseFloat(rawVal) : null;
                          const isOver = parsedSelf !== null && parsedSelf > c.diemMax;
                          const isInputDisabled = systemConfig.daKhoaNopBai || !isChidoan;

                          let sysAutoVal = null;
                          let sysAutoHint = '';
                          if (c.ma === 'II.6' && cid && getIi6AutoStats && getIi6AutoStats(cid).hasData) {
                            const ii6 = getIi6AutoStats(cid);
                            sysAutoVal = ii6.totalScore;
                            sysAutoHint = `Hệ thống: ${ii6.totalScore.toFixed(1)}đ (KL ${ii6.discScore} + T4TB ${ii6.t4tbScore})`;
                          } else if (c.ma === 'IV.3' && cid && getIv3AutoStats(cid).hasData) {
                            const iv3 = getIv3AutoStats(cid);
                            sysAutoVal = iv3.score;
                            sysAutoHint = `Hệ thống: ${iv3.score.toFixed(1)}đ (${iv3.soDoanVien}/${iv3.siSo} ĐV)`;
                          } else if (c.ma === 'VI.4' && cid) {
                            sysAutoVal = parseFloat(classClbStats[cid]?.score || 0) || 0;
                            sysAutoHint = `Hệ thống: +${sysAutoVal.toFixed(1)}đ (${classClbStats[cid]?.activeCount || 0} TV CLB)`;
                          } else if (c.ma === 'VI.5' && cid && getVi5StreakStats) {
                            const vi5 = getVi5StreakStats(cid);
                            sysAutoVal = vi5.streakScore;
                            if (vi5.streakScore > 0) sysAutoHint = `Hệ thống: +${vi5.streakScore.toFixed(1)}đ`;
                          } else if (c.ma === 'VI.6' && cid) {
                            sysAutoVal = Math.min(10.0, classActivityBonusStats[cid]?.totalBonus || 0);
                            if (sysAutoVal > 0) sysAutoHint = `Hệ thống: +${sysAutoVal.toFixed(1)}đ`;
                          } else if (c.ma === 'VI.2' && cid) {
                            const hs3totApp = (hs3totList || []).filter(h => (!h.namHoc || h.namHoc === selectedAcademicYear) && (String(h.lopId) === String(cid) || h.tenLop === currentClass?.ten_lop) && h.trangThai === 'da_duyet');
                            const bestMap = new Map();
                            hs3totApp.forEach(h => {
                              const cap = String(h.capDanhHieu || '').toLowerCase();
                              let pts = 0.5;
                              if (cap.includes('trung') || cap.includes('tw')) pts = 3.0;
                              else if (cap.includes('thanh') || cap.includes('quan') || cap.includes('tp')) pts = 1.5;
                              else if (cap.includes('phuong')) pts = 1.0;
                              const sk = `${String(h.hoTen || '').trim().toLowerCase()}_${String(h.ngaySinh || h.maHs || '')}` || String(h.id);
                              if (!bestMap.has(sk) || pts > bestMap.get(sk)) bestMap.set(sk, pts);
                            });
                            let hsSc = 0;
                            bestMap.forEach(v => { hsSc += v; });
                            sysAutoVal = Math.min(10.0, hsSc);
                            if (sysAutoVal > 0) sysAutoHint = `Hệ thống: +${sysAutoVal.toFixed(1)}đ`;
                          } else if (c.ma === 'VI.1a' && cid) {
                            const partyCnt = (partyNomineesList || []).filter(p => (String(p.lopId) === String(cid) || p.tenLop === currentClass?.ten_lop)).length;
                            sysAutoVal = Math.min(10.0, partyCnt * 2.0);
                            if (sysAutoVal > 0) sysAutoHint = `Hệ thống: +${sysAutoVal.toFixed(1)}đ`;
                          }

                          const hasMismatch = sysAutoVal !== null && parsedSelf !== null && Math.abs(parsedSelf - sysAutoVal) > 0.05;

                          return (
                            <div>
                              <input id={`nct_scorestab_input_${c.id}`} name={`nct_scorestab_input_${c.id}`}
                                type="number"
                                step="0.1"
                                min="0"
                                max={c.diemMax}
                                placeholder="0.0"
                                disabled={isInputDisabled}
                                value={rawVal}
                                onWheel={(e) => e.target.blur()}
                                onChange={(e) => handleScoreChange(c.id, 'diem', e.target.value)}
                                style={{ width: '74px', padding: '6px', textAlign: 'center', borderRadius: '4px', border: isOver ? '2px solid #dc2626' : (hasMismatch ? '2px solid #f59e0b' : '1px solid #cbd5e1'), fontWeight: 'bold', background: isInputDisabled ? '#f1f5f9' : (isOver ? '#fef2f2' : (hasMismatch ? '#fffbeb' : '#fff')), color: isOver ? '#dc2626' : '#1e293b' }}
                              />
                              <div style={{ fontSize: '10.5px', color: isOver ? '#dc2626' : '#64748b', marginTop: '2px', fontWeight: isOver ? 'bold' : 'normal' }}>
                                {isOver ? `⛔ Tối đa ${c.diemMax}đ` : `Tối đa ${c.diemMax}đ`}
                              </div>
                              {sysAutoHint && (
                                <div style={{ fontSize: '10px', color: '#0284c7', marginTop: '2px', lineHeight: 1.25 }}>
                                  {sysAutoHint}
                                </div>
                              )}
                              {hasMismatch && (
                                <div style={{ fontSize: '10px', color: '#b45309', background: '#fef3c7', border: '1px solid #fcd34d', borderRadius: '4px', padding: '2px 4px', marginTop: '3px', fontWeight: 'bold', lineHeight: 1.2 }}>
                                  ⚠️ Chênh lệch ({parsedSelf}đ ≠ {sysAutoVal.toFixed(1)}đ)
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <>
                          {c.ma === 'VI.4' && (
                            <div style={{ fontSize: '11.5px', color: '#16a34a', background: '#f0fdf4', padding: '4px 8px', borderRadius: '4px', border: '1px solid #86efac', marginBottom: '5px' }}>
                              ✓ 20 CLB xác nhận: {classClbStats[cid]?.clbNames?.length > 0 ? classClbStats[cid]?.clbNames.join(', ') : 'Chưa có thành viên nòng cốt'}
                            </div>
                          )}
                          {(() => {
                            const critData = (cid && scores[cid]?.[c.id]) || {};
                            const proofVal = critData.minhChung || "";
                            const isInputDisabled = systemConfig.daKhoaNopBai || !isChidoan;
                            return (
                              <>
                                <input id={`nct_scorestab_proof_${c.id}`} name={`nct_scorestab_proof_${c.id}`}
                                  type="text"
                                  disabled={isInputDisabled}
                                  placeholder={isChidoan ? "Dán link Google Drive chia sẻ công khai hoặc giải trình..." : "Đăng nhập Chi đoàn để nhập minh chứng..."}
                                  value={proofVal}
                                  onChange={(e) => handleScoreChange(c.id, "minhChung", e.target.value)}
                                  style={{ width: "100%", padding: "6px 8px", borderRadius: "4px", border: "1px solid #cbd5e1", fontSize: "12px", boxSizing: "border-box", background: isInputDisabled ? "#f1f5f9" : "#fff" }}
                                />
                                  {proofVal && (
                                    <div style={{ marginTop: "4px", fontSize: "11px" }}>
                                      {proofVal.includes("drive.google.com") ? (
                                        <a
                                          href={proofVal}
                                          target="_blank"
                                          rel="noreferrer"
                                          style={{ color: "#0284c7", textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: "3px" }}
                                        >
                                          👁️ Mở thử link Drive để kiểm tra quyền truy cập ↗
                                        </a>
                                      ) : (
                                        <span style={{ color: "#64748b" }}>✓ Đã nhập giải trình</span>
                                      )}
                                    </div>
                                  )}
                                </>
                              );
                            })()}
                        </>
                      </td>
                      <td style={{ padding: '12px 10px', textAlign: 'center', fontSize: '12.5px' }}>
                        {(() => {
                          const cid = currentClass?.id;
                          const rev = (cid && reviewScores[cid]?.[c.id]) || null;

                          // Đồng bộ điểm cộng Mục VI
                          if (c.ma === 'VI.4') {
                            const clbPt = classClbStats[cid]?.score || '0.0';
                            const activeCount = classClbStats[cid]?.activeCount || 0;
                            return (
                              <div>
                                <div style={{ fontWeight: '800', color: '#16a34a', fontSize: '15px' }}>
                                  +{clbPt} đ
                                </div>
                                <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                  ✓ Đồng bộ 20 CLB ({activeCount} bạn nòng cốt)
                                </div>
                                {rev?.diem !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#005baa', fontWeight: 'bold', marginTop: '3px', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    BCH chốt: {rev.diem}đ {rev.ghiChu ? `(${rev.ghiChu})` : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (c.ma === 'VI.5') {
                            const vi5 = getVi5StreakStats ? getVi5StreakStats(cid) : { streakCount: 0, streakScore: 0, achievedRuns: [] };
                            return (
                              <div>
                                <div style={{ fontWeight: '800', color: vi5.streakScore > 0 ? '#15803d' : '#64748b', fontSize: '15px' }}>
                                  +{vi5.streakScore.toFixed(1)} đ <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>/ 2.0đ</span>
                                </div>
                                <div style={{ fontSize: '11px', color: vi5.streakCount > 0 ? '#15803d' : '#64748b', marginTop: '2px', fontWeight: '600' }}>
                                  {vi5.streakCount > 0 ? `🔥 ${vi5.streakCount} đợt 4 tuần Nhất (+1đ/lần: ${vi5.achievedRuns.join(', ')})` : 'Chưa đạt chuỗi 4 tuần 100đ'}
                                </div>
                                {rev?.diem !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#005baa', fontWeight: 'bold', marginTop: '3px', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    BCH chốt: {rev.diem}đ {rev.ghiChu ? `(${rev.ghiChu})` : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (c.ma === 'VI.6') {
                            const actBonus = classActivityBonusStats[cid]?.totalBonus || 0;
                            const actCount = classActivityBonusStats[cid]?.activitiesCount || 0;
                            return (
                              <div>
                                <div style={{ fontWeight: '800', color: actBonus > 0 ? '#d97706' : '#64748b', fontSize: '15px' }}>
                                  +{actBonus.toFixed(1)} đ
                                </div>
                                <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                  ✓ {actCount > 0 ? `${actCount} giải thưởng hội thi / phong trào` : 'Chưa có giải thưởng hội thi'}
                                </div>
                                {rev?.diem !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#005baa', fontWeight: 'bold', marginTop: '3px', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    BCH chốt: {rev.diem}đ {rev.ghiChu ? `(${rev.ghiChu})` : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (c.ma === 'VI.2') {
                            const hs3totApproved = (hs3totList || []).filter(h => (!h.namHoc || h.namHoc === selectedAcademicYear) && (String(h.lopId) === String(cid) || h.tenLop === currentClass?.ten_lop) && h.trangThai === 'da_duyet');
                            const bestMap = new Map();
                            hs3totApproved.forEach(h => {
                              const cap = String(h.capDanhHieu || '').toLowerCase();
                              let pts = 0.5;
                              if (cap.includes('trung') || cap.includes('tw')) pts = 3.0;
                              else if (cap.includes('thanh') || cap.includes('quan') || cap.includes('tp')) pts = 1.5;
                              else if (cap.includes('phuong')) pts = 1.0;
                              const sk = `${String(h.hoTen || '').trim().toLowerCase()}_${String(h.ngaySinh || h.maHs || '')}` || String(h.id);
                              if (!bestMap.has(sk) || pts > bestMap.get(sk)) bestMap.set(sk, pts);
                            });
                            const hs3totCount = bestMap.size;
                            let hsScore = 0;
                            bestMap.forEach(v => { hsScore += v; });
                            return (
                              <div>
                                <div style={{ fontWeight: '800', color: hsScore > 0 ? '#16a34a' : '#64748b', fontSize: '15px' }}>
                                  +{Math.min(10.0, hsScore).toFixed(1)} đ
                                </div>
                                <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                  ✓ {hs3totCount} HS 3 tốt đã duyệt
                                </div>
                                {rev?.diem !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#005baa', fontWeight: 'bold', marginTop: '3px', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    BCH chốt: {rev.diem}đ {rev.ghiChu ? `(${rev.ghiChu})` : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (c.ma === 'VI.1a') {
                            const partyCount = (partyNomineesList || []).filter(p => (String(p.lopId) === String(cid) || p.tenLop === currentClass?.ten_lop)).length;
                            return (
                              <div>
                                <div style={{ fontWeight: '800', color: partyCount > 0 ? '#b91c1c' : '#64748b', fontSize: '15px' }}>
                                  +{Math.min(10.0, partyCount * 2.0).toFixed(1)} đ
                                </div>
                                <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                  ✓ {partyCount} ĐV ưu tú giới thiệu học Đảng
                                </div>
                                {rev?.diem !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#005baa', fontWeight: 'bold', marginTop: '3px', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    BCH chốt: {rev.diem}đ {rev.ghiChu ? `(${rev.ghiChu})` : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (c.ma === 'IV.3' && cid && getIv3AutoStats(cid).hasData) {
                            const iv3 = getIv3AutoStats(cid);
                            return (
                              <div>
                                {rev && rev.diem !== undefined ? (
                                  <>
                                    <div style={{ fontWeight: '800', color: parseFloat(rev.diem) < c.diemMax ? '#b91c1c' : '#16a34a', fontSize: '15px' }}>
                                      {rev.diem} đ <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>/ {c.diemMax}đ</span>
                                    </div>
                                    <div style={{ fontSize: '11px', color: '#0369a1', marginTop: '2px' }}>
                                      {rev.ghiChu || `✓ ${iv3.soDoanVien}/${iv3.siSo} ĐV (${iv3.pct.toFixed(1)}%)`}
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <div style={{ fontWeight: '800', color: iv3.isQualified ? '#16a34a' : '#d97706', fontSize: '15px' }}>
                                      {iv3.score.toFixed(1)} đ <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>/ {c.diemMax}đ</span>
                                    </div>
                                    <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                      📊 Từ DS ĐV: {iv3.soDoanVien}/{iv3.siSo} ĐV ({iv3.pct.toFixed(1)}%)
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          }

                          // Tiêu chí chuẩn I.1 -> V.3 và VI.1b, VI.3
                          if (rev && rev.diem !== undefined) {
                            const isLower = parseFloat(rev.diem) < c.diemMax;
                            return (
                              <div>
                                <div style={{ fontSize: '15px', fontWeight: '800', color: isLower ? '#dc2626' : '#16a34a' }}>
                                  {rev.diem} đ <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>/ {c.diemMax}đ</span>
                                </div>
                                {rev.ghiChu ? (
                                  <div style={{ fontSize: '11px', color: '#15803d', background: '#f0fdf4', padding: '2px 6px', borderRadius: '4px', marginTop: '3px', border: '1px solid #bbf7d0', textAlign: 'left' }}>
                                    💬 {rev.ghiChu}
                                  </div>
                                ) : (
                                  <div style={{ fontSize: '10.5px', color: '#16a34a', marginTop: '2px' }}>
                                    ✓ {c.thamDinh} đã chấm
                                  </div>
                                )}
                              </div>
                            );
                          }

                          // Chưa chấm
                          return (
                            <div>
                              <span style={{ background: '#f8fafc', color: '#64748b', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', border: '1px dashed #cbd5e1', display: 'inline-block' }}>
                                ⏳ Chờ thẩm định
                              </span>
                              <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>
                                Phụ trách: {c.thamDinh}
                              </div>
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

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
              <div style={{ color: saveStatus && (saveStatus.startsWith('⚠️') || saveStatus.startsWith('⛔')) ? '#dc2626' : '#16a34a', fontWeight: 'bold' }}>{saveStatus}</div>
              {!systemConfig.daKhoaNopBai && !isArchiveYear && (() => {
                const cidNow = currentClass?.id;
                const isLockedBySubmit = cidNow && scores[cidNow]?._trangThaiNop === 'da_gui' && reviewScores[cidNow]?._trangThaiTraVe !== 'tra_ve';
                if (isLockedBySubmit) {
                  return (
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#15803d', background: '#dcfce7', padding: '8px 14px', borderRadius: '6px' }}>
                        ✓ Đã gửi chính thức lên BCH
                      </span>
                      {!reviewScores[cidNow]?._daChotThamDinh && (
                        <button
                          type="button"
                          onClick={handleWithdrawAssessment}
                          style={{ background: '#fff', color: '#b45309', border: '1.5px solid #f59e0b', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13.5px', cursor: 'pointer' }}
                        >
                          🔓 Rút lại để sửa tiếp
                        </button>
                      )}
                    </div>
                  );
                }
                return (
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleSaveAssessment(false)}
                      style={{ background: '#f1f5f9', color: '#0f172a', border: '1.5px solid #94a3b8', padding: '11px 22px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}
                    >
                      💾 Lưu Nháp (Tiếp tục sửa sau)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveAssessment(true)}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: '6px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                    >
                      {reviewScores[currentClass?.id]?._trangThaiTraVe === 'tra_ve' ? '🔄 Gửi Nộp Lại Bảng Tự Đánh Giá ➜' : '📤 Gửi Bảng Tự Đánh Giá Lên BCH ➜'}
                    </button>
                  </div>
                );
              })()}
            </div>
          
            {/* THANH LƯU NHANH CỐ ĐỊNH KHI CUỘN BẢNG 29 TIÊU CHÍ */}
            {!systemConfig.daKhoaNopBai && !isArchiveYear && (() => {
              const cidNow = currentClass?.id;
              const isLockedBySubmit = cidNow && scores[cidNow]?._trangThaiNop === 'da_gui' && reviewScores[cidNow]?._trangThaiTraVe !== 'tra_ve';
              if (isLockedBySubmit) return null;
              return (
                <div style={{ position: 'sticky', bottom: '12px', zIndex: 40, marginTop: '16px', background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(6px)', border: '1.5px solid #cbd5e1', borderRadius: '10px', padding: '10px 14px', boxShadow: '0 6px 20px rgba(0,0,0,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#005baa' }}>
                    Tổng tự chấm: <span style={{ fontSize: '15px' }}>{totalSummary.total} / 110 đ</span>
                    {saveStatus && <span style={{ marginLeft: '10px', fontSize: '12px', color: saveStatus.startsWith('⚠️') ? '#dc2626' : '#16a34a' }}>• {saveStatus}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => handleSaveAssessment(false)}
                      style={{ background: '#f1f5f9', color: '#0f172a', border: '1px solid #94a3b8', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      💾 Lưu Nháp
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveAssessment(true)}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '7px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      📤 Gửi Chính Thức
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* LỊCH SỬ ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM CỦA LỚP */}
            {(() => {
              const myAppeals = appealsList.filter(a => a.lopId === currentClass?.id);
              return (
                <div style={{ marginTop: "30px", borderTop: "2px dashed #cbd5e1", paddingTop: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "18px" }}>📬</span>
                      <h3 style={{ margin: 0, color: "#005baa", fontSize: "16px" }}>
                        LỊCH SỬ PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH CỦA CHI ĐOÀN ({myAppeals.length} ĐƠN)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAppealModal(true)}
                      style={{ background: "#0284c7", color: "#fff", border: "none", padding: "6px 14px", borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                    >
                      ➕ Tạo Đơn Phúc Khảo Mới
                    </button>
                  </div>

                  {myAppeals.length === 0 ? (
                    <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0", color: "#64748b", fontSize: "13px", textAlign: "center" }}>
                      Chi đoàn chưa gửi đơn phản hồi hoặc phúc khảo nào. Nếu có thắc mắc về điểm bị trừ, bấm nút "Gửi Đơn Phúc Khảo Điểm" ở trên để gửi giải trình đến Ban Chấp hành Đoàn trường.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {myAppeals.map(app => (
                        <div key={app.id} style={{ background: app.trangThai === "da_giai_quyet" ? "#f0fdf4" : "#fffbeb", border: app.trangThai === "da_giai_quyet" ? "1px solid #86efac" : "1px solid #fde68a", borderRadius: "8px", padding: "14px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                            <div style={{ fontWeight: "bold", color: "#1e293b", fontSize: "13px" }}>
                              Tiêu chí {app.tieuChiMa}: {app.tieuChiTen}
                            </div>
                            <span style={{ background: app.trangThai === "da_giai_quyet" ? "#dcfce7" : "#fef3c7", color: app.trangThai === "da_giai_quyet" ? "#15803d" : "#b45309", padding: "3px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold" }}>
                              {app.trangThai === "da_giai_quyet" ? "✓ Đã giải quyết" : "⏳ Đang chờ BCH xem xét"}
                            </span>
                          </div>
                          <div style={{ fontSize: "12px", color: "#475569", marginBottom: "6px" }}>
                            • Điểm tự chấm: <strong>{app.diemTuCham}đ</strong> ➜ Điểm thẩm định ban đầu: <strong style={{ color: "#b91c1c" }}>{app.diemThamDinh}đ</strong>
                            {app.diemSauPhucKhao !== null && (
                              <span style={{ marginLeft: "10px", color: "#15803d", fontWeight: "bold" }}>
                                ➜ Điểm sau phúc khảo: {app.diemSauPhucKhao}đ
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: "12.5px", color: "#334155", background: "#fff", padding: "8px 12px", borderRadius: "6px", border: "1px solid #e2e8f0", marginBottom: "6px" }}>
                            <strong>Nội dung giải trình của lớp:</strong> {app.noiDung}
                            {app.linkMinhChung && (
                              <div style={{ marginTop: "4px" }}>
                                • Link minh chứng bổ sung: <a href={app.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: "#0284c7", textDecoration: "underline" }}>{app.linkMinhChung}</a>
                              </div>
                            )}
                          </div>
                          {app.traLoi && (
                            <div style={{ fontSize: "12px", color: "#166534", background: "#f0fdf4", padding: "8px 12px", borderRadius: "6px", border: "1px solid #bbf7d0" }}>
                              <strong>Phản hồi từ {app.nguoiXuLy || "BCH Đoàn trường"}:</strong> {app.traLoi} ({app.thoiGianXuLy})
                            </div>
                          )}
                        </div>
                      ))}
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
