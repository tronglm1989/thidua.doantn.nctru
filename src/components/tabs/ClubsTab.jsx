import React from 'react';
import { supabase } from '../../lib/supabaseClient';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';

export default function ClubsTab({ ctx }) {
  const {
    activeClubTarget, activeTab, adminSelectedClbId, classClbStats, clbGlobalSuspension, clbList, clbMemberRoleFilter, clbMemberSearch, clbMembers, clbSessions, clbSubTab, clbViewingId, currentClass, currentClb, handleApproveSession, handleDeleteBcnMember, handleExportClbLogCsv, handleDeleteMember, handleDeleteSession, handleOpenReportModal, handleToggleMemberActive, setAdminSelectedClbId, setClbGlobalSuspension, handleUpdateClbGlobalSuspension, setClbList, setClbMemberRoleFilter, setClbMemberSearch, setClbMembers, setClbSessions, setClbSubTab, setClbViewingId, setEditClbInfoForm, setNewBcnForm, setPickMemberClassFilter, setPickMemberSearch, setPickMemberSelectedIds, setShowAddBcnModal, setShowAddMemberModal, setShowAddSessionModal, setShowClbClassBreakdown, setShowEditClbInfoModal, setShowPickMasterMemberModal, showClbClassBreakdown, userRole
  } = ctx;

  return (
    <>
        {activeTab === 'clubs' && (() => {
          const activeClbId = userRole === 'clb' 
            ? (clbViewingId || currentClb?.id || 1) 
            : adminSelectedClbId;
          const activeClb = clbList.find(c => c.id === activeClbId) || clbList[0];
          const isMyOwnClub = userRole === 'clb' && currentClb?.id === activeClb.id;
          const isViewingOtherClub = userRole === 'clb' && clbViewingId && clbViewingId !== currentClb?.id;
          
          const clubMembersList = clbMembers.filter(m => String(m.clbId) === String(activeClubTarget.id));
          const filteredClubMembers = clubMembersList.filter(m => {
            if (clbMemberRoleFilter !== 'all') {
              const roleVal = (m.vaiTro || '').toLowerCase();
              const filterVal = clbMemberRoleFilter.toLowerCase();
              if (filterVal === 'trưởng ban') {
                if (!roleVal.includes('trưởng ban') || roleVal.includes('phó trưởng ban')) return false;
              } else if (filterVal === 'thành viên') {
                if (!roleVal.includes('thành viên')) return false;
              } else if (m.vaiTro !== clbMemberRoleFilter) {
                return false;
              }
            }
            if (clbMemberSearch) {
              const s = clbMemberSearch.toLowerCase();
              return m.hoTen.toLowerCase().includes(s) || m.tenLop.toLowerCase().includes(s);
            }
            return true;
          });

          const activeCoreCount = clubMembersList.filter(m => m.laNongCot && m.trangThai === 'tich_cuc').length;
          const uniqueClassesCount = new Set(clubMembersList.map(m => m.tenLop)).size;
          const totalPointsGiven = Number((activeCoreCount * 0.25).toFixed(2)).toString();

          const clubSessionsList = clbSessions.filter(s => String(s.clbId) === String(activeClb.id));
          const completedSessions = clubSessionsList.filter(s => s.trangThai === 'da_duyet').length;
          const avgAttendance = clubSessionsList.length > 0 
            ? Math.round((clubSessionsList.reduce((acc, s) => acc + ((s.coMat || s.tongSo || 25) / (s.tongSo || 25)), 0) / clubSessionsList.length) * 100) 
            : 94;

          const qualityRating = avgAttendance >= 85 && completedSessions >= 3 ? 'A' : (avgAttendance >= 75 ? 'B' : 'C');

          return (
            <div style={{ marginBottom: '35px' }}>
              
              {/* HEADER BÀN LÀM VIỆC CÂU LẠC BỘ */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '18px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ background: isViewingOtherClub ? '#d97706' : (userRole === 'clb' ? '#10b981' : '#005baa'), color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                        {isViewingOtherClub 
                          ? `👁️ ĐANG XEM THAM KHẢO CLB KHÁC (CHẾ ĐỘ XEM)` 
                          : (userRole === 'clb' ? `★ BÀN LÀM VIỆC CHỦ NHIỆM CLB (${currentClb?.ten})` : (userRole === 'admin' ? '★ TRUNG TÂM ĐIỀU HÀNH 20 CLB' : '★ THÔNG TIN 20 CLB'))}
                      </span>
                      <h2 style={{ margin: 0, color: '#005baa', fontSize: '22px' }}>
                        {userRole === 'chidoan' 
                          ? `ĐOÀN VIÊN THAM GIA 20 CLB — CHI ĐOÀN ${currentClass?.ten_lop}` 
                          : `CLB ${activeClb.ten} (${activeClb.linhVuc})`}
                      </h2>
                    </div>
                    <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '13px' }}>
                      {userRole === 'chidoan' 
                        ? `Chủ nhiệm 20 CLB đã xác nhận ${classClbStats[currentClass?.id]?.activeCount || 0} đoàn viên nòng cốt tích cực. Tự động kết chuyển +${classClbStats[currentClass?.id]?.score || '0.0'} điểm vào tiêu chí VI.4.`
                        : `Đơn vị: Ban Chủ nhiệm ${activeClb.ten} • Email: ${activeClb.email} • Hotline/Zalo: ${activeClb.sdt} • ${activeClb.moTa}`}
                    </p>
                  </div>

                  {/* Dropdown chọn CLB (Dành cho Admin hoặc Chi đoàn muốn xem CLB khác) */}
                  {userRole === 'admin' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Chọn CLB:</label>
                      <select id="nct_clubstab_select_1" name="nct_clubstab_select_1"
                        value={adminSelectedClbId}
                        onChange={(e) => setAdminSelectedClbId(parseInt(e.target.value))}
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                      >
                        {clbList
                          .filter(c => userRole === 'admin' || c.trangThai !== 'giai_the')
                          .map(c => (
                          <option key={c.id} value={c.id}>
                            #{c.id}. {c.ten} ({c.linhVuc}){c.trangThai === 'giai_the' ? ' [Đã giải thể]' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Trạng thái xem tham khảo CLB khác */}
                  {userRole === 'clb' && isViewingOtherClub && (
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => setClbViewingId(null)}
                        style={{ background: '#005baa', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
                      >
                        <span>↩️</span> Quay về CLB của tôi ({currentClb?.ten})
                      </button>
                      <span style={{ fontSize: '12px', color: '#92400e', background: '#fef3c7', padding: '6px 10px', borderRadius: '6px', border: '1px solid #fde68a', fontWeight: '500' }}>
                        🔒 Đang ở chế độ xem giao lưu (Khóa sửa dữ liệu)
                      </span>
                    </div>
                  )}
                </div>

                  {/* KHỐI QUẢN TRỊ ADMIN: THIẾT LẬP NGHỈ SINH HOẠT TOÀN BỘ 20 CLB VÌ HOẠT ĐỘNG TRƯỜNG */}
                  {userRole === 'admin' && (
                    <div style={{ background: clbGlobalSuspension.isSuspended ? '#fffbeb' : '#f0fdf4', border: clbGlobalSuspension.isSuspended ? '2px solid #f59e0b' : '1.5px solid #86efac', borderRadius: '12px', padding: '18px 22px', marginBottom: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', maxWidth: '720px' }}>
                        <span style={{ fontSize: '32px', lineHeight: 1 }}>{clbGlobalSuspension.isSuspended ? '⏸️' : '🎪'}</span>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                            <span style={{ background: clbGlobalSuspension.isSuspended ? '#fef3c7' : '#dcfce7', color: clbGlobalSuspension.isSuspended ? '#b45309' : '#15803d', padding: '3px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold', border: clbGlobalSuspension.isSuspended ? '1px solid #fde68a' : '1px solid #86efac' }}>
                              {clbGlobalSuspension.isSuspended ? '⏸️ ĐANG BẬT LỆNH NGHỈ SINH HOẠT TẤT CẢ CLB' : '🟢 20 CLB ĐANG MỞ ĐĂNG KÝ BÌNH THƯỜNG'}
                            </span>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>Thẩm quyền: Thường trực Đoàn & Trợ lý thanh niên</span>
                          </div>
                          <h4 style={{ margin: '2px 0 4px', color: clbGlobalSuspension.isSuspended ? '#92400e' : '#166534', fontSize: '16px', fontWeight: '800' }}>
                            {clbGlobalSuspension.isSuspended 
                              ? `Toàn bộ 20 CLB tạm nghỉ sinh hoạt (${clbGlobalSuspension.thoiGianApDung})`
                              : 'Thiết lập nghỉ sinh hoạt tất cả 20 CLB vì kế hoạch/hoạt động của trường'}
                          </h4>
                          <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
                            {clbGlobalSuspension.isSuspended 
                              ? `📌 Lý do: ${clbGlobalSuspension.lyDo}. Toàn bộ 20 CLB bị tạm khóa chức năng đăng ký tuần mới và thông báo công khai ra trang chủ cho học sinh toàn trường.`
                              : 'Khi trường tổ chức các hoạt động lớn (Ôn thi học kỳ tập trung, Hội trại 26/3, Lễ hội Xuân, Ngày hội tư vấn...), Admin bật lệnh này để tạm hoãn toàn bộ lịch sinh hoạt CLB.'}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const nextState = !clbGlobalSuspension.isSuspended;
                            let promptReason = clbGlobalSuspension.lyDo;
                            if (nextState) {
                              const inputReason = prompt('Nhập lý do nghỉ sinh hoạt toàn bộ 20 CLB (hiển thị trên Trang chủ):', clbGlobalSuspension.lyDo || 'Toàn trường tập trung hoạt động chung của trường');
                              if (inputReason && inputReason.trim()) {
                                promptReason = inputReason.trim();
                              }
                            }
                            const updated = {
                              ...clbGlobalSuspension,
                              isSuspended: nextState,
                              lyDo: promptReason
                            };
                            if (handleUpdateClbGlobalSuspension) handleUpdateClbGlobalSuspension(updated, true);
                            else setClbGlobalSuspension(updated);
                            alert(nextState 
                              ? '✓ Đã BẬT lệnh nghỉ sinh hoạt cho toàn bộ 20 CLB! Các CLB sẽ không thể gửi lịch đăng ký mới và thông báo công khai đã xuất hiện trên trang chủ.' 
                              : '✓ Đã HỦY lệnh nghỉ sinh hoạt toàn trường! 20 CLB có thể tiếp tục đăng ký sinh hoạt bình thường.'
                            );
                          }}
                          style={{
                            background: clbGlobalSuspension.isSuspended ? '#16a34a' : '#d97706',
                            color: '#fff',
                            border: 'none',
                            padding: '10px 18px',
                            borderRadius: '8px',
                            fontWeight: 'bold',
                            fontSize: '13px',
                            cursor: 'pointer',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <span>{clbGlobalSuspension.isSuspended ? '🟢' : '⏸️'}</span>
                          <span>{clbGlobalSuspension.isSuspended ? 'Hủy Lệnh Nghỉ (Mở Lại Đăng Ký)' : 'Thiết Lập Nghỉ Tất Cả CLB'}</span>
                        </button>

                        {clbGlobalSuspension.isSuspended && (
                          <button
                            type="button"
                            onClick={() => {
                              const newReason = prompt('Cập nhật lại lý do nghỉ toàn trường hiển thị trên Trang chủ:', clbGlobalSuspension.lyDo);
                              if (newReason && newReason.trim()) {
                                const updated = { ...clbGlobalSuspension, lyDo: newReason.trim() };
                                if (handleUpdateClbGlobalSuspension) handleUpdateClbGlobalSuspension(updated, true);
                                else setClbGlobalSuspension(updated);
                              }
                            }}
                            style={{ background: '#fff', color: '#005baa', border: '1px solid #cbd5e1', padding: '10px 14px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                          >
                            ✏️ Đổi Lý Do
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* CẢNH BÁO KHÓA ĐĂNG KÝ KHI ADMIN BẬT LỆNH NGHỈ TOÀN TRƯỜNG DÀNH CHO TÀI KHOẢN CLB */}

                {/* THANH 4 TABS CHỨC NĂNG CỦA CÂU LẠC BỘ (CHỈ HIỂN THỊ VỚI VAI TRÒ CLB HOẶC ADMIN) */}
                {userRole !== 'chidoan' && (
                  <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', overflowX: 'auto' }}>
                    <button
                      onClick={() => setClbSubTab('info')}
                      style={{ padding: '9px 18px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: clbSubTab === 'info' ? '#005baa' : '#f1f5f9', color: clbSubTab === 'info' ? '#fff' : '#475569', whiteSpace: 'nowrap' }}
                    >
                      📋 01. Hồ Sơ & Ban Chủ Nhiệm ({activeClb.bcnMembers?.length || 0})
                    </button>
                    <button
                      onClick={() => setClbSubTab('members')}
                      style={{ padding: '9px 18px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: clbSubTab === 'members' ? '#005baa' : '#f1f5f9', color: clbSubTab === 'members' ? '#fff' : '#475569', whiteSpace: 'nowrap' }}
                    >
                      👥 02. Danh Sách Thành Viên & Điểm VI.4 ({clubMembersList.length})
                    </button>
                    <button
                      onClick={() => setClbSubTab('sessions')}
                      style={{ padding: '9px 18px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: clbSubTab === 'sessions' ? '#005baa' : '#f1f5f9', color: clbSubTab === 'sessions' ? '#fff' : '#475569', whiteSpace: 'nowrap' }}
                    >
                      📅 03. Lịch & Địa Điểm Sinh Hoạt ({clubSessionsList.length})
                    </button>
                    <button
                      onClick={() => setClbSubTab('quality')}
                      style={{ padding: '9px 18px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: clbSubTab === 'quality' ? '#005baa' : '#f1f5f9', color: clbSubTab === 'quality' ? '#fff' : '#475569', whiteSpace: 'nowrap' }}
                    >
                      📊 04. Theo Dõi Sinh Hoạt 20 CLB
                    </button>
                  </div>
                )}
              </div>

              {/* PHÂN HỆ 0: HỒ SƠ CLB & THÀNH VIÊN BAN CHỦ NHIỆM (KHÔNG HIỆN VỚI CHI ĐOÀN) */}
              {userRole !== 'chidoan' && clbSubTab === 'info' && (
                <div>
                  {/* Thẻ 1: Thông tin Hồ Sơ Câu Lạc Bộ */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginBottom: '22px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '1.5px solid #f1f5f9', paddingBottom: '14px', marginBottom: '18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#f8fafc', border: '2px solid #0284c7', padding: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                          <img src={activeClb.logo || '/logo-truong.png'} alt={activeClb.ten} onError={(e) => { e.currentTarget.src = '/logo-truong.png'; }} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              #{activeClb.id} • {activeClb.linhVuc}
                            </span>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>Mã: {activeClb.ma}</span>
                          </div>
                          <h3 style={{ margin: '4px 0 0', color: '#005baa', fontSize: '20px' }}>
                            HỒ SƠ CÂU LẠC BỘ: {activeClb.ten}
                          </h3>
                        </div>
                      </div>

                      {(isMyOwnClub || userRole === 'admin') && (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setEditClbInfoForm({
                                logo: activeClb.logo || '',
                                fanpage: activeClb.fanpage || '',
                                email: activeClb.email || '',
                                sdt: activeClb.sdt || '',
                                moTa: activeClb.moTa || '',
                                diaDiemMacDinh: activeClubTarget.diaDiemMacDinh || '',
                                gvHuongDan: activeClb.gvHuongDan || '',
                                toChuyenMon: activeClb.toChuyenMon || '',
                                sdtGv: activeClb.sdtGv || '',
                                emailGv: activeClb.emailGv || ''
                              });
                              setShowEditClbInfoModal(true);
                            }}
                            style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(2,132,199,0.3)' }}
                          >
                            <span>✏️</span> Chỉnh Sửa Thông Tin CLB
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const backupData = {
                                clbList,
                                clbMembers,
                                clbSessions,
                                clbGlobalSuspension,
                                exportDate: new Date().toISOString()
                              };
                              const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `Sao_Luu_Du_Lieu_20_CLB_THPT_NCT_${new Date().toISOString().slice(0, 10)}.json`;
                              a.click();
                            }}
                            style={{ background: '#f8fafc', color: '#005baa', border: '1px solid #cbd5e1', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                            title="Tải file sao lưu toàn bộ thông tin và thành viên 20 CLB"
                          >
                            📥 Sao lưu CLB (.json)
                          </button>
                          <label style={{ background: '#f0fdf4', color: '#16a34a', border: '1px dashed #16a34a', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}>
                            📤 Nạp sao lưu (.json)
                            <input id="nct_clubstab_input_2" name="nct_clubstab_input_2"
                              type="file"
                              accept=".json"
                              onChange={(e) => {
                                const file = e.target.files && e.target.files[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = (evt) => {
                                  try {
                                    const data = JSON.parse(evt.target.result);
                                    if (data.clbList && Array.isArray(data.clbList)) {
                                      setClbList(data.clbList);
                                      localStorage.setItem('nct_clb_details_master_data', JSON.stringify(data.clbList));
                                      localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(data.clbList));
                                    }
                                    if (data.clbMembers && Array.isArray(data.clbMembers)) {
                                      setClbMembers(data.clbMembers);
                                      localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(data.clbMembers));
                                      try {
                                        const rowsForDb = data.clbMembers.map(m => ({
                                          id: String(m.id),
                                          clb_id: m.clbId,
                                          ho_ten: m.hoTen,
                                          lop_id: m.lopId,
                                          ten_lop: m.tenLop,
                                          vai_tro: m.vaiTro || 'Thành viên',
                                          la_nong_cot: Boolean(m.laNongCot),
                                          trang_thai: m.trangThai || 'tich_cuc'
                                        }));
                                        for (let k = 0; k < rowsForDb.length; k += 200) {
                                          supabase.from('thanh_vien_clb').upsert(rowsForDb.slice(k, k + 200)).then(() => {}).catch(() => {});
                                        }
                                      } catch (err) {}
                                    }
                                    if (data.clbSessions && Array.isArray(data.clbSessions)) {
                                      setClbSessions(data.clbSessions);
                                      localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(data.clbSessions));
                                    }
                                    if (data.clbGlobalSuspension) {
                                      setClbGlobalSuspension(data.clbGlobalSuspension);
                                      localStorage.setItem('nct_clb_global_suspension', JSON.stringify(data.clbGlobalSuspension));
                                      localStorage.setItem('nct_clb_suspension_2026_2027', JSON.stringify(data.clbGlobalSuspension));
                                    }
                                    alert('✓ Đã khôi phục toàn bộ dữ liệu 20 Câu lạc bộ từ file sao lưu thành công!');
                                  } catch (err) {
                                    alert('Lỗi đọc file sao lưu: File không đúng định dạng JSON.');
                                  }
                                };
                                reader.readAsText(file);
                              }}
                              style={{ display: 'none' }}
                            />
                          </label>
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px', marginBottom: '16px' }}>
                      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '4px' }}>🌐 ĐỊA CHỈ FANPAGE CLB:</div>
                        {activeClb.fanpage ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                            <a href={activeClb.fanpage} target="_blank" rel="noreferrer" style={{ color: '#005baa', fontWeight: '600', fontSize: '13px', wordBreak: 'break-all' }}>
                              {activeClb.fanpage}
                            </a>
                            <span style={{ fontSize: '11px', background: '#dbeafe', color: '#1e40af', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>Chính thức ↗</span>
                          </div>
                        ) : (
                          <span style={{ fontSize: '13px', color: '#94a3b8' }}>Chưa khai báo fanpage</span>
                        )}
                      </div>

                      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '4px' }}>✉️ EMAIL LIÊN HỆ CLB:</div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                          {activeClb.email || 'Chưa cập nhật'}
                        </div>
                      </div>

                      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '4px' }}>📞 HOTLINE / SỐ ĐIỆN THOẠI (ZALO):</div>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#0284c7' }}>
                          {activeClb.sdt || 'Chưa cập nhật'}
                        </div>
                      </div>
                    </div>

                    {/* KHỐI THÔNG TIN GIÁO VIÊN HƯỚNG DẪN / ĐỒNG HÀNH */}
                    <div style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)', border: '1.5px solid #93c5fd', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '20px' }}>👨‍🏫</span>
                          <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e40af', textTransform: 'uppercase' }}>
                            GIÁO VIÊN HƯỚNG DẪN & CỐ VẤN ĐỒNG HÀNH CLB:
                          </span>
                        </div>
                        <span style={{ background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                          Cố vấn chuyên môn
                        </span>
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#005baa' }}>
                        {activeClb.gvHuongDan || 'Chưa cập nhật giáo viên hướng dẫn'}
                        {activeClb.toChuyenMon && <span style={{ fontWeight: 'normal', color: '#475569', marginLeft: '8px' }}>— {activeClb.toChuyenMon}</span>}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <span>📞 SĐT/Zalo: <strong>{activeClb.sdtGv || 'Chưa cập nhật'}</strong></span>
                        <span>✉️ Email: <strong>{activeClb.emailGv || 'Chưa cập nhật'}</strong></span>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '6px' }}>🎯 TÔN CHỈ & MỤC TIÊU HOẠT ĐỘNG:</div>
                        <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
                          {activeClb.moTa || 'Chưa có thông tin giới thiệu.'}
                        </p>
                      </div>

                      <div style={{ background: '#f0fdf4', padding: '14px', borderRadius: '8px', border: '1.5px solid #86efac' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#166534', marginBottom: '6px' }}>📍 ĐỊA ĐIỂM SINH HOẠT CỐ ĐỊNH / MẶC ĐỊNH:</div>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#15803d' }}>
                          {activeClubTarget.diaDiemMacDinh || 'Phòng sinh hoạt CLB / Khuôn viên trường'}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px' }}>
                          ✓ Tự động điền làm địa điểm mặc định khi đăng ký lịch tuần (vẫn được sửa khi đổi địa điểm).
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* THẺ 0: LƯỚI DANH BẠ 20 CÂU LẠC BỘ KÈM LOGO NHẬN DIỆN */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', marginBottom: '22px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px', borderBottom: '1.5px solid #f1f5f9', paddingBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>🌐</span>
                        <h4 style={{ margin: 0, color: '#005baa', fontSize: '16px' }}>
                          DANH BẠ NHẬN DIỆN 20 CÂU LẠC BỘ TRƯỜNG THPT NGUYỄN CÔNG TRỨ
                        </h4>
                      </div>
                      <div style={{ fontSize: '12px', color: '#0369a1', fontWeight: '500' }}>
                        💡 Nhấp vào thẻ CLB bất kỳ để xem tham khảo hồ sơ, nhân sự và lịch sinh hoạt
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
                      {clbList.map(c => {
                        const isCurrent = c.id === activeClb.id;
                        const cMembers = clbMembers.filter(m => String(m.clbId) === String(c.id));
                        return (
                          <div
                            key={c.id}
                            onClick={() => {
                              if (userRole === 'admin') {
                                setAdminSelectedClbId(c.id);
                              } else if (userRole === 'clb') {
                                setClbViewingId(c.id);
                              }
                            }}
                            title={userRole === 'clb' && c.id !== currentClb?.id ? `Nhấp để xem tham khảo hoạt động & hồ sơ của CLB ${c.ten}` : 'CLB đang chọn'}
                            style={{
                              border: isCurrent ? '2.5px solid #005baa' : '1px solid #e2e8f0',
                              borderRadius: '10px',
                              padding: '14px',
                              background: isCurrent ? '#eff6ff' : '#f8fafc',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              boxShadow: isCurrent ? '0 3px 10px rgba(0,91,170,0.2)' : 'none',
                              position: 'relative'
                            }}
                          >
                            {userRole === 'clb' && c.id === currentClb?.id && (
                              <span style={{ position: 'absolute', top: '-8px', right: '10px', background: '#16a34a', color: '#fff', fontSize: '10px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
                                CLB CỦA BẠN
                              </span>
                            )}
                            <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: '#fff', border: '1.5px solid #0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                              <img src={c.logo || '/logo-truong.png'} alt={c.ten} onError={(e) => { e.currentTarget.src = '/logo-truong.png'; }} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                #{c.id}. {c.ten}
                              </div>
                              <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                {c.linhVuc}
                              </div>
                              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px', display: 'flex', justifyContent: 'space-between' }}>
                                <span>👥 {cMembers.length} bạn</span>
                                {c.fanpage && (
                                  <a href={c.fanpage} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} style={{ color: '#005baa', textDecoration: 'underline', fontWeight: '500' }}>
                                    Fanpage ↗
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Thẻ 2: Thông tin Tất Cả Thành Viên Ban Chủ Nhiệm */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1.5px solid #f1f5f9', paddingBottom: '14px', marginBottom: '18px' }}>
                      <div>
                        <h4 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                          THÀNH VIÊN BAN CHỦ NHIỆM CLB ({activeClb.bcnMembers?.length || 0} ĐỒNG CHÍ)
                        </h4>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          Đội ngũ phụ trách điều hành, quản trị nhân sự và đại diện liên lạc của Câu lạc bộ
                        </div>
                      </div>

                      {(isMyOwnClub || userRole === 'admin') && (
                        <button
                          type="button"
                          onClick={() => {
                            setNewBcnForm({ hoTen: '', chucVu: 'Phó Chủ nhiệm', banPhuTrach: '', lop: '11A1', sdt: '', email: '' });
                            setShowAddBcnModal(true);
                          }}
                          style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                          ➕ Thêm Thành Viên BCN Mới
                        </button>
                      )}
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '10px 8px', width: '45px' }}>STT</th>
                            <th style={{ padding: '10px' }}>Họ và tên</th>
                            <th style={{ padding: '10px' }}>Chức vụ trong BCN</th>
                            <th style={{ padding: '10px' }}>Chi đoàn</th>
                            <th style={{ padding: '10px' }}>Số điện thoại (Zalo)</th>
                            <th style={{ padding: '10px' }}>Email liên lạc</th>
                            {(userRole === 'clb' || userRole === 'admin') && (
                              <th style={{ padding: '10px', textAlign: 'center', width: '70px' }}>Thao tác</th>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {(activeClb.bcnMembers || []).map((bcn, idx) => (
                            <tr key={bcn.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: '10px 8px', color: '#64748b' }}>{idx + 1}</td>
                              <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>{bcn.hoTen}</td>
                              <td style={{ padding: '10px' }}>
                                <span style={{ background: bcn.chucVu.includes('Chủ nhiệm') ? '#fef3c7' : '#e0f2fe', color: bcn.chucVu.includes('Chủ nhiệm') ? '#92400e' : '#0369a1', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                                  {bcn.chucVu}
                                </span>
                              </td>
                              <td style={{ padding: '10px', fontWeight: '600' }}>{bcn.lop}</td>
                              <td style={{ padding: '10px', color: '#0284c7', fontWeight: '600' }}>{bcn.sdt || '—'}</td>
                              <td style={{ padding: '10px', color: '#64748b' }}>{bcn.email || '—'}</td>
                              {(userRole === 'clb' || userRole === 'admin') && (
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteBcnMember(bcn.id)}
                                    title="Xóa thành viên BCN"
                                    style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}
                                  >
                                    ✕
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 1A: GIAO DIỆN TINH GỌN RIÊNG CHO BÍ THƯ CHI ĐOÀN LỚP */}
              {userRole === 'chidoan' && currentClass && (
                <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px', paddingBottom: '12px', borderBottom: '2px solid #e2e8f0' }}>
                    <div>
                      <h3 style={{ margin: 0, color: '#005baa', fontSize: '17px' }}>
                        📋 DANH SÁCH HỌC SINH LỚP {currentClass.ten_lop} THAM GIA CÁC CÂU LẠC BỘ
                      </h3>
                      <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px' }}>
                        Tổng hợp các bạn lớp {currentClass.ten_lop} đang sinh hoạt tại 20 CLB, chức vụ và trạng thái cộng điểm Mục VI.4 (+0.25đ/bạn nòng cốt, tối đa 3.0đ).
                      </div>
                    </div>
                    <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', padding: '8px 14px', borderRadius: '8px', textAlign: 'right' }}>
                      <div style={{ fontSize: '11px', color: '#15803d', fontWeight: 'bold' }}>ĐIỂM CỘNG MỤC VI.4</div>
                      <div style={{ fontSize: '18px', fontWeight: '800', color: '#16a34a' }}>
                        +{classClbStats[currentClass.id]?.score || '0.0'} đ
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <input
                      id="nct_clubstab_chidoan_search"
                      name="nct_clubstab_chidoan_search"
                      type="text"
                      placeholder="🔍 Tìm nhanh tên học sinh hoặc tên Câu lạc bộ..."
                      value={clbMemberSearch}
                      onChange={(e) => setClbMemberSearch(e.target.value)}
                      style={{ width: '100%', maxWidth: '380px', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>

                  <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '10px', width: '55px', textAlign: 'center' }}>STT</th>
                          <th style={{ padding: '10px' }}>Họ và tên học sinh</th>
                          <th style={{ padding: '10px' }}>Câu lạc bộ tham gia</th>
                          <th style={{ padding: '10px' }}>Chức vụ / Vai trò</th>
                          <th style={{ padding: '10px', textAlign: 'center' }}>Điều kiện cộng điểm VI.4</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const myClassMems = (clbMembers || [])
                            .filter(m => String(m.lopId) === String(currentClass.id))
                            .map(m => {
                              const clbObj = clbList.find(c => String(c.id) === String(m.clbId));
                              return { ...m, clbTen: clbObj?.ten || `CLB #${m.clbId}`, clbDissolved: clbObj?.trangThai === 'giai_the' };
                            })
                            .filter(m => {
                              if (!clbMemberSearch.trim()) return true;
                              const q = clbMemberSearch.toLowerCase();
                              return (m.hoTen || '').toLowerCase().includes(q) || (m.clbTen || '').toLowerCase().includes(q);
                            });

                          if (myClassMems.length === 0) {
                            return (
                              <tr>
                                <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                                  Hiện chưa có học sinh nào của Chi đoàn {currentClass.ten_lop} được ghi nhận trong danh sách các Câu lạc bộ.
                                </td>
                              </tr>
                            );
                          }
                          return myClassMems.map((m, idx) => (
                            <tr key={m.id || idx} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                              <td style={{ padding: '10px', textAlign: 'center', color: '#64748b', fontWeight: 'bold' }}>{idx + 1}</td>
                              <td style={{ padding: '10px', fontWeight: 'bold', color: '#1e293b' }}>{m.hoTen}</td>
                              <td style={{ padding: '10px', color: '#005baa', fontWeight: '600' }}>
                                {m.clbTen} {m.clbDissolved && <span style={{ fontSize: '11px', color: '#dc2626' }}>(Đã giải thể)</span>}
                              </td>
                              <td style={{ padding: '10px' }}>
                                <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '3px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>
                                  {m.vaiTro || 'Thành viên'}
                                </span>
                              </td>
                              <td style={{ padding: '10px', textAlign: 'center' }}>
                                {m.laNongCot && m.trangThai === 'tich_cuc' ? (
                                  <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold' }}>
                                    ✓ Nòng cốt (+0.25đ)
                                  </span>
                                ) : (
                                  <span style={{ background: '#f1f5f9', color: '#64748b', padding: '3px 10px', borderRadius: '12px', fontSize: '11.5px' }}>
                                    Thành viên thường
                                  </span>
                                )}
                              </td>
                            </tr>
                          ));
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 1B: THÀNH VIÊN & ĐỒNG BỘ ĐIỂM VI.4 (DÀNH CHO CLB & ADMIN) */}
              {(userRole !== 'chidoan' && clbSubTab === 'members') && (
                <div>
                  {/* 4 Thẻ KPI nhân sự CLB */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px', marginBottom: '20px' }}>
                    <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #005baa' }}>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>TỔNG SỐ THÀNH VIÊN</div>
                      <div style={{ fontSize: '26px', fontWeight: '800', color: '#005baa', marginTop: '4px' }}>
                        {clubMembersList.length} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>ĐVTN</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#16a34a', marginTop: '4px' }}>✓ Thuộc {uniqueClassesCount} Chi đoàn trường</div>
                    </div>

                    <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #16a34a' }}>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>NÒNG CỐT TÍCH CỰC (+0.25Đ/HS)</div>
                      <div style={{ fontSize: '26px', fontWeight: '800', color: '#16a34a', marginTop: '4px' }}>
                        {activeCoreCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>thành viên</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#0284c7', marginTop: '4px' }}>✓ Đủ điều kiện cộng điểm thi đua</div>
                    </div>

                    <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #f59e0b' }}>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>ĐIỂM THƯỞNG ĐÃ MANG VỀ CHO CÁC LỚP</div>
                      <div style={{ fontSize: '26px', fontWeight: '800', color: '#d97706', marginTop: '4px' }}>
                        +{totalPointsGiven} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>điểm</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Cộng trực tiếp mục VI.4</div>
                    </div>

                    <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #8b5cf6' }}>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>CƠ CHẾ ĐỒNG BỘ ĐIỂM</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#6d28d9', marginTop: '6px' }}>
                        Tự động 100%
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                        Bí thư lớp không cần nhập tay, tránh gian lận
                      </div>
                    </div>
                  </div>

                  {/* Thanh công cụ tìm kiếm và lọc */}
                  <div style={{ background: '#fff', borderRadius: '10px', padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '280px' }}>
                      <input id="nct_clubstab_input_3" name="nct_clubstab_input_3"
                        type="text"
                        placeholder="🔍 Tìm theo họ tên thành viên, chi đoàn..."
                        value={clbMemberSearch}
                        onChange={(e) => setClbMemberSearch(e.target.value)}
                        style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                      />
                      <select id="nct_clubstab_select_4" name="nct_clubstab_select_4"
                        value={clbMemberRoleFilter}
                        onChange={(e) => setClbMemberRoleFilter(e.target.value)}
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                      >
                        <option value="all">Tất cả chức danh</option>
                        <option value="Chủ nhiệm">Chủ nhiệm</option>
                        <option value="Phó Chủ nhiệm">Phó Chủ nhiệm</option>
                        <option value="Trưởng Ban">Trưởng Ban</option>
                        <option value="Phó Trưởng Ban">Phó Trưởng Ban</option>
                        <option value="Thành viên">Thành viên</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => setShowClbClassBreakdown(!showClbClassBreakdown)}
                        style={{ background: showClbClassBreakdown ? '#005baa' : '#f1f5f9', color: showClbClassBreakdown ? '#fff' : '#005baa', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                      >
                        📊 {showClbClassBreakdown ? 'Ẩn bảng 58 lớp' : 'Xem đối soát 58 lớp (VI.4)'}
                      </button>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const headers = ["STT", "Ho_Va_Ten", "Chi_Doan", "Khoi", "So_Dien_Thoai", "Email", "Ghi_Chu"];
                            const rows = [
                              ["1", "Nguyen Van An", "10A1", "10", "0901234567", "an.nguyen@gmail.com", "Thành viên tích cực"],
                              ["2", "Tran Thi Bich", "11B6", "11", "0901234568", "bich.tran@gmail.com", "Thành viên nòng cốt"]
                            ];
                            const csvContent = "\ufeff" + [`"DANH SÁCH THÀNH VIÊN CÂU LẠC BỘ — ${activeClb.ten}"`, `"Trường THPT Nguyễn Công Trứ — Năm học 2026 - 2027"`, "", headers.join(","), ...rows.map(r => r.join(","))].join("\n");
                            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = `Mau_Thanh_Vien_${activeClb.ma}.csv`;
                            link.click();
                          }}
                          style={{ background: '#f8fafc', color: '#005baa', border: '1px solid #cbd5e1', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                        >
                          📥 Tải Mẫu DS (.csv)
                        </button>

                        {/* Chỉ Chủ nhiệm CLB sở tại hoặc Admin mới được nộp file hoặc thêm thành viên. Bí thư Chi đoàn chỉ có quyền xem đối soát */}
                        {userRole !== 'chidoan' && (
                          <label style={{ background: '#eff6ff', color: '#0284c7', border: '1px dashed #0284c7', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}>
                            📁 Nộp File DS (.csv)
                            <input
                              type="file"
                              accept=".csv"
                              onChange={(e) => {
                                const file = e.target.files && e.target.files[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = (evt) => {
                                  try {
                                    const csvText = evt.target.result;
                                    const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
                                    const parsedMembers = [];
                                    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
                                    
                                    for (let i = 0; i < lines.length; i++) {
                                      const line = lines[i];
                                      if (line.includes('STT') || line.includes('Ho_Va_Ten') || line.includes('DANH SÁCH')) continue;
                                      const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.replace(/^"|"$/g, '').trim());
                                      if (cols.length >= 2 && cols[1]) {
                                        const hoTen = cols[1];
                                        const tenLop = cols[2] || '10A1';
                                        const targetClass = DEFAULT_CLASSES.find(c => c.ten_lop.toLowerCase() === tenLop.toLowerCase()) || { id: 1, ten_lop: '10A1' };
                                        parsedMembers.push({
                                          id: Date.now() + Math.random(),
                                          clbId: targetClbId,
                                          hoTen: hoTen,
                                          lopId: targetClass.id,
                                          tenLop: targetClass.ten_lop,
                                          vaiTro: cols[6] || 'Thành viên nòng cốt',
                                          laNongCot: true,
                                          trangThai: 'tich_cuc'
                                        });
                                      }
                                    }
                                    if (parsedMembers.length > 0) {
                                      setClbMembers(prev => {
                                        const updated = [...parsedMembers, ...prev];
                                        try {
                                          localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(updated));
                                        } catch (err) {}
                                        syncStateToSupabase('clb_members_all', updated);
                                        return updated;
                                      });
                                      try {
                                        const rowsForDb = parsedMembers.map((m, idx) => ({
                                          id: String(m.id).replace('.', '_') + '_' + idx,
                                          clb_id: m.clbId,
                                          ho_ten: m.hoTen,
                                          lop_id: m.lopId,
                                          ten_lop: m.tenLop,
                                          vai_tro: m.vaiTro,
                                          la_nong_cot: m.laNongCot,
                                          trang_thai: m.trangThai
                                        }));
                                        supabase.from('thanh_vien_clb').upsert(rowsForDb).then(() => {}).catch(() => {});
                                      } catch (err) {}
                                      alert(`✓ Đã nạp thành công ${parsedMembers.length} thành viên từ file CSV vào CLB ${activeClb.ten} và lưu vĩnh viễn!`);
                                    } else {
                                      alert('Không tìm thấy dòng dữ liệu thành viên hợp lệ trong file CSV!');
                                    }
                                  } catch (err) {
                                    alert('Lỗi đọc file CSV: ' + err.message);
                                  }
                                };
                                reader.readAsText(file, 'UTF-8');
                              }}
                              style={{ display: 'none' }}
                            />
                          </label>
                        )}

                        {(isMyOwnClub || userRole === 'admin') && (
                          <button
                            type="button"
                            onClick={() => { setPickMemberClassFilter('all'); setPickMemberSearch(''); setPickMemberSelectedIds([]); setShowPickMasterMemberModal(true); }}
                            style={{ background: '#005baa', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                          >
                            ☑️ Chọn Từ DS Toàn Trường
                          </button>
                        )}

                        {(isMyOwnClub || userRole === 'admin') && (
                          <button
                            onClick={() => setShowAddMemberModal(true)}
                            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                          >
                            ➕ Thêm thành viên
                          </button>
                        )}

                        {userRole === 'chidoan' && (
                          <span style={{ fontSize: '12px', color: '#166534', background: '#dcfce7', padding: '6px 12px', borderRadius: '6px', border: '1px solid #bbf7d0', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            👁️ Chế độ tra cứu đối soát điểm VI.4 Chi đoàn
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* BẢNG ĐỐI SOÁT 58 CHI ĐOÀN (HIỆN KHI BẤM NÚT XEM) */}
                  {showClbClassBreakdown && (
                    <div style={{ background: '#fff', borderRadius: '10px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '20px', border: '2px solid #0284c7' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <div>
                          <h4 style={{ margin: '0 0 4px', color: '#005baa', fontSize: '16px' }}>
                            BẢNG ĐỐI SOÁT ĐỒNG BỘ ĐIỂM THƯỞNG MỤC VI.4 CHO TOÀN BỘ 58 CHI ĐOÀN
                          </h4>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>
                            Công thức chuẩn hoá: <strong>+0.25 điểm / thành viên nòng cốt tích cực</strong> (trần tối đa 3.0 điểm/lớp)
                          </div>
                        </div>
                      </div>

                      <div style={{ overflowX: 'auto', maxHeight: '350px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                          <thead style={{ background: '#f8fafc', position: 'sticky', top: 0, zIndex: 5 }}>
                            <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                              <th style={{ padding: '8px 10px', width: '90px' }}>Chi đoàn</th>
                              <th style={{ padding: '8px 10px' }}>Khối</th>
                              <th style={{ padding: '8px 10px' }}>Giáo viên chủ nhiệm</th>
                              <th style={{ padding: '8px 10px', textAlign: 'center' }}>Số ĐVTN nòng cốt</th>
                              <th style={{ padding: '8px 10px' }}>Các CLB tham gia</th>
                              <th style={{ padding: '8px 10px', textAlign: 'right' }}>Điểm kết chuyển VI.4</th>
                            </tr>
                          </thead>
                          <tbody>
                            {DEFAULT_CLASSES.map(cls => {
                              const stat = classClbStats[cls.id] || { activeCount: 0, score: '0.0', clbNames: [] };
                              const isMy = currentClass && currentClass.id === cls.id;
                              return (
                                <tr key={cls.id} style={{ borderBottom: '1px solid #f1f5f9', background: isMy ? '#f0fdf4' : (stat.activeCount > 0 ? '#fff' : '#fafafa') }}>
                                  <td style={{ padding: '8px 10px', fontWeight: 'bold', color: '#005baa' }}>
                                    {cls.ten_lop} {isMy && <span style={{ color: '#16a34a' }}>★</span>}
                                  </td>
                                  <td style={{ padding: '8px 10px' }}>Khối {cls.khoi}</td>
                                  <td style={{ padding: '8px 10px' }}>{cls.gv}</td>
                                  <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 'bold', color: stat.activeCount > 0 ? '#16a34a' : '#94a3b8' }}>
                                    {stat.activeCount} bạn
                                  </td>
                                  <td style={{ padding: '8px 10px', fontSize: '12px', color: '#475569' }}>
                                    {stat.clbNames.length > 0 ? stat.clbNames.join(', ') : <span style={{ color: '#94a3b8' }}>Chưa có thành viên</span>}
                                  </td>
                                  <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 'bold', color: parseFloat(stat.score) > 0 ? '#16a34a' : '#64748b' }}>
                                    +{stat.score} đ
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* BẢNG THÀNH VIÊN CỦA CLB HIỆN TẠI */}
                  <div style={{ background: '#fff', borderRadius: '10px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <h4 style={{ margin: 0, color: '#1e293b', fontSize: '16px' }}>
                        Danh sách thành viên ({filteredClubMembers.length} / {clubMembersList.length})
                      </h4>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Đánh dấu tích xanh để xác nhận cộng điểm cho Chi đoàn
                      </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '10px 8px', width: '45px' }}>STT</th>
                            <th style={{ padding: '10px' }}>Họ và tên thành viên</th>
                            <th style={{ padding: '10px' }}>Chi đoàn lớp</th>
                            <th style={{ padding: '10px' }}>Vai trò / Chức vụ</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Xác nhận nòng cốt (+0.25đ)</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Trạng thái</th>
                            {(userRole === 'clb' || userRole === 'admin') && (
                              <th style={{ padding: '10px', textAlign: 'center', width: '70px' }}>Thao tác</th>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {filteredClubMembers.length === 0 ? (
                            <tr>
                              <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                                Chưa có thành viên nào phù hợp bộ lọc tìm kiếm.
                              </td>
                            </tr>
                          ) : (
                            filteredClubMembers.map((m, idx) => (
                              <tr key={m.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '10px 8px', color: '#64748b' }}>{idx + 1}</td>
                                <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>{m.hoTen}</td>
                                <td style={{ padding: '10px' }}>
                                  <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                                    {m.tenLop}
                                  </span>
                                </td>
                                <td style={{ padding: '10px', fontWeight: '500', color: m.vaiTro.includes('Chủ nhiệm') ? '#d97706' : '#334155' }}>
                                  {m.vaiTro}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: (userRole === 'clb' || userRole === 'admin') ? 'pointer' : 'default' }}>
                                    <input id="nct_clubstab_input_5" name="nct_clubstab_input_5"
                                      type="checkbox"
                                      checked={Boolean(m.laNongCot)}
                                      disabled={!(userRole === 'clb' || userRole === 'admin')}
                                      onChange={() => handleToggleMemberActive(m.id)}
                                      style={{ width: '16px', height: '16px', cursor: (userRole === 'clb' || userRole === 'admin') ? 'pointer' : 'default' }}
                                    />
                                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: m.laNongCot ? '#16a34a' : '#94a3b8' }}>
                                      {m.laNongCot ? '✓ Nòng cốt' : 'Dự thính'}
                                    </span>
                                  </label>
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                    Tích cực
                                  </span>
                                </td>
                                {(isMyOwnClub || userRole === 'admin') && (
                                  <td style={{ padding: '10px', textAlign: 'center' }}>
                                    <button
                                      onClick={() => handleDeleteMember(m.id)}
                                      style={{ background: '#fee2e2', border: 'none', color: '#b91c1c', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer', fontWeight: 'bold' }}
                                      title="Xóa thành viên"
                                    >
                                      ✕
                                    </button>
                                  </td>
                                )}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 2: LỊCH SINH HOẠT TUẦN & ĐIỂM DANH / BÁO CÁO (KHÔNG HIỆN VỚI CHI ĐOÀN) */}
              {userRole !== 'chidoan' && clbSubTab === 'sessions' && (
                <div>
                  {userRole === 'clb' && clbGlobalSuspension.isSuspended && (
                    <div style={{ background: '#fef3c7', border: '2px solid #f59e0b', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(245,158,11,0.1)' }}>
                      <span style={{ fontSize: '30px' }}>🔒</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '14.5px', textTransform: 'uppercase' }}>
                          LỆNH TẠM NGHỈ SINH HOẠT TOÀN BỘ 20 CÂU LẠC BỘ THEO KẾ HOẠCH NHÀ TRƯỜNG ({clbGlobalSuspension.thoiGianApDung})
                        </div>
                        <div style={{ fontSize: '13px', color: '#78350f', marginTop: '4px', lineHeight: 1.5 }}>
                          <strong>📌 Lý do của trường:</strong> {clbGlobalSuspension.lyDo}. Hệ thống tạm thời khóa chức năng đăng ký lịch sinh hoạt tuần mới. Toàn bộ thành viên và học sinh lưu ý không tập trung tại các phòng chức năng/sân bãi.
                        </div>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h3 style={{ margin: '0 0 4px', color: '#005baa', fontSize: '18px' }}>
                        LỊCH SINH HOẠT & NHẬT KÝ HOẠT ĐỘNG TUẦN
                      </h3>
                      <div style={{ fontSize: '13px', color: '#64748b' }}>
                        Ghi nhận thời gian, địa điểm, nội dung chuyên môn, báo nghỉ tuần hoặc hủy lịch đăng ký sai.
                      </div>
                    </div>
                    {(isMyOwnClub || userRole === 'admin') && (
                      clbGlobalSuspension.isSuspended && userRole !== 'admin' ? (
                        <div style={{ background: '#fef3c7', border: '1.5px solid #f59e0b', borderRadius: '8px', padding: '9px 16px', fontSize: '13px', color: '#92400e', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>🔒</span>
                          <span>Tạm khóa đăng ký (Nghỉ theo kế hoạch trường)</span>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => {
                              if (ctx.setNewSessionForm) {
                                ctx.setNewSessionForm(prev => ({
                                  ...prev,
                                  loaiLich: 'sinh_hoat',
                                  nhapBoSung: false
                                }));
                              }
                              setShowAddSessionModal(true);
                            }}
                            style={{ background: '#10b981', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(16,185,129,0.3)' }}
                          >
                            <span>➕</span> Đăng ký lịch tuần / Báo nghỉ
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (ctx.setNewSessionForm) {
                                ctx.setNewSessionForm(prev => ({
                                  ...prev,
                                  loaiLich: 'sinh_hoat',
                                  nhapBoSung: true
                                }));
                              }
                              setShowAddSessionModal(true);
                            }}
                            style={{ background: '#7c3aed', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(124,58,237,0.28)' }}
                          >
                            <span>⏪</span> Nhập bổ sung tuần đã qua
                          </button>
                          {clubSessionsList.length > 0 && handleExportClbLogCsv && (
                            <button
                              type="button"
                              onClick={() => handleExportClbLogCsv(activeClb)}
                              style={{ background: '#fff', color: '#005baa', border: '1.5px solid #005baa', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                            >
                              <span>📥</span> Xuất Nhật Ký GVHD (.csv)
                            </button>
                          )}
                        </div>
                      )
                    )}
                  </div>

                  {/* BẢNG NHẬT KÝ HOẠT ĐỘNG TUẦN CLB (MINH CHỨNG QUYỀN LỢI GVHD) */}
                  {clubSessionsList.length > 0 && (() => {
                    const sortedLogSessions = [...clubSessionsList].sort((a, b) => {
                      const wa = parseInt(String(a.tuanThu || '').replace(/\D/g, ''), 10) || 999;
                      const wb = parseInt(String(b.tuanThu || '').replace(/\D/g, ''), 10) || 999;
                      if (wa !== wb) return wa - wb;
                      return String(a.ngay || '').localeCompare(String(b.ngay || ''));
                    });
                    const approvedCount = sortedLogSessions.filter(s => s.trangThai === 'da_duyet' && s.loaiLich !== 'nghi_sinh_hoat').length;
                    const activeSessionCount = sortedLogSessions.filter(s => s.loaiLich !== 'nghi_sinh_hoat').length;
                    return (
                      <div style={{ background: '#fff', border: '1.5px solid #cbd5e1', borderRadius: '10px', padding: '16px 18px', marginBottom: '22px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
                          <div>
                            <h4 style={{ margin: 0, color: '#005baa', fontSize: '15.5px' }}>
                              📒 BẢNG NHẬT KÝ THEO DÕI HOẠT ĐỘNG TUẦN — {activeClb.ten}
                            </h4>
                            <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '3px' }}>
                              Giáo viên hướng dẫn: <strong style={{ color: '#0f172a' }}>{activeClb.gvHuongDan || 'Chưa cập nhật'}</strong> • Tổng buổi sinh hoạt: <strong style={{ color: '#005baa' }}>{activeSessionCount}</strong> (Đã duyệt: <strong style={{ color: '#16a34a' }}>{approvedCount}</strong>)
                            </div>
                          </div>
                          {handleExportClbLogCsv && (
                            <button
                              type="button"
                              onClick={() => handleExportClbLogCsv(activeClb)}
                              style={{ background: '#f0f9ff', color: '#0369a1', border: '1px solid #bae6fd', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                            >
                              📥 Tải Bảng Nhật Ký (.csv)
                            </button>
                          )}
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                            <thead>
                              <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1', color: '#334155' }}>
                                <th style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>Tuần</th>
                                <th style={{ padding: '9px 8px', whiteSpace: 'nowrap' }}>Thời gian</th>
                                <th style={{ padding: '9px 8px' }}>Địa điểm</th>
                                <th style={{ padding: '9px 8px' }}>Nội dung sinh hoạt</th>
                                <th style={{ padding: '9px 8px', textAlign: 'center', whiteSpace: 'nowrap' }}>Điểm danh</th>
                                <th style={{ padding: '9px 8px' }}>Nhận xét đánh giá</th>
                                <th style={{ padding: '9px 8px', textAlign: 'center', whiteSpace: 'nowrap' }}>Minh chứng & Duyệt</th>
                              </tr>
                            </thead>
                            <tbody>
                              {sortedLogSessions.map((s, i) => {
                                const isOff = s.loaiLich === 'nghi_sinh_hoat';
                                const pct = !isOff && s.tongSo > 0 ? Math.round(((s.coMat || 0) / s.tongSo) * 100) : 0;
                                return (
                                  <tr key={s.id || i} style={{ borderBottom: '1px solid #e2e8f0', background: isOff ? '#fffbeb' : (i % 2 === 0 ? '#fff' : '#fafafa') }}>
                                    <td style={{ padding: '8px', fontWeight: 'bold', color: '#005baa', whiteSpace: 'nowrap' }}>
                                      {s.tuanThu || '—'}
                                      {s.nhapBoSung && (
                                        <div style={{ fontSize: '10px', color: '#7c3aed', fontWeight: 'bold' }}>⏪ Bổ sung</div>
                                      )}
                                    </td>
                                    <td style={{ padding: '8px', whiteSpace: 'nowrap', color: '#334155' }}>
                                      <div><strong>{s.ngay}</strong></div>
                                      <div style={{ fontSize: '11px', color: '#64748b' }}>{s.gio}</div>
                                    </td>
                                    <td style={{ padding: '8px', color: '#334155' }}>{s.diaDiem || '—'}</td>
                                    <td style={{ padding: '8px', color: '#1e293b', maxWidth: '240px' }}>{s.noiDung}</td>
                                    <td style={{ padding: '8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                      {isOff ? (
                                        <span style={{ color: '#b45309', fontWeight: 'bold' }}>Báo nghỉ</span>
                                      ) : (
                                        <span style={{ fontWeight: 'bold', color: pct >= 85 ? '#16a34a' : '#d97706' }}>
                                          {s.coMat || 0}/{s.tongSo || 0} ({pct}%)
                                        </span>
                                      )}
                                    </td>
                                    <td style={{ padding: '8px', color: '#475569', maxWidth: '220px' }}>
                                      {s.danhGia || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Chưa cập nhật</span>}
                                    </td>
                                    <td style={{ padding: '8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                                        <span style={{ background: s.trangThai === 'da_duyet' ? '#dcfce7' : '#fef3c7', color: s.trangThai === 'da_duyet' ? '#15803d' : '#b45309', padding: '2px 7px', borderRadius: '10px', fontSize: '10.5px', fontWeight: 'bold' }}>
                                          {s.trangThai === 'da_duyet' ? '✓ Đã duyệt' : '⏳ Chờ duyệt'}
                                        </span>
                                        {s.linkMinhChung && (
                                          <a href={s.linkMinhChung} target="_blank" rel="noreferrer" style={{ fontSize: '11px', color: '#0284c7', textDecoration: 'underline' }}>
                                            🔗 Minh chứng
                                          </a>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Danh sách buổi sinh hoạt */}
                  {clubSessionsList.length === 0 ? (
                    <div style={{ background: '#f8fafc', padding: '30px', borderRadius: '10px', textAlign: 'center', border: '1.5px dashed #cbd5e1' }}>
                      <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>🗓️</span>
                      <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '15px' }}>
                        Chưa có lịch sinh hoạt hoặc lịch báo nghỉ nào được tạo.
                      </div>
                      <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                        Bấm nút <strong>"➕ Đăng ký lịch tuần / Báo nghỉ"</strong> ở trên để đăng ký lịch tập luyện hoặc thông báo tạm hoãn sinh hoạt.
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '18px' }}>
                      {clubSessionsList.map(sess => {
                        const isOff = sess.loaiLich === 'nghi_sinh_hoat';
                        const percentAtt = sess.tongSo > 0 ? Math.round(((sess.coMat || sess.tongSo) / sess.tongSo) * 100) : 100;
                        return (
                          <div 
                            key={sess.id} 
                            style={{ 
                              background: isOff ? '#fffbeb' : '#fff', 
                              borderRadius: '10px', 
                              padding: '20px', 
                              boxShadow: '0 2px 8px rgba(0,0,0,0.06)', 
                              borderTop: isOff ? (sess.trangThai === 'da_duyet' ? '4px solid #16a34a' : '4px solid #f59e0b') : (sess.trangThai === 'da_duyet' ? '4px solid #16a34a' : '4px solid #0284c7'),
                              border: isOff ? '1px solid #fde68a' : '1px solid #e2e8f0',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between'
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                                  <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                                    TUẦN {sess.tuanThu}
                                  </span>
                                  {isOff && (
                                    <span style={{ background: '#fef3c7', color: '#b45309', padding: '3px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #fde68a' }}>
                                      ⏸️ BÁO NGHỈ TUẦN
                                    </span>
                                  )}
                                </div>
                                <span style={{ background: sess.trangThai === 'da_duyet' ? '#dcfce7' : '#fef3c7', color: sess.trangThai === 'da_duyet' ? '#15803d' : '#b45309', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                                  {sess.trangThai === 'da_duyet' ? (isOff ? '✓ Đã duyệt báo nghỉ' : '✓ Đã phê duyệt') : '⏳ Chờ phê duyệt'}
                                </span>
                              </div>

                              {isOff ? (
                                <div style={{ marginBottom: '14px' }}>
                                  <div style={{ fontSize: '13px', color: '#92400e', marginBottom: '6px', fontWeight: 'bold' }}>
                                    📅 Ngày báo nghỉ: {sess.ngay} ({sess.gio})
                                  </div>
                                  <div style={{ background: '#fff', padding: '10px 12px', borderRadius: '6px', fontSize: '13px', color: '#78350f', border: '1px solid #fde68a', lineHeight: 1.5, marginBottom: '8px' }}>
                                    <strong>📌 Lý do nghỉ:</strong> {sess.noiDung}
                                  </div>
                                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                                    ℹ️ Đã gửi thông báo nghỉ sinh hoạt đúng quy định, không bị trừ điểm nề nếp.
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '6px' }}>
                                    📅 <strong>{sess.ngay}</strong> • ⏰ {sess.gio}
                                  </div>
                                  <div style={{ fontSize: '13px', color: '#334155', fontWeight: '600', marginBottom: '12px' }}>
                                    📍 {sess.diaDiem}
                                  </div>

                                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', fontSize: '13px', color: '#1e293b', marginBottom: '14px', lineHeight: 1.5 }}>
                                    <strong>Chủ đề:</strong> {sess.noiDung}
                                  </div>

                                  {/* Quân số điểm danh */}
                                  <div style={{ marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                                      <span style={{ color: '#64748b', fontWeight: 'bold' }}>Điểm danh có mặt:</span>
                                      <span style={{ fontWeight: 'bold', color: percentAtt >= 90 ? '#16a34a' : '#d97706' }}>
                                        {sess.coMat || sess.tongSo} / {sess.tongSo} bạn ({percentAtt}%)
                                      </span>
                                    </div>
                                    <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                      <div style={{ width: `${percentAtt}%`, height: '100%', background: percentAtt >= 90 ? '#16a34a' : '#d97706' }}></div>
                                    </div>
                                  </div>

                                  {/* Báo cáo kết quả */}
                                  {sess.danhGia ? (
                                    <div style={{ fontSize: '12px', color: '#475569', background: '#f1f5f9', padding: '8px 10px', borderRadius: '4px', marginBottom: '14px' }}>
                                      <strong>Kết quả:</strong> {sess.danhGia}
                                    </div>
                                  ) : (
                                    <div style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic', marginBottom: '14px' }}>
                                      Chưa nộp biên bản / hình ảnh kết quả buổi sinh hoạt.
                                    </div>
                                  )}
                                </>
                              )}
                            </div>

                            {/* HÀNG NÚT THAO TÁC CỦA CARD */}
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                              {(isMyOwnClub || userRole === 'admin') && !isOff && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenReportModal(sess)}
                                  style={{ flex: 1, padding: '7px 10px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                                >
                                  📝 Báo cáo
                                </button>
                              )}
                              {userRole === 'admin' && sess.trangThai !== 'da_duyet' && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveSession(sess.id)}
                                  style={{ padding: '7px 14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                                >
                                  {isOff ? '✓ Duyệt báo nghỉ' : '✓ Duyệt lịch'}
                                </button>
                              )}
                              {(isMyOwnClub || userRole === 'admin') && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSession(sess.id)}
                                  style={{ padding: '7px 10px', background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                  title="Xóa lịch đăng ký sai hoặc lịch báo nghỉ để điều chỉnh lại"
                                >
                                  <span>🗑️</span>
                                  <span>{isOff ? 'Xóa báo nghỉ' : 'Xóa lịch'}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* PHÂN HỆ 3: THEO DÕI HOẠT ĐỘNG VÀ QUÂN SỐ SINH HOẠT HÀNG TUẦN (KHÔNG HIỆN VỚI CHI ĐOÀN) */}
              {userRole !== 'chidoan' && clbSubTab === 'quality' && (
                <div>
                  <div style={{ background: 'linear-gradient(135deg, #005baa 0%, #0369a1 100%)', color: '#fff', borderRadius: '12px', padding: '22px 24px', marginBottom: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ background: 'rgba(255,255,255,0.25)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>THEO DÕI HOẠT ĐỘNG THỰC TẾ</span>
                        <span style={{ fontSize: '12px', opacity: 0.9 }}>Năm học 2026 - 2027</span>
                      </div>
                      <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '800' }}>
                        NHẬT KÝ & THEO DÕI SINH HOẠT HÀNG TUẦN (20 CÂU LẠC BỘ)
                      </h3>
                      <p style={{ margin: '6px 0 0', fontSize: '13px', opacity: 0.9 }}>
                        Theo dõi quân số thực tế tham gia sinh hoạt, tuần tổ chức chuyên môn và tuần nghỉ sinh hoạt (ôn thi, lễ) của các Câu lạc bộ.
                      </p>
                    </div>


                  </div>

                  {/* BẢNG THEO DÕI TIẾN TRÌNH SINH HOẠT 20 CLB */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                    <h3 style={{ margin: '0 0 14px', color: '#005baa', fontSize: '16px' }}>
                      BẢNG TỔNG HỢP TIẾN ĐỘ SINH HOẠT & QUÂN SỐ THEO TUẦN (20 CLB)
                    </h3>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
                            <th style={{ padding: '10px 8px', textAlign: 'left' }}>STT</th>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Tên Câu Lạc Bộ</th>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Lĩnh vực</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Tổng thành viên</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Tuần sinh hoạt gần nhất</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Quân số tham gia</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Trạng thái tuần</th>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Địa điểm & Ghi chú</th>
                          </tr>
                        </thead>
                        <tbody>
                          {clbList.map((c, idx) => {
                            const cMembers = clbMembers.filter(m => String(m.clbId) === String(c.id));
                            const cSessionsList = clbSessions.filter(s => String(s.clbId) === String(c.id));
                            const latestSession = cSessionsList[0] || null;
                            const isOdd = idx % 2 === 0;
                            return (
                              <tr key={c.id} style={{ borderBottom: '1px solid #e2e8f0', background: isOdd ? '#fff' : '#fcfcfc' }}>
                                <td style={{ padding: '10px 8px', color: '#64748b' }}>{idx + 1}</td>
                                <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>
                                  {c.ten}
                                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>Mã: {c.ma}</div>
                                </td>
                                <td style={{ padding: '10px', color: '#475569' }}>{c.linhVuc}</td>
                                <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: cMembers.length > 0 ? '#005baa' : '#64748b' }}>
                                  {cMembers.length} bạn
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  {latestSession ? `Tuần ${latestSession.tuanThu || '—'} (${latestSession.ngay})` : <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Chưa có lịch sinh hoạt</span>}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: latestSession?.coMat ? '#16a34a' : '#64748b' }}>
                                  {latestSession ? `${latestSession.coMat || 0} / ${latestSession.tongSo || cMembers.length || 0}` : '—'}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  {latestSession ? (
                                    <span style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #86efac', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                      🟢 Đã đăng ký ({latestSession.gio || '15:30 - 17:00'})
                                    </span>
                                  ) : (
                                    <span style={{ background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', padding: '3px 8px', borderRadius: '4px', fontSize: '11px' }}>
                                      ⚪ Chưa đăng ký tuần này
                                    </span>
                                  )}
                                </td>
                                <td style={{ padding: '10px', fontSize: '12px', color: '#334155' }}>
                                  {latestSession?.diaDiem || c.diaDiemMacDinh || 'Phòng sinh hoạt CLB / Khuôn viên trường'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

            </div>
          );
        })()}

        {/* TAB 03: ĐỀ CỬ KHEN THƯỞNG */}

    </>
  );
}
