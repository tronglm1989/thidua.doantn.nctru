import { supabase } from '../lib/supabaseClient';

// Đồng bộ dữ liệu thi đua đa thiết bị lên Supabase (bảng du_lieu_he_thong)
// Phân mảnh theo từng lớp (scores_cls_X, review_cls_X, org_cls_X) để không ghi đè chéo
export const syncStateToSupabase = async (keyId, dataObj) => {
  try {
    await supabase.from('du_lieu_he_thong').upsert({
      key_id: String(keyId),
      data: dataObj,
      updated_at: new Date().toISOString()
    });
  } catch (err) {}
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
