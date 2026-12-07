import React, { useState } from 'react';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { HONORED_CATEGORIES } from '../../data/criteriaAndYears';

export default function HomeTab({ ctx }) {
  const {
    academicSemesterScores, activeTab, clbGlobalSuspension, clbList, clbSessions, dashboardHonoredPeriod, dashboardKPIs, filteredMilestones, honoredStudents, getComprehensiveEmulationData, isDisciplinePublished, leaderboardPeriod, schoolHonoredRankings, scores, selectedAcademicYear, setActiveTab, setChidoanAuthMode, setContactTargetClass, setDashboardHonoredPeriod, setLeaderboardPeriod, setLoginRoleTab, setSelectedActId, setShowContactModal, setShowLoginModal, setTimelineMonthFilter, setTimelineTypeFilter, systemConfig, timelineMonthFilter, timelineTypeFilter, topActiveClasses, topLaggingClasses, userRole
  } = ctx;

  const [showSecondarySections, setShowSecondarySections] = useState(true);
  const [dashboardHonoredCategory, setDashboardHonoredCategory] = useState('all');

  return (
    <>
        {(activeTab === 'home' || !userRole) && userRole !== 'clb' && (
          <div style={{ marginBottom: '35px' }}>
            
            {/* 1. THÔNG BÁO CHỈ ĐẠO CỦA ĐOÀN TRƯỜNG */}
            {systemConfig.thongBaoToanTruong && (
              <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '10px', padding: '14px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 2px 6px rgba(245,158,11,0.1)' }}>
                <span style={{ fontSize: '24px' }}>📢</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Thông báo từ Ban Thường Vụ Đoàn trường:
                  </div>
                  <div style={{ fontSize: '14px', color: '#78350f', fontWeight: '500', marginTop: '2px' }}>
                    {systemConfig.thongBaoToanTruong}
                  </div>
                </div>
              </div>
            )}

            {/* 2. BANNER NỔI BẬT: CỔNG ĐIỀU HÀNH THỜI GIAN THỰC */}
            <div style={{ background: 'linear-gradient(135deg, #005baa 0%, #0284c7 100%)', color: '#fff', borderRadius: '14px', padding: '24px 28px', marginBottom: '25px', boxShadow: '0 4px 15px rgba(0,91,170,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', letterSpacing: '0.5px' }}>
                  🎪 ĐIỀU HÀNH PHONG TRÀO THỜI GIAN THỰC • NĂM HỌC 2026 - 2027
                </div>
                <h2 style={{ margin: '0 0 6px', fontSize: '22px', fontWeight: '800' }}>
                  DASHBOARD TIẾN ĐỘ HOẠT ĐỘNG ĐOÀN & PHONG TRÀO THANH NIÊN
                </h2>
                <p style={{ margin: 0, fontSize: '14px', opacity: 0.92, maxWidth: '680px', lineHeight: 1.5 }}>
                  Trục timeline nhắc việc các mốc thời gian quan trọng, theo dõi tiến độ nộp bài 58 Chi đoàn và vinh danh các tập thể xuất sắc trường THPT Nguyễn Công Trứ.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => { setActiveTab('activities'); }}
                  style={{ background: '#fbbf24', color: '#000', border: 'none', padding: '11px 20px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <span>🎪</span> Vào Cổng Đăng Ký Hoạt Động ➜
                </button>
                {(userRole === 'admin' || isDisciplinePublished) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (userRole === 'admin') setActiveTab('leaderboard');
                      else {
                        const el = document.getElementById('nct_public_results_section');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.4)', color: '#fff', padding: '11px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}
                  >
                    🏆 {isDisciplinePublished ? 'Xem Kết Quả Thi Đua Công Bố' : 'Bảng Xếp Hạng Theo Khối'}
                  </button>
                )}
              </div>
            </div>

            {/* 3. KHỐI 4 THẺ THỐNG KÊ TỔNG HỢP KPI THÁNG */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '28px' }}>
              
              {/* KPI 1 */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #005baa' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Hoạt Động Trọng Tâm Tháng</span>
                  <span style={{ fontSize: '20px' }}>🎯</span>
                </div>
                <div style={{ fontSize: '26px', fontWeight: '800', color: '#005baa' }}>
                  {dashboardKPIs.totalActs < 10 ? `0${dashboardKPIs.totalActs}` : dashboardKPIs.totalActs} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>chương trình</span>
                </div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                  • <strong>{dashboardKPIs.batBuocCount < 10 ? `0${dashboardKPIs.batBuocCount}` : dashboardKPIs.batBuocCount}</strong> bắt buộc • <strong>{dashboardKPIs.khuyenKhichCount < 10 ? `0${dashboardKPIs.khuyenKhichCount}` : dashboardKPIs.khuyenKhichCount}</strong> khuyến khích
                </div>
              </div>

              {/* KPI 2 */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #16a34a' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Tỷ Lệ Tham Gia Toàn Trường</span>
                  <span style={{ fontSize: '20px' }}>📊</span>
                </div>
                <div style={{ fontSize: '26px', fontWeight: '800', color: '#16a34a' }}>
                  {dashboardKPIs.participationRate}% <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>({dashboardKPIs.totalSubmissions} lượt nộp)</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', marginTop: '8px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, Math.max(0, parseFloat(dashboardKPIs.participationRate)))}%`, height: '100%', background: '#16a34a' }}></div>
                </div>
              </div>

              {/* KPI 3 */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #0284c7' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Lớp Tiên Phong (100% Đạt)</span>
                  <span style={{ fontSize: '20px' }}>🏆</span>
                </div>
                <div style={{ fontSize: '26px', fontWeight: '800', color: '#0284c7' }}>
                  {dashboardKPIs.perfectClassesCount} / 58 <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>Chi đoàn</span>
                </div>
                <div style={{ fontSize: '12px', color: '#0284c7', marginTop: '4px', fontWeight: '500' }}>
                  {dashboardKPIs.totalActs === 0 ? '✓ Đang mở đợt thi đua năm học mới' : `✓ Đạt ${((dashboardKPIs.perfectClassesCount / 58) * 100).toFixed(1)}% hoàn thành mọi mốc`}
                </div>
              </div>

              {/* KPI 4 */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #ef4444' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Cần Đôn Đốc Tiến Độ</span>
                  <span style={{ fontSize: '20px' }}>⚠️</span>
                </div>
                <div style={{ fontSize: '26px', fontWeight: '800', color: dashboardKPIs.laggingCount > 0 ? '#ef4444' : '#16a34a' }}>
                  {dashboardKPIs.laggingCount < 10 ? `0${dashboardKPIs.laggingCount}` : dashboardKPIs.laggingCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>Chi đoàn</span>
                </div>
                <div style={{ fontSize: '12px', color: dashboardKPIs.laggingCount > 0 ? '#b91c1c' : '#15803d', marginTop: '4px', fontWeight: '500' }}>
                  {dashboardKPIs.laggingCount > 0 ? `• ${dashboardKPIs.laggingCount} lớp cần nhắc nhở hạn chót` : '✓ 100% lớp đúng tiến độ'}
                </div>
              </div>

            </div>


            {/* 7. BẢNG CÔNG KHAI KẾT QUẢ THI ĐUA CHÍNH THỨC (CHIA THEO KHỐI — CHỈ HIỆN KHI ĐÃ CÔNG BỐ) */}
            {isDisciplinePublished && getComprehensiveEmulationData && (
              <div id="nct_public_results_section" style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 16px rgba(0,91,170,0.1)', border: '2px solid #0284c7', marginBottom: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '2px solid #e2e8f0', paddingBottom: '14px', marginBottom: '18px' }}>
                  <div>
                    <div style={{ display: 'inline-block', background: '#dcfce7', color: '#15803d', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', marginBottom: '6px' }}>
                      📢 ĐÃ CÔNG BỐ CHÍNH THỨC • XẾP HẠNG ĐỘC LẬP THEO KHỐI
                    </div>
                    <h2 style={{ margin: 0, color: '#005baa', fontSize: '20px' }}>
                      BẢNG KẾT QUẢ XẾP HẠNG THI ĐUA CHI ĐOÀN NĂM HỌC {selectedAcademicYear}
                    </h2>
                    <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: '#64748b' }}>
                      Công khai Điểm Trật tự Kỷ luật, Điểm Học tập, Điểm Phong trào Đoàn và Điểm Trung Bình Xếp Hạng (làm tròn đến 3 chữ số sau dấu phẩy).
                    </p>
                  </div>
                  <div style={{ display: 'flex', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                    {[
                      { id: 'HK1', label: 'Học kỳ I' },
                      { id: 'HK2', label: 'Học kỳ II' },
                      { id: 'CANAM', label: '⭐ Cả Năm' }
                    ].map(p => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setLeaderboardPeriod(p.id)}
                        style={{ padding: '7px 14px', border: 'none', background: leaderboardPeriod === p.id ? '#005baa' : 'transparent', color: leaderboardPeriod === p.id ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {[10, 11, 12].map(khoi => {
                  const gradeClasses = DEFAULT_CLASSES
                    .filter(c => c.khoi === khoi)
                    .map(cls => ({ cls, comp: getComprehensiveEmulationData(cls, leaderboardPeriod) }))
                    .sort((a, b) => {
                      const rawA = parseFloat(a.comp.finalScore);
                      const rawB = parseFloat(b.comp.finalScore);
                      const sA = isNaN(rawA) ? -Infinity : rawA;
                      const sB = isNaN(rawB) ? -Infinity : rawB;
                      return sB - sA;
                    });

                  return (
                    <div key={khoi} style={{ marginBottom: '24px' }}>
                      <div style={{ background: '#eff6ff', color: '#005baa', padding: '8px 14px', borderRadius: '8px 8px 0 0', border: '1px solid #bfdbfe', fontWeight: '800', fontSize: '14.5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>🏅 KHỐI {khoi} ({gradeClasses.length} Chi đoàn)</span>
                        <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#475569' }}>Xếp hạng độc lập 1 → {gradeClasses.length}</span>
                      </div>
                      <div style={{ overflowX: 'auto', border: '1px solid #cbd5e1', borderTop: 'none', borderRadius: '0 0 8px 8px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                          <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                              <th style={{ padding: '9px 8px', width: '65px', textAlign: 'center' }}>Hạng</th>
                              <th style={{ padding: '9px 10px' }}>Chi đoàn</th>
                              <th style={{ padding: '9px 10px' }}>GVCN</th>
                              <th style={{ padding: '9px 10px', textAlign: 'center', background: '#f0fdf4', color: '#166534' }}>🛡️ Trật tự Kỷ luật</th>
                              <th style={{ padding: '9px 10px', textAlign: 'center', background: '#fffbeb', color: '#92400e' }}>📚 Học tập</th>
                              <th style={{ padding: '9px 10px', textAlign: 'center', background: '#f5f3ff', color: '#6b21a8' }}>🎪 Phong trào</th>
                              <th style={{ padding: '9px 10px', textAlign: 'right', background: '#eff6ff', color: '#1e40af' }}>⭐ Điểm TB Xếp Hạng</th>
                            </tr>
                          </thead>
                          <tbody>
                            {gradeClasses.map(({ cls, comp }, idx) => (
                              <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                                <td style={{ padding: '8px', textAlign: 'center', fontWeight: 'bold', color: comp.hasScore && idx < 3 ? '#d97706' : '#64748b' }}>
                                  {!comp.hasScore ? '—' : (idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : idx + 1)}
                                </td>
                                <td style={{ padding: '8px 10px', fontWeight: 'bold', color: '#005baa' }}>{cls.ten_lop}</td>
                                <td style={{ padding: '8px 10px', color: '#334155' }}>{cls.gv}</td>
                                <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 'bold', color: '#16a34a', background: '#f0fdf4' }}>{comp.kyLuat}</td>
                                <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 'bold', color: '#b45309', background: '#fffbeb' }}>{comp.hocTap}</td>
                                <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 'bold', color: '#7c3aed', background: '#f5f3ff' }}>{comp.phongTrao}</td>
                                <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: '800', fontSize: '14.5px', color: '#005baa', background: '#eff6ff' }}>{comp.finalScore}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}


            {/* NÚT THU GỌN / MỞ RỘNG CÁC BẢNG CHI TIẾT ĐỂ TRANG CHỦ GỌN HƠN */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px', padding: '10px 16px', background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>
                📌 Bảng vàng, Lịch CLB, Timeline & Bảng theo dõi phong trào
              </span>
              <button
                type="button"
                onClick={() => setShowSecondarySections(prev => !prev)}
                style={{ background: '#eff6ff', color: '#005baa', border: '1px solid #bfdbfe', padding: '6px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
              >
                {showSecondarySections ? '🔼 Thu gọn bớt Trang chủ' : '🔽 Mở rộng xem chi tiết'}
              </button>
            </div>

            {showSecondarySections && (
              <>

            {/* ========================================================================= */}
            {/* BẢNG VÀNG VINH DANH HỌC SINH TIÊU BIỂU CẤP TRƯỜNG (DASHBOARD CHÍNH) */}
            {/* ========================================================================= */}
            <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 15px rgba(0,0,0,0.06)', border: '2px solid #fef08a', marginBottom: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #fef08a', paddingBottom: '16px', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', boxShadow: '0 4px 10px rgba(245,158,11,0.3)' }}>
                    🏆
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ background: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        HALL OF FAME • VINH DANH DANH DỰ
                      </span>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>Năm học {selectedAcademicYear}</span>
                    </div>
                    <h3 style={{ margin: '4px 0 0', color: '#b45309', fontSize: '20px', fontWeight: '800' }}>
                      BẢNG VÀNG VINH DANH HỌC SINH TIÊU BIỂU CẤP TRƯỜNG
                    </h3>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ display: 'flex', background: '#f8fafc', padding: '4px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <button
                      type="button"
                      onClick={() => setDashboardHonoredPeriod('hk1')}
                      style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dashboardHonoredPeriod === 'hk1' ? '#d97706' : 'transparent', color: dashboardHonoredPeriod === 'hk1' ? '#fff' : '#64748b' }}
                    >
                      🌟 Đợt 1 (Học Kỳ I)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashboardHonoredPeriod('nam_hoc')}
                      style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dashboardHonoredPeriod === 'nam_hoc' ? '#d97706' : 'transparent', color: dashboardHonoredPeriod === 'nam_hoc' ? '#fff' : '#64748b' }}
                    >
                      🏆 Đợt 2 (Cả Năm Học)
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('nominate')}
                    style={{ background: '#005baa', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    Xem chi tiết Bảng vàng ➜
                  </button>
                </div>
              </div>

              {/* Thanh lọc theo 5 Hạng mục vinh danh */}
              {(() => {
                const hk1Months = new Set([9, 10, 11, 12, 1]);
                const periodRecords = (honoredStudents || []).filter(s => {
                  if (s.namHoc && s.namHoc !== selectedAcademicYear) return false;
                  if (dashboardHonoredPeriod === 'hk1') {
                    return hk1Months.has(parseInt(s.thang));
                  }
                  return true;
                });

                const buildGroupedList = (records) => {
                  const map = {};
                  records.forEach(item => {
                    const idPart = item.maHs ? `id_${String(item.maHs).trim().toLowerCase()}` : (item.ngaySinh ? `dob_${String(item.ngaySinh).trim()}` : 'non');
                    const key = `${item.tenLop}_${String(item.hoTen || '').toLowerCase().trim()}_${idPart}`;
                    if (!map[key]) {
                      map[key] = {
                        key,
                        hoTen: item.hoTen,
                        tenLop: item.tenLop,
                        khoi: parseInt(item.khoi) || 10,
                        gioiTinh: item.gioiTinh,
                        recognitionsCount: 0,
                        months: [],
                        catIds: [],
                        categories: []
                      };
                    }
                    map[key].recognitionsCount += 1;
                    if (item.thang && !map[key].months.includes(parseInt(item.thang))) {
                      map[key].months.push(parseInt(item.thang));
                    }
                    if (item.danhMuc && !map[key].catIds.includes(item.danhMuc)) {
                      map[key].catIds.push(item.danhMuc);
                    }
                    if (item.danhMucTen && !map[key].categories.includes(item.danhMucTen)) {
                      map[key].categories.push(item.danhMucTen);
                    }
                  });
                  const arr = Object.values(map);
                  arr.sort((a, b) => (b.recognitionsCount - a.recognitionsCount) || String(a.tenLop).localeCompare(String(b.tenLop)) || String(a.hoTen).localeCompare(String(b.hoTen)));
                  return arr.map(item => {
                    let deXuatCapTruong = 'Tiêu biểu cấp Chi đoàn';
                    let badgeColor = '#475569';
                    let badgeBg = '#f1f5f9';
                    if (item.recognitionsCount >= 3) {
                      deXuatCapTruong = '🌟 Đề Xuất Cấp Trường (Xuất Sắc)';
                      badgeColor = '#b45309';
                      badgeBg = '#fef3c7';
                    } else if (item.recognitionsCount >= 2) {
                      deXuatCapTruong = '⭐ Đề Xuất Cấp Trường';
                      badgeColor = '#0369a1';
                      badgeBg = '#e0f2fe';
                    }
                    return { ...item, deXuatCapTruong, badgeColor, badgeBg };
                  });
                };

                const allGroupedInPeriod = buildGroupedList(periodRecords);
                const catCounts = {};
                HONORED_CATEGORIES.forEach(cat => {
                  catCounts[cat.id] = buildGroupedList(periodRecords.filter(r => r.danhMuc === cat.id)).length;
                });

                const filteredRecords = dashboardHonoredCategory === 'all'
                  ? periodRecords
                  : periodRecords.filter(r => r.danhMuc === dashboardHonoredCategory);
                const displayRankings = buildGroupedList(filteredRecords);

                const shortCatLabel = {
                  toan_dien: 'Toàn diện',
                  hoc_tap: 'Học tập',
                  phong_trao: 'Phong trào',
                  loi_bac: 'Làm theo lời Bác',
                  nguoi_tot: 'Người tốt việc tốt'
                };

                return (
                  <>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px', padding: '10px 12px', background: '#fffbeb', borderRadius: '10px', border: '1px solid #fde68a' }}>
                      <button
                        type="button"
                        onClick={() => setDashboardHonoredCategory('all')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '20px',
                          border: dashboardHonoredCategory === 'all' ? '1.5px solid #b45309' : '1px solid #cbd5e1',
                          background: dashboardHonoredCategory === 'all' ? '#b45309' : '#fff',
                          color: dashboardHonoredCategory === 'all' ? '#fff' : '#475569',
                          fontWeight: 'bold',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        🏆 Tất cả hạng mục ({allGroupedInPeriod.length})
                      </button>
                      {HONORED_CATEGORIES.map(cat => {
                        const isActive = dashboardHonoredCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setDashboardHonoredCategory(cat.id)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '20px',
                              border: isActive ? `1.5px solid ${cat.mau}` : '1px solid #cbd5e1',
                              background: isActive ? cat.mau : '#fff',
                              color: isActive ? '#fff' : '#475569',
                              fontWeight: 'bold',
                              fontSize: '12px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px'
                            }}
                          >
                            <span>{cat.icon}</span>
                            <span>{shortCatLabel[cat.id] || cat.ten} ({catCounts[cat.id] || 0})</span>
                          </button>
                        );
                      })}
                    </div>

                    {displayRankings.length === 0 ? (
                      <div style={{ background: '#fffbeb', border: '1.5px dashed #fcd34d', borderRadius: '12px', padding: '30px 20px', textAlign: 'center', color: '#92400e' }}>
                        <div style={{ fontSize: '32px', marginBottom: '8px' }}>🌟</div>
                        <div style={{ fontSize: '15px', fontWeight: 'bold' }}>
                          Chưa có học sinh được vinh danh trong {dashboardHonoredPeriod === 'hk1' ? 'Học Kỳ I' : 'năm học này'} {dashboardHonoredCategory !== 'all' ? 'ở hạng mục đang chọn' : ''}
                        </div>
                        <div style={{ fontSize: '12.5px', marginTop: '4px', color: '#b45309' }}>
                          Danh sách gương mặt tiêu biểu cấp trường sẽ tự động hiển thị theo từng khối khi các Chi đoàn gửi đề cử hàng tháng.
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                        {[10, 11, 12].map(grade => {
                          const gradeItems = displayRankings.filter(item => parseInt(item.khoi) === grade);
                          const gradeAccent = grade === 10 ? '#0284c7' : (grade === 11 ? '#7c3aed' : '#d97706');
                          const gradeBg = grade === 10 ? '#f0f9ff' : (grade === 11 ? '#f5f3ff' : '#fffbeb');
                          return (
                            <div key={grade} style={{ background: '#fafafa', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingBottom: '8px', borderBottom: `2px solid ${gradeAccent}33` }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ background: gradeAccent, color: '#fff', padding: '3px 10px', borderRadius: '6px', fontSize: '12.5px', fontWeight: '800' }}>
                                    KHỐI {grade}
                                  </span>
                                  <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>
                                    Gương mặt tiêu biểu Khối {grade}
                                  </span>
                                </div>
                                <span style={{ background: gradeBg, color: gradeAccent, padding: '3px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold', border: `1px solid ${gradeAccent}44` }}>
                                  {gradeItems.length} học sinh
                                </span>
                              </div>

                              {gradeItems.length === 0 ? (
                                <div style={{ fontSize: '12.5px', color: '#94a3b8', fontStyle: 'italic', padding: '8px 4px' }}>
                                  Chưa có học sinh Khối {grade} được vinh danh ở hạng mục này.
                                </div>
                              ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '12px' }}>
                                  {gradeItems.map((item, idx) => (
                                    <div
                                      key={item.key || idx}
                                      style={{
                                        background: 'linear-gradient(180deg, #fffdf5 0%, #fff 100%)',
                                        border: idx === 0 ? `1.5px solid ${gradeAccent}` : '1px solid #e2e8f0',
                                        borderRadius: '10px',
                                        padding: '14px',
                                        boxShadow: '0 2px 8px rgba(15,23,42,0.04)',
                                        position: 'relative',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between',
                                        gap: '10px'
                                      }}
                                    >
                                      <div style={{ position: 'absolute', top: '12px', right: '12px', width: '25px', height: '25px', borderRadius: '50%', background: idx === 0 ? '#f59e0b' : (idx === 1 ? '#94a3b8' : (idx === 2 ? '#cd7f32' : '#e2e8f0')), color: idx < 3 ? '#fff' : '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '11.5px' }}>
                                        #{idx + 1}
                                      </div>

                                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingRight: '28px' }}>
                                        <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: gradeBg, border: `1.5px solid ${gradeAccent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', flexShrink: 0 }}>
                                          {item.gioiTinh === 'Nữ' ? '👩‍🎓' : '👨‍🎓'}
                                        </div>
                                        <div style={{ minWidth: 0 }}>
                                          <div style={{ fontWeight: '800', color: '#1e293b', fontSize: '14.5px', lineHeight: 1.25 }}>
                                            {item.hoTen}
                                          </div>
                                          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                                            Chi đoàn <strong style={{ color: '#005baa' }}>{item.tenLop}</strong>
                                          </div>
                                        </div>
                                      </div>

                                      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 10px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                                          <span style={{ fontSize: '11px', color: '#64748b' }}>Số lượt vinh danh:</span>
                                          <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#b45309' }}>
                                            🌟 {item.recognitionsCount} tháng ({item.months.sort((a, b) => a - b).map(m => `T${m}`).join(', ')})
                                          </span>
                                        </div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                          {item.catIds.map(cid => {
                                            const cObj = HONORED_CATEGORIES.find(c => c.id === cid);
                                            if (!cObj) return null;
                                            return (
                                              <span
                                                key={cid}
                                                style={{
                                                  background: cObj.bg,
                                                  color: cObj.mau,
                                                  border: `1px solid ${cObj.mau}44`,
                                                  padding: '2px 7px',
                                                  borderRadius: '10px',
                                                  fontSize: '10.5px',
                                                  fontWeight: 'bold'
                                                }}
                                              >
                                                {cObj.icon} {shortCatLabel[cid] || cObj.ten}
                                              </span>
                                            );
                                          })}
                                        </div>
                                      </div>

                                      <div style={{ textAlign: 'center' }}>
                                        <span style={{ background: item.badgeBg, color: item.badgeColor, padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                          {item.deXuatCapTruong}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>



            {/* LỊCH SINH HOẠT TUẦN CỦA 20 CÂU LẠC BỘ (CÔNG KHAI CHO TOÀN TRƯỜNG THEO DÕI) */}
            <div style={{ background: '#fff', borderRadius: '12px', padding: '22px 24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '30px', border: '1.5px solid #bfdbfe' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '2px solid #e2e8f0', paddingBottom: '14px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', boxShadow: '0 2px 6px rgba(2,132,199,0.3)' }}>
                    📅
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        ✓ ĐÃ PHÊ DUYỆT BỞI TRỢ LÝ TN
                      </span>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>Cập nhật theo tuần</span>
                    </div>
                    <h3 style={{ margin: '3px 0 0', color: '#005baa', fontSize: '18px', fontWeight: '800' }}>
                      LỊCH SINH HOẠT & TẬP LUYỆN 20 CÂU LẠC BỘ (CÔNG KHAI TOÀN TRƯỜNG)
                    </h3>
                  </div>
                </div>
                <div style={{ fontSize: '12.5px', color: '#475569' }}>
                  Dành cho ĐVTN, học sinh và phụ huynh theo dõi thời gian & địa điểm sinh hoạt
                </div>
              </div>

              {/* BANNER THÔNG BÁO TẠM DỪNG SINH HOẠT TOÀN TRƯỜNG (KHI ADMIN BẬT LỆNH NGHỈ) */}
              {clbGlobalSuspension.isSuspended && (
                <div style={{ background: '#fffbeb', border: '2px solid #f59e0b', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(245,158,11,0.15)' }}>
                  <span style={{ fontSize: '32px', lineHeight: 1 }}>📢</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#92400e', textTransform: 'uppercase' }}>
                      THÔNG BÁO TẠM DỪNG SINH HOẠT 20 CÂU LẠC BỘ TOÀN TRƯỜNG ({clbGlobalSuspension.thoiGianApDung})
                    </div>
                    <div style={{ fontSize: '13px', color: '#78350f', marginTop: '3px', lineHeight: 1.5 }}>
                      <strong>Lý do:</strong> {clbGlobalSuspension.lyDo}. Toàn thể ĐVTN và học sinh lưu ý không tập trung tại các phòng chức năng, sân bãi của trường trong thời gian này.
                    </div>
                  </div>
                </div>
              )}

              {(() => {
                const approvedSessions = clbSessions.filter(s => s.trangThai === 'da_duyet');
                if (approvedSessions.length === 0) {
                  return (
                    <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '10px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
                      <span style={{ fontSize: '28px', display: 'block', marginBottom: '6px' }}>⏳</span>
                      <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '14px' }}>
                        Chưa có lịch sinh hoạt CLB nào được phê duyệt cho tuần này.
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px' }}>
                        Sau khi Ban Chủ nhiệm 20 CLB đăng ký và được Thầy Trợ lý thanh niên thẩm định phê duyệt, lịch tập luyện, địa điểm và nội dung sinh hoạt sẽ tự động công khai tại đây.
                      </div>
                    </div>
                  );
                }

                return (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '16px' }}>
                    {approvedSessions.map(sess => {
                      const clubInfo = clbList.find(c => c.id === sess.clbId) || { ten: 'Câu Lạc Bộ', linhVuc: 'Học sinh', logo: '/logo-truong.png' };
                      return (
                        <div key={sess.id} style={{ background: '#f8fafc', borderRadius: '10px', padding: '16px', border: '1px solid #e2e8f0', borderLeft: '4px solid #10b981', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fff', border: '1px solid #cbd5e1', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <img src={clubInfo.logo || '/logo-truong.png'} alt={clubInfo.ten} onError={(e) => { e.currentTarget.src = '/logo-truong.png'; }} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                </div>
                                <div>
                                  <div style={{ fontWeight: 'bold', fontSize: '13.5px', color: '#005baa' }}>{clubInfo.ten}</div>
                                  <div style={{ fontSize: '11px', color: '#64748b' }}>{clubInfo.linhVuc}</div>
                                </div>
                              </div>
                              <span style={{ 
                                background: sess.loaiLich === 'nghi_sinh_hoat' ? '#fef3c7' : '#dcfce7', 
                                color: sess.loaiLich === 'nghi_sinh_hoat' ? '#92400e' : '#166534', 
                                padding: '2px 8px', 
                                borderRadius: '4px', 
                                fontSize: '11px', 
                                fontWeight: 'bold' 
                              }}>
                                {sess.loaiLich === 'nghi_sinh_hoat' ? '⏸️ Báo nghỉ' : '🟢 Có sinh hoạt'}
                              </span>
                            </div>

                            {sess.loaiLich === 'nghi_sinh_hoat' ? (
                              <div style={{ fontSize: '12.5px', color: '#92400e', background: '#fffbeb', padding: '10px 12px', borderRadius: '6px', border: '1px solid #fde68a', marginBottom: '8px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '3px', color: '#b45309' }}>⏸️ TUẦN NÀY CLB TẠM NGHỈ SINH HOẠT</div>
                                <div><strong>Lý do:</strong> {sess.lyDoNghi || sess.noiDung}</div>
                                <div style={{ fontSize: '11px', color: '#78350f', marginTop: '3px' }}>Học sinh lưu ý không tập trung tại khuôn viên trường.</div>
                              </div>
                            ) : (
                              <>
                                <div style={{ fontSize: '12.5px', color: '#1e293b', background: '#fff', padding: '8px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', marginBottom: '8px' }}>
                                  <div style={{ marginBottom: '3px' }}>📅 <strong>Ngày:</strong> {sess.ngay} • ⏰ <strong>Giờ:</strong> {sess.gio}</div>
                                  <div>📍 <strong>Địa điểm:</strong> <span style={{ color: '#15803d', fontWeight: 'bold' }}>{sess.diaDiem}</span></div>
                                </div>

                                <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
                                  <strong>Chủ đề:</strong> {sess.noiDung}
                                </div>
                              </>
                            )}
                          </div>

                          <div style={{ fontSize: '11px', color: '#64748b', borderTop: '1px solid #e2e8f0', paddingTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Điểm danh dự kiến: <strong>{sess.coMat || sess.tongSo || 25} bạn</strong></span>
                            <span style={{ color: '#005baa', fontWeight: 'bold' }}>THPT Nguyễn Công Trứ</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* 4. TRỤC TIMELINE TIẾN ĐỘ CÁC HOẠT ĐỘNG TRIỂN KHAI TRONG THÁNG (TIMELINE HUB) */}
            <div style={{ background: '#fff', borderRadius: '14px', padding: '24px 26px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
              
              {/* Header của Timeline */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ background: '#005baa', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                      LỊCH TRÌNH THỰC TẾ
                    </span>
                    <h3 style={{ margin: 0, color: '#005baa', fontSize: '20px', fontWeight: 'bold' }}>
                      TRỤC TIẾN ĐỘ HOẠT ĐỘNG & NHẮC VIỆC TRONG THÁNG
                    </h3>
                  </div>
                  <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
                    Tự động nhắc nhở các mốc thời gian: Hạn đăng ký, Thời gian diễn ra, Kết quả hoạt động và Tổng kết thi đua.
                  </p>
                </div>

                {/* Bộ lọc tháng & Loại mốc */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {/* Lọc tháng */}
                  <div style={{ display: 'flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setTimelineMonthFilter('12')}
                      style={{ padding: '6px 12px', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', background: timelineMonthFilter === '12' ? '#005baa' : 'transparent', color: timelineMonthFilter === '12' ? '#fff' : '#64748b' }}
                    >
                      Tháng 12/2026 (Hiện tại)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimelineMonthFilter('1')}
                      style={{ padding: '6px 12px', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', background: timelineMonthFilter === '1' ? '#005baa' : 'transparent', color: timelineMonthFilter === '1' ? '#fff' : '#64748b' }}
                    >
                      Tháng 01/2027 (Hội trại 9/1)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimelineMonthFilter('all')}
                      style={{ padding: '6px 12px', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', background: timelineMonthFilter === 'all' ? '#005baa' : 'transparent', color: timelineMonthFilter === 'all' ? '#fff' : '#64748b' }}
                    >
                      Tất cả các mốc
                    </button>
                  </div>

                  {/* Lọc loại mốc */}
                  <select id="nct_hometab_select_1" name="nct_hometab_select_1"
                    value={timelineTypeFilter}
                    onChange={(e) => setTimelineTypeFilter(e.target.value)}
                    style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', background: '#fff', fontWeight: '500' }}
                  >
                    <option value="all">Tất cả loại mốc</option>
                    <option value="deadline">⏳ Hạn chót đăng ký</option>
                    <option value="event">🚩 Ngày bắt đầu diễn ra</option>
                    <option value="result">🏆 Công bố kết quả</option>
                  </select>
                </div>
              </div>

              {/* Danh sách các mốc Timeline */}
              {filteredMilestones.length === 0 ? (
                <div style={{ background: '#f8fafc', padding: '36px 20px', borderRadius: '12px', border: '1.5px dashed #cbd5e1', textAlign: 'center', color: '#64748b' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>🗓️</div>
                  <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#334155' }}>
                    Chưa có mốc tiến độ hoạt động nào trong tháng
                  </div>
                  <div style={{ fontSize: '12.5px', marginTop: '4px' }}>
                    Khi Ban Chấp hành Đoàn trường khởi tạo hoạt động mới, lịch trình và hạn chót đăng ký sẽ tự động hiển thị tại đây.
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {filteredMilestones.map((m) => {
                  const isDeadline = m.loai === 'deadline';
                  const isBatBuoc = m.tinhChat === 'BAT_BUOC';
                  return (
                    <div
                      key={m.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                        gap: '16px',
                        padding: '18px 20px',
                        borderRadius: '10px',
                        background: isBatBuoc && isDeadline ? '#fff5f5' : '#f8fafc',
                        border: isBatBuoc && isDeadline ? '1.5px solid #fecaca' : '1px solid #e2e8f0',
                        borderLeft: `6px solid ${m.mauLoai}`,
                        alignItems: 'center'
                      }}
                    >
                      {/* Cột 1: Thời gian & Icon */}
                      <div style={{ minWidth: '160px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#fff', padding: '3px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px', fontWeight: 'bold', color: m.mauLoai, marginBottom: '6px' }}>
                          <span>{m.loaiText}</span>
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: '800', color: '#1e293b' }}>
                          {m.ngayHienThi}
                        </div>
                        <div style={{ marginTop: '4px' }}>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 'bold',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            background: m.trangThai === 'da_qua' ? '#e2e8f0' : (isBatBuoc ? '#fee2e2' : '#fef3c7'),
                            color: m.trangThai === 'da_qua' ? '#64748b' : (isBatBuoc ? '#b91c1c' : '#b45309')
                          }}>
                            {m.badgeTrangThai}
                          </span>
                        </div>
                      </div>

                      {/* Cột 2: Tiêu đề, Đối tượng & Nhiệm vụ cụ thể */}
                      <div style={{ gridColumn: 'span 2' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                          <h4 style={{ margin: 0, fontSize: '16px', color: '#005baa', fontWeight: 'bold' }}>
                            {m.tieuDe}
                          </h4>
                          <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '4px', background: isBatBuoc ? '#ef4444' : '#10b981', color: '#fff' }}>
                            {m.tinhChatText}
                          </span>
                          <span style={{ fontSize: '11px', color: '#475569', background: '#e0f2fe', padding: '2px 8px', borderRadius: '4px', fontWeight: '500' }}>
                            👥 {m.doiTuong}
                          </span>
                        </div>

                        {/* Hướng dẫn công việc cụ thể */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px', background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px', marginTop: '6px' }}>
                          <div>
                            <span style={{ fontWeight: 'bold', color: '#0284c7' }}>📝 Nhiệm vụ Chi đoàn:</span> {m.nhiemVuChiDoan}
                          </div>
                          <div>
                            <span style={{ fontWeight: 'bold', color: '#d97706' }}>📋 Nhiệm vụ BCH Cụm:</span> {m.nhiemVuBCH}
                          </div>
                        </div>
                      </div>

                      {/* Cột 3: Nút xem & đăng ký */}
                      <div style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedActId(m.actId);
                            setActiveTab('activities');
                          }}
                          style={{
                            padding: '9px 16px',
                            background: '#005baa',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: 'bold',
                            fontSize: '13px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            boxShadow: '0 2px 4px rgba(0,91,170,0.2)'
                          }}
                        >
                          Xem Tiến Độ ➜
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
              )}

            </div>

            {/* 5. HAI BẢNG THỐNG KÊ CHI TIẾT: TOP 10 TÍCH CỰC & TOP 5 CHẬM TIẾN ĐỘ */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '24px', marginBottom: '35px' }}>
              
              {/* BẢNG VÀNG: TOP 10 CHI ĐOÀN TÍCH CỰC NHẤT */}
              <div style={{ background: '#fff', borderRadius: '14px', padding: '22px 24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #16a34a' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1.5px solid #e2e8f0', paddingBottom: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>🏆</span>
                      <h3 style={{ margin: 0, color: '#16a34a', fontSize: '17px', fontWeight: 'bold' }}>
                        TOP 10 CHI ĐOÀN TÍCH CỰC NHẤT HỌC KỲ
                      </h3>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Tổng hợp điểm các Chi đoàn đạt được qua các phong trào đã được Đoàn trường chấm và xác nhận.
                    </div>
                  </div>
                  <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                    Đang cập nhật theo học kỳ
                  </span>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                        <th style={{ padding: '8px 6px', width: '40px' }}>Hạng</th>
                        <th style={{ padding: '8px 10px' }}>Chi đoàn</th>
                        <th style={{ padding: '8px 10px' }}>GVCN</th>
                        <th style={{ padding: '8px 10px', textAlign: 'center' }}>Trạng thái</th>
                        <th style={{ padding: '8px 10px', textAlign: 'right' }}>Điểm đã xác nhận</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topActiveClasses.length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ padding: '36px 16px', textAlign: 'center', color: '#64748b', background: '#f8fafc' }}>
                            <div style={{ fontSize: '28px', marginBottom: '8px' }}>📊</div>
                            <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '14px' }}>
                              Đang trong giai đoạn đầu kỳ thi đua năm học mới
                            </div>
                            <div style={{ fontSize: '12px', marginTop: '4px' }}>
                              Bảng Top 10 sẽ tự động cập nhật ngay khi Đoàn trường chấm và xác nhận điểm các hoạt động phong trào của Chi đoàn.
                            </div>
                          </td>
                        </tr>
                      ) : (
                        topActiveClasses.map((c) => (
                        <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 6px', fontWeight: 'bold', color: c.hang === 1 ? '#eab308' : c.hang === 2 ? '#94a3b8' : c.hang === 3 ? '#b45309' : '#64748b' }}>
                            {c.hang === 1 ? '🥇 1' : c.hang === 2 ? '🥈 2' : c.hang === 3 ? '🥉 3' : c.hang}
                          </td>
                          <td style={{ padding: '10px' }}>
                            <div style={{ fontWeight: 'bold', color: '#005baa' }}>{c.ten}</div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>Khối {c.khoi}</div>
                          </td>
                          <td style={{ padding: '10px', color: '#475569', fontSize: '12px' }}>{c.gv}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              ✓ {c.soHoatDong}
                            </span>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold', color: '#005baa' }}>
                            {c.diem} đ
                          </td>
                        </tr>
                      )))
                      }
                    </tbody>
                  </table>
                </div>
              </div>

              {/* BẢNG CẢNH BÁO: TOP 5 CHI ĐOÀN CHẬM TIẾN ĐỘ CÔNG VIỆC */}
              <div style={{ background: '#fff', borderRadius: '14px', padding: '22px 24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #ef4444' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1.5px solid #e2e8f0', paddingBottom: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>⚠️</span>
                      <h3 style={{ margin: 0, color: '#b91c1c', fontSize: '17px', fontWeight: 'bold' }}>
                        TOP 5 CHI ĐOÀN CHẬM TIẾN ĐỘ (CẦN ĐÔN ĐỐC)
                      </h3>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Danh sách các Chi đoàn còn nợ nhiệm vụ bắt buộc kèm cán bộ BCH phụ trách cụm.
                    </div>
                  </div>
                  <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                    05 Lớp Chậm
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {topLaggingClasses.length === 0 ? (
                    <div style={{ padding: '24px 16px', borderRadius: '10px', background: '#f0fdf4', border: '1.5px solid #bbf7d0', textAlign: 'center', color: '#166534' }}>
                      <div style={{ fontSize: '28px', marginBottom: '6px' }}>🎉</div>
                      <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                        100% Chi đoàn đảm bảo tốt tiến độ thi đua
                      </div>
                      <div style={{ fontSize: '12px', color: '#15803d', marginTop: '4px' }}>
                        Hiện tại không có Chi đoàn nào bị chậm trễ nhiệm vụ hay quá hạn đăng ký hoạt động.
                      </div>
                    </div>
                  ) : (
                    topLaggingClasses.map((item, idx) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#ef4444', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>
                            {idx + 1}
                          </span>
                          <span style={{ fontSize: '15px', fontWeight: '800', color: '#b91c1c' }}>
                            Chi đoàn {item.ten}
                          </span>
                          <span style={{ fontSize: '12px', color: '#64748b' }}>
                            (Khối {item.khoi} — GVCN: {item.gv})
                          </span>
                        </div>
                        <span style={{ background: '#fff', border: `1px solid ${item.mauMucDo}`, color: item.mauMucDo, padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                          {item.mucDo}
                        </span>
                      </div>

                      <div style={{ fontSize: '12px', color: '#334155', background: '#fff', padding: '8px 10px', borderRadius: '6px', border: '1px solid #fed7d7' }}>
                        <div><strong>📌 Nhiệm vụ chậm:</strong> {item.nhiemVuCham}</div>
                        <div style={{ marginTop: '3px', color: '#64748b' }}>• Tiến độ hoàn thành: <strong>{item.tiendo}</strong></div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '4px' }}>
                        <div style={{ fontSize: '12px', color: '#475569' }}>
                          👤 <strong>BCH Phụ Trách:</strong> <span style={{ color: '#005baa', fontWeight: 'bold' }}>{item.bchPhuTrach}</span> ({item.bchCum})
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setContactTargetClass(item);
                            setShowContactModal(true);
                          }}
                          style={{
                            padding: '5px 12px',
                            background: '#0284c7',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                          }}
                        >
                          📞 Liên hệ Đôn Đốc
                        </button>
                      </div>
                    </div>
                  )))
                  }
                </div>

              </div>

            </div>

              </>
            )}

            {/* 6. GIAO DIỆN 4 THẺ CỔNG CHỨC NĂNG CHÍNH */}
            <div style={{ marginBottom: '35px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '25px' }}>
                
                {/* Thẻ 01 */}
                <div style={{ background: '#fff', padding: '22px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #0284c7' }}>
                  <div style={{ fontSize: '26px', fontWeight: '800', color: '#0284c7', marginBottom: '6px' }}>01</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>01. Thành Viên 20 CLB (+Điểm VI.4)</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '14px' }}>
                    Theo dõi danh sách đoàn viên nòng cốt của lớp sinh hoạt tại 20 CLB trường và nhận điểm cộng tự động vào tiêu chí VI.4.
                  </p>
                  <button onClick={() => { if (!userRole) { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); } else { setActiveTab('clubs'); } }} style={{ background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                    Xem CLB & Điểm VI.4 ➜
                  </button>
                </div>

                {/* Thẻ 02 */}
                <div style={{ background: '#fff', padding: '22px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #16a34a' }}>
                  <div style={{ fontSize: '26px', fontWeight: '800', color: '#16a34a', marginBottom: '6px' }}>02</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>Tự đánh giá 29 Tiêu chí</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '14px' }}>
                    Chi đoàn tự chấm điểm 29 tiêu chí (thang điểm 100 + tối đa 10đ thưởng), đính kèm minh chứng Google Drive theo quy chế.
                  </p>
                  <button onClick={() => { if (!userRole) { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); } else { setActiveTab('scores'); } }} style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                    Vào chấm điểm ➜
                  </button>
                </div>

                {/* Thẻ 03 */}
                <div style={{ background: '#fff', padding: '22px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #eab308' }}>
                  <div style={{ fontSize: '26px', fontWeight: '800', color: '#eab308', marginBottom: '6px' }}>03</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>Đề cử Khen thưởng</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '14px' }}>
                    Đề cử danh hiệu "Học sinh 3 tốt" các cấp và bình chọn Đoàn viên ưu tú, Học sinh tiêu biểu cấp trường.
                  </p>
                  <button onClick={() => { if (!userRole) { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); } else { setActiveTab('nominate'); } }} style={{ background: '#fefce8', color: '#ca8a04', border: '1px solid #fef08a', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                    Gửi đề cử ➜
                  </button>
                </div>

                {/* Thẻ 04: Chỉ hiển thị cho Admin hoặc dẫn tới Kết quả công khai khi đã công bố */}
                {(userRole === 'admin' || isDisciplinePublished) && (
                  <div style={{ background: '#fff', padding: '22px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #005baa' }}>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#005baa', marginBottom: '6px' }}>04</div>
                    <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>Kết quả & Xếp hạng Theo Khối</h3>
                    <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '14px' }}>
                      Xem bảng kết quả thi đua chính thức theo từng Khối (10, 11, 12) sau khi Hội đồng thi đua nhà trường công bố.
                    </p>
                    <button
                      onClick={() => {
                        if (userRole === 'admin') setActiveTab('leaderboard');
                        else {
                          const el = document.getElementById('nct_public_results_section');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      style={{ background: '#eff6ff', color: '#005baa', border: '1px solid #bfdbfe', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Xem kết quả công bố ➜
                    </button>
                  </div>
                )}

              </div>

              {/* Banner đăng nhập dành cho Chi đoàn & Cán bộ */}
              {!userRole && (
                <div style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)', border: '1.5px solid #bfdbfe', borderRadius: '12px', padding: '22px 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', boxShadow: '0 4px 12px rgba(0,91,170,0.06)' }}>
                  <div>
                    <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>
                      Cổng Thông Tin & Đánh Giá Thi Đua Chi Đoàn THPT Nguyễn Công Trứ
                    </h3>
                    <p style={{ margin: 0, color: '#475569', fontSize: '13.5px', lineHeight: 1.5 }}>
                      Đăng nhập bằng tài khoản và mật khẩu do Đoàn trường cấp để tiến hành tự chấm điểm 29 tiêu chí, đăng ký hoạt động phong trào và cử đại biểu đối thoại.
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); }}
                      style={{ background: '#005baa', color: '#fff', border: 'none', padding: '11px 24px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px', boxShadow: '0 2px 6px rgba(0,91,170,0.25)', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <span>🔐</span> Đăng nhập Cổng thi đua ➜
                    </button>
                  </div>
                </div>
              )}
            </div>


          </div>
        )}
    </>
  );
}
