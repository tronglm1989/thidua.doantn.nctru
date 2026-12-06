import React, { useState, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { DEFAULT_CLASSES, getBchForClass } from '../../data/classesAndBch';
import { ACADEMIC_YEARS, DEFAULT_CRITERIA } from '../../data/criteriaAndYears';
import { SUPABASE_SECURITY_SQL } from '../../services/securityService';

export default function AdminConsoleTab({ ctx }) {
  const {
    activeTab, activitiesList, adminConfigMsg, adminConsoleSubTab, classOrgData = {}, adminFilterType, adminSearchText, appealsList, bchList, bchProfile, classesList, clbGlobalSuspension, clbList, computeClassMovementScore, filteredAccounts, getLiveClassOrg, handleAddSingleStudent, handleOpenClassStudentsModal, handleDeleteBchAccount, handleDeleteClbAccount, handleDeleteMasterStudent, handleDownloadStudentCsvTemplate, handleOpenResetModal, handleOpenTransferStudent, handleReactivateClb, handleSaveSystemConfig, handleSyncMasterStudentsToCloud, handleToggleStudentDoanVien, handleUploadMasterStudentsCsv, isSyncingStudentsCloud, honoredStudents, isSuperAdmin, masterStudents, newSingleStudentForm, setAdminConsoleSubTab, setAdminFilterType, setAdminSearchText, setAppealReplyForm, setClbGlobalSuspension, handleUpdateClbGlobalSuspension, setDissolveClbTarget, setDissolveKeepPoints, setDissolveReason, setEditClbMetaForm, setEditGvcnForm, setMasterStudents, setNewSingleStudentForm, setSelectedAppeal, setShowAdminAppealModal, setShowCreateBchModal, setShowCreateClbModal, setShowDissolveClbModal, setShowEditClbMetaModal, setShowEditGvcnModal, setShowRolloverModal, setStudentFilterClass, setStudentFilterGrade, setStudentSearchQuery, setSystemConfig, sortedClassesByScore, studentFilterClass, studentFilterGrade, studentSearchQuery, systemConfig, userRole, auditLogs = [], scores = {}, reviewScores = {}, clbMembers = [], clbSessions = [], setActiveTab, setReviewClassId, setAdminSelectedClbId, setCurrentClass
  } = ctx;

  const [progressFilterStatus, setProgressFilterStatus] = useState('all'); // 'all' | 'not_submitted' | 'pending_review' | 'completed'
  const [progressFilterGrade, setProgressFilterGrade] = useState('all');
  const [progressCopiedMsg, setProgressCopiedMsg] = useState('');

  // Tính toán dữ liệu Dashboard Đôn đốc tiến độ nộp, chấm & cập nhật hồ sơ BCH / Đoàn viên
  const progressData = useMemo(() => {
    const classRows = DEFAULT_CLASSES.map(cls => {
      const clsObj = classesList.find(c => c.id === cls.id) || cls;
      const clsScores = scores[cls.id] || {};
      let selfCount = 0;
      let selfTotal = 0;
      DEFAULT_CRITERIA.forEach(cr => {
        const val = clsScores[cr.id];
        if (val !== undefined && val !== null && val !== '') {
          if (typeof val === 'number' && !isNaN(val)) {
            selfCount++;
            selfTotal += val;
          } else if (typeof val === 'string' && !isNaN(parseFloat(val))) {
            selfCount++;
            selfTotal += parseFloat(val);
          } else if (typeof val === 'object') {
            const hasScore = val.diem !== undefined && val.diem !== null && String(val.diem).trim() !== '' && !isNaN(parseFloat(val.diem));
            const hasProof = Boolean((val.minhChung && String(val.minhChung).trim()) || (val.link && String(val.link).trim()) || (val.giaiTrinh && String(val.giaiTrinh).trim()));
            if (hasScore || hasProof) {
              selfCount++;
              selfTotal += hasScore ? parseFloat(val.diem) : 0;
            }
          }
        }
      });
      const isSelfSubmitted = clsScores._trangThaiNop === 'da_gui';
      const isDraftOnly = !isSelfSubmitted && (clsScores._trangThaiNop === 'nhap' || selfCount > 0);
      const isNotStarted = !isSelfSubmitted && !isDraftOnly;

      const clsRev = reviewScores[cls.id] || {};
      let revCount = 0;
      let baseRevCount = 0;
      let manualRevCount = 0;
      let activityRevCount = 0;
      let revTotal = 0;
      DEFAULT_CRITERIA.forEach(cr => {
        const entry = clsRev[cr.id];
        if (entry && entry.diem !== undefined && entry.diem !== '') {
          revCount++;
          if (cr.id <= 22) baseRevCount++;
          revTotal += parseFloat(entry.diem) || 0;
          if (entry.ghiChu && String(entry.ghiChu).includes('✓ BCH nghiệm thu')) {
            activityRevCount++;
          } else {
            manualRevCount++;
          }
        }
      });
      const isReviewed = Boolean(clsRev._daChotThamDinh) || baseRevCount >= 22;
      const isReturned = !isReviewed && clsRev._trangThaiTraVe === 'tra_ve';
      const isResubmitted = !isReviewed && clsRev._trangThaiTraVe === 'da_nop_lai';
      const isPartialOrActivity = !isReviewed && !isReturned && revCount > 0;

      // Kiểm tra tiến độ cập nhật BCH Chi đoàn & Danh sách Đoàn viên
      const org = classOrgData?.[cls.id] || {};
      const biThuStr = String(org.biThu || '').trim();
      const sdtBiThuStr = String(org.sdtBiThu || '').trim();
      const isDefaultBiThu = !biThuStr || biThuStr === 'Chưa cập nhật' || biThuStr.toLowerCase() === `bí thư ${cls.ten_lop.toLowerCase()}`;
      const isDefaultSdt = !sdtBiThuStr || sdtBiThuStr === '0901.234.567' || sdtBiThuStr === '—';
      const isBchUpdated = Boolean(org.daCapNhatBch) || (!isDefaultBiThu && !isDefaultSdt);

      const classStus = (masterStudents || []).filter(s => String(s.lopId) === String(cls.id));
      const dvInClassCount = classStus.filter(s => s.laDoanVien).length;
      const isDvUpdated = Boolean(org.daCapNhatDv) || dvInClassCount > 0 || (classStus.length === 0 && Boolean(org.daCapNhatBch) && (org.soDoanVien || 0) > 0);

      let statusKey = 'not_submitted';
      if (isSelfSubmitted && isReviewed) statusKey = 'completed';
      else if (isSelfSubmitted && !isReviewed) statusKey = 'pending_review';
      else if (!isSelfSubmitted && isReviewed) statusKey = 'completed';
      else if (isDraftOnly) statusKey = 'draft';

      return {
        ...clsObj,
        bchPhuTrach: getBchForClass(cls.ten_lop),
        selfCount,
        selfTotal: (computeClassMovementScore ? computeClassMovementScore(cls.id).selfTotal : selfTotal).toFixed(1),
        isDraftOnly,
        isNotStarted,
        isSelfSubmitted,
        revCount,
        baseRevCount,
        manualRevCount,
        activityRevCount,
        revTotal: (computeClassMovementScore ? computeClassMovementScore(cls.id).revTotal : revTotal).toFixed(1),
        isReviewed,
        isReturned,
        isResubmitted,
        returnReason: clsRev._lyDoTraVe || '',
        isPartialOrActivity,
        isBchUpdated,
        isDvUpdated,
        dvInClassCount,
        siSoInClass: classStus.length,
        biThuTen: isDefaultBiThu ? '' : biThuStr,
        statusKey
      };
    });

    const submittedCount = classRows.filter(r => r.isSelfSubmitted).length;
    const draftCount = classRows.filter(r => r.isDraftOnly).length;
    const notStartedCount = classRows.filter(r => r.isNotStarted).length;
    const reviewedCount = classRows.filter(r => r.isReviewed).length;
    const partialOrActivityCount = classRows.filter(r => r.isPartialOrActivity).length;
    const completedCount = classRows.filter(r => r.statusKey === 'completed').length;
    const bchUpdatedCount = classRows.filter(r => r.isBchUpdated).length;
    const dvUpdatedCount = classRows.filter(r => r.isDvUpdated).length;
    const totalDvMaster = (masterStudents || []).filter(s => s.laDoanVien).length;

    const bchProgress = bchList
      .filter(b => b.vaiTro === 'bch_lop' || (Array.isArray(b.cacLop) && b.cacLop.length > 0 && !b.cacLop.includes('ALL') && !b.cacLop.includes('20_CLB')))
      .map(b => {
        const assigned = classRows.filter(r => (b.cacLop || []).includes(r.ten_lop));
        const done = assigned.filter(r => r.isReviewed);
        const pending = assigned.filter(r => !r.isReviewed);
        return {
          username: b.username,
          hoTen: b.hoTen,
          chucVu: b.chucVu,
          totalAssigned: assigned.length,
          doneCount: done.length,
          pendingClasses: pending.map(p => p.ten_lop),
          pct: assigned.length > 0 ? Math.round((done.length / assigned.length) * 100) : 0
        };
      });

    const activeClbs = clbList.filter(c => c.trangThai !== 'giai_the');
    const clbProgress = activeClbs.map(c => {
      const mems = clbMembers.filter(m => String(m.clbId) === String(c.id));
      const sess = clbSessions.filter(s => String(s.clbId) === String(c.id));
      return {
        id: c.id,
        ten: c.ten,
        chuNhiem: c.chuNhiem,
        memberCount: mems.length,
        coreCount: mems.filter(m => m.laNongCot && m.trangThai === 'tich_cuc').length,
        sessionCount: sess.length,
        approvedSessionCount: sess.filter(s => s.trangThai === 'da_duyet').length
      };
    });
    const activeClbsWithSessions = clbProgress.filter(c => c.sessionCount > 0).length;

    return {
      classRows,
      submittedCount,
      draftCount,
      notStartedCount,
      reviewedCount,
      partialOrActivityCount,
      completedCount,
      bchUpdatedCount,
      dvUpdatedCount,
      totalDvMaster,
      bchProgress,
      clbProgress,
      activeClbsCount: activeClbs.length,
      activeClbsWithSessions
    };
  }, [classesList, scores, reviewScores, bchList, clbList, clbMembers, clbSessions, classOrgData, masterStudents]);

  const filteredProgressClasses = progressData.classRows.filter(r => {
    if (progressFilterGrade !== 'all' && r.khoi !== parseInt(progressFilterGrade, 10)) return false;
    if (progressFilterStatus === 'missing_bch') return !r.isBchUpdated;
    if (progressFilterStatus === 'missing_dv') return !r.isDvUpdated;
    if (progressFilterStatus === 'returned') return r.isReturned;
    if (progressFilterStatus !== 'all' && r.statusKey !== progressFilterStatus) return false;
    return true;
  });

  return (
    <>
        {activeTab === 'admin_console' && userRole === 'admin' && isSuperAdmin && (
          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <h2 style={{ margin: '0 0 4px', color: '#005baa' }}>⚙️ BẢNG ĐIỀU KHIỂN QUẢN TRỊ HỆ THỐNG</h2>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => setShowCreateBchModal(true)} style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}>
                      <span>➕</span> Thêm Cán Bộ BCH Mới
                    </button>
                    <button type="button" onClick={() => setShowCreateClbModal(true)} style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(2,132,199,0.3)' }}>
                      <span>🎪</span> Cấp Tài Khoản CLB Mới
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: '13px', color: '#64748b' }}>
                  Thẩm quyền cao nhất: <strong>{bchProfile?.hoTen}</strong> ({bchProfile?.chucVu}) — Quản lý toàn diện 58 Chi đoàn, 16 Cán bộ BCH và {clbList.length} Câu lạc bộ
                </div>
              </div>

              {/* Sub tabs trong Admin Console */}
              <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '8px', flexWrap: 'wrap', gap: '4px' }}>
                <button 
                  onClick={() => setAdminConsoleSubTab('progress')}
                  style={{ padding: '8px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: adminConsoleSubTab === 'progress' ? '#005baa' : 'transparent', color: adminConsoleSubTab === 'progress' ? '#fff' : '#0f766e' }}
                >
                  📊 Đôn Đốc Tiến Độ ({progressData.submittedCount}/58)
                </button>
                <button 
                  onClick={() => setAdminConsoleSubTab('accounts')}
                  style={{ padding: '8px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: adminConsoleSubTab === 'accounts' ? '#005baa' : 'transparent', color: adminConsoleSubTab === 'accounts' ? '#fff' : '#64748b' }}
                >
                  📋 Quản Lý 72 Tài Khoản & Cấp Lại Pass
                </button>
                <button 
                  onClick={() => setAdminConsoleSubTab('config')}
                  style={{ padding: '8px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: adminConsoleSubTab === 'config' ? '#005baa' : 'transparent', color: adminConsoleSubTab === 'config' ? '#fff' : '#64748b' }}
                >
                  ⚙️ Cấu Hình Đợt Thi Đua & Khóa Cổng
                </button>
                <button 
                  onClick={() => setAdminConsoleSubTab("audit_logs")}
                  style={{ padding: "8px 16px", border: "none", borderRadius: "6px", fontWeight: "bold", fontSize: "13px", cursor: "pointer", background: adminConsoleSubTab === "audit_logs" ? "#005baa" : "transparent", color: adminConsoleSubTab === "audit_logs" ? "#fff" : "#64748b" }}
                >
                  🕒 Nhật Ký Lưu Vết Điểm ({auditLogs.length})
                </button>
                <button 
                  onClick={() => setAdminConsoleSubTab("appeals")}
                  style={{ padding: "8px 16px", border: "none", borderRadius: "6px", fontWeight: "bold", fontSize: "13px", cursor: "pointer", background: adminConsoleSubTab === "appeals" ? "#005baa" : "transparent", color: adminConsoleSubTab === "appeals" ? "#fff" : "#64748b" }}
                >
                  📬 Hộp Thư Phúc Khảo ({appealsList.length})
                </button>
                <button 
                  onClick={() => setAdminConsoleSubTab("academic_years")}
                  style={{ padding: "8px 16px", border: "none", borderRadius: "6px", fontWeight: "bold", fontSize: "13px", cursor: "pointer", background: adminConsoleSubTab === "academic_years" ? "#005baa" : "transparent", color: adminConsoleSubTab === "academic_years" ? "#fff" : "#64748b" }}
                >
                  🚀 Quản Lý Năm Học ({ACADEMIC_YEARS.length})
                </button>
                <button 
                  onClick={() => setAdminConsoleSubTab("students")}
                  style={{ padding: "8px 16px", border: "none", borderRadius: "6px", fontWeight: "bold", fontSize: "13px", cursor: "pointer", background: adminConsoleSubTab === "students" ? "#005baa" : "transparent", color: adminConsoleSubTab === "students" ? "#fff" : "#64748b" }}
                >
                  👨‍🎓 Danh Sách Học Sinh ({masterStudents.length})
                </button>
              </div>
            </div>

            {/* PHẦN 0: DASHBOARD ĐÔN ĐỐC TIẾN ĐỘ NỘP & CHẤM (BƯỚC 3) */}
            {adminConsoleSubTab === 'progress' && (
              <div>
                {/* 3 THẺ KPI TIẾN ĐỘ */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '22px' }}>
                  <div style={{ background: 'linear-gradient(135deg, #eff6ff, #dbeafe)', border: '1.5px solid #93c5fd', borderRadius: '10px', padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e40af', textTransform: 'uppercase' }}>📝 Chi đoàn tự chấm 29 tiêu chí</div>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#005baa', margin: '6px 0' }}>
                      {progressData.submittedCount} / 58 lớp
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#334155' }}>
                      Đang lưu nháp: <strong style={{ color: '#0284c7' }}>{progressData.draftCount} lớp</strong> • Chưa nhập gì: <strong style={{ color: '#dc2626' }}>{progressData.notStartedCount} lớp</strong>
                    </div>
                  </div>

                  <div style={{ background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', border: '1.5px solid #86efac', borderRadius: '10px', padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#166534', textTransform: 'uppercase' }}>★ BCH Đoàn trường thẩm định</div>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#15803d', margin: '6px 0' }}>
                      {progressData.reviewedCount} / 58 lớp
                    </div>
                    <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.4 }}>
                      {progressData.partialOrActivityCount > 0 ? (
                        <>Có <strong style={{ color: '#0284c7' }}>{progressData.partialOrActivityCount} lớp</strong> mới chuyển điểm HĐ / đang chấm dở</>
                      ) : (
                        <>Còn <strong style={{ color: '#d97706' }}>{58 - progressData.reviewedCount} lớp</strong> chưa chốt thẩm định</>
                      )}
                    </div>
                  </div>

                  <div style={{ background: 'linear-gradient(135deg, #faf5ff, #f3e8ff)', border: '1.5px solid #d8b4fe', borderRadius: '10px', padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#6b21a8', textTransform: 'uppercase' }}>👥 Cập nhật BCH Chi đoàn</div>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#7e22ce', margin: '6px 0' }}>
                      {progressData.bchUpdatedCount} / 58 lớp
                    </div>
                    <div style={{ fontSize: '12px', color: '#334155' }}>
                      Còn <strong style={{ color: '#dc2626' }}>{58 - progressData.bchUpdatedCount} lớp</strong> chưa khai báo nhân sự BCH
                    </div>
                  </div>

                  <div style={{ background: 'linear-gradient(135deg, #ecfeff, #cffafe)', border: '1.5px solid #67e8f9', borderRadius: '10px', padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#155e75', textTransform: 'uppercase' }}>☑️ Điểm danh DS Đoàn viên</div>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#0e7490', margin: '6px 0' }}>
                      {progressData.dvUpdatedCount} / 58 lớp
                    </div>
                    <div style={{ fontSize: '12px', color: '#334155' }}>
                      Đã tick <strong style={{ color: '#15803d' }}>{progressData.totalDvMaster} Đoàn viên</strong> toàn trường
                    </div>
                  </div>

                  <div style={{ background: 'linear-gradient(135deg, #fefce8, #fef08a)', border: '1.5px solid #fde047', borderRadius: '10px', padding: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#854d0e', textTransform: 'uppercase' }}>🎪 Sinh hoạt 20 Câu lạc bộ</div>
                    <div style={{ fontSize: '26px', fontWeight: '800', color: '#a16207', margin: '6px 0' }}>
                      {progressData.activeClbsWithSessions} / {progressData.activeClbsCount} CLB
                    </div>
                    <div style={{ fontSize: '12px', color: '#334155' }}>
                      Số CLB đang hoạt động đã có lịch / báo cáo sinh hoạt
                    </div>
                  </div>
                </div>

                {/* BẢNG 1: TIẾN ĐỘ 58 CHI ĐOÀN LỚP */}
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '18px', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                    <div>
                      <h3 style={{ margin: '0 0 4px', color: '#005baa', fontSize: '16px' }}>📋 1. ĐÔN ĐỐC TIẾN ĐỘ 58 CHI ĐOÀN LỚP</h3>
                      <div style={{ fontSize: '12.5px', color: '#64748b' }}>Theo dõi lớp chưa cập nhật BCH, chưa tick Đoàn viên, chưa tự chấm và tiến độ BCH thẩm định thực tế</div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const missBch = progressData.classRows.filter(r => !r.isBchUpdated).map(r => r.ten_lop);
                          const missDv = progressData.classRows.filter(r => !r.isDvUpdated).map(r => r.ten_lop);
                          const parts = [];
                          if (missBch.length > 0) parts.push(`• Chưa cập nhật BCH Chi đoàn (${missBch.length} lớp): ${missBch.join(', ')}`);
                          if (missDv.length > 0) parts.push(`• Chưa tick Danh sách Đoàn viên (${missDv.length} lớp): ${missDv.join(', ')}`);
                          const msgText = parts.length > 0
                            ? `⚠️ NHẮC NHỞ CẬP NHẬT HỒ SƠ CHI ĐOÀN:
${parts.join('\n')}
Đề nghị Bí thư các lớp vào mục "02. Tự Đánh Giá" để hoàn thành ngay!`
                            : '✅ Tuyệt vời! Toàn bộ 58/58 Chi đoàn đã cập nhật đủ thông tin BCH và Danh sách Đoàn viên.';
                          if (navigator.clipboard && navigator.clipboard.writeText) {
                            navigator.clipboard.writeText(msgText);
                          }
                          setProgressCopiedMsg(parts.length > 0 ? `✓ Đã copy danh sách lớp chưa cập nhật BCH/ĐV để gửi Zalo!` : '✓ Toàn bộ 58 lớp đã hoàn thành BCH & ĐV!');
                          setTimeout(() => setProgressCopiedMsg(''), 4500);
                        }}
                        style={{ background: '#7e22ce', color: '#fff', border: 'none', padding: '7px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        📋 Copy DS Chưa Cập Nhật BCH / ĐV
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const notSub = progressData.classRows.filter(r => !r.isSelfSubmitted).map(r => r.ten_lop);
                          const msgText = notSub.length > 0
                            ? `⚠️ NHẮC NHỞ THI ĐUA ĐOÀN: Hiện còn ${notSub.length} Chi đoàn chưa nộp bảng tự đánh giá 29 tiêu chí: ${notSub.join(', ')}. Đề nghị Bí thư các lớp hoàn thành gấp!`
                            : '✅ Tuyệt vời! Toàn bộ 58/58 Chi đoàn đã hoàn thành tự đánh giá 29 tiêu chí.';
                          if (navigator.clipboard && navigator.clipboard.writeText) {
                            navigator.clipboard.writeText(msgText);
                          }
                          setProgressCopiedMsg(notSub.length > 0 ? `✓ Đã copy danh sách ${notSub.length} lớp chưa nộp để dán gửi Zalo!` : '✓ Toàn bộ 58 lớp đã nộp!');
                          setTimeout(() => setProgressCopiedMsg(''), 4000);
                        }}
                        style={{ background: '#f59e0b', color: '#fff', border: 'none', padding: '7px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        📋 Copy DS Chưa Nộp Tự Chấm
                      </button>
                    </div>
                  </div>
                  {progressCopiedMsg && (
                    <div style={{ background: '#dcfce7', color: '#166534', padding: '8px 12px', borderRadius: '6px', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '12px', border: '1px solid #86efac' }}>
                      {progressCopiedMsg}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px', alignItems: 'center' }}>
                    {[
                      { id: 'all', label: `Tất cả (${progressData.classRows.length})` },
                      { id: 'missing_bch', label: `👥 Chưa cập nhật BCH (${58 - progressData.bchUpdatedCount})` },
                      { id: 'missing_dv', label: `☑️ Chưa tick ĐV (${58 - progressData.dvUpdatedCount})` },
                      { id: 'draft', label: `📝 Đang lưu nháp (${progressData.classRows.filter(r => r.statusKey === 'draft').length})` },
                      { id: 'not_submitted', label: `⚠️ Chưa nhập gì (${progressData.classRows.filter(r => r.statusKey === 'not_submitted').length})` },
                      { id: 'pending_review', label: `⏳ Chờ BCH chốt (${progressData.classRows.filter(r => r.statusKey === 'pending_review').length})` },
                      { id: 'returned', label: `↩️ Trả về làm lại (${progressData.classRows.filter(r => r.isReturned).length})` },
                      { id: 'completed', label: `✅ Đã chốt thẩm định (${progressData.completedCount})` }
                    ].map(f => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setProgressFilterStatus(f.id)}
                        style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', background: progressFilterStatus === f.id ? '#005baa' : '#f1f5f9', color: progressFilterStatus === f.id ? '#fff' : '#475569' }}
                      >
                        {f.label}
                      </button>
                    ))}
                    <select id="nct_adminconsoletab_select_1" name="nct_adminconsoletab_select_1"
                      value={progressFilterGrade}
                      onChange={(e) => setProgressFilterGrade(e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', fontWeight: 'bold' }}
                    >
                      <option value="all">Tất cả Khối</option>
                      <option value="10">Khối 10</option>
                      <option value="11">Khối 11</option>
                      <option value="12">Khối 12</option>
                    </select>
                  </div>

                  <div style={{ overflowX: 'auto', maxHeight: '380px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                      <thead style={{ background: '#f8fafc', position: 'sticky', top: 0, zIndex: 2 }}>
                        <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '9px 10px' }}>Chi đoàn</th>
                          <th style={{ padding: '9px 10px' }}>GVCN / BCH Phụ trách</th>
                          <th style={{ padding: '9px 10px', textAlign: 'center' }}>Sĩ số / ĐV</th>
                          <th style={{ padding: '9px 10px', textAlign: 'center' }}>Hồ sơ BCH & ĐV</th>
                          <th style={{ padding: '9px 10px', textAlign: 'center' }}>Lớp tự chấm</th>
                          <th style={{ padding: '9px 10px', textAlign: 'center' }}>BCH thẩm định</th>
                          <th style={{ padding: '9px 10px', textAlign: 'center' }}>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProgressClasses.map((r, idx) => (
                          <tr key={r.id} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                            <td style={{ padding: '8px 10px', fontWeight: 'bold', color: '#005baa' }}>{r.ten_lop}</td>
                            <td style={{ padding: '8px 10px', color: '#334155' }}>
                              <div style={{ fontWeight: '600' }}>{r.gv}</div>
                              <div style={{ fontSize: '11px', color: '#64748b' }}>BCH: {r.bchPhuTrach}</div>
                            </td>
                            <td style={{ padding: '8px 10px', textAlign: 'center', fontSize: '12px', whiteSpace: 'nowrap' }}>
                              {(() => {
                                const liveOrg = getLiveClassOrg(r.id);
                                const tyLe = liveOrg.siSo > 0 ? ((liveOrg.soDoanVien / liveOrg.siSo) * 100).toFixed(0) : 0;
                                return liveOrg.siSo > 0 ? (
                                  <span style={{ fontWeight: '600', color: '#1e293b' }}>
                                    {liveOrg.siSo} HS • <strong style={{ color: '#16a34a' }}>{liveOrg.soDoanVien} ĐV</strong> ({tyLe}%)
                                  </span>
                                ) : (
                                  <span style={{ color: '#94a3b8' }}>Chưa có DS</span>
                                );
                              })()}
                            </td>
                            <td style={{ padding: '8px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                <span
                                  title={r.biThuTen ? `Bí thư: ${r.biThuTen}` : 'Chưa khai báo BCH Chi đoàn'}
                                  style={{ background: r.isBchUpdated ? '#dcfce7' : '#fee2e2', color: r.isBchUpdated ? '#15803d' : '#b91c1c', padding: '2px 7px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}
                                >
                                  {r.isBchUpdated ? '✓ BCH' : '⚠️ Chưa BCH'}
                                </span>
                                <span
                                  title={r.isDvUpdated ? `Đã tick ${r.dvInClassCount} Đoàn viên` : 'Chưa tick danh sách Đoàn viên'}
                                  style={{ background: r.isDvUpdated ? '#e0f2fe' : '#fef3c7', color: r.isDvUpdated ? '#0369a1' : '#b45309', padding: '2px 7px', borderRadius: '10px', fontSize: '11px', fontWeight: 'bold' }}
                                >
                                  {r.isDvUpdated ? `✓ ĐV (${r.dvInClassCount})` : '⚠️ Chưa ĐV'}
                                </span>
                              </div>
                            </td>
                            <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                              {r.isSelfSubmitted ? (
                                <span style={{ background: '#dcfce7', color: '#166534', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px' }}>
                                  ✓ Đã gửi ({r.selfCount}/29 • {r.selfTotal}đ)
                                </span>
                              ) : r.isDraftOnly ? (
                                <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px' }}>
                                  📝 Lưu nháp ({r.selfCount}/29)
                                </span>
                              ) : (
                                <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px' }}>
                                  ⚠️ Chưa nộp
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                              {r.isReviewed ? (
                                <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px' }}>
                                  ✅ Đã chốt ({r.revTotal}đ)
                                </span>
                              ) : r.isReturned ? (
                                <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px' }} title={r.returnReason}>
                                  ↩️ Trả về làm lại
                                </span>
                              ) : r.isResubmitted ? (
                                <span style={{ background: '#dbeafe', color: '#1d4ed8', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px' }}>
                                  🔄 Đã nộp lại (Chờ duyệt)
                                </span>
                              ) : r.isPartialOrActivity ? (
                                <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px' }}>
                                  {r.manualRevCount > 0 ? `🔵 Đang chấm (${r.baseRevCount}/22)` : `🎪 Mới có HĐ (${r.activityRevCount} mục)`}
                                </span>
                              ) : (
                                <span style={{ background: '#fef3c7', color: '#b45309', padding: '3px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '11.5px' }}>
                                  ⏳ Chờ chấm
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '8px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                              <button
                                type="button"
                                onClick={() => handleOpenClassStudentsModal(r.id)}
                                style={{ background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac', padding: '4px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer', marginRight: '5px' }}
                                title="Xem danh sách học sinh & Đoàn viên lớp này"
                              >
                                👨‍🎓 DS HS
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (setReviewClassId) setReviewClassId(r.id);
                                  if (setActiveTab) setActiveTab('review');
                                }}
                                style={{ background: '#005baa', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                              >
                                ★ Thẩm định
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* BẢNG 2 & BẢNG 3: TIẾN ĐỘ BCH & 20 CLB */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
                  {/* Bảng 2: Tiến độ 16 Cán bộ BCH */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '18px' }}>
                    <h3 style={{ margin: '0 0 12px', color: '#005baa', fontSize: '15.5px' }}>👥 2. TIẾN ĐỘ CHẤM CỦA CÁN BỘ BCH</h3>
                    <div style={{ overflowX: 'auto', maxHeight: '320px' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                        <thead style={{ background: '#f8fafc', position: 'sticky', top: 0 }}>
                          <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '8px' }}>Cán bộ BCH</th>
                            <th style={{ padding: '8px', textAlign: 'center' }}>Tiến độ</th>
                            <th style={{ padding: '8px' }}>Lớp còn chờ chấm</th>
                          </tr>
                        </thead>
                        <tbody>
                          {progressData.bchProgress.map((b, i) => (
                            <tr key={b.username || i} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '8px', fontWeight: '600', color: '#1e293b' }}>
                                {b.hoTen}
                                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>{b.chucVu}</div>
                              </td>
                              <td style={{ padding: '8px', textAlign: 'center', fontWeight: 'bold', color: b.pct === 100 ? '#16a34a' : '#0284c7' }}>
                                {b.doneCount}/{b.totalAssigned} ({b.pct}%)
                              </td>
                              <td style={{ padding: '8px', fontSize: '11.5px', color: b.pendingClasses.length === 0 ? '#16a34a' : '#b91c1c' }}>
                                {b.pendingClasses.length === 0 ? '✓ Đã xong hết' : b.pendingClasses.join(', ')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Bảng 3: Tiến độ 20 CLB */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '18px' }}>
                    <h3 style={{ margin: '0 0 12px', color: '#005baa', fontSize: '15.5px' }}>🎪 3. TÌNH TRẠNG HOẠT ĐỘNG CÂU LẠC BỘ</h3>
                    <div style={{ overflowX: 'auto', maxHeight: '320px' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left' }}>
                        <thead style={{ background: '#f8fafc', position: 'sticky', top: 0 }}>
                          <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '8px' }}>Câu lạc bộ</th>
                            <th style={{ padding: '8px', textAlign: 'center' }}>Thành viên</th>
                            <th style={{ padding: '8px', textAlign: 'center' }}>Buổi SH</th>
                            <th style={{ padding: '8px', textAlign: 'center' }}>Xem</th>
                          </tr>
                        </thead>
                        <tbody>
                          {progressData.clbProgress.map((c) => (
                            <tr key={c.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '8px', fontWeight: '600', color: '#1e293b' }}>{c.ten}</td>
                              <td style={{ padding: '8px', textAlign: 'center', color: c.memberCount > 0 ? '#15803d' : '#b91c1c', fontWeight: 'bold' }}>
                                {c.memberCount} ({c.coreCount} NC)
                              </td>
                              <td style={{ padding: '8px', textAlign: 'center' }}>
                                {c.sessionCount > 0 ? (
                                  <span style={{ color: '#0369a1', fontWeight: 'bold' }}>{c.sessionCount} ({c.approvedSessionCount} duyệt)</span>
                                ) : (
                                  <span style={{ color: '#d97706', fontSize: '11.5px' }}>Chưa báo cáo</span>
                                )}
                              </td>
                              <td style={{ padding: '8px', textAlign: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (setAdminSelectedClbId) setAdminSelectedClbId(c.id);
                                    if (setActiveTab) setActiveTab('clubs');
                                  }}
                                  style={{ background: '#f1f5f9', color: '#005baa', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                  Mở
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PHẦN 1: QUẢN LÝ TÀI KHOẢN & CẤP LẠI MẬT KHẨU */}
            {adminConsoleSubTab === 'accounts' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Lọc danh sách:</span>
                    <button 
                      onClick={() => setAdminFilterType('all')} 
                      style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: adminFilterType === 'all' ? '#0284c7' : '#f1f5f9', color: adminFilterType === 'all' ? '#fff' : '#475569', fontWeight: '600', fontSize: '12px', cursor: 'pointer' }}
                    >
                      Tất cả ({classesList.length + bchList.length + clbList.length})
                    </button>
                    <button 
                      onClick={() => setAdminFilterType('chidoan')} 
                      style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: adminFilterType === 'chidoan' ? '#0284c7' : '#f1f5f9', color: adminFilterType === 'chidoan' ? '#fff' : '#475569', fontWeight: '600', fontSize: '12px', cursor: 'pointer' }}
                    >
                      58 Chi đoàn lớp
                    </button>
                    <button 
                      onClick={() => setAdminFilterType('bch')} 
                      style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: adminFilterType === 'bch' ? '#0284c7' : '#f1f5f9', color: adminFilterType === 'bch' ? '#fff' : '#475569', fontWeight: '600', fontSize: '12px', cursor: 'pointer' }}
                    >
                      16 Cán bộ BCH & Thường trực
                    </button>
                    <button 
                      onClick={() => setAdminFilterType('clb')} 
                      style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: adminFilterType === 'clb' ? '#0284c7' : '#f1f5f9', color: adminFilterType === 'clb' ? '#fff' : '#475569', fontWeight: '600', fontSize: '12px', cursor: 'pointer' }}
                    >
                      {clbList.length} Câu Lạc Bộ
                    </button>
                  </div>

                  <div style={{ width: '280px' }}>
                    <input id="nct_adminconsoletab_input_2" name="nct_adminconsoletab_input_2" 
                      type="text" 
                      placeholder="Tìm theo tên, lớp, CLB, user, SĐT..." 
                      value={adminSearchText}
                      onChange={(e) => setAdminSearchText(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                {/* Ghi chú bảo mật */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', marginBottom: '14px', fontSize: '12.5px', color: '#475569', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '16px' }}>🛡️</span>
                  <span><strong>Chính sách bảo mật:</strong> Để đảm bảo an toàn thông tin, hệ thống không hiển thị mật khẩu bằng văn bản rõ. Cột <em>Trạng thái bảo mật</em> cho biết tài khoản đã đổi mật khẩu cá nhân hay vẫn đang dùng mật khẩu khởi tạo mặc định.</span>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                        <th style={{ padding: '10px 8px', width: '45px' }}>STT</th>
                        <th style={{ padding: '10px' }}>Tài khoản / Đơn vị</th>
                        <th style={{ padding: '10px' }}>Phân loại</th>
                        <th style={{ padding: '10px' }}>Người đại diện / Cố vấn</th>
                        <th style={{ padding: '10px' }}>Email & SĐT liên kết</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Trạng thái bảo mật</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Thao tác Admin</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAccounts.map((acc, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                          <td style={{ padding: '10px 8px', color: '#64748b' }}>{idx + 1}</td>
                          <td style={{ padding: '10px', fontWeight: 'bold', color: acc.type === 'bch' ? '#d97706' : (acc.type === 'clb' ? '#16a34a' : '#005baa') }}>
                            {acc.ten}
                            {acc.type === 'clb' && acc.trangThai === 'giai_the' && (
                              <span style={{ marginLeft: '6px', background: '#fee2e2', color: '#b91c1c', padding: '2px 6px', borderRadius: '4px', fontSize: '10.5px', fontWeight: 'bold' }}>
                                ⏸️ Đã giải thể
                              </span>
                            )}
                            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>
                              User/ID: <strong>{acc.ma}</strong>
                            </div>
                          </td>
                          <td style={{ padding: '10px' }}>
                            <span style={{ 
                              background: acc.type === 'bch' ? '#fef3c7' : (acc.type === 'clb' ? '#dcfce7' : '#e0f2fe'), 
                              color: acc.type === 'bch' ? '#92400e' : (acc.type === 'clb' ? '#15803d' : '#0369a1'), 
                              padding: '3px 8px', 
                              borderRadius: '4px', 
                              fontSize: '11px', 
                              fontWeight: 'bold',
                              whiteSpace: 'nowrap'
                            }}>
                              {acc.khoi}
                            </span>
                          </td>
                          <td style={{ padding: '10px', color: '#334155' }}>
                            <div style={{ fontWeight: '500' }}>{acc.hoTen}</div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>{acc.phuTrach}</div>
                          </td>
                          <td style={{ padding: '10px' }}>
                            <div style={{ fontSize: '12px' }}>✉️ {acc.email}</div>
                            <div style={{ fontSize: '12px', color: '#64748b' }}>📞 {acc.sdt}</div>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            {acc.daKichHoat ? (
                              <span style={{ 
                                background: '#dcfce7', 
                                color: '#15803d', 
                                padding: '4px 10px', 
                                borderRadius: '20px', 
                                fontSize: '11.5px', 
                                fontWeight: 'bold', 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                gap: '4px', 
                                border: '1px solid #86efac',
                                whiteSpace: 'nowrap'
                              }}>
                                <span>✓</span> Đã đổi mật khẩu riêng
                              </span>
                            ) : (
                              <span style={{ 
                                background: '#fef3c7', 
                                color: '#b45309', 
                                padding: '4px 10px', 
                                borderRadius: '20px', 
                                fontSize: '11.5px', 
                                fontWeight: 'bold', 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                gap: '4px', 
                                border: '1px solid #fde68a',
                                whiteSpace: 'nowrap'
                              }}>
                                <span>⚠️</span> Mật khẩu mặc định
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', alignItems: 'center' }}>
                              {acc.type === 'chidoan' && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenClassStudentsModal(acc.id)}
                                  style={{ background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac', padding: '6px 9px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}
                                  title="Xem danh sách học sinh & Đoàn viên cụ thể của lớp này"
                                >
                                  👨‍🎓 DS HS
                                </button>
                              )}
                              {acc.type === 'chidoan' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const clsObj = classesList.find(c => c.id === acc.id) || DEFAULT_CLASSES.find(c => c.id === acc.id);
                                    setEditGvcnForm({
                                      classId: acc.id,
                                      tenLop: acc.ma,
                                      gvCu: clsObj?.gv || '',
                                      gvMoi: clsObj?.gv || '',
                                      sdtGv: clsObj?.sdtGv || '',
                                      lyDo: ''
                                    });
                                    setShowEditGvcnModal(true);
                                  }}
                                  style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '4px' }}
                                  title="Điều chỉnh phân công Giáo viên Chủ nhiệm của lớp này"
                                >
                                  ✏️ Đổi GVCN
                                </button>
                              )}
                              <button
                                onClick={() => handleOpenResetModal(acc, acc.type)}
                                style={{ background: '#005baa', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', whiteSpace: 'nowrap' }}
                                title="Đặt lại mật khẩu cho tài khoản này"
                              >
                                🔑 Cấp lại MK
                              </button>
                              {acc.type === 'bch' && acc.ma !== 'troly.leminhtrong' && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteBchAccount(acc.ma)}
                                  style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '5px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                  title="Xóa tài khoản cán bộ này"
                                >
                                  ✕ Xóa
                                </button>
                              )}
                              {acc.type === 'clb' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditClbMetaForm({
                                        id: acc.id,
                                        ma: acc.maClb || '',
                                        tenCu: acc.tenGoc || acc.ten.replace(/^CLB\s+/i, ''),
                                        tenMoi: acc.tenGoc || acc.ten.replace(/^CLB\s+/i, ''),
                                        linhVuc: acc.khoi || 'Ngoại ngữ & Học thuật',
                                        lyDo: ''
                                      });
                                      setShowEditClbMetaModal(true);
                                    }}
                                    style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '5px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}
                                    title="Đổi tên hoặc lĩnh vực hoạt động của CLB"
                                  >
                                    ✏️ Sửa tên
                                  </button>
                                  {acc.trangThai === 'giai_the' ? (
                                    <button
                                      type="button"
                                      onClick={() => handleReactivateClb(acc.id, acc.tenGoc || acc.ten)}
                                      style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', padding: '5px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}
                                      title="Mở lại hoạt động cho CLB này"
                                    >
                                      ▶️ Mở lại
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const targetObj = clbList.find(c => c.id === acc.id);
                                        setDissolveClbTarget(targetObj || { id: acc.id, ten: acc.tenGoc || acc.ten });
                                        setDissolveKeepPoints(true);
                                        setDissolveReason('');
                                        setShowDissolveClbModal(true);
                                      }}
                                      style={{ background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a', padding: '5px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}
                                      title="Ngưng hoạt động / Giải thể CLB (khóa đăng nhập & lưu lịch sử)"
                                    >
                                      ⏸️ Giải thể
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteClbAccount(acc.id, acc.ten)}
                                    style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '5px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}
                                    title="Xóa vĩnh viễn CLB này (dùng khi lập nhầm)"
                                  >
                                    ✕ Xóa
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PHẦN 2: CẤU HÌNH ĐỢT THI ĐUA, KHÓA CỔNG & LỆNH NGHỈ CLB */}
            {adminConsoleSubTab === 'config' && (
              <div style={{ maxWidth: '750px', margin: '0 auto', padding: '10px 0' }}>
                {/* 1. THIẾT LẬP LỆNH NGHỈ SINH HOẠT 20 CLB TOÀN TRƯỜNG */}
                <div style={{ background: clbGlobalSuspension.isSuspended ? '#fffbeb' : '#f0fdf4', border: clbGlobalSuspension.isSuspended ? '1.5px solid #f59e0b' : '1px solid #86efac', padding: '20px', borderRadius: '10px', marginBottom: '22px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '24px' }}>🎪</span>
                      <div>
                        <h4 style={{ margin: 0, color: clbGlobalSuspension.isSuspended ? '#92400e' : '#166534', fontSize: '16px' }}>
                          LỆNH NGHỈ SINH HOẠT 20 CÂU LẠC BỘ TOÀN TRƯỜNG
                        </h4>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          Khi kích hoạt, toàn bộ 20 CLB sẽ tạm dừng sinh hoạt, bị khóa quyền đăng ký lịch tuần và thông báo công khai ra trang chủ.
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nextState = !clbGlobalSuspension.isSuspended;
                        const updated = { ...clbGlobalSuspension, isSuspended: nextState };
                        if (handleUpdateClbGlobalSuspension) handleUpdateClbGlobalSuspension(updated, true);
                        else setClbGlobalSuspension(updated);
                        alert(nextState ? '✓ Đã kích hoạt lệnh TẠM DỪNG sinh hoạt 20 CLB toàn trường!' : '✓ Đã MỞ LẠI cho phép 20 CLB đăng ký sinh hoạt bình thường!');
                      }}
                      style={{
                        padding: '9px 18px',
                        borderRadius: '6px',
                        border: 'none',
                        background: clbGlobalSuspension.isSuspended ? '#16a34a' : '#d97706',
                        color: '#fff',
                        fontWeight: 'bold',
                        fontSize: '13px',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.12)'
                      }}
                    >
                      {clbGlobalSuspension.isSuspended ? '🟢 Hủy Lệnh Nghỉ (Mở Lại Đăng Ký)' : '⏸️ Kích Hoạt Lệnh Nghỉ 20 CLB'}
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                        Lý do tạm dừng sinh hoạt toàn trường:
                      </label>
                      <input id="nct_adminconsoletab_input_3" name="nct_adminconsoletab_input_3"
                        type="text"
                        value={clbGlobalSuspension.lyDo}
                        onChange={(e) => {
                          const val = e.target.value;
                          const up = { ...clbGlobalSuspension, lyDo: val };
                          if (handleUpdateClbGlobalSuspension) handleUpdateClbGlobalSuspension(up, false);
                          else setClbGlobalSuspension(up);
                        }}
                        placeholder="Ví dụ: Ôn thi Học kỳ I / Hoạt động tập trung toàn trường..."
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                        Thời gian áp dụng:
                      </label>
                      <input id="nct_adminconsoletab_input_4" name="nct_adminconsoletab_input_4"
                        type="text"
                        value={clbGlobalSuspension.thoiGianApDung}
                        onChange={(e) => {
                          const val = e.target.value;
                          const up = { ...clbGlobalSuspension, thoiGianApDung: val };
                          if (handleUpdateClbGlobalSuspension) handleUpdateClbGlobalSuspension(up, false);
                          else setClbGlobalSuspension(up);
                        }}
                        placeholder="Ví dụ: Tuần này / 15/12 - 21/12"
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                </div>

                {/* 2. CẤU HÌNH ĐỢT THI ĐUA */}
                <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '17px' }}>Cấu Hình Hoạt Động & Thời Gian Nộp Điểm</h3>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>Tên Đợt Thi Đua:</label>
                    <input id="nct_adminconsoletab_input_5" name="nct_adminconsoletab_input_5" 
                      type="text" 
                      value={systemConfig.tenDotThiDua} 
                      onChange={(e) => setSystemConfig(prev => ({ ...prev, tenDotThiDua: e.target.value }))}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>Hạn Chót Nộp Báo Cáo Tự Đánh Giá:</label>
                    <input id="nct_adminconsoletab_input_6" name="nct_adminconsoletab_input_6" 
                      type="text" 
                      value={systemConfig.hanChotNop} 
                      onChange={(e) => setSystemConfig(prev => ({ ...prev, hanChotNop: e.target.value }))}
                      placeholder="VD: 17:00 ngày 25/12/2026"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>

                  {/* CÔNG TẮC KHÓA / MỞ NỘP BÀI */}
                  <div style={{ background: systemConfig.daKhoaNopBai ? '#fef2f2' : '#f0fdf4', border: systemConfig.daKhoaNopBai ? '1px solid #f87171' : '1px solid #86efac', padding: '16px', borderRadius: '8px', marginBottom: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 'bold', color: systemConfig.daKhoaNopBai ? '#991b1b' : '#166534', fontSize: '15px' }}>
                          {systemConfig.daKhoaNopBai ? '🔒 Trạng thái: ĐÃ KHÓA NỘP BÀI' : '🟢 Trạng thái: ĐANG MỞ CỔNG NỘP BÀI'}
                        </div>
                        <div style={{ fontSize: '12px', color: systemConfig.daKhoaNopBai ? '#b91c1c' : '#15803d', marginTop: '4px' }}>
                          {systemConfig.daKhoaNopBai 
                            ? '58 Chi đoàn chỉ được xem điểm và link minh chứng, KHÔNG thể chỉnh sửa hoặc lưu lại.' 
                            : '58 Chi đoàn được tự do nhập điểm tự chấm và link Google Drive minh chứng.'}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSystemConfig(prev => ({ ...prev, daKhoaNopBai: !prev.daKhoaNopBai }))}
                        style={{ padding: '10px 18px', borderRadius: '6px', border: 'none', background: systemConfig.daKhoaNopBai ? '#16a34a' : '#ef4444', color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                      >
                        {systemConfig.daKhoaNopBai ? 'Mở Cổng Nộp Bài ➜' : 'Khóa Cổng Nộp Bài 🔒'}
                      </button>
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>Thông Báo Cho Toàn Trường (Hiện trên banner):</label>
                    <textarea id="nct_adminconsoletab_textarea_7" name="nct_adminconsoletab_textarea_7" 
                      rows="3"
                      value={systemConfig.thongBaoToanTruong} 
                      onChange={(e) => setSystemConfig(prev => ({ ...prev, thongBaoToanTruong: e.target.value }))}
                      placeholder="Nhập thông báo gửi đến các Chi đoàn..."
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    ></textarea>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#16a34a', fontWeight: 'bold', fontSize: '14px' }}>{adminConfigMsg}</span>
                    <button
                      onClick={handleSaveSystemConfig}
                      style={{ background: '#005baa', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
                    >
                      💾 Lưu Cấu Hình Hoạt Động
                    </button>
                  </div>
                </div>

                {/* 3. BẢO MẬT HỆ THỐNG & MÃ HÓA MẬT KHẨU (BƯỚC 3) */}
                <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '10px', padding: '20px', marginTop: '22px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                    <h4 style={{ margin: 0, color: '#0f172a', fontSize: '15.5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>🔐</span> BẢO MẬT MẬT KHẨU (SHA-256) & PHÂN QUYỀN SUPABASE
                    </h4>
                    <span style={{ background: '#dcfce7', color: '#166534', padding: '3px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold', border: '1px solid #86efac' }}>
                      ✓ Đã kích hoạt mã hóa SHA-256
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 12px', lineHeight: 1.5 }}>
                    Mọi thao tác đổi mật khẩu, kích hoạt tài khoản lần đầu hoặc cấp lại mật khẩu mới cho 58 Chi đoàn, 16 BCH và 20 CLB đều được tự động băm (hash) bằng chuẩn <strong>SHA-256</strong> trước khi lưu xuống bộ nhớ và Supabase, tránh lộ mật khẩu gốc.
                  </p>
                  <details style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', fontSize: '12.5px' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#005baa' }}>
                      🛡️ Xem lệnh SQL tăng cường nhật ký bảo mật trên Supabase (Tùy chọn)
                    </summary>
                    <pre style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '6px', overflowX: 'auto', marginTop: '10px', fontSize: '11.5px', lineHeight: 1.5 }}>
                      {SUPABASE_SECURITY_SQL}
                    </pre>
                  </details>
                </div>
              </div>
            )}
          
            {/* PHẦN 3: NHẬT KÝ LƯU VẾT CHỈNH SỬA ĐIỂM (AUDIT LOGS) */}
            {adminConsoleSubTab === "audit_logs" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                  <div>
                    <h3 style={{ margin: "0 0 4px", color: "#005baa" }}>
                      NHẬT KÝ LƯU VẾT BIẾN ĐỘNG ĐIỂM THẨM ĐỊNH TOÀN TRƯỜNG
                    </h3>
                    <div style={{ fontSize: "13px", color: "#64748b" }}>
                      Ghi nhận tự động mọi thao tác điều chỉnh điểm, cán bộ thực hiện và lý do thay đổi.
                    </div>
                  </div>
                </div>

                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "2px solid #cbd5e1" }}>
                        <th style={{ padding: "10px 8px", width: "45px" }}>STT</th>
                        <th style={{ padding: "10px", width: "130px" }}>Thời gian</th>
                        <th style={{ padding: "10px" }}>Người thực hiện</th>
                        <th style={{ padding: "10px" }}>Chi đoàn</th>
                        <th style={{ padding: "10px" }}>Tiêu chí</th>
                        <th style={{ padding: "10px", textAlign: "center" }}>Điểm cũ ➜ Mới</th>
                        <th style={{ padding: "10px" }}>Lý do / Căn cứ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log, idx) => (
                        <tr key={log.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                          <td style={{ padding: "10px 8px", color: "#64748b" }}>{idx + 1}</td>
                          <td style={{ padding: "10px", color: "#64748b", fontSize: "12px" }}>{log.thoiGian}</td>
                          <td style={{ padding: "10px", fontWeight: "bold", color: "#005baa" }}>{log.nguoiThucHien}</td>
                          <td style={{ padding: "10px", fontWeight: "bold" }}>{log.tenLop} (Khối {log.khoi})</td>
                          <td style={{ padding: "10px" }}>
                            <span style={{ fontWeight: "bold", color: "#0284c7" }}>{log.tieuChiMa}</span>: {log.tieuChiTen}
                          </td>
                          <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold" }}>
                            <span style={{ color: "#b91c1c" }}>{log.diemCu}đ</span> ➜ <span style={{ color: "#16a34a" }}>{log.diemMoi}đ</span>
                          </td>
                          <td style={{ padding: "10px", fontSize: "12px", color: "#334155" }}>{log.lyDo}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PHẦN 4: HỘP THƯ PHẢN HỒI & PHÚC KHẢO ĐIỂM (APPEALS) */}
            {adminConsoleSubTab === "appeals" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                  <div>
                    <h3 style={{ margin: "0 0 4px", color: "#005baa" }}>
                      HỘP THƯ PHÚC KHẢO & KHIẾU NẠI ĐIỂM THI ĐUA (58 LỚP)
                    </h3>
                    <div style={{ fontSize: "13px", color: "#64748b" }}>
                      Xem xét giải trình của Chi đoàn, đối soát minh chứng bổ sung và giải quyết khiếu nại thi đua.
                    </div>
                  </div>
                </div>

                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "2px solid #cbd5e1" }}>
                        <th style={{ padding: "10px" }}>Chi đoàn</th>
                        <th style={{ padding: "10px" }}>Tiêu chí</th>
                        <th style={{ padding: "10px", textAlign: "center" }}>Tự chấm / Thẩm định</th>
                        <th style={{ padding: "10px" }}>Nội dung khiếu nại</th>
                        <th style={{ padding: "10px" }}>Minh chứng bổ sung</th>
                        <th style={{ padding: "10px", textAlign: "center" }}>Trạng thái</th>
                        <th style={{ padding: "10px", textAlign: "center" }}>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appealsList.map(app => (
                        <tr key={app.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                          <td style={{ padding: "10px", fontWeight: "bold", color: "#005baa" }}>{app.tenLop}</td>
                          <td style={{ padding: "10px" }}>
                            <span style={{ fontWeight: "bold", color: "#0284c7" }}>{app.tieuChiMa}</span>: {app.tieuChiTen}
                          </td>
                          <td style={{ padding: "10px", textAlign: "center" }}>
                            <strong>{app.diemTuCham}đ</strong> / <strong style={{ color: "#b91c1c" }}>{app.diemThamDinh}đ</strong>
                          </td>
                          <td style={{ padding: "10px", fontSize: "12px", color: "#334155" }}>
                            {app.noiDung}
                            {app.traLoi && (
                              <div style={{ marginTop: "4px", color: "#16a34a", fontSize: "11px", fontWeight: "bold" }}>
                                ✓ Trả lời: {app.traLoi}
                              </div>
                            )}
                          </td>
                          <td style={{ padding: "10px" }}>
                            {app.linkMinhChung ? (
                              <a href={app.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: "#0284c7", textDecoration: "underline", fontSize: "12px" }}>
                                ↗ Xem link Drive
                              </a>
                            ) : (
                              <span style={{ color: "#94a3b8" }}>—</span>
                            )}
                          </td>
                          <td style={{ padding: "10px", textAlign: "center" }}>
                            <span style={{ background: app.trangThai === "da_giai_quyet" ? "#dcfce7" : "#fef3c7", color: app.trangThai === "da_giai_quyet" ? "#15803d" : "#b45309", padding: "3px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold" }}>
                              {app.trangThai === "da_giai_quyet" ? "✓ Đã xử lý" : "Chờ xem xét"}
                            </span>
                          </td>
                          <td style={{ padding: "10px", textAlign: "center" }}>
                            <button
                              onClick={() => {
                                setSelectedAppeal(app);
                                setAppealReplyForm({
                                  traLoi: app.traLoi || "",
                                  diemMoi: app.diemSauPhucKhao !== null ? String(app.diemSauPhucKhao) : String(app.diemTuCham),
                                  chapThuan: true
                                });
                                setShowAdminAppealModal(true);
                              }}
                              style={{ background: "#005baa", color: "#fff", border: "none", padding: "5px 10px", borderRadius: "4px", fontSize: "11px", fontWeight: "bold", cursor: "pointer" }}
                            >
                              Xử lý ➜
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PHẦN 5: QUẢN LÝ DANH MỤC NĂM HỌC & KẾT CHUYỂN DỮ LIỆU */}
            {adminConsoleSubTab === 'academic_years' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px' }}>
                  <div>
                    <h3 style={{ margin: '0 0 4px', color: '#005baa', fontSize: '18px' }}>
                      🚀 QUẢN LÝ DANH MỤC NĂM HỌC & DỮ LIỆU LƯU TRỮ LỊCH SỬ
                    </h3>
                    <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                      Thiết lập năm học hiện hành, quản lý dữ liệu lưu trữ lịch sử qua các khóa học và thực hiện chuyển giao năm học mới.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setShowRolloverModal(true)}
                      style={{ background: 'linear-gradient(135deg, #0284c7 0%, #005baa 100%)', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
                    >
                      <span>🚀</span> Hướng Dẫn Kết Chuyển Năm Học Mới ➜
                    </button>
                  </div>
                </div>

                {/* Thống kê động thực tế Năm học 2026 - 2027 */}
                {(() => {
                  const evaluated = sortedClassesByScore.filter(c => c.hasEvaluated);
                  const topCls = sortedClassesByScore.length > 0 ? sortedClassesByScore[0] : null;
                  const liveAvg = evaluated.length > 0 
                    ? (evaluated.reduce((acc, c) => acc + parseFloat(c.officialScore), 0) / evaluated.length).toFixed(1)
                    : 'Đang tổng hợp';

                  return (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '20px', marginBottom: '28px' }}>
                      {/* Thẻ Năm học 2026 - 2027 Hiện hành */}
                      <div
                        style={{
                          background: '#eff6ff',
                          border: '2px solid #005baa',
                          borderRadius: '12px',
                          padding: '24px',
                          boxShadow: '0 4px 14px rgba(0,91,170,0.12)',
                          position: 'relative'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <span style={{ fontSize: '20px', fontWeight: '800', color: '#005baa' }}>
                            Năm học 2026 - 2027
                          </span>
                          <span style={{
                            padding: '4px 12px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            background: '#dcfce7',
                            color: '#15803d'
                          }}>
                            🟢 Năm học hiện hành
                          </span>
                        </div>

                        <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5, margin: '0 0 16px' }}>
                          Năm học hiện hành — Đang mở cổng nộp bài tự đánh giá, tiếp nhận thẩm định và tổng hợp điểm thi đua thời gian thực.
                        </p>

                        <div style={{ background: '#fff', padding: '14px 16px', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '18px', fontSize: '13px', lineHeight: 1.8 }}>
                          <div>• Quy mô tổ chức: <strong>58 Chi đoàn lớp (Khối 10, 11, 12)</strong></div>
                          <div>• Lớp tạm dẫn đầu: <strong style={{ color: '#005baa' }}>{topCls ? `Chi đoàn ${topCls.ten_lop} (${topCls.officialScore}đ)` : 'Đang cập nhật'}</strong></div>
                          <div>• Điểm TB thi đua toàn trường: <strong style={{ color: '#16a34a' }}>{liveAvg !== 'Đang tổng hợp' ? `${liveAvg} / 110 đ` : 'Đang tiếp nhận chấm điểm'}</strong></div>
                          <div>• Học sinh tiêu biểu đã vinh danh: <strong>{honoredStudents.length} học sinh</strong></div>
                          <div>• Tổng số hoạt động phong trào: <strong>{activitiesList.length} hoạt động</strong></div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px' }}>
                          <span style={{ flex: 1, padding: '9px 14px', borderRadius: '6px', background: '#005baa', color: '#fff', fontWeight: 'bold', fontSize: '13px', textAlign: 'center' }}>
                            ✓ Đang Kích Hoạt Vận Hành
                          </span>
                        </div>
                      </div>

                      {/* Thẻ Kho Lưu Trữ Lịch Sử */}
                      <div
                        style={{
                          background: '#f8fafc',
                          border: '1.5px dashed #cbd5e1',
                          borderRadius: '12px',
                          padding: '24px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <span style={{ fontSize: '18px', fontWeight: '800', color: '#64748b' }}>
                              Kho Lưu Trữ Lịch Sử
                            </span>
                            <span style={{ padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', background: '#f1f5f9', color: '#64748b' }}>
                              📁 Sẵn sàng lưu trữ
                            </span>
                          </div>

                          <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.6, margin: '0 0 16px' }}>
                            Hệ thống chuyển đổi số đánh giá thi đua và quản lý hoạt động Đoàn trường THPT Nguyễn Công Trứ chính thức bắt đầu vận hành từ Năm học 2026 - 2027.
                          </p>

                          <div style={{ background: '#fff', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12.5px', color: '#475569', lineHeight: 1.6 }}>
                            Khi kết thúc năm học 2026 - 2027, Thường trực Đoàn trường bấm <strong>"Hướng Dẫn Kết Chuyển Năm Học Mới"</strong>, toàn bộ bảng tổng sắp, hồ sơ minh chứng, vinh danh khen thưởng và nhật ký hoạt động sẽ tự động được lưu trữ nguyên vẹn vĩnh viễn vào kho lịch sử để đối soát qua các khóa học!
                          </div>
                        </div>

                        <div style={{ marginTop: '16px', fontSize: '12px', color: '#0284c7', background: '#eff6ff', padding: '8px 12px', borderRadius: '6px', border: '1px solid #bfdbfe', fontWeight: '500' }}>
                          ✓ Đảm bảo dữ liệu thi đua minh bạch và liên tục qua từng năm học.
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* PHẦN 6: QUẢN LÝ DANH SÁCH HỌC SINH TOÀN TRƯỜNG (NẠP CSV UTF-8) */}
            {adminConsoleSubTab === 'students' && (() => {
              const filteredStudents = masterStudents.filter(s => {
                const clsObj = DEFAULT_CLASSES.find(c => String(c.id) === String(s.lopId));
                if (studentFilterGrade !== 'all' && clsObj && clsObj.khoi !== parseInt(studentFilterGrade, 10)) return false;
                if (studentFilterClass !== 'all' && String(s.lopId) !== String(studentFilterClass)) return false;
                if (studentSearchQuery.trim()) {
                  const q = studentSearchQuery.trim().toLowerCase();
                  return (s.hoTen || '').toLowerCase().includes(q) || (s.maHs || '').toLowerCase().includes(q) || (s.tenLop || '').toLowerCase().includes(q);
                }
                return true;
              });
              const totalDv = masterStudents.filter(s => s.laDoanVien).length;

              return (
                <div>
                  <div style={{ background: '#f0f9ff', border: '1.5px solid #bae6fd', borderRadius: '10px', padding: '18px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                    <div>
                      <h3 style={{ margin: '0 0 6px', color: '#0369a1', fontSize: '16px' }}>
                        👨‍🎓 KHO DỮ LIỆU HỌC SINH TOÀN TRƯỜNG (58 LỚP) — NẠP TỪ EXCEL (.CSV UTF-8)
                      </h3>
                      <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>
                        Đang lưu trữ: <strong>{masterStudents.length} học sinh</strong> (trong đó có <strong style={{ color: '#16a34a' }}>{totalDv} Đoàn viên</strong>).<br/>
                        Từ file Excel của trường (hỗ trợ chuẩn <em>STT | ID | Họ tên | Giới tính | Ngày sinh | Lớp học | Đoàn viên</em> — tự động bỏ qua Giới tính & Ngày sinh để bảo mật), chọn <strong>File ➜ Save As ➜ CSV UTF-8 (*.csv)</strong> rồi nạp lên đây.
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={handleDownloadStudentCsvTemplate}
                        style={{ background: '#fff', color: '#0284c7', border: '1px solid #0284c7', padding: '9px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                      >
                        📥 Tải File Mẫu CSV (UTF-8)
                      </button>
                      <label style={{ background: '#16a34a', color: '#fff', padding: '9px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}>
                        <span>📁</span> Nạp Danh Sách Học Sinh (.csv UTF-8)
                        <input id="nct_adminconsoletab_input_8" name="nct_adminconsoletab_input_8" type="file" accept=".csv" onChange={handleUploadMasterStudentsCsv} style={{ display: 'none' }} />
                      </label>
                      {masterStudents.length > 0 && (
                        <button
                          type="button"
                          disabled={isSyncingStudentsCloud}
                          onClick={handleSyncMasterStudentsToCloud}
                          style={{ background: isSyncingStudentsCloud ? '#94a3b8' : '#7e22ce', color: '#fff', border: 'none', padding: '9px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: isSyncingStudentsCloud ? 'wait' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(126,34,206,0.25)' }}
                          title="Đẩy toàn bộ danh sách học sinh và trạng thái Đoàn viên đang có trên máy này lên máy chủ Supabase"
                        >
                          <span>☁️</span> {isSyncingStudentsCloud ? 'Đang đẩy lên Supabase...' : 'Đồng bộ DS lên Supabase'}
                        </button>
                      )}
                      {masterStudents.length > 0 && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (window.confirm('CẢNH BÁO: Thao tác này sẽ xóa toàn bộ danh sách học sinh hiện tại để nạp lại từ đầu. Bạn có chắc chắn?')) {
                              setMasterStudents([]);
                              try { localStorage.removeItem('nct_master_students_2026_2027'); } catch (e) {}
                              try { await supabase.from('hoc_sinh_toan_truong').delete().neq('id', ''); } catch (e) {}
                            }
                          }}
                          style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '9px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                        >
                          🗑️ Xóa DS để nạp lại
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Hướng dẫn SQL Supabase (tùy chọn để đồng bộ đa thiết bị) */}
                  <details style={{ marginBottom: '18px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px', fontSize: '12.5px', color: '#475569' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#005baa' }}>
                      🗄️ Cấu hình bảng Supabase (Chạy 1 lần nếu muốn đồng bộ danh sách 2.600 HS giữa nhiều máy tính / điện thoại)
                    </summary>
                    <pre style={{ background: '#0f172a', color: '#e2e8f0', padding: '12px', borderRadius: '6px', overflowX: 'auto', marginTop: '8px', fontSize: '12px' }}>
{`-- 1. Bảng Danh sách Học sinh toàn trường & Đoàn viên
CREATE TABLE IF NOT EXISTS hoc_sinh_toan_truong (
  id TEXT PRIMARY KEY,
  ma_hs TEXT,
  ho_ten TEXT NOT NULL,
  lop_id INTEGER NOT NULL,
  ten_lop TEXT NOT NULL,
  la_doan_vien BOOLEAN DEFAULT FALSE
);
ALTER TABLE hoc_sinh_toan_truong ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access hoc_sinh" ON hoc_sinh_toan_truong FOR ALL USING (true) WITH CHECK (true);

-- 2. Bảng Thành viên 20 Câu lạc bộ (Đồng bộ đa thiết bị & Tính điểm VI.4)
CREATE TABLE IF NOT EXISTS thanh_vien_clb (
  id TEXT PRIMARY KEY,
  clb_id INTEGER NOT NULL,
  ho_ten TEXT NOT NULL,
  lop_id INTEGER NOT NULL,
  ten_lop TEXT NOT NULL,
  vai_tro TEXT DEFAULT 'Thành viên',
  la_nong_cot BOOLEAN DEFAULT TRUE,
  trang_thai TEXT DEFAULT 'tich_cuc'
);
ALTER TABLE thanh_vien_clb ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access thanh_vien_clb" ON thanh_vien_clb FOR ALL USING (true) WITH CHECK (true);

-- 3. Bổ sung cột đồng bộ Đổi tên / Lĩnh vực / Giải thể CLB vào bảng tai_khoan_clb
ALTER TABLE tai_khoan_clb ADD COLUMN IF NOT EXISTS linh_vuc TEXT;
ALTER TABLE tai_khoan_clb ADD COLUMN IF NOT EXISTS ma_clb TEXT;
ALTER TABLE tai_khoan_clb ADD COLUMN IF NOT EXISTS trang_thai TEXT DEFAULT 'hoat_dong';
ALTER TABLE tai_khoan_clb ADD COLUMN IF NOT EXISTS giai_the_bo_diem BOOLEAN DEFAULT FALSE;

-- 4. Bảng Đồng bộ dữ liệu thi đua đa thiết bị (Điểm 29 tiêu chí, Thẩm định BCH, Kỷ luật, Học tập, Công bố)
CREATE TABLE IF NOT EXISTS du_lieu_he_thong (
  key_id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE du_lieu_he_thong ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public access du_lieu_he_thong" ON du_lieu_he_thong FOR ALL USING (true) WITH CHECK (true);`}
                    </pre>
                  </details>

                  {/* Form thêm lẻ 1 học sinh giữa năm */}
                  <form onSubmit={handleAddSingleStudent} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                    <strong style={{ fontSize: '12.5px', color: '#005baa' }}>➕ Thêm lẻ HS mới:</strong>
                    <input id="nct_adminconsoletab_input_9" name="nct_adminconsoletab_input_9"
                      type="text"
                      placeholder="Mã HS (tùy chọn)"
                      value={newSingleStudentForm.maHs}
                      onChange={e => setNewSingleStudentForm({ ...newSingleStudentForm, maHs: e.target.value })}
                      style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', width: '130px' }}
                    />
                    <input id="nct_adminconsoletab_input_10" name="nct_adminconsoletab_input_10"
                      type="text"
                      required
                      placeholder="Họ và tên học sinh *"
                      value={newSingleStudentForm.hoTen}
                      onChange={e => setNewSingleStudentForm({ ...newSingleStudentForm, hoTen: e.target.value })}
                      style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', flex: '1', minWidth: '180px' }}
                    />
                    <select id="nct_adminconsoletab_select_11" name="nct_adminconsoletab_select_11"
                      value={newSingleStudentForm.lopId}
                      onChange={e => setNewSingleStudentForm({ ...newSingleStudentForm, lopId: parseInt(e.target.value, 10) })}
                      style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 'bold' }}
                    >
                      {DEFAULT_CLASSES.map(c => <option key={c.id} value={c.id}>{c.ten_lop}</option>)}
                    </select>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', cursor: 'pointer' }}>
                      <input id="nct_adminconsoletab_input_12" name="nct_adminconsoletab_input_12"
                        type="checkbox"
                        checked={newSingleStudentForm.laDoanVien}
                        onChange={e => setNewSingleStudentForm({ ...newSingleStudentForm, laDoanVien: e.target.checked })}
                      />
                      Là Đoàn viên
                    </label>
                    <button type="submit" style={{ background: '#005baa', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}>
                      Thêm HS
                    </button>
                  </form>

                  {/* Bộ lọc */}
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '12px' }}>
                    <select id="nct_adminconsoletab_select_13" name="nct_adminconsoletab_select_13"
                      value={studentFilterGrade}
                      onChange={e => { setStudentFilterGrade(e.target.value); setStudentFilterClass('all'); }}
                      style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 'bold' }}
                    >
                      <option value="all">Tất cả các Khối</option>
                      <option value="10">Khối 10</option>
                      <option value="11">Khối 11</option>
                      <option value="12">Khối 12</option>
                    </select>
                    <select id="nct_adminconsoletab_select_14" name="nct_adminconsoletab_select_14"
                      value={studentFilterClass}
                      onChange={e => setStudentFilterClass(e.target.value)}
                      style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 'bold' }}
                    >
                      <option value="all">Tất cả 58 Lớp</option>
                      {DEFAULT_CLASSES.filter(c => studentFilterGrade === 'all' || c.khoi === parseInt(studentFilterGrade, 10)).map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop}</option>
                      ))}
                    </select>
                    <input id="nct_adminconsoletab_input_15" name="nct_adminconsoletab_input_15"
                      type="text"
                      placeholder="🔍 Tìm theo Họ tên hoặc Mã HS..."
                      value={studentSearchQuery}
                      onChange={e => setStudentSearchQuery(e.target.value)}
                      style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', flex: 1, minWidth: '220px' }}
                    />
                    <span style={{ fontSize: '12px', color: '#64748b' }}>
                      Hiển thị <strong>{Math.min(filteredStudents.length, 200)}</strong> / {filteredStudents.length} HS
                    </span>
                  </div>

                  {/* Bảng danh sách */}
                  <div style={{ overflowX: 'auto', maxHeight: '420px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                      <thead style={{ background: '#f8fafc', position: 'sticky', top: 0, zIndex: 2 }}>
                        <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '9px 10px', width: '50px' }}>STT</th>
                          <th style={{ padding: '9px 10px', width: '110px' }}>Mã HS</th>
                          <th style={{ padding: '9px 10px' }}>Họ và Tên</th>
                          <th style={{ padding: '9px 10px', width: '90px' }}>Lớp</th>
                          <th style={{ padding: '9px 10px', textAlign: 'center', width: '130px' }}>Đoàn viên</th>
                          <th style={{ padding: '9px 10px', textAlign: 'center', width: '80px' }}>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStudents.length === 0 ? (
                          <tr>
                            <td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#94a3b8' }}>
                              Chưa có dữ liệu học sinh. Hãy bấm <strong>"Nạp Danh Sách Học Sinh (.csv UTF-8)"</strong> ở trên để đổ dữ liệu 58 lớp.
                            </td>
                          </tr>
                        ) : (
                          filteredStudents.slice(0, 200).map((stu, idx) => (
                            <tr key={stu.id} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                              <td style={{ padding: '8px 10px', color: '#64748b' }}>{idx + 1}</td>
                              <td style={{ padding: '8px 10px', fontFamily: 'monospace', color: '#475569' }}>{stu.maHs || '—'}</td>
                              <td style={{ padding: '8px 10px', fontWeight: '600', color: '#1e293b' }}>{stu.hoTen}</td>
                              <td style={{ padding: '8px 10px', fontWeight: 'bold', color: '#005baa' }}>{stu.tenLop}</td>
                              <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                                <label style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 'bold', color: stu.laDoanVien ? '#16a34a' : '#64748b' }}>
                                  <input id="nct_adminconsoletab_input_16" name="nct_adminconsoletab_input_16"
                                    type="checkbox"
                                    checked={Boolean(stu.laDoanVien)}
                                    onChange={() => handleToggleStudentDoanVien(stu.id)}
                                  />
                                  {stu.laDoanVien ? 'Đoàn viên' : 'Chưa kết nạp'}
                                </label>
                              </td>
                              <td style={{ padding: '8px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                                <button
                                  type="button"
                                  onClick={() => handleOpenTransferStudent(stu)}
                                  style={{ background: '#e0f2fe', color: '#0369a1', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '11.5px', cursor: 'pointer', fontWeight: 'bold', marginRight: '6px' }}
                                  title="Chuyển lớp nội bộ (tự động cập nhật cả CLB)"
                                >
                                  🔄 Chuyển lớp
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMasterStudent(stu.id)}
                                  style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '11.5px', cursor: 'pointer', fontWeight: 'bold' }}
                                  title="Xóa học sinh nghỉ học / chuyển trường đi (tự động gỡ khỏi CLB)"
                                >
                                  🗑️ Xóa
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
</div>
        )}


    </>
  );
}
