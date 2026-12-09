import React from 'react';

export default function NavTabBar({ ctx }) {
  const {
    activeTab, assignedClasses, bchProfile, currentClb, dialogueList, isSuperAdmin, scores, selectedAcademicYear, setActiveTab, setSelectedAcademicYear, userRole
  } = ctx;

  const btnBase = {
    flex: '1 1 160px',
    padding: '9px 12px',
    borderRadius: '7px',
    border: 'none',
    fontWeight: 'bold',
    fontSize: '13px',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'all 0.15s ease'
  };

  return (
    <>
        {/* Thanh chuyển tab khi đã đăng nhập (Hiển thị đầy đủ dạng lưới 2 hàng, không dùng thanh trượt) */}
        {userRole && (
          <div style={{ background: '#fff', padding: '10px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: '22px' }}>
            {userRole === 'admin' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {/* HÀNG 1: ĐIỀU HÀNH & CHẤM ĐIỂM CHÍNH */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button
                    onClick={() => setActiveTab('home')}
                    style={{
                      ...btnBase,
                      background: activeTab === 'home' ? '#005baa' : '#f1f5f9',
                      color: activeTab === 'home' ? '#fff' : '#005baa',
                      boxShadow: activeTab === 'home' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                    }}
                  >
                    🏠 Tổng Quan
                  </button>
                  <button
                    onClick={() => setActiveTab('review')}
                    style={{
                      ...btnBase,
                      background: activeTab === 'review' ? '#005baa' : '#eff6ff',
                      color: activeTab === 'review' ? '#fff' : '#1d4ed8',
                      boxShadow: activeTab === 'review' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                    }}
                  >
                    ★ Thẩm Định ({assignedClasses.length} lớp)
                  </button>
                  <button
                    onClick={() => setActiveTab('leaderboard')}
                    style={{
                      ...btnBase,
                      background: activeTab === 'leaderboard' ? '#005baa' : '#f1f5f9',
                      color: activeTab === 'leaderboard' ? '#fff' : '#334155',
                      boxShadow: activeTab === 'leaderboard' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                    }}
                  >
                    📊 Bảng Xếp Hạng Theo Khối
                  </button>
                  {isSuperAdmin && (
                    <button
                      onClick={() => setActiveTab('admin_console')}
                      style={{
                        ...btnBase,
                        background: activeTab === 'admin_console' ? '#005baa' : '#f1f5f9',
                        color: activeTab === 'admin_console' ? '#fff' : '#0f172a',
                        boxShadow: activeTab === 'admin_console' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                      }}
                    >
                      ⚙️ Quản Trị Hệ Thống
                    </button>
                  )}
                </div>

                {/* HÀNG 2: HOẠT ĐỘNG & CHUYÊN ĐỀ */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '8px', borderTop: '1px dashed #e2e8f0' }}>
                  <button
                    onClick={() => setActiveTab('activities')}
                    style={{
                      ...btnBase,
                      flex: '1 1 150px',
                      background: activeTab === 'activities' ? '#005baa' : '#e0f2fe',
                      color: activeTab === 'activities' ? '#fff' : '#0369a1',
                      boxShadow: activeTab === 'activities' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                    }}
                  >
                    🎪 Hoạt Động & Phong Trào
                  </button>
                  {isSuperAdmin && (
                    <button
                      onClick={() => setActiveTab('discipline_academic')}
                      style={{
                        ...btnBase,
                        flex: '1 1 150px',
                        background: activeTab === 'discipline_academic' ? '#005baa' : '#f0fdf4',
                        color: activeTab === 'discipline_academic' ? '#fff' : '#15803d',
                        boxShadow: activeTab === 'discipline_academic' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                      }}
                    >
                      🛡️ Kỷ Luật & Học Tập
                    </button>
                  )}
                  {(isSuperAdmin || bchProfile?.vaiTro === 'thuong_truc_doan' || bchProfile?.vaiTro === 'bch_clb') && (
                    <button
                      onClick={() => setActiveTab('clubs')}
                      style={{
                        ...btnBase,
                        flex: '1 1 150px',
                        background: activeTab === 'clubs' ? '#005baa' : '#f8fafc',
                        color: activeTab === 'clubs' ? '#fff' : '#475569',
                        border: activeTab === 'clubs' ? 'none' : '1px solid #e2e8f0',
                        boxShadow: activeTab === 'clubs' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                      }}
                    >
                      🎭 20 Câu Lạc Bộ
                    </button>
                  )}
                  {(isSuperAdmin || bchProfile?.vaiTro === 'thuong_truc_doan') && (
                    <button
                      onClick={() => setActiveTab('nominate')}
                      style={{
                        ...btnBase,
                        flex: '1 1 150px',
                        background: activeTab === 'nominate' ? '#005baa' : '#f8fafc',
                        color: activeTab === 'nominate' ? '#fff' : '#475569',
                        border: activeTab === 'nominate' ? 'none' : '1px solid #e2e8f0',
                        boxShadow: activeTab === 'nominate' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                      }}
                    >
                      🌟 HS Tiêu Biểu
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab('qr_attendance')}
                    style={{
                      ...btnBase,
                      flex: '1 1 150px',
                      background: activeTab === 'qr_attendance' ? '#005baa' : '#f0f9ff',
                      color: activeTab === 'qr_attendance' ? '#fff' : '#0369a1',
                      border: activeTab === 'qr_attendance' ? 'none' : '1px solid #bae6fd',
                      boxShadow: activeTab === 'qr_attendance' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                    }}
                  >
                    📲 Điểm Danh QR
                  </button>
                  {isSuperAdmin && (
                    <button
                      onClick={() => setActiveTab('dialogue')}
                      style={{
                        ...btnBase,
                        flex: '1 1 150px',
                        background: activeTab === 'dialogue' ? '#005baa' : '#f8fafc',
                        color: activeTab === 'dialogue' ? '#fff' : '#475569',
                        border: activeTab === 'dialogue' ? 'none' : '1px solid #e2e8f0',
                        boxShadow: activeTab === 'dialogue' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none'
                      }}
                    >
                      💬 Đối Thoại ({dialogueList.length})
                    </button>
                  )}
                </div>
              </div>
            ) : userRole === 'clb' ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button onClick={() => setActiveTab('clubs')} style={{ ...btnBase, background: activeTab === 'clubs' ? '#005baa' : '#e0f2fe', color: activeTab === 'clubs' ? '#fff' : '#0369a1', boxShadow: activeTab === 'clubs' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🏆 Không Gian CLB ({currentClb?.ten})
                </button>
                <button onClick={() => setActiveTab('activities')} style={{ ...btnBase, background: activeTab === 'activities' ? '#005baa' : '#f1f5f9', color: activeTab === 'activities' ? '#fff' : '#475569' }}>
                  🎪 Hoạt Động & Phong Trào
                </button>
                <button onClick={() => setActiveTab('qr_attendance')} style={{ ...btnBase, background: activeTab === 'qr_attendance' ? '#005baa' : '#f0f9ff', color: activeTab === 'qr_attendance' ? '#fff' : '#0369a1' }}>
                  📲 Điểm Danh QR
                </button>
                <button onClick={() => setActiveTab('dialogue')} style={{ ...btnBase, background: activeTab === 'dialogue' ? '#005baa' : '#f1f5f9', color: activeTab === 'dialogue' ? '#fff' : '#475569' }}>
                  💬 Ý Kiến Đối Thoại
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button onClick={() => setActiveTab('home')} style={{ ...btnBase, flex: '1 1 140px', background: activeTab === 'home' ? '#005baa' : '#f1f5f9', color: activeTab === 'home' ? '#fff' : '#005baa', boxShadow: activeTab === 'home' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🏠 Tổng Quan
                </button>
                <button onClick={() => setActiveTab('activities')} style={{ ...btnBase, flex: '1 1 140px', background: activeTab === 'activities' ? '#005baa' : '#e0f2fe', color: activeTab === 'activities' ? '#fff' : '#0369a1', boxShadow: activeTab === 'activities' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🎪 Đăng Ký Phong Trào
                </button>
                <button onClick={() => setActiveTab('clubs')} style={{ ...btnBase, flex: '1 1 140px', background: activeTab === 'clubs' ? '#005baa' : '#f8fafc', color: activeTab === 'clubs' ? '#fff' : '#475569' }}>
                  📋 01. Thành Viên CLB
                </button>
                <button onClick={() => setActiveTab('scores')} style={{ ...btnBase, flex: '1 1 140px', background: activeTab === 'scores' ? '#005baa' : '#f8fafc', color: activeTab === 'scores' ? '#fff' : '#475569' }}>
                  📝 02. Tự Đánh Giá
                </button>
                <button onClick={() => setActiveTab('nominate')} style={{ ...btnBase, flex: '1 1 140px', background: activeTab === 'nominate' ? '#005baa' : '#f8fafc', color: activeTab === 'nominate' ? '#fff' : '#475569' }}>
                  🎖️ 03. Vinh Danh
                </button>
                {userRole === 'admin' && (
                  <button onClick={() => setActiveTab('leaderboard')} style={{ ...btnBase, flex: '1 1 140px', background: activeTab === 'leaderboard' ? '#005baa' : '#f8fafc', color: activeTab === 'leaderboard' ? '#fff' : '#475569' }}>
                    📊 04. Xếp Hạng Theo Khối
                  </button>
                )}
                <button onClick={() => setActiveTab('qr_attendance')} style={{ ...btnBase, flex: '1 1 140px', background: activeTab === 'qr_attendance' ? '#005baa' : '#f0f9ff', color: activeTab === 'qr_attendance' ? '#fff' : '#0369a1' }}>
                  📲 05. Điểm Danh QR
                </button>
                <button onClick={() => setActiveTab('dialogue')} style={{ ...btnBase, flex: '1 1 140px', background: activeTab === 'dialogue' ? '#005baa' : '#f8fafc', color: activeTab === 'dialogue' ? '#fff' : '#475569' }}>
                  💬 06. Đối Thoại
                </button>
              </div>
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
