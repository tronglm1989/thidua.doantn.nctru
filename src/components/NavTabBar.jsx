import React from 'react';

export default function NavTabBar({ ctx }) {
  const {
    activeTab, assignedClasses, bchProfile, currentClb, dialogueList, isSuperAdmin, scores, selectedAcademicYear, setActiveTab, setSelectedAcademicYear, userRole
  } = ctx;

  return (
    <>
        {/* Thanh chuyển tab khi đã đăng nhập */}
        {userRole && (
          <div style={{ display: 'flex', gap: '8px', background: '#fff', padding: '8px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: '25px', overflowX: 'auto' }}>
            {userRole === 'admin' ? (
              <>
                <button onClick={() => setActiveTab('home')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'home' ? '#005baa' : '#f1f5f9', color: activeTab === 'home' ? '#fff' : '#005baa', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'home' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🏠 Dashboard & Timeline
                </button>
                <button onClick={() => setActiveTab('activities')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'activities' ? '#005baa' : '#e0f2fe', color: activeTab === 'activities' ? '#fff' : '#0369a1', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'activities' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🎪 Cổng Hoạt Động Đoàn & Phong Trào
                </button>
                {isSuperAdmin && (
                  <>
                    <button onClick={() => setActiveTab('discipline_academic')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'discipline_academic' ? '#005baa' : '#f0fdf4', color: activeTab === 'discipline_academic' ? '#fff' : '#15803d', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'discipline_academic' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                      🛡️ Kỷ Luật & Học Tập (Ban QLHS)
                    </button>
                    <button onClick={() => setActiveTab('admin_console')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'admin_console' ? '#005baa' : '#f1f5f9', color: activeTab === 'admin_console' ? '#fff' : '#005baa', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'admin_console' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                      ⚙️ Quản Trị Hệ Thống (Cấp Pass & Khóa Cổng)
                    </button>
                  </>
                )}
                <button onClick={() => setActiveTab('review')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'review' ? '#005baa' : 'transparent', color: activeTab === 'review' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  ★ Bàn Thẩm Định Lớp Phụ Trách ({assignedClasses.length} lớp)
                </button>
                <button onClick={() => setActiveTab('leaderboard')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'leaderboard' ? '#005baa' : 'transparent', color: activeTab === 'leaderboard' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  Bảng Xếp Hạng 58 Lớp
                </button>

                {/* CÁC TAB CHUYÊN TRÁCH CHỈ HIỂN THỊ CHO LÃNH ĐẠO ĐOÀN TRƯỜNG / TRỢ LÝ / CÁN BỘ PHỤ TRÁCH CLB */}
                {/* 1. Tab 20 CLB: Chỉ hiển thị cho Super Admin, Thường trực Đoàn và Cán bộ chuyên trách CLB */}
                {(isSuperAdmin || bchProfile?.vaiTro === 'thuong_truc_doan' || bchProfile?.vaiTro === 'bch_clb') && (
                  <button onClick={() => setActiveTab('clubs')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'clubs' ? '#005baa' : 'transparent', color: activeTab === 'clubs' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                    20 Câu Lạc Bộ & Điểm Cộng VI.4
                  </button>
                )}

                {/* 2. Tab Học sinh tiêu biểu & Khen thưởng: Chỉ hiển thị cho Super Admin và Thường trực Đoàn trường */}
                {(isSuperAdmin || bchProfile?.vaiTro === 'thuong_truc_doan') && (
                  <button onClick={() => setActiveTab('nominate')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'nominate' ? '#005baa' : 'transparent', color: activeTab === 'nominate' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                    🌟 Học Sinh Tiêu Biểu & Khen Thưởng
                  </button>
                )}

                {/* 3. Tab Diễn đàn đối thoại: Chỉ hiển thị cho Super Admin (Trợ lý thanh niên) */}
                {isSuperAdmin && (
                  <button onClick={() => setActiveTab('dialogue')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'dialogue' ? '#005baa' : 'transparent', color: activeTab === 'dialogue' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer'}}>
                    💬 Đối Thoại & Ý Kiến ({dialogueList.length})
                  </button>
                )}
              </>
            ) : userRole === 'clb' ? (
              <>
                <button onClick={() => setActiveTab('clubs')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 16px', borderRadius: '6px', border: 'none', background: activeTab === 'clubs' ? '#005baa' : '#e0f2fe', color: activeTab === 'clubs' ? '#fff' : '#0369a1', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'clubs' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🏆 Không Gian Hoạt Động CLB ({currentClb?.ten})
                </button>
                <button onClick={() => setActiveTab('activities')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 16px', borderRadius: '6px', border: 'none', background: activeTab === 'activities' ? '#005baa' : '#f1f5f9', color: activeTab === 'activities' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  🎪 Hoạt Động & Phong Trào Đoàn Trường
                </button>
                <button onClick={() => setActiveTab('dialogue')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 16px', borderRadius: '6px', border: 'none', background: activeTab === 'dialogue' ? '#005baa' : '#f1f5f9', color: activeTab === 'dialogue' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer'}}>
                  💬 Ý Kiến Đối Thoại
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setActiveTab('home')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'home' ? '#005baa' : '#f1f5f9', color: activeTab === 'home' ? '#fff' : '#005baa', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'home' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🏠 Dashboard & Tiến Độ
                </button>
                <button onClick={() => setActiveTab('activities')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'activities' ? '#005baa' : '#e0f2fe', color: activeTab === 'activities' ? '#fff' : '#0369a1', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'activities' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🎪 Đăng Ký Phong Trào
                </button>
                <button onClick={() => setActiveTab('clubs')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'clubs' ? '#005baa' : 'transparent', color: activeTab === 'clubs' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  📋 01. Thành Viên 20 CLB (+Điểm VI.4)
                </button>
                <button onClick={() => setActiveTab('scores')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'scores' ? '#005baa' : 'transparent', color: activeTab === 'scores' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  📝 02. Tự Đánh Giá (28 Tiêu Chí)
                </button>
                <button onClick={() => setActiveTab('nominate')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'nominate' ? '#005baa' : 'transparent', color: activeTab === 'nominate' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  🎖️ 03. Vinh Danh & Khen Thưởng
                </button>
                <button onClick={() => setActiveTab('leaderboard')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'leaderboard' ? '#005baa' : 'transparent', color: activeTab === 'leaderboard' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  📊 04. Bảng Xếp Hạng 58 Lớp
                </button>
                <button onClick={() => setActiveTab('dialogue')} style={{ flex: '1 0 auto', whiteSpace: 'nowrap', padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'dialogue' ? '#005baa' : 'transparent', color: activeTab === 'dialogue' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer'}}>
                  💬 05. Diễn Đàn Đối Thoại
                </button>
              </>
            )}
          </div>
        )}

        {/* BANNER THÔNG BÁO CHẾ ĐỘ LƯU TRỮ NĂM HỌC CŨ */}
        {selectedAcademicYear !== '2026-2027' && (
          <div style={{ background: '#fef3c7', border: '2px solid #f59e0b', borderRadius: '10px', padding: '14px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', boxShadow: '0 3px 10px rgba(245,158,11,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '26px' }}>📜</span>
              <div>
                <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '14px' }}>
                  ĐANG XEM DỮ LIỆU LƯU TRỮ NĂM HỌC {selectedAcademicYear} (CHẾ ĐỘ TRA CỨU LỊCH SỬ)
                </div>
                <div style={{ fontSize: '12.5px', color: '#78350f', marginTop: '2px' }}>
                  Năm học này đã hoàn thành công tác thi đua và được lưu trữ lịch sử. Bảng điểm 58 lớp, hồ sơ khen thưởng và hoạt động chỉ phục vụ tra cứu, đối soát và xuất file Excel. Chức năng nộp bài và chỉnh sửa đã được khóa bảo vệ.
                </div>
              </div>
            </div>
            <button
              onClick={() => setSelectedAcademicYear('2026-2027')}
              style={{ background: '#005baa', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
            >
              Quay lại Năm học 2026 - 2027 ➜
            </button>
          </div>
        )}


    </>
  );
}
