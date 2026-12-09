import { supabase } from '../lib/supabaseClient';

// Đồng bộ dữ liệu thi đua đa thiết bị lên Supabase (bảng du_lieu_he_thong & các bảng chuyên biệt v121)
// Phân mảnh theo từng lớp (scores_cls_X, review_cls_X, org_cls_X) để không ghi đè chéo
const pendingSyncMap = new Map();
const syncListeners = new Set();
let syncStats = {
  pendingCount: 0,
  isSyncing: false,
  lastSyncedAt: null,
  lastError: null
};

const notifySyncListeners = () => {
  const snapshot = { ...syncStats, pendingCount: pendingSyncMap.size };
  syncListeners.forEach(fn => {
    try { fn(snapshot); } catch (e) {}
  });
};

export const subscribeSyncStatus = (listener) => {
  syncListeners.add(listener);
  try { listener({ ...syncStats, pendingCount: pendingSyncMap.size }); } catch (e) {}
  return () => syncListeners.delete(listener);
};

export const hasPendingSyncKey = (keyId) => pendingSyncMap.has(String(keyId));

export const getPendingSyncCount = () => pendingSyncMap.size;

export const syncStateToSupabase = async (keyId, dataObj) => {
  const k = String(keyId);
  syncStats = { ...syncStats, isSyncing: true };
  notifySyncListeners();
  try {
    const { error } = await supabase.from('du_lieu_he_thong').upsert({
      key_id: k,
      data: dataObj,
      updated_at: new Date().toISOString()
    }, { onConflict: 'key_id' });
    if (error) {
      pendingSyncMap.set(k, dataObj);
      syncStats = { ...syncStats, isSyncing: false, lastError: error.message || 'Lỗi ghi dữ liệu CSDL' };
      notifySyncListeners();
      return { ok: false, error: error.message || 'Lỗi ghi dữ liệu CSDL' };
    }
    pendingSyncMap.delete(k);
    syncStats = {
      ...syncStats,
      isSyncing: false,
      lastSyncedAt: new Date().toLocaleTimeString('vi-VN'),
      lastError: null
    };
    notifySyncListeners();
    return { ok: true };
  } catch (err) {
    pendingSyncMap.set(k, dataObj);
    syncStats = { ...syncStats, isSyncing: false, lastError: err?.message || 'Không thể kết nối máy chủ CSDL' };
    notifySyncListeners();
    return { ok: false, error: err?.message || 'Không thể kết nối máy chủ CSDL' };
  }
};

export const syncDebouncedToSupabase = (keyId, dataObj, delayMs = 450) => {
  const k = String(keyId);
  try {
    pendingSyncMap.set(k, dataObj);
    notifySyncListeners();
    if (typeof window !== 'undefined') {
      if (!window.__nctSyncTimers) window.__nctSyncTimers = {};
      if (window.__nctSyncTimers[k]) clearTimeout(window.__nctSyncTimers[k]);
      window.__nctSyncTimers[k] = setTimeout(() => {
        delete window.__nctSyncTimers[k];
        const latestData = pendingSyncMap.has(k) ? pendingSyncMap.get(k) : dataObj;
        syncStateToSupabase(k, latestData);
      }, delayMs);
    }
  } catch (err) {}
};

// Đẩy ngay toàn bộ dữ liệu đang chờ lên Supabase (dùng khi người dùng thoát tab / tắt màn hình smartphone)
export const flushPendingSyncs = async () => {
  if (pendingSyncMap.size === 0) return { flushed: 0, failed: 0 };
  if (typeof window !== 'undefined' && window.__nctSyncTimers) {
    Object.keys(window.__nctSyncTimers).forEach(k => {
      clearTimeout(window.__nctSyncTimers[k]);
      delete window.__nctSyncTimers[k];
    });
  }
  const entries = Array.from(pendingSyncMap.entries());
  let flushed = 0;
  let failed = 0;
  for (const [k, dataObj] of entries) {
    const res = await syncStateToSupabase(k, dataObj);
    if (res?.ok) flushed++;
    else failed++;
  }
  return { flushed, failed };
};

