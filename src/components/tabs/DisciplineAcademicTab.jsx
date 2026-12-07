import React from 'react';
import { syncStateToSupabase } from '../../services/systemSyncService';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { ACADEMIC_WEEKS_2026_2027 } from '../../data/criteriaAndYears';

export default function DisciplineAcademicTab({ ctx }) {
  const [summaryGradeFilter, setSummaryGradeFilter] = React.useState('all');
  const [summaryPeriodView, setSummaryPeriodView] = React.useState('ALL');
  const [hideSkippedWeeks, setHideSkippedWeeks] = React.useState(false);
  const {
    academicSemesterScores, academicTargetSemester, activeTab, disciplineFilterGrade, disciplineSubTab, disciplineWeeklyScores, getClassDisciplineStats, handleTogglePublishDiscipline, isDisciplinePublished, isSuperAdmin, scores, selectedDisciplineWeek, setAcademicSemesterScores, setAcademicTargetSemester, setDisciplineFilterGrade, setDisciplineSubTab, setDisciplineWeeklyScores, setSelectedDisciplineWeek, userRole
  } = ctx;

  return (
    <>
        {activeTab === 'discipline_academic' && userRole === 'admin' && isSuperAdmin && (() => {
          const currentWeekObj = ACADEMIC_WEEKS_2026_2027.find(w => w.id === selectedDisciplineWeek) || ACADEMIC_WEEKS_2026_2027[0];
          const weekData = disciplineWeeklyScores[selectedDisciplineWeek] || { isSkipped: false, lyDoBoQua: '', scores: {}, ghiChu: {} };
          const isSkippedWeek = Boolean(weekData.isSkipped);

          // Lọc danh sách lớp theo khối
          const filteredClasses = DEFAULT_CLASSES.filter(c => {
            if (disciplineFilterGrade !== 'all' && c.khoi !== parseInt(disciplineFilterGrade)) return false;
            return true;
          });

          // Xử lý đổi điểm kỷ luật của 1 lớp
          const handleDisciplineScoreChange = (classId, val) => {
            setDisciplineWeeklyScores(prev => {
              const prevW = prev[selectedDisciplineWeek] || { isSkipped: false, lyDoBoQua: '', scores: {}, ghiChu: {} };
              const updated = {
                ...prev,
                [selectedDisciplineWeek]: {
                  ...prevW,
                  scores: {
                    ...(prevW.scores || {}),
                    [classId]: val
                  }
                }
              };
              return updated;
            });
          };

          // Xử lý đổi ghi chú vi phạm
          const handleDisciplineNoteChange = (classId, val) => {
            setDisciplineWeeklyScores(prev => {
              const prevW = prev[selectedDisciplineWeek] || { isSkipped: false, lyDoBoQua: '', scores: {}, ghiChu: {} };
              const updated = {
                ...prev,
                [selectedDisciplineWeek]: {
                  ...prevW,
                  ghiChu: {
                    ...(prevW.ghiChu || {}),
                    [classId]: val
                  }
                }
              };
              return updated;
            });
          };

          // Đặt tất cả 100 điểm
          const handleSetAllDiscipline100 = () => {
            setDisciplineWeeklyScores(prev => {
              const prevW = prev[selectedDisciplineWeek] || { isSkipped: false, lyDoBoQua: '', scores: {}, ghiChu: {} };
              const newScores = { ...(prevW.scores || {}) };
              DEFAULT_CLASSES.forEach(c => {
                newScores[c.id] = 100.0;
              });
              const updated = {
                ...prev,
                [selectedDisciplineWeek]: {
                  ...prevW,
                  scores: newScores
                }
              };
              try {
                localStorage.setItem('nct_discipline_weekly_scores_2026_2027', JSON.stringify(updated));
                syncStateToSupabase('discipline_weekly_scores', updated);
              } catch(e) {}
              return updated;
            });
            alert(`✓ Đã điền nhanh 100.0 điểm kỷ luật cho toàn bộ 58 lớp trong ${currentWeekObj.ten}!`);
          };

          // Bật/Tắt bỏ qua tuần không chấm nề nếp
          const handleToggleSkipWeek = () => {
            const nextSkip = !isSkippedWeek;
            let reason = weekData.lyDoBoQua;
            if (nextSkip) {
              const input = prompt('Nhập lý do không chấm nề nếp tuần này (ví dụ: Nghỉ Tết / Hội trại 26-3 / Ôn thi học kỳ tập trung):', weekData.lyDoBoQua || 'Tuần có nhiều ngày nghỉ / Hoạt động tập trung của trường');
              if (input && input.trim()) reason = input.trim();
            }
            setDisciplineWeeklyScores(prev => {
              const prevW = prev[selectedDisciplineWeek] || { isSkipped: false, lyDoBoQua: '', scores: {}, ghiChu: {} };
              const updated = {
                ...prev,
                [selectedDisciplineWeek]: {
                  ...prevW,
                  isSkipped: nextSkip,
                  lyDoBoQua: reason
                }
              };
              try {
                localStorage.setItem('nct_discipline_weekly_scores_2026_2027', JSON.stringify(updated));
                syncStateToSupabase('discipline_weekly_scores', updated);
              } catch(e) {}
              return updated;
            });
            alert(nextSkip 
              ? `✓ Đã BỎ QUA tuần ${currentWeekObj.ten}! Điểm trung bình học kỳ của 58 lớp sẽ tự động loại trừ tuần này.` 
              : `✓ Đã MỞ LẠI việc chấm điểm nề nếp cho tuần ${currentWeekObj.ten}!`);
          };

          // Lưu điểm tuần
          const handleSaveWeeklyDiscipline = () => {
            try {
              localStorage.setItem('nct_discipline_weekly_scores_2026_2027', JSON.stringify(disciplineWeeklyScores));
              syncStateToSupabase('discipline_weekly_scores', disciplineWeeklyScores);
            } catch(e) {}
            alert(`✓ Đã lưu thành công dữ liệu Kỷ luật nề nếp ${currentWeekObj.ten} (${currentWeekObj.tuNgay} - ${currentWeekObj.denNgay}) vào hệ thống!`);
          };

          // Xuất file CSV mẫu
          const handleExportDisciplineCsvTemplate = () => {
            const headers = ['STT', 'Ma_Lop', 'Ten_Chi_Doan', 'Khoi', 'Giao_Vien_Chu_Nhiem', 'Diem_Ky_Luat_100'];
            const rows = DEFAULT_CLASSES.map((c, idx) => {
              const curScore = weekData.scores?.[c.id] !== undefined ? weekData.scores[c.id] : 100.0;
              return [idx + 1, c.id, c.ten_lop, c.khoi, `"${c.gv}"`, curScore];
            });
            const csvContent = "\ufeff" + [
              `"BẢNG ĐIỂM TRẬT TỰ KỶ LUẬT TUẦN - BAN QUẢN LÝ HỌC SINH"`,
              `"Tuần: ${currentWeekObj.ten} (${currentWeekObj.tuNgay} - ${currentWeekObj.denNgay}) — Năm học 2026 - 2027"`,
              "",
              headers.join(","),
              ...rows.map(r => r.join(","))
            ].join("\n");
            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `Bang_Diem_Ky_Luat_${selectedDisciplineWeek}.csv`;
            link.click();
          };

          // Nhập file CSV điểm tuần
          const handleUploadDisciplineCsv = (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (evt) => {
              try {
                const text = evt.target.result;
                const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
                const newScores = { ...(weekData.scores || {}) };
                const newNotes = { ...(weekData.ghiChu || {}) };
                let importedCount = 0;

                for (let i = 0; i < lines.length; i++) {
                  const line = lines[i];
                  if (line.includes('STT') || line.includes('Ma_Lop') || line.includes('BẢNG ĐIỂM')) continue;
                  const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.replace(/^"|"$/g, '').trim());
                  if (cols.length >= 6) {
                    const classIdOrName = cols[1] || cols[2];
                    const targetCls = DEFAULT_CLASSES.find(c => String(c.id) === String(classIdOrName) || c.ten_lop.toLowerCase() === classIdOrName.toLowerCase());
                    if (targetCls) {
                      const scoreVal = parseFloat(cols[5]);
                      if (!isNaN(scoreVal)) {
                        newScores[targetCls.id] = Math.max(0, Math.min(100.0, scoreVal));
                        if (cols[6]) newNotes[targetCls.id] = cols[6];
                        importedCount += 1;
                      }
                    }
                  }
                }

                setDisciplineWeeklyScores(prev => {
                  const prevW = prev[selectedDisciplineWeek] || { isSkipped: false, lyDoBoQua: '', scores: {}, ghiChu: {} };
                  const updated = {
                    ...prev,
                    [selectedDisciplineWeek]: {
                      ...prevW,
                      scores: newScores,
                      ghiChu: newNotes
                    }
                  };
                  try {
                    localStorage.setItem('nct_discipline_weekly_scores_2026_2027', JSON.stringify(updated));
                    syncStateToSupabase('discipline_weekly_scores', updated);
                  } catch(e) {}
                  return updated;
                });
                alert(`✓ Đã nạp thành công điểm kỷ luật cho ${importedCount} Chi đoàn từ file CSV!`);
              } catch(err) {
                alert('Lỗi đọc file CSV: ' + err.message);
              }
            };
            reader.readAsText(file, 'utf-8');
          };

          // Xử lý đổi điểm học tập
          const handleAcademicScoreChange = (classId, val) => {
            setAcademicSemesterScores(prev => {
              const sem = academicTargetSemester;
              const nextSemScores = { ...(prev[sem] || {}), [classId]: val };
              return {
                ...prev,
                [sem]: nextSemScores
              };
            });
          };

          const handleAcademicNoteChange = (classId, val) => {
            setAcademicSemesterScores(prev => {
              const semNoteKey = academicTargetSemester === 'HK1' ? 'notesHK1' : 'notesHK2';
              const nextNotes = { ...(prev[semNoteKey] || {}), [classId]: val };
              return {
                ...prev,
                [semNoteKey]: nextNotes
              };
            });
          };

          const handleSetAllAcademic = (pts) => {
            setAcademicSemesterScores(prev => {
              const sem = academicTargetSemester;
              const nextSemScores = { ...(prev[sem] || {}) };
              DEFAULT_CLASSES.forEach(c => {
                nextSemScores[c.id] = pts;
              });
              const updated = {
                ...prev,
                [sem]: nextSemScores
              };
              try {
                localStorage.setItem('nct_academic_semester_scores_2026_2027', JSON.stringify(updated));
                syncStateToSupabase('academic_semester_scores', updated);
              } catch(e) {}
              return updated;
            });
            alert(`✓ Đã gán nhanh ${pts} điểm học tập cho 58 lớp trong ${academicTargetSemester === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'}!`);
          };

          const handleSaveAcademic = () => {
            try {
              localStorage.setItem('nct_academic_semester_scores_2026_2027', JSON.stringify(academicSemesterScores));
              syncStateToSupabase('academic_semester_scores', academicSemesterScores);
            } catch(e) {}
            alert(`✓ Đã lưu thành công Bảng điểm Học tập ${academicTargetSemester === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} cho 58 Chi đoàn!`);
          };

          return (
            <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span style={{ background: '#16a34a', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                      ★ QUYỀN HẠN ĐỘC QUYỀN TRỢ LÝ THANH NIÊN
                    </span>
                    <span style={{ 
                      background: isDisciplinePublished ? '#dcfce7' : '#fee2e2', 
                      color: isDisciplinePublished ? '#15803d' : '#991b1b', 
                      padding: '3px 10px', 
                      borderRadius: '12px', 
                      fontSize: '11px', 
                      fontWeight: 'bold', 
                      border: isDisciplinePublished ? '1px solid #86efac' : '1px solid #fca5a5' 
                    }}>
                      {isDisciplinePublished ? '📢 ĐÃ CÔNG BỐ KẾT QUẢ CHO CÁC LỚP' : '🔒 ĐANG KHÓA CÔNG BỐ (ĐANG TRONG ĐỢT CHẤM)'}
                    </span>
                    <h2 style={{ margin: 0, color: '#005baa', fontSize: '22px' }}>
                      🛡️ QUẢN LÝ ĐIỂM TRẬT TỰ KỶ LUẬT TUẦN & HỌC TẬP (BAN QLHS)
                    </h2>
                  </div>
                  <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '13px' }}>
                    Ghi nhận nề nếp hàng tuần từ Giám thị (Ban QLHS) và điểm học tập học kỳ để tính Điểm Thi Đua Toàn Diện: <strong>(Kỷ luật x 3 + Học tập x 3 + Phong trào) / 7</strong>.
                  </p>
                </div>

                {/* NÚT KHÓA / CÔNG BỐ ĐIỂM TOÀN DIỆN CHO TOÀN TRƯỜNG */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handleTogglePublishDiscipline}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '6px',
                      border: 'none',
                      background: isDisciplinePublished ? '#dc2626' : 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: '12.5px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
                    }}
                  >
                    <span>{isDisciplinePublished ? '🔒 Tạm Khóa Lại (Đang Chấm)' : '📢 Chính Thức Công Bố Điểm Cho Các Lớp ➜'}</span>
                  </button>
                </div>

                {/* Sub tabs: discipline | academic | summary */}
                <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '8px', flexWrap: 'wrap', gap: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setDisciplineSubTab('discipline')}
                    style={{ padding: '8px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: disciplineSubTab === 'discipline' ? '#005baa' : 'transparent', color: disciplineSubTab === 'discipline' ? '#fff' : '#475569' }}
                  >
                    🛡️ 01. Nhập Kỷ Luật Tuần
                  </button>
                  <button
                    type="button"
                    onClick={() => setDisciplineSubTab('academic')}
                    style={{ padding: '8px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: disciplineSubTab === 'academic' ? '#005baa' : 'transparent', color: disciplineSubTab === 'academic' ? '#fff' : '#475569' }}
                  >
                    📚 02. Nhập Học Tập Học Kỳ
                  </button>
                  <button
                    type="button"
                    onClick={() => setDisciplineSubTab('summary')}
                    style={{ padding: '8px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: disciplineSubTab === 'summary' ? '#005baa' : 'transparent', color: disciplineSubTab === 'summary' ? '#fff' : '#475569' }}
                  >
                    📊 03. Tổng Hợp Toàn Trường (58 Lớp)
                  </button>
                </div>
              </div>

              {/* PHÂN HỆ 1: NHẬP ĐIỂM KỶ LUẬT TUẦN */}
              {disciplineSubTab === 'discipline' && (
                <div>
                  {/* Hộp chọn tuần & công cụ */}
                  <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <label style={{ fontSize: '13.5px', fontWeight: 'bold', color: '#005baa' }}>
                          📅 Chọn Tuần Học:
                        </label>
                        <select id="nct_disciplineacademictab_select_1" name="nct_disciplineacademictab_select_1"
                          value={selectedDisciplineWeek}
                          onChange={(e) => setSelectedDisciplineWeek(e.target.value)}
                          style={{ padding: '8px 14px', borderRadius: '6px', border: '1.5px solid #005baa', fontSize: '13.5px', fontWeight: 'bold', color: '#005baa', background: '#fff' }}
                        >
                          <optgroup label="Học kỳ I (18 tuần thực học — 07/09/2026 ➜ 10/01/2027)">
                            {ACADEMIC_WEEKS_2026_2027.filter(w => w.hocKy === 'HK1' || w.hocKy === 'HK1_BUFFER').map(w => (
                              <option key={w.id} value={w.id}>
                                {w.ten} ({w.tuNgay} ➜ {w.denNgay}) {w.ghiChu ? `• ${w.ghiChu}` : ''}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Nghỉ Tết Nguyên Đán (Đinh Mùi 2027)">
                            {ACADEMIC_WEEKS_2026_2027.filter(w => w.hocKy === 'TET').map(w => (
                              <option key={w.id} value={w.id}>
                                ⏸️ {w.ten} ({w.tuNgay} ➜ {w.denNgay})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Học kỳ II (17 tuần thực học — 18/01/2027 ➜ 30/05/2027)">
                            {ACADEMIC_WEEKS_2026_2027.filter(w => w.hocKy === 'HK2').map(w => (
                              <option key={w.id} value={w.id}>
                                {w.ten} ({w.tuNgay} ➜ {w.denNgay}) {w.ghiChu ? `• ${w.ghiChu}` : ''}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={handleToggleSkipWeek}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '6px',
                            border: 'none',
                            fontWeight: 'bold',
                            fontSize: '12.5px',
                            cursor: 'pointer',
                            background: isSkippedWeek ? '#16a34a' : '#d97706',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <span>{isSkippedWeek ? '🟢' : '⏸️'}</span>
                          <span>{isSkippedWeek ? 'Mở Lại Chấm Điểm Tuần Này' : 'Không Tính Thi Đua Tuần Này'}</span>
                        </button>

                        {!isSkippedWeek && (
                          <>
                            <button
                              type="button"
                              onClick={handleSetAllDiscipline100}
                              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', color: '#005baa', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                              title="Gán sẵn 100 điểm cho 58 lớp, sau đó chỉ việc sửa những lớp có vi phạm"
                            >
                              ⚡ Đặt Tất Cả 100đ
                            </button>
                            <button
                              type="button"
                              onClick={handleExportDisciplineCsvTemplate}
                              style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #16a34a', background: '#f0fdf4', color: '#16a34a', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                            >
                              📥 Tải Mẫu CSV
                            </button>
                            <label style={{ padding: '8px 12px', borderRadius: '6px', border: '1px dashed #0284c7', background: '#f0f9ff', color: '#0284c7', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}>
                              📁 Nhập File CSV
                              <input id="nct_disciplineacademictab_input_2" name="nct_disciplineacademictab_input_2" type="file" accept=".csv" onChange={handleUploadDisciplineCsv} style={{ display: 'none' }} />
                            </label>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Cảnh báo nếu tuần bị bỏ qua */}
                    {isSkippedWeek ? (
                      <div style={{ background: '#fffbeb', border: '1.5px solid #f59e0b', borderRadius: '8px', padding: '12px 16px', color: '#92400e', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '20px' }}>⏸️</span>
                        <div>
                          <strong>TUẦN NÀY ĐƯỢC ĐÁNH DẤU BỎ QUA KHÔNG CHẤM NỀ NẾP:</strong> {weekData.lyDoBoQua || 'Tuần nghỉ lễ / Hội trại / Ôn thi tập trung'}.
                          <div style={{ fontSize: '12px', marginTop: '2px', color: '#78350f' }}>
                            ✓ Điểm trung bình học kỳ của 58 lớp sẽ tự động loại trừ tuần này và chia cho số tuần thực tế có chấm.
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div style={{ fontSize: '12.5px', color: '#475569', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>ℹ️</span>
                        <span>
                          Tuần thực học: <strong>{currentWeekObj.ten}</strong> ({currentWeekObj.tuNgay} ➜ {currentWeekObj.denNgay}). Thang điểm tối đa: <strong>100.0 điểm</strong>. Nhập số điểm sau khi trừ các lỗi vi phạm của lớp.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Bảng nhập điểm nề nếp kỷ luật 58 lớp */}
                  {!isSkippedWeek && (
                    <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#475569' }}>Lọc khối:</span>
                          <button type="button" onClick={() => setDisciplineFilterGrade('all')} style={{ padding: '4px 10px', borderRadius: '4px', border: 'none', background: disciplineFilterGrade === 'all' ? '#005baa' : '#f1f5f9', color: disciplineFilterGrade === 'all' ? '#fff' : '#475569', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}>Tất cả (58 lớp)</button>
                          <button type="button" onClick={() => setDisciplineFilterGrade('10')} style={{ padding: '4px 10px', borderRadius: '4px', border: 'none', background: disciplineFilterGrade === '10' ? '#005baa' : '#f1f5f9', color: disciplineFilterGrade === '10' ? '#fff' : '#475569', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}>Khối 10</button>
                          <button type="button" onClick={() => setDisciplineFilterGrade('11')} style={{ padding: '4px 10px', borderRadius: '4px', border: 'none', background: disciplineFilterGrade === '11' ? '#005baa' : '#f1f5f9', color: disciplineFilterGrade === '11' ? '#fff' : '#475569', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}>Khối 11</button>
                          <button type="button" onClick={() => setDisciplineFilterGrade('12')} style={{ padding: '4px 10px', borderRadius: '4px', border: 'none', background: disciplineFilterGrade === '12' ? '#005baa' : '#f1f5f9', color: disciplineFilterGrade === '12' ? '#fff' : '#475569', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}>Khối 12</button>
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          Hiển thị {filteredClasses.length} lớp • {currentWeekObj.ten}
                        </div>
                      </div>

                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '10px 8px', width: '45px', textAlign: 'center' }}>STT</th>
                            <th style={{ padding: '10px', width: '90px' }}>Chi đoàn</th>
                            <th style={{ padding: '10px', width: '70px' }}>Khối</th>
                            <th style={{ padding: '10px' }}>Giáo viên chủ nhiệm</th>
                            <th style={{ padding: '10px', width: '150px', textAlign: 'center' }}>Điểm Kỷ Luật (Tối đa 100)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const gradeMaxMap = { 10: -Infinity, 11: -Infinity, 12: -Infinity };
                            DEFAULT_CLASSES.forEach(gc => {
                              const raw = weekData.scores?.[gc.id];
                              const num = raw !== '' && raw !== null && raw !== undefined ? parseFloat(raw) : NaN;
                              if (!isNaN(num) && num > gradeMaxMap[gc.khoi]) gradeMaxMap[gc.khoi] = num;
                            });
                            return filteredClasses.map((cls, idx) => {
                            const curScore = weekData.scores?.[cls.id] !== undefined ? weekData.scores[cls.id] : '';
                            const numScore = curScore !== '' ? parseFloat(curScore) : NaN;
                            const isRankOne = !isNaN(numScore) && gradeMaxMap[cls.khoi] > 0 && numScore >= gradeMaxMap[cls.khoi];
                            const isDeducted = curScore !== '' && numScore < 100.0;
                            return (
                              <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0', background: isRankOne ? '#fefce8' : (isDeducted ? '#fffbeb' : '#fff') }}>
                                <td style={{ padding: '10px 8px', textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                                <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>
                                  {cls.ten_lop}
                                  {isRankOne && (
                                    <span style={{ marginLeft: '6px', background: '#fef08a', color: '#a16207', padding: '2px 6px', borderRadius: '6px', fontSize: '10.5px', fontWeight: '800' }}>
                                      🥇 Hạng I
                                    </span>
                                  )}
                                </td>
                                <td style={{ padding: '10px' }}>Khối {cls.khoi}</td>
                                <td style={{ padding: '10px', color: '#334155' }}>{cls.gv}</td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <input id={`nct_disc_score_${cls.id}`} name={`nct_disc_score_${cls.id}`}
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    placeholder="100.0"
                                    value={curScore}
                                    onChange={(e) => handleDisciplineScoreChange(cls.id, e.target.value)}
                                    style={{
                                      width: '90px',
                                      padding: '6px',
                                      textAlign: 'center',
                                      borderRadius: '4px',
                                      border: isDeducted ? '1.5px solid #f59e0b' : '1px solid #cbd5e1',
                                      fontWeight: 'bold',
                                      color: isDeducted ? '#b45309' : '#15803d',
                                      background: '#fff'
                                    }}
                                  />
                                </td>
                              </tr>
                            );
                          });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={handleSaveWeeklyDiscipline}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '11px 26px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                    >
                      💾 Lưu Bảng Điểm Kỷ Luật Tuần {currentWeekObj.ten} Cho 58 Lớp ➜
                    </button>
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 2: NHẬP ĐIỂM HỌC TẬP HỌC KỲ */}
              {disciplineSubTab === 'academic' && (
                <div>
                  <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '13.5px', fontWeight: 'bold', color: '#005baa' }}>Chọn Học Kỳ:</span>
                        <div style={{ display: 'flex', background: '#fff', border: '1px solid #005baa', borderRadius: '6px', overflow: 'hidden' }}>
                          <button
                            type="button"
                            onClick={() => setAcademicTargetSemester('HK1')}
                            style={{ padding: '7px 16px', border: 'none', background: academicTargetSemester === 'HK1' ? '#005baa' : '#fff', color: academicTargetSemester === 'HK1' ? '#fff' : '#005baa', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                          >
                            Học kỳ I (HK1)
                          </button>
                          <button
                            type="button"
                            onClick={() => setAcademicTargetSemester('HK2')}
                            style={{ padding: '7px 16px', border: 'none', background: academicTargetSemester === 'HK2' ? '#005baa' : '#fff', color: academicTargetSemester === 'HK2' ? '#fff' : '#005baa', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                          >
                            Học kỳ II (HK2)
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => handleSetAllAcademic(95.0)}
                          style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', color: '#005baa', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                        >
                          ⚡ Đặt Tất Cả 95.0đ
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetAllAcademic(100.0)}
                          style={{ padding: '7px 12px', borderRadius: '1px solid #cbd5e1', background: '#fff', color: '#16a34a', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                        >
                          ⚡ Đặt Tất Cả 100đ
                        </button>
                      </div>
                    </div>

                    <div style={{ fontSize: '12.5px', color: '#475569', marginTop: '10px', lineHeight: 1.5 }}>
                      💡 Điểm Học tập được ghi nhận <strong>1 lần duy nhất vào cuối mỗi học kỳ</strong> (Thang điểm tối đa 100 điểm), tổng hợp từ kết quả học lực, phong trào hoa điểm 10, tuần học tốt, giờ học tốt.
                    </div>
                  </div>

                  {/* Bảng 58 lớp nhập điểm học tập */}
                  <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '10px 8px', width: '45px', textAlign: 'center' }}>STT</th>
                          <th style={{ padding: '10px', width: '90px' }}>Chi đoàn</th>
                          <th style={{ padding: '10px', width: '70px' }}>Khối</th>
                          <th style={{ padding: '10px' }}>Giáo viên chủ nhiệm</th>
                          <th style={{ padding: '10px', width: '150px', textAlign: 'center' }}>Điểm Học Tập (Tối đa 100)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DEFAULT_CLASSES.map((cls, idx) => {
                          const curScore = academicSemesterScores[academicTargetSemester]?.[cls.id] !== undefined 
                            ? academicSemesterScores[academicTargetSemester][cls.id] 
                            : '';
                          return (
                            <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '10px 8px', textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                              <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>{cls.ten_lop}</td>
                              <td style={{ padding: '10px' }}>Khối {cls.khoi}</td>
                              <td style={{ padding: '10px', color: '#334155' }}>{cls.gv}</td>
                              <td style={{ padding: '10px', textAlign: 'center' }}>
                                <input id={`nct_acad_score_${cls.id}`} name={`nct_acad_score_${cls.id}`}
                                  type="number"
                                  step="0.1"
                                  min="0"
                                  max="100"
                                  placeholder="—"
                                  value={curScore}
                                  onChange={(e) => handleAcademicScoreChange(cls.id, e.target.value)}
                                  style={{ width: '90px', padding: '6px', textAlign: 'center', borderRadius: '4px', border: '1px solid #cbd5e1', fontWeight: 'bold', color: '#0284c7', background: '#fff' }}
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={handleSaveAcademic}
                      style={{ background: '#005baa', color: '#fff', border: 'none', padding: '11px 26px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
                    >
                      💾 Lưu Điểm Học Tập {academicTargetSemester === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} Cho 58 Lớp ➜
                    </button>
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 3: BẢNG TỔNG HỢP ĐIỂM KỶ LUẬT 35 TUẦN TOÀN TRƯỜNG */}
              {disciplineSubTab === 'summary' && (() => {
                const all35Weeks = ACADEMIC_WEEKS_2026_2027.filter(w => !w.isHoliday && !w.isBuffer);
                const baseWeeks = summaryPeriodView === 'HK1'
                  ? all35Weeks.filter(w => w.hocKy === 'HK1')
                  : (summaryPeriodView === 'HK2' ? all35Weeks.filter(w => w.hocKy === 'HK2') : all35Weeks);
                const skippedWeeksInScope = baseWeeks.filter(w => Boolean(disciplineWeeklyScores[w.id]?.isSkipped));
                const visibleWeeks = hideSkippedWeeks
                  ? baseWeeks.filter(w => !disciplineWeeklyScores[w.id]?.isSkipped)
                  : baseWeeks;

                const summaryClasses = DEFAULT_CLASSES.filter(c =>
                  summaryGradeFilter === 'all' || String(c.khoi) === String(summaryGradeFilter)
                );

                const skippedNotesText = skippedWeeksInScope.map(w => {
                  const reason = (disciplineWeeklyScores[w.id]?.lyDoBoQua || w.ghiChu || 'Không tính thi đua').trim();
                  return `T${w.soTuan} (${reason})`;
                }).join('; ');

                const handleExportSummary35Weeks = () => {
                  const headers = [
                    'STT', 'Chi đoàn', 'Khối', 'GVCN',
                    ...visibleWeeks.map(w => `T${w.soTuan}`),
                    'TB HK1', 'TB HK2', 'TB Cả Năm'
                  ];
                  const rows = summaryClasses.map((cls, idx) => {
                    const stHK1 = getClassDisciplineStats(cls.id, 'HK1');
                    const stHK2 = getClassDisciplineStats(cls.id, 'HK2');
                    const hasYear = stHK1.hasData && stHK2.hasData;
                    const klYear = hasYear ? parseFloat(((stHK1.average + stHK2.average * 2) / 3).toFixed(1)) : null;
                    const weekVals = visibleWeeks.map(w => {
                      const wd = disciplineWeeklyScores[w.id];
                      if (wd?.isSkipped) return 'K.TĐ';
                      const v = wd?.scores?.[cls.id];
                      return (v !== undefined && v !== null && v !== '') ? v : '';
                    });
                    return [
                      idx + 1, cls.ten_lop, `Khối ${cls.khoi}`, `"${cls.gv}"`,
                      ...weekVals,
                      stHK1.hasData ? stHK1.average.toFixed(1) : '—',
                      stHK2.hasData ? stHK2.average.toFixed(1) : '—',
                      hasYear ? klYear.toFixed(1) : '—'
                    ];
                  });
                  const csvHeaderLines = [
                    `"BẢNG TỔNG HỢP ĐIỂM TRẬT TỰ KỶ LUẬT 35 TUẦN — NĂM HỌC 2026 - 2027"`,
                    `"Phạm vi: ${summaryPeriodView === 'ALL' ? 'Cả năm (35 tuần)' : summaryPeriodView}${hideSkippedWeeks ? ' (Chỉ hiện tuần có chấm điểm)' : ''} • Khối: ${summaryGradeFilter === 'all' ? 'Tất cả 58 lớp' : 'Khối ' + summaryGradeFilter}"`,
                  ];
                  if (skippedWeeksInScope.length > 0) {
                    csvHeaderLines.push(`"Ghi chú K.TĐ (Không tính thi đua — loại trừ khỏi điểm TB): ${skippedNotesText.replace(/"/g, "'")}"`);
                  }
                  const csvContent = "\ufeff" + [
                    ...csvHeaderLines,
                    "",
                    headers.join(","),
                    ...rows.map(r => r.join(","))
                  ].join("\n");
                  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = `Tong_Hop_Ky_Luat_35_Tuan_${summaryPeriodView}.csv`;
                  link.click();
                };

                return (
                  <div>
                    <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '12px 16px', marginBottom: '14px', color: '#1e40af', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <strong>BẢNG TỔNG HỢP ĐIỂM TRẬT TỰ KỶ LUẬT 35 TUẦN ({summaryClasses.length} LỚP):</strong> Theo dõi chi tiết từng tuần (T1 → T35), loại trừ các tuần không tính thi đua (K.TĐ) khi tính trung bình.
                      </div>
                      <button
                        type="button"
                        onClick={handleExportSummary35Weeks}
                        style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        📥 Xuất Excel 35 Tuần
                      </button>
                    </div>

                    {/* Bộ lọc Khối & Chế độ xem tuần */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#475569' }}>Lọc khối:</span>
                        {['all', '10', '11', '12'].map(g => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setSummaryGradeFilter(g)}
                            style={{ padding: '5px 11px', borderRadius: '5px', border: 'none', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', background: summaryGradeFilter === g ? '#005baa' : '#fff', color: summaryGradeFilter === g ? '#fff' : '#475569' }}
                          >
                            {g === 'all' ? 'Tất cả (58 lớp)' : `Khối ${g}`}
                          </button>
                        ))}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#475569' }}>Hiển thị:</span>
                        {[
                          { id: 'ALL', label: 'Cả năm (35 tuần)' },
                          { id: 'HK1', label: 'HK1 (T1–T18)' },
                          { id: 'HK2', label: 'HK2 (T19–T35)' }
                        ].map(v => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setSummaryPeriodView(v.id)}
                            style={{ padding: '5px 11px', borderRadius: '5px', border: 'none', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', background: summaryPeriodView === v.id ? '#16a34a' : '#fff', color: summaryPeriodView === v.id ? '#fff' : '#475569' }}
                          >
                            {v.label}
                          </button>
                        ))}
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: hideSkippedWeeks ? '#005baa' : '#475569', background: hideSkippedWeeks ? '#eff6ff' : '#fff', border: '1px solid #cbd5e1', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', marginLeft: '4px' }}>
                          <input
                            type="checkbox"
                            checked={hideSkippedWeeks}
                            onChange={(e) => setHideSkippedWeeks(e.target.checked)}
                            style={{ cursor: 'pointer' }}
                          />
                          Chỉ hiện tuần có chấm điểm
                        </label>
                      </div>
                    </div>

                    <div style={{ overflowX: 'auto', border: '1px solid #cbd5e1', borderRadius: '8px', maxHeight: '620px' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'center' }}>
                        <thead style={{ position: 'sticky', top: 0, zIndex: 4 }}>
                          <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '8px 6px', minWidth: '40px', position: 'sticky', left: 0, zIndex: 5, background: '#f1f5f9', borderRight: '1px solid #cbd5e1' }}>STT</th>
                            <th style={{ padding: '8px 8px', minWidth: '68px', position: 'sticky', left: '40px', zIndex: 5, background: '#f1f5f9', borderRight: '2px solid #94a3b8', textAlign: 'left' }}>Chi đoàn</th>
                            {visibleWeeks.map(w => {
                              const wd = disciplineWeeklyScores[w.id];
                              const isSkip = Boolean(wd?.isSkipped);
                              const skipReason = isSkip ? (wd?.lyDoBoQua || w.ghiChu || 'Không tính thi đua') : '';
                              return (
                                <th
                                  key={w.id}
                                  title={`${w.ten} (${w.tuNgay} ➜ ${w.denNgay})${isSkip ? ` [K.TĐ: ${skipReason}]` : ''}`}
                                  style={{
                                    padding: '8px 5px',
                                    minWidth: '44px',
                                    background: isSkip ? '#e2e8f0' : (w.hocKy === 'HK1' ? '#f8fafc' : '#f0f9ff'),
                                    color: isSkip ? '#475569' : '#1e293b',
                                    borderRight: '1px solid #e2e8f0'
                                  }}
                                >
                                  T{w.soTuan}
                                </th>
                              );
                            })}
                            <th style={{ padding: '8px 8px', minWidth: '64px', background: '#f0fdf4', color: '#15803d', borderLeft: '2px solid #86efac' }}>TB HK1</th>
                            <th style={{ padding: '8px 8px', minWidth: '64px', background: '#f0fdf4', color: '#15803d' }}>TB HK2</th>
                            <th style={{ padding: '8px 8px', minWidth: '72px', background: '#eff6ff', color: '#005baa', borderLeft: '1px solid #bfdbfe' }}>TB Năm</th>
                          </tr>
                        </thead>
                        <tbody>
                          {summaryClasses.map((cls, idx) => {
                            const stHK1 = getClassDisciplineStats(cls.id, 'HK1');
                            const stHK2 = getClassDisciplineStats(cls.id, 'HK2');
                            const hasYear = stHK1.hasData && stHK2.hasData;
                            const klYear = hasYear ? parseFloat(((stHK1.average + stHK2.average * 2) / 3).toFixed(1)) : null;
                            const rowBg = idx % 2 === 0 ? '#fff' : '#fafafa';
                            return (
                              <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0', background: rowBg }}>
                                <td style={{ padding: '7px 6px', color: '#64748b', position: 'sticky', left: 0, zIndex: 2, background: rowBg, borderRight: '1px solid #e2e8f0' }}>{idx + 1}</td>
                                <td style={{ padding: '7px 8px', fontWeight: 'bold', color: '#005baa', textAlign: 'left', position: 'sticky', left: '40px', zIndex: 2, background: rowBg, borderRight: '2px solid #94a3b8' }}>{cls.ten_lop}</td>
                                {visibleWeeks.map(w => {
                                  const wd = disciplineWeeklyScores[w.id];
                                  if (wd?.isSkipped) {
                                    const skipReason = wd?.lyDoBoQua || w.ghiChu || 'Không tính thi đua';
                                    return (
                                      <td key={w.id} title={`${w.ten}: ${skipReason}`} style={{ padding: '7px 4px', background: '#f8fafc', color: '#64748b', fontSize: '10.5px', fontWeight: '600', borderRight: '1px solid #e2e8f0' }}>
                                        K.TĐ
                                      </td>
                                    );
                                  }
                                  const raw = wd?.scores?.[cls.id];
                                  const hasVal = raw !== undefined && raw !== null && raw !== '';
                                  const numVal = hasVal ? parseFloat(raw) : NaN;
                                  const isLow = !isNaN(numVal) && numVal < 100;
                                  return (
                                    <td
                                      key={w.id}
                                      style={{
                                        padding: '7px 4px',
                                        borderRight: '1px solid #f1f5f9',
                                        fontWeight: hasVal ? '600' : 'normal',
                                        color: !hasVal ? '#cbd5e1' : (isLow ? '#d97706' : '#15803d'),
                                        background: isLow ? '#fffbeb' : 'transparent'
                                      }}
                                    >
                                      {hasVal && !isNaN(numVal) ? numVal.toFixed(1).replace(/\.0$/, '') : '—'}
                                    </td>
                                  );
                                })}
                                <td style={{ padding: '7px 8px', fontWeight: 'bold', color: stHK1.hasData ? '#15803d' : '#94a3b8', background: '#f0fdf4', borderLeft: '2px solid #86efac' }}>
                                  {stHK1.hasData ? stHK1.average.toFixed(1) : '—'}
                                </td>
                                <td style={{ padding: '7px 8px', fontWeight: 'bold', color: stHK2.hasData ? '#15803d' : '#94a3b8', background: '#f0fdf4' }}>
                                  {stHK2.hasData ? stHK2.average.toFixed(1) : '—'}
                                </td>
                                <td style={{ padding: '7px 8px', fontWeight: 'bold', color: hasYear ? '#005baa' : '#94a3b8', background: '#eff6ff', borderLeft: '1px solid #bfdbfe' }}>
                                  {hasYear ? klYear.toFixed(1) : '—'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {skippedWeeksInScope.length > 0 && (
                      <div style={{ marginTop: '10px', padding: '10px 14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '12px', color: '#475569', lineHeight: 1.5 }}>
                        <strong style={{ color: '#334155' }}>Ghi chú K.TĐ</strong> (Tuần không tính thi đua — tự động loại trừ khi tính điểm trung bình):{' '}
                        {skippedWeeksInScope.map((w, i) => {
                          const reason = (disciplineWeeklyScores[w.id]?.lyDoBoQua || w.ghiChu || 'Không tính thi đua').trim();
                          return (
                            <span key={w.id}>
                              {i > 0 ? '; ' : ''}
                              <strong>T{w.soTuan}</strong> ({reason})
                            </span>
                          );
                        })}.
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          );
        })()}



    </>
  );
}
