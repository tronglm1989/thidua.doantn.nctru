import React from 'react';
import { DEFAULT_DIALOGUE_EVENTS, DEFAULT_DIALOGUE_TOPICS } from '../../data/criteriaAndYears';

export default function DialogueTab({ ctx }) {
  const {
    activeTab, currentClass, dialogueDelegates, dialogueEvents, dialogueList, dialoguePeriodFilter, dialogueScopeTab, dialogueSearch, dialogueStatusFilter, dialogueTopicFilter, handleDownloadDelegateTemplate, handleExportDelegatesToExcel, handleExportDialoguesToExcel, handleOpenConfigEventModal, handleOpenDelegateModal, isSuperAdmin, selectedAcademicYear, setDialoguePeriodFilter, setDialogueScopeTab, setDialogueSearch, setDialogueStatusFilter, setDialogueTopicFilter, setNewDialogueForm, setReplyDialogueForm, setSelectedDialogueForReply, setShowNewDialogueModal, setShowReplyDialogueModal, userRole
  } = ctx;

  return (
    <>
        {activeTab === 'dialogue' && (() => {
          // 1. Dữ liệu sự kiện của đợt hiện tại
          const currentEv = dialogueEvents[dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2'] || DEFAULT_DIALOGUE_EVENTS[dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2'];
          const isDirectEvent = dialoguePeriodFilter === 'HK1' || dialoguePeriodFilter === 'HK2';
          
          // Lọc danh sách đại biểu theo đợt được chọn
          const currentPeriodDelegates = dialogueDelegates.filter(d => d.dot === (dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2') && (!d.namHoc || d.namHoc === selectedAcademicYear));
          const myClassDelegates = userRole === 'chidoan' && currentClass 
            ? currentPeriodDelegates.filter(d => d.lopId === currentClass.id || d.tenLop === currentClass.ten_lop) 
            : [];
          const uniqueConfirmedClassesCount = new Set(currentPeriodDelegates.map(d => d.tenLop)).size;

          // 2. Lọc danh sách ý kiến theo quyền và bộ lọc
          const filteredDialogues = dialogueList.filter(item => {
            // Phân quyền xem ý kiến:
            if (userRole === 'admin') {
              // Bảo mật: Chỉ Trợ lý thanh niên (isSuperAdmin) mới có quyền xem ý kiến riêng tư và trả lời đối thoại
              if (!isSuperAdmin) {
                if (item.phamViPhanHoi !== 'cong_khai') return false;
              } else {
                if (dialogueScopeTab === 'rieng_tu' && item.phamViPhanHoi !== 'rieng_tu') return false;
                if (dialogueScopeTab === 'cong_khai' && item.phamViPhanHoi !== 'cong_khai') return false;
              }
            } else if (userRole === 'chidoan' && currentClass) {
              const isMyClass = (item.lopId && item.lopId === currentClass.id) || (item.lopTen && item.lopTen === currentClass.ten_lop);
              const isPublic = item.phamViPhanHoi === 'cong_khai';
              if (!isMyClass && !isPublic) return false;
              if (dialogueScopeTab === 'my_class' && !isMyClass) return false;
            } else {
              if (item.phamViPhanHoi !== 'cong_khai') return false;
            }

            // Bộ lọc đợt đối thoại (HK1, HK2, thuong_xuyen)
            if (dialoguePeriodFilter !== 'all' && item.dot !== dialoguePeriodFilter) return false;
            // Bộ lọc chuyên đề
            if (dialogueTopicFilter !== 'all' && item.chuDe !== dialogueTopicFilter) return false;
            // Bộ lọc trạng thái xử lý
            if (dialogueStatusFilter !== 'all' && item.trangThai !== dialogueStatusFilter) return false;
            // Ô tìm kiếm
            if (dialogueSearch) {
              const s = dialogueSearch.toLowerCase();
              return item.tieuDe.toLowerCase().includes(s) || item.noiDung.toLowerCase().includes(s) || (item.traLoi?.noiDungTraLoi || '').toLowerCase().includes(s) || (item.lopTen || '').toLowerCase().includes(s);
            }
            return true;
          });

          // Thống kê phân quyền
          const myClassCount = userRole === 'chidoan' && currentClass 
            ? dialogueList.filter(d => (d.lopId === currentClass.id || d.lopTen === currentClass.ten_lop) && (dialoguePeriodFilter === 'all' || d.dot === dialoguePeriodFilter)).length 
            : 0;
          const answeredCount = filteredDialogues.filter(d => d.trangThai === 'da_tra_loi').length;
          const pendingCount = filteredDialogues.length - answeredCount;

          return (
            <div style={{ marginBottom: '35px' }}>
              
              {/* HEADER DIỄN ĐÀN ĐỐI THOẠI */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: 'linear-gradient(135deg, #0284c7 0%, #005baa 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', color: '#fff', boxShadow: '0 4px 12px rgba(0,91,170,0.25)' }}>
                      💬
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                          KÊNH DÂN CHỦ TRƯỜNG HỌC
                        </span>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>Năm học {selectedAcademicYear}</span>
                      </div>
                      <h2 style={{ margin: '4px 0 0', color: '#005baa', fontSize: '22px' }}>
                        DIỄN ĐÀN LẮNG NGHE TÂM TƯ & ĐỐI THOẠI LÃNH ĐẠO - HỌC SINH
                      </h2>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {/* Nút 1: Gửi phản ánh thường xuyên 24/7 (Luôn mở) */}
                    <button
                      type="button"
                      onClick={() => {
                        setNewDialogueForm({
                          dot: 'thuong_xuyen',
                          chuDe: 'co_so_vat_chat',
                          tieuDe: '',
                          noiDung: '',
                          isAnonymous: false,
                          nguoiGui: '',
                          linkMinhChung: ''
                        });
                        setShowNewDialogueModal(true);
                      }}
                      style={{ background: '#d97706', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(217,119,6,0.3)' }}
                    >
                      <span>⚡</span> Gửi Phản Ánh Thường Xuyên (24/7)
                    </button>

                    {/* Nút 2: Gửi ý kiến đợt đối thoại định kỳ (Chỉ khi Admin mở) */}
                    {isDirectEvent && (
                      <button
                        type="button"
                        onClick={() => {
                          if (currentEv.trangThai === 'dang_mo') {
                            setNewDialogueForm({
                              dot: currentEv.dot,
                              chuDe: 'hoc_tap',
                              tieuDe: '',
                              noiDung: '',
                              isAnonymous: false,
                              nguoiGui: '',
                              linkMinhChung: ''
                            });
                            setShowNewDialogueModal(true);
                          } else {
                            alert(`⚠️ Đợt đối thoại trực tiếp ${currentEv.dot === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} hiện chưa mở tiếp nhận ý kiến. Chi đoàn có thể gửi phản ánh ngay qua Kênh thường xuyên (24/7)!`);
                          }
                        }}
                        style={{ 
                          background: currentEv.trangThai === 'dang_mo' ? '#005baa' : '#f1f5f9', 
                          color: currentEv.trangThai === 'dang_mo' ? '#fff' : '#64748b', 
                          border: currentEv.trangThai === 'dang_mo' ? 'none' : '1px solid #cbd5e1', 
                          padding: '9px 16px', 
                          borderRadius: '8px', 
                          fontWeight: 'bold', 
                          fontSize: '13px', 
                          cursor: 'pointer', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '6px', 
                          boxShadow: currentEv.trangThai === 'dang_mo' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' 
                        }}
                      >
                        <span>{currentEv.trangThai === 'dang_mo' ? '➕' : '🔒'}</span> 
                        {currentEv.trangThai === 'dang_mo' ? `Đóng Góp Ý Kiến Đợt ${currentEv.dot === 'HK1' ? 'HK I' : 'HK II'}` : `Đợt ${currentEv.dot === 'HK1' ? 'HK I' : 'HK II'} Chưa Mở`}
                      </button>
                    )}

                    {/* Nút xuất báo cáo dành riêng cho Admin */}
                    {userRole === 'admin' && isSuperAdmin && (
                      <button
                        type="button"
                        onClick={handleExportDialoguesToExcel}
                        style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                        title="Tải toàn bộ báo cáo ý kiến đối thoại toàn trường (Bảo mật cho Admin)"
                      >
                        <span>📥</span> Xuất Báo Cáo Ý Kiến (Admin)
                      </button>
                    )}
                  </div>
                </div>

                {/* THANH CHUYỂN 3 PHÂN HỆ: KÊNH THƯỜNG XUYÊN 24/7 • ĐỢT 1 (HK1) • ĐỢT 2 (HK2) */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px', marginBottom: '18px' }}>
                  <button
                    type="button"
                    onClick={() => { setDialoguePeriodFilter('thuong_xuyen'); }}
                    style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: dialoguePeriodFilter === 'thuong_xuyen' ? '#005baa' : '#f1f5f9', color: dialoguePeriodFilter === 'thuong_xuyen' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: dialoguePeriodFilter === 'thuong_xuyen' ? '0 2px 8px rgba(0,91,170,0.3)' : 'none' }}
                  >
                    <span>🔄</span> 01. Kênh Phản Ánh Thường Xuyên (24/7)
                    <span style={{ background: dialoguePeriodFilter === 'thuong_xuyen' ? 'rgba(255,255,255,0.25)' : '#dcfce7', color: dialoguePeriodFilter === 'thuong_xuyen' ? '#fff' : '#15803d', padding: '2px 7px', borderRadius: '10px', fontSize: '11px' }}>
                      🟢 Luôn mở
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setDialoguePeriodFilter('HK1'); }}
                    style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: dialoguePeriodFilter === 'HK1' ? '#005baa' : '#f1f5f9', color: dialoguePeriodFilter === 'HK1' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: dialoguePeriodFilter === 'HK1' ? '0 2px 8px rgba(0,91,170,0.3)' : 'none' }}
                  >
                    <span>🍁</span> 02. Đợt 1: Đối Thoại Trực Tiếp Học Kỳ I
                    <span style={{ 
                      background: dialogueEvents['HK1']?.trangThai === 'dang_mo' ? (dialoguePeriodFilter === 'HK1' ? 'rgba(255,255,255,0.25)' : '#dcfce7') : (dialoguePeriodFilter === 'HK1' ? 'rgba(255,255,255,0.25)' : '#e2e8f0'), 
                      color: dialogueEvents['HK1']?.trangThai === 'dang_mo' ? (dialoguePeriodFilter === 'HK1' ? '#fff' : '#15803d') : (dialoguePeriodFilter === 'HK1' ? '#fff' : '#64748b'), 
                      padding: '2px 7px', borderRadius: '10px', fontSize: '11px' 
                    }}>
                      {dialogueEvents['HK1']?.trangThai === 'dang_mo' ? '🟢 Đang mở' : (dialogueEvents['HK1']?.trangThai === 'da_khoa' ? '🔴 Đã khóa' : (dialogueEvents['HK1']?.trangThai === 'da_dien_ra' ? '⚪ Đã diễn ra' : '🟡 Chưa mở'))}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setDialoguePeriodFilter('HK2'); }}
                    style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: dialoguePeriodFilter === 'HK2' ? '#005baa' : '#f1f5f9', color: dialoguePeriodFilter === 'HK2' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: dialoguePeriodFilter === 'HK2' ? '0 2px 8px rgba(0,91,170,0.3)' : 'none' }}
                  >
                    <span>🌸</span> 03. Đợt 2: Đối Thoại Trực Tiếp Học Kỳ II
                    <span style={{ 
                      background: dialogueEvents['HK2']?.trangThai === 'dang_mo' ? (dialoguePeriodFilter === 'HK2' ? 'rgba(255,255,255,0.25)' : '#dcfce7') : (dialoguePeriodFilter === 'HK2' ? 'rgba(255,255,255,0.25)' : '#e2e8f0'), 
                      color: dialogueEvents['HK2']?.trangThai === 'dang_mo' ? (dialoguePeriodFilter === 'HK2' ? '#fff' : '#15803d') : (dialoguePeriodFilter === 'HK2' ? '#fff' : '#64748b'), 
                      padding: '2px 7px', borderRadius: '10px', fontSize: '11px' 
                    }}>
                      {dialogueEvents['HK2']?.trangThai === 'dang_mo' ? '🟢 Đang mở' : (dialogueEvents['HK2']?.trangThai === 'da_khoa' ? '🔴 Đã khóa' : (dialogueEvents['HK2']?.trangThai === 'da_dien_ra' ? '⚪ Đã diễn ra' : '🟡 Chưa mở'))}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setDialoguePeriodFilter('all'); }}
                    style={{ padding: '9px 16px', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: dialoguePeriodFilter === 'all' ? '#0284c7' : '#f1f5f9', color: dialoguePeriodFilter === 'all' ? '#fff' : '#475569' }}
                  >
                    Tất cả ý kiến ({dialogueList.length})
                  </button>
                </div>

                {/* KHỐI BANNER THÔNG TIN HOẠT ĐỘNG ĐỐI THOẠI TRỰC TIẾP (KHI CHỌN HK1 HOẶC HK2) */}
                {isDirectEvent && (
                  <div style={{ background: currentEv.trangThai === 'dang_mo' ? 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)' : '#f8fafc', border: currentEv.trangThai === 'dang_mo' ? '1.5px solid #0284c7' : '1px solid #cbd5e1', borderRadius: '10px', padding: '20px', marginBottom: '22px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px', marginBottom: '14px' }}>
                      <div style={{ flex: 1, minWidth: '280px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ 
                            background: currentEv.trangThai === 'dang_mo' ? '#16a34a' : (currentEv.trangThai === 'da_khoa' ? '#ef4444' : (currentEv.trangThai === 'da_dien_ra' ? '#64748b' : '#eab308')), 
                            color: currentEv.trangThai === 'chua_mo' ? '#713f12' : '#fff', 
                            padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' 
                          }}>
                            {currentEv.trangThai === 'dang_mo' ? '🟢 ĐANG MỞ TIẾP NHẬN Ý KIẾN & CỬ ĐẠI BIỂU' : (currentEv.trangThai === 'da_khoa' ? '🔴 ĐÃ KHÓA SỔ TIẾP NHẬN Ý KIẾN' : (currentEv.trangThai === 'da_dien_ra' ? '⚪ ĐÃ HOÀN TẤT PHIÊN ĐỐI THOẠI' : '🟡 CHƯA MỞ TIẾP NHẬN Ý KIẾN (KẾ HOẠCH DỰ KIẾN)'))}
                          </span>
                          <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#005baa' }}>
                            {currentEv.dot === 'HK1' ? 'HỌC KỲ I' : 'HỌC KỲ II'}
                          </span>
                        </div>
                        <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '19px', fontWeight: '800' }}>
                          {currentEv.ten}
                        </h3>
                        <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
                          • 🕒 Thời gian: <strong>{currentEv.thoiGian}</strong><br />
                          • 📍 Địa điểm: <strong>{currentEv.diaDiem}</strong><br />
                          • 🏛️ Thành phần chủ trì: <strong>{currentEv.thanhPhan}</strong><br />
                          • ⏳ Hạn chót nộp ý kiến & cử ĐB: <strong style={{ color: currentEv.trangThai === 'dang_mo' ? '#b91c1c' : '#64748b' }}>{currentEv.hanChot}</strong><br />
                          • 👥 Quy định đại biểu: <strong style={{ color: '#005baa' }}>{currentEv.soDaiBieuMoiLop} đại biểu / Chi đoàn</strong> (Bí thư & Lớp trưởng hoặc ĐVTN tiêu biểu).
                        </div>

                        {currentEv.trangThai !== 'dang_mo' && userRole === 'chidoan' && (
                          <div style={{ marginTop: '12px', padding: '10px 14px', background: '#fff', borderRadius: '8px', border: '1px solid #fed7aa', fontSize: '12.5px', color: '#9a3412', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                            <span>ℹ️ Đợt đối thoại này hiện chưa mở tiếp nhận ý kiến. Chi đoàn có thể gửi phản ánh qua Kênh thường xuyên (24/7).</span>
                            <button
                              type="button"
                              onClick={() => {
                                setDialoguePeriodFilter('thuong_xuyen');
                                setNewDialogueForm({
                                  dot: 'thuong_xuyen',
                                  chuDe: 'co_so_vat_chat',
                                  tieuDe: '',
                                  noiDung: '',
                                  isAnonymous: false,
                                  nguoiGui: '',
                                  linkMinhChung: ''
                                });
                                setShowNewDialogueModal(true);
                              }}
                              style={{ background: '#d97706', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontWeight: 'bold', fontSize: '11.5px', cursor: 'pointer' }}
                            >
                              Gửi Phản Ánh Thường Xuyên ➜
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Các nút thao tác nghiệp vụ cho Đợt đối thoại */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '220px' }}>
                        {userRole === 'admin' ? (
                          <>
                            {isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => handleOpenConfigEventModal(currentEv.dot)}
                                style={{ background: '#005baa', color: '#fff', border: 'none', padding: '9px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}
                              >
                                ⚙️ Thiết Lập Lịch & Quy Chế (Trợ Lý TN)
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleExportDelegatesToExcel(currentEv.dot)}
                              style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '9px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}
                            >
                              📥 Xuất DS Đại Biểu 58 Lớp
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadDelegateTemplate(currentEv.dot)}
                              style={{ background: '#f8fafc', color: '#0284c7', border: '1px solid #0284c7', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}
                            >
                              📥 Tải Mẫu File Đại Biểu (.csv)
                            </button>
                          </>
                        ) : userRole === 'chidoan' ? (
                          <>
                            {currentEv.trangThai === 'dang_mo' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setNewDialogueForm({
                                    dot: currentEv.dot,
                                    chuDe: 'hoc_tap',
                                    tieuDe: '',
                                    noiDung: '',
                                    isAnonymous: false,
                                    nguoiGui: '',
                                    linkMinhChung: ''
                                  });
                                  setShowNewDialogueModal(true);
                                }}
                                style={{ background: '#005baa', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
                              >
                                <span>➕</span> Gửi Ý Kiến Đóng Góp ({currentEv.dot === 'HK1' ? 'HK I' : 'HK II'})
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (currentEv.trangThai === 'dang_mo') {
                                  handleOpenDelegateModal(currentEv.dot);
                                } else {
                                  alert('⚠️ Đợt đối thoại này hiện chưa mở cổng tiếp nhận danh sách cử đại biểu.');
                                }
                              }}
                              style={{ 
                                background: currentEv.trangThai === 'dang_mo' ? '#16a34a' : '#f1f5f9', 
                                color: currentEv.trangThai === 'dang_mo' ? '#fff' : '#64748b', 
                                border: currentEv.trangThai === 'dang_mo' ? 'none' : '1px solid #cbd5e1', 
                                padding: '10px 16px', 
                                borderRadius: '6px', 
                                fontWeight: 'bold', 
                                fontSize: '13px', 
                                cursor: currentEv.trangThai === 'dang_mo' ? 'pointer' : 'not-allowed', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '6px', 
                                justifyContent: 'center', 
                                boxShadow: currentEv.trangThai === 'dang_mo' ? '0 2px 6px rgba(22,163,74,0.3)' : 'none' 
                              }}
                            >
                              <span>📋</span> Cử & Nộp DS Đại Biểu Lớp ({myClassDelegates.length > 0 ? `${myClassDelegates.length} bạn` : 'Chưa nộp'})
                            </button>
                            {currentEv.trangThai === 'dang_mo' && (
                              <button
                                type="button"
                                onClick={() => handleDownloadDelegateTemplate(currentEv.dot)}
                                style={{ background: '#fff', color: '#005baa', border: '1px solid #005baa', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}
                              >
                                📥 Tải File Mẫu (.csv)
                              </button>
                            )}
                          </>
                        ) : null}
                      </div>
                    </div>

                    {/* Khối 3 chỉ số tiến độ đối thoại trực tiếp */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', borderTop: '1px solid #cbd5e1', paddingTop: '12px' }}>
                      <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Chi đoàn đã cử đại biểu</div>
                        <div style={{ fontSize: '20px', fontWeight: '800', color: '#005baa' }}>
                          {uniqueConfirmedClassesCount} / 58 <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#64748b' }}>lớp ({Math.round((uniqueConfirmedClassesCount / 58) * 100)}%)</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Tổng số đại biểu chính thức</div>
                        <div style={{ fontSize: '20px', fontWeight: '800', color: '#16a34a' }}>
                          {currentPeriodDelegates.length} <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#64748b' }}>học sinh toàn trường</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Tình trạng lớp bạn ({currentClass?.ten_lop || 'Chưa đăng nhập'})</div>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: myClassDelegates.length > 0 ? '#15803d' : '#b45309', marginTop: '4px' }}>
                          {myClassDelegates.length > 0 ? `✓ Đã cử ${myClassDelegates.length} đại biểu tham dự` : '⚠️ Chưa nộp danh sách đại biểu'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* KHỐI GIỚI THIỆU KÊNH PHẢN ÁNH THƯỜNG XUYÊN 24/7 (KHI CHỌN THUONG_XUYEN) */}
                {dialoguePeriodFilter === 'thuong_xuyen' && (
                  <div style={{ background: '#fffbeb', border: '1.5px solid #f59e0b', borderRadius: '10px', padding: '18px 20px', marginBottom: '22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '32px' }}>🚨</span>
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '15px' }}>
                          KÊNH TIẾP NHẬN PHẢN ÁNH & Ý KIẾN CẤP BÁCH THƯỜNG XUYÊN (24/7)
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#78350f', marginTop: '3px' }}>
                          Tiếp nhận liên tục 24/7 xuyên suốt năm học các phản ánh về cơ sở vật chất (máy chiếu, điều hòa, quạt mát, bóng đèn, vệ sinh...), an ninh trật tự, an toàn học đường và kiến nghị cấp bách để bộ phận chuyên trách xử lý kịp thời.
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setNewDialogueForm({
                          dot: 'thuong_xuyen',
                          chuDe: 'co_so_vat_chat',
                          tieuDe: '',
                          noiDung: '',
                          isAnonymous: false,
                          nguoiGui: '',
                          linkMinhChung: ''
                        });
                        setShowNewDialogueModal(true);
                      }}
                      style={{ background: '#d97706', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(217,119,6,0.3)' }}
                    >
                      <span>⚡</span> Gửi Phản Ánh Cấp Bách (24/7)
                    </button>
                  </div>
                )}
{/* THANH CHUYỂN TAB XEM PHÂN QUYỀN (DÀNH CHO CHI ĐOÀN VÀ ADMIN) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#475569' }}>Xem danh sách:</span>
                    {userRole === 'admin' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('all')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'all' ? '#005baa' : '#f1f5f9', color: dialogueScopeTab === 'all' ? '#fff' : '#475569' }}
                        >
                          Tất cả ý kiến ({dialogueList.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('rieng_tu')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'rieng_tu' ? '#d97706' : '#f1f5f9', color: dialogueScopeTab === 'rieng_tu' ? '#fff' : '#475569' }}
                        >
                          🔒 Trả lời riêng từng lớp
                        </button>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('cong_khai')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'cong_khai' ? '#16a34a' : '#f1f5f9', color: dialogueScopeTab === 'cong_khai' ? '#fff' : '#475569' }}
                        >
                          🌐 Công khai toàn trường
                        </button>
                      </>
                    ) : userRole === 'chidoan' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('all')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'all' ? '#005baa' : '#f1f5f9', color: dialogueScopeTab === 'all' ? '#fff' : '#475569' }}
                        >
                          🌐 Ý Kiến Chung Toàn Trường
                        </button>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('my_class')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'my_class' ? '#0284c7' : '#f1f5f9', color: dialogueScopeTab === 'my_class' ? '#fff' : '#475569' }}
                        >
                          📌 Ý Kiến Của Lớp Bạn ({myClassCount})
                        </button>
                      </>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#64748b' }}>Chế độ xem công khai</span>
                    )}
                  </div>

                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    Hiển thị <strong>{filteredDialogues.length}</strong> ý kiến • <strong>{answeredCount}</strong> đã giải đáp • <strong>{pendingCount}</strong> đang xử lý
                  </div>
                </div>

                {/* 7 Chuyên đề trọng tâm */}
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '16px' }}>
                  <button
                    type="button"
                    onClick={() => setDialogueTopicFilter('all')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: dialogueTopicFilter === 'all' ? '#e0f2fe' : '#fff', color: dialogueTopicFilter === 'all' ? '#0284c7' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                  >
                    Tất cả chuyên đề
                  </button>
                  {DEFAULT_DIALOGUE_TOPICS.map(top => (
                    <button
                      key={top.id}
                      type="button"
                      onClick={() => setDialogueTopicFilter(top.id)}
                      style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: dialogueTopicFilter === top.id ? '#e0f2fe' : '#fff', color: dialogueTopicFilter === top.id ? '#0284c7' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '5px' }}
                    >
                      <span>{top.icon}</span> {top.ten}
                    </button>
                  ))}
                </div>

                {/* Ô Tìm kiếm & Trạng thái */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ flex: 1, minWidth: '260px' }}>
                    <input id="nct_dialoguetab_input_1" name="nct_dialoguetab_input_1"
                      type="text"
                      placeholder="🔍 Tìm kiếm theo tiêu đề, nội dung ý kiến, câu trả lời của BGH, tên lớp..."
                      value={dialogueSearch}
                      onChange={(e) => setDialogueSearch(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: 'bold' }}>Trạng thái:</span>
                    <select id="nct_dialoguetab_select_2" name="nct_dialoguetab_select_2"
                      value={dialogueStatusFilter}
                      onChange={(e) => setDialogueStatusFilter(e.target.value)}
                      style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff' }}
                    >
                      <option value="all">Tất cả trạng thái</option>
                      <option value="da_tra_loi">🟢 Đã có ý kiến phản hồi</option>
                      <option value="dang_xu_ly">🟡 Đang xử lý</option>
                      <option value="cho_tiep_nhan">⚪ Chờ tiếp nhận</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* DANH SÁCH CÁC Ý KIẾN ĐỐI THOẠI */}
              {filteredDialogues.length === 0 ? (
                <div style={{ background: '#fff', borderRadius: '12px', padding: '40px 20px', textAlign: 'center', color: '#64748b' }}>
                  <div style={{ fontSize: '36px', marginBottom: '8px' }}>📭</div>
                  <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#1e293b' }}>Chưa có ý kiến nào trong chuyên mục này</div>
                  <p style={{ fontSize: '13px', margin: '4px 0 16px' }}>Học sinh và Chi đoàn có thể gửi ý kiến, đề xuất để Lãnh đạo nhà trường lắng nghe và giải đáp.</p>
                  <button
                    type="button"
                    onClick={() => setShowNewDialogueModal(true)}
                    style={{ background: '#005baa', color: '#fff', border: 'none', padding: '9px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                  >
                    Gửi Ý Kiến Ngay ➜
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {filteredDialogues.map(item => {
                    const topicObj = DEFAULT_DIALOGUE_TOPICS.find(t => t.id === item.chuDe) || DEFAULT_DIALOGUE_TOPICS[0];
                    const isMyOwnClass = userRole === 'chidoan' && currentClass && ((item.lopId && item.lopId === currentClass.id) || (item.lopTen && item.lopTen === currentClass.ten_lop));
                    const isPrivateReply = item.phamViPhanHoi === 'rieng_tu';

                    return (
                      <div
                        key={item.id}
                        style={{
                          background: '#fff',
                          borderRadius: '12px',
                          padding: '22px',
                          boxShadow: '0 3px 10px rgba(0,0,0,0.04)',
                          borderLeft: `5px solid ${item.trangThai === 'da_tra_loi' ? '#16a34a' : (item.trangThai === 'dang_xu_ly' ? '#f59e0b' : '#0284c7')}`
                        }}
                      >
                        {/* Header của thẻ ý kiến */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ background: '#f1f5f9', color: '#005baa', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <span>{topicObj.icon}</span> {item.chuDeTen}
                            </span>
                            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              {item.dot === 'HK1' ? 'Đợt 1 (HK1)' : (item.dot === 'HK2' ? 'Đợt 2 (HK2)' : 'Phản ánh thường xuyên')}
                            </span>
                            <span style={{ background: item.isAnonymous ? '#f3e8ff' : '#ecfdf5', color: item.isAnonymous ? '#7e22ce' : '#047857', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              {item.isAnonymous ? '🔒 Ẩn danh' : '👤 Công khai'}
                            </span>
                            <span style={{ background: isPrivateReply ? '#fef3c7' : '#dcfce7', color: isPrivateReply ? '#b45309' : '#15803d', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              {isPrivateReply ? '🔒 Trả lời riêng cho lớp' : '🌐 Công khai toàn trường'}
                            </span>
                            {isMyOwnClass && (
                              <span style={{ background: '#005baa', color: '#fff', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                ★ Ý kiến của lớp bạn
                              </span>
                            )}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ background: item.trangThai === 'da_tra_loi' ? '#dcfce7' : (item.trangThai === 'dang_xu_ly' ? '#fef3c7' : '#f1f5f9'), color: item.trangThai === 'da_tra_loi' ? '#15803d' : (item.trangThai === 'dang_xu_ly' ? '#b45309' : '#475569'), padding: '4px 10px', borderRadius: '20px', fontSize: '11.5px', fontWeight: 'bold' }}>
                              {item.trangThai === 'da_tra_loi' ? '✓ Đã có phản hồi từ BGH' : (item.trangThai === 'dang_xu_ly' ? '⏳ Đang xử lý' : 'Chờ tiếp nhận')}
                            </span>

                            {/* CÁC THAO TÁC CỦA ADMIN: TRẢ LỜI, ĐỔI DANH TÍNH, ĐỔI PHẠM VI */}
                            {userRole === 'admin' && (
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedDialogueForReply(item);
                                    setReplyDialogueForm({
                                      nguoiTraLoi: item.traLoi?.nguoiTraLoi || 'Thầy Hiệu trưởng / Đại diện BGH',
                                      chucVu: item.traLoi?.chucVu || 'Ban Giám hiệu',
                                      noiDungTraLoi: item.traLoi?.noiDungTraLoi || '',
                                      phamViPhanHoi: item.phamViPhanHoi || 'cong_khai',
                                      isAnonymous: item.isAnonymous || false
                                    });
                                    setShowReplyDialogueModal(true);
                                  }}
                                  style={{ background: '#005baa', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                  ✏️ Trả lời / Xử lý
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleAnonymous(item.id)}
                                  style={{ background: item.isAnonymous ? '#ecfdf5' : '#f3e8ff', color: item.isAnonymous ? '#047857' : '#7e22ce', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                                  title="Admin thay đổi danh tính ẩn danh/công khai cho học sinh"
                                >
                                  {item.isAnonymous ? '👤 Bỏ ẩn danh' : '🔒 Đổi sang ẩn danh'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleScope(item.id)}
                                  style={{ background: item.phamViPhanHoi === 'rieng_tu' ? '#dcfce7' : '#fef3c7', color: item.phamViPhanHoi === 'rieng_tu' ? '#15803d' : '#b45309', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                                  title="Admin chuyển đổi giữa công khai toàn trường và trả lời riêng cho lớp"
                                >
                                  {item.phamViPhanHoi === 'rieng_tu' ? '🌐 Chuyển công khai' : '🔒 Chuyển trả lời riêng'}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Tiêu đề ý kiến */}
                        <h4 style={{ margin: '0 0 8px', color: '#1e293b', fontSize: '16.5px', fontWeight: '700' }}>
                          {item.tieuDe}
                        </h4>

                        {/* Thông tin người gửi & Thời gian (Admin thấy rõ gốc lớp) */}
                        <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '12px' }}>
                          Được gửi bởi: <strong style={{ color: item.isAnonymous ? '#7e22ce' : '#005baa' }}>{item.nguoiGui}</strong>
                          {userRole === 'admin' && item.isAnonymous && (
                            <span style={{ color: '#b91c1c', marginLeft: '6px', fontWeight: 'normal' }}>
                              (Gốc từ: <strong>{item.lopTen}</strong> — {item.nguoiGuiGoc || item.lopTen})
                            </span>
                          )}
                          {' • '}{item.ngayGui}
                        </div>

                        {/* Nội dung ý kiến của học sinh */}
                        <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13.5px', color: '#334155', lineHeight: 1.6, marginBottom: '14px' }}>
                          {item.noiDung}
                        </div>

                        {/* KHUNG CÂU TRẢ LỜI CỦA BAN GIÁM HIỆU */}
                        {item.traLoi && (
                          <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '8px', padding: '16px', marginTop: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '18px' }}>🏛️</span>
                                <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#166534', textTransform: 'uppercase' }}>
                                  Ý kiến phản hồi chính thức của Lãnh đạo nhà trường:
                                </span>
                              </div>
                              <div style={{ fontSize: '12px', color: '#15803d', fontWeight: '500' }}>
                                {item.traLoi.nguoiTraLoi} ({item.traLoi.chucVu}) • {item.traLoi.ngayTraLoi}
                              </div>
                            </div>
                            <div style={{ fontSize: '13.5px', color: '#14532d', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                              {item.traLoi.noiDungTraLoi}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

    </>
  );
}
