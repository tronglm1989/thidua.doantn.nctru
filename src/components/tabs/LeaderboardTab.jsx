import React from 'react';
import { DEFAULT_CLASSES, getBchForClass } from '../../data/classesAndBch';

export default function LeaderboardTab({ ctx }) {
  const {
    academicSemesterScores, activeTab, exportEmulationToExcel, getClassDisciplineStats, getClassDisciplineYearStats, getClassEmulationData, getComprehensiveEmulationData, isDisciplinePublished, leaderboardGradeFilter, leaderboardMode, leaderboardPeriod, leaderboardSearch, selectedAcademicYear, setAuditTargetClassId, setLeaderboardGradeFilter, setLeaderboardMode, setLeaderboardPeriod, setLeaderboardSearch, setShowAuditModal, userRole
  } = ctx;

  return (
    <>
        {activeTab === "leaderboard" && (() => {
          // Nếu chưa công bố điểm toàn diện và người xem không phải Admin/Trợ lý thì khóa các cột Kỷ luật & Học tập, chỉ hiển thị Phong trào 29 tiêu chí
          const effectiveMode = (!isDisciplinePublished && userRole !== 'admin') ? 'movement' : leaderboardMode;

          // Sắp xếp danh sách 58 lớp tùy theo chế độ xem (Toàn diện, Phong trào, Kỷ luật hay Học tập)
          const numOrMin = (v) => {
            const n = parseFloat(v);
            return isNaN(n) ? -Infinity : n;
          };
          const sortedClasses = [...DEFAULT_CLASSES].sort((a, b) => {
            if (effectiveMode === 'comprehensive') {
              const sA = numOrMin(getComprehensiveEmulationData(a, leaderboardPeriod).finalScore);
              const sB = numOrMin(getComprehensiveEmulationData(b, leaderboardPeriod).finalScore);
              return sB - sA;
            } else if (effectiveMode === 'discipline') {
              let sA, sB;
              if (leaderboardPeriod === 'CANAM') {
                sA = numOrMin(getClassDisciplineYearStats(a.id).yearAvg);
                sB = numOrMin(getClassDisciplineYearStats(b.id).yearAvg);
              } else {
                sA = numOrMin(getClassDisciplineStats(a.id, leaderboardPeriod).average);
                sB = numOrMin(getClassDisciplineStats(b.id, leaderboardPeriod).average);
              }
              return sB - sA;
            } else if (effectiveMode === 'academic') {
              const getAcadVal = (cid, sem) => {
                const raw = academicSemesterScores[sem]?.[cid];
                return (raw !== undefined && raw !== null && raw !== '' && !isNaN(parseFloat(raw))) ? parseFloat(raw) : null;
              };
              let sA, sB;
              if (leaderboardPeriod === 'CANAM') {
                const a1 = getAcadVal(a.id, 'HK1'), a2 = getAcadVal(a.id, 'HK2');
                const b1 = getAcadVal(b.id, 'HK1'), b2 = getAcadVal(b.id, 'HK2');
                sA = (a1 !== null && a2 !== null) ? (a1 + a2 * 2) / 3 : -Infinity;
                sB = (b1 !== null && b2 !== null) ? (b1 + b2 * 2) / 3 : -Infinity;
              } else {
                sA = numOrMin(getAcadVal(a.id, leaderboardPeriod));
                sB = numOrMin(getAcadVal(b.id, leaderboardPeriod));
              }
              return sB - sA;
            } else {
              // movement 29 tiêu chí
              const sA = numOrMin(getClassEmulationData(a, 0, selectedAcademicYear).officialScore);
              const sB = numOrMin(getClassEmulationData(b, 0, selectedAcademicYear).officialScore);
              return sB - sA;
            }
          });

          // Lọc theo khối & ô tìm kiếm
          const filteredLeaderboard = sortedClasses.filter(c => {
            if (leaderboardGradeFilter !== "all" && c.khoi !== parseInt(leaderboardGradeFilter)) return false;
            if (leaderboardSearch) {
              const s = leaderboardSearch.toLowerCase();
              return c.ten_lop.toLowerCase().includes(s) || c.gv.toLowerCase().includes(s) || getBchForClass(c.ten_lop).toLowerCase().includes(s);
            }
            return true;
          });

          return (
            <div style={{ background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              
              {/* BANNER CẢNH BÁO KHI ĐIỂM TOÀN DIỆN ĐANG ĐƯỢC KHÓA THẨM ĐỊNH */}
              {!isDisciplinePublished && userRole !== 'admin' && (
                <div style={{ background: '#fffbeb', border: '1.5px solid #f59e0b', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <span style={{ fontSize: '26px' }}>⏳</span>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '14px' }}>
                      KẾT QUẢ THI ĐUA TOÀN DIỆN ĐANG TRONG GIAI ĐOẠN THẨM ĐỊNH NỘI BỘ (CHƯA CÔNG BỐ)
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#78350f', marginTop: '2px', lineHeight: 1.5 }}>
                      Điểm Trật tự Kỷ luật và Điểm Học tập đang được Ban Quản lý học sinh & Ban Giám hiệu tổng hợp, đối soát. Hiện tại hệ thống <strong>chỉ hiển thị Điểm Phong trào Đoàn (29 tiêu chí)</strong> để các Chi đoàn theo dõi minh chứng. Kết quả xếp hạng Toàn diện chính thức sẽ được công bố sau khi Hội đồng thi đua nhà trường phê duyệt.
                    </div>
                  </div>
                </div>
              )}

              {/* Header bảng xếp hạng & Nút Xuất Excel */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #e2e8f0", paddingBottom: "16px", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ background: '#005baa', color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                      ★ THI ĐUA THEO KHỐI
                    </span>
                    {isDisciplinePublished ? (
                      <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        ✓ ĐÃ CÔNG BỐ CHÍNH THỨC
                      </span>
                    ) : (
                      <span style={{ background: '#fee2e2', color: '#991b1b', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        🔒 ĐANG THẨM ĐỊNH NỘI BỘ
                      </span>
                    )}
                    <h2 style={{ color: "#005baa", margin: 0, fontSize: "22px" }}>
                      BẢNG XẾP HẠNG THI ĐUA THEO TỪNG KHỐI (KHỐI 10 • 11 • 12)
                    </h2>
                  </div>
                  <p style={{ color: "#64748b", fontSize: "13px", margin: "6px 0 0" }}>
                    Căn cứ đánh giá toàn diện kết hợp giữa: <strong>Kỷ luật nề nếp tuần (x3)</strong>, <strong>Điểm Học tập (x3)</strong> và <strong>Phong trào Đoàn (x1)</strong>.
                  </p>
                </div>

                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <button
                    onClick={() => exportEmulationToExcel(filteredLeaderboard, leaderboardPeriod)}
                    style={{ background: "#16a34a", color: "#fff", border: "none", padding: "10px 18px", borderRadius: "8px", fontWeight: "bold", fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", boxShadow: "0 2px 6px rgba(22,163,74,0.3)" }}
                    title="Tải bảng điểm tổng hợp định dạng Excel/CSV có đầy đủ dấu tiếng Việt"
                  >
                    <span>📥</span> Xuất Báo Cáo Excel ({leaderboardPeriod === 'CANAM' ? 'Cả Năm' : leaderboardPeriod})
                  </button>
                </div>
              </div>

              {/* THANH ĐIỀU HƯỚNG 1: CHỌN HỌC KỲ & CẢ NĂM */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px', background: '#f8fafc', padding: '12px 18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#005baa' }}>📅 Chu kỳ thi đua:</span>
                  <div style={{ display: 'flex', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                    <button
                      type="button"
                      onClick={() => setLeaderboardPeriod('HK1')}
                      style={{ padding: '7px 16px', border: 'none', background: leaderboardPeriod === 'HK1' ? '#005baa' : 'transparent', color: leaderboardPeriod === 'HK1' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Học kỳ I (18 tuần)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaderboardPeriod('HK2')}
                      style={{ padding: '7px 16px', border: 'none', background: leaderboardPeriod === 'HK2' ? '#005baa' : 'transparent', color: leaderboardPeriod === 'HK2' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Học kỳ II (17 tuần)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaderboardPeriod('CANAM')}
                      style={{ padding: '7px 16px', border: 'none', background: leaderboardPeriod === 'CANAM' ? '#d97706' : 'transparent', color: leaderboardPeriod === 'CANAM' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                    >
                      ⭐ Cả Năm Học 2026 - 2027
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Chế độ xem:</span>
                  <button
                    type="button"
                    onClick={() => setLeaderboardMode('comprehensive')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: leaderboardMode === 'comprehensive' ? '#0284c7' : '#fff', color: leaderboardMode === 'comprehensive' ? '#fff' : '#0284c7', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
                  >
                    🏆 Thi Đua Toàn Diện (Chính Thức)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaderboardMode('discipline')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: leaderboardMode === 'discipline' ? '#16a34a' : '#fff', color: leaderboardMode === 'discipline' ? '#fff' : '#16a34a', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
                  >
                    🛡️ Trật Tự Kỷ Luật (x3)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaderboardMode('academic')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: leaderboardMode === 'academic' ? '#d97706' : '#fff', color: leaderboardMode === 'academic' ? '#fff' : '#d97706', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
                  >
                    📚 Học Tập (x3)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaderboardMode('movement')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: leaderboardMode === 'movement' ? '#8b5cf6' : '#fff', color: leaderboardMode === 'movement' ? '#fff' : '#8b5cf6', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
                  >
                    🎪 Phong Trào Đoàn (x1)
                  </button>
                </div>
              </div>

              {/* BANNER CÔNG THỨC THI ĐUA TOÀN DIỆN */}
              {effectiveMode === 'comprehensive' && (
                <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '12px 18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '24px' }}>📐</span>
                  <div style={{ fontSize: '13px', color: '#166534', lineHeight: 1.6 }}>
                    {leaderboardPeriod === 'CANAM' ? (
                      <>
                        <strong>CÔNG THỨC THI ĐUA TOÀN DIỆN CẢ NĂM:</strong> <code style={{ background: '#fff', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', color: '#15803d', border: '1px solid #86efac' }}>Điểm Cả Năm = (Điểm Toàn Diện HK1 + Điểm Toàn Diện HK2 x 2) / 3</code>.
                      </>
                    ) : (
                      <>
                        <strong>CÔNG THỨC THI ĐUA TOÀN DIỆN {leaderboardPeriod === 'HK1' ? 'HỌC KỲ I' : 'HỌC KỲ II'}:</strong> <code style={{ background: '#fff', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', color: '#15803d', border: '1px solid #86efac' }}>Điểm HK = (Kỷ Luật TB x 3 + Học Tập x 3 + Phong Trào Đoàn) / 7</code>.
                      </>
                    )}
                    <span style={{ marginLeft: '10px', color: '#475569' }}>
                      (Kỷ luật tối đa 100đ, Học tập tối đa 100đ, Phong trào Đoàn tối đa 110đ).
                    </span>
                  </div>
                </div>
              )}

              {/* Bộ lọc theo khối & Ô tìm kiếm */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "gap", gap: "12px", marginBottom: "20px", background: "#f8fafc", padding: "12px 16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: "13px", fontWeight: "bold", color: "#334155", marginRight: "6px" }}>Lọc theo khối:</span>
                  <button
                    onClick={() => setLeaderboardGradeFilter("all")}
                    style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: leaderboardGradeFilter === "all" ? "#005baa" : "#fff", color: leaderboardGradeFilter === "all" ? "#fff" : "#475569", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                  >
                    Tất cả (58 Lớp)
                  </button>
                  <button
                    onClick={() => setLeaderboardGradeFilter("10")}
                    style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: leaderboardGradeFilter === "10" ? "#005baa" : "#fff", color: leaderboardGradeFilter === "10" ? "#fff" : "#475569", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                  >
                    Khối 10 (19 Chi đoàn)
                  </button>
                  <button
                    onClick={() => setLeaderboardGradeFilter("11")}
                    style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: leaderboardGradeFilter === "11" ? "#005baa" : "#fff", color: leaderboardGradeFilter === "11" ? "#fff" : "#475569", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                  >
                    Khối 11 (19 Chi đoàn)
                  </button>
                  <button
                    onClick={() => setLeaderboardGradeFilter("12")}
                    style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: leaderboardGradeFilter === "12" ? "#005baa" : "#fff", color: leaderboardGradeFilter === "12" ? "#fff" : "#475569", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                  >
                    Khối 12 (20 Chi đoàn)
                  </button>
                </div>

                <div style={{ minWidth: "260px" }}>
                  <input id="nct_leaderboardtab_input_1" name="nct_leaderboardtab_input_1"
                    type="text"
                    placeholder="🔍 Tìm kiếm tên lớp, GVCN, BCH..."
                    value={leaderboardSearch}
                    onChange={(e) => setLeaderboardSearch(e.target.value)}
                    style={{ width: "100%", padding: "7px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              {/* BẢNG XẾP HẠNG THI ĐUA */}
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "2px solid #cbd5e1" }}>
                      <th style={{ padding: "10px 8px", width: "50px", textAlign: "center" }}>Hạng</th>
                      <th style={{ padding: "10px" }}>Chi đoàn</th>
                      <th style={{ padding: "10px" }}>Khối</th>
                      <th style={{ padding: "10px" }}>Giáo viên chủ nhiệm</th>
                      <th style={{ padding: "10px" }}>Cán bộ BCH</th>

                      {/* Các cột hiển thị tùy theo chế độ xem */}
                      {effectiveMode === 'comprehensive' && (
                        <>
                          <th style={{ padding: "10px", textAlign: "center", background: "#f0fdf4", color: "#166534" }}>🛡️ Kỷ Luật TB (x3)</th>
                          <th style={{ padding: "10px", textAlign: "center", background: "#fffbeb", color: "#92400e" }}>📚 Học Tập (x3)</th>
                          <th style={{ padding: "10px", textAlign: "center", background: "#f5f3ff", color: "#6b21a8" }}>🎪 Phong Trào (x1)</th>
                          <th style={{ padding: "10px", textAlign: "right", background: "#eff6ff", color: "#1e40af" }}>⭐ ĐIỂM TOÀN DIỆN</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Xếp loại thi đua</th>
                        </>
                      )}

                      {effectiveMode === 'movement' && (
                        <>
                          <th style={{ padding: "10px", textAlign: "center" }}>Điểm tự chấm</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Thưởng CLB (VI.4)</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Thưởng Hoạt Động</th>
                          <th style={{ padding: "10px", textAlign: "right" }}>Tổng điểm phong trào</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Xếp loại phong trào</th>
                        </>
                      )}

                      {effectiveMode === 'discipline' && (
                        <>
                          <th style={{ padding: "10px", textAlign: "center" }}>Số tuần có chấm</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Kỷ luật TB HK1</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Kỷ luật TB HK2</th>
                          <th style={{ padding: "10px", textAlign: "right" }}>Kỷ luật Cả năm</th>
                        </>
                      )}

                      {effectiveMode === 'academic' && (
                        <>
                          <th style={{ padding: "10px", textAlign: "center" }}>Điểm Học tập HK1</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Điểm Học tập HK2</th>
                          <th style={{ padding: "10px", textAlign: "right" }}>Học tập Cả năm</th>
                        </>
                      )}

                      <th style={{ padding: "10px", textAlign: "center" }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(leaderboardGradeFilter === 'all' ? [...filteredLeaderboard].sort((a, b) => a.khoi - b.khoi) : filteredLeaderboard).map((cls, idx) => {
                      const compData = getComprehensiveEmulationData(cls, leaderboardPeriod);
                      const moveData = getClassEmulationData(cls, idx, selectedAcademicYear);
                      const discHK1 = getClassDisciplineStats(cls.id, 'HK1');
                      const discHK2 = getClassDisciplineStats(cls.id, 'HK2');
                      const discYear = getClassDisciplineYearStats(cls.id);
                      const rawHt1 = academicSemesterScores.HK1?.[cls.id];
                      const rawHt2 = academicSemesterScores.HK2?.[cls.id];
                      const htHK1 = (rawHt1 !== undefined && rawHt1 !== null && rawHt1 !== '' && !isNaN(parseFloat(rawHt1))) ? parseFloat(rawHt1) : null;
                      const htHK2 = (rawHt2 !== undefined && rawHt2 !== null && rawHt2 !== '' && !isNaN(parseFloat(rawHt2))) ? parseFloat(rawHt2) : null;
                      const htYear = (htHK1 !== null && htHK2 !== null) ? parseFloat(((htHK1 + htHK2 * 2) / 3).toFixed(1)) : null;

                      const tier = effectiveMode === 'movement' ? moveData.xepLoai : compData.xepLoai;
                      let tierColor = "#64748b";
                      let tierBg = "#f1f5f9";
                      if (tier === "Xuất sắc toàn diện" || tier === "Hoàn thành xuất sắc nhiệm vụ") {
                        tierColor = "#15803d"; tierBg = "#dcfce7";
                      } else if (tier === "Chi đoàn Vững mạnh xuất sắc" || tier === "Vững mạnh xuất sắc" || tier === "Hoàn thành tốt nhiệm vụ") {
                        tierColor = "#0369a1"; tierBg = "#e0f2fe";
                      } else if (tier === "Chi đoàn Tiên tiến" || tier === "Tiên tiến" || tier === "Hoàn thành nhiệm vụ") {
                        tierColor = "#b45309"; tierBg = "#fef3c7";
                      } else if (tier === "Không hoàn thành nhiệm vụ") {
                        tierColor = "#b91c1c"; tierBg = "#fee2e2";
                      }

                      return (
                        <tr key={cls.id} style={{ borderBottom: "1px solid #e2e8f0", background: idx % 2 === 0 ? "#fff" : "#fafafa" }}>
                          {(() => {
                            const gradeRank = sortedClasses.filter(sc => sc.khoi === cls.khoi).findIndex(sc => sc.id === cls.id) + 1;
                            return (
                              <td style={{ padding: "10px 8px", textAlign: "center", fontWeight: "bold", color: gradeRank <= 3 ? "#d97706" : "#64748b" }}>
                                {gradeRank === 1 ? "🥇 1" : gradeRank === 2 ? "🥈 2" : gradeRank === 3 ? "🥉 3" : gradeRank}
                              </td>
                            );
                          })()}
                          <td style={{ padding: "10px", fontWeight: "bold", color: "#005baa" }}>
                            {cls.ten_lop}
                          </td>
                          <td style={{ padding: "10px" }}>Khối {cls.khoi}</td>
                          <td style={{ padding: "10px", color: "#334155" }}>{cls.gv}</td>
                          <td style={{ padding: "10px", color: "#64748b" }}>{compData.bchName}</td>

                          {/* DỮ LIỆU CHẾ ĐỘ TOÀN DIỆN */}
                          {effectiveMode === 'comprehensive' && (
                            <>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#16a34a", background: "#f0fdf4" }}>
                                {compData.kyLuat}
                                <div style={{ fontSize: "10px", color: "#64748b", fontWeight: "normal" }}>({compData.countedWeeks} tuần)</div>
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#b45309", background: "#fffbeb" }}>
                                {compData.hocTap}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#7c3aed", background: "#f5f3ff" }}>
                                {compData.phongTrao}
                              </td>
                              <td style={{ padding: "10px", textAlign: "right", fontWeight: "800", fontSize: "15px", color: compData.hasScore ? "#005baa" : "#94a3b8", background: "#eff6ff" }}>
                                {compData.hasScore ? (
                                  <>{compData.finalScore} <span style={{ fontSize: "11px", color: "#64748b" }}>/ 100</span></>
                                ) : '—'}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center" }}>
                                <span style={{ background: tierBg, color: tierColor, padding: "3px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold", whiteSpace: "nowrap" }}>
                                  {compData.xepLoai}
                                </span>
                              </td>
                            </>
                          )}

                          {/* DỮ LIỆU CHẾ ĐỘ PHONG TRÀO ĐOÀN */}
                          {effectiveMode === 'movement' && (
                            <>
                              <td style={{ padding: "10px", textAlign: "center", color: "#64748b" }}>
                                {moveData.selfScore}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#16a34a" }}>
                                +{moveData.clbScore}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#d97706" }}>
                                +{moveData.actBonusScore || '0.0'}
                              </td>
                              <td style={{ padding: "10px", textAlign: "right", fontWeight: "bold", color: "#005baa" }}>
                                {moveData.officialScore} đ
                              </td>
                              <td style={{ padding: "10px", textAlign: "center" }}>
                                <span style={{ background: tierBg, color: tierColor, padding: "3px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold" }}>
                                  {moveData.xepLoai}
                                </span>
                              </td>
                            </>
                          )}

                          {/* DỮ LIỆU CHẾ ĐỘ KỶ LUẬT */}
                          {effectiveMode === 'discipline' && (
                            <>
                              <td style={{ padding: "10px", textAlign: "center" }}>
                                {discYear.totalCounted} tuần
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: discHK1.hasData ? "#16a34a" : "#94a3b8" }}>
                                {discHK1.hasData ? discHK1.average.toFixed(1) : '—'}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: discHK2.hasData ? "#16a34a" : "#94a3b8" }}>
                                {discHK2.hasData ? discHK2.average.toFixed(1) : '—'}
                              </td>
                              <td style={{ padding: "10px", textAlign: "right", fontWeight: "bold", color: discYear.hasYearData ? "#005baa" : "#94a3b8" }}>
                                {discYear.hasYearData ? `${discYear.yearAvg.toFixed(1)} đ` : '—'}
                              </td>
                            </>
                          )}

                          {/* DỮ LIỆU CHẾ ĐỘ HỌC TẬP */}
                          {effectiveMode === 'academic' && (
                            <>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: htHK1 !== null ? "#b45309" : "#94a3b8" }}>
                                {htHK1 !== null ? htHK1.toFixed(1) : '—'}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: htHK2 !== null ? "#b45309" : "#94a3b8" }}>
                                {htHK2 !== null ? htHK2.toFixed(1) : '—'}
                              </td>
                              <td style={{ padding: "10px", textAlign: "right", fontWeight: "bold", color: htYear !== null ? "#005baa" : "#94a3b8" }}>
                                {htYear !== null ? `${htYear.toFixed(1)} đ` : '—'}
                              </td>
                            </>
                          )}

                          <td style={{ padding: "10px", textAlign: "center" }}>
                            <button
                              onClick={() => {
                                setAuditTargetClassId(cls.id);
                                setShowAuditModal(true);
                              }}
                              style={{ background: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1", padding: "4px 8px", borderRadius: "4px", fontSize: "11px", cursor: "pointer", fontWeight: "600" }}
                              title="Xem chi tiết lịch sử thi đua của lớp"
                            >
                              👁️ Xem
                            </button>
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

        
        {/* ========================================================================= */}
        {/* TAB 05: DIỄN ĐÀN LẮNG NGHE Ý KIẾN & ĐỐI THOẠI LÃNH ĐẠO NHÀ TRƯỜNG - HỌC SINH */}
        {/* ========================================================================= */}
                {/* ========================================================================= */}
        {/* TAB 05: DIỄN ĐÀN LẮNG NGHE Ý KIẾN & ĐỐI THOẠI LÃNH ĐẠO NHÀ TRƯỜNG - HỌC SINH */}
        {/* ========================================================================= */}
        {/* ========================================================================= */}
        {/* TAB 05: DIỄN ĐÀN LẮNG NGHE TÂM TƯ & ĐỐI THOẠI LÃNH ĐẠO - HỌC SINH (BẢN V27) */}

    </>
  );
}