// Tải dữ liệu mới nhất của 1 lớp cụ thể (Hồ sơ BCH, Tự chấm, Thẩm định) từ Supabase
export const fetchClassLiveData = async (classId) => {
  if (!classId) return null;
  const cid = String(classId);
  const keys = [`org_cls_${cid}`, `scores_cls_${cid}`, `review_cls_${cid}`];
  try {
    const { data, error } = await supabase
      .from('du_lieu_he_thong')
      .select('key_id, data')
      .in('key_id', keys);
    if (error || !Array.isArray(data)) return null;
    const result = { org: null, scores: null, review: null };
    data.forEach(row => {
      if (row.key_id === `org_cls_${cid}`) result.org = row.data;
      else if (row.key_id === `scores_cls_${cid}`) result.scores = row.data;
      else if (row.key_id === `review_cls_${cid}`) result.review = row.data;
    });
    return result;
  } catch (err) {
    return null;
  }
};

// ============================================================================
// v121: TẢI PHÂN TRANG CHỐNG CẮT TRẦN 1.000 DÒNG & ĐỒNG BỘ 4 BẢNG CHUYÊN BIỆT
// ============================================================================
export const fetchTablePaginated = async (tableName, selectCols = '*', filters = {}, orderCol = null, ascending = false) => {
  const allRows = [];
  const pageSize = 1000;
  let fromIdx = 0;
  try {
    while (true) {
      let query = supabase.from(tableName).select(selectCols).range(fromIdx, fromIdx + pageSize - 1);
      Object.entries(filters || {}).forEach(([col, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          query = query.eq(col, val);
        }
      });
      if (orderCol) {
        query = query.order(orderCol, { ascending });
      }
      const { data, error } = await query;
      if (error || !Array.isArray(data) || data.length === 0) break;
      allRows.push(...data);
      if (data.length < pageSize) break;
      fromIdx += pageSize;
      if (fromIdx > 25000) break;
    }
  } catch (e) {}
  return allRows;
};

