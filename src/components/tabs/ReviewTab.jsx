import React, { useState, useRef } from 'react';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { DEFAULT_CRITERIA } from '../../data/criteriaAndYears';

export default function ReviewTab({ ctx }) {
  const {
    activeTab, appealsList, assignedClasses, auditLogs, bchProfile, classActivityBonusStats, classClbStats, classOrgData, cloudSyncStatus, computeClassMovementScore, currentClass, getIi6AutoStats, getIv3AutoStats, getLiveClassOrg, getVi5StreakStats, handleOpenClassOrgModal, handleCleanupWrongBaseScores, handleSyncAllAutoCriteria, handleSyncAllIv3FromStudents, handleOpenClassStudentsModal, handleReviewScoreChange, handleSaveReview, handleRejectReview, hs3totList, isRefreshingCloud, partyNomineesList, refreshClassDataFromCloud, reviewClassId, reviewSaveStatus, reviewScores, scores, setAuditTargetClassId, setReviewClassId, setShowAdminAppealModal, setShowAuditModal, userRole
  } = ctx;

  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewGradeFilter, setReviewGradeFilter] = useState('all');
  const [reviewStatusFilter, setReviewStatusFilter] = useState('all');
  const [collapseClassList, setCollapseClassList] = useState(false);
  const [rejectModalClassId, setRejectModalClassId] = useState(null);
  const [rejectReasonText, setRejectReasonText] = useState('');
  const [isRejectSubmitting, setIsRejectSubmitting] = useState(false);
  const reviewPanelRef = useRef(null);

  const openRejectModal = (clsId) => {
    setRejectModalClassId(clsId);
    setRejectReasonText('');
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModalClassId || !rejectReasonText.trim()) {
      alert('Vui lòng nhập lý do không duyệt để Chi đoàn biết đường chỉnh sửa!');
      return;
    }
    setIsRejectSubmitting(true);
    await handleRejectReview(rejectModalClassId, rejectReasonText);
    setIsRejectSubmitting(false);
    setRejectModalClassId(null);
    setRejectReasonText('');
  };

  const openReviewForClass = (clsId) => {
    setReviewClassId(clsId);
    if (refreshClassDataFromCloud) refreshClassDataFromCloud(clsId);
    setTimeout(() => {
      if (reviewPanelRef.current && reviewPanelRef.current.scrollIntoView) {
        reviewPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  // Tính toán trạng thái từng lớp được phân công
  const enrichedClasses = (assignedClasses || []).map((cls) => {
    const classScoresObj = scores[cls.id] || null;
    let tongDiemTuCham = 0;
    let coDiem = false;
    if (classScoresObj) {
      Object.keys(classScoresObj).forEach(k => {
        const val = classScoresObj[k];
        if (typeof val === 'number' && val > 0) {
          tongDiemTuCham += val;
          coDiem = true;
        } else if (val && typeof val === 'object' && typeof val.diem === 'number' && val.diem > 0) {
          tongDiemTuCham += val.diem;
          coDiem = true;
        } else if (val && typeof val === 'object' && !isNaN(parseFloat(val.diem)) && parseFloat(val.diem) > 0) {
          tongDiemTuCham += parseFloat(val.diem);
          coDiem = true;
        }
      });
    }

    const curClassReviews = reviewScores[cls.id] || {};
    let tongDiemThamDinh = 0;
    let baseRevCount = 0;
    let manualRevCount = 0;
    let activityRevCount = 0;
    DEFAULT_CRITERIA.forEach(cr => {
      const entry = curClassReviews[cr.id];
      if (entry && entry.diem !== '' && entry.diem !== undefined && !isNaN(parseFloat(entry.diem))) {
        tongDiemThamDinh += parseFloat(entry.diem);
        if (cr.id <= 22) baseRevCount++;
        if (entry.ghiChu && String(entry.ghiChu).includes('✓ BCH nghiệm thu')) {
          activityRevCount++;
        } else {
          manualRevCount++;
        }
      }
    });
    const daThamDinh = Boolean(curClassReviews._daChotThamDinh) || baseRevCount >= 22;
    const isReturned = !daThamDinh && curClassReviews._trangThaiTraVe === 'tra_ve';
    const isResubmitted = !daThamDinh && curClassReviews._trangThaiTraVe === 'da_nop_lai';
    const dangChamDo = !daThamDinh && !isReturned && (manualRevCount > 0 || activityRevCount > 0);

    const statusKey = daThamDinh ? 'reviewed' : (isReturned ? 'returned' : (coDiem ? 'pending' : 'not_submitted'));
    const unified = computeClassMovementScore ? computeClassMovementScore(cls.id) : null;
    const finalTuCham = unified ? unified.selfTotal : tongDiemTuCham;
    const finalThamDinh = unified ? unified.revTotal : tongDiemThamDinh;
    const finalCoDiem = unified ? (unified.hasSelf || coDiem) : coDiem;
    return { cls, tongDiemTuCham: finalTuCham, coDiem: finalCoDiem, tongDiemThamDinh: finalThamDinh, daThamDinh, isReturned, isResubmitted, returnInfo: curClassReviews, dangChamDo, baseRevCount, manualRevCount, activityRevCount, statusKey };
  });

  const filteredClasses = enrichedClasses.filter(({ cls, statusKey }) => {
    if (reviewGradeFilter !== 'all' && String(cls.khoi) !== String(reviewGradeFilter)) return false;
    if (reviewStatusFilter !== 'all' && statusKey !== reviewStatusFilter) return false;
    if (reviewSearch.trim()) {
      const q = reviewSearch.trim().toLowerCase();
      const matchName = (cls.ten_lop || '').toLowerCase().includes(q);
      const matchGv = (cls.gv || '').toLowerCase().includes(q);
      if (!matchName && !matchGv) return false;
    }
    return true;
  });

  const reviewedCount = enrichedClasses.filter(x => x.daThamDinh).length;
  const returnedCount = enrichedClasses.filter(x => x.statusKey === 'returned').length;
  const pendingCount = enrichedClasses.filter(x => x.statusKey === 'pending').length;
  const notSubmittedCount = enrichedClasses.filter(x => x.statusKey === 'not_submitted').length;

  const currentIdx = (assignedClasses || []).findIndex(c => c.id === reviewClassId);
  const prevClass = currentIdx > 0 ? assignedClasses[currentIdx - 1] : null;
  const nextClass = currentIdx >= 0 && currentIdx < (assignedClasses || []).length - 1 ? assignedClasses[currentIdx + 1] : null;

  return (
    <>
        {activeTab === 'review' && userRole === 'admin' && (
          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            
            {/* Banner thông tin phân công */}
            <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
              <div>
                <div style={{ fontSize: '12px', color: '#166534', fontWeight: 'bold', textTransform: 'uppercase' }}>Cán bộ phụ trách thẩm định:</div>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#15803d', marginTop: '2px' }}>
                  {bchProfile?.hoTen} — <span style={{ fontSize: '15px', fontWeight: 'normal' }}>{bchProfile?.chucVu}</span>
                </div>
                <div style={{ fontSize: '13.5px', color: '#166534', marginTop: '4px' }}>
                  <strong>Nhiệm vụ:</strong> {bchProfile?.moTa}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center', background: '#fff', padding: '8px 14px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Đã thẩm định</div>
                  <div style={{ fontSize: '20px', fontWeight: '800', color: '#15803d' }}>
                    {reviewedCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>/ {assignedClasses.length}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'center', background: '#fff', padding: '8px 14px', borderRadius: '8px', border: '1px solid #bae6fd' }}>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Chờ duyệt</div>
                  <div style={{ fontSize: '20px', fontWeight: '800', color: '#0284c7' }}>
                    {pendingCount}
                  </div>
                </div>
                <div style={{ textAlign: 'center', background: '#fff', padding: '8px 14px', borderRadius: '8px', border: '1px solid #fecaca' }}>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Trả về làm lại</div>
                  <div style={{ fontSize: '20px', fontWeight: '800', color: '#dc2626' }}>
                    {returnedCount}
                  </div>
                </div>
              </div>
            </div>

            {/* KHUNG BÀN THẨM ĐỊNH CHI TIẾT (ĐẶT NGAY PHÍA TRÊN ĐỂ KHÔNG PHẢI KÉO XUỐNG DÀI) */}
            {reviewClassId && (() => {
              const targetCls = DEFAULT_CLASSES.find(c => c.id === reviewClassId);
              const curClassReviews = reviewScores[reviewClassId] || {};
              const unifiedPanel = computeClassMovementScore ? computeClassMovementScore(reviewClassId) : null;
              const sumRev = unifiedPanel ? unifiedPanel.revTotal : 0;
              const sumSelf = unifiedPanel ? unifiedPanel.selfTotal : 0;

              return (
                <div ref={reviewPanelRef} style={{ border: '2px solid #005baa', borderRadius: '10px', padding: '18px', marginBottom: '22px', background: '#f8fafc', boxShadow: '0 4px 14px rgba(0,91,170,0.12)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                          ★ BÀN THẨM ĐỊNH: CHI ĐOÀN {targetCls?.ten_lop}
                        </h3>
                        <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                          Tự chấm: {sumSelf.toFixed(1)}đ
                        </span>
                        <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                          Thẩm định: {sumRev.toFixed(1)}đ
                        </span>
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '3px' }}>
                        GVCN: <strong>{targetCls?.gv}</strong> • Cán bộ thẩm định: <strong>{bchProfile?.hoTen}</strong>
                      </div>
                    </div>

                    {/* Bộ điều hướng chuyển nhanh giữa các lớp + Thao tác */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        disabled={!prevClass}
                        onClick={() => prevClass && openReviewForClass(prevClass.id)}
                        style={{ background: prevClass ? '#fff' : '#f1f5f9', color: prevClass ? '#005baa' : '#94a3b8', border: '1px solid #cbd5e1', padding: '6px 10px', borderRadius: '5px', cursor: prevClass ? 'pointer' : 'not-allowed', fontWeight: 'bold', fontSize: '12px' }}
                        title="Chuyển sang lớp trước"
                      >
                        ◀ {prevClass ? prevClass.ten_lop : 'Đầu'}
                      </button>
                      <select
                        id="nct_reviewtab_quick_class"
                        name="nct_reviewtab_quick_class"
                        value={reviewClassId}
                        onChange={(e) => openReviewForClass(parseInt(e.target.value, 10))}
                        style={{ padding: '6px 8px', borderRadius: '5px', border: '1px solid #005baa', fontWeight: 'bold', fontSize: '12.5px', color: '#005baa', background: '#fff' }}
                      >
                        {assignedClasses.map(c => (
                          <option key={c.id} value={c.id}>Lớp {c.ten_lop}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!nextClass}
                        onClick={() => nextClass && openReviewForClass(nextClass.id)}
                        style={{ background: nextClass ? '#fff' : '#f1f5f9', color: nextClass ? '#005baa' : '#94a3b8', border: '1px solid #cbd5e1', padding: '6px 10px', borderRadius: '5px', cursor: nextClass ? 'pointer' : 'not-allowed', fontWeight: 'bold', fontSize: '12px' }}
                        title="Chuyển sang lớp tiếp theo"
                      >
                        {nextClass ? nextClass.ten_lop : 'Cuối'} ▶
                      </button>

                      {refreshClassDataFromCloud && (
                        <button
                          type="button"
                          disabled={isRefreshingCloud}
                          onClick={() => refreshClassDataFromCloud(reviewClassId, true)}
                          style={{ background: '#eff6ff', color: '#005baa', border: '1px solid #bfdbfe', padding: '6px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                          title="Kéo bản tự chấm & thẩm định mới nhất của lớp này từ máy chủ"
                        >
                          {isRefreshingCloud ? '⏳ Đang tải...' : '🔄 Tải lại lớp'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenClassStudentsModal(reviewClassId)}
                        style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                      >
                        👨‍🎓 DS HS & ĐV
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenClassOrgModal(reviewClassId)}
                        style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                      >
                        ✏️ BCH lớp
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveReview}
                        style={{ background: '#15803d', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                      >
                        💾 Lưu điểm
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewClassId(null)}
                        style={{ background: '#e2e8f0', color: '#334155', border: 'none', padding: '6px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                      >
                        Đóng ✕
                      </button>
                    </div>
                  </div>

                  {reviewSaveStatus && (
                    <div style={{ background: reviewSaveStatus.includes('CHƯA') ? '#fee2e2' : '#dcfce7', color: reviewSaveStatus.includes('CHƯA') ? '#b91c1c' : '#166534', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', marginBottom: '12px', border: reviewSaveStatus.includes('CHƯA') ? '1px solid #fca5a5' : '1px solid #86efac' }}>
                      {reviewSaveStatus}
                    </div>
                  )}

                  {curClassReviews._trangThaiTraVe === 'tra_ve' && (
                  <div style={{ background: '#fef2f2', border: '1.5px solid #fca5a5', borderRadius: '8px', padding: '10px 14px', marginBottom: '12px', color: '#991b1b', fontSize: '12.5px' }}>
                    <strong>↩️ Hồ sơ lớp đang ở trạng thái TRẢ VỀ LÀM LẠI:</strong> {curClassReviews._lyDoTraVe}
                    <span style={{ color: '#64748b', marginLeft: '8px' }}>({curClassReviews._nguoiTraVe} • {curClassReviews._thoiGianTraVe})</span>
                  </div>
                )}
                {curClassReviews._trangThaiTraVe === 'da_nop_lai' && (
                  <div style={{ background: '#eff6ff', border: '1.5px solid #93c5fd', borderRadius: '8px', padding: '10px 14px', marginBottom: '12px', color: '#1e40af', fontSize: '12.5px' }}>
                    <strong>🔄 Lớp vừa nộp lại hồ sơ</strong> lúc {curClassReviews._thoiGianNopLai} — Đề nghị BCH kiểm tra lại minh chứng và bấm Chốt điểm.
                  </div>
                )}

                {/* THẺ TỔ CHỨC VÀ NHÂN SỰ CHI ĐOÀN ĐANG THẨM ĐỊNH */}
                  {(() => {
                    const org = getLiveClassOrg(reviewClassId);
                    const tyLe = org.siSo > 0 ? ((org.soDoanVien / org.siSo) * 100).toFixed(1) : 0;
                    return (
                      <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '12.5px' }}>
                          <div><strong>Sĩ số:</strong> {org.siSo} HS • <strong>Đoàn viên:</strong> {org.soDoanVien} ĐV ({tyLe}%) {parseFloat(tyLe) >= 80 ? '✓ Đạt chuẩn IV.3' : '⚠️ <80%'}</div>
                          <div>|</div>
                          <div><strong>Bí thư:</strong> {org.biThu} (📞 {org.sdtBiThu || 'Chưa có'})</div>
                          <div>|</div>
                          <div><strong>Phó BT:</strong> {org.phoBiThu || 'Chưa có'}</div>
                          <div>|</div>
                          <div><strong>UV BCH:</strong> {org.uyVienBCH || 'Chưa có'}</div>
                        </div>
                      </div>
                    );
                  })()}

                  <div style={{ overflowX: 'auto', maxHeight: '560px', overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px', background: '#fff' }}>
                      <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
                        <tr style={{ background: '#005baa', color: '#fff' }}>
                          <th style={{ padding: '10px 8px', width: '55px' }}>Mã</th>
                          <th style={{ padding: '10px 8px' }}>Tiêu chí</th>
                          <th style={{ padding: '10px 8px', width: '60px', textAlign: 'center' }}>Tối đa</th>
                          <th style={{ padding: '10px 8px', width: '70px', textAlign: 'center' }}>Tự chấm</th>
                          <th style={{ padding: '10px 8px', width: '210px' }}>Minh chứng chi đoàn</th>
                          <th style={{ padding: '10px 8px', width: '95px', textAlign: 'center' }}>Điểm thẩm định</th>
                          <th style={{ padding: '10px 8px', width: '180px' }}>Lý do cộng / trừ điểm</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DEFAULT_CRITERIA.map((c) => {
                          const targetClassScores = scores[reviewClassId] || {};
                          const classCriterion = targetClassScores[c.id];
                          const selfScoreVal = classCriterion !== undefined ? (typeof classCriterion === 'object' ? classCriterion.diem : classCriterion) : null;
                          const selfProofLink = classCriterion && typeof classCriterion === 'object' ? classCriterion.minhChung : null;

                          return (
                          <tr key={c.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '9px 8px', fontWeight: 'bold', color: '#005baa' }}>{c.ma}</td>
                            <td style={{ padding: '9px 8px' }}>
                              <div style={{ fontWeight: '600' }}>{c.ten}</div>
                              <div style={{ fontSize: '11px', color: '#64748b' }}>Phụ trách: {c.thamDinh}</div>
                              {(() => {
                                const selfRaw = scores?.[reviewClassId]?.[c.id]?.diem;
                                const selfNum = selfRaw !== undefined && selfRaw !== null && String(selfRaw).trim() !== '' ? parseFloat(selfRaw) : NaN;
                                if (isNaN(selfNum)) return null;
                                let sysNum = null;
                                if (c.ma === 'II.6' && getIi6AutoStats) {
                                  const ii6 = getIi6AutoStats(reviewClassId);
                                  if (ii6.hasData) sysNum = ii6.totalScore;
                                } else if (c.ma === 'IV.3') {
                                  const iv3 = getIv3AutoStats(reviewClassId);
                                  if (iv3.hasData) sysNum = iv3.score;
                                } else if (c.ma === 'VI.4') {
                                  sysNum = parseFloat(classClbStats?.[reviewClassId]?.score || 0) || 0;
                                } else if (c.ma === 'VI.5' && getVi5StreakStats) {
                                  sysNum = getVi5StreakStats(reviewClassId).streakScore;
                                } else if (c.ma === 'VI.6') {
                                  sysNum = Math.min(10.0, classActivityBonusStats?.[reviewClassId]?.totalBonus || 0);
                                }
                                if (sysNum === null || Math.abs(selfNum - sysNum) <= 0.05) return null;
                                return (
                                  <div style={{ marginTop: '4px', display: 'inline-block', background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d', padding: '2px 7px', borderRadius: '4px', fontSize: '10.5px', fontWeight: 'bold' }}>
                                    ⚠️ Chênh lệch đối sánh: Lớp tự chấm {selfNum}đ ≠ Hệ thống {sysNum.toFixed(1)}đ
                                  </div>
                                );
                              })()}
                              {c.ma === 'IV.3' && (() => {
                                const iv3 = getIv3AutoStats(reviewClassId);
                                if (!iv3.hasData) return null;
                                return (
                                  <div style={{ marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', background: iv3.isQualified ? '#dcfce7' : '#fef3c7', color: iv3.isQualified ? '#166534' : '#92400e', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                    <span>📊 DS lớp: {iv3.soDoanVien}/{iv3.siSo} ĐV ({iv3.pct.toFixed(1)}%) ➜ Gợi ý: {iv3.score.toFixed(1)}đ</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleReviewScoreChange(reviewClassId, c.id, 'diem', String(iv3.score));
                                        handleReviewScoreChange(reviewClassId, c.id, 'ghiChu', `✓ BCH nghiệm thu (DS Đoàn viên): ${iv3.soDoanVien}/${iv3.siSo} ĐV (${iv3.pct.toFixed(1)}% • Mốc ${iv3.tierLabel} ➜ +${iv3.score.toFixed(1)}đ)`);
                                      }}
                                      style={{ background: '#005baa', color: '#fff', border: 'none', padding: '2px 7px', borderRadius: '4px', fontSize: '10.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      ⚡ Áp dụng
                                    </button>
                                  </div>
                                );
                              })()}

                              {c.ma === 'II.6' && getIi6AutoStats && (() => {
                                const ii6 = getIi6AutoStats(reviewClassId);
                                if (!ii6.hasData) return null;
                                return (
                                  <div style={{ marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', background: '#eff6ff', color: '#1e40af', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                    <span>🛡️ Kỷ luật: {ii6.hasDiscipline ? `${ii6.avgDisc}đ➜${ii6.discScore}đ/3` : 'chưa chấm'} + Thứ 4 TB: {ii6.t4tbScore}đ/2 ➜ {ii6.totalScore}đ</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleReviewScoreChange(reviewClassId, c.id, 'diem', String(ii6.totalScore));
                                        handleReviewScoreChange(reviewClassId, c.id, 'ghiChu', `✓ BCH nghiệm thu (Tự động II.6): Kỷ luật ${ii6.discScore}đ + Thứ 4 TB ${ii6.t4tbScore}đ`);
                                      }}
                                      style={{ background: '#005baa', color: '#fff', border: 'none', padding: '2px 7px', borderRadius: '4px', fontSize: '10.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      ⚡ Áp dụng
                                    </button>
                                  </div>
                                );
                              })()}
                              {c.ma === 'VI.5' && getVi5StreakStats && (() => {
                                const vi5 = getVi5StreakStats(reviewClassId);
                                if (vi5.streakScore <= 0) return null;
                                return (
                                  <div style={{ marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', background: '#dcfce7', color: '#166534', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                    <span>🔥 {vi5.streakCount} đợt 4 tuần 100đ ({vi5.achievedRuns.join(', ')}) ➜ +{vi5.streakScore}đ</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleReviewScoreChange(reviewClassId, c.id, 'diem', String(vi5.streakScore));
                                        handleReviewScoreChange(reviewClassId, c.id, 'ghiChu', `✓ BCH nghiệm thu (VI.5 Nề nếp tuần): ${vi5.streakCount} đợt 4 tuần 100đ (+${vi5.streakScore}đ: ${vi5.achievedRuns.join(', ')})`);
                                      }}
                                      style={{ background: '#005baa', color: '#fff', border: 'none', padding: '2px 7px', borderRadius: '4px', fontSize: '10.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      ⚡ Áp dụng
                                    </button>
                                  </div>
                                );
                              })()}
                              {c.ma === 'VI.6' && (() => {
                                const actBonus = classActivityBonusStats?.[reviewClassId]?.totalBonus || 0;
                                if (actBonus <= 0) return null;
                                return (
                                  <div style={{ marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', background: '#fef3c7', color: '#92400e', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                    <span>🏆 Giải thưởng HĐ phong trào: +{actBonus.toFixed(1)}đ</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleReviewScoreChange(reviewClassId, c.id, 'diem', String(Math.min(10.0, actBonus)));
                                        handleReviewScoreChange(reviewClassId, c.id, 'ghiChu', `✓ BCH nghiệm thu (VI.6 Giải thưởng): +${actBonus.toFixed(1)}đ`);
                                      }}
                                      style={{ background: '#d97706', color: '#fff', border: 'none', padding: '2px 7px', borderRadius: '4px', fontSize: '10.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      ⚡ Áp dụng
                                    </button>
                                  </div>
                                );
                              })()}
                              {c.ma === 'VI.4' && classClbStats?.[reviewClassId] && parseFloat(classClbStats[reviewClassId].score || 0) > 0 && (() => {
                                const clbPt = parseFloat(classClbStats[reviewClassId].score);
                                const actCnt = classClbStats[reviewClassId].activeCount || 0;
                                return (
                                  <div style={{ marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', background: '#f0fdf4', color: '#166534', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                    <span>🎭 20 CLB: {actCnt} TV nòng cốt ➜ +{clbPt}đ</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleReviewScoreChange(reviewClassId, c.id, 'diem', String(clbPt));
                                        handleReviewScoreChange(reviewClassId, c.id, 'ghiChu', `✓ BCH nghiệm thu (20 CLB): ${actCnt} thành viên nòng cốt (+${clbPt.toFixed(1)}đ)`);
                                      }}
                                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '2px 7px', borderRadius: '4px', fontSize: '10.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      ⚡ Áp dụng
                                    </button>
                                  </div>
                                );
                              })()}
                            </td>
                            <td style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 'bold' }}>{c.diemMax}</td>
                            <td style={{ padding: '9px 8px', textAlign: 'center', color: selfScoreVal !== null ? '#0284c7' : '#94a3b8', fontWeight: 'bold' }}>
                              {selfScoreVal !== null ? selfScoreVal : '—'}
                            </td>
                            <td style={{ padding: '9px 8px' }}>
                              {selfProofLink ? (
                                <a href={selfProofLink} target="_blank" rel="noreferrer" style={{ color: '#0284c7', textDecoration: 'underline', fontSize: '12px', fontWeight: 'bold' }}>
                                  Xem link minh chứng ↗
                                </a>
                              ) : (
                                <span style={{ color: '#94a3b8', fontSize: '12px', fontStyle: 'italic' }}>
                                  Chưa đính kèm link
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '9px 8px', textAlign: 'center' }}>
                              <input id={`nct_reviewtab_diem_${c.id}`} name={`nct_reviewtab_diem_${c.id}`}
                                type="number"
                                step="0.1"
                                min="0"
                                max={c.diemMax}
                                placeholder={c.diemMax.toString()}
                                value={reviewScores[reviewClassId]?.[c.id]?.diem ?? ''}
                                onWheel={(e) => e.currentTarget.blur()}
                                onChange={(e) => handleReviewScoreChange(reviewClassId, c.id, 'diem', e.target.value)}
                                style={{ width: '65px', padding: '5px', textAlign: 'center', borderRadius: '4px', border: '1px solid #cbd5e1', fontWeight: 'bold' }}
                              />
                            </td>
                            <td style={{ padding: '9px 8px' }}>
                              <input id={`nct_reviewtab_note_${c.id}`} name={`nct_reviewtab_note_${c.id}`}
                                type="text"
                                placeholder="Nhập lý do trừ/cộng..."
                                value={reviewScores[reviewClassId]?.[c.id]?.ghiChu || ''}
                                onChange={(e) => handleReviewScoreChange(reviewClassId, c.id, 'ghiChu', e.target.value)}
                                style={{ width: '100%', padding: '5px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                              />
                            </td>
                          </tr>
                        );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ color: reviewSaveStatus?.includes('CHƯA') || reviewSaveStatus?.includes('↩️') ? '#b91c1c' : '#16a34a', fontWeight: 'bold', fontSize: '13.5px' }}>{reviewSaveStatus}</div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => openRejectModal(reviewClassId)}
                        style={{ background: '#fff', color: '#dc2626', border: '1.5px solid #dc2626', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13.5px', cursor: 'pointer' }}
                      >
                        ↩️ Không duyệt & Trả về làm lại
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveReview}
                        style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                      >
                        ✓ Chốt & Lưu Điểm Thẩm Định Cho Chi Đoàn {targetCls?.ten_lop} ➜
                      </button>
                    </div>
                  </div>
                  {/* Thanh lưu nhanh cố định khi cuộn Bàn Thẩm Định */}
                  <div style={{ position: 'sticky', bottom: '12px', zIndex: 40, marginTop: '14px', background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(6px)', border: '1.5px solid #005baa', borderRadius: '10px', padding: '9px 14px', boxShadow: '0 6px 20px rgba(0,91,170,0.16)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#005baa' }}>
                      Chi đoàn {targetCls?.ten_lop} • Thẩm định: <span style={{ color: '#16a34a', fontSize: '15px' }}>{sumRev.toFixed(1)}đ</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveReview}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '7px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      💾 Lưu Nhanh Điểm Thẩm Định
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Tiêu đề danh sách lớp + Nút Nhật ký / Phúc khảo / Thu gọn */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "10px" }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, color: "#005baa" }}>
                  DANH SÁCH CHI ĐOÀN PHỤ TRÁCH ({filteredClasses.length}/{assignedClasses.length} LỚP)
                </h3>
                <button
                  type="button"
                  onClick={() => setCollapseClassList(prev => !prev)}
                  style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '5px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  {collapseClassList ? '🔽 Mở rộng DS lớp' : '🔼 Thu gọn DS lớp'}
                </button>
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={handleSyncAllIv3FromStudents}
                  style={{ background: "#16a34a", color: "#fff", border: "none", padding: "7px 14px", borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
                  title="Tự động tính và chuyển điểm mục IV.3 theo 4 mốc: ≥80% (+4đ), 65–<80% (+3đ), 50–<65% (+2đ), 1–<50% (+1đ)"
                >
                  <span>⚡</span> Chuyển điểm IV.3 (DS ĐV)
                </button>
                <button
                  type="button"
                  onClick={handleSyncAllAutoCriteria}
                  style={{ background: "#7e22ce", color: "#fff", border: "none", padding: "7px 14px", borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
                  title="Tự động chuyển điểm cho 58 lớp các mục: II.6 (Kỷ luật + Thứ 4 tình bạn), IV.3 (Đoàn viên), VI.1a (Đảng +2đ), VI.2 (HS3T), VI.4 (CLB +0.25đ), VI.5 (Nề nếp tuần +1đ/lần), VI.6 (Giải thưởng)"
                >
                  <span>🔄</span> Đồng bộ toàn bộ điểm tự động
                </button>
                <button
                  type="button"
                  onClick={handleCleanupWrongBaseScores}
                  style={{ background: "#dc2626", color: "#fff", border: "none", padding: "7px 14px", borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
                  title="Quét và thu hồi triệt để các ô điểm đang bị gán nhầm (như I.2, I.3, I.4, I.6...) không thuộc hoạt động nào đã tổng kết"
                >
                  <span>🧹</span> Thu hồi điểm gán nhầm
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuditTargetClassId(reviewClassId);
                    setShowAuditModal(true);
                  }}
                  style={{ background: "#0284c7", color: "#fff", border: "none", padding: "7px 14px", borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
                >
                  <span>🕒</span> Nhật Ký Sửa Điểm ({auditLogs.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdminAppealModal(true)}
                  style={{ background: "#d97706", color: "#fff", border: "none", padding: "7px 14px", borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}
                >
                  <span>📬</span> Hộp Thư Phúc Khảo ({appealsList.filter(a => a.trangThai === "cho_xem_xet").length} chờ)
                </button>
              </div>
            </div>

            {!collapseClassList && (
              <>
                {/* Thanh tìm kiếm & lọc nhanh 58 lớp */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '12px', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <input
                    id="nct_reviewtab_search"
                    name="nct_reviewtab_search"
                    type="text"
                    placeholder="🔍 Tìm nhanh tên lớp (vd: 10A1) hoặc GVCN..."
                    value={reviewSearch}
                    onChange={(e) => setReviewSearch(e.target.value)}
                    style={{ flex: '1 1 200px', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  />
                  <select
                    id="nct_reviewtab_grade_filter"
                    name="nct_reviewtab_grade_filter"
                    value={reviewGradeFilter}
                    onChange={(e) => setReviewGradeFilter(e.target.value)}
                    style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', fontWeight: 'bold', background: '#fff' }}
                  >
                    <option value="all">Tất cả Khối</option>
                    <option value="10">Khối 10</option>
                    <option value="11">Khối 11</option>
                    <option value="12">Khối 12</option>
                  </select>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', label: `Tất cả (${assignedClasses.length})` },
                      { id: 'pending', label: `⏳ Chờ duyệt (${pendingCount})` },
                      { id: 'returned', label: `↩️ Trả về làm lại (${returnedCount})` },
                      { id: 'reviewed', label: `✓ Đã chấm (${reviewedCount})` },
                      { id: 'not_submitted', label: `⚠️ Chưa nộp (${notSubmittedCount})` }
                    ].map(f => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setReviewStatusFilter(f.id)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          background: reviewStatusFilter === f.id ? '#005baa' : '#e2e8f0',
                          color: reviewStatusFilter === f.id ? '#fff' : '#334155'
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bảng danh sách lớp có chiều cao giới hạn + tiêu đề cố định */}
                <div style={{ overflowX: 'auto', maxHeight: '360px', overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: '8px', marginBottom: '10px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
                    <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
                      <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                        <th style={{ padding: '10px', width: '85px' }}>Chi đoàn</th>
                        <th style={{ padding: '10px', width: '75px' }}>Khối</th>
                        <th style={{ padding: '10px' }}>Giáo viên chủ nhiệm</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Sĩ số / ĐV</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Tiến độ tự chấm</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Điểm tự chấm</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredClasses.length === 0 ? (
                        <tr>
                          <td colSpan="7" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                            Không tìm thấy Chi đoàn nào khớp với bộ lọc hiện tại.
                          </td>
                        </tr>
                      ) : filteredClasses.map(({ cls, tongDiemTuCham, coDiem, tongDiemThamDinh, daThamDinh, isReturned, isResubmitted, returnInfo, dangChamDo, baseRevCount, manualRevCount, activityRevCount }) => {
                        const isSelected = reviewClassId === cls.id;
                        const liveOrg = getLiveClassOrg(cls.id);
                        const tyLeDv = liveOrg.siSo > 0 ? ((liveOrg.soDoanVien / liveOrg.siSo) * 100).toFixed(0) : 0;

                        return (
                          <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0', background: isSelected ? '#eff6ff' : '#fff' }}>
                            <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>{cls.ten_lop}</td>
                            <td style={{ padding: '10px' }}>Khối {cls.khoi}</td>
                            <td style={{ padding: '10px' }}>{cls.gv}</td>
                            <td style={{ padding: '10px', textAlign: 'center', fontSize: '12.5px' }}>
                              {liveOrg.siSo > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                  <span style={{ fontWeight: '600', color: '#1e293b' }}>
                                    {liveOrg.siSo} HS • <span style={{ color: '#16a34a' }}>{liveOrg.soDoanVien} ĐV</span> ({tyLeDv}%)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenClassStudentsModal(cls.id)}
                                    style={{ background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}
                                    title="Xem danh sách học sinh & Đoàn viên cụ thể của lớp này"
                                  >
                                    👨‍🎓 DS HS & ĐV
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleOpenClassStudentsModal(cls.id)}
                                  style={{ background: '#f8fafc', color: '#64748b', border: '1px dashed #cbd5e1', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px' }}
                                >
                                  Chưa có DS
                                </button>
                              )}
                            </td>
                            <td style={{ padding: '10px', textAlign: 'center' }}>
                              {daThamDinh ? (
                                <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                                  ✅ Đã chốt thẩm định ({tongDiemThamDinh.toFixed(1)}đ)
                                </span>
                              ) : isReturned ? (
                                <div>
                                  <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', display: 'inline-block' }}>
                                    ↩️ Trả về làm lại
                                  </span>
                                  {returnInfo?._lyDoTraVe && (
                                    <div style={{ fontSize: '11px', color: '#991b1b', marginTop: '3px', maxWidth: '210px', marginInline: 'auto', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={returnInfo._lyDoTraVe}>
                                      {returnInfo._lyDoTraVe}
                                    </div>
                                  )}
                                </div>
                              ) : isResubmitted ? (
                                <span style={{ background: '#dbeafe', color: '#1d4ed8', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                                  🔄 Đã nộp lại (Chờ duyệt)
                                </span>
                              ) : dangChamDo ? (
                                <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                                  {manualRevCount > 0 ? `🔵 Đang chấm (${baseRevCount}/22)` : `🎪 Mới có điểm HĐ (${activityRevCount} mục)`}
                                </span>
                              ) : coDiem ? (
                                <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                                  Đã nộp tự chấm (Chờ duyệt)
                                </span>
                              ) : (
                                <span style={{ background: '#fef3c7', color: '#b45309', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                                  Chưa nộp tự đánh giá
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: coDiem ? '#005baa' : '#94a3b8' }}>
                              {coDiem ? `${tongDiemTuCham.toFixed(1)} đ` : '—'}
                            </td>
                            <td style={{ padding: '10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'inline-flex', gap: '5px', alignItems: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => openReviewForClass(cls.id)}
                                  style={{ 
                                    background: isSelected ? '#005baa' : '#f1f5f9', 
                                    color: isSelected ? '#fff' : '#005baa', 
                                    border: '1px solid #cbd5e1', 
                                    padding: '5px 10px', 
                                    borderRadius: '4px', 
                                    fontWeight: 'bold', 
                                    cursor: 'pointer',
                                    fontSize: '12px'
                                  }}
                                >
                                  {isSelected ? 'Đang chấm ▲' : (daThamDinh ? 'Sửa điểm ➜' : 'Chấm ➜')}
                                </button>
                                {!daThamDinh && (
                                  <button
                                    type="button"
                                    onClick={() => openRejectModal(cls.id)}
                                    title="Không duyệt và trả hồ sơ về cho Chi đoàn làm lại"
                                    style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5', padding: '5px 8px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
                                  >
                                    ↩️ Trả về
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* MODAL NHẬP LÝ DO KHÔNG DUYỆT & TRẢ VỀ CHI ĐOÀN */}
            {rejectModalClassId && (() => {
              const targetRejectCls = DEFAULT_CLASSES.find(c => c.id === rejectModalClassId);
              const quickReasons = [
                'Link minh chứng Google Drive chưa mở quyền xem công khai',
                'Thiếu link minh chứng hoặc giải trình ở nhiều tiêu chí',
                'Tự chấm điểm chưa đúng quy định, đề nghị rà soát lại',
                'Cần bổ sung danh sách Đoàn viên / thông tin BCH lớp trước khi duyệt'
              ];
              return (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
                  <div style={{ background: '#fff', borderRadius: '12px', maxWidth: '520px', width: '100%', padding: '22px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '14px' }}>
                      <h3 style={{ margin: 0, color: '#dc2626', fontSize: '17px' }}>
                        ↩️ Không duyệt & Trả hồ sơ Chi đoàn {targetRejectCls?.ten_lop}
                      </h3>
                      <button type="button" onClick={() => setRejectModalClassId(null)} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}>✕</button>
                    </div>
                    <form onSubmit={handleConfirmReject}>
                      <div style={{ fontSize: '12.5px', color: '#475569', marginBottom: '10px' }}>
                        Chọn nhanh lý do phổ biến hoặc nhập cụ thể bên dưới (Chi đoàn sẽ thấy ngay thông báo này khi đăng nhập):
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                        {quickReasons.map((qr, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setRejectReasonText(prev => prev ? `${prev}; ${qr}` : qr)}
                            style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', borderRadius: '6px', padding: '4px 8px', fontSize: '11.5px', cursor: 'pointer', textAlign: 'left' }}
                          >
                            + {qr}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={4}
                        required
                        placeholder="Nhập lý do cụ thể (ví dụ: Link Drive mục I.3 chưa mở quyền xem, thiếu minh chứng mục II.2)..."
                        value={rejectReasonText}
                        onChange={(e) => setRejectReasonText(e.target.value)}
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', marginBottom: '14px', fontFamily: 'inherit' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button type="button" onClick={() => setRejectModalClassId(null)} style={{ background: '#f1f5f9', color: '#334155', border: 'none', padding: '9px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                          Hủy
                        </button>
                        <button type="submit" disabled={isRejectSubmitting} style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                          {isRejectSubmitting ? 'Đang gửi...' : '↩️ Xác nhận Trả về lớp làm lại'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

    </>
  );
}
