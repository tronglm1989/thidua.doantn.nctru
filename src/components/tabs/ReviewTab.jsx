import React from 'react';
import { DEFAULT_CLASSES } from '../../data/classesAndBch';
import { DEFAULT_CRITERIA } from '../../data/criteriaAndYears';

export default function ReviewTab({ ctx }) {
  const {
    activeTab, appealsList, assignedClasses, auditLogs, bchProfile, classOrgData, currentClass, getLiveClassOrg, handleOpenClassOrgModal, handleOpenClassStudentsModal, handleReviewScoreChange, handleSaveReview, reviewClassId, reviewSaveStatus, reviewScores, scores, setAuditTargetClassId, setReviewClassId, setShowAdminAppealModal, setShowAuditModal, userRole
  } = ctx;

  return (
    <>
        {activeTab === 'review' && userRole === 'admin' && (
          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            
            {/* Banner thông tin phân công */}
            <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '10px', padding: '18px 20px', marginBottom: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#166534', fontWeight: 'bold', textTransform: 'uppercase' }}>Cán bộ phụ trách thẩm định:</div>
                <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#15803d', marginTop: '2px' }}>
                  {bchProfile?.hoTen} — <span style={{ fontSize: '16px', fontWeight: 'normal' }}>{bchProfile?.chucVu}</span>
                </div>
                <div style={{ fontSize: '14px', color: '#166534', marginTop: '6px' }}>
                  <strong>Nhiệm vụ:</strong> {bchProfile?.moTa}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: '#166534' }}>Số lớp thuộc thẩm quyền:</div>
                <div style={{ fontSize: '26px', fontWeight: 'bold', color: '#15803d' }}>
                  {assignedClasses.length} <span style={{ fontSize: '14px' }}>/ 58 lớp</span>
                </div>
              </div>
            </div>

            {/* Danh sách lớp phụ trách */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "10px" }}>
              <h3 style={{ margin: 0, color: "#005baa" }}>
                DANH SÁCH CHI ĐOÀN ĐƯỢC PHÂN CÔNG PHỤ TRÁCH ({assignedClasses.length} LỚP)
              </h3>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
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

            <div style={{ overflowX: 'auto', marginBottom: '25px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                    <th style={{ padding: '12px 10px', width: '90px' }}>Chi đoàn</th>
                    <th style={{ padding: '12px 10px', width: '80px' }}>Khối</th>
                    <th style={{ padding: '12px 10px' }}>Giáo viên chủ nhiệm</th>
                    <th style={{ padding: '12px 10px', textAlign: 'center' }}>Sĩ số / ĐV</th>
                    <th style={{ padding: '12px 10px', textAlign: 'center' }}>Tiến độ tự chấm</th>
                    <th style={{ padding: '12px 10px', textAlign: 'center' }}>Điểm tự chấm</th>
                    <th style={{ padding: '12px 10px', textAlign: 'center' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {assignedClasses.map((cls) => {
                    const isSelected = reviewClassId === cls.id;
                    // Kiểm tra dữ liệu tự chấm thực tế của lớp
                    const classScoresObj = scores[cls.id] || (currentClass && currentClass.id === cls.id ? scores : null);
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

                    // Kiểm tra xem đã có thẩm định chưa
                    const curClassReviews = reviewScores[cls.id] || {};
                    let tongDiemThamDinh = 0;
                    let daThamDinh = false;
                    Object.keys(curClassReviews).forEach(k => {
                      const entry = curClassReviews[k];
                      if (entry && !isNaN(parseFloat(entry.diem))) {
                        tongDiemThamDinh += parseFloat(entry.diem);
                        daThamDinh = true;
                      }
                    });

                    const liveOrg = getLiveClassOrg(cls.id);
                    const tyLeDv = liveOrg.siSo > 0 ? ((liveOrg.soDoanVien / liveOrg.siSo) * 100).toFixed(0) : 0;

                    return (
                      <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0', background: isSelected ? '#eff6ff' : 'transparent' }}>
                        <td style={{ padding: '12px 10px', fontWeight: 'bold', color: '#005baa' }}>{cls.ten_lop}</td>
                        <td style={{ padding: '12px 10px' }}>Khối {cls.khoi}</td>
                        <td style={{ padding: '12px 10px' }}>{cls.gv}</td>
                        <td style={{ padding: '12px 10px', textAlign: 'center', fontSize: '12.5px' }}>
                          {liveOrg.siSo > 0 ? (
                            <span style={{ fontWeight: '600', color: '#1e293b' }}>
                              {liveOrg.siSo} HS • <span style={{ color: '#16a34a' }}>{liveOrg.soDoanVien} ĐV</span> ({tyLeDv}%)
                            </span>
                          ) : (
                            <span style={{ color: '#94a3b8', fontSize: '11.5px' }}>Chưa có DS</span>
                          )}
                        </td>
                        <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                          {daThamDinh ? (
                            <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                              ✓ Đã thẩm định ({tongDiemThamDinh.toFixed(1)}đ)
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
                        <td style={{ padding: '12px 10px', textAlign: 'center', fontWeight: 'bold', color: coDiem ? '#005baa' : '#94a3b8' }}>
                          {coDiem ? `${tongDiemTuCham.toFixed(1)} đ` : '—'}
                        </td>
                        <td style={{ padding: '12px 10px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => handleOpenClassStudentsModal(cls.id)}
                            style={{ background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac', padding: '6px 10px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px', marginRight: '6px' }}
                            title="Xem danh sách học sinh & Đoàn viên cụ thể của lớp này"
                          >
                            👨‍🎓 DS HS & ĐV
                          </button>
                          <button
                            onClick={() => setReviewClassId(cls.id)}
                            style={{ 
                              background: isSelected ? '#005baa' : '#f1f5f9', 
                              color: isSelected ? '#fff' : '#005baa', 
                              border: '1px solid #cbd5e1', 
                              padding: '6px 14px', 
                              borderRadius: '4px', 
                              fontWeight: 'bold', 
                              cursor: 'pointer',
                              fontSize: '13px'
                            }}
                          >
                            {isSelected ? 'Đang thẩm định ▼' : (daThamDinh ? 'Sửa điểm thẩm định ➜' : 'Chấm thẩm định ➜')}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Khung chấm thẩm định chi tiết khi chọn 1 lớp */}
            {reviewClassId && (
              <div style={{ border: '2px solid #005baa', borderRadius: '10px', padding: '20px', marginTop: '20px', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ margin: 0, color: '#005baa' }}>
                      BÀN THẨM ĐỊNH MINH CHỨNG: CHI ĐOÀN {DEFAULT_CLASSES.find(c => c.id === reviewClassId)?.ten_lop}
                    </h3>
                    <div style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>
                      Cán bộ thẩm định: <strong>{bchProfile?.hoTen}</strong> ({bchProfile?.chucVu})
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenClassStudentsModal(reviewClassId)}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                    >
                      👨‍🎓 Xem DS Học Sinh & Đoàn Viên
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenClassOrgModal(reviewClassId)}
                      style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                    >
                      ✏️ Cập nhật BCH lớp
                    </button>
                    <button onClick={() => setReviewClassId(null)} style={{ background: '#e2e8f0', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>
                      Đóng bàn chấm ✕
                    </button>
                  </div>
                </div>

                {/* THẺ TỔ CHỨC VÀ NHÂN SỰ CHI ĐOÀN ĐANG THẨM ĐỊNH */}
                {(() => {
                  const org = getLiveClassOrg(reviewClassId);
                  const tyLe = org.siSo > 0 ? ((org.soDoanVien / org.siSo) * 100).toFixed(1) : 0;
                  return (
                    <div style={{ background: '#fff', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '12.5px' }}>
                        <div><strong>Sĩ số:</strong> {org.siSo} HS • <strong>Đoàn viên:</strong> {org.soDoanVien} ĐV ({tyLe}%) {parseFloat(tyLe) >= 80 ? '✓ Đạt chuẩn IV.3' : '⚠️ <80%'}</div>
                        <div>|</div>
                        <div><strong>Bí thư:</strong> {org.biThu} (📞 {org.sdtBiThu || 'Chưa có'})</div>
                        <div>|</div>
                        <div><strong>Phó Bí thư:</strong> {org.phoBiThu || 'Chưa có'} (📞 {org.sdtPhoBiThu || '—'})</div>
                        <div>|</div>
                        <div><strong>UV BCH:</strong> {org.uyVienBCH || 'Chưa có'} (📞 {org.sdtUyVien || '—'})</div>
                      </div>
                    </div>
                  );
                })()}

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px', background: '#fff', borderRadius: '8px', overflow: 'hidden' }}>
                    <thead>
                      <tr style={{ background: '#005baa', color: '#fff' }}>
                        <th style={{ padding: '10px 8px', width: '55px' }}>Mã</th>
                        <th style={{ padding: '10px 8px' }}>Tiêu chí</th>
                        <th style={{ padding: '10px 8px', width: '60px', textAlign: 'center' }}>Tối đa</th>
                        <th style={{ padding: '10px 8px', width: '70px', textAlign: 'center' }}>Tự chấm</th>
                        <th style={{ padding: '10px 8px', width: '220px' }}>Minh chứng chi đoàn</th>
                        <th style={{ padding: '10px 8px', width: '90px', textAlign: 'center' }}>Điểm thẩm định</th>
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
                          <td style={{ padding: '10px 8px', fontWeight: 'bold', color: '#005baa' }}>{c.ma}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <div style={{ fontWeight: '600' }}>{c.ten}</div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>Phụ trách: {c.thamDinh}</div>
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 'bold' }}>{c.diemMax}</td>
                          <td style={{ padding: '10px 8px', textAlign: 'center', color: selfScoreVal !== null ? '#0284c7' : '#94a3b8', fontWeight: 'bold' }}>
                            {selfScoreVal !== null ? selfScoreVal : '—'}
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            {selfProofLink ? (
                              <a href={selfProofLink} target="_blank" rel="noreferrer" style={{ color: '#0284c7', textDecoration: 'underline', fontSize: '12px', fontWeight: 'bold' }}>
                                Xem link minh chứng chi đoàn ↗
                              </a>
                            ) : (
                              <span style={{ color: '#94a3b8', fontSize: '12px', fontStyle: 'italic' }}>
                                Chưa đính kèm link minh chứng
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '10px 8px', textAlign: 'center' }}>
                            <input id="nct_reviewtab_input_1" name="nct_reviewtab_input_1"
                              type="number"
                              step="0.1"
                              min="0"
                              max={c.diemMax}
                              placeholder={c.diemMax.toString()}
                              value={reviewScores[reviewClassId]?.[c.id]?.diem || ''}
                              onChange={(e) => handleReviewScoreChange(reviewClassId, c.id, 'diem', e.target.value)}
                              style={{ width: '65px', padding: '5px', textAlign: 'center', borderRadius: '4px', border: '1px solid #cbd5e1', fontWeight: 'bold' }}
                            />
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <input id="nct_reviewtab_input_2" name="nct_reviewtab_input_2"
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

                <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ color: '#16a34a', fontWeight: 'bold' }}>{reviewSaveStatus}</div>
                  <button
                    onClick={handleSaveReview}
                    style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}
                  >
                    ✓ Chốt & Lưu Điểm Thẩm Định Cho Chi Đoàn ➜
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 02: BẢNG TỰ ĐÁNH GIÁ 28 TIÊU CHÍ */}
        

    </>
  );
}
