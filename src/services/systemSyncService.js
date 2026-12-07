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
