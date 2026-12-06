import { supabase } from '../lib/supabaseClient';

// Đồng bộ dữ liệu thi đua đa thiết bị lên Supabase (bảng du_lieu_he_thong)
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
      syncStats = { ...syncStats, isSyncing: false, lastError: error.message || 'Lỗi ghi dữ liệu Supabase' };
      notifySyncListeners();
      return { ok: false, error: error.message || 'Lỗi ghi dữ liệu Supabase' };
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
    syncStats = { ...syncStats, isSyncing: false, lastError: err?.message || 'Không thể kết nối máy chủ Supabase' };
    notifySyncListeners();
    return { ok: false, error: err?.message || 'Không thể kết nối máy chủ Supabase' };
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
