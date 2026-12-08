import React, { useState } from 'react';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { ACTIVITY_REG_TEMPLATES, CRITERIA_GROUPS, DEFAULT_ACTIVITY_REG_CONFIG, DEFAULT_CRITERIA } from '../../data/criteriaAndYears';

export default function AuthAndStudentModals({ ctx }) {
  const {
    adminResetMsg, adminSelectedClbId, bchProfile, handleLogout, mustChangePassword, fetchClassStudentsFromCloud, isLoadingClassStudents, clbMembers, contactTargetClass, currentClass, currentClb, editActForm, editClbInfoForm, editGvcnForm, handleAdminConfirmReset, handleBulkSetDoanVienForClass, handleConfirmPickMasterMembers, handleCreateActivitySubmit, handleDeleteActivity, handleEditActivitySubmit, handleLogoFileUpload, handleSaveActivityResults, getLiveClassOrg, handleSaveClbInfo, handleSaveGvcn, handleSaveProfile, handleToggleStudentDoanVien, handleTransferStudent, masterStudents, newActForm, newAdminAssignedPass, pickMemberClassFilter, pickMemberNongCot, pickMemberSearch, pickMemberSelectedIds, profileForm, profileMsg, resetTarget, resultActTarget, resultFilterGrade, resultFormMap, resultMsg, setEditActForm, setEditClbInfoForm, setEditGvcnForm, setNewActForm, setNewAdminAssignedPass, setPickMemberClassFilter, setPickMemberNongCot, setPickMemberSearch, setPickMemberSelectedIds, setProfileForm, setResultFilterGrade, setResultFormMap, setShowContactModal, setShowCreateActModal, setShowEditActModal, setShowEditClbInfoModal, setShowEditGvcnModal, setShowPickMasterMemberModal, setShowProfileModal, setShowResetModal, setShowResultModal, setShowTickDoanVienModal, setShowTransferStudentModal, setTickDvSearch, setTransferTargetClassId, showContactModal, showCreateActModal, showEditActModal, showEditClbInfoModal, showEditGvcnModal, showPickMasterMemberModal, showProfileModal, showResetModal, showResultModal, showTickDoanVienModal, showTransferStudentModal, tickDoanVienTargetClassId, tickDvSearch, transferStudentTarget, transferTargetClassId, userRole
  } = ctx;

  const [tickDvStatusFilter, setTickDvStatusFilter] = useState('all');

  const renderRegConfigEditor = (formState, setFormState) => {
    const cfg = formState.regConfig || { ...DEFAULT_ACTIVITY_REG_CONFIG, customFields: [] };
    const updateCfg = (patch) => {
      setFormState(prev => ({
        ...prev,
        regConfig: { ...(prev.regConfig || DEFAULT_ACTIVITY_REG_CONFIG), ...patch }
      }));
    };
    const fields = Array.isArray(cfg.customFields) ? cfg.customFields : [];

    return (
      <div style={{ marginBottom: '16px', background: '#fefce8', border: '1.5px solid #fde047', borderRadius: '8px', padding: '12px' }}>
        <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#854d0e', marginBottom: '6px' }}>
          📋 Chọn nhanh Mẫu cấu hình yêu cầu đăng ký cho Chi đoàn:
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
          {ACTIVITY_REG_TEMPLATES.map(tpl => {
            const active = cfg.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                title={tpl.desc}
                onClick={() => updateCfg(JSON.parse(JSON.stringify(tpl.config)))}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  border: active ? '2px solid #005baa' : '1px solid #cbd5e1',
                  background: active ? '#dbeafe' : '#fff',
                  color: active ? '#005baa' : '#334155'
                }}
              >
                {tpl.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px', fontSize: '12px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', color: '#334155', marginBottom: '3px' }}>Chọn danh sách học sinh:</label>
            <select
              value={cfg.rosterMode || 'optional'}
              onChange={(e) => updateCfg({ rosterMode: e.target.value })}
              style={{ width: '100%', padding: '6px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', background: '#fff' }}
            >
              <option value="required">Bắt buộc chọn DS học sinh</option>
              <option value="optional">Tùy chọn (có thể chỉ nhập SL)</option>
              <option value="hidden">Ẩn khung chọn HS (chỉ nhập SL)</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontWeight: 'bold', color: '#334155', marginBottom: '3px' }}>Nộp Link Google Drive:</label>
            <select
              value={cfg.driveMode || 'optional'}
              onChange={(e) => updateCfg({ driveMode: e.target.value })}
              style={{ width: '100%', padding: '6px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', background: '#fff' }}
            >
              <option value="required">Bắt buộc nộp Link Drive</option>
              <option value="optional">Không bắt buộc (tùy chọn)</option>
              <option value="hidden">Ẩn mục nộp Link Drive</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', marginBottom: '10px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#1d4ed8', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={cfg.allowLienMinh !== false}
              onChange={(e) => updateCfg({ allowLienMinh: e.target.checked })}
            />
            <span>🤝 Cho phép đăng ký ghép Đội Liên minh</span>
          </label>
        </div>

        {(cfg.driveMode || 'optional') !== 'hidden' && (
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 'bold', color: '#334155', marginBottom: '3px' }}>
              Nhãn hướng dẫn ô Link Drive:
            </label>
            <input
              type="text"
              value={cfg.driveLabel || ''}
              onChange={(e) => updateCfg({ driveLabel: e.target.value })}
              placeholder="Ví dụ: Link nhạc nền (.mp3) & Kịch bản..."
              style={{ width: '100%', padding: '6px 8px', borderRadius: '5px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
            />
          </div>
        )}

        <div style={{ borderTop: '1px dashed #eab308', paddingTop: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#854d0e' }}>
              ✏️ Các ô thông tin riêng ({fields.length} câu hỏi):
            </span>
            <button
              type="button"
              onClick={() => updateCfg({
                customFields: [...fields, { id: 'f_' + Date.now(), label: '', type: 'text', required: false, options: '', placeholder: '' }]
              })}
              style={{ background: '#005baa', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '5px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              + Thêm câu hỏi riêng
            </button>
          </div>
          {fields.length === 0 ? (
            <div style={{ fontSize: '11.5px', color: '#64748b', fontStyle: 'italic' }}>
              Chưa có câu hỏi riêng nào. Bấm 1 mẫu bên trên hoặc bấm "+ Thêm câu hỏi riêng".
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {fields.map((fld, idx) => (
                <div key={fld.id || idx} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '7px' }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      placeholder="Tên câu hỏi (VD: Tên tiết mục...)"
                      value={fld.label}
                      onChange={(e) => {
                        const next = fields.map((x, i) => i === idx ? { ...x, label: e.target.value } : x);
                        updateCfg({ customFields: next });
                      }}
                      style={{ flex: '1 1 180px', padding: '5px 7px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    />
                    <select
                      value={fld.type || 'text'}
                      onChange={(e) => {
                        const next = fields.map((x, i) => i === idx ? { ...x, type: e.target.value } : x);
                        updateCfg({ customFields: next });
                      }}
                      style={{ padding: '5px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '11.5px' }}
                    >
                      <option value="text">Chữ ngắn</option>
                      <option value="number">Số</option>
                      <option value="select">Danh sách chọn</option>
                    </select>
                    <label style={{ fontSize: '11.5px', display: 'flex', alignItems: 'center', gap: '3px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(fld.required)}
                        onChange={(e) => {
                          const next = fields.map((x, i) => i === idx ? { ...x, required: e.target.checked } : x);
                          updateCfg({ customFields: next });
                        }}
                      />
                      <span>Bắt buộc</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => updateCfg({ customFields: fields.filter((_, i) => i !== idx) })}
                      style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>
                  {fld.type === 'select' && (
                    <input
                      type="text"
                      placeholder="Các lựa chọn cách nhau dấu phẩy (VD: Đơn ca, Tốp ca, Múa)"
                      value={fld.options || ''}
                      onChange={(e) => {
                        const next = fields.map((x, i) => i === idx ? { ...x, options: e.target.value } : x);
                        updateCfg({ customFields: next });
                      }}
                      style={{ width: '100%', marginTop: '5px', padding: '5px 7px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '11.5px', boxSizing: 'border-box' }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {showProfileModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '440px', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            {!mustChangePassword && (
              <button onClick={() => setShowProfileModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
                ✕
              </button>
            )}

            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px', textAlign: 'center' }}>
              {mustChangePassword ? '🔒 ĐỔI MẬT KHẨU LẦN ĐẦU (BẮT BUỘC)' : 'HỒ SƠ CÁ NHÂN & ĐỔI MẬT KHẨU'}
            </h3>
            {mustChangePassword && (
              <div style={{ background: '#fff7ed', border: '1.5px solid #fb923c', color: '#9a3412', padding: '10px 12px', borderRadius: '8px', fontSize: '12.5px', marginBottom: '12px', lineHeight: 1.45 }}>
                <strong>⚠️ Yêu cầu bảo mật:</strong> Tài khoản đang sử dụng mật khẩu khởi tạo. Vui lòng thiết lập <strong>mật khẩu mới</strong> (tối thiểu 6 ký tự, khác mật khẩu mặc định) để kích hoạt và tiếp tục sử dụng hệ thống.
              </div>
            )}
            <p style={{ fontSize: '13px', color: '#64748b', textAlign: 'center', margin: '0 0 18px' }}>
              {userRole === 'admin' ? `Cán bộ: ${bchProfile?.hoTen} (${bchProfile?.chucVu})` : userRole === 'clb' ? `Tài khoản: Ban Chủ nhiệm ${currentClb?.ten}` : `Chi đoàn: ${currentClass?.ten_lop}`}
            </p>

            {profileMsg.text && (
              <div style={{ background: profileMsg.type === 'error' ? '#fee2e2' : '#dcfce7', border: profileMsg.type === 'error' ? '1px solid #ef4444' : '1px solid #86efac', color: profileMsg.type === 'error' ? '#b91c1c' : '#15803d', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '14px' }}>
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleSaveProfile}>
              {userRole === 'chidoan' && (
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>Họ tên đại diện (Bí thư/Lớp trưởng):</label>
                  <input id="nct_authandstudentmodals_input_1" name="nct_authandstudentmodals_input_1"
                    type="text"
                    value={profileForm.hoTen}
                    onChange={(e) => setProfileForm({ ...profileForm, hoTen: e.target.value })}
                    placeholder="Nguyễn Văn A"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>Email liên kết:</label>
                <input id="nct_authandstudentmodals_input_2" name="nct_authandstudentmodals_input_2"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  placeholder="email@thptnct.edu.vn"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>Số điện thoại liên kết:</label>
                <input id="nct_authandstudentmodals_input_3" name="nct_authandstudentmodals_input_3"
                  type="tel"
                  value={profileForm.sdt}
                  onChange={(e) => setProfileForm({ ...profileForm, sdt: e.target.value })}
                  placeholder="0901234567"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px', marginBottom: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: mustChangePassword ? '#b91c1c' : '#0284c7', marginBottom: '8px' }}>
                  {mustChangePassword ? 'THIẾT LẬP MẬT KHẨU MỚI (BẮT BUỘC *)' : 'THAY ĐỔI MẬT KHẨU (Bỏ trống nếu không đổi)'}
                </div>

                {!mustChangePassword && (
                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ display: 'block', fontSize: '12px', marginBottom: '3px' }}>Mật khẩu hiện tại:</label>
                    <input id="nct_authandstudentmodals_input_4" name="nct_authandstudentmodals_input_4"
                      type="password"
                      value={profileForm.oldPass}
                      onChange={(e) => setProfileForm({ ...profileForm, oldPass: e.target.value })}
                      placeholder="Nhập mật khẩu đang dùng"
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                )}

                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '3px', fontWeight: mustChangePassword ? 'bold' : 'normal' }}>
                    Mật khẩu mới (tối thiểu 6 ký tự):{mustChangePassword ? ' *' : ''}
                  </label>
                  <input id="nct_authandstudentmodals_input_5" name="nct_authandstudentmodals_input_5"
                    type="password"
                    required={Boolean(mustChangePassword)}
                    value={profileForm.newPass}
                    onChange={(e) => setProfileForm({ ...profileForm, newPass: e.target.value })}
                    placeholder="Nhập mật khẩu mới an toàn..."
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: mustChangePassword ? '1.5px solid #0284c7' : '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '3px', fontWeight: mustChangePassword ? 'bold' : 'normal' }}>
                    Xác nhận mật khẩu mới:{mustChangePassword ? ' *' : ''}
                  </label>
                  <input id="nct_authandstudentmodals_input_6" name="nct_authandstudentmodals_input_6"
                    type="password"
                    required={Boolean(mustChangePassword)}
                    value={profileForm.confirmPass}
                    onChange={(e) => setProfileForm({ ...profileForm, confirmPass: e.target.value })}
                    placeholder="Nhập lại mật khẩu mới"
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: mustChangePassword ? '1.5px solid #0284c7' : '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                {mustChangePassword && handleLogout && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{ padding: '10px 14px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                  >
                    Đăng xuất
                  </button>
                )}
                <button
                  type="submit"
                  style={{ flex: 1, padding: '10px', background: mustChangePassword ? '#16a34a' : '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}
                >
                  {mustChangePassword ? '🔒 Xác Nhận Đổi Mật Khẩu & Vào Hệ Thống' : '💾 Lưu Thay Đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. MODAL ADMIN CẤP LẠI MẬT KHẨU CHO TÀI KHOẢN */}
      {showResetModal && resetTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '420px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button onClick={() => setShowResetModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>
              🔑 CẤP LẠI MẬT KHẨU
            </h3>
            <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 16px' }}>
              Tài khoản: <strong>{resetTarget.ten}</strong> ({resetTarget.ma})
            </p>

            {adminResetMsg && (
              <div style={{ background: adminResetMsg.startsWith('✓') ? '#dcfce7' : '#fee2e2', color: adminResetMsg.startsWith('✓') ? '#15803d' : '#b91c1c', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '14px', fontWeight: 'bold' }}>
                {adminResetMsg}
              </div>
            )}

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>Nhập mật khẩu mới tùy ý:</label>
              <input id="nct_authandstudentmodals_input_7" name="nct_authandstudentmodals_input_7"
                type="text"
                placeholder="VD: Matkhau@123"
                value={newAdminAssignedPass}
                onChange={(e) => setNewAdminAssignedPass(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => handleAdminConfirmReset(false)}
                style={{ flex: 1, padding: '10px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
              >
                Đặt Pass Này
              </button>
              <button
                type="button"
                onClick={() => handleAdminConfirmReset(true)}
                style={{ flex: 1, padding: '10px', background: '#f59e0b', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
              >
                Về Mặc Định ({resetTarget.defaultPass})
              </button>
            </div>
          </div>
        </div>
      )}

      
      {/* MODAL ĐIỀU CHỈNH PHÂN CÔNG GIÁO VIÊN CHỦ NHIỆM (GVCN) */}
      {/* MODAL TICK CHỌN / XEM DANH SÁCH ĐOÀN VIÊN & HỌC SINH TỪNG LỚP */}
      {showTickDoanVienModal && (() => {
        const targetClsId = tickDoanVienTargetClassId || currentClass?.id || DEFAULT_CLASSES[0].id;
        const clsObj = DEFAULT_CLASSES.find(c => String(c.id) === String(targetClsId)) || DEFAULT_CLASSES[0];
        const classStudents = masterStudents.filter(s => String(s.lopId) === String(clsObj.id));
        const dvCount = classStudents.filter(s => s.laDoanVien).length;
        const nonDvCount = classStudents.length - dvCount;
        const filteredClassStudents = classStudents.filter(s => {
          if (tickDvStatusFilter === 'dv' && !s.laDoanVien) return false;
          if (tickDvStatusFilter === 'non_dv' && s.laDoanVien) return false;
          if (tickDvSearch.trim()) {
            const q = tickDvSearch.trim().toLowerCase();
            return (s.hoTen || '').toLowerCase().includes(q) || (s.maHs || '').toLowerCase().includes(q);
          }
          return true;
        });

        return (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1120, padding: '20px' }}>
            <div style={{ background: '#fff', width: '100%', maxWidth: '640px', maxHeight: '88vh', display: 'flex', flexDirection: 'column', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
              <button type="button" onClick={() => setShowTickDoanVienModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingRight: '28px', marginBottom: '6px' }}>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  ☑️ ĐIỂM DANH & TICK CHỌN ĐOÀN VIÊN — CHI ĐOÀN {clsObj.ten_lop}
                </h3>
                <button
                  type="button"
                  disabled={isLoadingClassStudents}
                  onClick={() => fetchClassStudentsFromCloud && fetchClassStudentsFromCloud(clsObj.id)}
                  style={{ background: '#eff6ff', color: '#005baa', border: '1px solid #bfdbfe', padding: '4px 10px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 'bold', cursor: isLoadingClassStudents ? 'wait' : 'pointer' }}
                  title="Kéo danh sách mới nhất của lớp từ CSDL"
                >
                  {isLoadingClassStudents ? '⏳ Đang tải...' : '🔄 Tải lại DS lớp'}
                </button>
              </div>
              <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#64748b' }}>
                Sĩ số danh sách: <strong>{classStudents.length} HS</strong> • Đã tick Đoàn viên: <strong style={{ color: '#16a34a' }}>{dvCount} ĐV</strong> ({classStudents.length > 0 ? ((dvCount / classStudents.length) * 100).toFixed(1) : 0}%). Số liệu tự động cập nhật vào Hồ sơ Chi đoàn!
              </p>

              {classStudents.length === 0 ? (
                <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '20px', textAlign: 'center', color: '#92400e', fontSize: '13.5px' }}>
                  {isLoadingClassStudents ? (
                    <span>⏳ Đang tải danh sách học sinh lớp <strong>{clsObj.ten_lop}</strong> từ CSDL...</span>
                  ) : (
                    <>
                      Hiện chưa có danh sách học sinh của lớp <strong>{clsObj.ten_lop}</strong> trên máy chủ.<br/>
                      Vui lòng đề nghị Quản trị viên (Thầy Trợ lý thanh niên) bấm <strong>"☁️ Đồng bộ DS lên CSDL"</strong> hoặc nạp file CSV tại mục <strong>Quản Trị Hệ Thống</strong>.
                      <div style={{ marginTop: '12px' }}>
                        <button
                          type="button"
                          onClick={() => fetchClassStudentsFromCloud && fetchClassStudentsFromCloud(clsObj.id)}
                          style={{ background: '#005baa', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                        >
                          🔄 Thử tải lại từ máy chủ
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                    {[
                      { id: 'all', label: `Tất cả (${classStudents.length})` },
                      { id: 'dv', label: `✓ Đoàn viên (${dvCount})` },
                      { id: 'non_dv', label: `Chưa kết nạp (${nonDvCount})` }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setTickDvStatusFilter(tab.id)}
                        style={{
                          padding: '5px 11px',
                          borderRadius: '6px',
                          border: 'none',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          background: tickDvStatusFilter === tab.id ? '#005baa' : '#f1f5f9',
                          color: tickDvStatusFilter === tab.id ? '#fff' : '#475569'
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    <input id="nct_authandstudentmodals_input_8" name="nct_authandstudentmodals_input_8"
                      type="text"
                      placeholder="🔍 Tìm nhanh tên hoặc mã học sinh trong lớp..."
                      value={tickDvSearch}
                      onChange={e => setTickDvSearch(e.target.value)}
                      style={{ flex: 1, minWidth: '180px', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                    <button
                      type="button"
                      onClick={() => handleBulkSetDoanVienForClass(clsObj.id, true)}
                      style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', padding: '7px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                    >
                      ⚡ Chọn Tất Cả Là ĐV
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkSetDoanVienForClass(clsObj.id, false)}
                      style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '7px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                    >
                      Bỏ Chọn Tất Cả
                    </button>
                  </div>

                  <div style={{ overflowY: 'auto', flex: 1, border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                      <thead style={{ background: '#f8fafc', position: 'sticky', top: 0 }}>
                        <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '8px 10px', width: '45px' }}>STT</th>
                          <th style={{ padding: '8px 10px', width: '95px' }}>Mã HS</th>
                          <th style={{ padding: '8px 10px' }}>Họ và Tên</th>
                          <th style={{ padding: '8px 10px', width: '105px' }}>Ngày sinh</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center', width: '130px' }}>Là Đoàn viên</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredClassStudents.map((stu, idx) => (
                          <tr
                            key={stu.id}
                            onClick={() => handleToggleStudentDoanVien(stu.id)}
                            style={{ borderBottom: '1px solid #e2e8f0', background: stu.laDoanVien ? '#f0fdf4' : '#fff', cursor: 'pointer' }}
                          >
                            <td style={{ padding: '8px 10px', color: '#64748b' }}>{idx + 1}</td>
                            <td style={{ padding: '8px 10px', fontFamily: 'monospace', color: '#475569' }}>{stu.maHs || '—'}</td>
                            <td style={{ padding: '8px 10px', fontWeight: '600', color: '#1e293b' }}>{stu.hoTen}</td>
                            <td style={{ padding: '8px 10px', color: '#475569', fontSize: '12.5px' }}>{stu.ngaySinh || '—'}</td>
                            <td style={{ padding: '8px 10px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                              <input id="nct_authandstudentmodals_input_9" name="nct_authandstudentmodals_input_9"
                                type="checkbox"
                                checked={Boolean(stu.laDoanVien)}
                                onChange={() => handleToggleStudentDoanVien(stu.id)}
                                style={{ width: '17px', height: '17px', cursor: 'pointer' }}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              <div style={{ marginTop: '14px', textAlign: 'right' }}>
                <button type="button" onClick={() => setShowTickDoanVienModal(false)} style={{ background: '#005baa', color: '#fff', border: 'none', padding: '9px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                  ✓ Hoàn Tất & Đóng
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL CHỌN THÀNH VIÊN CLB TỪ DANH SÁCH HỌC SINH TOÀN TRƯỜNG */}
      {showPickMasterMemberModal && (() => {
        const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
        const existingKeys = new Set(
          clbMembers
            .filter(m => String(m.clbId) === String(targetClbId))
            .map(m => `${(m.tenLop || '').toLowerCase()}__${(m.hoTen || '').toLowerCase()}`)
        );
        const filteredMaster = masterStudents.filter(s => {
          if (pickMemberClassFilter !== 'all' && String(s.lopId) !== String(pickMemberClassFilter)) return false;
          if (pickMemberSearch.trim()) {
            const q = pickMemberSearch.trim().toLowerCase();
            return (s.hoTen || '').toLowerCase().includes(q) || (s.maHs || '').toLowerCase().includes(q) || (s.tenLop || '').toLowerCase().includes(q);
          }
          return true;
        });

        return (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1120, padding: '20px' }}>
            <div style={{ background: '#fff', width: '100%', maxWidth: '720px', maxHeight: '88vh', display: 'flex', flexDirection: 'column', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
              <button type="button" onClick={() => setShowPickMasterMemberModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
              <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>
                ☑️ CHỌN THÀNH VIÊN TỪ DANH SÁCH HỌC SINH 58 LỚP
              </h3>
              <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#64748b' }}>
                Tìm kiếm theo tên hoặc lọc theo lớp để tick chọn học sinh tham gia CLB. Hệ thống tự động gắn đúng lớp để cộng điểm Mục VI.4!
              </p>

              {masterStudents.length === 0 ? (
                <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '20px', textAlign: 'center', color: '#92400e', fontSize: '13.5px' }}>
                  Kho danh sách học sinh toàn trường hiện đang trống.<br/>
                  Vui lòng liên hệ Trợ lý thanh niên nạp file CSV UTF-8 danh sách 58 lớp hoặc sử dụng nút <strong>"➕ Thêm thành viên"</strong>.
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px', alignItems: 'center' }}>
                    <select id="nct_authandstudentmodals_select_10" name="nct_authandstudentmodals_select_10"
                      value={pickMemberClassFilter}
                      onChange={e => setPickMemberClassFilter(e.target.value)}
                      style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 'bold' }}
                    >
                      <option value="all">Tất cả 58 Lớp</option>
                      {DEFAULT_CLASSES.map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop}</option>
                      ))}
                    </select>
                    <input id="nct_authandstudentmodals_input_11" name="nct_authandstudentmodals_input_11"
                      type="text"
                      placeholder="🔍 Gõ tên học sinh hoặc Mã HS..."
                      value={pickMemberSearch}
                      onChange={e => setPickMemberSearch(e.target.value)}
                      style={{ flex: 1, minWidth: '200px', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                    <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', fontWeight: 'bold', color: '#15803d', cursor: 'pointer', background: '#f0fdf4', padding: '6px 10px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                      <input id="nct_authandstudentmodals_input_12" name="nct_authandstudentmodals_input_12"
                        type="checkbox"
                        checked={pickMemberNongCot}
                        onChange={e => setPickMemberNongCot(e.target.checked)}
                      />
                      Đánh dấu Nòng cốt (+0.25đ)
                    </label>
                  </div>

                  <div style={{ overflowY: 'auto', flex: 1, border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                      <thead style={{ background: '#f8fafc', position: 'sticky', top: 0 }}>
                        <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '8px 10px', width: '45px', textAlign: 'center' }}>Chọn</th>
                          <th style={{ padding: '8px 10px', width: '80px' }}>Lớp</th>
                          <th style={{ padding: '8px 10px', width: '95px' }}>Mã HS</th>
                          <th style={{ padding: '8px 10px' }}>Họ và Tên</th>
                          <th style={{ padding: '8px 10px', width: '100px' }}>Ngày sinh</th>
                          <th style={{ padding: '8px 10px', width: '120px', textAlign: 'center' }}>Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredMaster.slice(0, 150).map(stu => {
                          const alreadyIn = existingKeys.has(`${stu.tenLop.toLowerCase()}__${stu.hoTen.toLowerCase()}`);
                          const isChecked = pickMemberSelectedIds.includes(stu.id);
                          return (
                            <tr
                              key={stu.id}
                              onClick={() => {
                                if (alreadyIn) return;
                                setPickMemberSelectedIds(prev => prev.includes(stu.id) ? prev.filter(id => id !== stu.id) : [...prev, stu.id]);
                              }}
                              style={{ borderBottom: '1px solid #e2e8f0', background: alreadyIn ? '#f8fafc' : (isChecked ? '#eff6ff' : '#fff'), cursor: alreadyIn ? 'default' : 'pointer', opacity: alreadyIn ? 0.65 : 1 }}
                            >
                              <td style={{ padding: '8px 10px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                                <input
                                  type="checkbox"
                                  disabled={alreadyIn}
                                  checked={alreadyIn || isChecked}
                                  onChange={() => {
                                    if (alreadyIn) return;
                                    setPickMemberSelectedIds(prev => prev.includes(stu.id) ? prev.filter(id => id !== stu.id) : [...prev, stu.id]);
                                  }}
                                  style={{ width: '16px', height: '16px', cursor: alreadyIn ? 'not-allowed' : 'pointer' }}
                                />
                              </td>
                              <td style={{ padding: '8px 10px', fontWeight: 'bold', color: '#005baa' }}>{stu.tenLop}</td>
                              <td style={{ padding: '8px 10px', fontFamily: 'monospace', color: '#475569' }}>{stu.maHs || '—'}</td>
                              <td style={{ padding: '8px 10px', fontWeight: '600', color: '#1e293b' }}>{stu.hoTen}</td>
                              <td style={{ padding: '8px 10px', color: '#475569', fontSize: '12.5px' }}>{stu.ngaySinh || '—'}</td>
                              <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                                {alreadyIn ? (
                                  <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}>✓ Đã có trong CLB</span>
                                ) : (
                                  <span style={{ color: '#64748b', fontSize: '11.5px' }}>Chưa tham gia</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: '#475569' }}>
                  Đã chọn: <strong style={{ color: '#005baa' }}>{pickMemberSelectedIds.length}</strong> học sinh
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" onClick={() => setShowPickMasterMemberModal(false)} style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '9px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                    Đóng
                  </button>
                  {masterStudents.length > 0 && (
                    <button type="button" onClick={handleConfirmPickMasterMembers} style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                      ✓ Thêm {pickMemberSelectedIds.length} Bạn Vào CLB
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {showTransferStudentModal && transferStudentTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1250, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '450px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowTransferStudentModal(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}
            >
              ✕
            </button>
            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🔄</span> CHUYỂN LỚP HỌC SINH
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#64748b' }}>
              Hệ thống sẽ tự động cập nhật sĩ số 2 lớp, giữ nguyên trạng thái Đoàn viên và đồng bộ lớp mới sang các Câu lạc bộ đang tham gia.
            </p>

            <form onSubmit={handleTransferStudent}>
              <div style={{ marginBottom: '14px', background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px', lineHeight: 1.6 }}>
                <div><span style={{ color: '#64748b' }}>Học sinh:</span> <strong>{transferStudentTarget.hoTen}</strong> {transferStudentTarget.maHs ? `(${transferStudentTarget.maHs})` : ''}</div>
                <div><span style={{ color: '#64748b' }}>Lớp hiện tại:</span> <strong style={{ color: '#b91c1c' }}>{transferStudentTarget.tenLop}</strong></div>
                <div><span style={{ color: '#64748b' }}>Đoàn viên:</span> <strong>{transferStudentTarget.laDoanVien ? '✓ Đã kết nạp' : 'Chưa kết nạp'}</strong></div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#0369a1' }}>
                  Chọn lớp chuyển đến: *
                </label>
                <select id="nct_authandstudentmodals_select_13" name="nct_authandstudentmodals_select_13"
                  value={transferTargetClassId}
                  onChange={(e) => setTransferTargetClassId(parseInt(e.target.value, 10))}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1.5px solid #0284c7', fontSize: '13.5px', fontWeight: 'bold', boxSizing: 'border-box' }}
                >
                  {DEFAULT_CLASSES.map(c => (
                    <option key={c.id} value={c.id} disabled={String(c.id) === String(transferStudentTarget.lopId)}>
                      {c.ten_lop} (Khối {c.khoi} — GVCN: {c.gv})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowTransferStudentModal(false)}
                  style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '9px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                >
                  ✓ Xác Nhận Chuyển Lớp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditGvcnModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '460px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowEditGvcnModal(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}
            >
              ✕
            </button>
            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>✏️</span> ĐIỀU CHỈNH PHÂN CÔNG GVCN
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#64748b' }}>
              Chi đoàn <strong>{editGvcnForm.tenLop}</strong> — Cập nhật phân công phụ trách theo quyết định của Ban Giám hiệu.
            </p>

            <form onSubmit={handleSaveGvcn}>
              <div style={{ marginBottom: '14px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>GVCN hiện tại: </span>
                <strong style={{ color: '#991b1b' }}>{editGvcnForm.gvCu || 'Chưa cập nhật'}</strong>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#166534' }}>
                  Họ và tên Giáo viên Chủ nhiệm MỚI: *
                </label>
                <input id="nct_authandstudentmodals_input_14" name="nct_authandstudentmodals_input_14"
                  type="text"
                  required
                  placeholder="Nhập họ và tên thầy/cô..."
                  value={editGvcnForm.gvMoi}
                  onChange={(e) => setEditGvcnForm({ ...editGvcnForm, gvMoi: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1.5px solid #16a34a', fontSize: '13.5px', fontWeight: 'bold', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>
                  Số điện thoại / Zalo liên hệ GVCN (Tùy chọn):
                </label>
                <input id="nct_authandstudentmodals_input_15" name="nct_authandstudentmodals_input_15"
                  type="text"
                  placeholder="Số điện thoại GVCN để Đoàn trường liên hệ..."
                  value={editGvcnForm.sdtGv}
                  onChange={(e) => setEditGvcnForm({ ...editGvcnForm, sdtGv: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>
                  Căn cứ / Lý do thay đổi (Ghi nhận vào Nhật ký lưu vết):
                </label>
                <textarea id="nct_authandstudentmodals_textarea_16" name="nct_authandstudentmodals_textarea_16"
                  rows="2"
                  placeholder="VD: Theo Quyết định phân công BGH ngày... / Thay giáo viên nghỉ thai sản..."
                  value={editGvcnForm.lyDo}
                  onChange={(e) => setEditGvcnForm({ ...editGvcnForm, lyDo: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowEditGvcnModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13.5px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                >
                  💾 Lưu Phân Công GVCN ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. MODAL TẠO HOẠT ĐỘNG MỚI (DÀNH CHO ADMIN) */}
      {showCreateActModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '28px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button onClick={() => setShowCreateActModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              ➕ THIẾT LẬP HOẠT ĐỘNG / PHONG TRÀO MỚI
            </h3>

            <form onSubmit={handleCreateActivitySubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>
                  Tên hoạt động / phong trào: *
                </label>
                <input id="nct_authandstudentmodals_input_17" name="nct_authandstudentmodals_input_17"
                  type="text"
                  required
                  placeholder="Ví dụ: Hội trại 9/1, Hội thao thanh niên..."
                  value={newActForm.ten}
                  onChange={(e) => setNewActForm({ ...newActForm, ten: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>

              {/* CẤU HÌNH HOẠT ĐỘNG QUÁ KHỨ (NHẬP BÙ) */}
              <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 'bold', color: '#6d28d9', cursor: 'pointer' }}>
                  <input id="nct_authandstudentmodals_input_18" name="nct_authandstudentmodals_input_18"
                    type="checkbox"
                    checked={newActForm.isPastActivity}
                    onChange={(e) => setNewActForm({ ...newActForm, isPastActivity: e.target.checked, trangThai: e.target.checked ? 'da_tong_ket' : 'dang_mo' })}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  📜 Đây là hoạt động trong quá khứ (Đã diễn ra trước khi triển khai web)
                </label>
                <div style={{ fontSize: '12px', color: '#7c3aed', marginTop: '4px', marginLeft: '24px', lineHeight: 1.4 }}>
                  Khi chọn tùy chọn này, hoạt động sẽ chuyển sang trạng thái <strong>ĐÃ TỔNG KẾT</strong>. Học sinh không cần nộp đăng ký mà Ban Tổ chức sẽ trực tiếp nhập bù kết quả và điểm thưởng cho các lớp.
                </div>
                
                <div style={{ marginTop: '10px', marginLeft: '24px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#4c1d95', marginBottom: '4px' }}>
                    Trạng thái ban đầu:
                  </label>
                  <select id="nct_authandstudentmodals_select_19" name="nct_authandstudentmodals_select_19"
                    value={newActForm.trangThai}
                    onChange={(e) => setNewActForm({ ...newActForm, trangThai: e.target.value })}
                    style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #c4b5fd', fontSize: '12px', background: '#fff' }}
                  >
                    <option value="dang_mo">🟢 Đang mở đăng ký</option>
                    <option value="dang_dien_ra">🟡 Đang diễn ra</option>
                    <option value="da_ket_thuc">⚪ Đã kết thúc (chờ tổng kết)</option>
                    <option value="da_tong_ket">✓ Đã tổng kết & cộng điểm (Quá khứ)</option>
                  </select>
                </div>
              </div>

              {/* 2 CẤU HÌNH QUAN TRỌNG: TÍNH CHẤT & ĐỐI TƯỢNG */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    1. Tính chất hoạt động:
                  </label>
                  <select id="nct_authandstudentmodals_select_20" name="nct_authandstudentmodals_select_20"
                    value={newActForm.tinhChat}
                    onChange={(e) => setNewActForm({ ...newActForm, tinhChat: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: newActForm.tinhChat === 'BAT_BUOC' ? '#b91c1c' : '#15803d' }}
                  >
                    <option value="BAT_BUOC">🔴 BẮT BUỘC (100% đối tượng)</option>
                    <option value="KHUYEN_KHICH">🟢 KHUYẾN KHÍCH / TỰ NGUYỆN</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    2. Đối tượng được phép đăng ký:
                  </label>
                  <select id="nct_authandstudentmodals_select_21" name="nct_authandstudentmodals_select_21"
                    value={newActForm.doiTuong}
                    onChange={(e) => setNewActForm({ ...newActForm, doiTuong: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold' }}
                  >
                    <option value="TOAN_TRUONG">Toàn trường (Tất cả 58 lớp)</option>
                    <option value="KHOI_10">Chỉ Khối 10 (19 Chi đoàn)</option>
                    <option value="KHOI_11">Chỉ Khối 11 (19 Chi đoàn)</option>
                    <option value="KHOI_12">Chỉ Khối 12 (20 Chi đoàn)</option>
                    <option value="KHOI_10_11">Nhóm Khối 10 & 11 (38 Chi đoàn)</option>
                    <option value="CLB_ONLY">Chỉ dành cho 20 Câu Lạc Bộ</option>
                    <option value="LOP_VA_CLB">Cả Chi đoàn lớp và 20 Câu Lạc Bộ</option>
                  </select>
                </div>
              </div>

              {/* 4 Mốc thời gian */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Hạn chót đăng ký:</label>
                  <input id="nct_authandstudentmodals_input_22" name="nct_authandstudentmodals_input_22"
                    type="datetime-local"
                    required
                    value={newActForm.hanChot}
                    onChange={(e) => setNewActForm({ ...newActForm, hanChot: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ngày công bố kết quả:</label>
                  <input id="nct_authandstudentmodals_input_23" name="nct_authandstudentmodals_input_23"
                    type="date"
                    value={newActForm.ngayCongBo}
                    onChange={(e) => setNewActForm({ ...newActForm, ngayCongBo: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Thời gian bắt đầu:</label>
                  <input id="nct_authandstudentmodals_input_24" name="nct_authandstudentmodals_input_24"
                    type="datetime-local"
                    value={newActForm.thoiGianBatDau}
                    onChange={(e) => setNewActForm({ ...newActForm, thoiGianBatDau: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Thời gian kết thúc:</label>
                  <input id="nct_authandstudentmodals_input_25" name="nct_authandstudentmodals_input_25"
                    type="datetime-local"
                    value={newActForm.thoiGianKetThuc}
                    onChange={(e) => setNewActForm({ ...newActForm, thoiGianKetThuc: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Địa điểm tổ chức */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Địa điểm tổ chức:</label>
                <input id="nct_authandstudentmodals_input_26" name="nct_authandstudentmodals_input_26"
                  type="text"
                  placeholder="Sân trường THPT Nguyễn Công Trứ, Hội trường..."
                  value={newActForm.diaDiem}
                  onChange={(e) => setNewActForm({ ...newActForm, diaDiem: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {/* CHỌN TIÊU CHÍ THI ĐUA LIÊN KẾT (TỪ 29 TIÊU CHÍ CHUẨN) & ĐIỂM CỘNG */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '14px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}>
                      Tiêu chí thi đua liên kết: *
                    </label>
                    <span 
                      onClick={() => setNewActForm(prev => ({ ...prev, isCustomTieuChi: !prev.isCustomTieuChi }))}
                      style={{ fontSize: '11px', color: '#0284c7', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      {newActForm.isCustomTieuChi ? '← Chọn từ 29 tiêu chí' : '⚡ Tự nhập tiêu chí kết hợp'}
                    </span>
                  </div>

                  {!newActForm.isCustomTieuChi ? (
                    <select id="nct_authandstudentmodals_select_27" name="nct_authandstudentmodals_select_27"
                      value={newActForm.tieuChiLienKet}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'CUSTOM') {
                          setNewActForm(prev => ({ ...prev, isCustomTieuChi: true }));
                        } else {
                          const matchedCrit = DEFAULT_CRITERIA.find(c => `${c.ma} (${c.diemMax}đ) — ${c.ten}` === val || `${c.ma} — ${c.ten}` === val || c.ma === val);
                          setNewActForm(prev => ({
                            ...prev,
                            tieuChiLienKet: val,
                            diemCong: matchedCrit ? (matchedCrit.ma === 'II.6' ? 0.5 : (matchedCrit.diemMax > 5 ? 2.0 : matchedCrit.diemMax)) : prev.diemCong
                          }));
                        }
                      }}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                    >
                      <option value="">-- Chọn 1 trong 29 tiêu chí thi đua chuẩn --</option>
                      {CRITERIA_GROUPS.map(grp => (
                        <optgroup key={grp} label={grp}>
                          {DEFAULT_CRITERIA.filter(c => c.nhom === grp).map(c => (
                            <option key={c.id} value={`${c.ma} (${c.diemMax}đ) — ${c.ten}`}>
                              {c.ma}: {c.ten} (Tối đa {c.diemMax}đ • {c.thamDinh})
                            </option>
                          ))}
                        </optgroup>
                      ))}
                      <option value="CUSTOM">⚡ Tiêu chí kết hợp / Tùy chỉnh khác...</option>
                    </select>
                  ) : (
                    <input id="nct_authandstudentmodals_input_28" name="nct_authandstudentmodals_input_28"
                      type="text"
                      placeholder="Nhập tiêu chí kết hợp (Ví dụ: II.2 & V.2)..."
                      value={newActForm.tieuChiLienKet}
                      onChange={(e) => setNewActForm({ ...newActForm, tieuChiLienKet: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  )}
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                    Chọn tiêu chí chuẩn để tự động kết chuyển điểm và tránh sai sót.
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#1e293b' }}>
                    Điểm cộng mặc định:
                  </label>
                  <input id="nct_authandstudentmodals_input_29" name="nct_authandstudentmodals_input_29"
                    type="number"
                    step="0.5"
                    value={newActForm.diemCong}
                    onChange={(e) => setNewActForm({ ...newActForm, diemCong: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                    {newActForm.cachTinhDiem === 'ty_le' ? 'Điểm tối đa khi đạt 100%.' : 'Điểm cho lớp hoàn thành.'}
                  </div>
                </div>
              </div>

              {/* v121: HÌNH THỨC TÍNH ĐIỂM THEO TỶ LỆ % (CÁCH 2) */}
              <div style={{ marginBottom: '14px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '10px 12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#0369a1', marginBottom: '6px' }}>
                  📊 Hình thức chấm điểm hoạt động:
                </div>
                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <label style={{ fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <input type="radio" name="cachTinhDiem" checked={(newActForm.cachTinhDiem || 'co_dinh') === 'co_dinh'} onChange={() => setNewActForm({ ...newActForm, cachTinhDiem: 'co_dinh' })} />
                    <span>Điểm cố định / Xét giải</span>
                  </label>
                  <label style={{ fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold', color: '#005baa' }}>
                    <input type="radio" name="cachTinhDiem" checked={newActForm.cachTinhDiem === 'ty_le'} onChange={() => setNewActForm({ ...newActForm, cachTinhDiem: 'ty_le', mauSoTyLe: newActForm.mauSoTyLe || 'doan_vien' })} />
                    <span>Tính tỷ lệ thuận theo % tham gia (Nghị quyết, Pháp luật...)</span>
                  </label>
                </div>
                {newActForm.cachTinhDiem === 'ty_le' && (
                  <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #7dd3fc', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', fontSize: '12px' }}>
                    <span style={{ fontWeight: 'bold', color: '#0c4a6e' }}>Mẫu số tính %:</span>
                    <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input type="radio" name="mauSoTyLe" checked={(newActForm.mauSoTyLe || 'doan_vien') === 'doan_vien'} onChange={() => setNewActForm({ ...newActForm, mauSoTyLe: 'doan_vien' })} />
                      <span>Chỉ tính trên Đoàn viên lớp (Tổng ĐV)</span>
                    </label>
                    <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input type="radio" name="mauSoTyLe" checked={newActForm.mauSoTyLe === 'si_so'} onChange={() => setNewActForm({ ...newActForm, mauSoTyLe: 'si_so' })} />
                      <span>Tổng sĩ số học sinh cả lớp</span>
                    </label>
                  </div>
                )}
              </div>

              {renderRegConfigEditor(newActForm, setNewActForm)}

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Mô tả chi tiết thể lệ & yêu cầu:</label>
                <textarea id="nct_authandstudentmodals_textarea_30" name="nct_authandstudentmodals_textarea_30"
                  rows="3"
                  placeholder="Nội dung, thể lệ, quân số bắt buộc..."
                  value={newActForm.moTa}
                  onChange={(e) => setNewActForm({ ...newActForm, moTa: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateActModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}
                >
                  Tạo Hoạt Động & Xuất Bản ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


            {/* MODAL LIÊN HỆ ĐÔN ĐỐC CHI ĐOÀN VÀ BCH PHỤ TRÁCH */}
      {showContactModal && contactTargetClass && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '520px', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button type="button" onClick={() => setShowContactModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <span style={{ fontSize: '24px' }}>📞</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  THÔNG TIN LIÊN HỆ & ĐÔN ĐỐC CHI ĐOÀN
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Hỗ trợ kết nối nhanh giữa Ban Quản trị, Chi đoàn và Cán bộ BCH phụ trách
                </div>
              </div>
            </div>

            {/* Thông tin Chi đoàn */}
            <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#005baa', marginBottom: '4px' }}>
                Chi đoàn {contactTargetClass.ten} (Khối {contactTargetClass.khoi})
              </div>
              <div style={{ fontSize: '13px', color: '#475569', marginBottom: '8px' }}>
                • Giáo viên chủ nhiệm: <strong>{contactTargetClass.gv}</strong>
              </div>
              <div style={{ fontSize: '13px', color: '#334155' }}>
                • Số điện thoại Bí thư / Đại diện lớp: <strong style={{ color: '#0284c7' }}>{contactTargetClass.sdtBiThu}</strong>
              </div>
              <div style={{ fontSize: '13px', color: '#334155', marginTop: '3px' }}>
                • Email Chi đoàn: <strong>{contactTargetClass.emailLop}</strong>
              </div>
            </div>

            {/* Thông tin Cán bộ BCH phụ trách cụm */}
            <div style={{ background: '#fefce8', padding: '14px', borderRadius: '8px', border: '1px solid #fef08a', marginBottom: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#a16207', marginBottom: '4px' }}>
                👤 CÁN BỘ BCH ĐOÀN TRƯỜNG PHỤ TRÁCH CỤM:
              </div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b' }}>
                Đ/c {contactTargetClass.bchPhuTrach} <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#64748b' }}>({contactTargetClass.bchCum})</span>
              </div>
              <div style={{ fontSize: '13px', color: '#334155', marginTop: '4px' }}>
                • Số điện thoại / Zalo cán bộ: <strong style={{ color: '#d97706' }}>{contactTargetClass.bchSdt}</strong>
              </div>
            </div>

            {/* Tình trạng chậm */}
            <div style={{ background: '#fef2f2', padding: '12px', borderRadius: '8px', border: '1px solid #fecaca', marginBottom: '18px', fontSize: '13px', color: '#b91c1c' }}>
              <strong>⚠️ Nội dung cần đôn đốc:</strong> {contactTargetClass.nhiemVuCham}
            </div>

            <button
              type="button"
              onClick={() => setShowContactModal(false)}
              style={{ width: '100%', padding: '10px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
            >
              Đóng Cửa Sổ
            </button>
          </div>
        </div>
      )}


      {/* 4. MODAL ĐĂNG NHẬP & KÍCH HOẠT TÀI KHOẢN (2 LUỒNG CHUYÊN BIỆT) */}
      {/* MODAL 1: CHỈNH SỬA HOẠT ĐỘNG (DÀNH CHO ADMIN) */}
      {showEditActModal && editActForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '28px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button onClick={() => setShowEditActModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              ✏️ CHỈNH SỬA HOẠT ĐỘNG / PHONG TRÀO
            </h3>

            <form onSubmit={handleEditActivitySubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>
                  Tên hoạt động / phong trào: *
                </label>
                <input id="nct_authandstudentmodals_input_31" name="nct_authandstudentmodals_input_31"
                  type="text"
                  required
                  value={editActForm.ten}
                  onChange={(e) => setEditActForm({ ...editActForm, ten: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>

              {/* Trạng thái hoạt động */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    Trạng thái hiện tại:
                  </label>
                  <select id="nct_authandstudentmodals_select_32" name="nct_authandstudentmodals_select_32"
                    value={editActForm.trangThai}
                    onChange={(e) => setEditActForm({ ...editActForm, trangThai: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="dang_mo">🟢 Đang mở đăng ký</option>
                    <option value="dang_dien_ra">🟡 Đang diễn ra</option>
                    <option value="da_ket_thuc">⚪ Đã kết thúc (chờ tổng kết)</option>
                    <option value="da_tong_ket">✓ Đã tổng kết (cộng điểm thi đua)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    Phân loại quá khứ:
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#475569', marginTop: '6px', cursor: 'pointer' }}>
                    <input id="nct_authandstudentmodals_input_33" name="nct_authandstudentmodals_input_33"
                      type="checkbox"
                      checked={Boolean(editActForm.isPastActivity)}
                      onChange={(e) => setEditActForm({ ...editActForm, isPastActivity: e.target.checked })}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    Hoạt động quá khứ (nhập bù)
                  </label>
                </div>
              </div>

              {/* Tính chất & Đối tượng */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    Tính chất:
                  </label>
                  <select id="nct_authandstudentmodals_select_34" name="nct_authandstudentmodals_select_34"
                    value={editActForm.tinhChat}
                    onChange={(e) => setEditActForm({ ...editActForm, tinhChat: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="BAT_BUOC">🔴 Bắt buộc tham gia (100% đối tượng)</option>
                    <option value="KHUYEN_KHICH">🟢 Khuyến khích / Tự nguyện (+Cộng điểm)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    Đối tượng tham gia:
                  </label>
                  <select id="nct_authandstudentmodals_select_35" name="nct_authandstudentmodals_select_35"
                    value={editActForm.doiTuong}
                    onChange={(e) => setEditActForm({ ...editActForm, doiTuong: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="TOAN_TRUONG">Toàn trường (58 Chi đoàn)</option>
                    <option value="KHOI_10">Chỉ Khối 10 (19 Chi đoàn)</option>
                    <option value="KHOI_11">Chỉ Khối 11 (19 Chi đoàn)</option>
                    <option value="KHOI_12">Chỉ Khối 12 (20 Chi đoàn)</option>
                    <option value="KHOI_10_11">Khối 10 & 11 (38 Chi đoàn)</option>
                    <option value="CLB_ONLY">Chỉ dành cho 20 Câu Lạc Bộ</option>
                    <option value="LOP_VA_CLB">Cả Chi đoàn lớp và 20 Câu Lạc Bộ</option>
                  </select>
                </div>
              </div>

              {/* 4 Mốc thời gian */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Hạn chót đăng ký:
                  </label>
                  <input id="nct_authandstudentmodals_input_36" name="nct_authandstudentmodals_input_36"
                    type="datetime-local"
                    value={editActForm.hanChot}
                    onChange={(e) => setEditActForm({ ...editActForm, hanChot: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Thời gian bắt đầu diễn ra:
                  </label>
                  <input id="nct_authandstudentmodals_input_37" name="nct_authandstudentmodals_input_37"
                    type="datetime-local"
                    value={editActForm.thoiGianBatDau}
                    onChange={(e) => setEditActForm({ ...editActForm, thoiGianBatDau: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Thời gian kết thúc:
                  </label>
                  <input id="nct_authandstudentmodals_input_38" name="nct_authandstudentmodals_input_38"
                    type="datetime-local"
                    value={editActForm.thoiGianKetThuc}
                    onChange={(e) => setEditActForm({ ...editActForm, thoiGianKetThuc: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Ngày công bố kết quả:
                  </label>
                  <input id="nct_authandstudentmodals_input_39" name="nct_authandstudentmodals_input_39"
                    type="date"
                    value={editActForm.ngayCongBo}
                    onChange={(e) => setEditActForm({ ...editActForm, ngayCongBo: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Địa điểm tổ chức */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Địa điểm tổ chức:
                </label>
                <input id="nct_authandstudentmodals_input_40" name="nct_authandstudentmodals_input_40"
                  type="text"
                  value={editActForm.diaDiem}
                  onChange={(e) => setEditActForm({ ...editActForm, diaDiem: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {/* CHỌN TIÊU CHÍ THI ĐUA LIÊN KẾT (TỪ 29 TIÊU CHÍ CHUẨN) & ĐIỂM CỘNG */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '14px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}>
                      Tiêu chí thi đua liên kết: *
                    </label>
                    <span 
                      onClick={() => setEditActForm(prev => ({ ...prev, isCustomTieuChi: !prev.isCustomTieuChi }))}
                      style={{ fontSize: '11px', color: '#0284c7', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      {editActForm.isCustomTieuChi ? '← Chọn từ 29 tiêu chí' : '⚡ Tự nhập tiêu chí kết hợp'}
                    </span>
                  </div>

                  {!editActForm.isCustomTieuChi ? (
                    <select id="nct_authandstudentmodals_select_41" name="nct_authandstudentmodals_select_41"
                      value={editActForm.tieuChiLienKet}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'CUSTOM') {
                          setEditActForm(prev => ({ ...prev, isCustomTieuChi: true }));
                        } else {
                          const matchedCrit = DEFAULT_CRITERIA.find(c => `${c.ma} (${c.diemMax}đ) — ${c.ten}` === val || `${c.ma} — ${c.ten}` === val || c.ma === val);
                          setEditActForm(prev => ({
                            ...prev,
                            tieuChiLienKet: val,
                            diemCong: matchedCrit ? (matchedCrit.ma === 'II.6' ? 0.5 : (matchedCrit.diemMax > 5 ? 2.0 : matchedCrit.diemMax)) : prev.diemCong
                          }));
                        }
                      }}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                    >
                      <option value="">-- Chọn 1 trong 29 tiêu chí thi đua chuẩn --</option>
                      {CRITERIA_GROUPS.map(grp => (
                        <optgroup key={grp} label={grp}>
                          {DEFAULT_CRITERIA.filter(c => c.nhom === grp).map(c => (
                            <option key={c.id} value={`${c.ma} (${c.diemMax}đ) — ${c.ten}`}>
                              {c.ma}: {c.ten} (Tối đa {c.diemMax}đ • {c.thamDinh})
                            </option>
                          ))}
                        </optgroup>
                      ))}
                      <option value="CUSTOM">⚡ Tiêu chí kết hợp / Tùy chỉnh khác...</option>
                    </select>
                  ) : (
                    <input id="nct_authandstudentmodals_input_42" name="nct_authandstudentmodals_input_42"
                      type="text"
                      placeholder="Nhập tiêu chí kết hợp (Ví dụ: II.2 & V.2)..."
                      value={editActForm.tieuChiLienKet}
                      onChange={(e) => setEditActForm({ ...editActForm, tieuChiLienKet: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  )}
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                    Chọn tiêu chí chuẩn để tự động kết chuyển điểm và tránh sai sót.
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#1e293b' }}>
                    Điểm cộng mặc định:
                  </label>
                  <input id="nct_authandstudentmodals_input_43" name="nct_authandstudentmodals_input_43"
                    type="number"
                    step="0.5"
                    value={editActForm.diemCong}
                    onChange={(e) => setEditActForm({ ...editActForm, diemCong: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                    {editActForm.cachTinhDiem === 'ty_le' ? 'Điểm tối đa khi đạt 100%.' : 'Điểm cho lớp hoàn thành.'}
                  </div>
                </div>
              </div>

              {/* HÌNH THỨC CHẤM ĐIỂM THEO TỶ LỆ % (CẬP NHẬT) */}
              <div style={{ marginBottom: '14px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '10px 12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#0369a1', marginBottom: '6px' }}>
                  📊 Hình thức chấm điểm & thống kê tỷ lệ:
                </div>
                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <label style={{ fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <input type="radio" name="editCachTinhDiem" checked={(editActForm.cachTinhDiem || 'co_dinh') === 'co_dinh'} onChange={() => setEditActForm({ ...editActForm, cachTinhDiem: 'co_dinh' })} />
                    <span>Điểm cố định / Xét giải</span>
                  </label>
                  <label style={{ fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold', color: '#005baa' }}>
                    <input type="radio" name="editCachTinhDiem" checked={editActForm.cachTinhDiem === 'ty_le'} onChange={() => setEditActForm({ ...editActForm, cachTinhDiem: 'ty_le', mauSoTyLe: editActForm.mauSoTyLe || 'doan_vien' })} />
                    <span>Tính tỷ lệ thuận theo % tham gia</span>
                  </label>
                </div>
                {editActForm.cachTinhDiem === 'ty_le' && (
                  <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #7dd3fc', display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', fontSize: '12px' }}>
                    <span style={{ fontWeight: 'bold', color: '#0c4a6e' }}>Mẫu số tính %:</span>
                    <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input type="radio" name="editMauSoTyLe" checked={(editActForm.mauSoTyLe || 'doan_vien') === 'doan_vien'} onChange={() => setEditActForm({ ...editActForm, mauSoTyLe: 'doan_vien' })} />
                      <span>Chỉ tính trên Đoàn viên lớp (Tổng ĐV)</span>
                    </label>
                    <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input type="radio" name="editMauSoTyLe" checked={editActForm.mauSoTyLe === 'si_so'} onChange={() => setEditActForm({ ...editActForm, mauSoTyLe: 'si_so' })} />
                      <span>Tổng sĩ số học sinh cả lớp</span>
                    </label>
                  </div>
                )}
              </div>

              {renderRegConfigEditor(editActForm, setEditActForm)}

              {/* Mô tả */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Nội dung tóm tắt & Quy chế:
                </label>
                <textarea id="nct_authandstudentmodals_textarea_44" name="nct_authandstudentmodals_textarea_44"
                  rows="3"
                  value={editActForm.moTa}
                  onChange={(e) => setEditActForm({ ...editActForm, moTa: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteActivity(editActForm.id);
                    setShowEditActModal(false);
                  }}
                  style={{ padding: '10px 14px', background: '#fee2e2', border: '1px solid #ef4444', color: '#b91c1c', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                >
                  🗑️ Xóa hoạt động
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditActModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: '#0284c7', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}
                >
                  Lưu Thay Đổi ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BẢNG NHẬP THỦ CÔNG KẾT QUẢ & ĐIỂM THƯỞNG (NHẬP BÙ HOẠT ĐỘNG QUÁ KHỨ) */}
      {showResultModal && resultActTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '15px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '920px', maxHeight: '92vh', overflowY: 'auto', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button onClick={() => setShowResultModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <div style={{ borderBottom: '2px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ background: '#f59e0b', color: '#000', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                  NHẬP BÙ KẾT QUẢ & ĐIỂM THI ĐUA
                </span>
                <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                  Mục: {resultActTarget.tieuChiLienKet}
                </span>
              </div>
              <h3 style={{ margin: '8px 0 4px', color: '#005baa', fontSize: '20px' }}>
                {resultActTarget.ten}
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                Admin & BCH trực tiếp tick chọn các lớp tham gia, chọn giải thưởng và nhập số điểm cộng thi đua để hệ thống tự động kết chuyển.
              </p>
            </div>

            {/* Quick Bulk Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...resultFormMap };
                    DEFAULT_CLASSES.forEach(c => {
                      next[c.id] = { ...(next[c.id] || {}), thamGia: true, diemCong: next[c.id]?.diemCong || resultActTarget.diemCong };
                    });
                    setResultFormMap(next);
                  }}
                  style={{ background: '#10b981', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  ✓ Chọn tất cả tham gia
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...resultFormMap };
                    DEFAULT_CLASSES.forEach(c => {
                      if (next[c.id]?.thamGia) {
                        next[c.id] = { ...next[c.id], diemCong: resultActTarget.diemCong };
                      }
                    });
                    setResultFormMap(next);
                  }}
                  style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  ⚡ Gán +{resultActTarget.diemCong}đ cho lớp tham gia
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...resultFormMap };
                    DEFAULT_CLASSES.forEach(c => {
                      next[c.id] = { ...(next[c.id] || {}), thamGia: false, giaiThuong: 'KhongGiai', diemCong: 0 };
                    });
                    setResultFormMap(next);
                  }}
                  style={{ background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  ❌ Bỏ chọn tất cả
                </button>
              </div>

              {/* Lọc theo khối */}
              <div style={{ display: 'flex', gap: '4px', background: '#e2e8f0', padding: '3px', borderRadius: '6px' }}>
                {['all', '10', '11', '12'].map(k => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setResultFilterGrade(k)}
                    style={{
                      border: 'none',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      background: resultFilterGrade === k ? '#fff' : 'transparent',
                      color: resultFilterGrade === k ? '#005baa' : '#64748b'
                    }}
                  >
                    {k === 'all' ? 'Tất cả 58 lớp' : `Khối ${k}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Bảng nhập dữ liệu 58 lớp */}
            <div style={{ maxHeight: '420px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '16px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead style={{ background: '#f8fafc', position: 'sticky', top: 0, zIndex: 10, borderBottom: '2px solid #cbd5e1' }}>
                  <tr>
                    <th style={{ padding: '10px 8px', width: '40px', textAlign: 'center' }}>STT</th>
                    <th style={{ padding: '10px', width: '130px' }}>Chi đoàn</th>
                    <th style={{ padding: '10px', width: '100px', textAlign: 'center' }}>Tham gia?</th>
                    <th style={{ padding: '10px', width: '190px' }}>
                      {resultActTarget.cachTinhDiem === 'ty_le' ? 'Số tham gia / % đạt được' : 'Xếp loại giải thưởng'}
                    </th>
                    <th style={{ padding: '10px', width: '110px' }}>Điểm cộng (+đ)</th>
                    <th style={{ padding: '10px' }}>Ghi chú thành tích / Tiết mục</th>
                  </tr>
                </thead>
                <tbody>
                  {DEFAULT_CLASSES.filter(c => resultFilterGrade === 'all' || String(c.khoi) === resultFilterGrade).map((cls, idx) => {
                    const rowData = resultFormMap[cls.id] || { thamGia: false, giaiThuong: 'KhongGiai', diemCong: 0, ghiChu: '' };
                    return (
                      <tr key={cls.id} style={{ borderBottom: '1px solid #f1f5f9', background: rowData.thamGia ? '#f0fdf4' : '#fff' }}>
                        <td style={{ padding: '8px', textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                        <td style={{ padding: '8px 10px', fontWeight: 'bold', color: rowData.thamGia ? '#15803d' : '#005baa' }}>
                          {cls.ten_lop}
                          <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>GV: {cls.gv}</div>
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <input id="nct_authandstudentmodals_input_45" name="nct_authandstudentmodals_input_45"
                            type="checkbox"
                            checked={Boolean(rowData.thamGia)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setResultFormMap(prev => ({
                                ...prev,
                                [cls.id]: {
                                  ...(prev[cls.id] || {}),
                                  thamGia: checked,
                                  diemCong: checked ? (prev[cls.id]?.diemCong || resultActTarget.diemCong) : 0
                                }
                              }));
                            }}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                          />
                        </td>
                        <td style={{ padding: '8px 10px' }}>
                          {resultActTarget.cachTinhDiem === 'ty_le' ? (() => {
                            const org = getLiveClassOrg ? getLiveClassOrg(cls.id) : { siSo: 45, soDoanVien: 45 };
                            const defaultDenom = (resultActTarget.mauSoTyLe === 'si_so') ? (org.siSo || 45) : (org.soDoanVien || org.siSo || 45);
                            const denom = (rowData.tongMauSo !== undefined && rowData.tongMauSo > 0) ? rowData.tongMauSo : defaultDenom;
                            const pct = rowData.tyLePhanTram !== undefined ? rowData.tyLePhanTram : (rowData.thamGia ? 100 : 0);
                            return (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
                                <input
                                  type="number"
                                  min="0"
                                  max={denom}
                                  placeholder="SL"
                                  title="Số lượng tham gia"
                                  value={rowData.soThamGia !== undefined ? rowData.soThamGia : ''}
                                  onChange={(e) => {
                                    const qty = Math.max(0, parseInt(e.target.value, 10) || 0);
                                    const calcPct = denom > 0 ? Math.min(100, Number(((qty / denom) * 100).toFixed(1))) : 0;
                                    const calcScore = Number(((resultActTarget.diemCong || 0) * (calcPct / 100)).toFixed(2));
                                    setResultFormMap(prev => ({
                                      ...prev,
                                      [cls.id]: {
                                        ...(prev[cls.id] || {}),
                                        thamGia: qty > 0,
                                        soThamGia: qty,
                                        tongMauSo: denom,
                                        tyLePhanTram: calcPct,
                                        diemCong: calcScore,
                                        ghiChu: `${qty}/${denom} (${calcPct}%)`
                                      }
                                    }));
                                  }}
                                  style={{ width: '48px', padding: '4px', borderRadius: '4px', border: '1px solid #cbd5e1', textAlign: 'center' }}
                                />
                                <span style={{ color: '#64748b', fontWeight: 'bold' }}>/</span>
                                <input
                                  type="number"
                                  min="1"
                                  max="100"
                                  placeholder="Mẫu"
                                  title="Mẫu số (ĐV/HS tại thời điểm diễn ra hoạt động) — có thể sửa trực tiếp"
                                  value={denom}
                                  onChange={(e) => {
                                    const newDenom = Math.max(1, parseInt(e.target.value, 10) || 1);
                                    const qty = rowData.soThamGia !== undefined ? rowData.soThamGia : 0;
                                    const calcPct = Math.min(100, Number(((qty / newDenom) * 100).toFixed(1)));
                                    const calcScore = Number(((resultActTarget.diemCong || 0) * (calcPct / 100)).toFixed(2));
                                    setResultFormMap(prev => ({
                                      ...prev,
                                      [cls.id]: {
                                        ...(prev[cls.id] || {}),
                                        tongMauSo: newDenom,
                                        tyLePhanTram: calcPct,
                                        diemCong: qty > 0 ? calcScore : (prev[cls.id]?.diemCong || 0),
                                        ghiChu: qty > 0 ? `${qty}/${newDenom} (${calcPct}%)` : (prev[cls.id]?.ghiChu || '')
                                      }
                                    }));
                                  }}
                                  style={{ width: '46px', padding: '4px', borderRadius: '4px', border: '1px solid #93c5fd', background: '#eff6ff', color: '#1d4ed8', fontWeight: 'bold', textAlign: 'center' }}
                                />
                                <span style={{ fontWeight: 'bold', color: '#005baa', marginLeft: '2px' }}>({pct}%)</span>
                              </div>
                            );
                          })() : (
                          <select id="nct_authandstudentmodals_select_46" name="nct_authandstudentmodals_select_46"
                            disabled={!rowData.thamGia}
                            value={rowData.giaiThuong || 'KhongGiai'}
                            onChange={(e) => {
                              const val = e.target.value;
                              let bonus = rowData.diemCong;
                              if (val === 'GiaiNhat') bonus = 2.5;
                              else if (val === 'GiaiNhi') bonus = 2.0;
                              else if (val === 'GiaiBa') bonus = 1.5;
                              else if (val === 'KhuyenKhich') bonus = 1.0;
                              else if (val === 'XuatSac') bonus = 3.0;
                              else if (val === 'PhongTrao') bonus = 1.0;
                              else if (val === 'KhongGiai') bonus = resultActTarget.diemCong;

                              setResultFormMap(prev => ({
                                ...prev,
                                [cls.id]: {
                                  ...(prev[cls.id] || {}),
                                  giaiThuong: val,
                                  diemCong: bonus
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', background: rowData.thamGia ? '#fff' : '#f8fafc' }}
                          >
                            <option value="KhongGiai">✓ Hoàn thành tham gia</option>
                            <option value="GiaiNhat">🥇 Giải Nhất</option>
                            <option value="GiaiNhi">🥈 Giải Nhì</option>
                            <option value="GiaiBa">🥉 Giải Ba</option>
                            <option value="KhuyenKhich">🎖️ Khuyến Khích</option>
                            <option value="PhongTrao">🏅 Giải Phong Trào</option>
                            <option value="XuatSac">⭐ Tập Thể Xuất Sắc</option>
                          </select>
                          )}
                        </td>
                        <td style={{ padding: '8px 10px' }}>
                          <input id="nct_authandstudentmodals_input_47" name="nct_authandstudentmodals_input_47"
                            type="number"
                            step="0.1"
                            disabled={!rowData.thamGia}
                            value={rowData.diemCong}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setResultFormMap(prev => ({
                                ...prev,
                                [cls.id]: {
                                  ...(prev[cls.id] || {}),
                                  diemCong: val
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 'bold', color: '#15803d', boxSizing: 'border-box' }}
                          />
                        </td>
                        <td style={{ padding: '8px 10px' }}>
                          <input id="nct_authandstudentmodals_input_48" name="nct_authandstudentmodals_input_48"
                            type="text"
                            disabled={!rowData.thamGia}
                            placeholder="Ghi chú giải thưởng..."
                            value={rowData.ghiChu || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setResultFormMap(prev => ({
                                ...prev,
                                [cls.id]: {
                                  ...(prev[cls.id] || {}),
                                  ghiChu: val
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {resultMsg && (
              <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#15803d', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', marginBottom: '14px' }}>
                {resultMsg}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowResultModal(false)}
                style={{ padding: '10px 16px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleSaveActivityResults}
                style={{ padding: '10px 24px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
              >
                💾 Lưu Kết Quả & Đồng Bộ Bảng Thi Đua ➜
              </button>
            </div>

          </div>
        </div>
      )}

      
            {/* MODAL CHỈNH SỬA THÔNG TIN CÂU LẠC BỘ */}
      {showEditClbInfoModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '520px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            <button type="button" onClick={() => setShowEditClbInfoModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '18px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              ✏️ CẬP NHẬT THÔNG TIN CÂU LẠC BỘ
            </h3>

            <form onSubmit={handleSaveClbInfo}>
              {/* Tải ảnh Logo trực tiếp từ máy tính hoặc dán URL */}
              <div style={{ marginBottom: '14px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '50%', border: '2px solid #0284c7', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', flexShrink: 0 }}>
                    <img src={editClbInfoForm.logo || '/logo-truong.png'} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={(e) => { e.currentTarget.src = '/logo-truong.png'; }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                      📁 Tải ảnh Logo từ máy tính / điện thoại:
                    </label>
                    <input id="nct_authandstudentmodals_input_49" name="nct_authandstudentmodals_input_49" type="file" accept="image/*" onChange={handleLogoFileUpload} style={{ fontSize: '12px' }} />
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Hỗ trợ file PNG, JPG, WebP (tự động chuyển Base64 an toàn)</div>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 'bold', marginBottom: '2px', color: '#64748b' }}>Hoặc dán đường dẫn ảnh trực tuyến (URL):</label>
                  <input id="nct_authandstudentmodals_input_50" name="nct_authandstudentmodals_input_50" type="text" placeholder="/logo-truong.png hoặc link ảnh online..." value={editClbInfoForm.logo} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, logo: e.target.value })} style={{ width: '100%', padding: '6px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Địa chỉ Fanpage chính thức của CLB (URL):</label>
                <input id="nct_authandstudentmodals_input_51" name="nct_authandstudentmodals_input_51" type="text" placeholder="Đường dẫn Fanpage..." value={editClbInfoForm.fanpage} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, fanpage: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Email liên hệ CLB:</label>
                  <input id="nct_authandstudentmodals_input_52" name="nct_authandstudentmodals_input_52" type="text" placeholder="Email liên hệ..." value={editClbInfoForm.email} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, email: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Hotline / Số điện thoại:</label>
                  <input id="nct_authandstudentmodals_input_53" name="nct_authandstudentmodals_input_53" type="tel" placeholder="Số hotline liên hệ..." value={editClbInfoForm.sdt} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, sdt: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              {/* ĐỊA ĐIỂM SINH HOẠT CỐ ĐỊNH / MẶC ĐỊNH */}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#166534' }}>
                  📍 Địa điểm sinh hoạt cố định / mặc định của CLB: *
                </label>
                <input id="nct_authandstudentmodals_input_54" name="nct_authandstudentmodals_input_54"
                  type="text"
                  required
                  placeholder="Ví dụ: Phòng đa năng Khu B, Sân bóng rổ, Sân cờ, Phòng Tin học 1..."
                  value={editClbInfoForm.diaDiemMacDinh || ''}
                  onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, diaDiemMacDinh: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #86efac', fontSize: '13px', boxSizing: 'border-box', background: '#f0fdf4', fontWeight: 'bold', color: '#15803d' }}
                />
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  Địa điểm này sẽ tự động điền sẵn khi CLB mở form đăng ký lịch sinh hoạt tuần mới.
                </div>
              </div>

              {/* KHAI BÁO GIÁO VIÊN HƯỚNG DẪN / CỐ VẤN ĐỒNG HÀNH */}
              <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '14px' }}>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e40af', marginBottom: '8px' }}>
                  👨‍🏫 THÔNG TIN THẦY CÔ GIÁO VIÊN HƯỚNG DẪN / ĐỒNG HÀNH:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px', marginBottom: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Họ và tên Giáo viên hướng dẫn:</label>
                    <input id="nct_authandstudentmodals_input_55" name="nct_authandstudentmodals_input_55" type="text" placeholder="Ví dụ: Cô Trần Thị Lan Anh" value={editClbInfoForm.gvHuongDan} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, gvHuongDan: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Tổ chuyên môn:</label>
                    <input id="nct_authandstudentmodals_input_56" name="nct_authandstudentmodals_input_56" type="text" placeholder="Ví dụ: Tổ Tiếng Anh" value={editClbInfoForm.toChuyenMon} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, toChuyenMon: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>SĐT/Zalo GV hướng dẫn:</label>
                    <input id="nct_authandstudentmodals_input_57" name="nct_authandstudentmodals_input_57" type="tel" placeholder="Số điện thoại..." value={editClbInfoForm.sdtGv} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, sdtGv: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Email GV hướng dẫn:</label>
                    <input id="nct_authandstudentmodals_input_58" name="nct_authandstudentmodals_input_58" type="email" placeholder="Email giáo viên..." value={editClbInfoForm.emailGv} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, emailGv: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tôn chỉ, mục tiêu & Giới thiệu hoạt động:</label>
                <textarea id="nct_authandstudentmodals_textarea_59" name="nct_authandstudentmodals_textarea_59" rows="3" placeholder="Mô tả mục tiêu, định hướng và hoạt động chuyên môn của CLB..." value={editClbInfoForm.moTa} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, moTa: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowEditClbInfoModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#0284c7', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Lưu Thay Đổi Thông Tin CLB ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL THÊM THÀNH VIÊN CLB */}

    </>
  );
}
