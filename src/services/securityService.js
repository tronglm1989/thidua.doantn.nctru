// Dịch vụ bảo mật: Mã hóa mật khẩu SHA-256 phía client & quản lý phiên đăng nhập
const NCT_SALT = 'NCT_DOAN_2026_2027_SALT_';
const SESSION_KEY = 'nct_auth_session_2026_2027';

const fallbackHash = (str) => {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 'sha256:fb_' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
};

export const isHashedPassword = (val) => typeof val === 'string' && val.startsWith('sha256:');

export const hashPassword = async (plainText) => {
  const raw = String(plainText ?? '').trim();
  if (!raw) return '';
  if (isHashedPassword(raw)) return raw;
  try {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(NCT_SALT + raw);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      return `sha256:${hex}`;
    }
  } catch (e) {}
  return fallbackHash(NCT_SALT + raw);
};

export const verifyPassword = async (inputPlain, storedPass) => {
  const input = String(inputPlain ?? '').trim();
  const stored = String(storedPass ?? '').trim();
  if (!stored) return false;
  if (isHashedPassword(stored)) {
    const hashedInput = await hashPassword(input);
    return hashedInput === stored;
  }
  return input === stored;
};

export const createAuthSession = (role, actorId, actorName) => {
  try {
    const tokenObj = {
      role,
      actorId: String(actorId),
      actorName: actorName || '',
      issuedAt: Date.now()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(tokenObj));
    return tokenObj;
  } catch (e) {
    return null;
  }
};

export const clearAuthSession = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (e) {}
};

export const getAuthSession = () => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

export const SUPABASE_SECURITY_SQL = `-- BƯỚC 3: TĂNG CƯỜNG BẢO MẬT & PHÂN QUYỀN GHI DỮ LIỆU TRÊN SUPABASE
-- 1. Khóa quyền sửa/xóa trực tiếp bảng du_lieu_he_thong từ trình duyệt nếu không có khóa hợp lệ
-- (Lưu ý: Chỉ chạy khi trường đã hoàn tất chuyển sang xác thực Supabase Auth hoặc Edge Function)
ALTER TABLE du_lieu_he_thong ENABLE ROW LEVEL SECURITY;

-- 2. Tạo bảng lưu vết thao tác quan trọng ở phía máy chủ (chỉ cho phép INSERT, không cho sửa/xóa)
CREATE TABLE IF NOT EXISTS nhat_ky_bao_mat (
  id BIGSERIAL PRIMARY KEY,
  thoi_gian TIMESTAMPTZ DEFAULT NOW(),
  nguoi_thuc_hien TEXT NOT NULL,
  vai_tro TEXT NOT NULL,
  hanh_dong TEXT NOT NULL,
  chi_tiet JSONB
);
ALTER TABLE nhat_ky_bao_mat ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow insert security log" ON nhat_ky_bao_mat FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow read security log" ON nhat_ky_bao_mat FOR SELECT USING (true);`;


const LOGIN_ATTEMPT_KEY = 'nct_login_attempts_v1';
const MAX_LOGIN_FAILS = 5;
const LOCK_DURATION_MS = 60 * 1000; // Khóa tạm 60 giây

const readLoginAttempts = () => {
  try {
    const raw = localStorage.getItem(LOGIN_ATTEMPT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
};

const writeLoginAttempts = (map) => {
  try {
    localStorage.setItem(LOGIN_ATTEMPT_KEY, JSON.stringify(map));
  } catch (e) {}
};

export const checkLoginLock = (accountKey) => {
  const map = readLoginAttempts();
  const entry = map[String(accountKey)];
  if (!entry || !entry.lockedUntil) return { locked: false, remainingSec: 0 };
  const diff = entry.lockedUntil - Date.now();
  if (diff <= 0) {
    delete map[String(accountKey)];
    writeLoginAttempts(map);
    return { locked: false, remainingSec: 0 };
  }
  return { locked: true, remainingSec: Math.ceil(diff / 1000) };
};

export const recordLoginFailure = (accountKey) => {
  const key = String(accountKey);
  const map = readLoginAttempts();
  const prev = map[key] || { count: 0, lockedUntil: 0 };
  const nextCount = (prev.count || 0) + 1;
  if (nextCount >= MAX_LOGIN_FAILS) {
    const lockedUntil = Date.now() + LOCK_DURATION_MS;
    map[key] = { count: 0, lockedUntil };
    writeLoginAttempts(map);
    return { locked: true, remainingSec: Math.ceil(LOCK_DURATION_MS / 1000), attemptsLeft: 0 };
  }
  map[key] = { count: nextCount, lockedUntil: 0 };
  writeLoginAttempts(map);
  return { locked: false, remainingSec: 0, attemptsLeft: MAX_LOGIN_FAILS - nextCount };
};

export const clearLoginFailures = (accountKey) => {
  const map = readLoginAttempts();
  if (map[String(accountKey)]) {
    delete map[String(accountKey)];
    writeLoginAttempts(map);
  }
};

export const isWeakOrDefaultPassword = (plainPass, extraForbidden = []) => {
  const p = String(plainPass || '').trim();
  if (p.length < 6) return true;
  const lower = p.toLowerCase();
  const common = new Set([
    '123456', '1234567', '12345678', '123456789', '000000', '111111',
    'password', 'qwerty', 'nct2026', 'nct@2026', 'admin123',
    ...extraForbidden.filter(Boolean).map(x => String(x).trim().toLowerCase())
  ]);
  return common.has(lower);
};
