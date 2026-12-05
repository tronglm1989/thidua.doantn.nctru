import React from 'react';
import { ACADEMIC_YEARS } from '../data/criteriaAndYears';

export default function HeaderNav({ ctx }) {
  const {
    activitySummaryStats, bchProfile, currentClass, currentClb, handleLogout, handleOpenProfileModal, selectedAcademicYear, setActiveTab, setChidoanAuthMode, setLoginRoleTab, setSelectedAcademicYear, setSelectedActId, setShowLoginModal, userRole
  } = ctx;

  return (
    <>
      <header style={{ background: '#005baa', color: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => setActiveTab('home')}>
            {/* Cặp Logo Đoàn và Logo Trường */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img 
                  src="/logo-doan.png" 
                  alt="Logo Đoàn TNCS Hồ Chí Minh" 
                  onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                  style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }} 
                />
              </div>
              <div style={{ width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img 
                  src="/logo-truong.png" 
                  alt="Logo Trường THPT Nguyễn Công Trứ" 
                  onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                  style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }} 
                />
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', letterSpacing: '0.8px', textTransform: 'uppercase', opacity: 0.9 }}>Đoàn Trường THPT Nguyễn Công Trứ</div>
              <div style={{ fontSize: '17px', fontWeight: 'bold' }}>CỔNG ĐÁNH GIÁ THI ĐUA ĐOÀN</div>
            </div>
          </div>

          {/* BỘ CHỌN NĂM HỌC TOÀN HỆ THỐNG */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.18)', padding: '5px 12px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.3)', backdropFilter: 'blur(4px)' }}>
            <span style={{ fontSize: '14px' }}>🎓</span>
            <select id="nct_headernav_select_1" name="nct_headernav_select_1"
              value={selectedAcademicYear}
              onChange={(e) => setSelectedAcademicYear(e.target.value)}
              style={{
                background: 'transparent',
                color: '#fff',
                border: 'none',
                fontWeight: 'bold',
                fontSize: '13px',
                cursor: 'pointer',
                outline: 'none'
              }}
              title="Chuyển đổi năm học để truy xuất dữ liệu lưu trữ lịch sử hoặc năm hiện hành"
            >
              {ACADEMIC_YEARS.map(yr => (
                <option key={yr.id} value={yr.id} style={{ color: '#1e293b', background: '#fff' }}>
                  {yr.ten} {yr.trangThai === 'hien_tai' ? '★ (Hiện tại)' : '📁 (Lưu trữ)'}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {userRole ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ textAlign: 'right' }}>
                  {userRole === 'admin' ? (
                    <div>
                      <span style={{ background: '#f59e0b', color: '#000', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                        ★ {bchProfile?.chucVu}: {bchProfile?.hoTen}
                      </span>
                      <div style={{ fontSize: '11px', opacity: 0.9, marginTop: '3px' }}>
                        {bchProfile?.cacLop && bchProfile.cacLop.includes('ALL') 
                          ? 'Toàn quyền 58 Chi đoàn' 
                          : 'Phụ trách: ' + (bchProfile?.cacLop || []).join(', ')}
                      </div>
                    </div>
                  ) : userRole === 'clb' ? (
                    <div>
                      <span style={{ background: '#10b981', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                        ★ Ban Chủ Nhiệm: {currentClb?.ten}
                      </span>
                      <div style={{ fontSize: '11px', opacity: 0.9, marginTop: '3px' }}>
                        Lĩnh vực: {currentClb?.linhVuc} • Tài khoản CLB
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span style={{ background: '#0284c7', padding: '4px 10px', borderRadius: '12px', fontSize: '13px', fontWeight: 'bold' }}>
                        Chi đoàn {currentClass?.ten_lop}
                      </span>
                      <div style={{ fontSize: '11px', opacity: 0.85, marginTop: '2px' }}>GVCN: {currentClass?.gv}</div>
                    </div>
                  )}
                </div>
                {/* Nút Đổi mật khẩu & Liên kết Email/SĐT */}
                <button 
                  onClick={handleOpenProfileModal}
                  style={{ background: '#0284c7', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', padding: '7px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}
                  title="Cập nhật Email, SĐT và Đổi mật khẩu"
                >
                  ⚙️ Hồ sơ & Đổi Pass
                </button>

                <button onClick={handleLogout} style={{ background: '#ef4444', border: 'none', color: '#fff', padding: '7px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div>
                <button 
                  onClick={() => { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); }} 
                  style={{ background: '#fbbf24', border: 'none', color: '#000', padding: '9px 18px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13.5px', boxShadow: '0 2px 6px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <span>🔐</span> Đăng nhập Hệ thống ➜
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO BANNER */}
      <section style={{ background: 'linear-gradient(135deg, #005baa 0%, #0369a1 100%)', color: '#fff', padding: '36px 20px 45px', textAlign: 'center' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          
          {/* Cặp Logo lớn trang trọng (Không nền trắng) */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '24px', marginBottom: '16px' }}>
            <div style={{ width: '74px', height: '74px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img 
                src="/logo-doan.png" 
                alt="Logo Đoàn Thanh niên" 
                onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.35))' }} 
              />
            </div>
            <div style={{ width: '74px', height: '74px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img 
                src="/logo-truong.png" 
                alt="Logo Trường THPT Nguyễn Công Trứ" 
                onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.35))' }} 
              />
            </div>
          </div>

          {/* BỘ CHỈ SỐ TRẠNG THÁI HOẠT ĐỘNG: ĐANG MỞ • SẮP ĐẾN HẠN (<24H) • ĐÃ ĐÓNG */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.18)', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
              NĂM HỌC 2026 - 2027
            </div>
            
            <div 
              onClick={() => setActiveTab('activities')}
              style={{ background: '#dcfce7', color: '#15803d', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 5px rgba(0,0,0,0.15)', cursor: 'pointer' }}
              title="Nhấp để xem danh sách hoạt động đang mở"
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e' }}></span>
              HOẠT ĐỘNG ĐANG MỞ ({activitySummaryStats.openCount})
            </div>

            <div 
              onClick={() => setActiveTab('activities')}
              style={{ 
                background: activitySummaryStats.expiringSoonCount > 0 ? '#ffedd5' : 'rgba(255,255,255,0.15)', 
                color: activitySummaryStats.expiringSoonCount > 0 ? '#c2410c' : '#fde047', 
                border: activitySummaryStats.expiringSoonCount > 0 ? '1.5px solid #ea580c' : '1px solid rgba(255,255,255,0.2)',
                padding: '6px 14px', 
                borderRadius: '20px', 
                fontSize: '12px', 
                fontWeight: '800', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                boxShadow: activitySummaryStats.expiringSoonCount > 0 ? '0 2px 8px rgba(234,88,12,0.3)' : 'none',
                cursor: 'pointer'
              }}
              title="Nhấp để xem hoạt động sắp hết hạn (<24h)"
            >
              <span>🔥</span>
              HOẠT ĐỘNG SẮP ĐẾN HẠN ({activitySummaryStats.expiringSoonCount})
            </div>

            <div 
              onClick={() => setActiveTab('activities')}
              style={{ background: 'rgba(255,255,255,0.15)', color: '#e2e8f0', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
              title="Nhấp để xem hoạt động đã đóng"
            >
              <span>🔒</span>
              HOẠT ĐỘNG ĐÃ ĐÓNG ({activitySummaryStats.closedCount})
            </div>
          </div>

          <h1 style={{ fontSize: '30px', fontWeight: '800', margin: '0 0 10px', lineHeight: 1.25 }}>
            HỆ THỐNG ĐÁNH GIÁ THI ĐUA CHI ĐOÀN TRỰC TUYẾN
          </h1>

          {/* KHỐI ĐỒNG HỒ ĐẾM NGƯỢC NỔI BẬT ĐẾN THỜI HẠN ĐÓNG CỦA HOẠT ĐỘNG GẦN NHẤT */}
          {activitySummaryStats.nearestExpiringAct && (
            <div 
              onClick={() => { setSelectedActId(activitySummaryStats.nearestExpiringAct.id); setActiveTab('activities'); }}
              style={{ 
                background: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? 'rgba(234, 88, 12, 0.35)' : 'rgba(0, 0, 0, 0.28)', 
                border: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? '2px solid #fb923c' : '1px solid rgba(255,255,255,0.25)', 
                borderRadius: '10px', 
                padding: '12px 20px', 
                margin: '16px auto 22px', 
                maxWidth: '820px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                flexWrap: 'wrap', 
                gap: '12px',
                cursor: 'pointer',
                boxShadow: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? '0 4px 15px rgba(234,88,12,0.3)' : '0 2px 8px rgba(0,0,0,0.2)'
              }}
              title="Bấm vào để vào chi tiết hoạt động này ngay"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
                <span style={{ fontSize: '26px' }}>{activitySummaryStats.nearestExpiringAct.statusInfo.icon}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ 
                      fontSize: '11px', 
                      textTransform: 'uppercase', 
                      letterSpacing: '0.6px', 
                      fontWeight: '800',
                      color: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? '#fed7aa' : '#bae6fd' 
                    }}>
                      {activitySummaryStats.nearestExpiringAct.statusInfo.label}
                    </span>
                    <span style={{ 
                      fontSize: '10px', 
                      padding: '2px 8px', 
                      borderRadius: '10px', 
                      fontWeight: 'bold',
                      background: activitySummaryStats.nearestExpiringAct.tinhChat === 'BAT_BUOC' ? '#ef4444' : '#10b981',
                      color: '#fff'
                    }}>
                      {activitySummaryStats.nearestExpiringAct.tinhChat === 'BAT_BUOC' ? 'BẮT BUỘC 100% LỚP' : 'KHUYẾN KHÍCH'}
                    </span>
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#fff', marginTop: '2px' }}>
                    {activitySummaryStats.nearestExpiringAct.ten}
                  </div>
                </div>
              </div>

              {/* Ô số đếm ngược thời gian thực */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? '#ea580c' : 'rgba(255,255,255,0.18)', padding: '6px 14px', borderRadius: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#fff' }}>Đóng cổng sau:</span>
                <span style={{ fontFamily: 'monospace', fontSize: '16px', fontWeight: '800', color: '#fef08a' }}>
                  {activitySummaryStats.nearestExpiringAct.statusInfo.countdownText}
                </span>
                <span style={{ fontSize: '13px', marginLeft: '4px' }}>➜</span>
              </div>
            </div>
          )}

          <p style={{ fontSize: '15px', opacity: 0.9, margin: '0 0 24px' }}>
            Chuyển đổi số toàn diện công tác chấm điểm, thẩm định minh chứng và vinh danh phong trào thanh niên trường THPT Nguyễn Công Trứ.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ background: 'rgba(255,255,255,0.12)', padding: '10px 20px', borderRadius: '8px', backdropFilter: 'blur(4px)' }}>
              <div style={{ fontSize: '22px', fontWeight: 'bold' }}>58</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Chi đoàn Khối 10, 11, 12</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.12)', padding: '10px 20px', borderRadius: '8px', backdropFilter: 'blur(4px)' }}>
              <div style={{ fontSize: '22px', fontWeight: 'bold' }}>28</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Tiêu chí chuẩn hóa</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.12)', padding: '10px 20px', borderRadius: '8px', backdropFilter: 'blur(4px)' }}>
              <div style={{ fontSize: '22px', fontWeight: 'bold' }}>20</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Câu lạc bộ tài năng</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. NỘI DUNG CHÍNH (4 THẺ CỔNG CHỨC NĂNG) */}

    </>
  );
}
