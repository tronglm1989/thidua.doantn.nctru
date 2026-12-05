import { supabase } from '../lib/supabaseClient';

// Đồng bộ dữ liệu thi đua đa thiết bị lên Supabase (bảng du_lieu_he_thong)
// Phân mảnh theo từng lớp (scores_cls_X, review_cls_X, org_cls_X) để không ghi đè chéo
export const syncStateToSupabase = async (keyId, dataObj) => {
  try {
    const { error } = await supabase.from('du_lieu_he_thong').upsert({
      key_id: String(keyId),
      data: dataObj,
      updated_at: new Date().toISOString()
    }, { onConflict: 'key_id' });
    if (error) return { ok: false, error: error.message || 'Lỗi ghi dữ liệu Supabase' };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Không thể kết nối máy chủ Supabase' };
  }
};

export const syncDebouncedToSupabase = (keyId, dataObj, delayMs = 1200) => {
  try {
    if (typeof window !== 'undefined') {
      if (!window.__nctSyncTimers) window.__nctSyncTimers = {};
      if (window.__nctSyncTimers[keyId]) clearTimeout(window.__nctSyncTimers[keyId]);
      window.__nctSyncTimers[keyId] = setTimeout(() => {
        syncStateToSupabase(keyId, dataObj);
      }, delayMs);
    }
  } catch (err) {}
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
