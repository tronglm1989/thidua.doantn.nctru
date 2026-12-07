import React, { useState } from 'react';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { ACADEMIC_WEEKS_2026_2027, ACADEMIC_YEARS, DEFAULT_CRITERIA, getAcademicWeeksForYear } from '../../data/criteriaAndYears';

export default function ClubAndLoginModals({ ctx }) {
  const {
    activeClubTarget, activitiesList = [], activityRegistrations = {}, adminPass, adminUser, clbBackfillConfig, clbGlobalSuspension, appealReplyForm, appealsList, auditLogs, auditTargetClassId, bchProfile, classOrgForm, clbList, clbLoginPass, clbSelectedId, currentClass, handleAddMemberSubmit, handleAddSessionSubmit, editingPrizeId, handleAwardPrizeSubmit, handleLogin, handleReportSessionSubmit, handleResolveAppeal, handleSaveClassOrg, handleSubmitAppeal, loginError, loginPass, loginRoleTab, masterStudents, newAppealForm, newMemberForm, newPrizeForm, newSessionForm, PRIZE_SCORE_RATES, reportSessionForm, reportSessionTarget, selectedAcademicYear, selectedAppeal, selectedClassId, setAdminPass, setAdminUser, setAppealReplyForm, setAuditTargetClassId, setClassOrgForm, setClbLoginPass, setClbSelectedId, setLoginError, setLoginPass, setLoginRoleTab, setNewAppealForm, setNewMemberForm, setNewPrizeForm, setNewSessionForm, setReportSessionForm, setSelectedAcademicYear, setSelectedAppeal, setSelectedClassId, setShowAddMemberModal, setShowAddSessionModal, setShowAdminAppealModal, setShowAppealModal, setShowAuditModal, setShowClassOrgModal, setShowLoginModal, setShowPrizeModal, setShowReportSessionModal, showAddMemberModal, showAddSessionModal, showAdminAppealModal, showAppealModal, showAuditModal, showClassOrgModal, showLoginModal, showPrizeModal, showReportSessionModal, userRole
  } = ctx;
  const [prizeStuSearch, setPrizeStuSearch] = useState('');

  return (
    <>
      {showAddMemberModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '440px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button onClick={() => setShowAddMemberModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            <h3 style={{ margin: '0 0 14px', color: '#005baa', fontSize: '18px' }}>
              ➕ THÊM THÀNH VIÊN VÀO CÂU LẠC BỘ
            </h3>
            <form onSubmit={handleAddMemberSubmit}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chi đoàn lớp: *</label>
                <select id="nct_clubandloginmodals_select_2" name="nct_clubandloginmodals_select_2"
                  value={newMemberForm.lopId}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, lopId: e.target.value, hoTen: '' })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                >
                  {DEFAULT_CLASSES.map(c => (
                    <option key={c.id} value={c.id}>{c.ten_lop} (Khối {c.khoi} — GVCN: {c.gv})</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Họ và tên học sinh: *</label>
                {(() => {
                  const clsStudents = (masterStudents || []).filter(s => String(s.lopId) === String(newMemberForm.lopId));
                  if (clsStudents.length > 0) {
                    return (
                      <select id="nct_clubandloginmodals_input_1" name="nct_clubandloginmodals_input_1"
                        required
                        value={newMemberForm.hoTen}
                        onChange={(e) => setNewMemberForm({ ...newMemberForm, hoTen: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', boxSizing: 'border-box' }}
                      >
                        <option value="">-- Chọn học sinh từ danh sách lớp ({clsStudents.length} HS) --</option>
                        {clsStudents.map(s => (
                          <option key={s.id} value={s.hoTen}>{s.hoTen}{s.ngaySinh ? ` (${s.ngaySinh})` : (s.maHs ? ` (Mã: ${s.maHs})` : '')}</option>
                        ))}
                      </select>
                    );
                  }
                  return (
                    <input id="nct_clubandloginmodals_input_1" name="nct_clubandloginmodals_input_1"
                      type="text"
                      required
                      placeholder="Nhập họ tên đầy đủ..."
                      value={newMemberForm.hoTen}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, hoTen: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  );
                })()}
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số điện thoại / Zalo liên hệ (Tùy chọn):</label>
                <input id="nct_clubandloginmodals_input_3" name="nct_clubandloginmodals_input_3"
                  type="text"
                  placeholder="Ví dụ: 0908xxxxxx"
                  value={newMemberForm.sdt || ''}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, sdt: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowAddMemberModal(false)} style={{ flex: 1, padding: '9px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" style={{ flex: 2, padding: '9px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Lưu Thành Viên ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ĐĂNG KÝ LỊCH SINH HOẠT TUẦN */}
      {showAddSessionModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button onClick={() => setShowAddSessionModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            <h3 style={{ margin: '0 0 14px', color: '#005baa', fontSize: '18px' }}>
              📅 ĐĂNG KÝ LỊCH HOẠT ĐỘNG / BÁO NGHỈ TUẦN
            </h3>
            <form onSubmit={handleAddSessionSubmit}>
              {/* CHỌN HÌNH THỨC: CÓ SINH HOẠT HAY BÁO NGHỈ TUẦN NÀY */}
              <div style={{ marginBottom: '14px', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#005baa' }}>
                  Hình thức hoạt động tuần này: *
                </label>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 'bold', color: newSessionForm.loaiLich !== 'nghi_sinh_hoat' && !newSessionForm.nhapBoSung ? '#15803d' : '#64748b', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="loaiLich"
                      value="sinh_hoat"
                      checked={newSessionForm.loaiLich !== 'nghi_sinh_hoat' && !newSessionForm.nhapBoSung}
                      onChange={() => setNewSessionForm({ ...newSessionForm, loaiLich: 'sinh_hoat', nhapBoSung: false })}
                    />
                    <span>🟢 Đăng ký lịch mới</span>
                  </label>
                  {(() => {
                    const todayIso = new Date().toISOString().slice(0, 10);
                    const isAutoExpired = Boolean(clbBackfillConfig?.autoCloseDate && todayIso > clbBackfillConfig.autoCloseDate);
                    const canBackfill = userRole === 'admin' || (Boolean(clbBackfillConfig?.isOpen) && !isAutoExpired);
                    return (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 'bold', color: !canBackfill ? '#94a3b8' : (newSessionForm.loaiLich !== 'nghi_sinh_hoat' && newSessionForm.nhapBoSung ? '#7c3aed' : '#64748b'), cursor: canBackfill ? 'pointer' : 'not-allowed', opacity: canBackfill ? 1 : 0.65 }} title={canBackfill ? 'Nhập bổ sung nhật ký tuần đã qua' : 'Đoàn trường đang khóa cổng nhập bổ sung'}>
                        <input
                          type="radio"
                          name="loaiLich"
                          value="bo_sung"
                          disabled={!canBackfill}
                          checked={newSessionForm.loaiLich !== 'nghi_sinh_hoat' && Boolean(newSessionForm.nhapBoSung)}
                          onChange={() => canBackfill && setNewSessionForm({ ...newSessionForm, loaiLich: 'sinh_hoat', nhapBoSung: true })}
                        />
                        <span>{canBackfill ? '⏪ Nhập bổ sung tuần đã qua' : '🔒 Nhập bổ sung (Đang khóa)'}</span>
                      </label>
                    );
                  })()}
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 'bold', color: newSessionForm.loaiLich === 'nghi_sinh_hoat' ? '#b45309' : '#64748b', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="loaiLich"
                      value="nghi_sinh_hoat"
                      checked={newSessionForm.loaiLich === 'nghi_sinh_hoat'}
                      onChange={() => setNewSessionForm({ ...newSessionForm, loaiLich: 'nghi_sinh_hoat', nhapBoSung: false })}
                    />
                    <span>⏸️ Báo nghỉ tuần</span>
                  </label>
                </div>
              </div>

              {/* BỘ CHỌN TUẦN HỌC CHUẨN NĂM HỌC 2026 - 2027 */}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#005baa' }}>
                  📅 Chọn Tuần Sinh Hoạt (Năm học 2026 - 2027): *
                </label>
                <select id="nct_clubandloginmodals_select_4" name="nct_clubandloginmodals_select_4"
                  value={newSessionForm.tuanThu || 'Tuần 01'}
                  onChange={(e) => {
                    const selWeek = ACADEMIC_WEEKS_2026_2027.find(w => w.ten === e.target.value);
                    setNewSessionForm({
                      ...newSessionForm,
                      tuanThu: e.target.value,
                      ngay: selWeek ? selWeek.startDate : newSessionForm.ngay
                    });
                  }}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #005baa', fontSize: '13px', fontWeight: 'bold', color: '#005baa', background: '#fff' }}
                >
                  <optgroup label="Học kỳ I (18 tuần thực học)">
                    {getAcademicWeeksForYear(selectedAcademicYear).filter(w => w.hocKy === 'HK1' || w.hocKy === 'HK1_BUFFER').map(w => {
                      const isSusp = (clbGlobalSuspension?.suspendedWeeks || []).includes(w.id);
                      return (
                        <option key={w.id} value={w.ten} disabled={isSusp && newSessionForm.loaiLich !== 'nghi_sinh_hoat'}>
                          {isSusp ? '⏸️ [Nghỉ đồng loạt] ' : ''}{w.ten} ({w.tuNgay} ➜ {w.denNgay}) {w.ghiChu ? `• ${w.ghiChu}` : ''}
                        </option>
                      );
                    })}
                  </optgroup>
                  <optgroup label="Học kỳ II (17 tuần thực học)">
                    {getAcademicWeeksForYear(selectedAcademicYear).filter(w => w.hocKy === 'HK2').map(w => {
                      const isSusp = (clbGlobalSuspension?.suspendedWeeks || []).includes(w.id);
                      return (
                        <option key={w.id} value={w.ten} disabled={isSusp && newSessionForm.loaiLich !== 'nghi_sinh_hoat'}>
                          {isSusp ? '⏸️ [Nghỉ đồng loạt] ' : ''}{w.ten} ({w.tuNgay} ➜ {w.denNgay}) {w.ghiChu ? `• ${w.ghiChu}` : ''}
                        </option>
                      );
                    })}
                  </optgroup>
                </select>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  {newSessionForm.loaiLich === 'nghi_sinh_hoat' ? 'Thời điểm áp dụng nghỉ: *' : 'Ngày sinh hoạt chuyên môn: *'}
                </label>
                <input id="nct_clubandloginmodals_input_5" name="nct_clubandloginmodals_input_5"
                  type="date"
                  required
                  value={newSessionForm.ngay}
                  onChange={(e) => setNewSessionForm({ ...newSessionForm, ngay: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {newSessionForm.loaiLich === 'nghi_sinh_hoat' ? (
                <div style={{ marginBottom: '16px', background: '#fffbeb', padding: '14px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#92400e' }}>
                    Lý do CLB tạm nghỉ sinh hoạt tuần này: *
                  </label>
                  <select id="nct_clubandloginmodals_select_6" name="nct_clubandloginmodals_select_6"
                    value={newSessionForm.lyDoNghi || 'Ôn thi tập trung / Kiểm tra học kỳ'}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, lyDoNghi: e.target.value, noiDung: `[BÁO NGHỈ] ${e.target.value}` })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', marginBottom: '8px' }}
                  >
                    <option value="Ôn thi tập trung / Kiểm tra học kỳ">Ôn thi tập trung / Kiểm tra định kỳ của trường</option>
                    <option value="Nghỉ lễ theo quy định nhà trường">Nghỉ lễ theo quy định nhà trường</option>
                    <option value="Chuẩn bị sự kiện / Hội diễn lớn của trường">Tập trung chuẩn bị sự kiện / Hội diễn lớn của trường</option>
                    <option value="Hoạt động giao lưu ngoài trường">Hoạt động chuyên môn ngoài khuôn viên trường</option>
                    <option value="Lý do chuyên môn nội bộ khác">Lý do chuyên môn nội bộ khác (Ghi rõ bên dưới)</option>
                  </select>
                  <input id="nct_clubandloginmodals_input_7" name="nct_clubandloginmodals_input_7"
                    type="text"
                    placeholder="Ghi chú chi tiết lý do nghỉ gửi Thầy Trợ lý thanh niên..."
                    value={newSessionForm.noiDung}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, noiDung: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#15803d', marginTop: '6px' }}>
                    ✓ CLB chủ động báo nghỉ đúng quy chế sẽ không bị trừ điểm đánh giá nề nếp sinh hoạt.
                  </div>
                </div>
              ) : null}

              {newSessionForm.loaiLich !== 'nghi_sinh_hoat' && (
                <>
                  {/* BỘ CHỌN GIỜ BẮT ĐẦU VÀ KẾT THÚC LINH HOẠT TRÊN ĐỒNG HỒ */}
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                      Khung giờ sinh hoạt (Nhấp chọn giờ linh hoạt): *
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>⏰ Giờ bắt đầu:</label>
                        <input id="nct_clubandloginmodals_input_8" name="nct_clubandloginmodals_input_8"
                          type="time"
                          required
                          value={newSessionForm.gioBatDau || '15:30'}
                          onChange={(e) => setNewSessionForm({ ...newSessionForm, gioBatDau: e.target.value })}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#005baa' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>🏁 Giờ kết thúc:</label>
                        <input id="nct_clubandloginmodals_input_9" name="nct_clubandloginmodals_input_9"
                          type="time"
                          required
                          value={newSessionForm.gioKetThuc || '17:00'}
                          onChange={(e) => setNewSessionForm({ ...newSessionForm, gioKetThuc: e.target.value })}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#16a34a' }}
                        />
                      </div>
                    </div>
                    <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '4px' }}>
                      Khung giờ dự kiến: <strong>{newSessionForm.gioBatDau || '15:30'} ➜ {newSessionForm.gioKetThuc || '17:00'}</strong>
                    </div>
                  </div>

                  {/* ĐỊA ĐIỂM SINH HOẠT - MẶC ĐỊNH LẤY TỪ HỒ SƠ CLB, CHO PHÉP SỬA */}
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#166534' }}>
                        📍 Địa điểm tổ chức: *
                      </label>
                      {activeClubTarget?.diaDiemMacDinh && (
                        <button
                          type="button"
                          onClick={() => setNewSessionForm(prev => ({ ...prev, diaDiem: activeClubTarget.diaDiemMacDinh }))}
                          style={{ background: 'none', border: 'none', color: '#0284c7', fontSize: '11px', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          Dùng địa điểm mặc định CLB
                        </button>
                      )}
                    </div>
                    <input id="nct_clubandloginmodals_input_10" name="nct_clubandloginmodals_input_10"
                      type="text"
                      required
                      placeholder="Ví dụ: Phòng đa năng Khu B, Sân bóng rổ, Sân cờ..."
                      value={newSessionForm.diaDiem}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, diaDiem: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      Mặc định: <em>{activeClubTarget?.diaDiemMacDinh || 'Phòng sinh hoạt CLB / Khuôn viên trường'}</em>. CLB có thể nhập thay thế nếu tuần này đổi địa điểm.
                    </div>
                  </div>

                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chủ đề / Nội dung trọng tâm buổi sinh hoạt: *</label>
                    <textarea id="nct_clubandloginmodals_textarea_11" name="nct_clubandloginmodals_textarea_11"
                      rows="3"
                      required
                      placeholder="Kế hoạch chi tiết của buổi sinh hoạt chuyên môn..."
                      value={newSessionForm.noiDung}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, noiDung: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    ></textarea>
                  </div>
                </>
              )}

              {newSessionForm.loaiLich !== 'nghi_sinh_hoat' && newSessionForm.nhapBoSung && (
                <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: '8px', padding: '12px', marginTop: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#6d28d9', marginBottom: '8px' }}>
                    ⏪ BỔ SUNG ĐIỂM DANH & NHẬN XÉT BUỔI SINH HOẠT ĐÃ QUA
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', marginBottom: '3px', color: '#334155' }}>Số lượng có mặt: *</label>
                      <input
                        type="number"
                        min="0"
                        required
                        placeholder="VD: 25"
                        value={newSessionForm.coMat}
                        onChange={(e) => setNewSessionForm({ ...newSessionForm, coMat: e.target.value })}
                        style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', marginBottom: '3px', color: '#334155' }}>Tổng quân số CLB: *</label>
                      <input
                        type="number"
                        min="1"
                        required
                        placeholder="VD: 28"
                        value={newSessionForm.tongSo}
                        onChange={(e) => setNewSessionForm({ ...newSessionForm, tongSo: e.target.value })}
                        style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', marginBottom: '3px', color: '#334155' }}>Nhận xét, đánh giá buổi sinh hoạt: *</label>
                    <textarea
                      rows="2"
                      required
                      placeholder="Ghi nhận kết quả buổi sinh hoạt, tinh thần tham gia..."
                      value={newSessionForm.danhGia}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, danhGia: e.target.value })}
                      style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    ></textarea>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 'bold', marginBottom: '3px', color: '#334155' }}>Link Google Drive minh chứng (ảnh/video):</label>
                    <input
                      type="text"
                      placeholder="Dán link Drive minh chứng (tùy chọn)..."
                      value={newSessionForm.linkMinhChung}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, linkMinhChung: e.target.value })}
                      style={{ width: '100%', padding: '7px 9px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button type="button" onClick={() => setShowAddSessionModal(false)} style={{ flex: 1, padding: '9px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" style={{ flex: 2, padding: '9px', background: newSessionForm.nhapBoSung ? '#7c3aed' : '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                  {newSessionForm.nhapBoSung ? 'Lưu Bổ Sung Nhật Ký ➜' : 'Lưu & Gửi Đăng Ký ➜'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ĐIỂM DANH & BÁO CÁO KẾT QUẢ BUỔI SINH HOẠT */}
      {showReportSessionModal && reportSessionTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button onClick={() => setShowReportSessionModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>
              📝 ĐIỂM DANH & BÁO CÁO KẾT QUẢ
            </h3>
            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '14px' }}>
              Buổi sinh hoạt <strong>Tuần {reportSessionTarget.tuanThu}</strong> ({reportSessionTarget.ngay})
            </div>

            <form onSubmit={handleReportSessionSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số lượng có mặt: *</label>
                  <input id="nct_clubandloginmodals_input_12" name="nct_clubandloginmodals_input_12"
                    type="number"
                    required
                    min="0"
                    value={reportSessionForm.coMat}
                    onChange={(e) => setReportSessionForm({ ...reportSessionForm, coMat: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tổng quân số CLB:</label>
                  <input id="nct_clubandloginmodals_input_13" name="nct_clubandloginmodals_input_13"
                    type="number"
                    required
                    min="1"
                    value={reportSessionForm.tongSo}
                    onChange={(e) => setReportSessionForm({ ...reportSessionForm, tongSo: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive ảnh/video minh chứng:</label>
                <input id="nct_clubandloginmodals_input_14" name="nct_clubandloginmodals_input_14"
                  type="text"
                  placeholder="Dán link thư mục Google Drive..."
                  value={reportSessionForm.linkMinhChung}
                  onChange={(e) => setReportSessionForm({ ...reportSessionForm, linkMinhChung: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tóm tắt kết quả đạt được & Tuyên dương:</label>
                <textarea id="nct_clubandloginmodals_textarea_15" name="nct_clubandloginmodals_textarea_15"
                  rows="3"
                  required
                  placeholder="Ghi nhận thành tích, mức độ hoàn thành bài tập, cá nhân tích cực..."
                  value={reportSessionForm.danhGia}
                  onChange={(e) => setReportSessionForm({ ...reportSessionForm, danhGia: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowReportSessionModal(false)} style={{ flex: 1, padding: '9px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" style={{ flex: 2, padding: '9px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Lưu Báo Cáo & Hoàn Thành ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}


      {showLoginModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '460px', borderRadius: '12px', padding: '28px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            
            <button onClick={() => setShowLoginModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            {/* Cặp Logo trong Modal (Không nền trắng) */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
              <div style={{ width: '46px', height: '46px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src="/logo-doan.png" alt="Logo Đoàn" onError={(e) => { e.currentTarget.style.display = 'none'; }} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.15))' }} />
              </div>
              <div style={{ width: '46px', height: '46px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src="/logo-truong.png" alt="Logo Trường" onError={(e) => { e.currentTarget.style.display = 'none'; }} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.15))' }} />
              </div>
            </div>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '19px', textAlign: 'center' }}>
              {loginRoleTab === 'admin' ? 'ĐĂNG NHẬP BAN TỔ CHỨC / BCH' : loginRoleTab === 'clb' ? 'ĐĂNG NHẬP CÂU LẠC BỘ' : 'ĐĂNG NHẬP CHI ĐOÀN'}
            </h3>

            {/* Thanh chuyển vai trò chính: Chi đoàn vs Ban Tổ chức */}
            <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '8px', marginBottom: '18px', gap: '4px' }}>
              <button
                type="button"
                onClick={() => { setLoginRoleTab('chidoan'); setLoginError(''); }}
                style={{ flex: 1, padding: '9px 4px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: loginRoleTab === 'chidoan' ? '#fff' : 'transparent', color: loginRoleTab === 'chidoan' ? '#005baa' : '#64748b', boxShadow: loginRoleTab === 'chidoan' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
              >
                Chi đoàn (58 Lớp)
              </button>
              <button
                type="button"
                onClick={() => { setLoginRoleTab('admin'); setLoginError(''); }}
                style={{ flex: 1, padding: '9px 4px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: loginRoleTab === 'admin' ? '#fff' : 'transparent', color: loginRoleTab === 'admin' ? '#005baa' : '#64748b', boxShadow: loginRoleTab === 'admin' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
              >
                Ban Tổ Chức / BCH
              </button>
              <button
                type="button"
                onClick={() => { setLoginRoleTab('clb'); setLoginError(''); }}
                style={{ flex: 1, padding: '9px 4px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: loginRoleTab === 'clb' ? '#fff' : 'transparent', color: loginRoleTab === 'clb' ? '#10b981' : '#64748b', boxShadow: loginRoleTab === 'clb' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
              >
                Câu Lạc Bộ (20 CLB)
              </button>
            </div>

            {loginError && (
              <div style={{ background: '#fee2e2', border: '1px solid #ef4444', color: '#b91c1c', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '14px', lineHeight: 1.4 }}>
                {loginError}
              </div>
            )}

            {/* LUỒNG 1: ĐĂNG NHẬP CHO CHI ĐOÀN (58 LỚP) */}
            {loginRoleTab === 'chidoan' && (
              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Chọn Chi đoàn của bạn:</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>Năm học:</span>
                      <select id="nct_clubandloginmodals_select_16" name="nct_clubandloginmodals_select_16"
                        value={selectedAcademicYear}
                        onChange={(e) => setSelectedAcademicYear(e.target.value)}
                        style={{ padding: '2px 6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '11px', background: '#f8fafc', fontWeight: 'bold', color: '#005baa' }}
                      >
                        {ACADEMIC_YEARS.map(y => (
                          <option key={y.id} value={y.id}>{y.id}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <select id="nct_clubandloginmodals_select_17" name="nct_clubandloginmodals_select_17"
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <optgroup label="Khối 10 (19 Chi đoàn)">
                      {DEFAULT_CLASSES.filter(c => c.khoi === 10).map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop} — Năm học {selectedAcademicYear}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Khối 11 (19 Chi đoàn)">
                      {DEFAULT_CLASSES.filter(c => c.khoi === 11).map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop} — Năm học {selectedAcademicYear}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Khối 12 (20 Chi đoàn)">
                      {DEFAULT_CLASSES.filter(c => c.khoi === 12).map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop} — Năm học {selectedAcademicYear}</option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Mật khẩu Chi đoàn:</label>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>Mật khẩu Đoàn trường cấp</span>
                  </div>
                  <input id="nct_clubandloginmodals_input_18" name="nct_clubandloginmodals_input_18"
                    type="password"
                    placeholder="Nhập mật khẩu Đoàn trường cấp (hoặc đã đổi)..."
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
                    💡 <em>Sau khi đăng nhập, Chi đoàn có thể bấm vào tên lớp ở góc trên bên phải để cập nhật thông tin và tự đổi mật khẩu mới.</em>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{ width: '100%', padding: '11px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer' }}
                >
                  Đăng Nhập Cổng Thi Đua ➜
                </button>
              </form>
            )}

            {/* LUỒNG 2: ĐĂNG NHẬP BAN TỔ CHỨC / CÁN BỘ BCH */}
            {loginRoleTab === 'admin' && (
              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>Tên đăng nhập hoặc Email cán bộ:</label>
                  <input id="nct_clubandloginmodals_input_19" name="nct_clubandloginmodals_input_19"
                    type="text"
                    placeholder="Nhập tên đăng nhập hoặc email cán bộ..."
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Mật khẩu:</label>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>Mật khẩu Đoàn trường cấp</span>
                  </div>
                  <input id="nct_clubandloginmodals_input_20" name="nct_clubandloginmodals_input_20"
                    type="password"
                    placeholder="Nhập mật khẩu của đồng chí..."
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
                    💡 <em>Sau khi đăng nhập, cán bộ có thể bấm vào tên ở góc trên để cập nhật SĐT, Email và tự đổi mật khẩu mới.</em>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{ width: '100%', padding: '11px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer' }}
                >
                  Đăng Nhập Ban Tổ Chức ➜
                </button>
              </form>
            )}

            {/* LUỒNG 3: CHỦ NHIỆM 20 CÂU LẠC BỘ */}
            {loginRoleTab === 'clb' && (
              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>Chọn Câu lạc bộ:</label>
                  <select id="nct_clubandloginmodals_select_21" name="nct_clubandloginmodals_select_21"
                    value={clbSelectedId}
                    onChange={(e) => setClbSelectedId(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                  >
                    {clbList
                      .filter(c => c.trangThai !== 'giai_the')
                      .map(c => (
                      <option key={c.id} value={c.id}>
                        #{c.id}. {c.ten} ({c.linhVuc}) — CN: {c.chuNhiem}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Mật khẩu Câu Lạc Bộ:</label>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>Mật khẩu Đoàn trường cấp</span>
                  </div>
                  <input id="nct_clubandloginmodals_input_22" name="nct_clubandloginmodals_input_22"
                    type="password"
                    placeholder="Nhập mật khẩu CLB Đoàn trường cấp (hoặc đã đổi)..."
                    value={clbLoginPass}
                    onChange={(e) => setClbLoginPass(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
                    💡 <em>Chủ nhiệm CLB sau khi đăng nhập có thể cập nhật thông tin BCN và tự đổi mật khẩu mới.</em>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{ width: '100%', padding: '11px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer' }}
                >
                  Đăng Nhập Quản Lý CLB ➜
                </button>
              </form>
            )}

          </div>
        </div>
      )}

      {/* MODAL 1: CHI ĐOÀN GỬI ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH */}
      {showAppealModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "20px" }}>
          <div style={{ background: "#fff", width: "100%", maxWidth: "560px", maxHeight: "90vh", overflowY: "auto", borderRadius: "12px", padding: "26px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)", position: "relative" }}>
            <button onClick={() => setShowAppealModal(false)} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b" }}>
              ✕
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", borderBottom: "2px solid #e2e8f0", paddingBottom: "12px" }}>
              <span style={{ fontSize: "24px" }}>💬</span>
              <div>
                <h3 style={{ margin: 0, color: "#005baa", fontSize: "18px" }}>
                  ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH
                </h3>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  Chi đoàn: <strong>{currentClass?.ten_lop}</strong> — Giáo viên chủ nhiệm: {currentClass?.gv}
                </div>
              </div>
            </div>

            {/* Cảnh báo Google Drive */}
            <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: "8px", padding: "10px 14px", marginBottom: "14px", fontSize: "12px", color: "#92400e" }}>
              ⚠️ <strong>Lưu ý quyền Drive:</strong> Minh chứng bổ sung phải bật quyền <em>"Bất kỳ ai có đường liên kết đều có thể xem"</em> để Ban Giám khảo truy cập được.
            </div>

            <form onSubmit={handleSubmitAppeal}>
              <div style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#334155" }}>
                  Chọn tiêu chí đề nghị phúc khảo: *
                </label>
                <select id="nct_clubandloginmodals_select_23" name="nct_clubandloginmodals_select_23"
                  value={newAppealForm.tieuChiMa}
                  onChange={(e) => setNewAppealForm({ ...newAppealForm, tieuChiMa: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", background: "#fff" }}
                >
                  {DEFAULT_CRITERIA.map(c => (
                    <option key={c.id} value={c.ma}>
                      {c.ma}: {c.ten} (Tối đa {c.diemMax}đ — Thẩm định: {c.thamDinh})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#334155" }}>
                  Lý do khiếu nại & nội dung giải trình chi tiết: *
                </label>
                <textarea id="nct_clubandloginmodals_textarea_24" name="nct_clubandloginmodals_textarea_24"
                  rows="4"
                  required
                  placeholder="Trình bày rõ lý do lớp đề nghị xem xét lại điểm (ví dụ: bổ sung minh chứng còn thiếu, lý do vắng có giấy phép, thời gian nộp bài...)"
                  value={newAppealForm.noiDung}
                  onChange={(e) => setNewAppealForm({ ...newAppealForm, noiDung: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", boxSizing: "border-box" }}
                ></textarea>
              </div>

              <div style={{ marginBottom: "18px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#334155" }}>
                  Link Google Drive minh chứng bổ sung (nếu có):
                </label>
                <input id="nct_clubandloginmodals_input_25" name="nct_clubandloginmodals_input_25"
                  type="text"
                  placeholder="Dán link Google Drive chia sẻ công khai..."
                  value={newAppealForm.linkMinhChung}
                  onChange={(e) => setNewAppealForm({ ...newAppealForm, linkMinhChung: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => setShowAppealModal(false)}
                  style={{ flex: 1, padding: "10px", background: "#f1f5f9", border: "none", borderRadius: "6px", fontWeight: "bold", color: "#475569", cursor: "pointer" }}
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: "10px", background: "#005baa", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "14px" }}
                >
                  Gửi Đơn Phúc Khảo Lên Đoàn Trường ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BCH / ADMIN XỬ LÝ ĐƠN PHÚC KHẢO VÀ ĐIỀU CHỈNH ĐIỂM */}
      {showAdminAppealModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "20px" }}>
          <div style={{ background: "#fff", width: "100%", maxWidth: "620px", maxHeight: "90vh", overflowY: "auto", borderRadius: "12px", padding: "26px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)", position: "relative" }}>
            <button onClick={() => setShowAdminAppealModal(false)} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b" }}>
              ✕
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", borderBottom: "2px solid #e2e8f0", paddingBottom: "12px" }}>
              <span style={{ fontSize: "24px" }}>📬</span>
              <div>
                <h3 style={{ margin: 0, color: "#005baa", fontSize: "18px" }}>
                  XỬ LÝ ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH
                </h3>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  Thẩm quyền: <strong>{bchProfile?.hoTen}</strong> ({bchProfile?.chucVu})
                </div>
              </div>
            </div>

            {selectedAppeal ? (
              <form onSubmit={handleResolveAppeal}>
                <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "14px", fontSize: "13px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontWeight: "bold", color: "#005baa", fontSize: "14px" }}>
                      Chi đoàn {selectedAppeal.tenLop} (Khối {selectedAppeal.khoi})
                    </span>
                    <span style={{ color: "#64748b", fontSize: "12px" }}>{selectedAppeal.thoiGianGui}</span>
                  </div>
                  <div>
                    • Tiêu chí đề nghị: <strong>{selectedAppeal.tieuChiMa}</strong> — {selectedAppeal.tieuChiTen}
                  </div>
                  <div style={{ marginTop: "4px" }}>
                    • Điểm tự chấm: <strong>{selectedAppeal.diemTuCham}đ</strong> ➜ Điểm thẩm định ban đầu: <strong style={{ color: "#b91c1c" }}>{selectedAppeal.diemThamDinh}đ</strong>
                  </div>
                  <div style={{ marginTop: "6px", background: "#fff", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}>
                    <strong>Nội dung khiếu nại:</strong> {selectedAppeal.noiDung}
                  </div>
                  {selectedAppeal.linkMinhChung && (
                    <div style={{ marginTop: "6px" }}>
                      • Link Drive minh chứng: <a href={selectedAppeal.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: "#0284c7", textDecoration: "underline" }}>{selectedAppeal.linkMinhChung}</a>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "6px", color: "#334155" }}>
                    Quyết định của Ban Giám khảo:
                  </label>
                  <div style={{ display: "flex", gap: "15px" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", cursor: "pointer", fontWeight: "bold", color: "#16a34a" }}>
                      <input
                        type="radio"
                        name="chapThuan"
                        checked={appealReplyForm.chapThuan}
                        onChange={() => setAppealReplyForm({ ...appealReplyForm, chapThuan: true })}
                      />
                      [✓] Chấp thuận điều chỉnh điểm
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", cursor: "pointer", fontWeight: "bold", color: "#b91c1c" }}>
                      <input
                        type="radio"
                        name="chapThuan"
                        checked={!appealReplyForm.chapThuan}
                        onChange={() => setAppealReplyForm({ ...appealReplyForm, chapThuan: false })}
                      />
                      [✕] Giữ nguyên điểm
                    </label>
                  </div>
                </div>

                {appealReplyForm.chapThuan && (
                  <div style={{ marginBottom: "12px" }}>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#15803d" }}>
                      Điểm thẩm định chính thức sau phúc khảo (0 - 10đ): *
                    </label>
                    <input id="nct_clubandloginmodals_input_26" name="nct_clubandloginmodals_input_26"
                      type="number"
                      step="0.1"
                      required
                      placeholder="Nhập điểm sau khi cộng lại..."
                      value={appealReplyForm.diemMoi}
                      onChange={(e) => setAppealReplyForm({ ...appealReplyForm, diemMoi: e.target.value })}
                      style={{ width: "120px", padding: "7px 10px", borderRadius: "6px", border: "1px solid #16a34a", fontSize: "14px", fontWeight: "bold" }}
                    />
                  </div>
                )}

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#334155" }}>
                    Ý kiến phản hồi / Giải trình gửi về cho Chi đoàn: *
                  </label>
                  <textarea id="nct_clubandloginmodals_textarea_27" name="nct_clubandloginmodals_textarea_27"
                    rows="3"
                    required
                    placeholder="Nhập lời giải thích của Ban Giám khảo gửi về cho lớp..."
                    value={appealReplyForm.traLoi}
                    onChange={(e) => setAppealReplyForm({ ...appealReplyForm, traLoi: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", boxSizing: "border-box" }}
                  ></textarea>
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedAppeal(null)}
                    style={{ flex: 1, padding: "10px", background: "#f1f5f9", border: "none", borderRadius: "6px", fontWeight: "bold", color: "#475569", cursor: "pointer" }}
                  >
                    Quay Lại Danh Sách
                  </button>
                  <button
                    type="submit"
                    style={{ flex: 2, padding: "10px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "14px" }}
                  >
                    Lưu Kết Quả & Gửi Phản Hồi ➜
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "12px" }}>
                  Chọn một đơn phúc khảo dưới đây để xem xét giải trình và quyết định điều chỉnh điểm:
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {appealsList.map(app => (
                    <div key={app.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc", padding: "10px 14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                      <div>
                        <div style={{ fontWeight: "bold", color: "#005baa" }}>
                          Chi đoàn {app.tenLop} — Tiêu chí {app.tieuChiMa}
                        </div>
                        <div style={{ fontSize: "12px", color: "#64748b" }}>
                          Điểm tự chấm: {app.diemTuCham}đ ➜ Thẩm định: {app.diemThamDinh}đ ({app.thoiGianGui})
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ background: app.trangThai === "da_giai_quyet" ? "#dcfce7" : "#fef3c7", color: app.trangThai === "da_giai_quyet" ? "#15803d" : "#b45309", padding: "2px 8px", borderRadius: "10px", fontSize: "11px", fontWeight: "bold" }}>
                          {app.trangThai === "da_giai_quyet" ? "✓ Đã xử lý" : "Chờ xử lý"}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedAppeal(app);
                            setAppealReplyForm({
                              traLoi: app.traLoi || "",
                              diemMoi: app.diemSauPhucKhao !== null ? String(app.diemSauPhucKhao) : String(app.diemTuCham),
                              chapThuan: true
                            });
                          }}
                          style={{ background: "#005baa", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", fontSize: "12px", fontWeight: "bold", cursor: "pointer" }}
                        >
                          Xem & Xử lý ➜
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 3: XEM NHẬT KÝ LƯU VẾT CHỈNH SỬA ĐIỂM (AUDIT LOGS) */}
      {/* MODAL TRAO GIẢI THƯỞNG PHONG TRÀO CÁC CẤP & TỰ ĐỘNG CỘNG ĐIỂM VI.6 */}
      {showPrizeModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button onClick={() => setShowPrizeModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <span style={{ fontSize: '24px' }}>🏆</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  {userRole === 'chidoan'
                    ? (editingPrizeId ? 'CHỈNH SỬA GIẢI THƯỞNG CỦA CHI ĐOÀN' : 'KHAI BÁO GIẢI THƯỞNG PHONG TRÀO CỦA LỚP')
                    : (editingPrizeId ? 'CHỈNH SỬA GIẢI THƯỞNG PHONG TRÀO (MỤC VI.6)' : 'XÁC NHẬN GIẢI THƯỞNG PHONG TRÀO & CỘNG ĐIỂM THƯỞNG')}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  {userRole === 'chidoan'
                    ? 'Giải thưởng sau khi khai báo sẽ được gửi Trợ lý Thanh niên kiểm tra minh chứng & phê duyệt trước khi cộng điểm Mục VI.6.'
                    : 'Căn cứ Mục VI.6 Quy chế thi đua — Điểm thưởng sẽ tự động kết chuyển vào bảng điểm của Chi đoàn.'}
                </div>
              </div>
            </div>

            <form onSubmit={handleAwardPrizeSubmit}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tên phong trào / Hội thi / Giải đấu: *</label>
                <input id="nct_clubandloginmodals_input_28" name="nct_clubandloginmodals_input_28"
                  type="text"
                  required
                  placeholder="Ví dụ: Hội trại truyền thống 9/1, Hội thao thanh niên, Cuộc thi Sáng tạo Robot..."
                  value={newPrizeForm.tenPhongTrao}
                  onChange={(e) => setNewPrizeForm({ ...newPrizeForm, tenPhongTrao: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Cấp bậc giải thưởng: *</label>
                  <select id="nct_clubandloginmodals_select_29" name="nct_clubandloginmodals_select_29"
                    value={newPrizeForm.capGiai}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, capGiai: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="truong">🏫 Cấp Trường (+0.1đ đến +0.5đ)</option>
                    <option value="phuong">🏛️ Cấp Phường (+0.2đ đến +0.7đ)</option>
                    <option value="thanh_pho">🏙️ Cấp Thành Phố (+0.5đ đến +1.5đ)</option>
                    <option value="khu_vuc">🗺️ Cấp Khu Vực (+0.5đ đến +1.5đ)</option>
                    <option value="quoc_gia">🇻🇳 Cấp Quốc Gia (+0.5đ đến +1.5đ)</option>
                    <option value="quoc_te">🌐 Cấp Quốc Tế (+0.5đ đến +1.5đ)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Hạng giải thưởng: *</label>
                  <select id="nct_clubandloginmodals_select_30" name="nct_clubandloginmodals_select_30"
                    value={newPrizeForm.hangGiai}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, hangGiai: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="nhat">🥇 Giải Nhất</option>
                    <option value="nhi">🥈 Giải Nhì</option>
                    <option value="ba">🥉 Giải Ba</option>
                    <option value="khuyen_khich">🎖️ Giải Khuyến Khích / Chuyên đề</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                {newPrizeForm.hinhThuc === 'lien_minh' ? (
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#1d4ed8' }}>Đơn vị đạt giải (Đội Liên minh):</label>
                    <div style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #93c5fd', fontSize: '12.5px', background: '#eff6ff', fontWeight: 'bold', color: '#1e40af' }}>
                      {(newPrizeForm.lienMinhLopIds || []).length >= 2
                        ? `🤝 ${DEFAULT_CLASSES.filter(c => (newPrizeForm.lienMinhLopIds || []).includes(c.id)).map(c => c.ten_lop).join(' – ')}`
                        : '🤝 Chọn từ 2 lớp hoặc tìm HS toàn trường bên dưới'}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chi đoàn đạt giải: *</label>
                    {userRole === 'chidoan' && currentClass ? (
                      <input
                        id="nct_clubandloginmodals_input_class_fixed"
                        type="text"
                        disabled
                        value={`Chi đoàn ${currentClass.ten_lop} (Khối ${currentClass.khoi})`}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#f1f5f9', fontWeight: 'bold', color: '#005baa', boxSizing: 'border-box' }}
                      />
                    ) : (
                      <select id="nct_clubandloginmodals_select_31" name="nct_clubandloginmodals_select_31"
                        value={newPrizeForm.lopId}
                        onChange={(e) => setNewPrizeForm({ ...newPrizeForm, lopId: parseInt(e.target.value, 10), thanhVienIds: [], thanhVienNames: [] })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                      >
                        {DEFAULT_CLASSES.map(cls => (
                          <option key={cls.id} value={cls.id}>Chi đoàn {cls.ten_lop} (Khối {cls.khoi} — {cls.gv})</option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ngày quyết định công nhận:</label>
                  <input id="nct_clubandloginmodals_input_32" name="nct_clubandloginmodals_input_32"
                    type="date"
                    value={newPrizeForm.ngayQuyetDinh}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, ngayQuyetDinh: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* PHÂN LOẠI HÌNH THỨC GIẢI: TẬP THỂ / CÁ NHÂN / NHÓM TÁC GIẢ */}
              <div style={{ marginBottom: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '8px', color: '#334155' }}>
                  Hình thức đạt giải: *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: newPrizeForm.hinhThuc && newPrizeForm.hinhThuc !== 'tap_the' ? '12px' : '0' }}>
                  {[
                    { id: 'tap_the', label: '🏆 Giải Tập thể' },
                    { id: 'ca_nhan', label: '👤 Giải Cá nhân' },
                    { id: 'nhom_tac_gia', label: '👥 Nhóm' },
                    { id: 'lien_minh', label: '🤝 Đội Liên minh' }
                  ].map(opt => {
                    const active = (newPrizeForm.hinhThuc || 'tap_the') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPrizeStuSearch('');
                          const initLmIds = opt.id === 'lien_minh'
                            ? ((userRole === 'chidoan' && currentClass) ? [currentClass.id] : (newPrizeForm.lienMinhLopIds || []))
                            : [];
                          setNewPrizeForm({ ...newPrizeForm, hinhThuc: opt.id, thanhVienIds: [], thanhVienNames: [], lienMinhLopIds: initLmIds });
                        }}
                        style={{
                          padding: '8px 6px',
                          borderRadius: '6px',
                          border: active ? '2px solid #005baa' : '1px solid #cbd5e1',
                          background: active ? '#eff6ff' : '#fff',
                          color: active ? '#005baa' : '#475569',
                          fontWeight: 'bold',
                          fontSize: '12.5px',
                          cursor: 'pointer'
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const ht = newPrizeForm.hinhThuc || 'tap_the';
                  if (ht === 'tap_the') return null;
                  if (ht === 'lien_minh') {
                    const selectedIds = Array.isArray(newPrizeForm.lienMinhLopIds) ? newPrizeForm.lienMinhLopIds : [];
                    const registeredAlliances = [];
                    Object.entries(activityRegistrations || {}).forEach(([aId, regsMap]) => {
                      const actObj = (activitiesList || []).find(a => String(a.id) === String(aId));
                      Object.values(regsMap || {}).forEach(r => {
                        if (r && r.isLienMinh && Array.isArray(r.lienMinhLopIds) && r.lienMinhLopIds.length >= 2) {
                          registeredAlliances.push({
                            key: `${aId}_${r.lopId}`,
                            actName: actObj?.ten || 'Hoạt động',
                            lopIds: r.lienMinhLopIds,
                            tenLops: r.lienMinhTenLops || []
                          });
                        }
                      });
                    });
                    const qStu = prizeStuSearch.trim().toLowerCase();
                    const poolStudents = (qStu || selectedIds.length === 0)
                      ? (masterStudents || [])
                      : (masterStudents || []).filter(s => selectedIds.map(String).includes(String(s.lopId)));
                    const filteredAllianceStu = poolStudents
                      .filter(s => !qStu || `${s.hoTen} ${s.tenLop || ''}`.toLowerCase().includes(qStu))
                      .slice(0, 60);
                    const capRateInfo = PRIZE_SCORE_RATES[newPrizeForm.capGiai] || PRIZE_SCORE_RATES.truong;
                    const rawPrizePts = capRateInfo[newPrizeForm.hangGiai] || 0.1;
                    const modeChia = newPrizeForm.cheDoChiaDiem || 'chia_deu';
                    const perClassPts = selectedIds.length >= 2
                      ? (modeChia === 'cong_tron' ? rawPrizePts : Number((rawPrizePts / selectedIds.length).toFixed(2)))
                      : rawPrizePts;
                    return (
                      <div style={{ background: '#fff', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                        {registeredAlliances.length > 0 && (
                          <div style={{ marginBottom: '8px', background: '#eff6ff', padding: '7px 9px', borderRadius: '6px', border: '1px solid #bfdbfe' }}>
                            <div style={{ fontSize: '11.5px', fontWeight: 'bold', color: '#1d4ed8', marginBottom: '4px' }}>
                              ⚡ Chọn nhanh Đội Liên minh đã đăng ký hoạt động:
                            </div>
                            <select
                              value=""
                              onChange={(e) => {
                                const picked = registeredAlliances.find(x => x.key === e.target.value);
                                if (picked) {
                                  setNewPrizeForm({
                                    ...newPrizeForm,
                                    lienMinhLopIds: picked.lopIds,
                                    tenPhongTrao: newPrizeForm.tenPhongTrao || picked.actName
                                  });
                                }
                              }}
                              style={{ width: '100%', padding: '5px 8px', borderRadius: '4px', border: '1px solid #93c5fd', fontSize: '12px', background: '#fff' }}
                            >
                              <option value="">-- Chọn đội liên minh từ danh sách đăng ký ({registeredAlliances.length}) --</option>
                              {registeredAlliances.map(al => (
                                <option key={al.key} value={al.key}>
                                  {al.tenLops.join(' – ')} ({al.actName})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {/* Tìm & chọn cá nhân toàn trường (tự động gom lớp vào Đội Liên minh) */}
                        <div style={{ marginBottom: '10px', background: '#f0fdf4', padding: '8px 10px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px', flexWrap: 'wrap', gap: '4px' }}>
                            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#166534' }}>
                              👥 Tìm & chọn cá nhân đạt giải từ nhiều lớp (tự động ghép lớp):
                            </span>
                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#15803d' }}>
                              Đã chọn: {(newPrizeForm.thanhVienNames || []).length} HS
                            </span>
                          </div>
                          {(newPrizeForm.thanhVienNames || []).length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
                              {(newPrizeForm.thanhVienNames || []).map((nm, idx) => (
                                <span key={idx} style={{ background: '#dcfce7', color: '#166534', border: '1px solid #86efac', padding: '2px 7px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                  <span>{nm}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const curIds = newPrizeForm.thanhVienIds || [];
                                      const curNames = newPrizeForm.thanhVienNames || [];
                                      const nextNames = curNames.filter((_, i) => i !== idx);
                                      const nextIds = curIds.length === curNames.length ? curIds.filter((_, i) => i !== idx) : curIds;
                                      setNewPrizeForm({ ...newPrizeForm, thanhVienIds: nextIds, thanhVienNames: nextNames });
                                    }}
                                    style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 'bold', padding: 0, fontSize: '12px', lineHeight: 1 }}
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                          {(masterStudents || []).length > 0 ? (
                            <>
                              <input
                                type="text"
                                placeholder="🔍 Gõ tên học sinh hoặc tên lớp toàn trường (VD: Minh 10A1)..."
                                value={prizeStuSearch}
                                onChange={(e) => setPrizeStuSearch(e.target.value)}
                                style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #86efac', fontSize: '12px', marginBottom: '5px', boxSizing: 'border-box', background: '#fff' }}
                              />
                              <div style={{ maxHeight: '120px', overflowY: 'auto', border: '1px solid #dcfce7', borderRadius: '4px', padding: '4px', background: '#fff' }}>
                                {filteredAllianceStu.length === 0 ? (
                                  <div style={{ fontSize: '11.5px', color: '#64748b', padding: '6px', textAlign: 'center' }}>
                                    Không tìm thấy học sinh phù hợp. Thử gõ tên không dấu hoặc chọn lớp bên dưới.
                                  </div>
                                ) : (
                                  filteredAllianceStu.map(stu => {
                                    const checked = (newPrizeForm.thanhVienIds || []).includes(stu.id);
                                    const displayLabel = `${stu.hoTen} (${stu.tenLop})`;
                                    return (
                                      <label key={stu.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '3px 5px', fontSize: '12px', cursor: 'pointer', background: checked ? '#dcfce7' : 'transparent', borderRadius: '4px' }}>
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          onChange={(e) => {
                                            const curIds = newPrizeForm.thanhVienIds || [];
                                            const curNames = newPrizeForm.thanhVienNames || [];
                                            const stuLopIdNum = Number(stu.lopId);
                                            if (e.target.checked) {
                                              const nextLopIds = (stuLopIdNum && !selectedIds.includes(stuLopIdNum))
                                                ? [...selectedIds, stuLopIdNum]
                                                : selectedIds;
                                              setNewPrizeForm({
                                                ...newPrizeForm,
                                                thanhVienIds: [...curIds, stu.id],
                                                thanhVienNames: [...curNames, displayLabel],
                                                lienMinhLopIds: nextLopIds
                                              });
                                            } else {
                                              const nextIds = curIds.filter(id => id !== stu.id);
                                              const nextNames = (masterStudents || []).filter(s => nextIds.includes(s.id)).map(s => `${s.hoTen} (${s.tenLop})`);
                                              setNewPrizeForm({ ...newPrizeForm, thanhVienIds: nextIds, thanhVienNames: nextNames });
                                            }
                                          }}
                                        />
                                        <span><strong>{stu.hoTen}</strong> — <span style={{ color: '#005baa', fontWeight: 'bold' }}>{stu.tenLop}</span>{stu.ngaySinh ? ` (${stu.ngaySinh})` : ''}</span>
                                      </label>
                                    );
                                  })
                                )}
                              </div>
                            </>
                          ) : (
                            <input
                              type="text"
                              placeholder="Nhập tên các học sinh cách nhau bằng dấu phẩy (VD: An 10A1, Bình 11B6)..."
                              value={(newPrizeForm.thanhVienNames || []).join(', ')}
                              onChange={(e) => setNewPrizeForm({
                                ...newPrizeForm,
                                thanhVienIds: [],
                                thanhVienNames: e.target.value.split(',').map(x => x.trim()).filter(Boolean)
                              })}
                              style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                            />
                          )}
                        </div>

                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#005baa', marginBottom: '6px' }}>
                          🤝 Các Chi đoàn trong Đội Liên minh ({selectedIds.length} lớp đã chọn — tối thiểu 2 lớp):
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', maxHeight: '115px', overflowY: 'auto', marginBottom: '10px' }}>
                          {DEFAULT_CLASSES.map(c => {
                            const isSelf = userRole === 'chidoan' && currentClass && c.id === currentClass.id;
                            const checked = isSelf || selectedIds.includes(c.id);
                            return (
                              <button
                                key={c.id}
                                type="button"
                                disabled={isSelf}
                                onClick={() => {
                                  if (isSelf) return;
                                  const nextIds = checked ? selectedIds.filter(id => id !== c.id) : [...selectedIds, c.id];
                                  setNewPrizeForm({ ...newPrizeForm, lienMinhLopIds: nextIds });
                                }}
                                style={{
                                  padding: '3px 8px',
                                  borderRadius: '10px',
                                  fontSize: '11px',
                                  fontWeight: 'bold',
                                  cursor: isSelf ? 'default' : 'pointer',
                                  border: checked ? '1.5px solid #005baa' : '1px solid #cbd5e1',
                                  background: checked ? '#dbeafe' : '#f8fafc',
                                  color: checked ? '#005baa' : '#475569'
                                }}
                              >
                                {checked ? '✓ ' : ''}{c.ten_lop}
                              </button>
                            );
                          })}
                        </div>
                        {userRole === 'admin' && (
                          <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '8px', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#334155' }}>Cách tính điểm Liên minh:</span>
                            <label style={{ fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <input type="radio" name="cheDoChiaDiem" checked={modeChia === 'chia_deu'} onChange={() => setNewPrizeForm({ ...newPrizeForm, cheDoChiaDiem: 'chia_deu' })} />
                              <span>Chia đều cho {Math.max(2, selectedIds.length)} lớp</span>
                            </label>
                            <label style={{ fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <input type="radio" name="cheDoChiaDiem" checked={modeChia === 'cong_tron'} onChange={() => setNewPrizeForm({ ...newPrizeForm, cheDoChiaDiem: 'cong_tron' })} />
                              <span>Cộng trọn điểm cho mỗi lớp</span>
                            </label>
                            <span style={{ fontSize: '11.5px', fontWeight: 'bold', color: '#15803d', background: '#f0fdf4', padding: '2px 8px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                              ⚡ Dự kiến: +{perClassPts}đ / lớp
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  }
                  const targetLopId = (userRole === 'chidoan' && currentClass) ? currentClass.id : newPrizeForm.lopId;
                  const classStudents = (masterStudents || []).filter(s => String(s.lopId) === String(targetLopId));

                  if (ht === 'ca_nhan') {
                    return (
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#005baa' }}>
                          Chọn học sinh đạt giải cá nhân: *
                        </label>
                        {classStudents.length > 0 ? (
                          <select
                            id="nct_prize_single_student"
                            value={newPrizeForm.thanhVienIds?.[0] || ''}
                            onChange={(e) => {
                              const stu = classStudents.find(s => String(s.id) === String(e.target.value));
                              setNewPrizeForm({
                                ...newPrizeForm,
                                thanhVienIds: stu ? [stu.id] : [],
                                thanhVienNames: stu ? [stu.hoTen] : []
                              });
                            }}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #93c5fd', fontSize: '13px', background: '#fff' }}
                          >
                            <option value="">-- Chọn học sinh từ danh sách lớp ({classStudents.length} HS) --</option>
                            {classStudents.map(stu => (
                              <option key={stu.id} value={stu.id}>
                                {stu.hoTen}{stu.ngaySinh ? ` — ${stu.ngaySinh}` : ''}{stu.laDoanVien ? ' (ĐV)' : ''}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            placeholder="Nhập họ tên học sinh đạt giải (lớp chưa nạp DS HS)..."
                            value={newPrizeForm.thanhVienNames?.[0] || ''}
                            onChange={(e) => setNewPrizeForm({ ...newPrizeForm, thanhVienIds: [], thanhVienNames: e.target.value ? [e.target.value] : [] })}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                          />
                        )}
                      </div>
                    );
                  }

                  // Nhóm tác giả
                  const filteredStu = classStudents.filter(s => !prizeStuSearch.trim() || s.hoTen.toLowerCase().includes(prizeStuSearch.trim().toLowerCase()));
                  return (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap', gap: '6px' }}>
                        <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#005baa' }}>
                          Chọn các học sinh trong Nhóm (tối thiểu 2 HS): *
                        </label>
                        <span style={{ fontSize: '11.5px', fontWeight: 'bold', color: '#16a34a' }}>
                          Đã chọn: {(newPrizeForm.thanhVienNames || []).length} HS
                        </span>
                      </div>
                      {classStudents.length > 0 ? (
                        <>
                          <input
                            type="text"
                            placeholder="🔍 Tìm nhanh tên học sinh trong lớp..."
                            value={prizeStuSearch}
                            onChange={(e) => setPrizeStuSearch(e.target.value)}
                            style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', marginBottom: '6px', boxSizing: 'border-box' }}
                          />
                          <div style={{ maxHeight: '140px', overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#fff', padding: '6px' }}>
                            {filteredStu.map(stu => {
                              const checked = (newPrizeForm.thanhVienIds || []).includes(stu.id);
                              return (
                                <label key={stu.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 6px', fontSize: '12.5px', cursor: 'pointer', borderRadius: '4px', background: checked ? '#eff6ff' : 'transparent' }}>
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      const curIds = newPrizeForm.thanhVienIds || [];
                                      const curNames = newPrizeForm.thanhVienNames || [];
                                      if (e.target.checked) {
                                        setNewPrizeForm({ ...newPrizeForm, thanhVienIds: [...curIds, stu.id], thanhVienNames: [...curNames, stu.hoTen] });
                                      } else {
                                        const nextIds = curIds.filter(id => id !== stu.id);
                                        const nextNames = classStudents.filter(s => nextIds.includes(s.id)).map(s => s.hoTen);
                                        setNewPrizeForm({ ...newPrizeForm, thanhVienIds: nextIds, thanhVienNames: nextNames });
                                      }
                                    }}
                                  />
                                  <span style={{ fontWeight: checked ? 'bold' : 'normal', color: '#1e293b' }}>{stu.hoTen}</span>
                                  {stu.laDoanVien && <span style={{ fontSize: '10.5px', color: '#0284c7', background: '#e0f2fe', padding: '1px 6px', borderRadius: '8px' }}>ĐV</span>}
                                </label>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <input
                          type="text"
                          placeholder="Nhập tên các học sinh cách nhau bằng dấu phẩy..."
                          value={(newPrizeForm.thanhVienNames || []).join(', ')}
                          onChange={(e) => setNewPrizeForm({
                            ...newPrizeForm,
                            thanhVienIds: [],
                            thanhVienNames: e.target.value.split(',').map(x => x.trim()).filter(Boolean)
                          })}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                        />
                      )}
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '5px' }}>
                        ℹ️ Giải Nhóm chỉ tính <strong>1 lần điểm</strong> theo hạng giải cho Chi đoàn, không cộng nhân theo số lượng thành viên.
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số Quyết định / Văn bản khen thưởng:</label>
                  <input id="nct_clubandloginmodals_input_33" name="nct_clubandloginmodals_input_33"
                    type="text"
                    placeholder="Ví dụ: QĐ-ĐTN-01/2026..."
                    value={newPrizeForm.soQuyetDinh}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, soQuyetDinh: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Link minh chứng / Giấy khen (Google Drive): {userRole === 'chidoan' ? '*' : ''}
                  </label>
                  <input id="nct_clubandloginmodals_input_34" name="nct_clubandloginmodals_input_34"
                    type="url"
                    required={userRole === 'chidoan'}
                    placeholder="https://drive.google.com/..."
                    value={newPrizeForm.minhChung}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, minhChung: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ background: userRole === 'chidoan' ? '#fffbeb' : '#f0fdf4', border: userRole === 'chidoan' ? '1px solid #fde68a' : '1px solid #bbf7d0', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', color: userRole === 'chidoan' ? '#92400e' : '#166534' }}>
                {userRole === 'chidoan' ? (
                  <><strong>⏳ Lưu ý phê duyệt:</strong> Mức điểm quy chuẩn của giải là <strong>+{PRIZE_SCORE_RATES[newPrizeForm.capGiai]?.[newPrizeForm.hangGiai]} điểm</strong> (Mục VI.6). Điểm sẽ được cộng chính thức sau khi <strong>Trợ lý Thanh niên</strong> kiểm tra minh chứng và phê duyệt.</>
                ) : (
                  <><strong>✓ Quy chuẩn cộng điểm:</strong> Chi đoàn sẽ được tự động cộng <strong>+{PRIZE_SCORE_RATES[newPrizeForm.capGiai]?.[newPrizeForm.hangGiai]} điểm</strong> vào tiêu chí <strong>VI.6</strong> và kết chuyển ngay vào bảng điểm.</>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowPrizeModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: userRole === 'chidoan' ? '#005baa' : '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
                >
                  {userRole === 'chidoan'
                    ? (editingPrizeId ? 'Lưu Thay Đổi & Gửi Duyệt ➜' : 'Gửi Khai Báo Chờ Duyệt ➜')
                    : (editingPrizeId ? 'Lưu Cập Nhật & Tính Lại Điểm ➜' : 'Xác Nhận & Kết Chuyển Điểm Thưởng ➜')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ========================================================================= */}
      {/* MODAL CẬP NHẬT SĨ SỐ, ĐOÀN VIÊN & DANH SÁCH BCH CHI ĐOÀN */}
      {/* ========================================================================= */}
      {showClassOrgModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowClassOrgModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#005baa', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                📋
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  CẬP NHẬT SĨ SỐ & BAN CHẤP HÀNH CHI ĐOÀN
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Chi đoàn: <strong>{DEFAULT_CLASSES.find(c => c.id === classOrgForm.lopId)?.ten_lop || currentClass?.ten_lop}</strong> — Năm học 2026 - 2027
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveClassOrg}>
              {/* Sĩ số & Số đoàn viên */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px', background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#005baa' }}>
                    Sĩ số học sinh cả lớp: *
                  </label>
                  <input id="nct_clubandloginmodals_input_35" name="nct_clubandloginmodals_input_35"
                    type="number"
                    min="0"
                    max="70"
                    required
                    readOnly={Boolean(classOrgForm.fromMasterList)}
                    value={classOrgForm.siSo}
                    onChange={(e) => { if (!classOrgForm.fromMasterList) setClassOrgForm({ ...classOrgForm, siSo: e.target.value }); }}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#005baa', background: classOrgForm.fromMasterList ? '#f1f5f9' : '#fff', cursor: classOrgForm.fromMasterList ? 'not-allowed' : 'text' }}
                  />
                  <div style={{ fontSize: '11px', color: classOrgForm.fromMasterList ? '#0369a1' : '#64748b', marginTop: '3px' }}>
                    {classOrgForm.fromMasterList ? '🔒 Tự động đồng bộ từ Danh sách HS toàn trường' : 'Tổng số học sinh hiện diện'}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#16a34a' }}>
                    Số lượng Đoàn viên: *
                  </label>
                  <input id="nct_clubandloginmodals_input_36" name="nct_clubandloginmodals_input_36"
                    type="number"
                    min="0"
                    max="70"
                    required
                    readOnly={Boolean(classOrgForm.fromMasterList)}
                    value={classOrgForm.soDoanVien}
                    onChange={(e) => { if (!classOrgForm.fromMasterList) setClassOrgForm({ ...classOrgForm, soDoanVien: e.target.value }); }}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#16a34a', background: classOrgForm.fromMasterList ? '#f1f5f9' : '#fff', cursor: classOrgForm.fromMasterList ? 'not-allowed' : 'text' }}
                  />
                  <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '3px' }}>
                    Tỷ lệ ĐV: <strong>{classOrgForm.siSo > 0 ? ((classOrgForm.soDoanVien / classOrgForm.siSo) * 100).toFixed(1) : 0}%</strong> (Tiêu chí IV.3: ≥80% đạt trọn 4.0đ)
                    {classOrgForm.fromMasterList && <span style={{ display: 'block', color: '#0369a1' }}>Tick Đoàn viên tại nút "DS HS & ĐV" để cập nhật</span>}
                  </div>
                </div>
              </div>

              {/* Thông tin Bí thư Chi đoàn */}
              <div style={{ background: '#eff6ff', padding: '14px', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '14px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#1e40af', marginBottom: '8px' }}>
                  ★ 1. BÍ THƯ CHI ĐOÀN (ĐẠI DIỆN LIÊN LẠC ĐOÀN TRƯỜNG):
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Họ và tên Bí thư: *</label>
                  <input id="nct_clubandloginmodals_input_37" name="nct_clubandloginmodals_input_37"
                    type="text"
                    required
                    placeholder="Ví dụ: Nguyễn Văn An"
                    value={classOrgForm.biThu}
                    onChange={(e) => setClassOrgForm({ ...classOrgForm, biThu: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Số điện thoại (Zalo): *</label>
                    <input id="nct_clubandloginmodals_input_38" name="nct_clubandloginmodals_input_38"
                      type="tel"
                      required
                      placeholder="Số điện thoại..."
                      value={classOrgForm.sdtBiThu}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, sdtBiThu: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Email liên hệ:</label>
                    <input id="nct_clubandloginmodals_input_39" name="nct_clubandloginmodals_input_39"
                      type="email"
                      placeholder="Email bí thư..."
                      value={classOrgForm.emailBiThu}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, emailBiThu: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              </div>

              {/* Thông tin Phó Bí thư Chi đoàn */}
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#334155', marginBottom: '8px' }}>
                  ★ 2. PHÓ BÍ THƯ CHI ĐOÀN:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Họ và tên Phó Bí thư:</label>
                    <input id="nct_clubandloginmodals_input_40" name="nct_clubandloginmodals_input_40"
                      type="text"
                      placeholder="Ví dụ: Trần Thị Bích"
                      value={classOrgForm.phoBiThu}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, phoBiThu: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Số điện thoại (Zalo):</label>
                    <input id="nct_clubandloginmodals_input_41" name="nct_clubandloginmodals_input_41"
                      type="tel"
                      placeholder="SĐT Phó Bí thư..."
                      value={classOrgForm.sdtPhoBiThu}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, sdtPhoBiThu: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              </div>

              {/* Thông tin Ủy viên BCH */}
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#334155', marginBottom: '8px' }}>
                  ★ 3. ỦY VIÊN BAN CHẤP HÀNH CHI ĐOÀN:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Họ và tên Ủy viên BCH:</label>
                    <input id="nct_clubandloginmodals_input_42" name="nct_clubandloginmodals_input_42"
                      type="text"
                      placeholder="Ví dụ: Lê Hoàng Nam"
                      value={classOrgForm.uyVienBCH}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, uyVienBCH: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Số điện thoại (Zalo):</label>
                    <input id="nct_clubandloginmodals_input_43" name="nct_clubandloginmodals_input_43"
                      type="tel"
                      placeholder="SĐT Ủy viên..."
                      value={classOrgForm.sdtUyVien}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, sdtUyVien: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowClassOrgModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}>Lưu Thông Tin Chi Đoàn ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAuditModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "20px" }}>
          <div style={{ background: "#fff", width: "100%", maxWidth: "720px", maxHeight: "88vh", overflowY: "auto", borderRadius: "12px", padding: "26px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)", position: "relative" }}>
            <button onClick={() => { setShowAuditModal(false); setAuditTargetClassId(null); }} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b" }}>
              ✕
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", borderBottom: "2px solid #e2e8f0", paddingBottom: "12px" }}>
              <span style={{ fontSize: "24px" }}>🕒</span>
              <div>
                <h3 style={{ margin: 0, color: "#005baa", fontSize: "18px" }}>
                  NHẬT KÝ LƯU VẾT BIẾN ĐỘNG & CHỈNH SỬA ĐIỂM THI ĐUA
                </h3>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  {auditTargetClassId ? `Lọc riêng theo: Chi đoàn ${DEFAULT_CLASSES.find(c => c.id === auditTargetClassId)?.ten_lop}` : "Theo dõi toàn trường (58 Chi đoàn)"}
                </div>
              </div>
            </div>

            {(() => {
              const displayLogs = auditTargetClassId ? auditLogs.filter(l => l.lopId === auditTargetClassId) : auditLogs;
              return (
                <div>
                  {displayLogs.length === 0 ? (
                    <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "8px", textAlign: "center", color: "#64748b", fontSize: "13px" }}>
                      Chưa có ghi nhận thay đổi điểm nào cho lớp này.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {displayLogs.map(l => (
                        <div key={l.id} style={{ background: "#f8fafc", padding: "12px 14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                            <span style={{ fontWeight: "bold", color: "#005baa", fontSize: "13px" }}>
                              {l.tenLop} (Khối {l.khoi}) — Tiêu chí {l.tieuChiMa}: {l.tieuChiTen}
                            </span>
                            <span style={{ fontSize: "11px", color: "#64748b" }}>{l.thoiGian}</span>
                          </div>
                          <div style={{ fontSize: "12px", color: "#475569", marginBottom: "4px" }}>
                            • Người chỉnh sửa: <strong style={{ color: "#d97706" }}>{l.nguoiThucHien}</strong>
                            <span style={{ marginLeft: "14px" }}>
                              • Điểm thay đổi: <strong style={{ color: "#b91c1c" }}>{l.diemCu}đ</strong> ➜ <strong style={{ color: "#16a34a" }}>{l.diemMoi}đ</strong>
                            </span>
                          </div>
                          <div style={{ fontSize: "12px", color: "#334155", background: "#fff", padding: "6px 10px", borderRadius: "4px", border: "1px solid #cbd5e1" }}>
                            <strong>Lý do / Căn cứ:</strong> {l.lyDo}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div style={{ marginTop: "18px", textAlign: "right" }}>
              <button
                type="button"
                onClick={() => { setShowAuditModal(false); setAuditTargetClassId(null); }}
                style={{ padding: "8px 20px", background: "#005baa", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" }}
              >
                Đóng Cửa Sổ
              </button>
            </div>
          </div>
        </div>
      )}


      {/* MODAL THÊM THÀNH VIÊN BAN CHỦ NHIỆM CLB */}
      
      {/* MODAL ĐỔI TÊN / LĨNH VỰC CÂU LẠC BỘ (DÀNH CHO ADMIN) */}

    </>
  );
}