// 1. Lịch sinh hoạt CLB (bảng lich_sinh_hoat_clb)
export const upsertClubSessionToDb = async (sess, defaultYear = '2026-2027') => {
  if (!sess || !sess.id) return { ok: false };
  try {
    const row = {
      id: Number(sess.id),
      nam_hoc: sess.namHoc || defaultYear,
      clb_id: Number(sess.clbId) || 1,
      tuan_thu: sess.tuanThu || '',
      ngay: sess.ngay || '',
      gio: sess.gio || '',
      loai_lich: sess.loaiLich || 'sinh_hoat',
      nhap_bo_sung: Boolean(sess.nhapBoSung),
      trang_thai: sess.trangThai || 'cho_duyet',
      chi_tiet: sess,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabase.from('lich_sinh_hoat_clb').upsert(row, { onConflict: 'id' });
    return { ok: !error, error: error?.message };
  } catch (e) {
    return { ok: false, error: e?.message };
  }
};

export const deleteClubSessionFromDb = async (sessId) => {
  if (!sessId) return { ok: false };
  try {
    const { error } = await supabase.from('lich_sinh_hoat_clb').delete().eq('id', Number(sessId));
    return { ok: !error };
  } catch (e) {
    return { ok: false };
  }
};

// 2. Ý kiến Đối thoại & Phản ánh thường xuyên 24/7 (bảng y_kien_doi_thoai)
export const upsertDialogueToDb = async (item, defaultYear = '2026-2027') => {
  if (!item || !item.id) return { ok: false };
  try {
    const row = {
      id: Number(item.id),
      nam_hoc: item.namHoc || defaultYear,
      dot: item.dot || 'thuong_xuyen',
      chu_de: item.chuDe || '',
      lop_id: item.lopId ? Number(item.lopId) : null,
      ten_lop: item.lopTen || 'Toàn trường',
      khoi: item.khoi ? Number(item.khoi) : 10,
      trang_thai: item.trangThai || 'cho_tiep_nhan',
      pham_vi_phan_hoi: item.phamViPhanHoi || 'cho_duyet',
      chi_tiet: item,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabase.from('y_kien_doi_thoai').upsert(row, { onConflict: 'id' });
    return { ok: !error, error: error?.message };
  } catch (e) {
    return { ok: false, error: e?.message };
  }
};

// 3. Đơn Phúc Khảo điểm (bảng don_phuc_khao)
export const upsertAppealToDb = async (item, defaultYear = '2026-2027') => {
  if (!item || !item.id) return { ok: false };
  try {
    const row = {
      id: Number(item.id),
      nam_hoc: item.namHoc || defaultYear,
      lop_id: Number(item.lopId) || 0,
      ten_lop: item.tenLop || '',
      tieu_chi_ma: item.tieuChiMa || '',
      trang_thai: item.trangThai || 'cho_xem_xet',
      chi_tiet: item,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabase.from('don_phuc_khao').upsert(row, { onConflict: 'id' });
    return { ok: !error, error: error?.message };
  } catch (e) {
    return { ok: false, error: e?.message };
  }
};

// 4. Nhật ký lưu vết chỉnh sửa điểm (bảng nhat_ky_tham_dinh — thêm mới từng dòng, không ghi đè)
export const insertAuditLogToDb = async (entry, defaultYear = '2026-2027') => {
  if (!entry || !entry.id) return { ok: false };
  try {
    const row = {
      id: Number(entry.id),
      nam_hoc: entry.namHoc || defaultYear,
      lop_id: entry.lopId ? Number(entry.lopId) : null,
      ten_lop: entry.tenLop || '',
      tieu_chi_ma: entry.tieuChiMa || '',
      nguoi_thuc_hien: entry.nguoiThucHien || '',
      chi_tiet: entry
    };
    const { error } = await supabase.from('nhat_ky_tham_dinh').upsert(row, { onConflict: 'id' });
    return { ok: !error, error: error?.message };
  } catch (e) {
    return { ok: false, error: e?.message };
  }
};

// ============================================================================
// v121-fix23: BẢNG RIÊNG ĐIỂM DANH QR (diem_danh_qr) CHỊU TẢI CAO ĐỒNG THỜI
// ============================================================================
export const QR_ATTENDANCE_SQL = `-- Tạo bảng riêng lưu từng lượt điểm danh QR (chịu tải hàng nghìn người quét cùng lúc)
CREATE TABLE IF NOT EXISTS diem_danh_qr (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  nam_hoc TEXT DEFAULT '2026-2027',
  lop_id INTEGER,
  ten_lop TEXT,
  clb_id INTEGER,
  bch_username TEXT,
  nhom_doi_tuong TEXT,
  ho_ten TEXT NOT NULL,
  chuc_vu TEXT,
  student_id TEXT,
  trang_thai TEXT DEFAULT 'dung_gio',
  thoi_gian_vao TIMESTAMPTZ DEFAULT NOW(),
  thoi_gian_ra TIMESTAMPTZ,
  hinh_thuc TEXT DEFAULT 'qr_scan',
  chi_tiet JSONB
);
CREATE INDEX IF NOT EXISTS idx_diem_danh_qr_session ON diem_danh_qr(session_id);
ALTER TABLE diem_danh_qr ENABLE ROW LEVEL SECURITY;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'diem_danh_qr' AND policyname = 'Allow public read diem_danh_qr') THEN
    CREATE POLICY "Allow public read diem_danh_qr" ON diem_danh_qr FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'diem_danh_qr' AND policyname = 'Allow public insert diem_danh_qr') THEN
    CREATE POLICY "Allow public insert diem_danh_qr" ON diem_danh_qr FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'diem_danh_qr' AND policyname = 'Allow public update diem_danh_qr') THEN
    CREATE POLICY "Allow public update diem_danh_qr" ON diem_danh_qr FOR UPDATE USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'diem_danh_qr' AND policyname = 'Allow public delete diem_danh_qr') THEN
    CREATE POLICY "Allow public delete diem_danh_qr" ON diem_danh_qr FOR DELETE USING (true);
  END IF;
END $$;`;

export const checkQrTableReady = async () => {
  try {
    const { error } = await supabase.from('diem_danh_qr').select('id').limit(1);
    return !error;
  } catch (e) {
    return false;
  }
};

export const mapQrRowFromDb = (row) => {
  const extra = (row.chi_tiet && typeof row.chi_tiet === 'object') ? row.chi_tiet : {};
  return {
    ...extra,
    id: row.id,
    sessionId: row.session_id,
    namHoc: row.nam_hoc || extra.namHoc || '2026-2027',
    lopId: row.lop_id ?? extra.lopId ?? null,
    tenLop: row.ten_lop || extra.tenLop || '',
    clbId: row.clb_id ?? extra.clbId ?? null,
    bchUsername: row.bch_username || extra.bchUsername || null,
    nhomDoiTuong: row.nhom_doi_tuong || extra.nhomDoiTuong || 'chidoan',
    hoTen: row.ho_ten || extra.hoTen || '',
    chucVu: row.chuc_vu || extra.chucVu || '',
    studentId: row.student_id || extra.studentId || null,
    trangThai: row.trang_thai || extra.trangThai || 'dung_gio',
    thoiGianVao: row.thoi_gian_vao || extra.thoiGianVao || null,
    thoiGianRa: row.thoi_gian_ra || extra.thoiGianRa || null,
    hinhThuc: row.hinh_thuc || extra.hinhThuc || 'qr_scan'
  };
};

export const upsertQrRecordToDb = async (rec, defaultYear = '2026-2027') => {
  if (!rec || !rec.id) return { ok: false, missingTable: false };
  try {
    const row = {
      id: String(rec.id),
      session_id: String(rec.sessionId || ''),
      nam_hoc: rec.namHoc || defaultYear,
      lop_id: rec.lopId ? Number(rec.lopId) : null,
      ten_lop: rec.tenLop || '',
      clb_id: rec.clbId ? Number(rec.clbId) : null,
      bch_username: rec.bchUsername || null,
      nhom_doi_tuong: rec.nhomDoiTuong || 'chidoan',
      ho_ten: rec.hoTen || '',
      chuc_vu: rec.chucVu || '',
      student_id: rec.studentId ? String(rec.studentId) : null,
      trang_thai: rec.trangThai || 'dung_gio',
      thoi_gian_vao: rec.thoiGianVao || new Date().toISOString(),
      thoi_gian_ra: rec.thoiGianRa || null,
      hinh_thuc: rec.hinhThuc || 'qr_scan',
      chi_tiet: rec
    };
    const { error } = await supabase.from('diem_danh_qr').upsert(row, { onConflict: 'id' });
    if (error) {
      const msg = String(error.message || '').toLowerCase();
      const missingTable = msg.includes('does not exist') || msg.includes('schema cache') || error.code === '42P01' || error.code === 'PGRST205';
      return { ok: false, missingTable, error: error.message };
    }
    return { ok: true, missingTable: false };
  } catch (e) {
    return { ok: false, missingTable: false, error: e?.message };
  }
};

export const deleteQrRecordFromDb = async (recId) => {
  if (!recId) return { ok: false };
  try {
    const { error } = await supabase.from('diem_danh_qr').delete().eq('id', String(recId));
    return { ok: !error };
  } catch (e) {
    return { ok: false };
  }
};

export const deleteQrSessionRecordsFromDb = async (sessId) => {
  if (!sessId) return { ok: false };
  try {
    const { error } = await supabase.from('diem_danh_qr').delete().eq('session_id', String(sessId));
    return { ok: !error };
  } catch (e) {
    return { ok: false };
  }
};
