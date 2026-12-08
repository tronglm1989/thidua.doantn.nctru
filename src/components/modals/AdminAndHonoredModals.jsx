import React, { useState } from 'react';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { DEFAULT_DIALOGUE_TOPICS, HONORED_CATEGORIES } from '../../data/criteriaAndYears';

const toIsoDateInput = (raw) => {
  if (!raw) return '';
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return '';
};
const formatStudentPickLabel = (s) => {
  const parts = [];
  if (s.ngaySinh) parts.push(s.ngaySinh);
  if (s.maHs) parts.push(`Mã: ${s.maHs}`);
  return parts.length > 0 ? `${s.hoTen} (${parts.join(' • ')})` : s.hoTen;
};

export default function AdminAndHonoredModals({ ctx }) {
  const {
    activeClubTarget, clbMembers, currentClass, masterStudents, delegateRegList, dialogueEventForm, dialoguePeriodFilter, dissolveClbTarget, dissolveKeepPoints, dissolveReason, editClbMetaForm, handleAddBcnMember, handleAuditHs3totSubmit, handleConfirmDissolveClb, handleCreateBchAccount, handleCreateClbSubmit, handleDownloadDelegateTemplate, handleNominateHs3totSubmit, handleSaveClbMeta, handleSaveDelegates, handleSaveDialogueEventConfig, handleSubmitDialogue, handleSubmitHonoredStudent, handleUploadDelegateCsv, honoredConfig = { maxPerClassPerMonth: 1 }, honoredStudents = [], honoredForm, honoredMsg, hs3totAuditForm, hs3totNominateForm, newBchForm, newBcnForm, newClbForm, newDialogueForm, selectedAcademicYear, selectedHs3totTarget, setDelegateRegList, setDialogueEventForm, setDissolveKeepPoints, setDissolveReason, setEditClbMetaForm, setHonoredForm, setHs3totAuditForm, setHs3totNominateForm, setNewBchForm, setNewBcnForm, setNewClbForm, setNewDialogueForm, setShowAddBcnModal, setShowConfigDialogueEventModal, setShowCreateBchModal, setShowCreateClbModal, setShowDelegateRegModal, setShowDissolveClbModal, setShowEditClbMetaModal, setShowHonoredModal, setShowHs3totAuditModal, setShowHs3totModal, setShowNewDialogueModal, showAddBcnModal, showConfigDialogueEventModal, showCreateBchModal, showCreateClbModal, showDelegateRegModal, showDissolveClbModal, showEditClbMetaModal, showHonoredModal, showHs3totAuditModal, showHs3totModal, showNewDialogueModal, showRolloverModal, setShowRolloverModal, handleExecuteAcademicYearRollover, userRole
  } = ctx;
  const [delPickSearch, setDelPickSearch] = useState('');
  const [delPickIds, setDelPickIds] = useState([]);

  return (
    <>
      {showEditClbMetaModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowEditClbMetaModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>✏️ ĐỔI TÊN / LĨNH VỰC CÂU LẠC BỘ</h3>
            <p style={{ margin: '0 0 14px', fontSize: '12.5px', color: '#64748b' }}>
              Giữ nguyên mã định danh, toàn bộ danh sách thành viên, lịch sinh hoạt và điểm thưởng VI.4 của các lớp.
            </p>
            <form onSubmit={handleSaveClbMeta}>
              <div style={{ marginBottom: '12px', background: '#f8fafc', padding: '9px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>Tên hiện tại: </span>
                <strong style={{ color: '#005baa' }}>{editClbMetaForm.tenCu}</strong>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tên CLB mới: *</label>
                  <input id="nct_adminandhonoredmodals_input_1" name="nct_adminandhonoredmodals_input_1"
                    type="text"
                    required
                    value={editClbMetaForm.tenMoi}
                    onChange={(e) => setEditClbMetaForm({ ...editClbMetaForm, tenMoi: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #0284c7', fontSize: '13px', fontWeight: 'bold', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Mã viết tắt:</label>
                  <input id="nct_adminandhonoredmodals_input_2" name="nct_adminandhonoredmodals_input_2"
                    type="text"
                    value={editClbMetaForm.ma}
                    onChange={(e) => setEditClbMetaForm({ ...editClbMetaForm, ma: e.target.value.toUpperCase() })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 'bold', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Lĩnh vực hoạt động:</label>
                <select id="nct_adminandhonoredmodals_select_3" name="nct_adminandhonoredmodals_select_3"
                  value={editClbMetaForm.linhVuc}
                  onChange={(e) => setEditClbMetaForm({ ...editClbMetaForm, linhVuc: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                >
                  <option value="Ngoại ngữ & Học thuật">Ngoại ngữ & Học thuật</option>
                  <option value="Kỹ năng & Xã hội">Kỹ năng & Xã hội</option>
                  <option value="Ngoại ngữ & Văn hóa">Ngoại ngữ & Văn hóa</option>
                  <option value="Công nghệ & STEM">Công nghệ & STEM</option>
                  <option value="Sáng tạo & KHKT">Sáng tạo & KHKT</option>
                  <option value="Công nghệ & Lập trình">Công nghệ & Lập trình</option>
                  <option value="Văn nghệ & Vũ đạo">Văn nghệ & Vũ đạo</option>
                  <option value="Thể dục Thể thao">Thể dục Thể thao</option>
                  <option value="Thể thao trí tuệ">Thể thao trí tuệ</option>
                  <option value="Nghệ thuật & Cổ động">Nghệ thuật & Cổ động</option>
                  <option value="Báo chí & Đa phương tiện">Báo chí & Đa phương tiện</option>
                  <option value="Phát thanh & Báo chí">Phát thanh & Báo chí</option>
                  <option value="Văn hóa đọc & Tri thức">Văn hóa đọc & Tri thức</option>
                </select>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Lý do / Quyết định đổi tên:</label>
                <input id="nct_adminandhonoredmodals_input_4" name="nct_adminandhonoredmodals_input_4"
                  type="text"
                  placeholder="VD: Đổi tên theo đề xuất BCN được Đoàn trường phê duyệt..."
                  value={editClbMetaForm.lyDo}
                  onChange={(e) => setEditClbMetaForm({ ...editClbMetaForm, lyDo: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowEditClbMetaModal(false)} style={{ flex: 1, padding: '9px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" style={{ flex: 2, padding: '9px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Lưu Tên Mới ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL GIẢI THỂ / NGƯNG HOẠT ĐỘNG CÂU LẠC BỘ */}
      {showDissolveClbModal && dissolveClbTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowDissolveClbModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            <h3 style={{ margin: '0 0 6px', color: '#b45309', fontSize: '18px' }}>⏸️ GIẢI THỂ / NGƯNG HOẠT ĐỘNG CLB</h3>
            <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#475569' }}>
              Câu lạc bộ: <strong style={{ color: '#005baa' }}>{dissolveClbTarget.ten}</strong>
            </p>
            <form onSubmit={handleConfirmDissolveClb}>
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '12px', marginBottom: '14px', fontSize: '12.5px', color: '#92400e', lineHeight: 1.5 }}>
                Tài khoản Ban Chủ nhiệm CLB này sẽ bị <strong>khóa đăng nhập</strong> và ẩn khỏi danh sách CLB đang hoạt động. Hồ sơ cũ vẫn được lưu lại để đối soát.
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '8px', color: '#334155' }}>Xử lý điểm cộng Mục VI.4 của thành viên CLB này:</label>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '8px', cursor: 'pointer', fontSize: '13px' }}>
                  <input
                    type="radio"
                    name="dissolvePoints"
                    checked={dissolveKeepPoints === true}
                    onChange={() => setDissolveKeepPoints(true)}
                  />
                  <span><strong>Bảo lưu điểm Mục VI.4</strong> đã tích lũy trước thời điểm giải thể</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                  <input
                    type="radio"
                    name="dissolvePoints"
                    checked={dissolveKeepPoints === false}
                    onChange={() => setDissolveKeepPoints(false)}
                  />
                  <span><strong>Gỡ tính điểm Mục VI.4</strong> (ngừng cộng điểm cho các lớp từ CLB này)</span>
                </label>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Lý do giải thể / ngưng hoạt động:</label>
                <input id="nct_adminandhonoredmodals_input_5" name="nct_adminandhonoredmodals_input_5"
                  type="text"
                  placeholder="VD: Giải thể từ HK2 do không đủ thành viên duy trì..."
                  value={dissolveReason}
                  onChange={(e) => setDissolveReason(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowDissolveClbModal(false)} style={{ flex: 1, padding: '9px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" style={{ flex: 2, padding: '9px', background: '#d97706', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Xác Nhận Giải Thể ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CẤP TÀI KHOẢN CÂU LẠC BỘ MỚI (DÀNH CHO ADMIN) */}
      {showCreateClbModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowCreateClbModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              <span style={{ fontSize: '24px' }}>🎪</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  CẤP TÀI KHOẢN CÂU LẠC BỘ MỚI
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Khởi tạo tài khoản quản trị cho Ban Chủ nhiệm CLB trường THPT Nguyễn Công Trứ
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateClbSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tên Câu lạc bộ: *
                  </label>
                  <input id="nct_adminandhonoredmodals_input_6" name="nct_adminandhonoredmodals_input_6"
                    type="text"
                    required
                    placeholder="Ví dụ: Nhiếp ảnh & Media, KHTN..."
                    value={newClbForm.ten}
                    onChange={(e) => {
                      const val = e.target.value;
                      const genMa = val.split(' ').map(w => w[0]).join('').toUpperCase();
                      setNewClbForm({ 
                        ...newClbForm, 
                        ten: val,
                        ma: newClbForm.ma || genMa,
                        username: newClbForm.username || `clb.${genMa.toLowerCase()}`,
                        matKhau: newClbForm.matKhau || `NCT@${genMa.toLowerCase()}`
                      });
                    }}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Mã CLB viết tắt: *
                  </label>
                  <input id="nct_adminandhonoredmodals_input_7" name="nct_adminandhonoredmodals_input_7"
                    type="text"
                    required
                    placeholder="VD: MEDIA"
                    value={newClbForm.ma}
                    onChange={(e) => setNewClbForm({ ...newClbForm, ma: e.target.value.toUpperCase() })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#005baa' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Lĩnh vực hoạt động: *
                </label>
                <select id="nct_adminandhonoredmodals_select_8" name="nct_adminandhonoredmodals_select_8"
                  value={newClbForm.linhVuc}
                  onChange={(e) => setNewClbForm({ ...newClbForm, linhVuc: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                >
                  <option value="Ngoại ngữ & Học thuật">Ngoại ngữ & Học thuật</option>
                  <option value="Kỹ năng & Xã hội">Kỹ năng & Xã hội</option>
                  <option value="Ngoại ngữ & Văn hóa">Ngoại ngữ & Văn hóa</option>
                  <option value="Công nghệ & STEM">Công nghệ & STEM</option>
                  <option value="Sáng tạo & KHKT">Sáng tạo & KHKT</option>
                  <option value="Công nghệ & Lập trình">Công nghệ & Lập trình</option>
                  <option value="Văn nghệ & Vũ đạo">Văn nghệ & Vũ đạo</option>
                  <option value="Thể dục Thể thao">Thể dục Thể thao</option>
                  <option value="Thể thao trí tuệ">Thể thao trí tuệ</option>
                  <option value="Nghệ thuật & Cổ động">Nghệ thuật & Cổ động</option>
                  <option value="Báo chí & Đa phương tiện">Báo chí & Đa phương tiện</option>
                  <option value="Phát thanh & Báo chí">Phát thanh & Báo chí</option>
                  <option value="Sân khấu & Nghệ thuật">Sân khấu & Nghệ thuật</option>
                  <option value="Văn nghệ & Âm nhạc">Văn nghệ & Âm nhạc</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tên đăng nhập (Username): *
                  </label>
                  <input id="nct_adminandhonoredmodals_input_9" name="nct_adminandhonoredmodals_input_9"
                    type="text"
                    required
                    placeholder="VD: clb.media"
                    value={newClbForm.username}
                    onChange={(e) => setNewClbForm({ ...newClbForm, username: e.target.value.toLowerCase() })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Mật khẩu khởi tạo: *
                  </label>
                  <input id="nct_adminandhonoredmodals_input_10" name="nct_adminandhonoredmodals_input_10"
                    type="text"
                    required
                    placeholder="VD: NCT@media"
                    value={newClbForm.matKhau}
                    onChange={(e) => setNewClbForm({ ...newClbForm, matKhau: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Họ tên Chủ nhiệm CLB:
                  </label>
                  <input id="nct_adminandhonoredmodals_input_11" name="nct_adminandhonoredmodals_input_11"
                    type="text"
                    placeholder="Họ tên học sinh phụ trách..."
                    value={newClbForm.chuNhiem}
                    onChange={(e) => setNewClbForm({ ...newClbForm, chuNhiem: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Số điện thoại / Zalo BCN:
                  </label>
                  <input id="nct_adminandhonoredmodals_input_12" name="nct_adminandhonoredmodals_input_12"
                    type="tel"
                    placeholder="VD: 0901234567"
                    value={newClbForm.sdt}
                    onChange={(e) => setNewClbForm({ ...newClbForm, sdt: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Giáo viên hướng dẫn / Cố vấn:
                  </label>
                  <input id="nct_adminandhonoredmodals_input_13" name="nct_adminandhonoredmodals_input_13"
                    type="text"
                    placeholder="Tên thầy/cô hướng dẫn..."
                    value={newClbForm.gvHuongDan}
                    onChange={(e) => setNewClbForm({ ...newClbForm, gvHuongDan: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tổ chuyên môn đồng hành:
                  </label>
                  <input id="nct_adminandhonoredmodals_input_14" name="nct_adminandhonoredmodals_input_14"
                    type="text"
                    placeholder="VD: Tổ Ngoại ngữ, Đoàn trường..."
                    value={newClbForm.toChuyenMon}
                    onChange={(e) => setNewClbForm({ ...newClbForm, toChuyenMon: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#166534' }}>
                  📍 Địa điểm sinh hoạt mặc định của CLB:
                </label>
                <input id="nct_adminandhonoredmodals_input_15" name="nct_adminandhonoredmodals_input_15"
                  type="text"
                  placeholder="VD: Phòng đa năng Khu B, Sân bóng rổ, Phòng Tin học 1..."
                  value={newClbForm.diaDiemMacDinh}
                  onChange={(e) => setNewClbForm({ ...newClbForm, diaDiemMacDinh: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #86efac', fontSize: '13px', boxSizing: 'border-box', background: '#f0fdf4' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Mô tả / Tôn chỉ hoạt động:
                </label>
                <textarea id="nct_adminandhonoredmodals_textarea_16" name="nct_adminandhonoredmodals_textarea_16"
                  rows="2"
                  placeholder="Mục tiêu chuyên môn, định hướng rèn luyện của CLB..."
                  value={newClbForm.moTa}
                  onChange={(e) => setNewClbForm({ ...newClbForm, moTa: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowCreateClbModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#0284c7', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Cấp Tài Khoản CLB ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL TẠO TÀI KHOẢN CÁN BỘ BAN CHẤP HÀNH MỚI (DÀNH CHO TRỢ LÝ THANH NIÊN) */}
      {/* ========================================================================= */}
      {showCreateBchModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowCreateBchModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#16a34a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                👤
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#166534', fontSize: '18px' }}>
                  TẠO TÀI KHOẢN CÁN BỘ / BAN CHẤP HÀNH MỚI
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Thẩm quyền Trợ lý thanh niên: Thiết lập tài khoản và phân quyền quản lý
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateBchAccount}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Họ và tên cán bộ: *
                </label>
                <input id="nct_adminandhonoredmodals_input_17" name="nct_adminandhonoredmodals_input_17"
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={newBchForm.hoTen}
                  onChange={(e) => setNewBchForm({ ...newBchForm, hoTen: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Chức vụ: *
                  </label>
                  <input id="nct_adminandhonoredmodals_input_18" name="nct_adminandhonoredmodals_input_18"
                    type="text"
                    required
                    placeholder="Ví dụ: Ủy viên BCH Đoàn trường"
                    value={newBchForm.chucVu}
                    onChange={(e) => setNewBchForm({ ...newBchForm, chucVu: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Phân cấp vai trò: *
                  </label>
                  <select id="nct_adminandhonoredmodals_select_19" name="nct_adminandhonoredmodals_select_19"
                    value={newBchForm.vaiTro}
                    onChange={(e) => setNewBchForm({ ...newBchForm, vaiTro: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="bch_lop">Cán bộ phụ trách Chi đoàn theo Khối</option>
                    <option value="thuong_truc_doan">Thường trực Đoàn trường (Toàn trường)</option>
                    <option value="bch_clb">Cán bộ chuyên trách 20 Câu Lạc Bộ</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tên đăng nhập (Username): *
                  </label>
                  <input id="nct_adminandhonoredmodals_input_20" name="nct_adminandhonoredmodals_input_20"
                    type="text"
                    required
                    placeholder="Ví dụ: bch.vanan"
                    value={newBchForm.username}
                    onChange={(e) => setNewBchForm({ ...newBchForm, username: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Mật khẩu cấp phát: *
                  </label>
                  <input id="nct_adminandhonoredmodals_input_21" name="nct_adminandhonoredmodals_input_21"
                    type="text"
                    required
                    placeholder="Ví dụ: NCT@vanan2026"
                    value={newBchForm.matKhau}
                    onChange={(e) => setNewBchForm({ ...newBchForm, matKhau: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {newBchForm.vaiTro === 'bch_lop' && (
                <div style={{ marginBottom: '14px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#005baa' }}>
                    Chọn danh sách lớp phụ trách thẩm định:
                  </label>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <button type="button" onClick={() => setNewBchForm({ ...newBchForm, cacLop: ['10A1', '10A2', '10A3', '10A4', '10B5'] })} style={{ padding: '4px 8px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>Gán cụm 10A1-10B5</button>
                    <button type="button" onClick={() => setNewBchForm({ ...newBchForm, cacLop: ['11A1', '11A2', '11A3', '11A4', '11A5'] })} style={{ padding: '4px 8px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>Gán cụm 11A1-11A5</button>
                    <button type="button" onClick={() => setNewBchForm({ ...newBchForm, cacLop: ['12A1', '12A2', '12A3', '12A4', '12A5'] })} style={{ padding: '4px 8px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>Gán cụm 12A1-12A5</button>
                  </div>
                  <input id="nct_adminandhonoredmodals_input_22" name="nct_adminandhonoredmodals_input_22"
                    type="text"
                    placeholder="Nhập mã các lớp cách nhau bằng dấu phẩy, ví dụ: 10A1, 10A2, 10A3..."
                    value={(newBchForm.cacLop || []).join(', ')}
                    onChange={(e) => setNewBchForm({ ...newBchForm, cacLop: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowCreateBchModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Khởi Tạo Tài Khoản ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}


      {showAddBcnModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowAddBcnModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '18px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              ➕ BỔ NHIỆM BAN CHỦ NHIỆM CÂU LẠC BỘ
            </h3>

            <div style={{ fontSize: '12px', color: '#0369a1', background: '#eff6ff', padding: '8px 12px', borderRadius: '6px', marginBottom: '14px', border: '1px solid #bfdbfe' }}>
              🔒 <strong>Quy định nhân sự:</strong> Thành viên được bổ nhiệm vào Ban Chủ nhiệm bắt buộc phải thuộc danh sách thành viên hiện có của CLB.
            </div>

            <form onSubmit={handleAddBcnMember}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Chọn thành viên trong CLB để bổ nhiệm: *
                </label>
                {clbMembers.filter(m => String(m.clbId) === String(activeClubTarget.id)).length === 0 ? (
                  <div style={{ color: '#b91c1c', fontSize: '12px', padding: '8px', background: '#fef2f2', borderRadius: '6px' }}>
                    ⚠️ CLB chưa có thành viên nào! Vui lòng thêm học sinh vào danh sách thành viên CLB trước khi bổ nhiệm vào Ban Chủ nhiệm.
                  </div>
                ) : (
                  <select id="nct_adminandhonoredmodals_select_23" name="nct_adminandhonoredmodals_select_23"
                    value={newBcnForm.hoTen}
                    onChange={(e) => {
                      const selectedMem = clbMembers.find(m => String(m.clbId) === String(activeClubTarget.id) && m.hoTen === e.target.value);
                      setNewBcnForm({
                        ...newBcnForm,
                        hoTen: e.target.value,
                        lop: selectedMem ? selectedMem.tenLop : newBcnForm.lop
                      });
                    }}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="">-- Chọn thành viên CLB --</option>
                    {clbMembers.filter(m => String(m.clbId) === String(activeClubTarget.id)).map(m => (
                      <option key={m.id} value={m.hoTen}>{m.hoTen} — Chi đoàn {m.tenLop}</option>
                    ))}
                  </select>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chức danh đảm nhiệm: *</label>
                  <select id="nct_adminandhonoredmodals_select_24" name="nct_adminandhonoredmodals_select_24"
                    value={newBcnForm.chucVu}
                    onChange={(e) => setNewBcnForm({ ...newBcnForm, chucVu: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="Chủ nhiệm">Chủ nhiệm</option>
                    <option value="Phó Chủ nhiệm">Phó Chủ nhiệm</option>
                    <option value="Trưởng Ban">Trưởng Ban</option>
                    <option value="Phó Trưởng Ban">Phó Trưởng Ban</option>
                    <option value="Thành viên">Thành viên</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chi đoàn lớp:</label>
                  <input id="nct_adminandhonoredmodals_input_25" name="nct_adminandhonoredmodals_input_25" type="text" readOnly value={newBcnForm.lop || 'Theo thành viên đã chọn'} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#f8fafc', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Ban / Bộ phận phụ trách (Tùy chọn — tự gõ):
                </label>
                <input id="nct_adminandhonoredmodals_input_26" name="nct_adminandhonoredmodals_input_26"
                  type="text"
                  placeholder="VD: Truyền thông, Chuyên môn, Hậu cần, Sự kiện..."
                  value={newBcnForm.banPhuTrach || ''}
                  onChange={(e) => setNewBcnForm({ ...newBcnForm, banPhuTrach: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
                {(newBcnForm.banPhuTrach || '').trim() && (
                  <div style={{ fontSize: '11.5px', color: '#0284c7', marginTop: '4px' }}>
                    Chức danh hiển thị: <strong>{newBcnForm.chucVu} — {newBcnForm.banPhuTrach.trim()}</strong>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số điện thoại (Zalo):</label>
                  <input id="nct_adminandhonoredmodals_input_27" name="nct_adminandhonoredmodals_input_27" type="text" placeholder="0901234567" value={newBcnForm.sdt} onChange={(e) => setNewBcnForm({ ...newBcnForm, sdt: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Email liên hệ:</label>
                  <input id="nct_adminandhonoredmodals_input_28" name="nct_adminandhonoredmodals_input_28" type="email" placeholder="bcn.clb@gmail.com" value={newBcnForm.email} onChange={(e) => setNewBcnForm({ ...newBcnForm, email: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowAddBcnModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" disabled={clbMembers.filter(m => String(m.clbId) === String(activeClubTarget.id)).length === 0} style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Lưu Bổ Nhiệm ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL CẤU HÌNH ĐỢT ĐỐI THOẠI TRỰC TIẾP (DÀNH CHO ADMIN) */}
      {/* ========================================================================= */}
      {showConfigDialogueEventModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowConfigDialogueEventModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#005baa', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                ⚙️
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  THIẾT LẬP KẾ HOẠCH ĐỐI THOẠI TRỰC TIẾP ({dialogueEventForm.dot === 'HK1' ? 'HỌC KỲ I' : 'HỌC KỲ II'})
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Linh hoạt quản lý trạng thái mở/khóa nhận ý kiến, chỉ tiêu đại biểu và lịch trình tổ chức
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveDialogueEventConfig}>
              {/* PHẦN 1: CÔNG TẮC TRẠNG THÁI MỞ / KHÓA NHẬN Ý KIẾN */}
              <div style={{ marginBottom: '16px', background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1.5px solid #cbd5e1' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '8px', color: '#005baa' }}>
                  1. Trạng thái đợt đối thoại (Công tắc mở/khóa tiếp nhận):
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', border: dialogueEventForm.trangThai === 'chua_mo' ? '2px solid #eab308' : '1px solid #e2e8f0', background: dialogueEventForm.trangThai === 'chua_mo' ? '#fefce8' : '#fff', cursor: 'pointer' }}>
                    <input type="radio" name="eventStatus" value="chua_mo" checked={dialogueEventForm.trangThai === 'chua_mo'} onChange={() => setDialogueEventForm(prev => ({ ...prev, trangThai: 'chua_mo' }))} />
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '12.5px', color: '#a16207' }}>🟡 Chưa mở / Đang lập KH</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Chi đoàn chưa gửi ý kiến đợt này</div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', border: dialogueEventForm.trangThai === 'dang_mo' ? '2px solid #16a34a' : '1px solid #e2e8f0', background: dialogueEventForm.trangThai === 'dang_mo' ? '#f0fdf4' : '#fff', cursor: 'pointer' }}>
                    <input type="radio" name="eventStatus" value="dang_mo" checked={dialogueEventForm.trangThai === 'dang_mo'} onChange={() => setDialogueEventForm(prev => ({ ...prev, trangThai: 'dang_mo' }))} />
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '12.5px', color: '#15803d' }}>🟢 Đang mở nhận ý kiến</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Cho phép 58 lớp nộp ý kiến & cử ĐB</div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', border: dialogueEventForm.trangThai === 'da_khoa' ? '2px solid #ef4444' : '1px solid #e2e8f0', background: dialogueEventForm.trangThai === 'da_khoa' ? '#fef2f2' : '#fff', cursor: 'pointer' }}>
                    <input type="radio" name="eventStatus" value="da_khoa" checked={dialogueEventForm.trangThai === 'da_khoa'} onChange={() => setDialogueEventForm(prev => ({ ...prev, trangThai: 'da_khoa' }))} />
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '12.5px', color: '#b91c1c' }}>🔴 Đã khóa sổ nhận ý kiến</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Dừng nhận để tổng hợp báo cáo BGH</div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', border: dialogueEventForm.trangThai === 'da_dien_ra' ? '2px solid #64748b' : '1px solid #e2e8f0', background: dialogueEventForm.trangThai === 'da_dien_ra' ? '#f1f5f9' : '#fff', cursor: 'pointer' }}>
                    <input type="radio" name="eventStatus" value="da_dien_ra" checked={dialogueEventForm.trangThai === 'da_dien_ra'} onChange={() => setDialogueEventForm(prev => ({ ...prev, trangThai: 'da_dien_ra' }))} />
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '12.5px', color: '#475569' }}>⚪ Đã hoàn tất hội nghị</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Lưu trữ dữ liệu đối thoại</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* TÊN SỰ KIỆN */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Tên sự kiện đối thoại chính thức:
                </label>
                <input id="nct_adminandhonoredmodals_input_29" name="nct_adminandhonoredmodals_input_29"
                  type="text"
                  value={dialogueEventForm.ten || ''}
                  onChange={(e) => setDialogueEventForm(prev => ({ ...prev, ten: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {/* PHẦN 2: THIẾT LẬP LỊCH TRÌNH LINH HOẠT (KHÔNG BẮT BUỘC NHẬP TAY) */}
              <div style={{ marginBottom: '14px', background: '#fff', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold', color: '#1e293b', fontSize: '13px', marginBottom: '8px' }}>
                  <input id="nct_adminandhonoredmodals_input_30" name="nct_adminandhonoredmodals_input_30"
                    type="checkbox"
                    checked={Boolean(dialogueEventForm.coLichChinhThuc)}
                    onChange={(e) => setDialogueEventForm(prev => ({ ...prev, coLichChinhThuc: e.target.checked }))}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <span>🗓️ Đã có ngày giờ tổ chức và hạn chót cụ thể (Tích chọn để thiết lập)</span>
                </label>

                {!dialogueEventForm.coLichChinhThuc ? (
                  <div style={{ fontSize: '12px', color: '#64748b', background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', border: '1px dashed #cbd5e1' }}>
                    ℹ️ Chưa có kế hoạch cụ thể: Hệ thống sẽ tự động hiển thị trạng thái <em>"Chưa có lịch chính thức (Sẽ thông báo khi ban hành kế hoạch)"</em> trên giao diện học sinh. Admin không bắt buộc phải nhập gì thêm!
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px', marginTop: '12px' }}>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#005baa' }}>
                        🗓️ 1. Chọn ngày giờ diễn ra hội nghị:
                      </label>
                      <input id="nct_adminandhonoredmodals_input_31" name="nct_adminandhonoredmodals_input_31"
                        type="datetime-local"
                        value={dialogueEventForm.thoiGianRaw || ''}
                        onChange={(e) => {
                          const rawVal = e.target.value;
                          let formatted = '';
                          if (rawVal) {
                            const d = new Date(rawVal);
                            if (!isNaN(d.getTime())) {
                              const daysOfWeek = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
                              const thu = daysOfWeek[d.getDay()];
                              const gio = String(d.getHours()).padStart(2, '0');
                              const phut = String(d.getMinutes()).padStart(2, '0');
                              const ngay = String(d.getDate()).padStart(2, '0');
                              const thang = String(d.getMonth() + 1).padStart(2, '0');
                              const nam = d.getFullYear();
                              formatted = `${gio}:${phut} ${thu}, ngày ${ngay}/${thang}/${nam}`;
                            }
                          }
                          setDialogueEventForm(prev => ({
                            ...prev,
                            thoiGianRaw: rawVal,
                            thoiGian: formatted || rawVal
                          }));
                        }}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #0284c7', fontSize: '13px', background: '#fff', boxSizing: 'border-box', cursor: 'pointer' }}
                      />
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px', lineHeight: 1.4 }}>
                        Hiển thị văn bản: <strong style={{ color: '#005baa' }}>{dialogueEventForm.thoiGian || '(Chưa chọn trên lịch)'}</strong>
                      </div>
                    </div>

                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#b91c1c' }}>
                        ⏳ 2. Chọn hạn chót nộp ý kiến & cử đại biểu:
                      </label>
                      <input id="nct_adminandhonoredmodals_input_32" name="nct_adminandhonoredmodals_input_32"
                        type="datetime-local"
                        value={dialogueEventForm.hanChotRaw || ''}
                        onChange={(e) => {
                          const rawVal = e.target.value;
                          let formatted = '';
                          if (rawVal) {
                            const d = new Date(rawVal);
                            if (!isNaN(d.getTime())) {
                              const daysOfWeek = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
                              const thu = daysOfWeek[d.getDay()];
                              const gio = String(d.getHours()).padStart(2, '0');
                              const phut = String(d.getMinutes()).padStart(2, '0');
                              const ngay = String(d.getDate()).padStart(2, '0');
                              const thang = String(d.getMonth() + 1).padStart(2, '0');
                              const nam = d.getFullYear();
                              formatted = `${gio}:${phut} ${thu}, ngày ${ngay}/${thang}/${nam}`;
                            }
                          }
                          setDialogueEventForm(prev => ({
                            ...prev,
                            hanChotRaw: rawVal,
                            hanChot: formatted || rawVal
                          }));
                        }}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #ef4444', fontSize: '13px', background: '#fff', boxSizing: 'border-box', cursor: 'pointer' }}
                      />
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px', lineHeight: 1.4 }}>
                        Hiển thị văn bản: <strong style={{ color: '#b91c1c' }}>{dialogueEventForm.hanChot || '(Chưa chọn trên lịch)'}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* PHẦN 3: ĐỊA ĐIỂM, THÀNH PHẦN & CHỈ TIÊU ĐẠI BIỂU */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Địa điểm tổ chức:
                  </label>
                  <input id="nct_adminandhonoredmodals_input_33" name="nct_adminandhonoredmodals_input_33"
                    type="text"
                    value={dialogueEventForm.diaDiem || ''}
                    onChange={(e) => setDialogueEventForm(prev => ({ ...prev, diaDiem: e.target.value }))}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Số lượng đại biểu mỗi lớp:
                  </label>
                  <input id="nct_adminandhonoredmodals_input_34" name="nct_adminandhonoredmodals_input_34"
                    type="number"
                    min="1"
                    max="10"
                    value={dialogueEventForm.soDaiBieuMoiLop || 2}
                    onChange={(e) => setDialogueEventForm(prev => ({ ...prev, soDaiBieuMoiLop: e.target.value }))}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Thành phần chủ trì đối thoại:
                </label>
                <input id="nct_adminandhonoredmodals_input_35" name="nct_adminandhonoredmodals_input_35"
                  type="text"
                  value={dialogueEventForm.thanhPhan || ''}
                  onChange={(e) => setDialogueEventForm(prev => ({ ...prev, thanhPhan: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Nội dung trọng tâm & Lưu ý cho các Chi đoàn (Tùy chọn):
                </label>
                <textarea id="nct_adminandhonoredmodals_textarea_36" name="nct_adminandhonoredmodals_textarea_36"
                  rows="2"
                  placeholder="Ghi chú định hướng thảo luận cho các Chi đoàn..."
                  value={dialogueEventForm.ghiChu || ''}
                  onChange={(e) => setDialogueEventForm(prev => ({ ...prev, ghiChu: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowConfigDialogueEventModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}>Lưu & Áp Dụng Cấu Hình ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDelegateRegModal && currentClass && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowDelegateRegModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#16a34a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                📋
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#166534', fontSize: '18px' }}>
                  XÁC NHẬN THAM GIA & CỬ ĐẠI BIỂU ĐỐI THOẠI TRỰC TIẾP
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Chi đoàn <strong>{currentClass.ten_lop}</strong> — Đợt đối thoại: {dialoguePeriodFilter === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'}
                </div>
              </div>
            </div>

            {/* Khung chọn nhanh đại biểu từ Danh sách học sinh của lớp */}
            {(() => {
              const clsStudents = (masterStudents || []).filter(s => currentClass && String(s.lopId) === String(currentClass.id));
              if (clsStudents.length === 0) return null;
              const filteredCls = clsStudents.filter(s => !delPickSearch.trim() || s.hoTen.toLowerCase().includes(delPickSearch.trim().toLowerCase()));
              return (
                <div style={{ background: '#f0fdf4', padding: '12px 14px', borderRadius: '8px', border: '1px solid #86efac', marginBottom: '16px' }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#166534', marginBottom: '8px' }}>
                    ☑️ CHỌN NHANH ĐẠI BIỂU TỪ DANH SÁCH LỚP {currentClass.ten_lop} ({clsStudents.length} HS):
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      placeholder="🔍 Tìm tên học sinh..."
                      value={delPickSearch}
                      onChange={(e) => setDelPickSearch(e.target.value)}
                      style={{ flex: 1, minWidth: '160px', padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                    />
                    <button
                      type="button"
                      disabled={delPickIds.length === 0}
                      onClick={() => {
                        const picked = clsStudents.filter(s => delPickIds.includes(s.id));
                        if (picked.length === 0) return;
                        setDelegateRegList(prev => {
                          const existingNonEmpty = prev.filter(item => item.hoTen && item.hoTen.trim() !== '');
                          const existingNames = new Set(existingNonEmpty.map(i => i.hoTen.trim().toLowerCase()));
                          const additions = picked
                            .filter(s => !existingNames.has(s.hoTen.trim().toLowerCase()))
                            .map((s, idx) => ({
                              id: Date.now() + idx,
                              hoTen: s.hoTen,
                              chucVuLop: s.laDoanVien ? 'Đoàn viên tiêu biểu' : 'Học sinh tiêu biểu',
                              gioiTinh: 'Nam',
                              sdt: '',
                              email: '',
                              ghiChu: ''
                            }));
                          const combined = [...existingNonEmpty, ...additions];
                          return combined.length > 0 ? combined : prev;
                        });
                        setDelPickIds([]);
                      }}
                      style={{ background: delPickIds.length > 0 ? '#16a34a' : '#94a3b8', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: delPickIds.length > 0 ? 'pointer' : 'not-allowed' }}
                    >
                      ✓ Đưa {delPickIds.length > 0 ? `${delPickIds.length} bạn ` : ''}vào DS đại biểu
                    </button>
                  </div>
                  <div style={{ maxHeight: '130px', overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '4px', background: '#fff', padding: '6px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                    {filteredCls.map(s => {
                      const checked = delPickIds.includes(s.id);
                      return (
                        <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '3px 6px', borderRadius: '4px', cursor: 'pointer', background: checked ? '#dcfce7' : 'transparent', fontSize: '12px' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => setDelPickIds(prev => checked ? prev.filter(id => id !== s.id) : [...prev, s.id])}
                          />
                          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{formatStudentPickLabel(s)}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            <form onSubmit={(e) => handleSaveDelegates(e, dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2')}>
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>
                    Danh sách đại biểu Chi đoàn cử tham dự ({delegateRegList.length} bạn):
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setDelegateRegList(prev => [
                        ...prev,
                        { id: Date.now() + prev.length, hoTen: '', chucVuLop: 'Đoàn viên tiêu biểu', gioiTinh: 'Nam', sdt: '', email: '', ghiChu: '' }
                      ]);
                    }}
                    style={{ background: '#f1f5f9', color: '#005baa', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    ➕ Thêm đại biểu
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {delegateRegList.map((del, idx) => (
                    <div key={del.id || idx} style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#005baa' }}>
                          Đại biểu #{idx + 1}
                        </span>
                        {delegateRegList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setDelegateRegList(delegateRegList.filter((_, i) => i !== idx))}
                            style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold' }}
                          >
                            ✕ Xóa
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '10px', marginBottom: '8px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Họ và tên đại biểu: *</label>
                          {(() => {
                            const clsStudents = (masterStudents || []).filter(s => currentClass && String(s.lopId) === String(currentClass.id));
                            if (clsStudents.length > 0) {
                              return (
                                <select id="nct_adminandhonoredmodals_input_38" name="nct_adminandhonoredmodals_input_38"
                                  required
                                  value={del.hoTen}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, hoTen: val } : item));
                                  }}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff', boxSizing: 'border-box' }}
                                >
                                  <option value="">-- Chọn học sinh lớp {currentClass?.ten_lop} --</option>
                                  {clsStudents.map(s => (
                                    <option key={s.id} value={s.hoTen}>{formatStudentPickLabel(s)}</option>
                                  ))}
                                </select>
                              );
                            }
                            return (
                              <input id="nct_adminandhonoredmodals_input_38" name="nct_adminandhonoredmodals_input_38"
                                type="text"
                                required
                                placeholder="Họ và tên..."
                                value={del.hoTen}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, hoTen: val } : item));
                                }}
                                style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                              />
                            );
                          })()}
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Chức vụ trong lớp:</label>
                          <input id="nct_adminandhonoredmodals_input_39" name="nct_adminandhonoredmodals_input_39"
                            type="text"
                            placeholder="Bí thư, Lớp trưởng..."
                            value={del.chucVuLop}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, chucVuLop: val } : item));
                            }}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Giới tính:</label>
                          <select id="nct_adminandhonoredmodals_select_40" name="nct_adminandhonoredmodals_select_40"
                            value={del.gioiTinh}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, gioiTinh: val } : item));
                            }}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff', boxSizing: 'border-box' }}
                          >
                            <option value="Nam">Nam</option>
                            <option value="Nữ">Nữ</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Số điện thoại (Zalo nhận tin nhắn nhắc):</label>
                          <input id="nct_adminandhonoredmodals_input_41" name="nct_adminandhonoredmodals_input_41"
                            type="tel"
                            placeholder="Số điện thoại..."
                            value={del.sdt}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, sdt: val } : item));
                            }}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Ghi chú / Đăng ký phát biểu:</label>
                          <input id="nct_adminandhonoredmodals_input_42" name="nct_adminandhonoredmodals_input_42"
                            type="text"
                            placeholder="Ví dụ: Đăng ký phát biểu mảng CSVC"
                            value={del.ghiChu}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, ghiChu: val } : item));
                            }}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowDelegateRegModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Xác Nhận & Nộp Danh Sách Đại Biểu ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}


{showHs3totModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowHs3totModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              <span style={{ fontSize: '24px' }}>🎖️</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  HỒ SƠ ĐỀ CỬ DANH HIỆU "HỌC SINH 3 TỐT" CẤP TRƯỜNG
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Năm học: <strong>{selectedAcademicYear}</strong> — Đoàn trường THPT Nguyễn Công Trứ
                </div>
              </div>
            </div>

            <form onSubmit={handleNominateHs3totSubmit}>
              {/* THÔNG TIN HỌC SINH */}
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '13px', marginBottom: '10px' }}>
                  1. THÔNG TIN HỌC SINH ĐƯỢC ĐỀ CỬ:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Họ và tên Đoàn viên: *</label>
                    {(() => {
                      const dvInClass = (masterStudents || []).filter(s => String(s.lopId) === String(hs3totNominateForm.lopId) && s.laDoanVien);
                      if (dvInClass.length > 0) {
                        return (
                          <select
                            id="nct_adminandhonoredmodals_input_43"
                            name="nct_adminandhonoredmodals_input_43"
                            required
                            value={hs3totNominateForm.hoTen}
                            onChange={(e) => {
                              const picked = dvInClass.find(s => s.hoTen === e.target.value);
                              const isoDob = picked?.ngaySinh ? toIsoDateInput(picked.ngaySinh) : '';
                              setHs3totNominateForm({
                                ...hs3totNominateForm,
                                hoTen: e.target.value,
                                ngaySinh: isoDob || hs3totNominateForm.ngaySinh
                              });
                            }}
                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', boxSizing: 'border-box' }}
                          >
                            <option value="">-- Chọn Đoàn viên của lớp ({dvInClass.length} ĐV) --</option>
                            {dvInClass.map(s => (
                              <option key={s.id} value={s.hoTen}>{formatStudentPickLabel(s)}</option>
                            ))}
                          </select>
                        );
                      }
                      return (
                        <input id="nct_adminandhonoredmodals_input_43" name="nct_adminandhonoredmodals_input_43" type="text" required placeholder="Chưa có DS Đoàn viên lớp (nhập tên)..." value={hs3totNominateForm.hoTen} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, hoTen: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                      );
                    })()}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chi đoàn lớp: *</label>
                    <select id="nct_adminandhonoredmodals_select_44" name="nct_adminandhonoredmodals_select_44"
                      value={hs3totNominateForm.lopId}
                      onChange={(e) => {
                        const cls = DEFAULT_CLASSES.find(c => String(c.id) === e.target.value) || { id: 1, ten_lop: '10A1', khoi: 10 };
                        setHs3totNominateForm({ ...hs3totNominateForm, lopId: String(cls.id), tenLop: cls.ten_lop, khoi: cls.khoi });
                      }}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                    >
                      {DEFAULT_CLASSES.map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop} (Khối {c.khoi})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Giới tính:</label>
                    <select id="nct_adminandhonoredmodals_select_45" name="nct_adminandhonoredmodals_select_45" value={hs3totNominateForm.gioiTinh} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, gioiTinh: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ngày sinh:</label>
                    <input id="nct_adminandhonoredmodals_input_46" name="nct_adminandhonoredmodals_input_46" type="date" value={hs3totNominateForm.ngaySinh} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, ngaySinh: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ngày vào Đoàn:</label>
                    <input id="nct_adminandhonoredmodals_input_47" name="nct_adminandhonoredmodals_input_47" type="text" placeholder="Ví dụ: 26/03/2024" value={hs3totNominateForm.ngayVaoDoan} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, ngayVaoDoan: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#0369a1', cursor: 'pointer' }}>
                      <input id="nct_adminandhonoredmodals_input_48" name="nct_adminandhonoredmodals_input_48" type="checkbox" checked={hs3totNominateForm.doanVienXuatSac} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, doanVienXuatSac: e.target.checked })} />
                      Đoàn viên HT xuất sắc nhiệm vụ
                    </label>
                  </div>
                </div>
              </div>

              {/* TIÊU CHUẨN 1: ĐẠO ĐỨC TỐT */}
              <div style={{ background: '#f0fdf4', padding: '14px', borderRadius: '8px', border: '1px solid #bbf7d0', marginBottom: '16px' }}>
                <div style={{ fontWeight: 'bold', color: '#166534', fontSize: '13px', marginBottom: '8px' }}>
                  2. TIÊU CHUẨN 2.1: ĐẠO ĐỨC TỐT
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Xếp loại hạnh kiểm cả năm: *</label>
                    <select id="nct_adminandhonoredmodals_select_49" name="nct_adminandhonoredmodals_select_49" value={hs3totNominateForm.hanhKiem} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, hanhKiem: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                      <option value="Tốt">Tốt (Đạt tiêu chuẩn)</option>
                      <option value="Khá">Khá (Chưa đạt tiêu chuẩn)</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', paddingTop: '22px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#166534', cursor: 'pointer' }}>
                      <input id="nct_adminandhonoredmodals_input_50" name="nct_adminandhonoredmodals_input_50" type="checkbox" checked={!hs3totNominateForm.viPham} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, viPham: !e.target.checked })} />
                      Không vi phạm nội quy, kỷ luật, pháp luật
                    </label>
                  </div>
                </div>

                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Giải cuộc thi tìm hiểu Đảng/Đoàn/Bác Hồ/Lịch sử cấp trường trở lên: *</label>
                  <input id="nct_adminandhonoredmodals_input_51" name="nct_adminandhonoredmodals_input_51" type="text" required placeholder="Ví dụ: Giải Nhất Hội thi Tìm hiểu Lịch sử Đoàn TNCS Hồ Chí Minh" value={hs3totNominateForm.giaiCuocThi} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, giaiCuocThi: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>

                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tiêu chí bổ sung đạo đức (Tình nguyện / Thanh niên tiên tiến / Gương người tốt việc tốt): *</label>
                  <input id="nct_adminandhonoredmodals_input_52" name="nct_adminandhonoredmodals_input_52" type="text" required placeholder="Ví dụ: Khen thưởng Chiến dịch Hoa Phượng Đỏ hoặc Gương người tốt việc tốt" value={hs3totNominateForm.tieuChiBoSungDaoDuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, tieuChiBoSungDaoDuc: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive minh chứng đạo đức:</label>
                  <input id="nct_adminandhonoredmodals_input_53" name="nct_adminandhonoredmodals_input_53" type="text" placeholder="Dán link Drive ảnh giấy khen, chứng nhận..." value={hs3totNominateForm.linkMinhChungDaoDuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, linkMinhChungDaoDuc: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              {/* TIÊU CHUẨN 2: HỌC TẬP TỐT */}
              <div style={{ background: '#eff6ff', padding: '14px', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '16px' }}>
                <div style={{ fontWeight: 'bold', color: '#1e40af', fontSize: '13px', marginBottom: '8px' }}>
                  3. TIÊU CHUẨN 2.2: HỌC TẬP TỐT
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Học lực cả năm: *</label>
                    <select id="nct_adminandhonoredmodals_select_54" name="nct_adminandhonoredmodals_select_54" value={hs3totNominateForm.hocLuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, hocLuc: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                      <option value="Tốt">Tốt (Đạt)</option>
                      <option value="Khá">Khá (Không đạt)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>ĐTB Toán (≥8.0): *</label>
                    <input id="nct_adminandhonoredmodals_input_55" name="nct_adminandhonoredmodals_input_55" type="number" step="0.1" min="0" max="10" required placeholder="Ví dụ: 9.2" value={hs3totNominateForm.diemToan} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, diemToan: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>ĐTB Ngữ văn (≥8.0): *</label>
                    <input id="nct_adminandhonoredmodals_input_56" name="nct_adminandhonoredmodals_input_56" type="number" step="0.1" min="0" max="10" required placeholder="Ví dụ: 8.5" value={hs3totNominateForm.diemVan} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, diemVan: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>ĐTB Ngoại ngữ (≥8.0): *</label>
                    <input id="nct_adminandhonoredmodals_input_57" name="nct_adminandhonoredmodals_input_57" type="number" step="0.1" min="0" max="10" required placeholder="Ví dụ: 9.0" value={hs3totNominateForm.diemAnh} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, diemAnh: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>

                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Giải HSG cấp Thành phố trở lên HOẶC Giải KHKT cấp trường trở lên: *</label>
                  <input id="nct_adminandhonoredmodals_input_58" name="nct_adminandhonoredmodals_input_58" type="text" required placeholder="Ví dụ: Giải Nhì Kỳ thi Học sinh giỏi cấp Thành phố môn Toán" value={hs3totNominateForm.giaiHocTap} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, giaiHocTap: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive minh chứng học tập (bảng điểm/giấy khen):</label>
                  <input id="nct_adminandhonoredmodals_input_59" name="nct_adminandhonoredmodals_input_59" type="text" placeholder="Dán link Drive bảng điểm hoặc giấy khen HSG/KHKT..." value={hs3totNominateForm.linkMinhChungHocTap} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, linkMinhChungHocTap: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              {/* TIÊU CHUẨN 3: THỂ LỰC TỐT */}
              <div style={{ background: '#fef3c7', padding: '14px', borderRadius: '8px', border: '1px solid #fde047', marginBottom: '16px' }}>
                <div style={{ fontWeight: 'bold', color: '#854d0e', fontSize: '13px', marginBottom: '8px' }}>
                  4. TIÊU CHUẨN 2.3: THỂ LỰC TỐT
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px', marginBottom: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Đánh giá Thể lực: *</label>
                    <select id="nct_adminandhonoredmodals_select_60" name="nct_adminandhonoredmodals_select_60" value={hs3totNominateForm.theLucDat ? 'dat' : 'khong'} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, theLucDat: e.target.value === 'dat' })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                      <option value="dat">Đạt yêu cầu thể lực</option>
                      <option value="khong">Chưa đạt</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Danh hiệu Thanh niên khỏe HOẶC Giải thể thao phong trào trường trở lên: *</label>
                    <input id="nct_adminandhonoredmodals_input_61" name="nct_adminandhonoredmodals_input_61" type="text" required placeholder="Ví dụ: Đạt danh hiệu Thanh niên khỏe cấp trường hoặc Giải Nhất Bơi lội" value={hs3totNominateForm.tieuChiBoSungTheLuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, tieuChiBoSungTheLuc: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive minh chứng thể lực:</label>
                  <input id="nct_adminandhonoredmodals_input_62" name="nct_adminandhonoredmodals_input_62" type="text" placeholder="Dán link Drive giấy chứng nhận hoặc biên bản thi đấu..." value={hs3totNominateForm.linkMinhChungTheLuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, linkMinhChungTheLuc: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              {/* TÓM TẮT THÀNH TÍCH */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tóm tắt ngắn gọn thành tích nổi bật:</label>
                <textarea id="nct_adminandhonoredmodals_textarea_63" name="nct_adminandhonoredmodals_textarea_63" rows="2" placeholder="Tóm tắt điểm mạnh nổi trội của học sinh..." value={hs3totNominateForm.tomTatThanhTich} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, tomTatThanhTich: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowHs3totModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Gửi Hồ Sơ Đề Cử ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BÀN THẨM ĐỊNH HỒ SƠ 1 CHẠM DÀNH CHO BCH ĐOÀN TRƯỜNG */}
      {showHs3totAuditModal && selectedHs3totTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1150, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowHs3totAuditModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <span style={{ fontSize: '24px' }}>🔍</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  BÀN THẨM ĐỊNH HỒ SƠ "HỌC SINH 3 TỐT" CẤP TRƯỜNG
                </h3>
                <div style={{ fontSize: '13px', color: '#334155', marginTop: '2px' }}>
                  Học sinh: <strong>{selectedHs3totTarget.hoTen}</strong> — Chi đoàn <strong>{selectedHs3totTarget.tenLop}</strong> (Khối {selectedHs3totTarget.khoi})
                </div>
              </div>
            </div>

            <form onSubmit={handleAuditHs3totSubmit}>
              {/* ĐỐI SOÁT 3 TRỤ CỘT */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
                {/* Trụ cột 1 */}
                <div style={{ background: '#f0fdf4', padding: '12px 14px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ fontWeight: 'bold', color: '#166534', fontSize: '13px' }}>
                      2.1. ĐẠO ĐỨC TỐT: Hạnh kiểm {selectedHs3totTarget.hanhKiem}
                    </div>
                    {userRole === 'admin' && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#15803d', cursor: 'pointer' }}>
                        <input id="nct_adminandhonoredmodals_input_64" name="nct_adminandhonoredmodals_input_64" type="checkbox" checked={hs3totAuditForm.daoDucDuyet} onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, daoDucDuyet: e.target.checked })} />
                        ✓ Duyệt Đạo đức tốt
                      </label>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.4 }}>
                    • Đoàn viên: <strong>{selectedHs3totTarget.doanVienXuatSac ? 'Hoàn thành xuất sắc nhiệm vụ' : 'Chưa đạt xuất sắc'}</strong><br />
                    • Cuộc thi: <strong>{selectedHs3totTarget.giaiCuocThi}</strong><br />
                    • Tiêu chí bổ sung: <strong>{selectedHs3totTarget.tieuChiBoSungDaoDuc}</strong>
                  </div>
                </div>

                {/* Trụ cột 2 */}
                <div style={{ background: '#eff6ff', padding: '12px 14px', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ fontWeight: 'bold', color: '#1e40af', fontSize: '13px' }}>
                      2.2. HỌC TẬP TỐT: Học lực {selectedHs3totTarget.hocLuc}
                    </div>
                    {userRole === 'admin' && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#1e40af', cursor: 'pointer' }}>
                        <input id="nct_adminandhonoredmodals_input_65" name="nct_adminandhonoredmodals_input_65" type="checkbox" checked={hs3totAuditForm.hocTapDuyet} onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, hocTapDuyet: e.target.checked })} />
                        ✓ Duyệt Học tập tốt
                      </label>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.4 }}>
                    • Điểm 3 môn cốt lõi: Toán: <strong>{selectedHs3totTarget.diemToan}</strong> | Văn: <strong>{selectedHs3totTarget.diemVan}</strong> | Ngoại ngữ: <strong>{selectedHs3totTarget.diemAnh}</strong> {parseFloat(selectedHs3totTarget.diemToan) >= 8 && parseFloat(selectedHs3totTarget.diemVan) >= 8 && parseFloat(selectedHs3totTarget.diemAnh) >= 8 ? '✓ Đạt chuẩn ≥8.0' : '⚠️ Có môn <8.0'}<br />
                    • Giải HSG / KHKT: <strong>{selectedHs3totTarget.giaiHocTap}</strong>
                  </div>
                </div>

                {/* Trụ cột 3 */}
                <div style={{ background: '#fef3c7', padding: '12px 14px', borderRadius: '8px', border: '1px solid #fde047' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ fontWeight: 'bold', color: '#854d0e', fontSize: '13px' }}>
                      2.3. THỂ LỰC TỐT: {selectedHs3totTarget.theLucDat ? '✓ Đạt yêu cầu' : '✕ Chưa đạt'}
                    </div>
                    {userRole === 'admin' && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#854d0e', cursor: 'pointer' }}>
                        <input id="nct_adminandhonoredmodals_input_66" name="nct_adminandhonoredmodals_input_66" type="checkbox" checked={hs3totAuditForm.theLucDuyet} onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, theLucDuyet: e.target.checked })} />
                        ✓ Duyệt Thể lực tốt
                      </label>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.4 }}>
                    • Tiêu chí phong trào: <strong>{selectedHs3totTarget.tieuChiBoSungTheLuc}</strong>
                  </div>
                </div>
              </div>

              {/* KẾT LUẬN THẨM ĐỊNH (CHO ADMIN) */}
              {userRole === 'admin' ? (
                <>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>Kết luận thẩm định của BCH Đoàn trường: *</label>
                    <select id="nct_adminandhonoredmodals_select_67" name="nct_adminandhonoredmodals_select_67"
                      value={hs3totAuditForm.ketLuan}
                      onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, ketLuan: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1.5px solid #005baa', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                    >
                      <option value="da_duyet">🌟 PHÊ DUYỆT CÔNG NHẬN DANH HIỆU "HỌC SINH 3 TỐT" CẤP TRƯỜNG (+0.5đ VI.2)</option>
                      <option value="yeu_cau_bo_sung">📝 YÊU CẦU CHI ĐOÀN BỔ SUNG MINH CHỨNG</option>
                      <option value="chua_dat">✕ CHƯA ĐẠT TIÊU CHUẨN CÔNG NHẬN</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Nhận xét / Ghi chú thẩm định:</label>
                    <textarea id="nct_adminandhonoredmodals_textarea_68" name="nct_adminandhonoredmodals_textarea_68"
                      rows="3"
                      placeholder="Ghi nhận xét đánh giá hồ sơ..."
                      value={hs3totAuditForm.ghiChu}
                      onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, ghiChu: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    ></textarea>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={() => setShowHs3totAuditModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                    <button type="submit" style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Lưu & Phê Duyệt Kết Quả Thẩm Định ➜</button>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setShowHs3totAuditModal(false)} style={{ padding: '8px 20px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Đóng cửa sổ</button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}



      {/* MODAL NỘP HỒ SƠ VINH DANH HỌC SINH TIÊU BIỂU CẤP LỚP */}
      {showHonoredModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowHonoredModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <span style={{ fontSize: '26px' }}>🌟</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  {honoredForm.id ? 'CHỈNH SỬA HỒ SƠ VINH DANH' : 'NỘP HỒ SƠ VINH DANH HỌC SINH TIÊU BIỂU'}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Bình chọn định kỳ cấp Chi đoàn — Căn cứ tích lũy xét chọn cấp trường
                </div>
              </div>
            </div>

            {honoredMsg.text && (
              <div style={{ background: honoredMsg.type === 'error' ? '#fee2e2' : '#dcfce7', border: honoredMsg.type === 'error' ? '1px solid #ef4444' : '1px solid #86efac', color: honoredMsg.type === 'error' ? '#b91c1c' : '#15803d', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '14px' }}>
                {honoredMsg.text}
              </div>
            )}

            {(() => {
              const maxLimit = Math.max(1, parseInt(honoredConfig?.maxPerClassPerMonth, 10) || 1);
              const targetLopId = (userRole === 'chidoan' && currentClass) ? currentClass.id : honoredForm.lopId;
              const catObj = HONORED_CATEGORIES.find(c => c.id === honoredForm.danhMuc) || HONORED_CATEGORIES[0];
              const usedInCatMonth = (honoredStudents || []).filter(item =>
                String(item.lopId) === String(targetLopId) &&
                parseInt(item.thang, 10) === parseInt(honoredForm.thang, 10) &&
                item.danhMuc === honoredForm.danhMuc &&
                (!item.namHoc || item.namHoc === (honoredForm.namHoc || '2026-2027'))
              ).length;
              const isQuotaFull = !honoredForm.id && userRole === 'chidoan' && usedInCatMonth >= maxLimit;
              return (
                <div style={{ background: isQuotaFull ? '#fef2f2' : '#eff6ff', border: `1px solid ${isQuotaFull ? '#fca5a5' : '#bfdbfe'}`, borderRadius: '8px', padding: '8px 12px', marginBottom: '12px', fontSize: '12px', color: isQuotaFull ? '#b91c1c' : '#1e40af', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span>
                    {isQuotaFull
                      ? `⛔ Đã đạt định mức ${maxLimit} HS cho nội dung "${catObj.ten}" trong Tháng ${honoredForm.thang}`
                      : `📌 Định mức Tháng ${honoredForm.thang} (${catObj.ten}): Đã nộp ${usedInCatMonth}/${maxLimit} HS`}
                  </span>
                  <strong>{usedInCatMonth}/{maxLimit}</strong>
                </div>
              );
            })()}

            <form onSubmit={handleSubmitHonoredStudent}>
              {/* Chọn tháng & Chi đoàn */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tháng vinh danh: *
                  </label>
                  <select id="nct_adminandhonoredmodals_select_69" name="nct_adminandhonoredmodals_select_69"
                    value={honoredForm.thang}
                    onChange={(e) => setHonoredForm({ ...honoredForm, thang: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                  >
                    {[9, 10, 11, 12, 1, 2, 3, 4, 5].map(m => (
                      <option key={m} value={m}>Tháng {m} (Năm học 2026 - 2027)</option>
                    ))}
                  </select>
                  <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>✓ Cho phép bổ sung tháng cũ</div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Chi đoàn lớp: *
                  </label>
                  {userRole === 'chidoan' && currentClass ? (
                    <input id="nct_adminandhonoredmodals_input_70" name="nct_adminandhonoredmodals_input_70"
                      type="text"
                      disabled
                      value={`Chi đoàn ${currentClass.ten_lop}`}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#f1f5f9', fontWeight: 'bold', color: '#005baa', boxSizing: 'border-box' }}
                    />
                  ) : (
                    <select id="nct_adminandhonoredmodals_select_71" name="nct_adminandhonoredmodals_select_71"
                      value={honoredForm.lopId}
                      onChange={(e) => {
                        const targetCls = DEFAULT_CLASSES.find(c => String(c.id) === e.target.value) || DEFAULT_CLASSES[0];
                        setHonoredForm({ ...honoredForm, lopId: e.target.value, tenLop: targetCls.ten_lop, khoi: targetCls.khoi });
                      }}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                    >
                      {DEFAULT_CLASSES.map(c => (
                        <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop} (Khối {c.khoi})</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {/* Hạng mục vinh danh */}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Hạng mục vinh danh tiêu biểu: *
                </label>
                <select id="nct_adminandhonoredmodals_select_72" name="nct_adminandhonoredmodals_select_72"
                  value={honoredForm.danhMuc}
                  onChange={(e) => setHonoredForm({ ...honoredForm, danhMuc: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold' }}
                >
                  {HONORED_CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.ten}
                    </option>
                  ))}
                </select>
              </div>

              {/* Họ tên & Giới tính */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    {honoredForm.danhMuc === 'loi_bac' ? 'Họ và tên Đoàn viên (chỉ lọc ĐV): *' : 'Họ và tên học sinh trong lớp: *'}
                  </label>
                  {(() => {
                    const targetCid = (userRole === 'chidoan' && currentClass) ? currentClass.id : honoredForm.lopId;
                    const isDoanVienOnly = honoredForm.danhMuc === 'loi_bac';
                    const candidates = (masterStudents || []).filter(s => String(s.lopId) === String(targetCid) && (!isDoanVienOnly || s.laDoanVien));
                    if (candidates.length > 0) {
                      return (
                        <select
                          id="nct_adminandhonoredmodals_input_73"
                          name="nct_adminandhonoredmodals_input_73"
                          required
                          value={
                            honoredForm.maHs
                              ? (candidates.find(s => String(s.maHs) === String(honoredForm.maHs))?.id || '')
                              : (candidates.find(s => s.hoTen === honoredForm.hoTen)?.id || '')
                          }
                          onChange={(e) => {
                            const picked = candidates.find(s => String(s.id) === String(e.target.value));
                            const isoDob = picked?.ngaySinh ? toIsoDateInput(picked.ngaySinh) : '';
                            setHonoredForm({
                              ...honoredForm,
                              hoTen: picked ? picked.hoTen : '',
                              maHs: picked ? (picked.maHs || '') : '',
                              ngaySinh: isoDob || honoredForm.ngaySinh,
                              chuaVaoDoan: picked ? !picked.laDoanVien : honoredForm.chuaVaoDoan
                            });
                          }}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', boxSizing: 'border-box' }}
                        >
                          <option value="">-- Chọn {isDoanVienOnly ? 'Đoàn viên' : 'học sinh'} ({candidates.length}) --</option>
                          {candidates.map(s => (
                            <option key={s.id} value={s.id}>{formatStudentPickLabel(s)}{s.laDoanVien ? ' • ĐV' : ''}</option>
                          ))}
                        </select>
                      );
                    }
                    return (
                      <input id="nct_adminandhonoredmodals_input_73" name="nct_adminandhonoredmodals_input_73"
                        type="text"
                        required
                        placeholder="Chưa có DS lớp trên hệ thống (nhập tên)..."
                        value={honoredForm.hoTen}
                        onChange={(e) => setHonoredForm({ ...honoredForm, hoTen: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    );
                  })()}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Giới tính:
                  </label>
                  <select id="nct_adminandhonoredmodals_select_74" name="nct_adminandhonoredmodals_select_74"
                    value={honoredForm.gioiTinh}
                    onChange={(e) => setHonoredForm({ ...honoredForm, gioiTinh: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>
              </div>

              {/* Ngày sinh & Ngày vào Đoàn */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Ngày sinh:
                  </label>
                  <input id="nct_adminandhonoredmodals_input_75" name="nct_adminandhonoredmodals_input_75"
                    type="date"
                    value={honoredForm.ngaySinh}
                    onChange={(e) => setHonoredForm({ ...honoredForm, ngaySinh: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#334155' }}>
                      Ngày vào Đoàn:
                    </label>
                    <label style={{ fontSize: '11px', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <input id="nct_adminandhonoredmodals_input_76" name="nct_adminandhonoredmodals_input_76"
                        type="checkbox"
                        checked={honoredForm.chuaVaoDoan}
                        onChange={(e) => setHonoredForm({ ...honoredForm, chuaVaoDoan: e.target.checked, ngayVaoDoan: e.target.checked ? '' : honoredForm.ngayVaoDoan })}
                      />
                      Chưa vào Đoàn
                    </label>
                  </div>
                  <input id="nct_adminandhonoredmodals_input_77" name="nct_adminandhonoredmodals_input_77"
                    type="date"
                    disabled={honoredForm.chuaVaoDoan}
                    value={honoredForm.ngayVaoDoan}
                    onChange={(e) => setHonoredForm({ ...honoredForm, ngayVaoDoan: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', background: honoredForm.chuaVaoDoan ? '#f1f5f9' : '#fff' }}
                  />
                </div>
              </div>

              {/* Tóm tắt thành tích */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Tóm tắt ngắn gọn thành tích của học sinh: *
                </label>
                <textarea id="nct_adminandhonoredmodals_textarea_78" name="nct_adminandhonoredmodals_textarea_78"
                  rows="3"
                  required
                  placeholder="Ghi rõ thành tích nổi bật trong tháng: Điểm số, xếp hạng, giải thưởng, việc tốt hoặc đóng góp tích cực cho phong trào..."
                  value={honoredForm.thanhTich}
                  onChange={(e) => setHonoredForm({ ...honoredForm, thanhTich: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowHonoredModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}
                >
                  Lưu & Xuất Bản Vinh Danh ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL GỬI TÂM TƯ, NGUYỆN VỌNG & Ý KIẾN ĐỐI THOẠI */}
      {showNewDialogueModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowNewDialogueModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#0284c7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                💬
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  GỬI TÂM TƯ, NGUYỆN VỌNG & Ý KIẾN ĐỐI THOẠI
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Gửi trực tiếp đến Lãnh đạo nhà trường (Ban Giám hiệu & Đoàn trường THPT Nguyễn Công Trứ)
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitDialogue}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Chọn Đợt đối thoại: *
                  </label>
                  <select id="nct_adminandhonoredmodals_select_79" name="nct_adminandhonoredmodals_select_79"
                    value={newDialogueForm.dot}
                    onChange={(e) => setNewDialogueForm({ ...newDialogueForm, dot: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="HK1">🍁 Đợt 1: Đối thoại Học Kỳ I</option>
                    <option value="HK2">🌸 Đợt 2: Đối thoại Học Kỳ II</option>
                    <option value="thuong_xuyen">🔄 Kênh phản ánh thường xuyên</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Nhóm chuyên đề đóng góp: *
                  </label>
                  <select id="nct_adminandhonoredmodals_select_80" name="nct_adminandhonoredmodals_select_80"
                    value={newDialogueForm.chuDe}
                    onChange={(e) => setNewDialogueForm({ ...newDialogueForm, chuDe: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    {DEFAULT_DIALOGUE_TOPICS.map(t => (
                      <option key={t.id} value={t.id}>{t.icon} {t.ten}</option>
                    ))}
                  </select>
                </div>
              </div>

              {!userRole && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px', background: '#f0f9ff', padding: '10px 12px', borderRadius: '8px', border: '1px solid #bae6fd' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#0369a1' }}>
                      Khối lớp của bạn:
                    </label>
                    <select
                      value={newDialogueForm.guestKhoi || '10'}
                      onChange={(e) => setNewDialogueForm({ ...newDialogueForm, guestKhoi: e.target.value, guestLopId: '' })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                    >
                      <option value="10">Khối 10</option>
                      <option value="11">Khối 11</option>
                      <option value="12">Khối 12</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#0369a1' }}>
                      Chi đoàn / Lớp (Tùy chọn):
                    </label>
                    <select
                      value={newDialogueForm.guestLopId || ''}
                      onChange={(e) => setNewDialogueForm({ ...newDialogueForm, guestLopId: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                    >
                      <option value="">-- Không chọn cụ thể / Toàn khối --</option>
                      {DEFAULT_CLASSES.filter(c => String(c.khoi) === String(newDialogueForm.guestKhoi || '10')).map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Tiêu đề ý kiến / tóm tắt vấn đề: *
                </label>
                <input id="nct_adminandhonoredmodals_input_81" name="nct_adminandhonoredmodals_input_81"
                  type="text"
                  required
                  placeholder="Ví dụ: Đề xuất bổ sung thùng rác phân loại hành lang Khu B..."
                  value={newDialogueForm.tieuDe}
                  onChange={(e) => setNewDialogueForm({ ...newDialogueForm, tieuDe: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Nội dung chi tiết tâm tư, nguyện vọng hoặc đề xuất giải pháp: *
                </label>
                <textarea id="nct_adminandhonoredmodals_textarea_82" name="nct_adminandhonoredmodals_textarea_82"
                  rows="4"
                  required
                  placeholder="Trình bày cụ thể sự việc, tình trạng thực tế và ý kiến đề xuất giải pháp của bạn hoặc tập thể lớp gửi đến thầy cô..."
                  value={newDialogueForm.noiDung}
                  onChange={(e) => setNewDialogueForm({ ...newDialogueForm, noiDung: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              {/* Tùy chọn ẩn danh / công khai */}
              <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold', color: '#1e293b', fontSize: '13px' }}>
                  <input id="nct_adminandhonoredmodals_input_83" name="nct_adminandhonoredmodals_input_83"
                    type="checkbox"
                    checked={newDialogueForm.isAnonymous}
                    onChange={(e) => setNewDialogueForm({ ...newDialogueForm, isAnonymous: e.target.checked })}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <span>🔒 Gửi dưới hình thức ẨN DANH (Bảo mật 100% danh tính học sinh)</span>
                </label>
                <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px', marginLeft: '24px' }}>
                  Khi chọn ẩn danh, hệ thống chỉ hiển thị thông tin khối lớp của bạn để tiện phân loại thống kê. Thầy cô Ban Giám hiệu hoàn toàn lắng nghe nội dung mà không ảnh hưởng bất kỳ điều gì đến bạn.
                </div>

                {!newDialogueForm.isAnonymous && (
                  <div style={{ marginTop: '10px', marginLeft: '24px' }}>
                    <label style={{ display: 'block', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>Họ và tên hoặc Đơn vị gửi (Tùy chọn):</label>
                    <input id="nct_adminandhonoredmodals_input_84" name="nct_adminandhonoredmodals_input_84"
                      type="text"
                      placeholder="Ví dụ: Nguyễn Văn An - 11A1 hoặc Tập thể Chi đoàn 12A1"
                      value={newDialogueForm.nguoiGui}
                      onChange={(e) => setNewDialogueForm({ ...newDialogueForm, nguoiGui: e.target.value })}
                      style={{ width: '100%', padding: '6px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowNewDialogueModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Gửi Ý Kiến Đến Ban Giám Hiệu ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* v121: MODAL KẾT CHUYỂN NĂM HỌC MỚI */}
      {showRolloverModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1150, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '540px', borderRadius: '14px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowRolloverModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            <h3 style={{ margin: '0 0 8px', color: '#005baa', fontSize: '18px' }}>
              🚀 KẾT CHUYỂN SANG NĂM HỌC MỚI
            </h3>
            <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
              Hệ thống sẽ khóa lưu trữ dữ liệu năm học <strong>{selectedAcademicYear}</strong> và tự động chuyển tiếp dữ liệu nền tảng sang năm học mới:
            </p>
            <ul style={{ margin: '0 0 16px', paddingLeft: '18px', fontSize: '12.5px', color: '#334155', lineHeight: 1.65, background: '#f8fafc', padding: '12px 14px 12px 28px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <li><strong>Giữ nguyên:</strong> Khung 58 Chi đoàn, 20 CLB, tài khoản đăng nhập & Bộ 29 Tiêu chí.</li>
              <li><strong>Đôn lớp học sinh:</strong> Khối 10 ➜ 11, Khối 11 ➜ 12 (giữ nguyên dấu tick <em>Đoàn viên</em> & danh sách <em>Thành viên CLB</em>); Khối 12 cũ chuyển lưu trữ tốt nghiệp.</li>
              <li><strong>Tạo trắng về 0:</strong> Bảng điểm 29 tiêu chí, Kỷ luật tuần, Hoạt động & Giải thưởng cho năm học mới.</li>
            </ul>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '4px', color: '#0f172a' }}>
                Nhập mã Năm học mới (định dạng YYYY-YYYY): *
              </label>
              <input
                type="text"
                placeholder="Ví dụ: 2027-2028"
                value={rolloverNewYearId}
                onChange={(e) => setRolloverNewYearId(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1.5px solid #005baa', fontSize: '14px', fontWeight: 'bold', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" onClick={() => setShowRolloverModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>
                Đóng
              </button>
              <button
                type="button"
                onClick={() => handleExecuteAcademicYearRollover && handleExecuteAcademicYearRollover(rolloverNewYearId)}
                style={{ flex: 2, padding: '10px', background: 'linear-gradient(135deg, #0284c7 0%, #005baa 100%)', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '13.5px', cursor: 'pointer' }}
              >
                🚀 Thực Hiện Kết Chuyển Ngay
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}
