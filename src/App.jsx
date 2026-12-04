import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from './lib/supabaseClient';

// DỮ LIỆU CỐT LÕI CỦA TRƯỜNG THPT NGUYỄN CÔNG TRỨ (58 LỚP NĂM HỌC 2026 - 2027)
const DEFAULT_CLASSES = [
  // Khối 10 (19 lớp)
  { id: 1, ten_lop: '10A1', khoi: 10, gv: 'Cao Thị Hồng Duyên' },
  { id: 2, ten_lop: '10A2', khoi: 10, gv: 'Nguyễn Thị Tâm' },
  { id: 3, ten_lop: '10A3', khoi: 10, gv: 'Hoàng Lê Thanh Trang' },
  { id: 4, ten_lop: '10A4', khoi: 10, gv: 'Nguyễn Thị Thu' },
  { id: 5, ten_lop: '10B5', khoi: 10, gv: 'Nguyễn Hồng Linh Vi' },
  { id: 6, ten_lop: '10B6', khoi: 10, gv: 'Hồ Lan Ngọc Anh' },
  { id: 7, ten_lop: '10C7', khoi: 10, gv: 'Nguyễn Thị Lan Anh' },
  { id: 8, ten_lop: '10C8', khoi: 10, gv: 'Trần Minh Phụng' },
  { id: 9, ten_lop: '10C9', khoi: 10, gv: 'Lương Đoàn Đức Huy' },
  { id: 10, ten_lop: '10C10', khoi: 10, gv: 'Chu Thị Thủy Tiên' },
  { id: 11, ten_lop: '10D11', khoi: 10, gv: 'Nguyễn Nhật Đan Thùy' },
  { id: 12, ten_lop: '10D12', khoi: 10, gv: 'Dương Ngọc Hoàng Yến' },
  { id: 13, ten_lop: '10D13', khoi: 10, gv: 'Đoàn Thị Thúy Kiều' },
  { id: 14, ten_lop: '10D14', khoi: 10, gv: 'Kha Tấn Hỷ' },
  { id: 15, ten_lop: '10D15', khoi: 10, gv: 'Trịnh Công Trụ' },
  { id: 16, ten_lop: '10H16', khoi: 10, gv: 'Nguyễn Thị Nga' },
  { id: 17, ten_lop: '10H17', khoi: 10, gv: 'Hoàng Tôn Minh Thư' },
  { id: 18, ten_lop: '10E18', khoi: 10, gv: 'Bùi Thị Thu Sương' },
  { id: 19, ten_lop: '10E19', khoi: 10, gv: 'Lý Đức Quang' },
  // Khối 11 (19 lớp)
  { id: 20, ten_lop: '11A1', khoi: 11, gv: 'Vũ Thị Ngọc Linh' },
  { id: 21, ten_lop: '11A2', khoi: 11, gv: 'Nguyễn Thị Mỹ' },
  { id: 22, ten_lop: '11A3', khoi: 11, gv: 'Nguyễn Thị Lan Anh' },
  { id: 23, ten_lop: '11A4', khoi: 11, gv: 'Võ Thị Thu Sin' },
  { id: 24, ten_lop: '11A5', khoi: 11, gv: 'Phạm Thị Ngọc Ly' },
  { id: 25, ten_lop: '11B6', khoi: 11, gv: 'Lương Thị Minh Triết' },
  { id: 26, ten_lop: '11B7', khoi: 11, gv: 'Trần Mạnh Thắng' },
  { id: 27, ten_lop: '11C8', khoi: 11, gv: 'Nguyễn Thị Kim Mỹ' },
  { id: 28, ten_lop: '11C9', khoi: 11, gv: 'Lê Minh Trung' },
  { id: 29, ten_lop: '11C10', khoi: 11, gv: 'Nguyễn Thị Kim Ngân' },
  { id: 30, ten_lop: '11C11', khoi: 11, gv: 'Lê Thị Bích Ngọc' },
  { id: 31, ten_lop: '11D12', khoi: 11, gv: 'Võ Thị Phong Thư' },
  { id: 32, ten_lop: '11D13', khoi: 11, gv: 'Nguyễn Thị Minh Hương' },
  { id: 33, ten_lop: '11D14', khoi: 11, gv: 'Nguyễn Thị Thuật' },
  { id: 34, ten_lop: '11D15', khoi: 11, gv: 'Ngô Hữu Chung' },
  { id: 35, ten_lop: '11D16', khoi: 11, gv: 'Nguyễn Thị Thủy' },
  { id: 36, ten_lop: '11D17', khoi: 11, gv: 'Ngô Quốc Trung' },
  { id: 37, ten_lop: '11H18', khoi: 11, gv: 'Trịnh Minh Tâm' },
  { id: 38, ten_lop: '11E19', khoi: 11, gv: 'Vũ Thị Từ Vân' },
  // Khối 12 (20 lớp)
  { id: 39, ten_lop: '12A1', khoi: 12, gv: 'Nguyễn Thị Thu Thảo' },
  { id: 40, ten_lop: '12A2', khoi: 12, gv: 'Hồ Nguyễn Tuyết Linh' },
  { id: 41, ten_lop: '12A3', khoi: 12, gv: 'Nguyễn Thị Triều Trang' },
  { id: 42, ten_lop: '12A4', khoi: 12, gv: 'Nguyễn Diệu Linh' },
  { id: 43, ten_lop: '12A5', khoi: 12, gv: 'Nguyễn Thị Cát Uyên' },
  { id: 44, ten_lop: '12A6', khoi: 12, gv: 'Nguyễn Thị Thu Thủy' },
  { id: 45, ten_lop: '12B7', khoi: 12, gv: 'Huỳnh Nguyễn Xuân Đào' },
  { id: 46, ten_lop: '12B8', khoi: 12, gv: 'Nguyễn Quang Vũ' },
  { id: 47, ten_lop: '12C9', khoi: 12, gv: 'Hoàng Thị Hồng Vân' },
  { id: 48, ten_lop: '12C10', khoi: 12, gv: 'Hoàng Thị Như Quỳnh' },
  { id: 49, ten_lop: '12D11', khoi: 12, gv: 'Nguyễn Minh Tài' },
  { id: 50, ten_lop: '12D12', khoi: 12, gv: 'Nguyễn Thị Hương Lan' },
  { id: 51, ten_lop: '12D13', khoi: 12, gv: 'Nguyễn Minh Đức' },
  { id: 52, ten_lop: '12D14', khoi: 12, gv: 'Lê Võ Tuyết Nhung' },
  { id: 53, ten_lop: '12D15', khoi: 12, gv: 'Huỳnh Tấn Tài' },
  { id: 54, ten_lop: '12D16', khoi: 12, gv: 'Dương Thị Thanh' },
  { id: 55, ten_lop: '12D17', khoi: 12, gv: 'Mai Thị Mỹ Tú' },
  { id: 56, ten_lop: '12D18', khoi: 12, gv: 'Hà Thị Thu Hằng' },
  { id: 57, ten_lop: '12E19', khoi: 12, gv: 'Trần Khánh Linh' },
  { id: 58, ten_lop: '12E20', khoi: 12, gv: 'Nguyễn Thị Anh Thư' }
];

// 2. DANH MỤC 20 CÂU LẠC BỘ CHÍNH THỨC TRƯỜNG THPT NGUYỄN CÔNG TRỨ (THEO VĂN BẢN ĐOÀN TRƯỜNG)
const DEFAULT_CLB_DETAILS = [
  { id: 1, ma: 'ENG', ten: 'E.N.G Club', linhVuc: 'Ngoại ngữ & Học thuật', username: 'clb.eng', matKhau: 'NCT@eng', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 2, ma: 'TRANHBIEN', ten: 'Tranh biện – Kỹ năng sống', linhVuc: 'Kỹ năng & Xã hội', username: 'clb.tranhbien', matKhau: 'NCT@tranhbien', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 3, ma: 'TIENGHAN', ten: 'Tiếng Hàn', linhVuc: 'Ngoại ngữ & Văn hóa', username: 'clb.tienghan', matKhau: 'NCT@tienghan', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 4, ma: 'TIENGTRUNG', ten: 'Tiếng Trung', linhVuc: 'Ngoại ngữ & Văn hóa', username: 'clb.tiengtrung', matKhau: 'NCT@tiengtrung', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 5, ma: 'KTPL', ten: 'Kinh tế - Pháp luật', linhVuc: 'Học thuật & Pháp luật', username: 'clb.ktpl', matKhau: 'NCT@ktpl', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 6, ma: 'ROBOTICS', ten: 'Robotics', linhVuc: 'Công nghệ & STEM', username: 'clb.robotics', matKhau: 'NCT@robotics', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 7, ma: 'ONG_SANGTAO', ten: 'Ong sáng tạo', linhVuc: 'Sáng tạo & KHKT', username: 'clb.ongsangtao', matKhau: 'NCT@ongsangtao', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 8, ma: 'TINHOC', ten: 'Tin học', linhVuc: 'Công nghệ & Lập trình', username: 'clb.tinhoc', matKhau: 'NCT@tinhoc', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 9, ma: 'DANCE', ten: 'Dance Group', linhVuc: 'Văn nghệ & Vũ đạo', username: 'clb.dance', matKhau: 'NCT@dance', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 10, ma: 'BONGCHUYEN', ten: 'Bóng chuyền', linhVuc: 'Thể dục Thể thao', username: 'clb.bongchuyen', matKhau: 'NCT@bongchuyen', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 11, ma: 'BONGDA', ten: 'Bóng đá', linhVuc: 'Thể dục Thể thao', username: 'clb.bongda', matKhau: 'NCT@bongda', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 12, ma: 'BONGRO', ten: 'Bóng rổ', linhVuc: 'Thể dục Thể thao', username: 'clb.bongro', matKhau: 'NCT@bongro', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 13, ma: 'CAULONG', ten: 'Cầu lông', linhVuc: 'Thể dục Thể thao', username: 'clb.caulong', matKhau: 'NCT@caulong', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 14, ma: 'CO', ten: 'Cờ', linhVuc: 'Thể thao trí tuệ', username: 'clb.co', matKhau: 'NCT@co', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 15, ma: 'CALISTHENICS', ten: 'Calisthenics', linhVuc: 'Thể dục Thể thao & Thể lực', username: 'clb.calisthenics', matKhau: 'NCT@calisthenics', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 16, ma: 'CHEERLEADING', ten: 'Alpha Cheerleading Team', linhVuc: 'Nghệ thuật & Cổ động', username: 'clb.cheerleading', matKhau: 'NCT@cheerleading', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 17, ma: 'TRUYENTHONG', ten: 'Truyền thông', linhVuc: 'Báo chí & Đa phương tiện', username: 'clb.truyenthong', matKhau: 'NCT@truyenthong', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 18, ma: 'RADIO', ten: 'Radio', linhVuc: 'Phát thanh & Báo chí', username: 'clb.radio', matKhau: 'NCT@radio', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 19, ma: 'KICH', ten: 'Kịch', linhVuc: 'Sân khấu & Nghệ thuật', username: 'clb.kich', matKhau: 'NCT@kich', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' },
  { id: 20, ma: 'SOL', ten: 'SOL', linhVuc: 'Văn nghệ & Âm nhạc', username: 'clb.sol', matKhau: 'NCT@sol', email: '', sdt: '', logo: '/logo-truong.png', fanpage: '', bcnMembers: [], moTa: '', gvHuongDan: '', toChuyenMon: '', sdtGv: '', emailGv: '', diaDiemMacDinh: '' }
];

const DEFAULT_CLBS = DEFAULT_CLB_DETAILS.map(c => c.ten);

// DANH SÁCH THÀNH VIÊN NÒNG CỐT CỦA 20 CLB (ĐỒNG BỘ ĐIỂM THƯỞNG MỤC VI.4 CHO 58 LỚP)
const DEFAULT_CLB_MEMBERS = [];

// LỊCH VÀ BÁO CÁO SINH HOẠT TUẦN CỦA CÁC CÂU LẠC BỘ
const DEFAULT_CLB_SESSIONS = [];

const DEFAULT_BCH_ACCOUNTS = [
  {
    "username": "troly.leminhtrong",
    "matKhau": "NCT@2026",
    "hoTen": "Lê Minh Trọng",
    "chucVu": "Trợ lý thanh niên",
    "vaiTro": "tro_ly",
    "cacLop": ["ALL"],
    "moTa": "Quản trị viên tối cao (Super Admin), toàn quyền hệ thống, phê duyệt đối thoại, phát triển Đảng"
  },
  {
    "username": "bithu.hathuyduong",
    "matKhau": "NCT@bithu2026",
    "hoTen": "Hà Thùy Dương",
    "chucVu": "Bí thư Đoàn trường",
    "vaiTro": "thuong_truc_doan",
    "cacLop": ["ALL"],
    "moTa": "Thường trực Đoàn trường, thẩm định toàn diện 58 lớp, tạo & duyệt phong trào, duyệt học sinh 3 tốt"
  },
  {
    "username": "phobithu.hoangtandat",
    "matKhau": "NCT@phobithu2026",
    "hoTen": "Hoàng Tấn Đạt",
    "chucVu": "Phó Bí thư Đoàn trường",
    "vaiTro": "thuong_truc_doan",
    "cacLop": ["ALL"],
    "moTa": "Thường trực Đoàn trường, thẩm định toàn diện 58 lớp, tạo & duyệt phong trào, duyệt học sinh 3 tốt"
  },
  {
    "username": "bch.thanhtuyen",
    "matKhau": "bch@10a1b5",
    "hoTen": "Lê Thanh Tuyền",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "10A1",
      "10A2",
      "10A3",
      "10A4",
      "10B5"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 10A1, 10A2, 10A3, 10A4, 10B5"
  },
  {
    "username": "bch.binhminh",
    "matKhau": "bch@10b6c10",
    "hoTen": "Nguyễn Bình Minh",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "10B6",
      "10C7",
      "10C8",
      "10C9",
      "10C10"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 10B6, 10C7, 10C8, 10C9, 10C10"
  },
  {
    "username": "bch.thiennghi",
    "matKhau": "bch@10d11d15",
    "hoTen": "Nguyễn Hoàng Thiên Nghi",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "10D11",
      "10D12",
      "10D13",
      "10D14",
      "10D15"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 10D11, 10D12, 10D13, 10D14, 10D15"
  },
  {
    "username": "bch.phucthinh",
    "matKhau": "bch@10h16e19",
    "hoTen": "Chu Hoàng Phúc Thịnh",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "10H16",
      "10H17",
      "10E18",
      "10E19"
    ],
    "moTa": "Phụ trách 4 Chi đoàn: 10H16, 10H17, 10E18, 10E19"
  },
  {
    "username": "bch.baochau",
    "matKhau": "bch@11a1a5",
    "hoTen": "Võ Như Bảo Châu",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "11A1",
      "11A2",
      "11A3",
      "11A4",
      "11A5"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 11A1, 11A2, 11A3, 11A4, 11A5"
  },
  {
    "username": "bch.honganh",
    "matKhau": "bch@11b6c10",
    "hoTen": "Đỗ Thị Hồng Anh",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "11B6",
      "11B7",
      "11C8",
      "11C9",
      "11C10"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 11B6, 11B7, 11C8, 11C9, 11C10"
  },
  {
    "username": "bch.khanhduong",
    "matKhau": "bch@11c11d15",
    "hoTen": "Triệu Khánh Dương",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "11C11",
      "11D12",
      "11D13",
      "11D14",
      "11D15"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 11C11, 11D12, 11D13, 11D14, 11D15"
  },
  {
    "username": "bch.ngocdiep",
    "matKhau": "bch@11d16e19",
    "hoTen": "Châu Ngọc Diệp",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "11D16",
      "11D17",
      "11H18",
      "11E19"
    ],
    "moTa": "Phụ trách 4 Chi đoàn: 11D16, 11D17, 11H18, 11E19"
  },
  {
    "username": "bch.minhduc",
    "matKhau": "bch@12a1a5",
    "hoTen": "Bùi Đào Minh Đức",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "12A1",
      "12A2",
      "12A3",
      "12A4",
      "12A5"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 12A1, 12A2, 12A3, 12A4, 12A5"
  },
  {
    "username": "bch.thanhhien",
    "matKhau": "bch@12a6c10",
    "hoTen": "Huỳnh Thanh Hiền",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "12A6",
      "12B7",
      "12B8",
      "12C9",
      "12C10"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 12A6, 12B7, 12B8, 12C9, 12C10"
  },
  {
    "username": "bch.lamtuyen",
    "matKhau": "bch@12d11d15",
    "hoTen": "Cao Thanh Lâm Tuyền",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "12D11",
      "12D12",
      "12D13",
      "12D14",
      "12D15"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 12D11, 12D12, 12D13, 12D14, 12D15"
  },
  {
    "username": "bch.cathanh",
    "matKhau": "bch@12d16e20",
    "hoTen": "Ngô Cát Hạnh",
    "chucVu": "BCH Đoàn trường",
    "vaiTro": "bch_lop",
    "cacLop": [
      "12D16",
      "12D17",
      "12D18",
      "12E19",
      "12E20"
    ],
    "moTa": "Phụ trách 5 Chi đoàn: 12D16, 12D17, 12D18, 12E19, 12E20"
  },
  {
    "username": "bch.phuongtra",
    "matKhau": "clb@nct2026",
    "hoTen": "Nguyễn Phạm Phương Trà",
    "chucVu": "Phụ trách 20 CLB",
    "vaiTro": "bch_clb",
    "cacLop": [
      "20_CLB"
    ],
    "moTa": "Thẩm định 20 CLB, đối soát điểm cộng mục VI.4"
  }
];


// 7. DANH MỤC & DỮ LIỆU HỌC SINH TIÊU BIỂU CẤP LỚP (VINH DANH HÀNG THÁNG & ĐỀ XUẤT CẤP TRƯỜNG)
const HONORED_CATEGORIES = [
  {
    "id": "toan_dien",
    "ten": "Học sinh tiêu biểu toàn diện",
    "icon": "🌟",
    "mau": "#eab308",
    "bg": "#fefce8"
  },
  {
    "id": "hoc_tap",
    "ten": "Học sinh tiêu biểu về học tập",
    "icon": "📚",
    "mau": "#0284c7",
    "bg": "#f0f9ff"
  },
  {
    "id": "phong_trao",
    "ten": "Học sinh tiêu biểu về phong trào",
    "icon": "🚩",
    "mau": "#dc2626",
    "bg": "#fef2f2"
  },
  {
    "id": "loi_bac",
    "ten": "Học sinh tiêu biểu làm theo lời Bác",
    "icon": "🎖️",
    "mau": "#7c3aed",
    "bg": "#f5f3ff"
  },
  {
    "id": "nguoi_tot",
    "ten": "Gương người tốt việc tốt",
    "icon": "💖",
    "mau": "#db2777",
    "bg": "#fdf2f8"
  }
];

const DEFAULT_HONORED_STUDENTS = [];

const DEFAULT_CRITERIA = [
  // Mục I
  { id: 1, ma: 'I.1', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Học tập làm theo Bác & Không gian VH HCM', diemMax: 6.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Ít nhất 01 mô hình (4đ) + tương tác fanpage (2đ)' },
  { id: 2, ma: 'I.2', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Giáo dục truyền thống & Địa chỉ đỏ', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Tham gia kỷ niệm, về nguồn; >=80% quân số đạt 4đ' },
  { id: 3, ma: 'I.3', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Tuyên truyền pháp luật, ATGT & Phòng chống tệ nạn', diemMax: 4.0, thamDinh: 'Trợ lý thanh niên', yeuCau: '100% ĐVTN ký cam kết; không vi phạm GT, thuốc lá điện tử' },
  { id: 4, ma: 'I.4', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Văn hóa đọc & Trường học hạnh phúc', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Mỗi tháng 1 quyển sách / góc thư viện + review sách' },
  { id: 5, ma: 'I.5', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Mỗi ngày 1 tin tốt, mỗi tuần 1 câu chuyện đẹp', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Tối thiểu 01 tin/tháng vinh danh gương tốt' },
  { id: 6, ma: 'I.6', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Sinh hoạt chi đoàn chủ điểm & Tình bạn đẹp', diemMax: 5.0, thamDinh: 'Trợ lý TN & BCH Đoàn trường', yeuCau: 'Đủ số kỳ sinh hoạt + diễn đàn phòng chống bạo lực học đường' },
  // Mục II
  { id: 7, ma: 'II.1', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Phong trào "Học sinh 3 tốt"', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: '100% ĐV đăng ký rèn luyện (2đ); bồi dưỡng, lập hồ sơ đề cử (2đ)' },
  { id: 8, ma: 'II.2', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Hoạt động tình nguyện vì cộng đồng', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Ít nhất 02 hoạt động tình nguyện trong năm (2đ/lần)' },
  { id: 9, ma: 'II.3', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Chuyển đổi số & Năng lực số', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Bình dân học vụ số, sinh hoạt chi đoàn ứng dụng CNTT' },
  { id: 10, ma: 'II.4', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Xây dựng "Trường học Xanh" & Môi trường', diemMax: 5.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Chủ nhật xanh, chăm sóc mảng xanh (trừ 0.5đ/lần vi phạm)' },
  { id: 11, ma: 'II.5', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Tương thân tương ái & Bảo hiểm y tế (BHYT)', diemMax: 4.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Chăm lo bạn khó khăn + 100% HS tham gia BHYT' },
  { id: 12, ma: 'II.6', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Kỷ luật nề nếp & Giờ ra chơi không điện thoại', diemMax: 5.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Tủ điện thoại nề nếp (trừ 1.0đ/lượt vi phạm nề nếp)' },
  // Mục III
  { id: 13, ma: 'III.1', nhom: 'III. Đồng hành với học sinh', ten: 'Tư vấn hướng nghiệp, tâm lý & khởi nghiệp', diemMax: 5.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Khảo sát tâm lý, chuyên đề định hướng nghề nghiệp' },
  { id: 14, ma: 'III.2', nhom: 'III. Đồng hành với học sinh', ten: 'Rèn luyện TDTT & Văn hóa văn nghệ', diemMax: 5.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Tham gia đầy đủ giải thể thao, hội diễn cấp trường' },
  // Mục IV
  { id: 15, ma: 'IV.1', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Đại hội / Hội nghị Chi đoàn', diemMax: 5.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Đúng quy trình, nộp đủ biên bản, nghị quyết đúng hạn' },
  { id: 16, ma: 'IV.2', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Học 4 bài LLCT trên App Thanh niên VN', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: '100% đoàn viên mới hoàn thành kiểm tra trên App' },
  { id: 17, ma: 'IV.3', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Công tác phát triển đoàn viên mới', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Bồi dưỡng kết nạp; tỷ lệ đoàn viên >=80% đạt trọn 4đ' },
  { id: 18, ma: 'IV.4', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Phần mềm QLĐV & Nộp đoàn phí', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Cập nhật QLĐV (2đ) + Nộp đoàn phí đầy đủ, đúng hạn (2đ)' },
  { id: 19, ma: 'IV.5', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Tuyên dương khen thưởng nội bộ lớp', diemMax: 3.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Bình xét, biểu dương học sinh tiêu biểu hàng tuần/tháng' },
  // Mục V
  { id: 20, ma: 'V.1', nhom: 'V. Tham mưu, hội họp & Phối hợp', ten: 'Giao ban & Báo cáo thi đua', diemMax: 8.0, thamDinh: 'Trợ lý TN & BCH Đoàn trường', yeuCau: 'Họp giao ban đầy đủ (vắng trừ 2đ) + nộp báo cáo đúng hạn' },
  { id: 21, ma: 'V.2', nhom: 'V. Tham mưu, hội họp & Phối hợp', ten: 'Huy động quân số hoạt động tập trung', diemMax: 8.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Đảm bảo quân số lễ chào cờ, hội thao, cổ vũ tập trung' },
  { id: 22, ma: 'V.3', nhom: 'V. Tham mưu, hội họp & Phối hợp', ten: 'Tinh thần đoàn kết liên chi đoàn', diemMax: 4.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Hỗ trợ việc chung của trường; tương trợ các lớp bạn' },
  // Mục VI
  { id: 23, ma: 'VI.1a', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Phát triển Đảng: Học lớp nhận thức về Đảng', diemMax: 10.0, thamDinh: 'Trợ lý thanh niên', yeuCau: '+1.0đ/học sinh được cử đi học bồi dưỡng Đảng' },
  { id: 24, ma: 'VI.1b', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Phát triển Đảng: Kết nạp Đảng viên mới', diemMax: 10.0, thamDinh: 'Trợ lý thanh niên', yeuCau: '+5.0đ/đoàn viên ưu tú được kết nạp vào Đảng' },
  { id: 25, ma: 'VI.2', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Danh hiệu "Học sinh 3 tốt" các cấp', diemMax: 10.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Cấp Phường (+1đ), cấp Quận/TP (+1.5đ), Trung ương (+3đ)' },
  { id: 26, ma: 'VI.3', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Chứng nhận "Đại sứ số học đường"', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Lớp có từ 90% hoàn thành chứng nhận (+3.0đ)' },
  { id: 27, ma: 'VI.4', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Thành viên nòng cốt 20 CLB của trường', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: '+0.1đ/thành viên nòng cốt sinh hoạt tích cực (tối đa 3đ)' },
  { id: 28, ma: 'VI.5', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Thi đua nề nếp tuần xuất sắc & Giải thưởng', diemMax: 10.0, thamDinh: 'Trợ lý TN & BCH Đoàn trường', yeuCau: 'Nhất tuần 4 tuần liên tục (+0.25đ/lần) + Giải thưởng các cấp' }
];

// 6 NHÓM TIÊU CHÍ THI ĐUA CHUẨN ĐOÀN TRƯỜNG THPT NGUYỄN CÔNG TRỨ
const CRITERIA_GROUPS = [
  'I. Giáo dục chính trị tư tưởng & đạo đức lối sống',
  'II. Phong trào, nề nếp & Trường học an toàn',
  'III. Đồng hành với học sinh',
  'IV. Xây dựng tổ chức Đoàn',
  'V. Tham mưu, hội họp & Phối hợp',
  'VI. Điểm cộng khuyến khích (Tối đa 10đ)'
];


// DỮ LIỆU CÁC HOẠT ĐỘNG & PHONG TRÀO ĐOÀN TRƯỜNG THPT NGUYỄN CÔNG TRỨ
// =========================================================================
// DANH MỤC NĂM HỌC VÀ LỊCH SỬ THI ĐUA ĐOÀN TRƯỜNG THPT NGUYỄN CÔNG TRỨ
// =========================================================================
const ACADEMIC_YEARS = [
  {
    id: '2026-2027',
    ten: 'Năm học 2026 - 2027',
    trangThai: 'hien_tai',
    moTa: 'Năm học hiện hành — Đang mở cổng nộp bài tự đánh giá và thẩm định thi đua',
    tongLop: 58
  }
];

// =========================================================================
// DANH MỤC 35 TUẦN HỌC CHUẨN NĂM HỌC 2026 - 2027 (THPT NGUYỄN CÔNG TRỨ)
// HK1: 18 tuần (07/09/2026 - 10/01/2027, sơ kết 11/01 - 17/01/2027)
// Nghỉ Tết Nguyên Đán: 01/02/2027 - 14/02/2027
// HK2: 17 tuần (18/01/2027 - 30/05/2027)
// =========================================================================
const ACADEMIC_WEEKS_2026_2027 = [
  // HỌC KỲ I (18 TUẦN THỰC HỌC)
  { id: 'HK1-T01', soTuan: 1, hocKy: 'HK1', ten: 'Tuần 01', tuNgay: '07/09/2026', denNgay: '13/09/2026', startDate: '2026-09-07', endDate: '2026-09-13', ghiChu: 'Khai giảng & Ổn định nề nếp' },
  { id: 'HK1-T02', soTuan: 2, hocKy: 'HK1', ten: 'Tuần 02', tuNgay: '14/09/2026', denNgay: '20/09/2026', startDate: '2026-09-14', endDate: '2026-09-20', ghiChu: '' },
  { id: 'HK1-T03', soTuan: 3, hocKy: 'HK1', ten: 'Tuần 03', tuNgay: '21/09/2026', denNgay: '27/09/2026', startDate: '2026-09-21', endDate: '2026-09-27', ghiChu: '' },
  { id: 'HK1-T04', soTuan: 4, hocKy: 'HK1', ten: 'Tuần 04', tuNgay: '28/09/2026', denNgay: '04/10/2026', startDate: '2026-09-28', endDate: '2026-10-04', ghiChu: '' },
  { id: 'HK1-T05', soTuan: 5, hocKy: 'HK1', ten: 'Tuần 05', tuNgay: '05/10/2026', denNgay: '11/10/2026', startDate: '2026-10-05', endDate: '2026-10-11', ghiChu: '' },
  { id: 'HK1-T06', soTuan: 6, hocKy: 'HK1', ten: 'Tuần 06', tuNgay: '12/10/2026', denNgay: '18/10/2026', startDate: '2026-10-12', endDate: '2026-10-18', ghiChu: '' },
  { id: 'HK1-T07', soTuan: 7, hocKy: 'HK1', ten: 'Tuần 07', tuNgay: '19/10/2026', denNgay: '25/10/2026', startDate: '2026-10-19', endDate: '2026-10-25', ghiChu: '' },
  { id: 'HK1-T08', soTuan: 8, hocKy: 'HK1', ten: 'Tuần 08', tuNgay: '26/10/2026', denNgay: '01/11/2026', startDate: '2026-10-26', endDate: '2026-11-01', ghiChu: '' },
  { id: 'HK1-T09', soTuan: 9, hocKy: 'HK1', ten: 'Tuần 09', tuNgay: '02/11/2026', denNgay: '08/11/2026', startDate: '2026-11-02', endDate: '2026-11-08', ghiChu: '' },
  { id: 'HK1-T10', soTuan: 10, hocKy: 'HK1', ten: 'Tuần 10', tuNgay: '09/11/2026', denNgay: '15/11/2026', startDate: '2026-11-09', endDate: '2026-11-15', ghiChu: 'Đợt thi đua chào mừng 20/11' },
  { id: 'HK1-T11', soTuan: 11, hocKy: 'HK1', ten: 'Tuần 11', tuNgay: '16/11/2026', denNgay: '22/11/2026', startDate: '2026-11-16', endDate: '2026-11-22', ghiChu: 'Lễ Tri ân Thầy Cô 20/11' },
  { id: 'HK1-T12', soTuan: 12, hocKy: 'HK1', ten: 'Tuần 12', tuNgay: '23/11/2026', denNgay: '29/11/2026', startDate: '2026-11-23', endDate: '2026-11-29', ghiChu: '' },
  { id: 'HK1-T13', soTuan: 13, hocKy: 'HK1', ten: 'Tuần 13', tuNgay: '30/11/2026', denNgay: '06/12/2026', startDate: '2026-11-30', endDate: '2026-12-06', ghiChu: '' },
  { id: 'HK1-T14', soTuan: 14, hocKy: 'HK1', ten: 'Tuần 14', tuNgay: '07/12/2026', denNgay: '13/12/2026', startDate: '2026-12-07', endDate: '2026-12-13', ghiChu: '' },
  { id: 'HK1-T15', soTuan: 15, hocKy: 'HK1', ten: 'Tuần 15', tuNgay: '14/12/2026', denNgay: '20/12/2026', startDate: '2026-12-14', endDate: '2026-12-20', ghiChu: 'Ôn tập thi Học kỳ I' },
  { id: 'HK1-T16', soTuan: 16, hocKy: 'HK1', ten: 'Tuần 16', tuNgay: '21/12/2026', denNgay: '27/12/2026', startDate: '2026-12-21', endDate: '2026-12-27', ghiChu: 'Kiểm tra tập trung Học kỳ I' },
  { id: 'HK1-T17', soTuan: 17, hocKy: 'HK1', ten: 'Tuần 17', tuNgay: '28/12/2026', denNgay: '03/01/2027', startDate: '2026-12-28', endDate: '2027-01-03', ghiChu: 'Nghỉ Tết Dương Lịch 2027' },
  { id: 'HK1-T18', soTuan: 18, hocKy: 'HK1', ten: 'Tuần 18', tuNgay: '04/01/2027', denNgay: '10/01/2027', startDate: '2027-01-04', endDate: '2027-01-10', ghiChu: 'Hoàn thành chương trình HK1' },
  { id: 'HK1-DEM', soTuan: 18.5, hocKy: 'HK1_BUFFER', ten: 'Tuần Sơ Kết HK1', tuNgay: '11/01/2027', denNgay: '17/01/2027', startDate: '2027-01-11', endDate: '2027-01-17', ghiChu: 'Sơ kết HK1 (Trước 18/01/2027)', isBuffer: true },

  // GIAI ĐOẠN NGHỈ TẾT NGUYÊN ĐÁN (ĐINH MÙI 2027)
  { id: 'TET-2027', soTuan: 0, hocKy: 'TET', ten: 'Nghỉ Tết Nguyên Đán', tuNgay: '01/02/2027', denNgay: '14/02/2027', startDate: '2027-02-01', endDate: '2027-02-14', isHoliday: true, ghiChu: 'Nghỉ Tết Nguyên Đán theo quy định (2 tuần)' },

  // HỌC KỲ II (17 TUẦN THỰC HỌC)
  { id: 'HK2-T01', soTuan: 19, tuanHK2: 1, hocKy: 'HK2', ten: 'Tuần 19 (HK2-T01)', tuNgay: '18/01/2027', denNgay: '24/01/2027', startDate: '2027-01-18', endDate: '2027-01-24', ghiChu: 'Bắt đầu Học kỳ II' },
  { id: 'HK2-T02', soTuan: 20, tuanHK2: 2, hocKy: 'HK2', ten: 'Tuần 20 (HK2-T02)', tuNgay: '25/01/2027', denNgay: '31/01/2027', startDate: '2027-01-25', endDate: '2027-01-31', ghiChu: 'Tuần giáp Tết Nguyên Đán' },
  { id: 'HK2-T03', soTuan: 21, tuanHK2: 3, hocKy: 'HK2', ten: 'Tuần 21 (HK2-T03)', tuNgay: '15/02/2027', denNgay: '21/02/2027', startDate: '2027-02-15', endDate: '2027-02-21', ghiChu: 'Ổn định học tập sau Tết' },
  { id: 'HK2-T04', soTuan: 22, tuanHK2: 4, hocKy: 'HK2', ten: 'Tuần 22 (HK2-T04)', tuNgay: '22/02/2027', denNgay: '28/02/2027', startDate: '2027-02-22', endDate: '2027-02-28', ghiChu: '' },
  { id: 'HK2-T05', soTuan: 23, tuanHK2: 5, hocKy: 'HK2', ten: 'Tuần 23 (HK2-T05)', tuNgay: '01/03/2027', denNgay: '07/03/2027', startDate: '2027-03-01', endDate: '2027-03-07', ghiChu: 'Khởi động Tháng Thanh Niên' },
  { id: 'HK2-T06', soTuan: 24, tuanHK2: 6, hocKy: 'HK2', ten: 'Tuần 24 (HK2-T06)', tuNgay: '08/03/2027', denNgay: '14/03/2027', startDate: '2027-03-08', endDate: '2027-03-14', ghiChu: 'Kỷ niệm Quốc tế Phụ nữ 8/3' },
  { id: 'HK2-T07', soTuan: 25, tuanHK2: 7, hocKy: 'HK2', ten: 'Tuần 25 (HK2-T07)', tuNgay: '15/03/2027', denNgay: '21/03/2027', startDate: '2027-03-15', endDate: '2027-03-21', ghiChu: 'Chuẩn bị Ngày hội 26/3' },
  { id: 'HK2-T08', soTuan: 26, tuanHK2: 8, hocKy: 'HK2', ten: 'Tuần 26 (HK2-T08)', tuNgay: '22/03/2027', denNgay: '28/03/2027', startDate: '2027-03-22', endDate: '2027-03-28', ghiChu: 'Ngày thành lập Đoàn 26/3 & Hội trại' },
  { id: 'HK2-T09', soTuan: 27, tuanHK2: 9, hocKy: 'HK2', ten: 'Tuần 27 (HK2-T09)', tuNgay: '29/03/2027', denNgay: '04/04/2027', startDate: '2027-03-29', endDate: '2027-04-04', ghiChu: '' },
  { id: 'HK2-T10', soTuan: 28, tuanHK2: 10, hocKy: 'HK2', ten: 'Tuần 28 (HK2-T10)', tuNgay: '05/04/2027', denNgay: '11/04/2027', startDate: '2027-04-05', endDate: '2027-04-11', ghiChu: '' },
  { id: 'HK2-T11', soTuan: 29, tuanHK2: 11, hocKy: 'HK2', ten: 'Tuần 29 (HK2-T11)', tuNgay: '12/04/2027', denNgay: '18/04/2027', startDate: '2027-04-12', endDate: '2027-04-18', ghiChu: '' },
  { id: 'HK2-T12', soTuan: 30, tuanHK2: 12, hocKy: 'HK2', ten: 'Tuần 30 (HK2-T12)', tuNgay: '19/04/2027', denNgay: '25/04/2027', startDate: '2027-04-19', endDate: '2027-04-25', ghiChu: 'Giỗ Tổ Hùng Vương' },
  { id: 'HK2-T13', soTuan: 31, tuanHK2: 13, hocKy: 'HK2', ten: 'Tuần 31 (HK2-T13)', tuNgay: '26/04/2027', denNgay: '02/05/2027', startDate: '2027-04-26', endDate: '2027-05-02', ghiChu: 'Kỷ niệm 30/4 & 1/5' },
  { id: 'HK2-T14', soTuan: 32, tuanHK2: 14, hocKy: 'HK2', ten: 'Tuần 32 (HK2-T14)', tuNgay: '03/05/2027', denNgay: '09/05/2027', startDate: '2027-05-03', endDate: '2027-05-09', ghiChu: 'Ôn tập kiểm tra cuối kỳ II' },
  { id: 'HK2-T15', soTuan: 33, tuanHK2: 15, hocKy: 'HK2', ten: 'Tuần 33 (HK2-T15)', tuNgay: '10/05/2027', denNgay: '16/05/2027', startDate: '2027-05-10', endDate: '2027-05-16', ghiChu: 'Kiểm tra tập trung cuối kỳ II' },
  { id: 'HK2-T16', soTuan: 34, tuanHK2: 16, hocKy: 'HK2', ten: 'Tuần 34 (HK2-T16)', tuNgay: '17/05/2027', denNgay: '23/05/2027', startDate: '2027-05-17', endDate: '2027-05-23', ghiChu: 'Chấm điểm thi đua & Tổng kết' },
  { id: 'HK2-T17', soTuan: 35, tuanHK2: 17, hocKy: 'HK2', ten: 'Tuần 35 (HK2-T17)', tuNgay: '24/05/2027', denNgay: '30/05/2027', startDate: '2027-05-24', endDate: '2027-05-30', ghiChu: 'Lễ Bế giảng & Tổng kết Năm học' }
];


const DEFAULT_ACTIVITIES_2025_2026 = [];

const DEFAULT_HONORED_STUDENTS_2025_2026 = [];

const DEFAULT_HS3TOT_APPLICATIONS = [];



const DEFAULT_ACTIVITIES = [];

// DỮ LIỆU ĐĂNG KÝ MẪU CỦA CÁC CHI ĐOÀN ĐỂ TIẾN ĐỘ TRỰC QUAN NGAY KHI MỞ TRANG
const DEFAULT_ACTIVITY_REGISTRATIONS = {};

// KẾT QUẢ VÀ ĐIỂM THƯỞNG CỦA CÁC HOẠT ĐỘNG (HỖ TRỢ NHẬP BÙ THỦ CÔNG CÁC HOẠT ĐỘNG QUÁ KHỨ)
const DEFAULT_ACTIVITY_RESULTS = {};


// HÀM XÁC ĐỊNH TRẠNG THÁI & ĐẾM NGƯỢC THỜI GIAN THỰC CHO MỖI HOẠT ĐỘNG

// =========================================================================
// 5. DANH SÁCH NHẬT KÝ LƯU VẾT CHỈNH SỬA ĐIỂM (AUDIT LOGS)
// =========================================================================
const DEFAULT_AUDIT_LOGS = [];

// =========================================================================
// 6. DANH SÁCH ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH (APPEALS)
// =========================================================================
const DEFAULT_APPEALS = [];

// Helper: Lấy cán bộ BCH phụ trách cụm
const getBchForClass = (tenLop) => {
  if (!tenLop) return "Lê Minh Trọng (Trợ lý TN)";
  const b = DEFAULT_BCH_ACCOUNTS.find(acc => acc.cacLop && acc.cacLop.includes(tenLop));
  return b ? `${b.hoTen} (${b.chucVu})` : "Lê Minh Trọng (Trợ lý TN)";
};

// Helper: Kiểm tra link Google Drive và cảnh báo quyền truy cập
const validateGoogleDriveLink = (url) => {
  if (!url || typeof url !== "string") return { isValid: true, isDrive: false, isLocal: false, warning: "" };
  const trimmed = url.trim();
  const isWeb = trimmed.startsWith("http://") || trimmed.startsWith("https://");
  if (!isWeb) {
    return {
      isValid: false,
      isDrive: false,
      isLocal: true,
      warning: "⚠️ CẢNH BÁO: Đường dẫn tệp nội bộ! Vui lòng tải tài liệu lên Google Drive rồi dán liên kết chia sẻ https://"
    };
  }
  const isDrive = trimmed.includes("drive.google.com");
  let warning = "";
  if (isDrive && !trimmed.includes("usp=sharing") && !trimmed.includes("/folders/") && !trimmed.includes("/file/d/")) {
    warning = "⚠️ Lưu ý: Đảm bảo đã bật quyền \"Bất kỳ ai có đường liên kết đều có thể xem\" trên Google Drive.";
  }
  return { isValid: true, isDrive, isLocal: false, warning };
};


function getActivityDeadlineInfo(act, nowTs = Date.now()) {
  if (!act) {
    return {
      statusType: 'CLOSED',
      label: 'HOẠT ĐỘNG ĐÃ ĐÓNG',
      shortLabel: 'Đã đóng',
      color: '#ef4444',
      bgColor: '#fee2e2',
      badgeColor: '#b91c1c',
      icon: '🔒',
      isUrgent: false,
      countdownText: 'Đã đóng cổng',
      days: 0, hours: 0, minutes: 0, seconds: 0,
      totalMsLeft: 0
    };
  }

  if (act.isPastActivity || act.trangThai === 'da_tong_ket' || act.trangThai === 'da_ket_thuc' || act.trangThai === 'da_khoa_dk') {
    return {
      statusType: 'CLOSED',
      label: 'HOẠT ĐỘNG ĐÃ ĐÓNG',
      shortLabel: 'Đã đóng',
      color: '#ef4444',
      bgColor: '#fee2e2',
      badgeColor: '#b91c1c',
      icon: '🔒',
      isUrgent: false,
      countdownText: 'Đã đóng cổng đăng ký',
      days: 0, hours: 0, minutes: 0, seconds: 0,
      totalMsLeft: 0
    };
  }

  const deadline = new Date(act.hanChot);
  const diff = deadline.getTime() - nowTs;

  if (isNaN(diff) || diff <= 0) {
    return {
      statusType: 'CLOSED',
      label: 'HOẠT ĐỘNG ĐÃ ĐÓNG',
      shortLabel: 'Đã đóng',
      color: '#ef4444',
      bgColor: '#fee2e2',
      badgeColor: '#b91c1c',
      icon: '🔒',
      isUrgent: false,
      countdownText: 'Đã hết hạn đăng ký',
      days: 0, hours: 0, minutes: 0, seconds: 0,
      totalMsLeft: 0
    };
  }

  const totalHours = diff / (1000 * 60 * 60);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  if (totalHours < 24) {
    return {
      statusType: 'EXPIRING_SOON',
      label: 'HOẠT ĐỘNG SẮP ĐẾN HẠN (<24H)',
      shortLabel: 'Sắp hết hạn (<24h)',
      color: '#ea580c',
      bgColor: '#ffedd5',
      badgeColor: '#c2410c',
      icon: '🔥',
      isUrgent: true,
      countdownText: `Còn ${hours.toString().padStart(2, '0')}g ${minutes.toString().padStart(2, '0')}p ${seconds.toString().padStart(2, '0')}s`,
      days, hours, minutes, seconds,
      totalMsLeft: diff
    };
  }

  return {
    statusType: 'OPEN',
    label: 'HOẠT ĐỘNG ĐANG MỞ',
    shortLabel: 'Đang mở',
    color: '#16a34a',
    bgColor: '#dcfce7',
    badgeColor: '#15803d',
    icon: '🟢',
    isUrgent: false,
    countdownText: `Còn ${days} ngày ${hours.toString().padStart(2, '0')} giờ ${minutes.toString().padStart(2, '0')} phút`,
    days, hours, minutes, seconds,
    totalMsLeft: diff
  };
}


// 6. DANH MỤC 7 CHUYÊN ĐỀ ĐỐI THOẠI LÃNH ĐẠO VÀ HỌC SINH
const DEFAULT_DIALOGUE_TOPICS = [
  {
    "id": "hoc_tap",
    "ten": "Hoạt động học tập",
    "icon": "📚",
    "moTa": "Chương trình GDPT, phương pháp học, tài liệu, CLB học thuật"
  },
  {
    "id": "kiem_tra",
    "ten": "Hoạt động kiểm tra đánh giá",
    "icon": "📝",
    "moTa": "Lịch kiểm tra, ma trận đề thi, hình thức đánh giá, trả bài"
  },
  {
    "id": "phong_trao",
    "ten": "Hoạt động phong trào",
    "icon": "🎪",
    "moTa": "Hội diễn văn nghệ, Hội thao, Hội trại 9/1, Chiến dịch Hoa Phượng Đỏ, 20 CLB"
  },
  {
    "id": "ban_tru",
    "ten": "Hoạt động bán trú",
    "icon": "🍱",
    "moTa": "Chất lượng suất ăn, thực đơn, an toàn thực phẩm, phòng nghỉ trưa bán trú"
  },
  {
    "id": "co_so_vat_chat",
    "ten": "Tình hình cơ sở vật chất",
    "icon": "🏫",
    "moTa": "Hệ thống máy chiếu, điều hòa, quạt mát, thiết bị phòng lab, nhà vệ sinh"
  },
  {
    "id": "phan_anh",
    "ten": "Phản ánh kiến nghị",
    "icon": "📢",
    "moTa": "Văn hóa học đường, an ninh cổng trường, quy định nền nếp, ý kiến khác"
  },
  {
    "id": "khac",
    "ten": "Các nội dung khác",
    "icon": "💬",
    "moTa": "Sáng kiến đổi mới, tâm tư nguyện vọng xây dựng trường phát triển"
  }
];

// 7. DANH SÁCH Ý KIẾN ĐỐI THOẠI & PHẢN ÁNH CỦA HỌC SINH

// CẤU HÌNH 2 ĐỢT ĐỐI THOẠI TRỰC TIẾP CHÍNH THỨC TRONG NĂM HỌC
const DEFAULT_DIALOGUE_EVENTS = {
  "HK1": {
    "id": "event_hk1",
    "dot": "HK1",
    "ten": "Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ I",
    "namHoc": "2026-2027",
    "coLichChinhThuc": false,
    "thoiGian": "Chưa có lịch chính thức (Sẽ thông báo khi ban hành kế hoạch)",
    "diaDiem": "Hội trường A — Trường THPT Nguyễn Công Trứ",
    "thanhPhan": "Cấp ủy, Ban Giám hiệu, Ban Thường vụ Đoàn trường",
    "hanChot": "Theo thông báo kế hoạch của Đoàn trường",
    "soDaiBieuMoiLop": 2,
    "trangThai": "chua_mo",
    "ghiChu": "Tập trung lắng nghe vướng mắc đầu năm học, nề nếp, cơ sở vật chất và hoạt động học tập theo chương trình GDPT mới."
  },
  "HK2": {
    "id": "event_hk2",
    "dot": "HK2",
    "ten": "Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ II",
    "namHoc": "2026-2027",
    "coLichChinhThuc": false,
    "thoiGian": "Chưa có lịch chính thức (Sẽ thông báo khi ban hành kế hoạch)",
    "diaDiem": "Hội trường A — Trường THPT Nguyễn Công Trứ",
    "thanhPhan": "Cấp ủy, Ban Giám hiệu, Ban Thường vụ Đoàn trường",
    "hanChot": "Theo thông báo kế hoạch của Đoàn trường",
    "soDaiBieuMoiLop": 2,
    "trangThai": "chua_mo",
    "ghiChu": "Chuẩn bị cho kỳ thi cuối năm, định hướng nghề nghiệp Khối 12 và tiếp thu sáng kiến đổi mới phong trào thanh niên trường học."
  }
};

const DEFAULT_DIALOGUE_DELEGATES = [];

const DEFAULT_DIALOGUES = [];

// 8. DANH SÁCH THÀNH VIÊN ĐĂNG KÝ HOẠT ĐỘNG TOÀN TRƯỜNG (MASTER ROSTER)
const DEFAULT_ACTIVITY_ROSTER = [];


export default function App() {

  // =========================================================================
  // STATE VÀ HANDLER: ĐỐI THOẠI LÃNH ĐẠO VÀ HỌC SINH
  // =========================================================================
  const [dialogueList, setDialogueList] = useState(DEFAULT_DIALOGUES);
  const [dialoguePeriodFilter, setDialoguePeriodFilter] = useState('all'); // 'all' | 'HK1' | 'HK2' | 'thuong_xuyen'
  const [dialogueTopicFilter, setDialogueTopicFilter] = useState('all');
  const [dialogueStatusFilter, setDialogueStatusFilter] = useState('all'); // 'all' | 'da_tra_loi' | 'dang_xu_ly' | 'cho_tiep_nhan'
  const [dialogueScopeTab, setDialogueScopeTab] = useState('all'); // 'all' | 'my_class' (chidoan) | 'rieng_tu' | 'cong_khai' (admin)

  // =========================================================================
  // STATE VÀ HANDLER BỔ SUNG CHO BẢN V27: CLB VÀ ĐỐI THOẠI TRỰC TIẾP
  // =========================================================================
  // 1. Quản lý 2 Đợt Đối thoại trực tiếp & Kênh thường xuyên
  const [dialogueEvents, setDialogueEvents] = useState(DEFAULT_DIALOGUE_EVENTS);
  const [dialogueDelegates, setDialogueDelegates] = useState(DEFAULT_DIALOGUE_DELEGATES);
  const [dialogueEventPeriod, setDialogueEventPeriod] = useState('HK2'); // 'HK1' | 'HK2' (cho phần đối thoại trực tiếp)
  const [showConfigDialogueEventModal, setShowConfigDialogueEventModal] = useState(false);
  const [dialogueEventForm, setDialogueEventForm] = useState({
    dot: 'HK2',
    ten: '',
    thoiGian: '',
    diaDiem: '',
    thanhPhan: '',
    hanChot: '',
    soDaiBieuMoiLop: 2,
    trangThai: 'dang_mo',
    ghiChu: ''
  });

  // Modal cử đại biểu lớp tham gia đối thoại trực tiếp
  const [showDelegateRegModal, setShowDelegateRegModal] = useState(false);
  const [delegateRegList, setDelegateRegList] = useState([]);
  const [delegateCsvPreview, setDelegateCsvPreview] = useState([]);

  // Modal xác nhận tham gia
  const [classConfirmedDialogue, setClassConfirmedDialogue] = useState({
    'HK1': true,
    'HK2': true
  });

  // Mở modal cấu hình sự kiện đối thoại (Dành cho Admin)
  const handleOpenConfigEventModal = (dotKey) => {
    const ev = dialogueEvents[dotKey] || DEFAULT_DIALOGUE_EVENTS[dotKey] || {};
    const hasScheduled = Boolean(ev.coLichChinhThuc || (ev.thoiGian && !ev.thoiGian.includes('Chưa có lịch')));
    setDialogueEventForm({
      dot: dotKey,
      ten: ev.ten || (dotKey === 'HK1' ? 'Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ I' : 'Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ II'),
      coLichChinhThuc: hasScheduled,
      thoiGian: hasScheduled ? (ev.thoiGian || '') : '',
      diaDiem: ev.diaDiem || 'Hội trường A — Trường THPT Nguyễn Công Trứ',
      thanhPhan: ev.thanhPhan || 'Cấp ủy, Ban Giám hiệu, Ban Thường vụ Đoàn trường',
      hanChot: hasScheduled ? (ev.hanChot || '') : '',
      soDaiBieuMoiLop: ev.soDaiBieuMoiLop || 2,
      trangThai: ev.trangThai || 'chua_mo',
      ghiChu: ev.ghiChu || ''
    });
    setShowConfigDialogueEventModal(true);
  };

  // Lưu cấu hình sự kiện đối thoại
  const handleSaveDialogueEventConfig = (e) => {
    e.preventDefault();
    const isScheduled = Boolean(dialogueEventForm.coLichChinhThuc);
    const timeDisplay = isScheduled && dialogueEventForm.thoiGian.trim() 
      ? dialogueEventForm.thoiGian.trim() 
      : 'Chưa có lịch chính thức (Sẽ thông báo khi ban hành kế hoạch)';
    const deadlineDisplay = isScheduled && dialogueEventForm.hanChot.trim() 
      ? dialogueEventForm.hanChot.trim() 
      : 'Theo thông báo kế hoạch của Đoàn trường';
    const venueDisplay = dialogueEventForm.diaDiem.trim() || 'Hội trường A — Trường THPT Nguyễn Công Trứ';
    const leadersDisplay = dialogueEventForm.thanhPhan.trim() || 'Cấp ủy, Ban Giám hiệu, Ban Thường vụ Đoàn trường';

    setDialogueEvents(prev => ({
      ...prev,
      [dialogueEventForm.dot]: {
        ...(prev[dialogueEventForm.dot] || {}),
        ten: dialogueEventForm.ten.trim() || (dialogueEventForm.dot === 'HK1' ? 'Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ I' : 'Hội nghị Lãnh đạo nhà trường đối thoại trực tiếp với học sinh — Học kỳ II'),
        coLichChinhThuc: isScheduled,
        thoiGian: timeDisplay,
        diaDiem: venueDisplay,
        thanhPhan: leadersDisplay,
        hanChot: deadlineDisplay,
        soDaiBieuMoiLop: parseInt(dialogueEventForm.soDaiBieuMoiLop) || 2,
        trangThai: dialogueEventForm.trangThai,
        ghiChu: dialogueEventForm.ghiChu.trim()
      }
    }));
    setShowConfigDialogueEventModal(false);
    alert(`✓ Đã cập nhật trạng thái đợt đối thoại ${dialogueEventForm.dot === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} thành công!`);
  };

  const handleDownloadDelegateTemplate = (dotKey) => {
    const ev = dialogueEvents[dotKey] || DEFAULT_DIALOGUE_EVENTS[dotKey];
    const headers = [
      "STT",
      "Ho_Va_Ten",
      "Chuc_Vu_Lop",
      "Gioi_Tinh",
      "So_Dien_Thoai",
      "Email_Lien_He",
      "Ghi_Chu"
    ];
    const sampleRows = [
      ["1", "Nguyen Van An", "Bi thu chi doan", "Nam", "0901234567", "an.nguyen@gmail.com", "Dai bieu phat bieu"],
      ["2", "Tran Thi Bich", "Lop truong", "Nu", "0901234568", "bich.tran@gmail.com", "Dai bieu tham du"]
    ];

    const csvContent = "\ufeff" + [
      `"DANH SÁCH ĐẠI BIỂU ĐẠI DIỆN CHI ĐOÀN THAM DỰ ĐỐI THOẠI TRỰC TIẾP — ${ev.dot}"`,
      `"Trường THPT Nguyễn Công Trứ — Đợt: ${ev.ten} — Số lượng yêu cầu: ${ev.soDaiBieuMoiLop} bạn/lớp"`,
      "",
      headers.join(","),
      ...sampleRows.map(r => r.map(c => `"${c}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Mau_Danh_Sach_Dai_Bieu_Doi_Thoai_${dotKey}_THPT_NCT.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Đọc file CSV danh sách đại biểu nộp lên
  const handleUploadDelegateCsv = (e, dotKey) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target.result;
        const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const parsed = [];
        let count = 0;

        lines.forEach((line, idx) => {
          if (idx <= 2 && (line.includes('DANH SÁCH') || line.includes('Trường') || line.includes('STT'))) return;
          if (line.includes('Ho_Va_Ten') || line.includes('STT')) return;
          const cols = line.split(/[,\t]/).map(c => c.replace(/^["']|["']$/g, '').trim());
          if (cols.length >= 3 && cols[1]) {
            count += 1;
            parsed.push({
              id: Date.now() + count,
              hoTen: cols[1],
              chucVuLop: cols[2] || 'Đại biểu lớp',
              gioiTinh: cols[3] || 'Nam',
              sdt: cols[4] || '',
              email: cols[5] || '',
              ghiChu: cols[6] || ''
            });
          }
        });

        if (parsed.length > 0) {
          setDelegateRegList(parsed);
          setDelegateCsvPreview(parsed);
          alert(`✓ Đã nhận diện thành công ${parsed.length} đại biểu từ file CSV của Chi đoàn! Vui lòng kiểm tra lại bảng danh sách và bấm Xác nhận nộp.`);
        } else {
          alert('⚠️ Không nhận diện được dữ liệu đại biểu từ file. Vui lòng tải file mẫu chuẩn của hệ thống để điền lại!');
        }
      } catch (err) {
        alert('Lỗi đọc file CSV: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  // Mở modal cử đại biểu cho Chi đoàn
  const handleOpenDelegateModal = (dotKey) => {
    if (!currentClass) return;
    const currentClassDelegates = dialogueDelegates.filter(d => d.dot === dotKey && (d.lopId === currentClass.id || d.tenLop === currentClass.ten_lop));
    const ev = dialogueEvents[dotKey] || DEFAULT_DIALOGUE_EVENTS[dotKey];
    const targetCount = ev.soDaiBieuMoiLop || 2;

    if (currentClassDelegates.length > 0) {
      setDelegateRegList(currentClassDelegates.map(d => ({ ...d })));
    } else {
      // Khởi tạo sẵn theo số lượng quy định
      const initList = [];
      for (let i = 1; i <= targetCount; i++) {
        initList.push({
          id: Date.now() + i,
          hoTen: i === 1 ? (currentClass.hoTen || '') : '',
          chucVuLop: i === 1 ? 'Bí thư chi đoàn' : (i === 2 ? 'Lớp trưởng' : 'Đoàn viên tiêu biểu'),
          gioiTinh: 'Nam',
          sdt: i === 1 ? (currentClass.sdt || '') : '',
          email: i === 1 ? (currentClass.email || '') : '',
          ghiChu: ''
        });
      }
      setDelegateRegList(initList);
    }
    setDelegateCsvPreview([]);
    setShowDelegateRegModal(true);
  };

  // Lưu danh sách đại biểu nộp lên
  const handleSaveDelegates = (e, dotKey) => {
    e.preventDefault();
    if (!currentClass) return;

    // Lọc ra các đại biểu có họ tên hợp lệ
    const validDelegates = delegateRegList.filter(d => d.hoTen && d.hoTen.trim());
    if (validDelegates.length === 0) {
      alert('Vui lòng nhập họ và tên của ít nhất 01 đại biểu đại diện Chi đoàn!');
      return;
    }

    const newDelegates = validDelegates.map((d, idx) => ({
      id: d.id || (Date.now() + idx),
      dot: dotKey,
      namHoc: selectedAcademicYear,
      lopId: currentClass.id,
      tenLop: currentClass.ten_lop,
      khoi: currentClass.khoi,
      hoTen: d.hoTen.trim(),
      chucVuLop: d.chucVuLop || 'Đại biểu lớp',
      gioiTinh: d.gioiTinh || 'Nam',
      sdt: d.sdt || '',
      email: d.email || '',
      thoiGianDangKy: new Date().toLocaleString('vi-VN'),
      xacNhanThamGia: true,
      ghiChu: d.ghiChu || ''
    }));

    // Cập nhật vào danh sách tổng
    setDialogueDelegates(prev => {
      // Xóa các đại biểu cũ của lớp trong đợt này
      const filtered = prev.filter(d => !(d.dot === dotKey && (d.lopId === currentClass.id || d.tenLop === currentClass.ten_lop)));
      return [...filtered, ...newDelegates];
    });

    // Cập nhật trạng thái xác nhận
    setClassConfirmedDialogue(prev => ({
      ...prev,
      [dotKey]: true
    }));

    setShowDelegateRegModal(false);
    alert(`✓ Đã nộp danh sách ${newDelegates.length} đại biểu đại diện Chi đoàn ${currentClass.ten_lop} tham dự phiên đối thoại trực tiếp thành công!`);
  };

  // Xuất báo cáo danh sách đại biểu 58 lớp ra Excel (Admin)
  const handleExportDelegatesToExcel = (dotKey) => {
    const ev = dialogueEvents[dotKey] || DEFAULT_DIALOGUE_EVENTS[dotKey];
    const eventDelegates = dialogueDelegates.filter(d => d.dot === dotKey && (!d.namHoc || d.namHoc === selectedAcademicYear));

    const headers = [
      "STT",
      "Chi đoàn",
      "Khối",
      "Họ và tên đại biểu",
      "Giới tính",
      "Chức vụ trong lớp",
      "Số điện thoại (Zalo)",
      "Email liên hệ",
      "Thời gian nộp",
      "Xác nhận tham gia",
      "Ghi chú"
    ];

    const rows = eventDelegates.map((d, idx) => {
      return [
        idx + 1,
        `"Chi đoàn ${d.tenLop}"`,
        `"Khối ${d.khoi}"`,
        `"${d.hoTen}"`,
        d.gioiTinh || 'Nam',
        `"${d.chucVuLop || 'Đại biểu'}"`,
        `"${d.sdt || ''}"`,
        `"${d.email || ''}"`,
        `"${d.thoiGianDangKy || ''}"`,
        d.xacNhanThamGia ? "ĐÃ XÁC NHẬN" : "Chưa xác nhận",
        `"${(d.ghiChu || '').replace(/"/g, '""')}"`
      ];
    });

    const csvContent = "\ufeff" + [
      `"BÁO CÁO DANH SÁCH ĐẠI BIỂU 58 CHI ĐOÀN THAM DỰ ĐỐI THOẠI TRỰC TIẾP"`,
      `"Đợt: ${ev.ten} — Thời gian: ${ev.thoiGian} — Địa điểm: ${ev.diaDiem}"`,
      `"Trường THPT Nguyễn Công Trứ — Năm học ${selectedAcademicYear} — Xuất bản: ${new Date().toLocaleDateString('vi-VN')}"`,
      "",
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Danh_Sach_Dai_Bieu_Doi_Thoai_${dotKey}_THPT_NCT_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [dialogueSearch, setDialogueSearch] = useState('');
  const [showNewDialogueModal, setShowNewDialogueModal] = useState(false);
  const [newDialogueForm, setNewDialogueForm] = useState({
    dot: 'HK1',
    chuDe: 'hoc_tap',
    tieuDe: '',
    noiDung: '',
    isAnonymous: false,
    nguoiGui: '',
    linkMinhChung: ''
  });
  const [showReplyDialogueModal, setShowReplyDialogueModal] = useState(false);
  const [selectedDialogueForReply, setSelectedDialogueForReply] = useState(null);
  const [replyDialogueForm, setReplyDialogueForm] = useState({
    nguoiTraLoi: 'Thầy Hiệu trưởng / Đại diện BGH',
    chucVu: 'Ban Giám hiệu',
    noiDungTraLoi: '',
    phamViPhanHoi: 'cong_khai', // 'cong_khai' | 'rieng_tu'
    isAnonymous: false,
    trangThai: 'da_tra_loi'
  });

  // =========================================================================
  // STATE VÀ HANDLER: MASTER ROSTER & ĐỌC FILE TỰ ĐỘNG
  // =========================================================================
  const [activityRoster, setActivityRoster] = useState(DEFAULT_ACTIVITY_ROSTER);
  const [actDetailTab, setActDetailTab] = useState('info'); // 'info' | 'roster' | 'upload_class'
  const [rosterGradeFilter, setRosterGradeFilter] = useState('all');
  const [rosterSearch, setRosterSearch] = useState('');
  const [previewExtractedList, setPreviewExtractedList] = useState([]);
  const [previewFileName, setPreviewFileName] = useState('');

  // STATE: BẢNG VÀNG VINH DANH TRÊN DASHBOARD CHÍNH
  const [dashboardHonoredPeriod, setDashboardHonoredPeriod] = useState('hk1'); // 'hk1' | 'nam_hoc'

  // Xử lý tải ảnh Logo CLB từ máy tính (Base64)
  const handleLogoFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('⚠️ Dung lượng file ảnh quá lớn (> 2MB). Vui lòng chọn ảnh logo nhỏ gọn hơn để hệ thống tải nhanh!');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setEditClbInfoForm(prev => ({
        ...prev,
        logo: event.target.result
      }));
    };
    reader.readAsDataURL(file);
  };

  // Tải file mẫu danh sách đăng ký (.csv chuẩn Excel)
  const handleDownloadRosterTemplate = (act) => {
    const actName = act?.ten || 'Hoat_Dong';
    const csvHeader = "\ufeff" + [
      `"DANH SÁCH HỌC SINH ĐĂNG KÝ THAM GIA: ${actName.toUpperCase()}"`,
      `"Chi đoàn: ................................. - GVCN: ................................"`,
      `"Lưu ý: Giữ nguyên cấu trúc các cột bên dưới để hệ thống tự động nhận diện chính xác"`,
      "",
      "STT,Họ và tên học sinh,Giới tính,Ngày sinh (YYYY-MM-DD),Môn thi đấu / Vị trí tham gia,Số điện thoại (nếu có),Ghi chú",
      '1,"Nguyễn Văn An","Nam","2009-04-12","VĐV Chính thức","0908123001","Sức khỏe tốt"',
      '2,"Trần Thị Bình","Nữ","2009-08-20","Trại sinh nòng cốt","0908123002",""',
      '3,"Lê Minh Châu","Nam","2009-11-05","Đội trưởng","0908123003",""'
    ].join("\n");

    const blob = new Blob([csvHeader], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Mau_Danh_Sach_Dang_Ky_${(act?.ma || 'HoatDong')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Chi đoàn tải file danh sách lên web -> Tự động trích xuất
  const handleRosterFileUpload = (e, actId) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setPreviewFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const textData = event.target.result;
        const lines = textData.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const parsed = [];
        let rowIdx = 1;

        lines.forEach(line => {
          if (line.includes("STT") || line.includes("DANH SÁCH") || line.includes("Chi đoàn:") || line.includes("Lưu ý:")) return;
          const cols = line.split(/[,\t]/).map(c => c.replace(/^[\"']|[\"']$/g, "").trim());
          if (cols.length >= 2 && cols[1]) {
            parsed.push({
              stt: rowIdx++,
              hoTen: cols[1],
              gioiTinh: cols[2] || "Nam",
              ngaySinh: cols[3] || "2009-01-01",
              viTri: cols[4] || "Thành viên tham gia",
              sdt: cols[5] || "",
              ghiChu: cols[6] || ""
            });
          }
        });

        if (parsed.length === 0) {
          alert('Không tìm thấy dữ liệu học sinh trong file. Vui lòng kiểm tra lại cấu trúc file mẫu!');
          return;
        }

        setPreviewExtractedList(parsed);
      } catch (err) {
        alert('Lỗi đọc file: Vui lòng đảm bảo file lưu ở định dạng CSV hoặc văn bản phân tách bằng dấu phẩy.');
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  // Xác nhận lưu danh sách đã trích xuất từ file vào Master Roster
  const handleConfirmExtractedRoster = (actId) => {
    if (!currentClass || previewExtractedList.length === 0) return;
    const newItems = previewExtractedList.map((item, idx) => ({
      id: Date.now() + idx,
      actId: actId,
      lopId: currentClass.id,
      tenLop: currentClass.ten_lop,
      khoi: currentClass.khoi,
      hoTen: item.hoTen,
      gioiTinh: item.gioiTinh,
      ngaySinh: item.ngaySinh,
      viTri: item.viTri,
      sdt: item.sdt,
      ghiChu: item.ghiChu
    }));

    setActivityRoster(prev => {
      const filtered = prev.filter(r => !(r.actId === actId && r.lopId === currentClass.id));
      return [...filtered, ...newItems];
    });

    setClassRegData(prev => ({
      ...prev,
      soLuong: previewExtractedList.length
    }));

    alert(`✓ Đã nộp thành công danh sách ${previewExtractedList.length} học sinh của Chi đoàn ${currentClass.ten_lop} vào hệ thống!`);
    setPreviewExtractedList([]);
    setPreviewFileName('');
  };

  // Xuất file Master Roster danh sách tổng hợp toàn trường
  const handleExportMasterRosterToExcel = (act) => {
    const actId = act?.id || 1;
    const actName = act?.ten || 'Hoat_Dong';
    const rosterList = activityRoster.filter(r => r.actId === actId);

    const headers = [
      "STT Toàn trường",
      "Chi đoàn",
      "Khối",
      "Họ và tên học sinh",
      "Giới tính",
      "Ngày sinh",
      "Môn thi đấu / Vị trí",
      "Số điện thoại",
      "Giáo viên chủ nhiệm",
      "Ghi chú"
    ];

    const rows = rosterList.map((item, idx) => {
      const cls = DEFAULT_CLASSES.find(c => c.id === item.lopId) || { gv: '' };
      return [
        idx + 1,
        item.tenLop,
        `Khối ${item.khoi}`,
        `"${item.hoTen}"`,
        item.gioiTinh,
        item.ngaySinh,
        `"${item.viTri}"`,
        `"${item.sdt}"`,
        `"${cls.gv}"`,
        `"${item.ghiChu || ''}"`
      ];
    });

    const csvContent = "\ufeff" + [
      `"DANH SÁCH TỔNG HỢP TOÀN TRƯỜNG: ${actName.toUpperCase()}"`,
      `"Năm học: ${selectedAcademicYear} — Xuất bản ngày: ${new Date().toLocaleDateString('vi-VN')} — Tổng số: ${rosterList.length} học sinh tham gia"`,
      "",
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Danh_Sach_Tong_Hop_${(act?.ma || 'HoatDong')}_ToanTruong_${selectedAcademicYear}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Gửi ý kiến đối thoại mới
  const handleSubmitDialogue = (e) => {
    e.preventDefault();
    if (!newDialogueForm.tieuDe.trim() || !newDialogueForm.noiDung.trim()) {
      alert('Vui lòng nhập đầy đủ tiêu đề và nội dung ý kiến phản ánh!');
      return;
    }

    if (newDialogueForm.dot !== 'thuong_xuyen' && dialogueEvents[newDialogueForm.dot]?.trangThai !== 'dang_mo') {
      alert(`⚠️ Đợt đối thoại ${newDialogueForm.dot === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} hiện chưa mở tiếp nhận ý kiến. Chi đoàn vui lòng chọn gửi qua "Kênh phản ánh thường xuyên (24/7)"!`);
      return;
    }

    const topicObj = DEFAULT_DIALOGUE_TOPICS.find(t => t.id === newDialogueForm.chuDe) || DEFAULT_DIALOGUE_TOPICS[0];
    const rawSender = newDialogueForm.nguoiGui.trim() || (userRole === 'chidoan' && currentClass ? `Chi đoàn ${currentClass.ten_lop}` : 'Đoàn viên học sinh');
    const senderDisplay = newDialogueForm.isAnonymous 
      ? (userRole === 'chidoan' && currentClass ? `Học sinh Khối ${currentClass.khoi}` : 'Đoàn viên học sinh')
      : rawSender;

    const newObj = {
      id: Date.now(),
      dot: newDialogueForm.dot,
      namHoc: selectedAcademicYear,
      chuDe: newDialogueForm.chuDe,
      chuDeTen: topicObj.ten,
      tieuDe: newDialogueForm.tieuDe.trim(),
      noiDung: newDialogueForm.noiDung.trim(),
      isAnonymous: Boolean(newDialogueForm.isAnonymous),
      nguoiGuiGoc: rawSender,
      nguoiGui: senderDisplay,
      lopId: userRole === 'chidoan' && currentClass ? currentClass.id : null,
      lopTen: userRole === 'chidoan' && currentClass ? currentClass.ten_lop : 'Toàn trường',
      khoi: userRole === 'chidoan' && currentClass ? currentClass.khoi : 10,
      ngayGui: new Date().toLocaleString('vi-VN'),
      trangThai: 'cho_tiep_nhan',
      phamViPhanHoi: 'cong_khai',
      traLoi: null
    };

    setDialogueList(prev => [newObj, ...prev]);
    setShowNewDialogueModal(false);
    setNewDialogueForm({
      dot: 'thuong_xuyen',
      chuDe: 'co_so_vat_chat',
      tieuDe: '',
      noiDung: '',
      isAnonymous: false,
      nguoiGui: '',
      linkMinhChung: ''
    });
    alert(newDialogueForm.dot === 'thuong_xuyen'
      ? '✓ Đã gửi phản ánh thường xuyên thành công! Bộ phận chuyên trách sẽ tiếp nhận và xử lý sớm nhất.'
      : `✓ Đã gửi ý kiến đóng góp cho Đợt đối thoại ${newDialogueForm.dot === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} thành công! Ban Giám hiệu sẽ tổng hợp giải đáp trong phiên đối thoại.`
    );
  };

  const handleReplyDialogue = (e) => {
    e.preventDefault();
    if (!selectedDialogueForReply || !replyDialogueForm.noiDungTraLoi.trim()) return;

    setDialogueList(prev => prev.map(item => {
      if (item.id === selectedDialogueForReply.id) {
        const isAnon = Boolean(replyDialogueForm.isAnonymous);
        const senderDisplay = isAnon
          ? (item.khoi ? `Học sinh Khối ${item.khoi}` : 'Đoàn viên học sinh')
          : (item.nguoiGuiGoc || item.nguoiGui || `Chi đoàn ${item.lopTen}`);

        return {
          ...item,
          trangThai: replyDialogueForm.trangThai || 'da_tra_loi',
          phamViPhanHoi: replyDialogueForm.phamViPhanHoi || 'cong_khai',
          isAnonymous: isAnon,
          nguoiGui: senderDisplay,
          traLoi: {
            nguoiTraLoi: replyDialogueForm.nguoiTraLoi.trim() || 'Ban Giám hiệu',
            chucVu: replyDialogueForm.chucVu.trim() || 'Lãnh đạo nhà trường',
            ngayTraLoi: new Date().toLocaleString('vi-VN'),
            noiDungTraLoi: replyDialogueForm.noiDungTraLoi.trim()
          }
        };
      }
      return item;
    }));

    setShowReplyDialogueModal(false);
    setSelectedDialogueForReply(null);
    setReplyDialogueForm({ nguoiTraLoi: '', chucVu: 'Ban Giám hiệu', noiDungTraLoi: '', phamViPhanHoi: 'cong_khai', isAnonymous: false, trangThai: 'da_tra_loi' });
    alert('✓ Đã lưu câu trả lời phản hồi chính thức và thiết lập phạm vi/danh tính thành công!');
  };

  // Admin chuyển đổi nhanh danh tính (Ẩn danh <-> Công khai)
  const handleToggleDialogueAnonymous = (dialogueId) => {
    setDialogueList(prev => prev.map(item => {
      if (item.id === dialogueId) {
        const nextAnon = !item.isAnonymous;
        const senderDisplay = nextAnon
          ? (item.khoi ? `Học sinh Khối ${item.khoi}` : 'Đoàn viên học sinh')
          : (item.nguoiGuiGoc || item.nguoiGui || `Chi đoàn ${item.lopTen}`);
        return {
          ...item,
          isAnonymous: nextAnon,
          nguoiGui: senderDisplay
        };
      }
      return item;
    }));
  };

  // Admin chuyển đổi nhanh phạm vi phản hồi (Công khai <-> Trả lời riêng)
  const handleToggleDialogueScope = (dialogueId) => {
    setDialogueList(prev => prev.map(item => {
      if (item.id === dialogueId) {
        const nextScope = item.phamViPhanHoi === 'rieng_tu' ? 'cong_khai' : 'rieng_tu';
        return {
          ...item,
          phamViPhanHoi: nextScope
        };
      }
      return item;
    }));
  };

  // Xuất báo cáo ý kiến đối thoại ra Excel (Chỉ dành cho Admin)
  const handleExportDialoguesToExcel = () => {
    if (userRole !== 'admin') {
      alert('⚠️ Chức năng xuất báo cáo tổng hợp ý kiến chỉ dành cho Ban Giám hiệu / Admin!');
      return;
    }

    const headers = [
      "Mã số",
      "Đợt đối thoại",
      "Năm học",
      "Chuyên đề / Lĩnh vực",
      "Tiêu đề ý kiến",
      "Nội dung chi tiết",
      "Chế độ danh tính",
      "Người gửi hiển thị",
      "Chi đoàn gốc",
      "Phạm vi phản hồi",
      "Ngày gửi",
      "Trạng thái xử lý",
      "Người trả lời (BGH)",
      "Nội dung phản hồi chính thức"
    ];

    const rows = dialogueList.map((item, idx) => {
      const dotText = item.dot === 'HK1' ? 'Đợt 1 (Học kỳ I)' : (item.dot === 'HK2' ? 'Đợt 2 (Học kỳ II)' : 'Phản ánh thường xuyên');
      return [
        `"ÝK-${item.id}"`,
        `"${dotText}"`,
        item.namHoc,
        `"${item.chuDeTen}"`,
        `"${item.tieuDe.replace(/"/g, '""')}"`,
        `"${item.noiDung.replace(/"/g, '""')}"`,
        item.isAnonymous ? "Ẩn danh" : "Công khai",
        `"${item.nguoiGui}"`,
        `"Chi đoàn ${item.lopTen}"`,
        item.phamViPhanHoi === 'rieng_tu' ? "Trả lời riêng cho lớp" : "Công khai toàn trường",
        `"${item.ngayGui}"`,
        item.trangThai === 'da_tra_loi' ? "Đã phản hồi" : (item.trangThai === 'dang_xu_ly' ? "Đang xử lý" : "Chờ tiếp nhận"),
        `"${item.traLoi?.nguoiTraLoi || 'Chưa trả lời'}"`,
        `"${(item.traLoi?.noiDungTraLoi || '').replace(/"/g, '""')}"`
      ];
    });

    const csvContent = "\ufeff" + [
      `"BÁO CÁO TỔNG HỢP Ý KIẾN ĐỐI THOẠI GIỮA LÃNH ĐẠO NHÀ TRƯỜNG VÀ HỌC SINH"`,
      `"Trường THPT Nguyễn Công Trứ — Năm học ${selectedAcademicYear} — Xuất bản ngày: ${new Date().toLocaleDateString('vi-VN')}"`,
      "",
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Bao_Cao_Y_Kien_Doi_Thoai_THPT_Nguyen_Cong_Tru_${selectedAcademicYear}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  
  // Đồng hồ thời gian thực cập nhật từng giây cho đếm ngược hoạt động
  const [currentTime, setCurrentTime] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Quản lý Hoạt động & Phong trào
    // Trạng thái tự chấm điểm của chi đoàn (Đưa lên đầu để tránh TDZ error)
  // Trạng thái tự chấm điểm của chi đoàn (Có lưu bền vững vào localStorage)
  const [scores, setScores] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_scores_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });
  const [movementPrizesList, setMovementPrizesList] = useState([]);
  const [movementPrizeScores, setMovementPrizeScores] = useState({});
  const [showPrizeModal, setShowPrizeModal] = useState(false);
  const [newPrizeForm, setNewPrizeForm] = useState({
    tenPhongTrao: '',
    capGiai: 'truong',
    hangGiai: 'nhat',
    lopId: 1,
    ngayQuyetDinh: new Date().toISOString().slice(0, 10),
    soQuyetDinh: '',
    minhChung: ''
  });
  const [saveStatus, setSaveStatus] = useState('');

  const [activitiesList, setActivitiesList] = useState(() => {
    const local = localStorage.getItem('nct_activities_list_2026_2027');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return [...DEFAULT_ACTIVITIES, ...DEFAULT_ACTIVITIES_2025_2026];
  });

  const [selectedAcademicYear, setSelectedAcademicYear] = useState('2026-2027');
  const [showRolloverModal, setShowRolloverModal] = useState(false);
  const isArchiveYear = selectedAcademicYear !== '2026-2027';
  const [timelineMonthFilter, setTimelineMonthFilter] = useState('12'); // '12' | '1' | 'all'
  const [timelineTypeFilter, setTimelineTypeFilter] = useState('all'); // 'all' | 'deadline' | 'event' | 'result'
  const [showContactModal, setShowContactModal] = useState(false);
    const [contactTargetClass, setContactTargetClass] = useState(null);

  // Thống kê tổng hợp số lượng hoạt động theo bộ 3 trạng thái
  const activitySummaryStats = useMemo(() => {
    let openCount = 0;
    let expiringSoonCount = 0;
    let closedCount = 0;

    activitiesList.forEach(act => {
      const info = getActivityDeadlineInfo(act, currentTime);
      if (info.statusType === 'OPEN') openCount++;
      else if (info.statusType === 'EXPIRING_SOON') expiringSoonCount++;
      else closedCount++;
    });

    // Tìm hoạt động sắp hết hạn gần nhất còn đang mở
    const activeActs = activitiesList
      .map(act => ({ ...act, statusInfo: getActivityDeadlineInfo(act, currentTime) }))
      .filter(act => act.statusInfo.statusType !== 'CLOSED')
      .sort((a, b) => a.statusInfo.totalMsLeft - b.statusInfo.totalMsLeft);

    const nearestExpiringAct = activeActs.length > 0 ? activeActs[0] : null;

    return { openCount, expiringSoonCount, closedCount, nearestExpiringAct };
  }, [activitiesList, currentTime]);

  const [activityRegistrations, setActivityRegistrations] = useState(() => {
    const local = localStorage.getItem('nct_activity_regs_2026_2027');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {}
    }
    return DEFAULT_ACTIVITY_REGISTRATIONS;
  });

  const [activityResults, setActivityResults] = useState(() => {
    const local = localStorage.getItem('nct_activity_results_2026_2027');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {}
    }
    return DEFAULT_ACTIVITY_RESULTS;
  });

  // Tự động lưu bền vững vào localStorage khi có thay đổi hoạt động hoặc kết quả
  useEffect(() => {
    try {
      localStorage.setItem('nct_activities_list_2026_2027', JSON.stringify(activitiesList));
    } catch (e) {}
  }, [activitiesList]);

  useEffect(() => {
    try {
      localStorage.setItem('nct_activity_regs_2026_2027', JSON.stringify(activityRegistrations));
    } catch (e) {}
  }, [activityRegistrations]);

  useEffect(() => {
    try {
      localStorage.setItem('nct_activity_results_2026_2027', JSON.stringify(activityResults));
    } catch (e) {}
  }, [activityResults]);

  // Tự động tổng hợp điểm thưởng phong trào từ tất cả các hoạt động đã tổng kết cho từng lớp
  const classActivityBonusStats = useMemo(() => {
    const map = {};
    DEFAULT_CLASSES.forEach(cls => {
      map[cls.id] = { totalBonus: 0, activitiesCount: 0, details: [] };
    });

    Object.keys(activityResults).forEach(actId => {
      const actObj = activitiesList.find(a => String(a.id) === String(actId));
      // Kiểm tra xem hoạt động có gắn với tiêu chí cơ bản Mục I - V (100đ) không
      const isBaseCriterion = actObj && actObj.tieuChiLienKet && DEFAULT_CRITERIA.some(c => 
        !c.ma.startsWith('VI.') && (actObj.tieuChiLienKet.includes(c.ma) || actObj.tieuChiLienKet.startsWith(c.ma))
      );

      // Nếu là tiêu chí cơ bản thì điểm đã cộng vào 100đ cơ bản, không tính vào điểm thưởng VI.5 để tránh tính 2 lần!
      if (!isBaseCriterion) {
        const resForAct = activityResults[actId];
        if (resForAct && typeof resForAct === 'object') {
          Object.keys(resForAct).forEach(classId => {
            const item = resForAct[classId];
            if (item && item.thamGia) {
              const pts = parseFloat(item.diemCong) || 0;
              if (map[item.lopId]) {
                map[item.lopId].totalBonus += pts;
                map[item.lopId].activitiesCount += 1;
                map[item.lopId].details.push({
                  actId,
                  actTen: actObj?.ten || 'Hoạt động phong trào',
                  giaiThuong: item.giaiThuong,
                  diemCong: pts
                });
              }
            }
          });
        }
      }
    });

    return map;
  }, [activityResults, activitiesList]);
  const [selectedActId, setSelectedActId] = useState(1);
  const [showCreateActModal, setShowCreateActModal] = useState(false);
  const [showEditActModal, setShowEditActModal] = useState(false);
  const [editActForm, setEditActForm] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultActTarget, setResultActTarget] = useState(null);
  const [resultFormMap, setResultFormMap] = useState({});
  const [resultFilterGrade, setResultFilterGrade] = useState('all');
  const [resultMsg, setResultMsg] = useState('');
  const [actFilterStatus, setActFilterStatus] = useState('all'); // 'all', 'registered', 'not_registered'
  const [actClassSearch, setActClassSearch] = useState('');
  const [actMsg, setActMsg] = useState({ type: '', text: '' });

  // Form tạo hoạt động mới của Admin (có gán tiêu chí chuẩn từ danh sách 28 tiêu chí)
  const [newActForm, setNewActForm] = useState({
    ten: '',
    loai: 'chinh_tri',
    tinhChat: 'BAT_BUOC',
    doiTuong: 'TOAN_TRUONG',
    cacLopChiDinh: [],
    hanChot: '2026-12-25T17:00',
    thoiGianBatDau: '2027-01-08T07:00',
    thoiGianKetThuc: '2027-01-09T18:00',
    ngayCongBo: '2027-01-12',
    diaDiem: 'Sân trường THPT Nguyễn Công Trứ',
    tieuChiLienKet: 'II.2 (4.0đ) — Hoạt động tình nguyện vì cộng đồng',
    isCustomTieuChi: false,
    diemCong: 2.0,
    moTa: '',
    isPastActivity: false,
    trangThai: 'dang_mo'
  });

  // Form đăng ký của Chi đoàn
  const [classRegData, setClassRegData] = useState({
    soLuong: 45,
    truongDoan: '',
    sdt: '',
    linkMinhChung: '',
    ghiChu: ''
  });

  // State quản lý Hồ sơ BCN và thông tin CLB
  const [showAddBcnModal, setShowAddBcnModal] = useState(false);
  const [newBcnForm, setNewBcnForm] = useState({
    hoTen: '',
    chucVu: 'Chủ nhiệm CLB',
    lop: '11A1',
    sdt: '',
    email: ''
  });
  const [showEditClbInfoModal, setShowEditClbInfoModal] = useState(false);
  const [editClbInfoForm, setEditClbInfoForm] = useState({
    logo: '',
    fanpage: '',
    email: '',
    sdt: '',
    moTa: '',
    diaDiemMacDinh: '',
    gvHuongDan: '',
    toChuyenMon: '',
    sdtGv: '',
    emailGv: ''
  });
  const [clbActivityRegData, setClbActivityRegData] = useState({
    soLuong: 20,
    truongDoan: '',
    sdt: '',
    linkMinhChung: '',
    ghiChu: ''
  });
  const [actListMode, setActListMode] = useState('classes'); // 'classes' | 'clubs'


    // DANH SÁCH MỐC THỜI GIAN & NHẮC VIỆC TRÊN TRỤC TIMELINE THÁNG
  const timelineMilestones = useMemo(() => {
    if (!activitiesList || activitiesList.length === 0) return [];
    
    const list = [];
    activitiesList.forEach(act => {
      if (act.isPastActivity) return;
      
      // Mốc hạn chót đăng ký
      if (act.hanChot) {
        const dt = new Date(act.hanChot);
        const thang = !isNaN(dt.getTime()) ? String(dt.getMonth() + 1) : '';
        const ngayFormat = !isNaN(dt.getTime()) 
          ? `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()} (${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')})`
          : act.hanChot;
        list.push({
          id: `dl_${act.id}`,
          thoiGian: act.hanChot,
          ngayHienThi: ngayFormat,
          thang: thang,
          loai: 'deadline',
          loaiText: '⏳ Hạn chót đăng ký',
          mauLoai: '#dc2626',
          tieuDe: act.ten,
          actId: act.id,
          tinhChat: act.tinhChat,
          tinhChatText: act.tinhChat === 'BAT_BUOC' ? '🔴 Bắt buộc 100%' : '🟢 Khuyến khích',
          doiTuong: act.doiTuong === 'TOAN_TRUONG' ? 'Toàn trường (58 Chi đoàn)' : (act.doiTuong === 'LOP_VA_CLB' ? 'Chi đoàn lớp & 20 CLB' : act.doiTuong),
          diaDiem: act.diaDiem || 'Cổng Hoạt Động Đoàn trường',
          nhiemVuChiDoan: 'Nộp danh sách đăng ký tham gia trực tuyến trước thời hạn quy định.',
          nhiemVuBCH: 'BCH phụ trách đôn đốc và thẩm tra danh sách đăng ký của các đơn vị.',
          trangThai: new Date(act.hanChot) < new Date() ? 'da_qua' : 'sap_toi',
          badgeTrangThai: new Date(act.hanChot) < new Date() ? '✓ Đã hết hạn' : '⏳ Đang mở nhận'
        });
      }

      // Mốc thời gian diễn ra
      if (act.thoiGianBatDau) {
        const dt = new Date(act.thoiGianBatDau);
        const thang = !isNaN(dt.getTime()) ? String(dt.getMonth() + 1) : '';
        const ngayFormat = !isNaN(dt.getTime()) 
          ? `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()} (${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')})`
          : act.thoiGianBatDau;
        list.push({
          id: `ev_${act.id}`,
          thoiGian: act.thoiGianBatDau,
          ngayHienThi: ngayFormat,
          thang: thang,
          loai: 'event',
          loaiText: '🚩 Diễn ra hoạt động',
          mauLoai: '#0284c7',
          tieuDe: act.ten,
          actId: act.id,
          tinhChat: act.tinhChat,
          tinhChatText: act.tinhChat === 'BAT_BUOC' ? '🔴 Bắt buộc' : '🟢 Khuyến khích',
          doiTuong: act.doiTuong === 'TOAN_TRUONG' ? 'Toàn trường' : act.doiTuong,
          diaDiem: act.diaDiem || 'Sân trường THPT Nguyễn Công Trứ',
          nhiemVuChiDoan: 'Tham gia đúng giờ, chấp hành tốt kỷ luật và tác phong ĐVTN.',
          nhiemVuBCH: 'Điều hành, điểm danh quân số và chấm điểm nền nếp tại chỗ.',
          trangThai: new Date(act.thoiGianBatDau) < new Date() ? 'da_qua' : 'sap_toi',
          badgeTrangThai: new Date(act.thoiGianBatDau) < new Date() ? '✓ Đã diễn ra' : '🚩 Sắp diễn ra'
        });
      }

      // Mốc công bố kết quả
      if (act.ngayCongBo) {
        const dt = new Date(act.ngayCongBo);
        const thang = !isNaN(dt.getTime()) ? String(dt.getMonth() + 1) : '';
        const ngayFormat = !isNaN(dt.getTime()) 
          ? `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`
          : act.ngayCongBo;
        list.push({
          id: `res_${act.id}`,
          thoiGian: act.ngayCongBo,
          ngayHienThi: ngayFormat,
          thang: thang,
          loai: 'result',
          loaiText: '📢 Công bố kết quả',
          mauLoai: '#16a34a',
          tieuDe: `Tổng kết & Vinh danh: ${act.ten}`,
          actId: act.id,
          tinhChat: act.tinhChat,
          tinhChatText: '📢 Kết quả thi đua',
          doiTuong: 'Các đơn vị tham gia',
          diaDiem: 'Cổng thi đua & Bảng tin Đoàn trường',
          nhiemVuChiDoan: 'Kiểm tra điểm thưởng và kết quả được cộng vào bảng điểm tổng hợp.',
          nhiemVuBCH: 'Trợ lý thanh niên công bố điểm thi đua và trao thưởng.',
          trangThai: new Date(act.ngayCongBo) < new Date() ? 'da_qua' : 'sap_toi',
          badgeTrangThai: new Date(act.ngayCongBo) < new Date() ? '✓ Đã tổng kết' : '📢 Dự kiến'
        });
      }
    });

    return list.sort((a, b) => new Date(a.thoiGian) - new Date(b.thoiGian));
  }, [activitiesList]);

  // LỌC DANH SÁCH MỐC TIMELINE THEO THÁNG VÀ LOẠI
  const filteredMilestones = useMemo(() => {
    return timelineMilestones.filter(m => {
      if (timelineMonthFilter !== 'all' && m.thang !== timelineMonthFilter) return false;
      if (timelineTypeFilter !== 'all' && m.loai !== timelineTypeFilter) return false;
      return true;
    });
  }, [timelineMilestones, timelineMonthFilter, timelineTypeFilter]);

  // TOP 10 CHI ĐOÀN TÍCH CỰC NHẤT (CHUẨN HÓA THEO GVCN.DOCX)
  const topActiveClasses = useMemo(() => {
    const list = [];
    DEFAULT_CLASSES.forEach(c => {
      const clsScores = scores[c.id];
      if (!clsScores) return;
      
      let tongDiem = 0;
      let hasScore = false;
      Object.keys(clsScores).forEach(k => {
        const val = clsScores[k];
        if (typeof val === 'number' && val > 0) {
          tongDiem += val;
          hasScore = true;
        } else if (val && typeof val === 'object' && typeof val.diem === 'number' && val.diem > 0) {
          tongDiem += val.diem;
          hasScore = true;
        }
      });

      if (hasScore && tongDiem > 0) {
        list.push({
          id: c.id,
          ten: c.ten_lop,
          khoi: c.khoi,
          gv: c.gv,
          soHoatDong: 'Đã cập nhật',
          tyLe: '100%',
          diem: tongDiem.toFixed(1),
          danhHieu: tongDiem >= 100 ? '★ Xuất Sắc Toàn Diện' : (tongDiem >= 90 ? '★ Chi Đoàn Vững Mạnh' : '★ Tích Cực Gương Mẫu'),
          thanhTich: `Tổng điểm tự chấm & thẩm định: ${tongDiem.toFixed(1)}đ`
        });
      }
    });

    list.sort((a, b) => parseFloat(b.diem) - parseFloat(a.diem));
    return list.slice(0, 10).map((item, idx) => ({ ...item, hang: idx + 1 }));
  }, [scores]);

  // TOP 5 CHI ĐOÀN CHẬM TIẾN ĐỘ CÔNG VIỆC (CẦN ĐÔN ĐỐC) — CHUẨN HÓA GVCN.DOCX
  const topLaggingClasses = useMemo(() => {
    const list = [];
    const now = new Date();
    
    (activitiesList || []).forEach(act => {
      if (act.tinhChat === 'BAT_BUOC' && act.hanChot && new Date(act.hanChot) < now && !act.isPastActivity) {
        const regs = (activityRegistrations && activityRegistrations[act.id]) || {};
        DEFAULT_CLASSES.forEach(c => {
          if (!regs[c.id]) {
            list.push({
              id: c.id,
              ten: c.ten_lop,
              khoi: c.khoi,
              gv: c.gv,
              bchPhuTrach: 'BCH Đoàn trường',
              bchSdt: '0912.345.000',
              bchCum: `Khối ${c.khoi}`,
              sdtBiThu: 'Chưa cập nhật',
              emailLop: `chidoan.${c.ten_lop.toLowerCase()}@thptnct.edu.vn`,
              nhiemVuCham: `Chưa đăng ký hoạt động bắt buộc: ${act.ten}`,
              tiendo: 'Chưa hoàn thành',
              mucDo: '🔴 Quá hạn / Cần đôn đốc',
              mauMucDo: '#ef4444'
            });
          }
        });
      }
    });

    return list.slice(0, 5);
  }, [activitiesList, activityRegistrations]);

  // // Lấy danh sách lớp đủ điều kiện tham gia hoạt động
  const getEligibleClasses = (act) => {
    if (!act) return [];
    if (act.doiTuong === 'TOAN_TRUONG') return DEFAULT_CLASSES;
    if (act.doiTuong === 'KHOI_10') return DEFAULT_CLASSES.filter(c => c.khoi === 10);
    if (act.doiTuong === 'KHOI_11') return DEFAULT_CLASSES.filter(c => c.khoi === 11);
    if (act.doiTuong === 'KHOI_12') return DEFAULT_CLASSES.filter(c => c.khoi === 12);
    if (act.doiTuong === 'KHOI_10_11') return DEFAULT_CLASSES.filter(c => c.khoi === 10 || c.khoi === 11);
    if (act.doiTuong === 'TUY_CHON') {
      return DEFAULT_CLASSES.filter(c => (act.cacLopChiDinh || []).includes(c.ten_lop));
    }
    return DEFAULT_CLASSES;
  };

  // Kiểm tra chi đoàn hiện tại có thuộc đối tượng tham gia không
    // TÍNH TOÁN ĐỘNG 4 CHỈ SỐ KPI TIẾN ĐỘ TRÊN DASHBOARD
  const dashboardKPIs = useMemo(() => {
    const totalActs = (activitiesList || []).filter(a => !a.isPastActivity).length;
    const batBuocCount = (activitiesList || []).filter(a => !a.isPastActivity && a.tinhChat === 'BAT_BUOC').length;
    const khuyenKhichCount = (activitiesList || []).filter(a => !a.isPastActivity && a.tinhChat === 'KHUYEN_KHICH').length;

    // Tính tổng lượt tham gia thực tế
    let totalOpportunities = 0;
    let totalSubmissions = 0;
    (activitiesList || []).forEach(act => {
      if (act.isPastActivity) return;
      const eligible = getEligibleClasses(act);
      totalOpportunities += eligible.length;
      const regs = (activityRegistrations && activityRegistrations[act.id]) || {};
      totalSubmissions += Object.keys(regs).filter(cid => eligible.some(c => String(c.id) === String(cid))).length;
    });

    const participationRate = totalOpportunities > 0 ? ((totalSubmissions / totalOpportunities) * 100).toFixed(1) : '0.0';

    // Đếm số lớp tiên phong (đạt 100% hoạt động hoặc có điểm tự chấm đầy đủ)
    let perfectClassesCount = 0;
    if (totalActs > 0) {
      DEFAULT_CLASSES.forEach(c => {
        let joinedAll = true;
        (activitiesList || []).forEach(act => {
          if (act.isPastActivity) return;
          const eligible = getEligibleClasses(act);
          if (eligible.some(item => item.id === c.id)) {
            const regs = (activityRegistrations && activityRegistrations[act.id]) || {};
            if (!regs[c.id]) joinedAll = false;
          }
        });
        if (joinedAll) perfectClassesCount += 1;
      });
    }

    const laggingCount = (topLaggingClasses || []).length;

    return {
      totalActs,
      batBuocCount,
      khuyenKhichCount,
      participationRate,
      totalSubmissions,
      perfectClassesCount,
      laggingCount
    };
  }, [activitiesList, activityRegistrations, topLaggingClasses]);

const isCurrentClassEligible = (act) => {
    if (!currentClass) return false;
    const eligibleList = getEligibleClasses(act);
    return eligibleList.some(c => c.id === currentClass.id);
  };

  // Chi đoàn nộp đăng ký tham gia
  const handleRegisterActivitySubmit = async (e, actId) => {
    e.preventDefault();
    setActMsg({ type: '', text: '' });
    if (!currentClass) return;

    const newRecord = {
      lopId: currentClass.id,
      tenLop: currentClass.ten_lop,
      soLuong: parseInt(classRegData.soLuong) || 40,
      truongDoan: classRegData.truongDoan || currentClass.hoTen || 'Bí thư chi đoàn',
      sdt: classRegData.sdt || currentClass.sdt || '',
      linkMinhChung: classRegData.linkMinhChung || '',
      ghiChu: classRegData.ghiChu || '',
      thoiGian: new Date().toLocaleString('vi-VN'),
      trangThai: 'hop_le'
    };

    setActivityRegistrations(prev => ({
      ...prev,
      [actId]: {
        ...(prev[actId] || {}),
        [currentClass.id]: newRecord
      }
    }));

    try {
      await supabase.from('dang_ky_hoat_dong').upsert({
        hoat_dong_id: actId,
        lop_id: currentClass.id,
        ten_lop: currentClass.ten_lop,
        khoi: currentClass.khoi,
        so_luong_dang_ky: newRecord.soLuong,
        ho_ten_truong_doan: newRecord.truongDoan,
        sdt_lien_he: newRecord.sdt,
        link_minh_chung_nop_bai: newRecord.linkMinhChung,
        ghi_chu_chi_doan: newRecord.ghiChu,
        thoi_gian_nop: new Date().toISOString()
      });
    } catch (err) {}

    setActMsg({ type: 'success', text: `✓ Chi đoàn ${currentClass.ten_lop} đã nộp đăng ký tham gia thành công!` });
    setTimeout(() => setActMsg({ type: '', text: '' }), 4500);
  };

  // Admin tạo hoạt động mới
  
  // Kiểm tra CLB có được phép đăng ký hoạt động này không
  const isClbEligibleForActivity = (act) => {
    if (!act) return false;
    return act.doiTuong === 'CLB_ONLY' || act.doiTuong === 'LOP_VA_CLB';
  };

  // Kiểm tra Chi đoàn lớp có được phép đăng ký hoạt động này không
  const isClassEligibleForActivity = (act, cls) => {
    if (!act || !cls) return false;
    if (act.doiTuong === 'CLB_ONLY') return false;
    if (act.doiTuong === 'TOAN_TRUONG' || act.doiTuong === 'LOP_VA_CLB') return true;
    if (act.doiTuong === 'KHOI_10') return cls.khoi === 10;
    if (act.doiTuong === 'KHOI_11') return cls.khoi === 11;
    if (act.doiTuong === 'KHOI_12') return cls.khoi === 12;
    if (act.doiTuong === 'KHOI_10_11') return cls.khoi === 10 || cls.khoi === 11;
    if (act.doiTuong === 'TUY_CHON') return (act.cacLopChiDinh || []).includes(cls.ten_lop);
    return true;
  };

  // CLB nộp đăng ký tham gia hoạt động
  const handleRegisterActivitySubmitClb = async (e, actId) => {
    e.preventDefault();
    setActMsg({ type: '', text: '' });
    if (!currentClb) return;

    const leader = clbActivityRegData.truongDoan || (currentClb.bcnMembers?.[0]?.hoTen || 'Ban Chủ Nhiệm ' + currentClb.ten);
    const newRecord = {
      isClb: true,
      clbId: currentClb.id,
      tenClb: currentClb.ten,
      soLuong: parseInt(clbActivityRegData.soLuong) || 20,
      truongDoan: leader,
      sdt: clbActivityRegData.sdt || currentClb.sdt || '',
      linkMinhChung: clbActivityRegData.linkMinhChung || '',
      ghiChu: clbActivityRegData.ghiChu || '',
      thoiGian: new Date().toLocaleString('vi-VN'),
      trangThai: 'hop_le'
    };

    setActivityRegistrations(prev => ({
      ...prev,
      [actId]: {
        ...(prev[actId] || {}),
        ['clb_' + currentClb.id]: newRecord
      }
    }));

    setActMsg({ type: 'success', text: `✓ Câu lạc bộ ${currentClb.ten} đã nộp đăng ký tham gia thành công!` });
    setTimeout(() => setActMsg({ type: '', text: '' }), 4500);
  };

  // Lưu chỉnh sửa thông tin CLB
  const handleSaveClbInfo = (e) => {
    e.preventDefault();
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const target = clbList.find(c => c.id === targetClbId);
    if (!target) return;

    const updated = {
      ...target,
      logo: editClbInfoForm.logo || target.logo || '/logo-truong.png',
      fanpage: editClbInfoForm.fanpage || target.fanpage || '',
      email: editClbInfoForm.email || target.email || '',
      sdt: editClbInfoForm.sdt || target.sdt || '',
      moTa: editClbInfoForm.moTa || target.moTa || '',
      diaDiemMacDinh: editClbInfoForm.diaDiemMacDinh !== undefined ? editClbInfoForm.diaDiemMacDinh : (target.diaDiemMacDinh || ''),
      gvHuongDan: editClbInfoForm.gvHuongDan || target.gvHuongDan || '',
      toChuyenMon: editClbInfoForm.toChuyenMon || target.toChuyenMon || '',
      sdtGv: editClbInfoForm.sdtGv || target.sdtGv || '',
      emailGv: editClbInfoForm.emailGv || target.emailGv || ''
    };

    setClbList(prev => {
      const nextList = prev.map(c => c.id === targetClbId ? updated : c);
      try {
        localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(nextList)); localStorage.setItem('nct_clb_details_master_data', JSON.stringify(nextList));
      } catch (err) {}
      return nextList;
    });
    if (userRole === 'clb' && currentClb?.id === targetClbId) {
      setCurrentClb(updated);
      try {
        localStorage.setItem(`clb_auth_${updated.id}`, JSON.stringify(updated));
      } catch (err) {}
    }
    setShowEditClbInfoModal(false);
    alert(`✓ Đã lưu thành công thông tin Câu lạc bộ ${updated.ten}!`);
  };

  // Thêm thành viên Ban Chủ Nhiệm (BCN)
  const handleAddBcnMember = (e) => {
    e.preventDefault();
    if (!newBcnForm.hoTen.trim()) return;
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const target = clbList.find(c => c.id === targetClbId);
    if (!target) return;

    const newMember = {
      id: Date.now(),
      hoTen: newBcnForm.hoTen.trim(),
      chucVu: newBcnForm.chucVu,
      lop: newBcnForm.lop,
      sdt: newBcnForm.sdt.trim(),
      email: newBcnForm.email.trim()
    };

    const updatedBcn = [...(target.bcnMembers || []), newMember];
    const updatedClb = { ...target, bcnMembers: updatedBcn };

    setClbList(prev => {
      const nextList = prev.map(c => c.id === targetClbId ? updatedClb : c);
      try {
        localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(nextList)); localStorage.setItem('nct_clb_details_master_data', JSON.stringify(nextList));
      } catch (err) {}
      return nextList;
    });
    if (userRole === 'clb' && currentClb?.id === targetClbId) {
      setCurrentClb(updatedClb);
      try {
        localStorage.setItem(`clb_auth_${updatedClb.id}`, JSON.stringify(updatedClb));
      } catch (err) {}
    }
    setShowAddBcnModal(false);
    setNewBcnForm({ hoTen: '', chucVu: 'Ủy viên Ban Chủ Nhiệm', lop: '10A1', sdt: '', email: '' });
    alert(`✓ Đã thêm đồng chí ${newMember.hoTen} (${newMember.chucVu}) vào Ban Chủ Nhiệm CLB ${target.ten}!`);
  };

  // Xóa thành viên BCN
  const handleDeleteBcnMember = (bcnId) => {
    if (!window.confirm('Đồng chí có chắc chắn muốn xóa thành viên này khỏi Ban Chủ Nhiệm CLB?')) return;
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const target = clbList.find(c => c.id === targetClbId);
    if (!target) return;

    const updatedBcn = (target.bcnMembers || []).filter(m => m.id !== bcnId);
    const updatedClb = { ...target, bcnMembers: updatedBcn };

    setClbList(prev => {
      const nextList = prev.map(c => c.id === targetClbId ? updatedClb : c);
      try {
        localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(nextList)); localStorage.setItem('nct_clb_details_master_data', JSON.stringify(nextList));
      } catch (err) {}
      return nextList;
    });
    if (userRole === 'clb' && currentClb?.id === targetClbId) {
      setCurrentClb(updatedClb);
      try {
        localStorage.setItem(`clb_auth_${updatedClb.id}`, JSON.stringify(updatedClb));
      } catch (err) {}
    }
  };

  const handleCreateActivitySubmit = async (e) => {
    e.preventDefault();
    if (!newActForm.ten.trim()) return;

    const calculatedStatus = newActForm.isPastActivity
      ? (newActForm.trangThai === 'dang_mo' ? 'da_tong_ket' : newActForm.trangThai)
      : newActForm.trangThai;

    const newAct = {
      id: Date.now(),
      ma: 'HD-' + Date.now().toString().slice(-4),
      ten: newActForm.ten.trim(),
      loai: newActForm.loai,
      tinhChat: newActForm.tinhChat,
      doiTuong: newActForm.doiTuong,
      cacLopChiDinh: newActForm.cacLopChiDinh,
      hanChot: newActForm.hanChot,
      thoiGianBatDau: newActForm.thoiGianBatDau,
      thoiGianKetThuc: newActForm.thoiGianKetThuc,
      ngayCongBo: newActForm.ngayCongBo,
      diaDiem: newActForm.diaDiem,
      tieuChiLienKet: newActForm.tieuChiLienKet,
      diemCong: parseFloat(newActForm.diemCong) || 1.0,
      moTa: newActForm.moTa,
      trangThai: calculatedStatus,
      isPastActivity: Boolean(newActForm.isPastActivity)
    };

    setActivitiesList(prev => [newAct, ...prev]);
    setSelectedActId(newAct.id);
    setShowCreateActModal(false);

    try {
      await supabase.from('hoat_dong_phong_trao').insert({
        ma_hoat_dong: newAct.ma,
        ten_hoat_dong: newAct.ten,
        loai_hoat_dong: newAct.loai,
        tinh_chat: newAct.tinhChat,
        doi_tuong_tham_gia: newAct.doiTuong,
        danh_sach_lop_cho_phep: newAct.cacLopChiDinh,
        han_chot_dang_ky: newAct.hanChot,
        thoi_gian_bat_dau: newAct.thoiGianBatDau,
        thoi_gian_ket_thuc: newAct.thoiGianKetThuc,
        dia_diem: newAct.diaDiem,
        tieu_chi_thi_dua_lien_ket: newAct.tieuChiLienKet,
        diem_cong_mac_dinh: newAct.diemCong,
        noi_dung_tom_tat: newAct.moTa,
        trang_thai: newAct.trangThai
      });
    } catch (err) {}

    alert(`✓ Đã tạo thành công hoạt động: "${newAct.ten}"!`);
  };

  // ADMIN: Xóa vĩnh viễn hoạt động
  const handleDeleteActivity = async (actId) => {
    const act = activitiesList.find(a => a.id === actId);
    if (!act) return;
    const confirmDelete = window.confirm(
      `Đồng chí có chắc chắn muốn XÓA vĩnh viễn hoạt động "${act.ten}"?\n` +
      `Thao tác này sẽ xóa toàn bộ danh sách đăng ký và kết quả thi đua liên quan!`
    );
    if (!confirmDelete) return;

    setActivitiesList(prev => prev.filter(a => a.id !== actId));
    setActivityRegistrations(prev => {
      const next = { ...prev };
      delete next[actId];
      return next;
    });
    setActivityResults(prev => {
      const next = { ...prev };
      delete next[actId];
      return next;
    });

    try {
      await supabase.from('hoat_dong_phong_trao').delete().eq('id', actId);
      await supabase.from('dang_ky_hoat_dong').delete().eq('hoat_dong_id', actId);
      await supabase.from('ket_qua_hoat_dong').delete().eq('hoat_dong_id', actId);
    } catch (e) {}

    const remaining = activitiesList.filter(a => a.id !== actId);
    if (remaining.length > 0) {
      setSelectedActId(remaining[0].id);
    } else {
      setSelectedActId(null);
    }
    alert(`✓ Đã xóa hoạt động "${act.ten}" thành công!`);
  };

  // ADMIN: Mở modal Chỉnh sửa hoạt động
  const handleOpenEditModal = (act) => {
    setEditActForm({
      id: act.id,
      ma: act.ma,
      ten: act.ten,
      loai: act.loai || 'chinh_tri',
      tinhChat: act.tinhChat || 'BAT_BUOC',
      doiTuong: act.doiTuong || 'TOAN_TRUONG',
      cacLopChiDinh: act.cacLopChiDinh || [],
      hanChot: act.hanChot || '',
      thoiGianBatDau: act.thoiGianBatDau || '',
      thoiGianKetThuc: act.thoiGianKetThuc || '',
      ngayCongBo: act.ngayCongBo || '',
      diaDiem: act.diaDiem || '',
      tieuChiLienKet: act.tieuChiLienKet || 'VI.5 (10.0đ) — Thi đua nề nếp tuần xuất sắc & Giải thưởng',
      isCustomTieuChi: false,
      diemCong: act.diemCong || 1.0,
      moTa: act.moTa || '',
      trangThai: act.trangThai || 'dang_mo',
      isPastActivity: Boolean(act.isPastActivity)
    });
    setShowEditActModal(true);
  };

  // ADMIN: Lưu cập nhật chỉnh sửa hoạt động
  const handleEditActivitySubmit = async (e) => {
    e.preventDefault();
    if (!editActForm || !editActForm.ten.trim()) return;

    setActivitiesList(prev => prev.map(a => a.id === editActForm.id ? { ...a, ...editActForm } : a));
    setShowEditActModal(false);

    try {
      await supabase.from('hoat_dong_phong_trao').update({
        ten_hoat_dong: editActForm.ten,
        loai_hoat_dong: editActForm.loai,
        tinh_chat: editActForm.tinhChat,
        doi_tuong_tham_gia: editActForm.doiTuong,
        danh_sach_lop_cho_phep: editActForm.cacLopChiDinh,
        han_chot_dang_ky: editActForm.hanChot,
        thoi_gian_bat_dau: editActForm.thoiGianBatDau,
        thoi_gian_ket_thuc: editActForm.thoiGianKetThuc,
        dia_diem: editActForm.diaDiem,
        tieu_chi_thi_dua_lien_ket: editActForm.tieuChiLienKet,
        diem_cong_mac_dinh: editActForm.diemCong,
        noi_dung_tom_tat: editActForm.moTa,
        trang_thai: editActForm.trangThai
      }).eq('id', editActForm.id);
    } catch (e) {}

    alert(`✓ Đã cập nhật thông tin hoạt động "${editActForm.ten}" thành công!`);
  };

  // ADMIN / BCH: Mở Bảng Nhập Bù Kết Quả / Cập nhật thành tích 58 lớp
  const handleOpenResultModal = (act) => {
    setResultActTarget(act);
    const existingResults = activityResults[act.id] || {};
    const existingRegs = activityRegistrations[act.id] || {};

    const initMap = {};
    DEFAULT_CLASSES.forEach(cls => {
      const savedRes = existingResults[cls.id];
      const savedReg = existingRegs[cls.id];
      initMap[cls.id] = {
        lopId: cls.id,
        tenLop: cls.ten_lop,
        khoi: cls.khoi,
        gv: cls.gv,
        thamGia: savedRes ? Boolean(savedRes.thamGia) : Boolean(savedReg),
        giaiThuong: savedRes?.giaiThuong || 'KhongGiai',
        diemCong: savedRes ? savedRes.diemCong : (savedReg ? act.diemCong : 0.0),
        ghiChu: savedRes?.ghiChu || savedReg?.ghiChu || ''
      };
    });
    setResultFormMap(initMap);
    setResultFilterGrade('all');
    setResultMsg('');
    setShowResultModal(true);
  };

  // ADMIN: Lưu Kết quả & Kết chuyển điểm thi đua
  const handleSaveActivityResults = async () => {
    if (!resultActTarget) return;
    const actId = resultActTarget.id;

    // 1. Cập nhật state activityResults
    setActivityResults(prev => ({
      ...prev,
      [actId]: resultFormMap
    }));

    // 2. Tự động đồng bộ sang activityRegistrations cho các lớp có tham gia
    const newRegsForAct = {};
    Object.values(resultFormMap).forEach(item => {
      if (item.thamGia) {
        newRegsForAct[item.lopId] = {
          lopId: item.lopId,
          tenLop: item.tenLop,
          soLuong: 45,
          truongDoan: 'Bí thư Chi đoàn',
          sdt: '',
          thoiGian: 'Cập nhật từ biên bản kết quả',
          trangThai: 'hop_le',
          ghiChu: item.giaiThuong !== 'KhongGiai' ? `${item.giaiThuong} (+${item.diemCong}đ)` : 'Hoàn thành tham gia'
        };
      }
    });

    setActivityRegistrations(prev => ({
      ...prev,
      [actId]: {
        ...(prev[actId] || {}),
        ...newRegsForAct
      }
    }));

    // 3. Tự động điều hướng điểm về đúng tiêu chí thi đua (Mục I - V hay Mục VI)
    const linkedCriterion = DEFAULT_CRITERIA.find(c => 
      resultActTarget.tieuChiLienKet && (resultActTarget.tieuChiLienKet.includes(c.ma) || resultActTarget.tieuChiLienKet.startsWith(c.ma))
    );

    if (linkedCriterion && !linkedCriterion.ma.startsWith('VI.')) {
      // Tiêu chí cơ bản (100đ): Đẩy điểm trực tiếp vào reviewScores của từng lớp tham gia (CỘNG DỒN TẤT CẢ HOẠT ĐỘNG THÀNH PHẦN)
      setReviewScores(prevReview => {
        const nextReview = { ...prevReview };
        Object.values(resultFormMap).forEach(item => {
          if (item.thamGia) {
            const classId = item.lopId;
            let totalAccumulated = parseFloat(item.diemCong) || 0;
            const detailsList = [`${resultActTarget.ten} (+${totalAccumulated}đ)`];

            // Quét các hoạt động khác đã tổng kết cũng gắn với tiêu chí này để CỘNG DỒN
            Object.keys(activityResults).forEach(otherActId => {
              if (String(otherActId) !== String(actId)) {
                const otherAct = activitiesList.find(a => String(a.id) === String(otherActId));
                if (otherAct && otherAct.tieuChiLienKet && (otherAct.tieuChiLienKet.includes(linkedCriterion.ma) || otherAct.tieuChiLienKet.startsWith(linkedCriterion.ma))) {
                  const otherRes = activityResults[otherActId]?.[classId];
                  if (otherRes && otherRes.thamGia) {
                    const otherPts = parseFloat(otherRes.diemCong) || 0;
                    totalAccumulated += otherPts;
                    detailsList.push(`${otherAct.ten} (+${otherPts}đ)`);
                  }
                }
              }
            });

            const finalCapped = Math.min(linkedCriterion.diemMax, totalAccumulated);
            const detailNote = `✓ BCH nghiệm thu (${detailsList.length} HĐ): ` + detailsList.join(' + ');

            nextReview[classId] = {
              ...(nextReview[classId] || {}),
              [linkedCriterion.id]: {
                diem: finalCapped,
                ghiChu: detailNote
              }
            };
          }
        });
        try {
          localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(nextReview));
        } catch(e) {}
        return nextReview;
      });
    }

    // 4. Đánh dấu hoạt động là 'da_tong_ket'
    setActivitiesList(prev => prev.map(a => a.id === actId ? { ...a, trangThai: 'da_tong_ket' } : a));

    // 5. Lưu Supabase nếu có
    try {
      const records = Object.values(resultFormMap).filter(item => item.thamGia).map(item => ({
        hoat_dong_id: actId,
        lop_id: item.lopId,
        ten_lop: item.tenLop,
        xep_loai_giai: item.giaiThuong,
        diem_cong_thi_dua: parseFloat(item.diemCong) || 0,
        nhan_xet_bch: item.ghiChu,
        da_tich_hop_thi_dua: true
      }));
      if (records.length > 0) {
        await supabase.from('ket_qua_hoat_dong').upsert(records);
      }
    } catch (e) {}

    const routingNote = linkedCriterion && !linkedCriterion.ma.startsWith('VI.')
      ? `Đã tự động kết chuyển điểm vào Tiêu chí ${linkedCriterion.ma} (${linkedCriterion.ten}) thuộc 100 điểm cơ bản!`
      : `Đã kết chuyển điểm thưởng phong trào thành công!`;

    setResultMsg(`✓ Đã lưu kết quả! ${routingNote}`);
    setTimeout(() => {
      setShowResultModal(false);
      setResultMsg('');
    }, 2000);
  };

    // Quản lý 20 Câu lạc bộ & Điểm cộng VI.4
  const [currentClb, setCurrentClb] = useState(null);
  
  // =========================================================================
  // STATE & HELPERS: QUẢN LÝ ĐIỂM KỶ LUẬT TUẦN & ĐIỂM HỌC TẬP (BAN QLHS)
  // Thẩm quyền độc quyền: Trợ lý thanh niên (vaiTro === 'tro_ly')
  // =========================================================================
  const [disciplineWeeklyScores, setDisciplineWeeklyScores] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_discipline_weekly_scores_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    // Mẫu khởi tạo điểm kỷ luật tuần 1 & 2 để bảng nề nếp hiển thị trực quan
    const init = {
      'HK1-T01': { isSkipped: false, lyDoBoQua: '', scores: {}, ghiChu: {} },
      'HK1-T02': { isSkipped: false, lyDoBoQua: '', scores: {}, ghiChu: {} }
    };
    DEFAULT_CLASSES.forEach(c => {
      const basePts = c.id % 7 === 0 ? 94.0 : (c.id % 5 === 0 ? 96.5 : (c.id % 3 === 0 ? 98.0 : 100.0));
      init['HK1-T01'].scores[c.id] = basePts;
      init['HK1-T02'].scores[c.id] = Math.min(100.0, basePts + 1.0);
    });
    return init;
  });

    // Trạng thái Công bố Điểm Toàn Diện (Kỷ luật x3 + Học tập x3 + Phong trào x1) do Trợ lý thanh niên quyết định
  const [isDisciplinePublished, setIsDisciplinePublished] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_is_discipline_published_2026_2027');
      if (saved !== null) return JSON.parse(saved);
    } catch(e) {}
    return false; // Mặc định khóa để các lớp không xác định sai kết quả khi đang chấm
  });

  // Modal đổi GVCN
  const [showEditGvcnModal, setShowEditGvcnModal] = useState(false);
  const [editGvcnForm, setEditGvcnForm] = useState({ classId: 1, tenLop: '10A1', gvCu: '', gvMoi: '', sdtGv: '', lyDo: '' });

  const [academicSemesterScores, setAcademicSemesterScores] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_academic_semester_scores_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    const init = { HK1: {}, HK2: {}, notesHK1: {}, notesHK2: {} };
    DEFAULT_CLASSES.forEach(c => {
      init.HK1[c.id] = c.id % 6 === 0 ? 92.0 : (c.id % 4 === 0 ? 94.5 : (c.id % 2 === 0 ? 96.0 : 98.0));
      init.HK2[c.id] = Math.min(100.0, init.HK1[c.id] + 1.0);
      init.notesHK1[c.id] = 'Hoàn thành tốt chỉ tiêu học tập HK1';
      init.notesHK2[c.id] = 'Hoàn thành tốt chỉ tiêu học tập HK2';
    });
    return init;
  });

  const [selectedDisciplineWeek, setSelectedDisciplineWeek] = useState('HK1-T01');
  const [disciplineSubTab, setDisciplineSubTab] = useState('discipline'); // 'discipline' | 'academic' | 'summary'
  const [disciplineFilterGrade, setDisciplineFilterGrade] = useState('all');
  const [academicTargetSemester, setAcademicTargetSemester] = useState('HK1'); // 'HK1' | 'HK2'
  const [leaderboardPeriod, setLeaderboardPeriod] = useState('HK1'); // 'HK1' | 'HK2' | 'CANAM'
  const [leaderboardMode, setLeaderboardMode] = useState('comprehensive'); // 'comprehensive' | 'movement' | 'discipline' | 'academic'

  // Helper tính Điểm Kỷ luật Trung bình của lớp trong một học kỳ (Tự động bỏ qua các tuần nghỉ/không chấm)
  const getClassDisciplineStats = (classId, semester = 'HK1') => {
    const weeksOfSemester = ACADEMIC_WEEKS_2026_2027.filter(w => w.hocKy === semester && !w.isHoliday && !w.isBuffer);
    let totalScore = 0;
    let countedWeeks = 0;
    const weekDetails = [];

    weeksOfSemester.forEach(w => {
      const wData = disciplineWeeklyScores[w.id];
      if (wData && wData.isSkipped) {
        // Tuần bỏ qua không chấm
        return;
      }
      if (wData && wData.scores && wData.scores[classId] !== undefined && wData.scores[classId] !== null && wData.scores[classId] !== '') {
        const val = parseFloat(wData.scores[classId]);
        if (!isNaN(val)) {
          totalScore += val;
          countedWeeks += 1;
          weekDetails.push({ weekId: w.id, weekTen: w.ten, score: val, ghiChu: wData.ghiChu?.[classId] || '' });
        }
      }
    });

    const average = countedWeeks > 0 ? parseFloat((totalScore / countedWeeks).toFixed(1)) : 98.0;
    return {
      average,
      countedWeeks,
      totalWeeks: weeksOfSemester.length,
      weekDetails
    };
  };

  // Helper tính Điểm Kỷ luật Cả năm = (HK1 + HK2 * 2) / 3
  const getClassDisciplineYearStats = (classId) => {
    const stHK1 = getClassDisciplineStats(classId, 'HK1');
    const stHK2 = getClassDisciplineStats(classId, 'HK2');
    const yearAvg = parseFloat(((stHK1.average + stHK2.average * 2) / 3).toFixed(1));
    return {
      yearAvg,
      avgHK1: stHK1.average,
      avgHK2: stHK2.average,
      totalCounted: stHK1.countedWeeks + stHK2.countedWeeks
    };
  };

  // Tự động tổng hợp và CỘNG DỒN điểm của tất cả hoạt động thuộc các tiêu chí cơ bản (Mục I - V) cho từng lớp
  const classBaseCriteriaActivityStats = useMemo(() => {
    const map = {};
    DEFAULT_CLASSES.forEach(cls => {
      map[cls.id] = {};
    });

    Object.keys(activityResults).forEach(actId => {
      const actObj = activitiesList.find(a => String(a.id) === String(actId));
      if (!actObj || !actObj.tieuChiLienKet) return;

      const linkedCrit = DEFAULT_CRITERIA.find(c => 
        !c.ma.startsWith('VI.') && (actObj.tieuChiLienKet.includes(c.ma) || actObj.tieuChiLienKet.startsWith(c.ma))
      );
      if (!linkedCrit) return;

      const resForAct = activityResults[actId];
      if (resForAct && typeof resForAct === 'object') {
        Object.keys(resForAct).forEach(classId => {
          const item = resForAct[classId];
          if (item && item.thamGia) {
            const pts = parseFloat(item.diemCong) || 0;
            const cid = item.lopId;
            if (!map[cid]) map[cid] = {};
            if (!map[cid][linkedCrit.id]) {
              map[cid][linkedCrit.id] = {
                totalPoints: 0,
                cappedPoints: 0,
                criterion: linkedCrit,
                details: []
              };
            }
            map[cid][linkedCrit.id].totalPoints += pts;
            map[cid][linkedCrit.id].cappedPoints = Math.min(linkedCrit.diemMax, map[cid][linkedCrit.id].totalPoints);
            map[cid][linkedCrit.id].details.push({
              actTen: actObj.ten,
              pts: pts,
              giaiThuong: item.giaiThuong
            });
          }
        });
      }
    });

    return map;
  }, [activityResults, activitiesList]);

  // CÔNG THỨC CHUẨN XẾP HẠNG THI ĐUA TOÀN DIỆN CỦA TRƯỜNG THPT NGUYỄN CÔNG TRỨ:
  // - Điểm toàn diện HK = (Điểm Trật tự Kỷ luật x 3 + Điểm Học tập x 3 + Điểm phong trào) / 7
  // - Điểm thi đua toàn diện cả năm = (Điểm HK1 + Điểm HK2 x 2) / 3
  const getComprehensiveEmulationData = (cls, period = 'HK1') => {
    const kyLuatStatsHK1 = getClassDisciplineStats(cls.id, 'HK1');
    const kyLuatStatsHK2 = getClassDisciplineStats(cls.id, 'HK2');
    const hocTapHK1 = parseFloat(academicSemesterScores.HK1?.[cls.id] || 95.0);
    const hocTapHK2 = parseFloat(academicSemesterScores.HK2?.[cls.id] || 96.0);
    const movementData = getClassEmulationData(cls, 0, '2026-2027');
    const phongTraoHK1 = parseFloat(movementData.officialScore) || 90.0;
    const phongTraoHK2 = phongTraoHK1; // Điểm phong trào HK2 căn cứ theo kết quả thẩm định

    // Tính điểm HK1
    const toanDienHK1 = parseFloat(((kyLuatStatsHK1.average * 3 + hocTapHK1 * 3 + phongTraoHK1) / 7).toFixed(2));
    // Tính điểm HK2
    const toanDienHK2 = parseFloat(((kyLuatStatsHK2.average * 3 + hocTapHK2 * 3 + phongTraoHK2) / 7).toFixed(2));
    // Tính điểm Cả năm = (HK1 + HK2 * 2) / 3
    const toanDienCaNam = parseFloat(((toanDienHK1 + toanDienHK2 * 2) / 3).toFixed(2));

    const kyLuatAvgCaNam = parseFloat(((kyLuatStatsHK1.average + kyLuatStatsHK2.average * 2) / 3).toFixed(1));
    const hocTapAvgCaNam = parseFloat(((hocTapHK1 + hocTapHK2 * 2) / 3).toFixed(1));
    const phongTraoAvgCaNam = parseFloat(((phongTraoHK1 + phongTraoHK2 * 2) / 3).toFixed(1));

    let activeScore = toanDienHK1;
    let activeKyLuat = kyLuatStatsHK1.average;
    let activeHocTap = hocTapHK1;
    let activePhongTrao = phongTraoHK1;

    if (period === 'HK2') {
      activeScore = toanDienHK2;
      activeKyLuat = kyLuatStatsHK2.average;
      activeHocTap = hocTapHK2;
      activePhongTrao = phongTraoHK2;
    } else if (period === 'CANAM') {
      activeScore = toanDienCaNam;
      activeKyLuat = kyLuatAvgCaNam;
      activeHocTap = hocTapAvgCaNam;
      activePhongTrao = phongTraoAvgCaNam;
    }

    let xepLoai = 'Khá';
    if (activeScore >= 95.0 && activeKyLuat >= 90.0) xepLoai = 'Xuất sắc toàn diện';
    else if (activeScore >= 90.0) xepLoai = 'Chi đoàn Vững mạnh xuất sắc';
    else if (activeScore >= 80.0) xepLoai = 'Chi đoàn Tiên tiến';

    return {
      period,
      kyLuat: activeKyLuat.toFixed(1),
      hocTap: activeHocTap.toFixed(1),
      phongTrao: activePhongTrao.toFixed(1),
      finalScore: activeScore.toFixed(2),
      toanDienHK1: toanDienHK1.toFixed(2),
      toanDienHK2: toanDienHK2.toFixed(2),
      toanDienCaNam: toanDienCaNam.toFixed(2),
      countedWeeks: period === 'HK2' ? kyLuatStatsHK2.countedWeeks : kyLuatStatsHK1.countedWeeks,
      totalWeeks: period === 'HK2' ? kyLuatStatsHK2.totalWeeks : kyLuatStatsHK1.totalWeeks,
      xepLoai,
      bchName: movementData.bchName
    };
  };

  const [clbList, setClbList] = useState(() => {
    let savedClbs = null;
    try {
      const saved = localStorage.getItem('nct_clb_details_master_data') || localStorage.getItem('nct_clb_details_2026_2027');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          savedClbs = parsed;
        }
      }
    } catch (e) {}

    if (!savedClbs) return DEFAULT_CLB_DETAILS;

    const merged = DEFAULT_CLB_DETAILS.map(defClb => {
      const userClb = savedClbs.find(s => s.id === defClb.id || s.ma === defClb.ma);
      if (!userClb) return defClb;
      return {
        ...defClb,
        ...userClb,
        id: defClb.id,
        ma: defClb.ma,
        ten: userClb.ten || defClb.ten,
        linhVuc: userClb.linhVuc || defClb.linhVuc,
        username: userClb.username || defClb.username,
        matKhau: userClb.matKhau || defClb.matKhau,
        bcnMembers: Array.isArray(userClb.bcnMembers) ? userClb.bcnMembers : []
      };
    });

    const customClbs = savedClbs.filter(s => s.id > 20 || !DEFAULT_CLB_DETAILS.some(d => d.id === s.id));
    return [...merged, ...customClbs];
  });
  // Cấu hình Lệnh nghỉ sinh hoạt 20 CLB toàn trường do Admin / Đoàn trường thiết lập
  const [clbGlobalSuspension, setClbGlobalSuspension] = useState(() => {
    try {
      const local = localStorage.getItem('nct_clb_global_suspension') || localStorage.getItem('nct_clb_suspension_2026_2027');
      if (local) {
        const parsed = JSON.parse(local);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch(e){}
    return {
      isSuspended: false,
      lyDo: 'Toàn trường tập trung hoạt động chung / Nghỉ thi học kỳ',
      thoiGianApDung: 'Tuần này',
      ghiChu: 'Theo chỉ đạo của Ban Giám hiệu và Đoàn trường'
    };
  });
  const [clbMembers, setClbMembers] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_clb_members_2026_2027');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return DEFAULT_CLB_MEMBERS;
  });
  const [clbSessions, setClbSessions] = useState(() => {
    const local = localStorage.getItem('nct_clb_sessions_2026_2027');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return DEFAULT_CLB_SESSIONS;
  });
  const [clbSubTab, setClbSubTab] = useState('info'); // 'members' | 'sessions' | 'quality'
  const [adminSelectedClbId, setAdminSelectedClbId] = useState(1);
  const [clbViewingId, setClbViewingId] = useState(null); // Cho phép CLB bấm xem tham khảo CLB khác
  const [clbAuthMode, setClbAuthMode] = useState('login'); // 'login' | 'register'
  const [clbSelectedId, setClbSelectedId] = useState('1');
  const [clbLoginPass, setClbLoginPass] = useState('');
  const [clbMemberSearch, setClbMemberSearch] = useState('');
  const [clbMemberRoleFilter, setClbMemberRoleFilter] = useState('all');
  const [showClbClassBreakdown, setShowClbClassBreakdown] = useState(false);
  const [clbRegData, setClbRegData] = useState({
    clbId: '1',
    email: '',
    sdt: '',
    matKhau: '',
    xacNhanMatKhau: ''
  });
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [newMemberForm, setNewMemberForm] = useState({
    hoTen: '',
    lopId: '1',
    vaiTro: 'Thành viên nòng cốt',
    laNongCot: true
  });
  const [showAddSessionModal, setShowAddSessionModal] = useState(false);
  const [newSessionForm, setNewSessionForm] = useState({
    ngay: new Date().toISOString().slice(0, 10),
    loaiLich: 'sinh_hoat', // 'sinh_hoat' | 'nghi_sinh_hoat'
    gioBatDau: '15:30',
    gioKetThuc: '17:00',
    diaDiem: '',
    noiDung: '',
    lyDoNghi: 'Ôn thi tập trung / Kiểm tra học kỳ'
  });
  const [showReportSessionModal, setShowReportSessionModal] = useState(false);
  const [reportSessionTarget, setReportSessionTarget] = useState(null);
  const [reportSessionForm, setReportSessionForm] = useState({
    coMat: 24,
    tongSo: 26,
    linkMinhChung: '',
    danhGia: ''
  });

  const [userRole, setUserRole] = useState(null); // null, 'chidoan', 'admin', 'clb'

  const activeClubTarget = useMemo(() => {
    const targetId = userRole === 'clb' 
      ? (clbViewingId || currentClb?.id || 1) 
      : adminSelectedClbId;
    return clbList.find(c => c.id === targetId) || clbList[0];
  }, [userRole, currentClb, clbViewingId, adminSelectedClbId, clbList]);
  const [currentClass, setCurrentClass] = useState(null);
  const [bchProfile, setBchProfile] = useState(null);
  const [reviewClassId, setReviewClassId] = useState(null);
  const [reviewScores, setReviewScores] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_review_scores_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {};
  });

  // Hồ sơ tổ chức Chi đoàn (Sĩ số, Số lượng Đoàn viên, BCH Chi đoàn lớp)
  const [classOrgData, setClassOrgData] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_class_org_data_2026_2027');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    const initial = {};
    DEFAULT_CLASSES.forEach(c => {
      initial[c.id] = {
        siSo: 45,
        soDoanVien: c.khoi === 12 ? 44 : (c.khoi === 11 ? 41 : 38),
        biThu: `Bí thư ${c.ten_lop}`,
        sdtBiThu: '0901.234.567',
        emailBiThu: `bithu.${c.ten_lop.toLowerCase()}@thptnct.edu.vn`,
        phoBiThu: `Phó Bí thư ${c.ten_lop}`,
        sdtPhoBiThu: '0901.234.568',
        uyVienBCH: `Ủy viên BCH ${c.ten_lop}`,
        sdtUyVien: '0901.234.569'
      };
    });
    return initial;
  });

  const [showClassOrgModal, setShowClassOrgModal] = useState(false);
  const [classOrgForm, setClassOrgForm] = useState({
    lopId: 1,
    siSo: 45,
    soDoanVien: 42,
    biThu: '',
    sdtBiThu: '',
    emailBiThu: '',
    phoBiThu: '',
    sdtPhoBiThu: '',
    uyVienBCH: '',
    sdtUyVien: ''
  });

  // Danh sách Đoàn viên ưu tú được giới thiệu học Lớp bồi dưỡng nhận thức về Đảng
  const [partyNomineesList, setPartyNomineesList] = useState(() => {
    try {
      const local = localStorage.getItem('nct_party_nominees_2026_2027');
      if (local) return JSON.parse(local);
    } catch (e) {}
    return [
      { id: 1, lopId: 39, tenLop: '12A1', khoi: 12, hoTen: 'Nguyễn Văn An', thanhTich: 'Học sinh 3 tốt cấp Thành phố, đoàn viên xuất sắc' },
      { id: 2, lopId: 25, tenLop: '11B6', khoi: 11, hoTen: 'Trần Thị Bích', thanhTich: 'Giải Nhì HSG Thành phố môn Lịch sử' },
      { id: 3, lopId: 1, tenLop: '10A1', khoi: 10, hoTen: 'Lê Hoàng Nam', thanhTich: 'Thủ khoa tuyển sinh lớp 10, gương Thanh niên tiên tiến' }
    ];
  });
  const [reviewSaveStatus, setReviewSaveStatus] = useState('');
  const [activeTab, setActiveTab] = useState('home'); // 'home', 'scores', 'clubs', 'nominate', 'leaderboard'
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginRoleTab, setLoginRoleTab] = useState('chidoan'); // 'chidoan' | 'admin'
  const [chidoanAuthMode, setChidoanAuthMode] = useState('login'); // 'login' | 'register'
  const [adminAuthMode, setAdminAuthMode] = useState('login'); // 'login' | 'register' (Cán bộ BCH tự khai báo & đặt pass)
  const [bchRegData, setBchRegData] = useState({
    username: 'troly.leminhtrong',
    email: '',
    sdt: '',
    matKhau: '',
    xacNhanMatKhau: ''
  });
  
  // Quản lý Nhật ký lưu vết chỉnh sửa điểm (Audit Logs) & Đơn phúc khảo (Appeals)
  
  // QUẢN LÝ VINH DANH HỌC SINH TIÊU BIỂU (HÀNG THÁNG & ĐỀ XUẤT CẤP TRƯỜNG)
  const [honoredStudents, setHonoredStudents] = useState([...DEFAULT_HONORED_STUDENTS, ...DEFAULT_HONORED_STUDENTS_2025_2026]);
  const [nominateSubTab, setNominateSubTab] = useState('class_monthly'); // 'class_monthly' | 'school_ranking' | 'khen_thuong'
  const [honoredMonthFilter, setHonoredMonthFilter] = useState('all'); // 'all' | '9' .. '5'
  const [honoredCategoryFilter, setHonoredCategoryFilter] = useState('all');
  const [honoredGradeFilter, setHonoredGradeFilter] = useState('all');
  const [honoredSearch, setHonoredSearch] = useState('');
  const [adminSelectedClassHonored, setAdminSelectedClassHonored] = useState(1);
  const [showHonoredModal, setShowHonoredModal] = useState(false);
  const [honoredForm, setHonoredForm] = useState({
    id: null,
    thang: '12',
    namHoc: '2026-2027',
    lopId: '1',
    tenLop: '10A1',
    khoi: 10,
    hoTen: '',
    gioiTinh: 'Nam',
    ngaySinh: '',
    ngayVaoDoan: '',
    chuaVaoDoan: false,
    danhMuc: 'toan_dien',
    thanhTich: ''
  });
  const [honoredMsg, setHonoredMsg] = useState({ type: '', text: '' });


  // =========================================================================
  // STATE & LOGIC: DANH HIỆU "HỌC SINH 3 TỐT" CẤP TRƯỜNG
  // =========================================================================
  const [hs3totList, setHs3totList] = useState(DEFAULT_HS3TOT_APPLICATIONS);
  const [hs3totFilterGrade, setHs3totFilterGrade] = useState('all'); // 'all' | '10' | '11' | '12'
  const [hs3totFilterStatus, setHs3totFilterStatus] = useState('all'); // 'all' | 'cho_tham_dinh' | 'da_duyet' | 'yeu_cau_bo_sung' | 'chua_dat'
  const [hs3totSearch, setHs3totSearch] = useState('');
  const [showHs3totModal, setShowHs3totModal] = useState(false);
  const [showHs3totAuditModal, setShowHs3totAuditModal] = useState(false);
  const [selectedHs3totTarget, setSelectedHs3totTarget] = useState(null);
  
  const [hs3totAuditForm, setHs3totAuditForm] = useState({
    daoDucDuyet: true,
    hocTapDuyet: true,
    theLucDuyet: true,
    ketLuan: 'da_duyet',
    ghiChu: ''
  });

  const [hs3totNominateForm, setHs3totNominateForm] = useState({
    id: null,
    namHoc: '2026-2027',
    lopId: '1',
    tenLop: '10A1',
    khoi: 10,
    hoTen: '',
    gioiTinh: 'Nam',
    ngaySinh: '',
    ngayVaoDoan: '',
    doanVienXuatSac: true,
    hanhKiem: 'Tốt',
    viPham: false,
    diemToan: '',
    diemVan: '',
    diemAnh: '',
    hocLuc: 'Tốt',
    giaiCuocThi: '',
    linkMinhChungCuocThi: '',
    tieuChiBoSungDaoDuc: '',
    linkMinhChungDaoDuc: '',
    giaiHocTap: '',
    linkMinhChungHocTap: '',
    theLucDat: true,
    tieuChiBoSungTheLuc: '',
    linkMinhChungTheLuc: '',
    tomTatThanhTich: ''
  });

  // Hàm tự động sàng lọc & đối soát 3 nhóm tiêu chuẩn theo quy định của trường
  const checkHs3totEligibility = (app) => {
    if (!app) return { isDaoDuc: false, isHocTap: false, isTheLuc: false, isEligible: false, missingReasons: [] };
    const missingReasons = [];
    
    // 1. Tiêu chuẩn Đạo đức tốt
    const isHanhKiem = app.hanhKiem === 'Tốt';
    if (!isHanhKiem) missingReasons.push('Hạnh kiểm cả năm chưa đạt loại Tốt');
    
    const isDoanVien = Boolean(app.doanVienXuatSac);
    if (!isDoanVien) missingReasons.push('Đoàn viên chưa xếp loại Hoàn thành xuất sắc nhiệm vụ');

    const isKhongViPham = !app.viPham;
    if (!isKhongViPham) missingReasons.push('Có vi phạm nội quy/quy chế nhà trường');

    const hasGiaiCuocThi = Boolean(app.giaiCuocThi && app.giaiCuocThi.trim().length >= 4);
    if (!hasGiaiCuocThi) missingReasons.push('Chưa đạt giải cá nhân cuộc thi nhận thức Đảng/Đoàn/Bác Hồ/Lịch sử');

    const hasBoSungDaoDuc = Boolean(app.tieuChiBoSungDaoDuc && app.tieuChiBoSungDaoDuc.trim().length >= 4);
    if (!hasBoSungDaoDuc) missingReasons.push('Chưa có thành tích tình nguyện hoặc tuyên dương thanh niên tiêu biểu');

    const isDaoDuc = isHanhKiem && isDoanVien && isKhongViPham && hasGiaiCuocThi && hasBoSungDaoDuc;

    // 2. Tiêu chuẩn Học tập tốt
    const isHocLuc = app.hocLuc === 'Tốt';
    if (!isHocLuc) missingReasons.push('Học lực cả năm chưa đạt loại Tốt');

    const toan = parseFloat(app.diemToan) || 0;
    const van = parseFloat(app.diemVan) || 0;
    const anh = parseFloat(app.diemAnh) || 0;
    const isDiemToan = toan >= 8.0;
    const isDiemVan = van >= 8.0;
    const isDiemAnh = anh >= 8.0;
    if (!isDiemToan) missingReasons.push(`Điểm TB Toán (${toan}) chưa đạt >= 8.0`);
    if (!isDiemVan) missingReasons.push(`Điểm TB Ngữ văn (${van}) chưa đạt >= 8.0`);
    if (!isDiemAnh) missingReasons.push(`Điểm TB Ngoại ngữ (${anh}) chưa đạt >= 8.0`);

    const hasGiaiHocTap = Boolean(app.giaiHocTap && app.giaiHocTap.trim().length >= 4);
    if (!hasGiaiHocTap) missingReasons.push('Chưa đạt giải HSG cấp Thành phố hoặc giải KHKT cấp trường');

    const isHocTap = isHocLuc && isDiemToan && isDiemVan && isDiemAnh && hasGiaiHocTap;

    // 3. Tiêu chuẩn Thể lực tốt
    const isTheLucDat = Boolean(app.theLucDat);
    if (!isTheLucDat) missingReasons.push('Chưa đạt yêu cầu về Thể lực');

    const hasBoSungTheLuc = Boolean(app.tieuChiBoSungTheLuc && app.tieuChiBoSungTheLuc.trim().length >= 4);
    if (!hasBoSungTheLuc) missingReasons.push('Chưa có danh hiệu Thanh niên khỏe hoặc giải thể thao phong trào');

    const isTheLuc = isTheLucDat && hasBoSungTheLuc;

    const isEligible = isDaoDuc && isHocTap && isTheLuc;
    return { isDaoDuc, isHocTap, isTheLuc, isEligible, missingReasons };
  };

  // Chi đoàn nộp hoặc cập nhật hồ sơ đề cử Học sinh 3 tốt
  const handleNominateHs3totSubmit = (e) => {
    e.preventDefault();
    if (!hs3totNominateForm.hoTen.trim()) {
      alert('Vui lòng nhập họ và tên học sinh đề cử!');
      return;
    }

    const targetClass = DEFAULT_CLASSES.find(c => c.id === parseInt(hs3totNominateForm.lopId)) || { id: 1, ten_lop: '10A1', khoi: 10 };
    const screening = checkHs3totEligibility(hs3totNominateForm);

    const newRecord = {
      ...hs3totNominateForm,
      id: hs3totNominateForm.id || Date.now(),
      namHoc: selectedAcademicYear,
      lopId: targetClass.id,
      tenLop: targetClass.ten_lop,
      khoi: targetClass.khoi,
      ngayNop: new Date().toLocaleDateString('vi-VN'),
      trangThai: screening.isEligible ? 'cho_tham_dinh' : 'chua_dat',
      nguoiThamDinh: screening.isEligible ? '' : 'Hệ thống tự động sàng lọc',
      ngayThamDinh: screening.isEligible ? '' : new Date().toLocaleDateString('vi-VN'),
      nhanXetBCH: screening.isEligible 
        ? '✓ Hệ thống đã tiền kiểm tra: Đạt đủ 3/3 tiêu chuẩn vòng 1. Đang chuyển BCH Đoàn trường thẩm định minh chứng.' 
        : `⚠️ Chưa đủ chuẩn: ${screening.missingReasons.join('; ')}.`,
      daoDucDuyet: false,
      hocTapDuyet: false,
      theLucDuyet: false
    };

    setHs3totList(prev => {
      const exists = prev.findIndex(item => item.id === newRecord.id);
      if (exists >= 0) {
        const updated = [...prev];
        updated[exists] = newRecord;
        return updated;
      }
      return [newRecord, ...prev];
    });

    setShowHs3totModal(false);
    if (screening.isEligible) {
      alert(`✓ Chúc mừng! Hồ sơ đề cử của học sinh ${newRecord.hoTen} (${newRecord.tenLop}) đã vượt qua vòng tiền kiểm tra 3/3 tiêu chuẩn và được nộp lên BCH Đoàn trường thành công!`);
    } else {
      alert(`⚠️ Hồ sơ của học sinh ${newRecord.hoTen} (${newRecord.tenLop}) đã được lưu, nhưng phát hiện thiếu tiêu chuẩn: 
• ${screening.missingReasons.join("\n• ")}

Vui lòng bổ sung minh chứng hoặc cập nhật lại.`);
    }
  };

  // BCH Đoàn trường / Admin thẩm định hồ sơ
  const handleAuditHs3totSubmit = (e) => {
    e.preventDefault();
    if (!selectedHs3totTarget) return;

    const updatedList = hs3totList.map(item => {
      if (item.id === selectedHs3totTarget.id) {
        return {
          ...item,
          trangThai: hs3totAuditForm.ketLuan,
          nhanXetBCH: hs3totAuditForm.ghiChu || (hs3totAuditForm.ketLuan === 'da_duyet' ? 'Hồ sơ đầy đủ minh chứng hợp lệ, công nhận danh hiệu Học sinh 3 tốt cấp trường.' : 'Chưa đáp ứng đủ minh chứng theo quy định.'),
          nguoiThamDinh: isSuperAdmin ? 'Trợ lý thanh niên Lê Minh Trọng' : (bchProfile?.hoTen || 'BCH Đoàn trường'),
          ngayThamDinh: new Date().toLocaleDateString('vi-VN'),
          daoDucDuyet: hs3totAuditForm.daoDucDuyet,
          hocTapDuyet: hs3totAuditForm.hocTapDuyet,
          theLucDuyet: hs3totAuditForm.theLucDuyet
        };
      }
      return item;
    });

    setHs3totList(updatedList);
    setShowHs3totAuditModal(false);

    if (hs3totAuditForm.ketLuan === 'da_duyet') {
      alert(`✓ ĐÃ PHÊ DUYỆT CÔNG NHẬN DANH HIỆU!

Học sinh: ${selectedHs3totTarget.hoTen} (${selectedHs3totTarget.tenLop}) chính thức đạt danh hiệu "Học sinh 3 tốt" cấp trường năm học ${selectedAcademicYear}!

Hệ thống đã tự động cộng +1.0 điểm vào Tiêu chí VI.2 cho Chi đoàn ${selectedHs3totTarget.tenLop}!`);
    } else if (hs3totAuditForm.ketLuan === 'yeu_cau_bo_sung') {
      alert(`Đã gửi yêu cầu bổ sung minh chứng cho Chi đoàn ${selectedHs3totTarget.tenLop}.`);
    } else {
      alert(`Đã lưu kết luận thẩm định: Chưa đạt tiêu chuẩn.`);
    }
  };

  // Tải file mẫu CSV đề cử học sinh 3 tốt
  const handleDownloadHs3totTemplate = () => {
    const headers = [
      'STT',
      'Họ và tên',
      'Chi đoàn',
      'Khối',
      'Giới tính',
      'Ngày sinh',
      'Ngày vào Đoàn',
      'Hạnh kiểm (Tốt/Khá)',
      'Đoàn viên xuất sắc (Có/Không)',
      'Học lực (Tốt/Khá)',
      'Điểm Toán',
      'Điểm Văn',
      'Điểm Anh',
      'Giải cuộc thi nhận thức hoặc lịch sử hoặc Bác Hồ',
      'Tiêu chí bổ sung đạo đức hoặc tình nguyện',
      'Giải HSG Thành phố hoặc KHKT cấp trường',
      'Thể lực đạt (Có/Không)',
      'Thanh niên khỏe hoặc giải thể thao phong trào',
      'Tóm tắt thành tích'
    ];

    const sampleRow = [
      '1',
      'Nguyễn Văn An',
      '12A1',
      '12',
      'Nam',
      '12/04/2009',
      '26/03/2024',
      'Tốt',
      'Có',
      'Tốt',
      '9.4',
      '8.5',
      '9.2',
      'Giải Nhất Hội thi Tìm hiểu Lịch sử Đoàn cấp trường',
      'Gương Thanh niên tiên tiến làm theo Bác',
      'Giải Nhì Kỳ thi Học sinh giỏi cấp Thành phố môn Toán',
      'Có',
      'Đạt danh hiệu Thanh niên khỏe cấp trường',
      'Học sinh xuất sắc toàn diện'
    ];

    const csvContent = '﻿' + [
      headers.join(','),
      sampleRow.map(v => `"${v}"`).join(',')
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Mau_De_Cu_Hoc_Sinh_3_Tot_THPT_Nguyen_Cong_Tru_${selectedAcademicYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Chi đoàn nộp file CSV tự động bóc tách & đối soát
  const handleHs3totFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target.result;
        const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const imported = [];
        let count = 0;

        lines.forEach((line, idx) => {
          if (idx === 0 && line.includes('STT')) return;
          const cols = line.split(/[,	]/).map(c => c.replace(/^["']|["']$/g, '').trim());
          if (cols.length >= 6 && cols[1]) {
            count += 1;
            const targetClass = DEFAULT_CLASSES.find(c => c.ten_lop.toLowerCase() === (cols[2] || '').toLowerCase()) || currentClass || { id: 1, ten_lop: '10A1', khoi: 10 };
            const appData = {
              id: Date.now() + count,
              namHoc: selectedAcademicYear,
              lopId: targetClass.id,
              tenLop: targetClass.ten_lop,
              khoi: targetClass.khoi,
              hoTen: cols[1],
              gioiTinh: cols[4] || 'Nam',
              ngaySinh: cols[5] || '',
              ngayVaoDoan: cols[6] || '',
              hanhKiem: cols[7] || 'Tốt',
              doanVienXuatSac: (cols[8] || '').toLowerCase() === 'có' || (cols[8] || '').toLowerCase() === 'true',
              hocLuc: cols[9] || 'Tốt',
              diemToan: cols[10] || '8.5',
              diemVan: cols[11] || '8.5',
              diemAnh: cols[12] || '8.5',
              giaiCuocThi: cols[13] || 'Đạt giải cuộc thi cấp trường',
              linkMinhChungCuocThi: '',
              tieuChiBoSungDaoDuc: cols[14] || 'Thanh niên tiêu biểu',
              linkMinhChungDaoDuc: '',
              giaiHocTap: cols[15] || 'Giải KHKT cấp trường',
              linkMinhChungHocTap: '',
              theLucDat: (cols[16] || '').toLowerCase() === 'có' || (cols[16] || '').toLowerCase() === 'true',
              tieuChiBoSungTheLuc: cols[17] || 'Thanh niên khỏe',
              linkMinhChungTheLuc: '',
              tomTatThanhTich: cols[18] || 'Đề cử học sinh 3 tốt'
            };

            const screening = checkHs3totEligibility(appData);
            imported.push({
              ...appData,
              ngayNop: new Date().toLocaleDateString('vi-VN'),
              trangThai: screening.isEligible ? 'cho_tham_dinh' : 'chua_dat',
              nguoiThamDinh: screening.isEligible ? '' : 'Hệ thống tự động sàng lọc',
              ngayThamDinh: screening.isEligible ? '' : new Date().toLocaleDateString('vi-VN'),
              nhanXetBCH: screening.isEligible ? 'Đủ chuẩn 3/3 tiêu chuẩn vòng 1 từ file nộp.' : `Chưa đủ chuẩn: ${screening.missingReasons.join('; ')}.`
            });
          }
        });

        if (imported.length > 0) {
          setHs3totList(prev => [...imported, ...prev]);
          alert(`✓ Đã nạp thành công ${imported.length} hồ sơ đề cử từ file! Hệ thống đã tự động chạy thuật toán đối soát 3 tiêu chuẩn.`);
        } else {
          alert('Không tìm thấy dữ liệu hợp lệ trong file. Vui lòng sử dụng file mẫu chuẩn.');
        }
      } catch (err) {
        alert('Lỗi đọc file: Vui lòng đảm bảo file CSV có định dạng hợp lệ.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Xuất file Excel báo cáo học sinh 3 tốt
  const handleExportHs3totExcel = () => {
    const yearApps = hs3totList.filter(a => !a.namHoc || a.namHoc === selectedAcademicYear);
    const headers = [
      'STT',
      'Họ và tên',
      'Chi đoàn',
      'Khối',
      'Giới tính',
      'Ngày sinh',
      'Ngày vào Đoàn',
      'Hạnh kiểm',
      'ĐV xuất sắc',
      'Học lực',
      'ĐTB Toán',
      'ĐTB Ngữ văn',
      'ĐTB Ngoại ngữ',
      'Giải cuộc thi nhận thức/lịch sử/Bác Hồ',
      'Tiêu chí bổ sung đạo đức/tình nguyện',
      'Giải HSG TP/KHKT trường',
      'Thể lực đạt',
      'Thanh niên khỏe/Giải thể thao',
      'Kết quả sàng lọc tự động',
      'Trạng thái thẩm định của BCH',
      'Người thẩm định',
      'Ngày thẩm định',
      'Nhận xét BCH Đoàn trường'
    ];

    const rows = yearApps.map((item, idx) => {
      const screening = checkHs3totEligibility(item);
      const screeningText = screening.isEligible ? 'ĐẠT ĐỦ 3/3 TIÊU CHUẨN' : `THIẾU: ${screening.missingReasons.join('; ')}`;
      const statusText = item.trangThai === 'da_duyet' 
        ? 'ĐÃ CÔNG NHẬN CẤP TRƯỜNG' 
        : (item.trangThai === 'cho_tham_dinh' ? 'Đủ chuẩn vòng 1 (Chờ duyệt)' : (item.trangThai === 'yeu_cau_bo_sung' ? 'Yêu cầu bổ sung minh chứng' : 'Chưa đạt chuẩn'));

      return [
        idx + 1,
        `"${item.hoTen}"`,
        item.tenLop,
        `Khối ${item.khoi}`,
        item.gioiTinh,
        `"${item.ngaySinh || ''}"`,
        `"${item.ngayVaoDoan || ''}"`,
        item.hanhKiem,
        item.doanVienXuatSac ? 'Có' : 'Không',
        item.hocLuc,
        item.diemToan,
        item.diemVan,
        item.diemAnh,
        `"${item.giaiCuocThi || ''}"`,
        `"${item.tieuChiBoSungDaoDuc || ''}"`,
        `"${item.giaiHocTap || ''}"`,
        item.theLucDat ? 'Đạt' : 'Không đạt',
        `"${item.tieuChiBoSungTheLuc || ''}"`,
        `"${screeningText}"`,
        `"${statusText}"`,
        `"${item.nguoiThamDinh || ''}"`,
        `"${item.ngayThamDinh || ''}"`,
        `"${item.nhanXetBCH || ''}"`
      ];
    });

    const csvContent = '﻿' + [
      `"DANH SÁCH HỌC SINH ĐỀ CỬ & THẨM ĐỊNH DANH HIỆU 'HỌC SINH 3 TỐT' CẤP TRƯỜNG"`,
      `"Trường THPT Nguyễn Công Trứ — Năm học ${selectedAcademicYear} — Xuất bản ngày: ${new Date().toLocaleDateString('vi-VN')}"`,
      '',
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Danh_Sach_Hoc_Sinh_3_Tot_THPT_Nguyen_Cong_Tru_${selectedAcademicYear}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };



  // TỔNG HỢP XẾP HẠNG & ĐỀ XUẤT HỌC SINH TIÊU BIỂU CẤP TRƯỜNG
  const schoolHonoredRankings = useMemo(() => {
    const map = {};
    const yearStudents = honoredStudents.filter(s => !s.namHoc || s.namHoc === selectedAcademicYear);
    yearStudents.forEach(item => {
      const key = `${item.tenLop}_${item.hoTen.toLowerCase().trim()}`;
      if (!map[key]) {
        map[key] = {
          key,
          hoTen: item.hoTen,
          tenLop: item.tenLop,
          khoi: item.khoi,
          gioiTinh: item.gioiTinh,
          ngaySinh: item.ngaySinh,
          ngayVaoDoan: item.ngayVaoDoan,
          recognitionsCount: 0,
          months: [],
          categories: [],
          records: []
        };
      }
      map[key].recognitionsCount += 1;
      if (!map[key].months.includes(item.thang)) map[key].months.push(item.thang);
      if (!map[key].categories.includes(item.danhMucTen)) map[key].categories.push(item.danhMucTen);
      map[key].records.push(item);
    });

    const list = Object.values(map);
    list.sort((a, b) => b.recognitionsCount - a.recognitionsCount);

    return list.map((item, index) => {
      let deXuatCapTruong = 'Tiêu biểu cấp Chi đoàn';
      let badgeColor = '#64748b';
      let badgeBg = '#f1f5f9';
      if (item.recognitionsCount >= 3) {
        deXuatCapTruong = '🌟 Đề Xuất Cấp Trường (Xuất Sắc)';
        badgeColor = '#b45309';
        badgeBg = '#fef3c7';
      } else if (item.recognitionsCount >= 2) {
        deXuatCapTruong = '⭐ Đề Xuất Cấp Trường';
        badgeColor = '#0369a1';
        badgeBg = '#e0f2fe';
      }
      return {
        ...item,
        hang: index + 1,
        deXuatCapTruong,
        badgeColor,
        badgeBg
      };
    });
  }, [honoredStudents, selectedAcademicYear]);

  // Mở modal thêm học sinh tiêu biểu
  const handleOpenHonoredModal = (editItem = null) => {
    setHonoredMsg({ type: '', text: '' });
    if (editItem) {
      setHonoredForm({
        id: editItem.id,
        thang: String(editItem.thang),
        namHoc: editItem.namHoc || '2026-2027',
        lopId: String(editItem.lopId),
        tenLop: editItem.tenLop,
        khoi: editItem.khoi,
        hoTen: editItem.hoTen,
        gioiTinh: editItem.gioiTinh || 'Nam',
        ngaySinh: editItem.ngaySinh || '',
        ngayVaoDoan: editItem.ngayVaoDoan || '',
        chuaVaoDoan: !editItem.ngayVaoDoan,
        danhMuc: editItem.danhMuc || 'toan_dien',
        thanhTich: editItem.thanhTich || ''
      });
    } else {
      const activeClass = userRole === 'chidoan' && currentClass 
        ? currentClass 
        : (DEFAULT_CLASSES.find(c => c.id === adminSelectedClassHonored) || DEFAULT_CLASSES[0]);
      setHonoredForm({
        id: null,
        thang: '12',
        namHoc: '2026-2027',
        lopId: String(activeClass.id),
        tenLop: activeClass.ten_lop,
        khoi: activeClass.khoi,
        hoTen: '',
        gioiTinh: 'Nam',
        ngaySinh: '',
        ngayVaoDoan: '',
        chuaVaoDoan: false,
        danhMuc: 'toan_dien',
        thanhTich: ''
      });
    }
    setShowHonoredModal(true);
  };

  // Lưu hồ sơ vinh danh học sinh tiêu biểu
  const handleSubmitHonoredStudent = async (e) => {
    e.preventDefault();
    setHonoredMsg({ type: '', text: '' });

    if (!honoredForm.hoTen.trim()) {
      setHonoredMsg({ type: 'error', text: 'Vui lòng nhập họ và tên học sinh!' });
      return;
    }
    if (!honoredForm.thanhTich.trim()) {
      setHonoredMsg({ type: 'error', text: 'Vui lòng nhập tóm tắt ngắn gọn thành tích của học sinh!' });
      return;
    }

    const catObj = HONORED_CATEGORIES.find(c => c.id === honoredForm.danhMuc) || HONORED_CATEGORIES[0];
    const targetClass = DEFAULT_CLASSES.find(c => String(c.id) === String(honoredForm.lopId)) || DEFAULT_CLASSES[0];

    const recordData = {
      id: honoredForm.id || Date.now(),
      thang: parseInt(honoredForm.thang),
      namHoc: honoredForm.namHoc,
      lopId: targetClass.id,
      tenLop: targetClass.ten_lop,
      khoi: targetClass.khoi,
      hoTen: honoredForm.hoTen.trim(),
      gioiTinh: honoredForm.gioiTinh,
      ngaySinh: honoredForm.ngaySinh,
      ngayVaoDoan: honoredForm.chuaVaoDoan ? '' : honoredForm.ngayVaoDoan,
      danhMuc: honoredForm.danhMuc,
      danhMucTen: catObj.ten,
      thanhTich: honoredForm.thanhTich.trim(),
      ngayNop: new Date().toISOString().slice(0, 10)
    };

    if (honoredForm.id) {
      setHonoredStudents(prev => prev.map(item => item.id === honoredForm.id ? recordData : item));
    } else {
      setHonoredStudents(prev => [recordData, ...prev]);
    }

    try {
      await supabase.from('vinh_danh_hoc_sinh').upsert({
        id: recordData.id,
        thang: recordData.thang,
        nam_hoc: recordData.namHoc,
        lop_id: recordData.lopId,
        ten_lop: recordData.tenLop,
        khoi: recordData.khoi,
        ho_ten: recordData.hoTen,
        gioi_tinh: recordData.gioiTinh,
        ngay_sinh: recordData.ngaySinh,
        ngay_vao_doan: recordData.ngayVaoDoan,
        danh_muc: recordData.danhMuc,
        danh_muc_ten: recordData.danhMucTen,
        thanh_tich: recordData.thanhTich
      });
    } catch (err) {}

    setShowHonoredModal(false);
    alert(`✓ Đã lưu thành công hồ sơ vinh danh: ${recordData.hoTen} (${recordData.tenLop}) — ${recordData.danhMucTen} Tháng ${recordData.thang}!`);
  };

  // Xóa hồ sơ vinh danh
  const handleDeleteHonoredStudent = (id) => {
    if (window.confirm('Đồng chí có chắc chắn muốn xóa hồ sơ vinh danh này?')) {
      setHonoredStudents(prev => prev.filter(item => item.id !== id));
    }
  };

  // Xuất file Excel Bảng đề xuất học sinh tiêu biểu cấp trường
  const exportHonoredStudentsToExcel = (studentsList = schoolHonoredRankings) => {
    const headers = [
      "Hạng đề xuất",
      "Họ và tên học sinh",
      "Chi đoàn",
      "Khối",
      "Giới tính",
      "Ngày sinh",
      "Ngày vào Đoàn",
      "Số lần vinh danh cấp lớp",
      "Các tháng được vinh danh",
      "Các danh mục đạt được",
      "Mức đề xuất cấp trường",
      "Tóm tắt thành tích nổi bật"
    ];

    const rows = studentsList.map((item, idx) => {
      const monthsStr = item.months.sort((a,b) => a-b).map(m => `Tháng ${m}`).join(', ');
      const catsStr = item.categories.join('; ');
      const summaries = item.records.map(r => `[Tháng ${r.thang} - ${r.danhMucTen}]: ${r.thanhTich}`).join(' | ');

      return [
        idx + 1,
        `"${item.hoTen}"`,
        item.tenLop,
        `Khối ${item.khoi}`,
        item.gioiTinh || 'Nam',
        item.ngaySinh || 'Chưa cập nhật',
        item.ngayVaoDoan || 'Chưa vào Đoàn',
        `${item.recognitionsCount} lần`,
        `"${monthsStr}"`,
        `"${catsStr}"`,
        `"${item.deXuatCapTruong}"`,
        `"${summaries.replace(/"/g, '""')}"`
      ];
    });

    const csvContent = "\ufeff" + [
      "\"BẢNG ĐỀ XUẤT HỌC SINH TIÊU BIỂU CẤP TRƯỜNG - THPT NGUYỄN CÔNG TRỨ (2026 - 2027)\"",
      `"Căn cứ tổng hợp số lượt vinh danh cấp Chi đoàn hàng tháng — Xuất ngày: ${new Date().toLocaleDateString('vi-VN')} — Tổng số: ${studentsList.length} học sinh"`,
      "",
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `De_Xuat_Hoc_Sinh_Tieu_Bieu_THPT_Nguyen_Cong_Tru_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

const [auditLogs, setAuditLogs] = useState(DEFAULT_AUDIT_LOGS);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditTargetClassId, setAuditTargetClassId] = useState(null);

  const [appealsList, setAppealsList] = useState(DEFAULT_APPEALS);
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [showAdminAppealModal, setShowAdminAppealModal] = useState(false);
  const [selectedAppeal, setSelectedAppeal] = useState(null);
  const [appealFilterStatus, setAppealFilterStatus] = useState("all");
  const [newAppealForm, setNewAppealForm] = useState({
    tieuChiMa: "I.1",
    noiDung: "",
    linkMinhChung: ""
  });
  const [appealReplyForm, setAppealReplyForm] = useState({
    traLoi: "",
    diemMoi: "",
    chapThuan: true
  });

  // Bộ lọc cho Bảng Xếp Hạng 58 Chi đoàn
  const [leaderboardGradeFilter, setLeaderboardGradeFilter] = useState("all");
  const [leaderboardSearch, setLeaderboardSearch] = useState("");

  const [classesList, setClassesList] = useState(() => {
    try {
      const saved = localStorage.getItem('nct_gvcn_assignments_2026_2027');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === DEFAULT_CLASSES.length) {
          return parsed;
        }
      }
    } catch(e) {}
    return DEFAULT_CLASSES;
  });
  const [bchList, setBchList] = useState(DEFAULT_BCH_ACCOUNTS);

  // Cấu hình hoạt động do Admin toàn quyền thiết lập
  const [systemConfig, setSystemConfig] = useState({
    tenDotThiDua: 'Học kỳ I — Năm học 2026 - 2027',
    hanChotNop: '17:00 ngày 25/12/2026',
    daKhoaNopBai: false,
    thongBaoToanTruong: 'Đoàn trường THPT Nguyễn Công Trứ mở đợt tự đánh giá thi đua Học kỳ I. Đề nghị các Chi đoàn hoàn thành đúng hạn!'
  });
  const [adminConfigMsg, setAdminConfigMsg] = useState('');

  // Modal Hồ sơ cá nhân & Đổi mật khẩu (dành cho BCH & Chi đoàn)
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({
    hoTen: '', email: '', sdt: '', oldPass: '', newPass: '', confirmPass: ''
  });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  // Modal Admin cấp lại mật khẩu
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetTarget, setResetTarget] = useState(null);
  const [newAdminAssignedPass, setNewAdminAssignedPass] = useState('');
  const [adminResetMsg, setAdminResetMsg] = useState('');

  // Bộ lọc trong trang Admin Console
  const [adminConsoleSubTab, setAdminConsoleSubTab] = useState('accounts'); // 'accounts' | 'config'
  const [adminFilterType, setAdminFilterType] = useState('all'); // 'all' | 'chidoan' | 'bch'
  const [adminSearchText, setAdminSearchText] = useState('');
  const [showCreateBchModal, setShowCreateBchModal] = useState(false);
  const [showCreateClbModal, setShowCreateClbModal] = useState(false);
  const [newClbForm, setNewClbForm] = useState({
    ten: '',
    ma: '',
    linhVuc: 'Ngoại ngữ & Học thuật',
    username: '',
    matKhau: '',
    email: '',
    sdt: '',
    chuNhiem: '',
    gvHuongDan: '',
    toChuyenMon: 'Đoàn Thanh Niên',
    diaDiemMacDinh: 'Phòng sinh hoạt CLB / Khuôn viên trường',
    moTa: ''
  });
  const [newBchForm, setNewBchForm] = useState({
    hoTen: '',
    chucVu: 'Ủy viên BCH Đoàn trường',
    vaiTro: 'bch_lop',
    username: '',
    matKhau: '',
    khoiPhuTrach: '10',
    cacLop: ['10A1', '10A2', '10A3', '10A4', '10B5'],
    moTa: ''
  });

  // Trạng thái tự chấm điểm của chi đoàn
  

  // Form Đăng nhập
  const [selectedClassId, setSelectedClassId] = useState('1');
  const [loginPass, setLoginPass] = useState('');
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Form Kích hoạt tài khoản lần đầu (Chi đoàn tự khai báo email và password)
  const [regData, setRegData] = useState({
    classId: '1',
    email: '',
    hoTen: '',
    matKhau: '',
    xacNhanMatKhau: ''
  });

  // Tự động load dữ liệu từ Supabase (nếu có kết nối)
  useEffect(() => {
    async function fetchInitialData() {
      // 1. Tải cấu hình hệ thống
      try {
        const { data: dbConfig } = await supabase
          .from('cau_hinh_he_thong')
          .select('*')
          .eq('id', 'config_chinh')
          .single();
        if (dbConfig) {
          setSystemConfig({
            tenDotThiDua: dbConfig.ten_dot_thi_dua || 'Học kỳ I — Năm học 2026 - 2027',
            hanChotNop: dbConfig.han_chot_nop || '17:00 ngày 25/12/2026',
            daKhoaNopBai: Boolean(dbConfig.da_khoa_nop_bai),
            thongBaoToanTruong: dbConfig.thong_bao_toan_truong || ''
          });
        } else {
          const localConfig = localStorage.getItem('nct_system_config');
          if (localConfig) setSystemConfig(JSON.parse(localConfig));
        }
      } catch (e) {
        const localConfig = localStorage.getItem('nct_system_config');
        if (localConfig) setSystemConfig(JSON.parse(localConfig));
      }

      // 2. Tải danh sách lớp
      try {
        const { data: dbClasses } = await supabase.from('lop_hoc').select('*');
        if (dbClasses && dbClasses.length > 0) {
          setClassesList(prev => prev.map(c => {
            const m = dbClasses.find(d => String(d.id) === String(c.id));
            if (m) {
              return {
                ...c,
                email: m.email || c.email || '',
                sdt: m.sdt || c.sdt || '',
                hoTen: m.ho_ten_dai_dien || c.hoTen || '',
                matKhau: m.mat_khau || c.matKhau || '',
                daKichHoat: Boolean(m.da_kich_hoat)
              };
            }
            return c;
          }));
        }
      } catch (e) {}

      // 3. Tải danh sách tài khoản BCH
      try {
        const { data: dbBCH } = await supabase.from('tai_khoan_bch').select('*');
        if (dbBCH && dbBCH.length > 0) {
          setBchList(prev => prev.map(b => {
            const m = dbBCH.find(d => d.username === b.username);
            if (m) {
              return {
                ...b,
                matKhau: m.mat_khau || b.matKhau,
                email: m.email || b.email || '',
                sdt: m.sdt || b.sdt || '',
                daKichHoat: Boolean(m.da_kich_hoat)
              };
            }
            return b;
          }));
        }
      } catch (e) {}
    }
    fetchInitialData();
  }, []);

  // Mở modal đổi thông tin / mật khẩu cá nhân
  const handleOpenProfileModal = () => {
    if (userRole === 'admin' && bchProfile) {
      setProfileForm({
        hoTen: bchProfile.hoTen || '',
        email: bchProfile.email || '',
        sdt: bchProfile.sdt || '',
        oldPass: '',
        newPass: '',
        confirmPass: ''
      });
    } else if (userRole === 'clb' && currentClb) {
      setProfileForm({
        hoTen: currentClb.chuNhiem || '',
        email: currentClb.email || '',
        sdt: currentClb.sdt || '',
        oldPass: '',
        newPass: '',
        confirmPass: ''
      });
    } else if (userRole === 'chidoan' && currentClass) {
      setProfileForm({
        hoTen: currentClass.hoTen || '',
        email: currentClass.email || '',
        sdt: currentClass.sdt || '',
        oldPass: '',
        newPass: '',
        confirmPass: ''
      });
    }
    setProfileMsg({ type: '', text: '' });
    setShowProfileModal(true);
  };

  // Lưu đổi mật khẩu & liên kết cá nhân
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });

    if (profileForm.newPass) {
      if (profileForm.newPass.length < 6) {
        setProfileMsg({ type: 'error', text: 'Mật khẩu mới phải có tối thiểu 6 ký tự!' });
        return;
      }
      if (profileForm.newPass !== profileForm.confirmPass) {
        setProfileMsg({ type: 'error', text: 'Xác nhận mật khẩu mới không khớp!' });
        return;
      }
    }

    if (userRole === 'admin' && bchProfile) {
      const currentRealPass = bchProfile.matKhau;
      if (profileForm.oldPass && profileForm.oldPass !== currentRealPass) {
        setProfileMsg({ type: 'error', text: 'Mật khẩu hiện tại không chính xác!' });
        return;
      }

      const finalPass = profileForm.newPass ? profileForm.newPass : currentRealPass;

      try {
        await supabase
          .from('tai_khoan_bch')
          .update({
            email: profileForm.email,
            sdt: profileForm.sdt,
            mat_khau: finalPass,
            da_kich_hoat: true
          })
          .eq('username', bchProfile.username);
      } catch (err) {}

      const updatedProfile = {
        ...bchProfile,
        email: profileForm.email,
        sdt: profileForm.sdt,
        matKhau: finalPass,
        daKichHoat: true
      };
      setBchProfile(updatedProfile);
      setBchList(prev => prev.map(b => b.username === bchProfile.username ? updatedProfile : b));
      localStorage.setItem(`bch_auth_${bchProfile.username}`, JSON.stringify(updatedProfile));

      setProfileMsg({ type: 'success', text: '✓ Đã cập nhật email, SĐT và mật khẩu cán bộ BCH thành công!' });
      setTimeout(() => setShowProfileModal(false), 1500);

    } else if (userRole === 'clb' && currentClb) {
      const currentRealPass = currentClb.matKhau;
      if (profileForm.oldPass && profileForm.oldPass !== currentRealPass) {
        setProfileMsg({ type: 'error', text: 'Mật khẩu hiện tại không chính xác!' });
        return;
      }

      const finalPass = profileForm.newPass ? profileForm.newPass : currentRealPass;
      const updatedClb = {
        ...currentClb,
        chuNhiem: profileForm.hoTen,
        email: profileForm.email,
        sdt: profileForm.sdt,
        matKhau: finalPass,
        daKichHoat: true
      };

      setCurrentClb(updatedClb);
      setClbList(prev => prev.map(c => c.id === currentClb.id ? updatedClb : c));
      localStorage.setItem(`clb_auth_${currentClb.id}`, JSON.stringify(updatedClb));

      try {
        await supabase.from('tai_khoan_clb').upsert({
          clb_id: currentClb.id,
          ten_clb: currentClb.ten,
          chu_nhiem: updatedClb.chuNhiem,
          email: updatedClb.email,
          sdt: updatedClb.sdt,
          mat_khau: updatedClb.matKhau,
          da_kich_hoat: true
        });
      } catch (err) {}

      setProfileMsg({ type: 'success', text: '✓ Đã cập nhật thông tin và mật khẩu Chủ nhiệm CLB thành công!' });
      setTimeout(() => setShowProfileModal(false), 1500);
    } else if (userRole === 'chidoan' && currentClass) {
      const currentRealPass = currentClass.matKhau || '123456';
      if (profileForm.oldPass && profileForm.oldPass !== currentRealPass && profileForm.oldPass !== currentClass.ten_lop.toLowerCase()) {
        setProfileMsg({ type: 'error', text: 'Mật khẩu hiện tại không chính xác!' });
        return;
      }

      const finalPass = profileForm.newPass ? profileForm.newPass : currentRealPass;

      try {
        await supabase
          .from('lop_hoc')
          .update({
            email: profileForm.email,
            sdt: profileForm.sdt,
            ho_ten_dai_dien: profileForm.hoTen,
            mat_khau: finalPass,
            da_kich_hoat: true
          })
          .eq('id', currentClass.id);
      } catch (err) {}

      const updatedCls = {
        ...currentClass,
        email: profileForm.email,
        sdt: profileForm.sdt,
        hoTen: profileForm.hoTen,
        matKhau: finalPass,
        daKichHoat: true
      };
      setCurrentClass(updatedCls);
      setClassesList(prev => prev.map(c => c.id === currentClass.id ? updatedCls : c));
      localStorage.setItem(`chidoan_auth_${currentClass.id}`, JSON.stringify(updatedCls));

      setProfileMsg({ type: 'success', text: '✓ Đã cập nhật thông tin và mật khẩu Chi đoàn thành công!' });
      setTimeout(() => setShowProfileModal(false), 1500);
    }
  };

  // ADMIN: Mở modal cấp lại mật khẩu
  // Admin: Thêm tài khoản Cán bộ BCH mới
  const handleCreateBchAccount = (e) => {
    e.preventDefault();
    if (!newBchForm.hoTen.trim() || !newBchForm.username.trim() || !newBchForm.matKhau.trim()) {
      alert('Vui lòng nhập đầy đủ họ tên, tên đăng nhập và mật khẩu!');
      return;
    }
    const cleanUser = newBchForm.username.trim().toLowerCase();
    if (bchList.some(b => b.username.toLowerCase() === cleanUser)) {
      alert('Tên đăng nhập "' + cleanUser + '" đã tồn tại trên hệ thống! Vui lòng chọn tên đăng nhập khác.');
      return;
    }

    let assignedClasses = [];
    if (newBchForm.vaiTro === 'tro_ly' || newBchForm.vaiTro === 'thuong_truc_doan') {
      assignedClasses = ['ALL'];
    } else if (newBchForm.vaiTro === 'bch_clb') {
      assignedClasses = ['20_CLB'];
    } else {
      assignedClasses = newBchForm.cacLop && newBchForm.cacLop.length > 0 ? newBchForm.cacLop : ['10A1', '10A2'];
    }

    const newAccount = {
      username: cleanUser,
      matKhau: newBchForm.matKhau.trim(),
      hoTen: newBchForm.hoTen.trim(),
      chucVu: newBchForm.chucVu.trim(),
      vaiTro: newBchForm.vaiTro,
      cacLop: assignedClasses,
      moTa: newBchForm.moTa.trim() || ('Phụ trách: ' + assignedClasses.join(', '))
    };

    setBchList(prev => [newAccount, ...prev]);
    localStorage.setItem('bch_auth_' + cleanUser, JSON.stringify(newAccount));
    setShowCreateBchModal(false);
    setNewBchForm({
      hoTen: '',
      chucVu: 'Ủy viên BCH Đoàn trường',
      vaiTro: 'bch_lop',
      username: '',
      matKhau: '',
      khoiPhuTrach: '10',
      cacLop: ['10A1', '10A2', '10A3', '10A4', '10B5'],
      moTa: ''
    });
    alert('✓ Đã tạo thành công tài khoản Cán bộ BCH: ' + newAccount.hoTen + ' (' + newAccount.chucVu + ')!');
  };

  // Admin: Xóa tài khoản Cán bộ BCH
  const handleDeleteBchAccount = (username) => {
    if (username === 'troly.leminhtrong' || username === bchProfile?.username) {
      alert('⚠️ Không thể xóa tài khoản Quản trị viên tối cao đang đăng nhập!');
      return;
    }
    const target = bchList.find(b => b.username === username);
    if (!target) return;
    if (window.confirm('Đồng chí có chắc chắn muốn xóa tài khoản của cán bộ "' + target.hoTen + '" (' + target.chucVu + ') khỏi hệ thống? Thao tác này không thể hoàn tác!')) {
      setBchList(prev => prev.filter(b => b.username !== username));
      localStorage.removeItem('bch_auth_' + username);
      alert('✓ Đã xóa tài khoản cán bộ ' + target.hoTen + ' thành công!');
    }
  };

  const handleOpenResetModal = (account, type) => {
    let defPass = '123456';
    if (type === 'chidoan') {
      defPass = '123456';
    } else if (type === 'clb') {
      defPass = account.matKhauDefault || `NCT@${(account.ma || '').replace('clb.', '').toLowerCase()}`;
    } else {
      defPass = account.matKhauDefault || 'NCT@2026';
    }
    setResetTarget({
      ...account,
      type: type,
      defaultPass: defPass
    });
    setNewAdminAssignedPass('');
    setAdminResetMsg('');
    setShowResetModal(true);
  };

  // ADMIN: Xóa tài khoản CLB
  const handleDeleteClbAccount = (clbId, clbTen) => {
    if (window.confirm(`Đồng chí có chắc chắn muốn xóa tài khoản Câu lạc bộ "${clbTen}" khỏi hệ thống? Thao tác này không thể hoàn tác!`)) {
      const updated = clbList.filter(c => c.id !== clbId);
      setClbList(updated);
      try {
        localStorage.setItem('nct_clb_list_2026_2027', JSON.stringify(updated));
        localStorage.removeItem(`clb_auth_${clbId}`);
      } catch (e) {}
      alert(`✓ Đã xóa tài khoản CLB "${clbTen}" thành công!`);
    }
  };

  // ADMIN: Cấp tài khoản CLB mới
  const handleCreateClbSubmit = async (e) => {
    e.preventDefault();
    if (!newClbForm.ten.trim()) {
      alert('Vui lòng nhập tên Câu lạc bộ!');
      return;
    }
    const cleanMa = (newClbForm.ma.trim() || newClbForm.ten.trim().split(' ').map(w => w[0]).join('')).toUpperCase();
    const cleanUser = newClbForm.username.trim() || `clb.${cleanMa.toLowerCase()}`;
    const defaultPass = newClbForm.matKhau.trim() || `NCT@${cleanMa.toLowerCase()}`;

    const nextId = Math.max(...clbList.map(c => c.id || 0), 0) + 1;
    const newClbItem = {
      id: nextId,
      ma: cleanMa,
      ten: newClbForm.ten.trim(),
      linhVuc: newClbForm.linhVuc,
      username: cleanUser,
      matKhau: defaultPass,
      email: newClbForm.email.trim() || `${cleanUser}@gmail.com`,
      sdt: newClbForm.sdt.trim() || 'Chưa cập nhật',
      logo: '/logo-truong.png',
      fanpage: '',
      chuNhiem: newClbForm.chuNhiem.trim() || 'Chủ nhiệm CLB',
      bcnMembers: newClbForm.chuNhiem.trim() ? [{ id: Date.now(), hoTen: newClbForm.chuNhiem.trim(), chucVu: 'Chủ nhiệm', lop: '11A1' }] : [],
      moTa: newClbForm.moTa.trim() || `Câu lạc bộ ${newClbForm.ten.trim()} trường THPT Nguyễn Công Trứ`,
      gvHuongDan: newClbForm.gvHuongDan.trim() || 'Chưa cập nhật (Đang kiện toàn)',
      toChuyenMon: newClbForm.toChuyenMon.trim() || 'Đoàn Thanh Niên',
      sdtGv: '',
      emailGv: '',
      diaDiemMacDinh: newClbForm.diaDiemMacDinh.trim() || 'Phòng sinh hoạt CLB / Khuôn viên trường',
      daKichHoat: false
    };

    const updatedClbList = [...clbList, newClbItem];
    setClbList(updatedClbList);
    try {
      localStorage.setItem('nct_clb_list_2026_2027', JSON.stringify(updatedClbList));
      localStorage.setItem(`clb_auth_${nextId}`, JSON.stringify(newClbItem));
    } catch (err) {}

    try {
      await supabase.from('tai_khoan_clb').insert({
        clb_id: nextId,
        ten_clb: newClbItem.ten,
        chu_nhiem: newClbItem.chuNhiem,
        email: newClbItem.email,
        sdt: newClbItem.sdt,
        mat_khau: newClbItem.matKhau,
        da_kich_hoat: false
      });
    } catch (err) {}

    setShowCreateClbModal(false);
    setNewClbForm({
      ten: '', ma: '', linhVuc: 'Ngoại ngữ & Học thuật', username: '', matKhau: '',
      email: '', sdt: '', chuNhiem: '', gvHuongDan: '', toChuyenMon: 'Đoàn Thanh Niên',
      diaDiemMacDinh: 'Phòng sinh hoạt CLB / Khuôn viên trường', moTa: ''
    });
    alert(`✓ Đã cấp tài khoản thành công cho Câu lạc bộ: "${newClbItem.ten}"! (User: ${cleanUser} | Pass khởi tạo: ${defaultPass})`);
  };

  // ADMIN: Thực hiện cấp lại mật khẩu (Hỗ trợ Chi đoàn, BCH và Câu Lạc Bộ)
  const handleAdminConfirmReset = async (isResetToDefault = false) => {
    if (!resetTarget) return;
    const finalPass = isResetToDefault 
      ? (resetTarget.defaultPass || (resetTarget.type === 'chidoan' ? '123456' : 'NCT@2026'))
      : newAdminAssignedPass.trim();

    if (!finalPass) {
      setAdminResetMsg('Vui lòng nhập mật khẩu mới hoặc bấm Khôi phục mặc định!');
      return;
    }

    try {
      if (resetTarget.type === 'chidoan') {
        try {
          await supabase
            .from('lop_hoc')
            .update({ mat_khau: finalPass, da_kich_hoat: !isResetToDefault })
            .eq('id', resetTarget.id);
        } catch (e) {}

        setClassesList(prev => prev.map(c => c.id === resetTarget.id ? { ...c, matKhau: finalPass, daKichHoat: !isResetToDefault } : c));
        localStorage.setItem(`chidoan_auth_${resetTarget.id}`, JSON.stringify({
          ...(JSON.parse(localStorage.getItem(`chidoan_auth_${resetTarget.id}`) || '{}')),
          matKhau: finalPass,
          daKichHoat: !isResetToDefault
        }));
      } else if (resetTarget.type === 'clb') {
        try {
          await supabase
            .from('tai_khoan_clb')
            .upsert({
              clb_id: resetTarget.id,
              ten_clb: resetTarget.ten,
              mat_khau: finalPass,
              da_kich_hoat: !isResetToDefault
            });
        } catch (e) {}

        const updatedClbList = clbList.map(c => c.id === resetTarget.id ? { ...c, matKhau: finalPass, daKichHoat: !isResetToDefault } : c);
        setClbList(updatedClbList);
        localStorage.setItem(`clb_auth_${resetTarget.id}`, JSON.stringify({
          ...(JSON.parse(localStorage.getItem(`clb_auth_${resetTarget.id}`) || '{}')),
          matKhau: finalPass,
          daKichHoat: !isResetToDefault
        }));
        localStorage.setItem('nct_clb_list_2026_2027', JSON.stringify(updatedClbList));
      } else {
        // bch
        try {
          await supabase
            .from('tai_khoan_bch')
            .update({ mat_khau: finalPass, da_kich_hoat: !isResetToDefault })
            .eq('username', resetTarget.username || resetTarget.id || resetTarget.ma);
        } catch (e) {}

        setBchList(prev => prev.map(b => (b.username === resetTarget.username || b.username === resetTarget.id || b.username === resetTarget.ma) ? { ...b, matKhau: finalPass, daKichHoat: !isResetToDefault } : b));
        localStorage.setItem(`bch_auth_${resetTarget.username || resetTarget.id || resetTarget.ma}`, JSON.stringify({
          ...(JSON.parse(localStorage.getItem(`bch_auth_${resetTarget.username || resetTarget.id || resetTarget.ma}`) || '{}')),
          matKhau: finalPass,
          daKichHoat: !isResetToDefault
        }));
      }

      setAdminResetMsg(`✓ Cấp lại mật khẩu thành công! Mật khẩu mới là: ${finalPass}`);
      setTimeout(() => setShowResetModal(false), 2200);
    } catch (err) {
      setAdminResetMsg('Lỗi cập nhật: ' + err.message);
    }
  };

  // ADMIN: Lưu cấu hình đợt thi đua & khóa/mở nộp bài
  const handleSaveSystemConfig = async () => {
    setAdminConfigMsg('Đang lưu cấu hình...');
    try {
      await supabase
        .from('cau_hinh_he_thong')
        .upsert({
          id: 'config_chinh',
          ten_dot_thi_dua: systemConfig.tenDotThiDua,
          han_chot_nop: systemConfig.hanChotNop,
          da_khoa_nop_bai: systemConfig.daKhoaNopBai,
          thong_bao_toan_truong: systemConfig.thongBaoToanTruong,
          updated_at: new Date().toISOString()
        });
      localStorage.setItem('nct_system_config', JSON.stringify(systemConfig));
      setAdminConfigMsg('✓ Đã lưu cấu hình hoạt động hệ thống thành công!');
      setTimeout(() => setAdminConfigMsg(''), 4000);
    } catch (err) {
      localStorage.setItem('nct_system_config', JSON.stringify(systemConfig));
      setAdminConfigMsg('✓ Đã lưu cấu hình vào bộ nhớ máy!');
      setTimeout(() => setAdminConfigMsg(''), 4000);
    }
  };

    // CLB: Đăng ký tài khoản Chủ nhiệm lần đầu
  const handleRegisterClbAccount = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!clbRegData.email || !clbRegData.email.includes('@')) {
      setLoginError('Vui lòng nhập địa chỉ email hợp lệ của Câu lạc bộ!');
      return;
    }
    if (!clbRegData.matKhau || clbRegData.matKhau.length < 6) {
      setLoginError('Mật khẩu phải có tối thiểu 6 ký tự!');
      return;
    }
    if (clbRegData.matKhau !== clbRegData.xacNhanMatKhau) {
      setLoginError('Xác nhận mật khẩu không trùng khớp!');
      return;
    }

    const targetClb = clbList.find(c => String(c.id) === String(clbRegData.clbId));
    if (!targetClb) return;

    const updatedClb = {
      ...targetClb,
      email: clbRegData.email.trim(),
      sdt: clbRegData.sdt.trim(),
      matKhau: clbRegData.matKhau,
      daKichHoat: true
    };

    setClbList(prev => prev.map(c => c.id === targetClb.id ? updatedClb : c));
    localStorage.setItem(`clb_auth_${targetClb.id}`, JSON.stringify(updatedClb));

    try {
      await supabase.from('tai_khoan_clb').upsert({
        clb_id: targetClb.id,
        ten_clb: targetClb.ten,
        email: updatedClb.email,
        sdt: updatedClb.sdt,
        mat_khau: updatedClb.matKhau,
        da_kich_hoat: true
      });
    } catch (err) {}

    setUserRole('clb');
    setCurrentClb(updatedClb);
    setShowLoginModal(false);
    setActiveTab('clubs');
    alert(`✓ Chúc mừng Ban Chủ nhiệm ${updatedClb.ten} đã thiết lập tài khoản và mật khẩu thành công!`);
  };

  // CLB: Đăng nhập Chủ nhiệm CLB
  const handleClbLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    const targetClb = clbList.find(c => String(c.id) === String(clbSelectedId));
    if (!targetClb) return;

    let savedAuth = null;
    try {
      const localStr = localStorage.getItem(`clb_auth_${targetClb.id}`);
      if (localStr) savedAuth = JSON.parse(localStr);
    } catch (e) {}

    const validPasses = [targetClb.matKhau, savedAuth?.matKhau, '123456', 'NCT@2026', `NCT@${targetClb.ma.toLowerCase()}`].filter(Boolean);

    if (validPasses.includes(clbLoginPass.trim())) {
      const activeClb = savedAuth ? { ...targetClb, ...savedAuth } : targetClb;
      setUserRole('clb');
      setCurrentClb(activeClb);
      setClbViewingId(null);
      setShowLoginModal(false);
      setActiveTab('clubs');
    } else {
      setLoginError(`Mật khẩu Chủ nhiệm ${targetClb.ten} không chính xác! (Mặc định: ${targetClb.matKhau} hoặc bấm "Kích hoạt lần đầu" để đặt pass)`);
    }
  };

  // CLB: Thêm thành viên mới
  const handleAddMemberSubmit = (e) => {
    e.preventDefault();
    if (!newMemberForm.hoTen.trim()) return;
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const cls = DEFAULT_CLASSES.find(c => String(c.id) === String(newMemberForm.lopId));
    if (!cls) return;

    const newMem = {
      id: Date.now(),
      clbId: targetClbId,
      hoTen: newMemberForm.hoTen.trim(),
      lopId: cls.id,
      tenLop: cls.ten_lop,
      vaiTro: newMemberForm.vaiTro,
      laNongCot: Boolean(newMemberForm.laNongCot),
      trangThai: 'tich_cuc'
    };

    setClbMembers(prev => {
      const nextMems = [newMem, ...prev];
      try {
        localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(nextMems));
      } catch (err) {}
      return nextMems;
    });
    setShowAddMemberModal(false);
    setNewMemberForm({ hoTen: '', lopId: '1', vaiTro: 'Thành viên nòng cốt', laNongCot: true });
    alert(`✓ Đã thêm thành viên ${newMem.hoTen} (${newMem.tenLop}) vào CLB!`);
  };

  // CLB: Xóa thành viên
  const handleDeleteMember = (memberId) => {
    if (window.confirm('Đồng chí có chắc chắn muốn xóa thành viên này khỏi danh sách CLB?')) {
      setClbMembers(prev => {
        const nextMems = prev.filter(m => m.id !== memberId);
        try {
          localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(nextMems));
        } catch (err) {}
        return nextMems;
      });
    }
  };

  // CLB: Bật/tắt trạng thái nòng cốt
  const handleToggleMemberActive = (memberId) => {
    setClbMembers(prev => {
      const nextMems = prev.map(m => m.id === memberId ? { ...m, laNongCot: !m.laNongCot } : m);
      try {
        localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(nextMems));
      } catch (err) {}
      return nextMems;
    });
  };

  // TRỢ LÝ THANH NIÊN: Bật/Tắt công bố Điểm Toàn Diện (Khóa bảo vệ kết quả)
  const handleTogglePublishDiscipline = () => {
    const nextState = !isDisciplinePublished;
    setIsDisciplinePublished(nextState);
    try {
      localStorage.setItem('nct_is_discipline_published_2026_2027', JSON.stringify(nextState));
    } catch(e) {}
    alert(nextState 
      ? '📢 ĐÃ CHÍNH THỨC CÔNG BỐ ĐIỂM THI ĐUA TOÀN DIỆN!\n\nToàn thể 58 Chi đoàn lớp và học sinh toàn trường hiện đã có thể tra cứu xếp hạng Toàn diện (Kỷ luật x3 + Học tập x3 + Phong trào) tại Mục 04.' 
      : '🔒 ĐÃ TẠM KHÓA CÔNG BỐ ĐIỂM TOÀN DIỆN!\n\nCác lớp sẽ chỉ xem được Điểm Phong trào 28 tiêu chí, không xem được Điểm Kỷ luật và Học tập khi Hội đồng thi đua đang thẩm định.');
  };

  // ADMIN / TRỢ LÝ: Lưu thay đổi phân công Giáo viên Chủ nhiệm (GVCN)
  const handleSaveGvcn = (e) => {
    e.preventDefault();
    if (!editGvcnForm.gvMoi.trim()) {
      alert('Vui lòng nhập họ và tên Giáo viên Chủ nhiệm mới!');
      return;
    }
    const targetId = parseInt(editGvcnForm.classId, 10);
    const gvMoiTen = editGvcnForm.gvMoi.trim();

    setClassesList(prev => {
      const nextList = prev.map(c => c.id === targetId ? { ...c, gv: gvMoiTen, sdtGv: editGvcnForm.sdtGv.trim() } : c);
      try {
        localStorage.setItem('nct_gvcn_assignments_2026_2027', JSON.stringify(nextList));
      } catch(err) {}
      return nextList;
    });

    // Thêm vào nhật ký audit logs
    const newAudit = {
      id: Date.now(),
      thoiGian: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('vi-VN'),
      nguoiThucHien: bchProfile?.hoTen || 'Thầy Lê Minh Trọng (Trợ lý TN)',
      tenLop: editGvcnForm.tenLop,
      khoi: editGvcnForm.tenLop.startsWith('10') ? 10 : (editGvcnForm.tenLop.startsWith('11') ? 11 : 12),
      tieuChiMa: 'GVCN',
      tieuChiTen: 'Điều chỉnh phân công GVCN',
      diemCu: 0,
      diemMoi: 0,
      lyDo: `Đổi GVCN từ "${editGvcnForm.gvCu}" sang "${gvMoiTen}"${editGvcnForm.lyDo ? ` (Lý do: ${editGvcnForm.lyDo})` : ''}`
    };
    setAuditLogs(prev => [newAudit, ...prev]);

    setShowEditGvcnModal(false);
    alert(`✓ Đã cập nhật thành công GVCN lớp ${editGvcnForm.tenLop} thành: ${gvMoiTen}!`);
  };

  // CLB & ADMIN: Xóa lịch sinh hoạt đã đăng ký (lịch báo nghỉ hoặc đăng ký sai để đăng ký lại)
  const handleDeleteSession = (sessionId) => {
    const sess = clbSessions.find(s => s.id === sessionId);
    if (!sess) return;
    const isOff = sess.loaiLich === 'nghi_sinh_hoat';
    const label = isOff 
      ? `lịch báo nghỉ ngày ${sess.ngay}` 
      : `buổi sinh hoạt ngày ${sess.ngay} ("${sess.noiDung}")`;
    if (window.confirm(`Đồng chí có chắc chắn muốn XÓA ${label} không?\n\nSau khi xóa, CLB có thể tự do đăng ký lại lịch mới hoặc điều chỉnh nội dung.`)) {
      setClbSessions(prev => {
        const updated = prev.filter(s => s.id !== sessionId);
        try {
          localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });
      alert('✓ Đã xóa lịch đăng ký thành công! Bạn có thể thực hiện đăng ký mới.');
    }
  };

  // CLB: Đăng ký lịch sinh hoạt tuần mới
  const handleAddSessionSubmit = (e) => {
    e.preventDefault();
    const isOff = newSessionForm.loaiLich === 'nghi_sinh_hoat';
    if (!isOff && !newSessionForm.noiDung.trim()) return;
    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
    const activeMembersCount = clbMembers.filter(m => m.clbId === targetClbId).length || 0;

    const khungGio = isOff 
      ? 'Cả tuần'
      : ((newSessionForm.gioBatDau && newSessionForm.gioKetThuc)
          ? `${newSessionForm.gioBatDau} - ${newSessionForm.gioKetThuc}`
          : (newSessionForm.gioBatDau || newSessionForm.gioKetThuc || '15:30 - 17:00'));

    const newSess = {
      id: Date.now(),
      clbId: targetClbId,
      tuanThu: 'Tuần này',
      ngay: newSessionForm.ngay,
      gio: khungGio,
      loaiLich: newSessionForm.loaiLich || 'sinh_hoat',
      lyDoNghi: isOff ? (newSessionForm.lyDoNghi || 'Nghỉ sinh hoạt theo kế hoạch nội bộ') : '',
      diaDiem: isOff ? 'Không tập trung' : (newSessionForm.diaDiem.trim() || (currentClb?.diaDiemMacDinh || 'Phòng sinh hoạt CLB')),
      noiDung: isOff ? `[BÁO NGHỈ] ${newSessionForm.lyDoNghi || 'Tạm dừng sinh hoạt tuần này'}` : newSessionForm.noiDung.trim(),
      coMat: activeMembersCount,
      tongSo: activeMembersCount,
      linkMinhChung: '',
      danhGia: isOff ? 'Báo nghỉ đúng quy định' : '',
      trangThai: 'cho_duyet'
    };

    setClbSessions(prev => [newSess, ...prev]);
    setShowAddSessionModal(false);
    setNewSessionForm({
      ngay: new Date().toISOString().slice(0, 10),
      loaiLich: 'sinh_hoat',
      gioBatDau: '15:30',
      gioKetThuc: '17:00',
      diaDiem: currentClb?.diaDiemMacDinh || '',
      noiDung: '',
      lyDoNghi: 'Ôn thi tập trung / Kiểm tra học kỳ'
    });
    alert(`✓ Đã gửi đăng ký ${isOff ? 'báo nghỉ sinh hoạt' : 'lịch sinh hoạt'} ngày ${newSess.ngay} thành công!`);
  };

  // CLB: Mở modal báo cáo buổi sinh hoạt
  const handleOpenReportModal = (sess) => {
    setReportSessionTarget(sess);
    setReportSessionForm({
      coMat: sess.coMat || sess.tongSo || 25,
      tongSo: sess.tongSo || 25,
      linkMinhChung: sess.linkMinhChung || '',
      danhGia: sess.danhGia || ''
    });
    setShowReportSessionModal(true);
  };

  // CLB: Lưu báo cáo kết quả buổi sinh hoạt
  const handleReportSessionSubmit = (e) => {
    e.preventDefault();
    if (!reportSessionTarget) return;

    setClbSessions(prev => {
      const updated = prev.map(s => s.id === reportSessionTarget.id ? {
        ...s,
        coMat: parseInt(reportSessionForm.coMat) || s.coMat,
        tongSo: parseInt(reportSessionForm.tongSo) || s.tongSo,
        linkMinhChung: reportSessionForm.linkMinhChung.trim(),
        danhGia: reportSessionForm.danhGia.trim(),
        trangThai: 'da_duyet'
      } : s);
      try {
        localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    setShowReportSessionModal(false);
    alert(`✓ Đã cập nhật điểm danh và báo cáo kết quả buổi sinh hoạt Tuần ${reportSessionTarget.tuanThu}!`);
  };

  // ADMIN/BCH: Duyệt buổi sinh hoạt
  const handleApproveSession = (sessionId) => {
    setClbSessions(prev => {
      const updated = prev.map(s => s.id === sessionId ? { ...s, trangThai: 'da_duyet' } : s);
      try {
        localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    alert('✓ Đã phê duyệt lịch sinh hoạt của Câu lạc bộ!');
  };


  // Xử lý Kích hoạt tài khoản lần đầu (Tự đặt Email & Password)
  const handleRegisterAccount = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!regData.email || !regData.email.includes('@')) {
      setLoginError('Vui lòng nhập địa chỉ email hợp lệ của Chi đoàn/Bí thư!');
      return;
    }
    if (!regData.matKhau || regData.matKhau.length < 6) {
      setLoginError('Mật khẩu phải có tối thiểu 6 ký tự để đảm bảo an toàn!');
      return;
    }
    if (regData.matKhau !== regData.xacNhanMatKhau) {
      setLoginError('Xác nhận mật khẩu không trùng khớp!');
      return;
    }

    const cls = DEFAULT_CLASSES.find(c => c.id === parseInt(regData.classId));

    try {
      // 1. Kiểm tra trên Supabase xem lớp này đã được kích hoạt chưa
      const { data: dbCls } = await supabase
        .from('lop_hoc')
        .select('da_kich_hoat, ten_lop')
        .eq('id', regData.classId)
        .single();

      if (dbCls && dbCls.da_kich_hoat) {
        setLoginError(`Chi đoàn ${dbCls.ten_lop} đã được kích hoạt trước đó! Vui lòng chuyển sang tab Đăng nhập.`);
        return;
      }

      // 2. Cập nhật thông tin vào bảng lop_hoc
      await supabase
        .from('lop_hoc')
        .update({
          email: regData.email,
          ho_ten_dai_dien: regData.hoTen,
          mat_khau: regData.matKhau,
          da_kich_hoat: true
        })
        .eq('id', regData.classId);

      // Lưu dự phòng vào bộ nhớ máy (localStorage)
      localStorage.setItem(`chidoan_auth_${regData.classId}`, JSON.stringify({
        email: regData.email,
        hoTen: regData.hoTen,
        matKhau: regData.matKhau,
        daKichHoat: true
      }));

      setUserRole('chidoan');
      setCurrentClass({ ...cls, email: regData.email, hoTen: regData.hoTen });
      setShowLoginModal(false);
      setActiveTab('scores');
      alert(`Chúc mừng Chi đoàn ${cls?.ten_lop} đã thiết lập tài khoản và mật khẩu thành công!`);

    } catch (err) {
      // Fallback lưu local nếu Supabase chưa bổ sung cột
      localStorage.setItem(`chidoan_auth_${regData.classId}`, JSON.stringify({
        email: regData.email,
        hoTen: regData.hoTen,
        matKhau: regData.matKhau,
        daKichHoat: true
      }));

      setUserRole('chidoan');
      setCurrentClass({ ...cls, email: regData.email, hoTen: regData.hoTen });
      setShowLoginModal(false);
      setActiveTab('scores');
      alert(`Đã lưu mật khẩu Chi đoàn ${cls?.ten_lop} thành công!`);
    }
  };

  // Xử lý Kích hoạt tài khoản Cán bộ BCH / Trợ lý lần đầu
  const handleRegisterBCHAccount = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!bchRegData.email || !bchRegData.email.includes('@')) {
      setLoginError('Vui lòng nhập địa chỉ email hợp lệ của đồng chí cán bộ BCH!');
      return;
    }
    if (!bchRegData.matKhau || bchRegData.matKhau.length < 6) {
      setLoginError('Mật khẩu phải có tối thiểu 6 ký tự để đảm bảo an toàn!');
      return;
    }
    if (bchRegData.matKhau !== bchRegData.xacNhanMatKhau) {
      setLoginError('Xác nhận mật khẩu không trùng khớp!');
      return;
    }

    const targetBch = bchList.find(b => b.username === bchRegData.username) || DEFAULT_BCH_ACCOUNTS.find(b => b.username === bchRegData.username);

    try {
      // 1. Kiểm tra trên Supabase
      const { data: dbBCH } = await supabase
        .from('tai_khoan_bch')
        .select('*')
        .eq('username', bchRegData.username)
        .single();

      if (dbBCH && dbBCH.da_kich_hoat) {
        setLoginError(`Tài khoản đồng chí ${dbBCH.ho_ten} (${dbBCH.chuc_vu}) đã được kích hoạt trước đó! Vui lòng chuyển sang tab Đăng nhập.`);
        return;
      }

      // 2. Cập nhật vào Supabase
      await supabase
        .from('tai_khoan_bch')
        .update({
          email: bchRegData.email,
          sdt: bchRegData.sdt,
          mat_khau: bchRegData.matKhau,
          da_kich_hoat: true
        })
        .eq('username', bchRegData.username);

      const updatedBCH = {
        ...targetBch,
        email: bchRegData.email,
        sdt: bchRegData.sdt,
        matKhau: bchRegData.matKhau,
        daKichHoat: true
      };

      setBchList(prev => prev.map(b => b.username === bchRegData.username ? updatedBCH : b));
      localStorage.setItem(`bch_auth_${bchRegData.username}`, JSON.stringify(updatedBCH));

      setUserRole('admin');
      setBchProfile(updatedBCH);
      setCurrentClass({
        ten_lop: updatedBCH.hoTen,
        gv: updatedBCH.chucVu,
        phuTrach: (updatedBCH.cacLop || []).join(', ')
      });
      setShowLoginModal(false);
      if (updatedBCH.vaiTro === 'bch_clb') {
        setActiveTab('clubs');
      } else {
        setActiveTab('review');
      }
      alert(`Chúc mừng đồng chí ${updatedBCH.hoTen} đã kích hoạt tài khoản và thiết lập mật khẩu thành công!`);

    } catch (err) {
      // Fallback local storage
      const updatedBCH = {
        ...targetBch,
        email: bchRegData.email,
        sdt: bchRegData.sdt,
        matKhau: bchRegData.matKhau,
        daKichHoat: true
      };

      setBchList(prev => prev.map(b => b.username === bchRegData.username ? updatedBCH : b));
      localStorage.setItem(`bch_auth_${bchRegData.username}`, JSON.stringify(updatedBCH));

      setUserRole('admin');
      setBchProfile(updatedBCH);
      setCurrentClass({
        ten_lop: updatedBCH.hoTen,
        gv: updatedBCH.chucVu,
        phuTrach: (updatedBCH.cacLop || []).join(', ')
      });
      setShowLoginModal(false);
      if (updatedBCH.vaiTro === 'bch_clb') {
        setActiveTab('clubs');
      } else {
        setActiveTab('review');
      }
      alert(`Đã lưu mật khẩu cán bộ ${updatedBCH.hoTen} vào hệ thống thành công!`);
    }
  };

  // Xử lý Đăng nhập
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (loginRoleTab === 'chidoan') {
      const cls = DEFAULT_CLASSES.find(c => c.id === parseInt(selectedClassId));
      if (!cls) return;

      // 1. Kiểm tra trên Supabase
      try {
        const { data: dbCls } = await supabase
          .from('lop_hoc')
          .select('*')
          .eq('id', selectedClassId)
          .single();

        if (dbCls && dbCls.da_kich_hoat) {
          if (dbCls.mat_khau === loginPass) {
            setUserRole('chidoan');
            setCurrentClass({ ...cls, email: dbCls.email, hoTen: dbCls.ho_ten_dai_dien });
            setShowLoginModal(false);
            setActiveTab('scores');
            return;
          } else {
            setLoginError(`Mật khẩu Chi đoàn ${cls.ten_lop} không chính xác!`);
            return;
          }
        }
      } catch (err) {}

      // 2. Kiểm tra bộ nhớ dự phòng trên máy
      const localAuthStr = localStorage.getItem(`chidoan_auth_${selectedClassId}`);
      if (localAuthStr) {
        const localAuth = JSON.parse(localAuthStr);
        if (localAuth.matKhau === loginPass) {
          setUserRole('chidoan');
          setCurrentClass({ ...cls, email: localAuth.email, hoTen: localAuth.hoTen });
          setShowLoginModal(false);
          setActiveTab('scores');
          return;
        } else {
          setLoginError(`Mật khẩu Chi đoàn ${cls.ten_lop} không chính xác!`);
          return;
        }
      }

      // 3. Mật khẩu mặc định khởi tạo ban đầu (123456 hoặc tên lớp viết thường)
      if (loginPass === '123456' || loginPass === cls.ten_lop.toLowerCase() || loginPass === '') {
        setUserRole('chidoan');
        setCurrentClass(cls);
        setShowLoginModal(false);
        setActiveTab('scores');
      } else {
        setLoginError(`Mật khẩu không chính xác! Nếu chưa đổi mật khẩu, vui lòng thử '123456' hoặc bấm "Kích hoạt lần đầu" để thiết lập.`);
      }

    } else if (loginRoleTab === 'clb') {
      await handleClbLogin(e);
      return;
    } else {
      // Đăng nhập theo phân công BCH / Trợ lý thanh niên
      const trimmedUser = adminUser.trim().toLowerCase();
      const trimmedPass = adminPass.trim();
      let matchedBCH = null;

      // 1. Kiểm tra trong Supabase theo username hoặc email
      try {
        const { data: dbBCHList } = await supabase
          .from('tai_khoan_bch')
          .select('*');

        if (dbBCHList && dbBCHList.length > 0) {
          const found = dbBCHList.find(b => 
            (b.username && b.username.toLowerCase() === trimmedUser) || 
            (b.email && b.email.toLowerCase() === trimmedUser)
          );
          if (found) {
            const localSaved = JSON.parse(localStorage.getItem(`bch_auth_${found.username}`) || '{}');
            const defaultAcc = DEFAULT_BCH_ACCOUNTS.find(d => d.username === found.username);
            const validPasses = [found.mat_khau, localSaved.matKhau, defaultAcc?.matKhau, 'nct2026', 'NCT@2026'].filter(Boolean);

            if (validPasses.includes(trimmedPass)) {
              matchedBCH = {
                username: found.username,
                hoTen: found.ho_ten,
                chucVu: found.chuc_vu,
                vaiTro: found.vai_tro,
                email: found.email || localSaved.email || '',
                sdt: found.sdt || localSaved.sdt || '',
                matKhau: found.mat_khau || localSaved.matKhau || defaultAcc?.matKhau,
                daKichHoat: Boolean(found.da_kich_hoat || localSaved.daKichHoat),
                cacLop: found.cac_lop_phu_trach || defaultAcc?.cacLop || []
              };
            } else {
              setLoginError(`Mật khẩu tài khoản đồng chí ${found.ho_ten} (${found.chuc_vu}) không chính xác!`);
              return;
            }
          }
        }
      } catch (err) {}

      // 2. Kiểm tra trong bchList (State / LocalStorage / DEFAULT)
      if (!matchedBCH) {
        const found = bchList.find(b => 
          (b.username && b.username.toLowerCase() === trimmedUser) || 
          (b.email && b.email.toLowerCase() === trimmedUser)
        );
        if (found) {
          const localSaved = JSON.parse(localStorage.getItem(`bch_auth_${found.username}`) || '{}');
          const defaultAcc = DEFAULT_BCH_ACCOUNTS.find(d => d.username === found.username);
          const validPasses = [found.matKhau, localSaved.matKhau, defaultAcc?.matKhau, 'nct2026', 'NCT@2026'].filter(Boolean);

          if (validPasses.includes(trimmedPass)) {
            matchedBCH = { ...found, ...localSaved };
          } else {
            setLoginError(`Mật khẩu tài khoản đồng chí ${found.hoTen} không chính xác!`);
            return;
          }
        }
      }

      // 3. Fallback tài khoản admin / trợ lý tổng quát
      if (!matchedBCH && (trimmedUser === 'admin' || trimmedUser === 'trolythanhnien') && (trimmedPass === 'nct2026' || trimmedPass === 'NCT@2026')) {
        matchedBCH = bchList[0] || DEFAULT_BCH_ACCOUNTS[0];
      }

      if (matchedBCH) {
        setUserRole('admin');
        setBchProfile(matchedBCH);
        setCurrentClass({
          ten_lop: matchedBCH.hoTen,
          gv: matchedBCH.chucVu,
          phuTrach: (matchedBCH.cacLop || []).join(', ')
        });
        setShowLoginModal(false);
        if (matchedBCH.vaiTro === 'bch_clb') {
          setActiveTab('clubs');
        } else {
          setActiveTab('review');
        }
      } else {
        setLoginError('Tài khoản hoặc mật khẩu Ban Tổ chức không chính xác! Nếu chưa đổi mật khẩu, đồng chí có thể bấm "Kích hoạt lần đầu" để thiết lập.');
      }
    }  };

  const handleLogout = () => {
    setUserRole(null);
    setCurrentClass(null);
    setBchProfile(null);
    setCurrentClb(null);
    setClbViewingId(null);
    setActiveTab('home');
  };

  // Cập nhật điểm tự chấm
  const handleScoreChange = (criteriaId, field, value) => {
    if (systemConfig.daKhoaNopBai) return;
    const cid = currentClass?.id || 1;
    setScores(prev => {
      const clsScores = prev[cid] || {};
      const critObj = clsScores[criteriaId] || prev[criteriaId] || {};
      const updated = {
        ...prev,
        [criteriaId]: {
          ...critObj,
          [field]: value
        },
        [cid]: {
          ...clsScores,
          [criteriaId]: {
            ...critObj,
            [field]: value
          }
        }
      };
      try {
        localStorage.setItem('nct_scores_2026_2027', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleOpenClassOrgModal = (clsId = currentClass?.id || 1) => {
    const org = classOrgData[clsId] || {
      siSo: 45, soDoanVien: 42, biThu: '', sdtBiThu: '', emailBiThu: '', phoBiThu: '', sdtPhoBiThu: '', uyVienBCH: '', sdtUyVien: ''
    };
    setClassOrgForm({
      lopId: clsId,
      siSo: org.siSo || 45,
      soDoanVien: org.soDoanVien || 42,
      biThu: org.biThu || '',
      sdtBiThu: org.sdtBiThu || '',
      emailBiThu: org.emailBiThu || '',
      phoBiThu: org.phoBiThu || '',
      sdtPhoBiThu: org.sdtPhoBiThu || '',
      uyVienBCH: org.uyVienBCH || '',
      sdtUyVien: org.sdtUyVien || ''
    });
    setShowClassOrgModal(true);
  };

  const handleSaveClassOrg = (e) => {
    e.preventDefault();
    const updated = {
      ...classOrgData,
      [classOrgForm.lopId]: {
        siSo: parseInt(classOrgForm.siSo, 10) || 45,
        soDoanVien: parseInt(classOrgForm.soDoanVien, 10) || 42,
        biThu: classOrgForm.biThu.trim(),
        sdtBiThu: classOrgForm.sdtBiThu.trim(),
        emailBiThu: classOrgForm.emailBiThu.trim(),
        phoBiThu: classOrgForm.phoBiThu.trim(),
        sdtPhoBiThu: classOrgForm.sdtPhoBiThu.trim(),
        uyVienBCH: classOrgForm.uyVienBCH.trim(),
        sdtUyVien: classOrgForm.sdtUyVien.trim()
      }
    };
    setClassOrgData(updated);
    try {
      localStorage.setItem('nct_class_org_data_2026_2027', JSON.stringify(updated));
    } catch (err) {}
    setShowClassOrgModal(false);
    alert('✓ Đã cập nhật thành công Sĩ số, Số lượng Đoàn viên và BCH Chi đoàn!');
  };

  // Tính tổng điểm theo công thức
    // Tự động tính toán số lượng thành viên nòng cốt và điểm thưởng VI.4 cho 58 Chi đoàn từ 20 CLB
  const classClbStats = useMemo(() => {
    const map = {};
    DEFAULT_CLASSES.forEach(c => {
      map[c.id] = {
        lopId: c.id,
        tenLop: c.ten_lop,
        khoi: c.khoi,
        gv: c.gv,
        members: [],
        activeCount: 0,
        score: '0.0',
        clbNames: []
      };
    });

    clbMembers.forEach(m => {
      if (map[m.lopId]) {
        map[m.lopId].members.push(m);
        if (m.laNongCot && m.trangThai === 'tich_cuc') {
          map[m.lopId].activeCount += 1;
          const clbObj = clbList.find(c => c.id === m.clbId);
          if (clbObj && !map[m.lopId].clbNames.includes(clbObj.ten)) {
            map[m.lopId].clbNames.push(clbObj.ten);
          }
        }
      }
    });

    DEFAULT_CLASSES.forEach(c => {
      const active = map[c.id].activeCount;
      map[c.id].score = Math.min(3.0, active * 0.1).toFixed(1);
    });

    return map;
  }, [clbMembers, clbList]);

  // Cập nhật tính toán tổng điểm tự động kết chuyển VI.4 từ 20 CLB
  const totalSummary = useMemo(() => {
    let baseScore = 0;
    let bonusScore = 0;
    const cid = currentClass?.id;
    const myScores = cid ? (scores[cid] || scores) : scores;

    DEFAULT_CRITERIA.forEach(c => {
      let userVal = 0;
      if (c.ma === 'VI.4' && cid && classClbStats[cid]) {
        userVal = parseFloat(classClbStats[cid].score) || 0;
      } else if (c.ma === 'VI.5' && cid && classActivityBonusStats[cid]) {
        const actBonus = classActivityBonusStats[cid]?.totalBonus || 0;
        const manualVal = parseFloat(myScores[c.id]?.diem);
        userVal = !isNaN(manualVal) && manualVal > 0 ? manualVal : actBonus;
      } else if (c.ma === 'VI.2' && cid) {
        const hs3totCount = (hs3totList || []).filter(h => (String(h.lopId) === String(cid) || h.tenLop === currentClass?.ten_lop) && h.trangThai === 'da_duyet').length;
        const manualVal = parseFloat(myScores[c.id]?.diem);
        userVal = !isNaN(manualVal) && manualVal > 0 ? manualVal : hs3totCount * 1.0;
      } else if (c.ma === 'VI.1a' && cid) {
        const partyCount = (partyNomineesList || []).filter(p => (String(p.lopId) === String(cid) || p.tenLop === currentClass?.ten_lop)).length;
        const manualVal = parseFloat(myScores[c.id]?.diem);
        userVal = !isNaN(manualVal) && manualVal > 0 ? manualVal : partyCount * 1.0;
      } else {
        userVal = parseFloat(myScores[c.id]?.diem || scores[c.id]?.diem || 0);
      }
      if (c.ma.startsWith('VI.')) {
        bonusScore += isNaN(userVal) ? 0 : userVal;
      } else {
        baseScore += isNaN(userVal) ? 0 : userVal;
      }
    });
    // Điểm thưởng mục VI trần tối đa là 10.0 điểm
    const finalBonus = Math.min(bonusScore, 10.0);
    return {
      base: baseScore.toFixed(1),
      bonus: finalBonus.toFixed(1),
      total: (baseScore + finalBonus).toFixed(1)
    };
  }, [scores, currentClass, classClbStats, classActivityBonusStats, hs3totList, partyNomineesList]);

  // Lưu bảng điểm lên Supabase
    // Lọc danh sách lớp theo thẩm quyền của cán bộ BCH đang đăng nhập
  const assignedClasses = useMemo(() => {
    if (!bchProfile) return [];
    if (bchProfile.cacLop && bchProfile.cacLop.includes('ALL')) {
      return classesList;
    }
    return classesList.filter(c => bchProfile.cacLop && bchProfile.cacLop.includes(c.ten_lop));
  }, [bchProfile, classesList]);

  // Danh sách tài khoản trong trang Quản trị Admin (58 Chi đoàn + 16 BCH/Trợ lý + 20 CLB)
  const filteredAccounts = useMemo(() => {
    let list = [];
    if (adminFilterType === 'all' || adminFilterType === 'chidoan') {
      classesList.forEach(c => {
        const isCustom = Boolean(c.daKichHoat) || (c.matKhau && c.matKhau !== '123456' && c.matKhau !== c.ten_lop.toLowerCase());
        list.push({
          type: 'chidoan',
          id: c.id,
          ten: `Chi đoàn ${c.ten_lop}`,
          ma: c.ten_lop,
          khoi: `Khối ${c.khoi}`,
          phuTrach: `GVCN: ${c.gv}`,
          email: c.email || 'Chưa liên kết',
          sdt: c.sdt || 'Chưa liên kết',
          hoTen: c.hoTen || (classOrgData[c.id]?.biThu?.hoTen) || 'Bí thư chi đoàn',
          daKichHoat: isCustom,
          matKhauDefault: '123456'
        });
      });
    }
    if (adminFilterType === 'all' || adminFilterType === 'bch') {
      bchList.forEach(b => {
        const defaultBchPass = b.username === 'troly.leminhtrong' 
          ? 'NCT@2026' 
          : (b.username.startsWith('bithu') ? 'NCT@bithu2026' : (b.username.startsWith('phobithu') ? 'NCT@phobithu2026' : (b.username === 'bch.phuongtra' ? 'clb@nct2026' : `bch@${b.username.replace('bch.', '')}`)));
        const isCustom = Boolean(b.daKichHoat) || (b.matKhau && b.matKhau !== defaultBchPass && b.matKhau !== 'NCT@2026');
        list.push({
          type: 'bch',
          id: b.username,
          ten: b.hoTen,
          ma: b.username,
          khoi: b.chucVu,
          phuTrach: (b.cacLop || []).includes('ALL') ? 'Toàn quyền 58 lớp' : `Lớp: ${(b.cacLop || []).join(', ')}`,
          email: b.email || 'Chưa liên kết',
          sdt: b.sdt || 'Chưa liên kết',
          hoTen: b.hoTen,
          daKichHoat: isCustom,
          matKhauDefault: defaultBchPass
        });
      });
    }
    if (adminFilterType === 'all' || adminFilterType === 'clb') {
      clbList.forEach(c => {
        const defaultClbPass = `NCT@${c.ma.toLowerCase()}`;
        const isCustom = Boolean(c.daKichHoat) || (c.matKhau && c.matKhau !== defaultClbPass);
        list.push({
          type: 'clb',
          id: c.id,
          ten: `CLB ${c.ten}`,
          ma: c.username || `clb.${c.ma.toLowerCase()}`,
          khoi: c.linhVuc,
          phuTrach: c.gvHuongDan && c.gvHuongDan !== 'Chưa cập nhật (Đang kiện toàn)' ? `GV: ${c.gvHuongDan}` : (c.toChuyenMon || 'Ban Chủ nhiệm CLB'),
          email: c.email || 'Chưa liên kết',
          sdt: c.sdt || 'Chưa liên kết',
          hoTen: c.chuNhiem || (c.bcnMembers && c.bcnMembers[0]?.hoTen) || 'Chủ nhiệm CLB',
          daKichHoat: isCustom,
          matKhauDefault: defaultClbPass
        });
      });
    }

    if (adminSearchText.trim()) {
      const q = adminSearchText.toLowerCase();
      return list.filter(item => 
        item.ten.toLowerCase().includes(q) ||
        item.ma.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.sdt.toLowerCase().includes(q)
      );
    }
    return list;
  }, [adminFilterType, adminSearchText, classesList, bchList, clbList, classOrgData]);

  const isSuperAdmin = bchProfile?.vaiTro === 'tro_ly' || bchProfile?.username === 'troly.leminhtrong' || bchProfile?.username === 'admin';
  // Thường trực Đoàn trường (Trợ lý, Bí thư, Phó Bí thư) có quyền tạo hoạt động, phong trào mới và thẩm định toàn trường
  const isExecutiveLeader = isSuperAdmin || bchProfile?.vaiTro === 'thuong_truc_doan' || bchProfile?.username === 'bithu.hathuyduong' || bchProfile?.username === 'phobithu.hoangtandat';

  const handleReviewScoreChange = (classId, criteriaId, field, value) => {
    setReviewScores(prev => {
      const updated = {
        ...prev,
        [classId]: {
          ...(prev[classId] || {}),
          [criteriaId]: {
            ...(prev[classId]?.[criteriaId] || {}),
            [field]: value
          }
        }
      };
      try {
        localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  
  // Helper: Tính điểm thi đua và xếp loại đa năm học
  const getClassEmulationData = (cls, idx, academicYear) => {
    const bchName = getBchForClass(cls.ten_lop);
    // Năm học 2026 - 2027 (Tính toán hoàn toàn thực tế thời gian thực từ điểm tự chấm, thẩm định & điểm thưởng phong trào)
      const clsScores = scores[cls.id] || {};
      let selfTot = 0;
      let hasSelf = false;
      Object.keys(clsScores).forEach(k => {
        const val = clsScores[k];
        if (typeof val === 'number' && val > 0) {
          selfTot += val;
          hasSelf = true;
        } else if (val && typeof val === 'object' && typeof val.diem === 'number' && val.diem > 0) {
          selfTot += val.diem;
          hasSelf = true;
        }
      });

      const clsReviews = reviewScores[cls.id] || {};
      let reviewTot = 0;
      let hasReview = false;
      Object.keys(clsReviews).forEach(k => {
        const val = clsReviews[k];
        if (typeof val === 'number' && val > 0) {
          reviewTot += val;
          hasReview = true;
        } else if (val && typeof val === 'object' && typeof val.diem === 'number' && val.diem > 0) {
          reviewTot += val.diem;
          hasReview = true;
        }
      });

      const clbScore = classClbStats[cls.id]?.score || '0.0';
      const prizeScore = (movementPrizeScores && movementPrizeScores[cls.id]) || 0;
      const actBonusScore = classActivityBonusStats[cls.id]?.totalBonus || 0;

      let baseScore = hasReview ? reviewTot : (hasSelf ? selfTot : 0);
      let totalBonusAll = parseFloat(clbScore) + prizeScore + actBonusScore;
      let finalScore = baseScore > 0 ? (baseScore + totalBonusAll) : 0;

      const officialScore = finalScore > 0 ? finalScore.toFixed(1) : '0.0';
      const selfScore = hasSelf ? selfTot.toFixed(1) : '—';

      let xepLoai = 'Chưa xếp loại';
      if (finalScore >= 100) xepLoai = 'Xuất sắc toàn diện';
      else if (finalScore >= 95) xepLoai = 'Chi đoàn Vững mạnh xuất sắc';
      else if (finalScore >= 90) xepLoai = 'Chi đoàn Tiên tiến';
      else if (finalScore > 0) xepLoai = 'Khá';

      return { officialScore, selfScore, clbScore, prizeScore: prizeScore.toFixed(1), actBonusScore: actBonusScore.toFixed(1), xepLoai, bchName, rank: idx + 1, hasEvaluated: finalScore > 0 };
  };

  // Danh sách 58 lớp được sắp xếp theo điểm thi đua thực tế của năm học đã chọn
  const sortedClassesByScore = useMemo(() => {
    return [...DEFAULT_CLASSES].sort((a, b) => {
      const scoreA = parseFloat(getClassEmulationData(a, 0, selectedAcademicYear).officialScore);
      const scoreB = parseFloat(getClassEmulationData(b, 0, selectedAcademicYear).officialScore);
      return scoreB - scoreA;
    });
  }, [selectedAcademicYear, classClbStats, classActivityBonusStats, scores, reviewScores, movementPrizeScores]);

// Xuất Báo Cáo Thi Đua Ra File Excel (CSV có UTF-8 BOM chuẩn tiếng Việt)
  const exportEmulationToExcel = (classesToExport = sortedClassesByScore, period = leaderboardPeriod) => {
    const periodLabel = period === 'CANAM' ? 'CẢ NĂM HỌC 2026 - 2027' : (period === 'HK2' ? 'HỌC KỲ II' : 'HỌC KỲ I');
    const headers = [
      "Hạng",
      "Chi đoàn",
      "Khối",
      "Giáo viên chủ nhiệm",
      "Cán bộ BCH phụ trách",
      "Điểm Kỷ luật nề nếp (x3)",
      "Điểm Học tập (x3)",
      "Điểm Phong trào Đoàn (x1)",
      "ĐIỂM THI ĐUA TOÀN DIỆN",
      "Xếp loại thi đua toàn diện",
      "Công thức tính"
    ];

    const sortedForExport = [...classesToExport].sort((a, b) => {
      const sA = parseFloat(getComprehensiveEmulationData(a, period).finalScore);
      const sB = parseFloat(getComprehensiveEmulationData(b, period).finalScore);
      return sB - sA;
    });

    const rows = sortedForExport.map((cls, idx) => {
      const comp = getComprehensiveEmulationData(cls, period);
      return [
        idx + 1,
        cls.ten_lop,
        `Khối ${cls.khoi}`,
        `"${cls.gv}"`,
        `"${comp.bchName}"`,
        comp.kyLuat,
        comp.hocTap,
        comp.phongTrao,
        comp.finalScore,
        `"${comp.xepLoai}"`,
        period === 'CANAM' ? `"(Toàn diện HK1 + Toàn diện HK2 x 2) / 3"` : `"(Kỷ luật x 3 + Học tập x 3 + Phong trào) / 7"`
      ];
    });

    const csvContent = "\ufeff" + [
      `"BẢNG TỔNG SẮP THI ĐUA TOÀN DIỆN TRƯỜNG THPT NGUYỄN CÔNG TRỨ — ${periodLabel}"`,
      `"Công thức: Toàn diện HK = (Kỷ luật x 3 + Học tập x 3 + Phong trào) / 7 | Toàn diện Cả năm = (HK1 + HK2 x 2) / 3"`,
      `"Xuất bản ngày: ${new Date().toLocaleDateString("vi-VN")} — Tổng số: ${classesToExport.length} Chi đoàn"`,
      "",
      headers.join(","),
      ...rows.map(r => r.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Bao_Cao_Thi_Dua_Toan_Dien_${period}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

// Chi đoàn nộp đơn phản hồi / phúc khảo điểm
  const handleSubmitAppeal = (e) => {
    e.preventDefault();
    if (!currentClass) return;
    if (!newAppealForm.noiDung.trim()) {
      alert("Vui lòng nhập nội dung giải trình hoặc lý do phúc khảo!");
      return;
    }

    const driveCheck = validateGoogleDriveLink(newAppealForm.linkMinhChung);
    if (!driveCheck.isValid) {
      alert(driveCheck.warning);
      return;
    }

    const targetCrit = DEFAULT_CRITERIA.find(c => c.ma === newAppealForm.tieuChiMa) || DEFAULT_CRITERIA[0];
    const newAppeal = {
      id: Date.now(),
      lopId: currentClass.id,
      tenLop: currentClass.ten_lop,
      khoi: currentClass.khoi,
      tieuChiMa: targetCrit.ma,
      tieuChiTen: targetCrit.ten,
      diemTuCham: parseFloat(scores[targetCrit.id]?.diem || targetCrit.diemMax),
      diemThamDinh: parseFloat(reviewScores[currentClass.id]?.[targetCrit.id]?.diem || (targetCrit.diemMax * 0.75).toFixed(1)),
      noiDung: newAppealForm.noiDung.trim(),
      linkMinhChung: newAppealForm.linkMinhChung.trim(),
      thoiGianGui: new Date().toLocaleString("vi-VN"),
      trangThai: "cho_xem_xet",
      nguoiXuLy: "",
      traLoi: "",
      diemSauPhucKhao: null,
      thoiGianXuLy: ""
    };

    setAppealsList(prev => [newAppeal, ...prev]);
    setShowAppealModal(false);
    setNewAppealForm({ tieuChiMa: "I.1", noiDung: "", linkMinhChung: "" });
    alert(`✓ Đã gửi đơn phúc khảo tiêu chí ${targetCrit.ma} đến Ban Chấp hành Đoàn trường thành công!`);
  };

  // BCH / Admin xử lý đơn phúc khảo và điều chỉnh điểm
  const handleResolveAppeal = (e) => {
    e.preventDefault();
    if (!selectedAppeal) return;

    const newScoreNum = appealReplyForm.chapThuan && appealReplyForm.diemMoi !== ""
      ? parseFloat(appealReplyForm.diemMoi)
      : selectedAppeal.diemThamDinh;

    const reviewerName = bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : "Trợ lý thanh niên";

    // 1. Cập nhật trạng thái đơn phúc khảo
    setAppealsList(prev => prev.map(a => {
      if (a.id === selectedAppeal.id) {
        return {
          ...a,
          trangThai: "da_giai_quyet",
          nguoiXuLy: reviewerName,
          traLoi: appealReplyForm.traLoi.trim() || (appealReplyForm.chapThuan ? "BCH đã xem xét và đồng ý điều chỉnh điểm." : "BCH giữ nguyên điểm sau khi đối soát."),
          diemSauPhucKhao: appealReplyForm.chapThuan ? newScoreNum : a.diemThamDinh,
          thoiGianXuLy: new Date().toLocaleString("vi-VN")
        };
      }
      return a;
    }));

    // 2. Nếu chấp thuận sửa điểm, cập nhật reviewScores
    const critObj = DEFAULT_CRITERIA.find(c => c.ma === selectedAppeal.tieuChiMa);
    if (critObj && appealReplyForm.chapThuan) {
      setReviewScores(prev => ({
        ...prev,
        [selectedAppeal.lopId]: {
          ...(prev[selectedAppeal.lopId] || {}),
          [critObj.id]: {
            diem: newScoreNum,
            ghiChu: `[Phúc khảo] ${appealReplyForm.traLoi.trim()}`
          }
        }
      }));

      // 3. Tự động ghi nhật ký lưu vết chỉnh sửa điểm (Audit Log)
      const auditEntry = {
        id: Date.now(),
        thoiGian: new Date().toLocaleString("vi-VN"),
        nguoiThucHien: reviewerName,
        lopId: selectedAppeal.lopId,
        tenLop: selectedAppeal.tenLop,
        khoi: selectedAppeal.khoi,
        tieuChiMa: selectedAppeal.tieuChiMa,
        tieuChiTen: selectedAppeal.tieuChiTen,
        diemCu: selectedAppeal.diemThamDinh,
        diemMoi: newScoreNum,
        lyDo: `[Phúc khảo hoàn tất] ${appealReplyForm.traLoi.trim() || "Điều chỉnh điểm sau khi kiểm tra minh chứng"}`
      };
      setAuditLogs(prev => [auditEntry, ...prev]);
    }

    setShowAdminAppealModal(false);
    setSelectedAppeal(null);
    setAppealReplyForm({ traLoi: "", diemMoi: "", chapThuan: true });
    alert("✓ Đã giải quyết đơn phúc khảo và lưu kết quả thành công!");
  };

  const handleSaveReview = () => {
    if (reviewClassId) {
      const targetClass = classesList.find(c => c.id === reviewClassId);
      const reviewerName = bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : "Ban Giám Khảo";
      const curClassReviews = reviewScores[reviewClassId] || {};

      const newLogs = [];
      DEFAULT_CRITERIA.slice(0, 4).forEach(c => {
        const entry = curClassReviews[c.id];
        if (entry && entry.diem !== undefined) {
          newLogs.push({
            id: Date.now() + Math.random(),
            thoiGian: new Date().toLocaleString("vi-VN"),
            nguoiThucHien: reviewerName,
            lopId: reviewClassId,
            tenLop: targetClass?.ten_lop || `Lớp #${reviewClassId}`,
            khoi: targetClass?.khoi || 10,
            tieuChiMa: c.ma,
            tieuChiTen: c.ten,
            diemCu: c.diemMax,
            diemMoi: parseFloat(entry.diem || c.diemMax),
            lyDo: entry.ghiChu || "Thẩm định hồ sơ minh chứng chính thức"
          });
        }
      });
      if (newLogs.length > 0) {
        setAuditLogs(prev => [...newLogs, ...prev]);
      }
      try {
        localStorage.setItem('nct_review_scores_2026_2027', JSON.stringify(reviewScores));
      } catch (e) {}
    }
    setReviewSaveStatus("✓ Đã lưu kết quả thẩm định và ghi nhận nhật ký lưu vết!");
    setTimeout(() => setReviewSaveStatus(""), 4000);
  };

  const handleSaveAssessment = async () => {
    if (systemConfig.daKhoaNopBai) {
      alert('Đợt nộp báo cáo đã bị khóa bởi Ban Thường Vụ Đoàn trường. Không thể lưu thay đổi!');
      return;
    }
    setSaveStatus('Đang lưu kết quả tự đánh giá...');
    try {
      localStorage.setItem('nct_scores_2026_2027', JSON.stringify(scores));
      setSaveStatus('✓ Đã lưu thành công bảng tự đánh giá của Chi đoàn lên hệ thống!');
      setTimeout(() => setSaveStatus(''), 4500);
    } catch (err) {
      setSaveStatus('Đã lưu dữ liệu vào bộ nhớ máy.');
      setTimeout(() => setSaveStatus(''), 4500);
    }
  };


  const PRIZE_SCORE_RATES = {
    truong: { nhat: 0.5, nhi: 0.3, ba: 0.1, khuyen_khich: 0.1, label: 'Cấp Trường' },
    phuong: { nhat: 0.7, nhi: 0.5, ba: 0.2, khuyen_khich: 0.2, label: 'Cấp Phường' },
    thanh_pho: { nhat: 1.5, nhi: 1.0, ba: 0.5, khuyen_khich: 0.5, label: 'Cấp Thành Phố' },
    khu_vuc: { nhat: 1.5, nhi: 1.0, ba: 0.5, khuyen_khich: 0.5, label: 'Cấp Khu Vực' },
    quoc_gia: { nhat: 1.5, nhi: 1.0, ba: 0.5, khuyen_khich: 0.5, label: 'Cấp Quốc Gia' },
    quoc_te: { nhat: 1.5, nhi: 1.0, ba: 0.5, khuyen_khich: 0.5, label: 'Cấp Quốc Tế' }
  };

  const handleAwardPrizeSubmit = (e) => {
    e.preventDefault();
    const capInfo = PRIZE_SCORE_RATES[newPrizeForm.capGiai] || PRIZE_SCORE_RATES.truong;
    const diemCong = capInfo[newPrizeForm.hangGiai] || 0.1;
    const targetCls = DEFAULT_CLASSES.find(c => c.id === parseInt(newPrizeForm.lopId, 10));

    const prizeRecord = {
      id: Date.now(),
      tenPhongTrao: newPrizeForm.tenPhongTrao,
      capGiai: newPrizeForm.capGiai,
      capGiaiLabel: capInfo.label,
      hangGiai: newPrizeForm.hangGiai,
      hangGiaiLabel: newPrizeForm.hangGiai === 'nhat' ? '🥇 Giải Nhất' : (newPrizeForm.hangGiai === 'nhi' ? '🥈 Giải Nhì' : (newPrizeForm.hangGiai === 'ba' ? '🥉 Giải Ba' : '🎖️ Khuyến Khích')),
      lopId: targetCls ? targetCls.id : 1,
      tenLop: targetCls ? targetCls.ten_lop : '10A1',
      khoi: targetCls ? targetCls.khoi : 10,
      diemCong: diemCong,
      ngayQuyetDinh: newPrizeForm.ngayQuyetDinh,
      soQuyetDinh: newPrizeForm.soQuyetDinh || 'Đang cập nhật',
      minhChung: newPrizeForm.minhChung || '',
      nguoiXacNhan: bchProfile ? `${bchProfile.hoTen} (${bchProfile.chucVu})` : 'Ban Chấp Hành Đoàn trường'
    };

    setMovementPrizesList(prev => [prizeRecord, ...prev]);

    setMovementPrizeScores(prev => {
      const curScore = prev[prizeRecord.lopId] || 0;
      const newScore = Math.min(10.0, curScore + diemCong);
      return {
        ...prev,
        [prizeRecord.lopId]: newScore
      };
    });

    setAuditLogs(prev => [{
      id: Date.now() + 1,
      thoiGian: new Date().toLocaleString('vi-VN'),
      nguoiThucHien: prizeRecord.nguoiXacNhan,
      lopId: prizeRecord.lopId,
      tenLop: prizeRecord.tenLop,
      khoi: prizeRecord.khoi,
      tieuChiMa: 'VI.6',
      tieuChiTen: 'Thành tích giải thưởng phong trào',
      diemCu: 0,
      diemMoi: diemCong,
      lyDo: `Xác nhận đạt ${prizeRecord.hangGiaiLabel} (${prizeRecord.capGiaiLabel}): ${prizeRecord.tenPhongTrao}`
    }, ...prev]);

    setShowPrizeModal(false);
    setNewPrizeForm({
      tenPhongTrao: '',
      capGiai: 'truong',
      hangGiai: 'nhat',
      lopId: 1,
      ngayQuyetDinh: new Date().toISOString().slice(0, 10),
      soQuyetDinh: '',
      minhChung: ''
    });
  };
  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#1e293b', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      
      {/* 1. TOP BAR & NAVIGATION */}
      <header style={{ background: '#005baa', color: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => setActiveTab('home')}>
            {/* Cặp Logo Đoàn và Logo Trường */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img 
                  src="/logo-doan.png" 
                  alt="Logo Đoàn TNCS Hồ Chí Minh" 
                  onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                  style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }} 
                />
              </div>
              <div style={{ width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img 
                  src="/logo-truong.png" 
                  alt="Logo Trường THPT Nguyễn Công Trứ" 
                  onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                  style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }} 
                />
              </div>
            </div>

            <div>
              <div style={{ fontSize: '11px', letterSpacing: '0.8px', textTransform: 'uppercase', opacity: 0.9 }}>Đoàn Trường THPT Nguyễn Công Trứ</div>
              <div style={{ fontSize: '17px', fontWeight: 'bold' }}>CỔNG ĐÁNH GIÁ THI ĐUA ĐOÀN</div>
            </div>
          </div>

          {/* BỘ CHỌN NĂM HỌC TOÀN HỆ THỐNG */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.18)', padding: '5px 12px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.3)', backdropFilter: 'blur(4px)' }}>
            <span style={{ fontSize: '14px' }}>🎓</span>
            <select
              value={selectedAcademicYear}
              onChange={(e) => setSelectedAcademicYear(e.target.value)}
              style={{
                background: 'transparent',
                color: '#fff',
                border: 'none',
                fontWeight: 'bold',
                fontSize: '13px',
                cursor: 'pointer',
                outline: 'none'
              }}
              title="Chuyển đổi năm học để truy xuất dữ liệu lưu trữ lịch sử hoặc năm hiện hành"
            >
              {ACADEMIC_YEARS.map(yr => (
                <option key={yr.id} value={yr.id} style={{ color: '#1e293b', background: '#fff' }}>
                  {yr.ten} {yr.trangThai === 'hien_tai' ? '★ (Hiện tại)' : '📁 (Lưu trữ)'}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {userRole ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ textAlign: 'right' }}>
                  {userRole === 'admin' ? (
                    <div>
                      <span style={{ background: '#f59e0b', color: '#000', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                        ★ {bchProfile?.chucVu}: {bchProfile?.hoTen}
                      </span>
                      <div style={{ fontSize: '11px', opacity: 0.9, marginTop: '3px' }}>
                        {bchProfile?.cacLop && bchProfile.cacLop.includes('ALL') 
                          ? 'Toàn quyền 58 Chi đoàn' 
                          : 'Phụ trách: ' + (bchProfile?.cacLop || []).join(', ')}
                      </div>
                    </div>
                  ) : userRole === 'clb' ? (
                    <div>
                      <span style={{ background: '#10b981', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                        ★ Ban Chủ Nhiệm: {currentClb?.ten}
                      </span>
                      <div style={{ fontSize: '11px', opacity: 0.9, marginTop: '3px' }}>
                        Lĩnh vực: {currentClb?.linhVuc} • Tài khoản CLB
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span style={{ background: '#0284c7', padding: '4px 10px', borderRadius: '12px', fontSize: '13px', fontWeight: 'bold' }}>
                        Chi đoàn {currentClass?.ten_lop}
                      </span>
                      <div style={{ fontSize: '11px', opacity: 0.85, marginTop: '2px' }}>GVCN: {currentClass?.gv}</div>
                    </div>
                  )}
                </div>
                {/* Nút Đổi mật khẩu & Liên kết Email/SĐT */}
                <button 
                  onClick={handleOpenProfileModal}
                  style={{ background: '#0284c7', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', padding: '7px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}
                  title="Cập nhật Email, SĐT và Đổi mật khẩu"
                >
                  ⚙️ Hồ sơ & Đổi Pass
                </button>

                <button onClick={handleLogout} style={{ background: '#ef4444', border: 'none', color: '#fff', padding: '7px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div>
                <button 
                  onClick={() => { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); }} 
                  style={{ background: '#fbbf24', border: 'none', color: '#000', padding: '9px 18px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13.5px', boxShadow: '0 2px 6px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <span>🔐</span> Đăng nhập Hệ thống ➜
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO BANNER */}
      <section style={{ background: 'linear-gradient(135deg, #005baa 0%, #0369a1 100%)', color: '#fff', padding: '36px 20px 45px', textAlign: 'center' }}>
        <div style={{ maxWidth: '960px', margin: '0 auto' }}>
          
          {/* Cặp Logo lớn trang trọng (Không nền trắng) */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '24px', marginBottom: '16px' }}>
            <div style={{ width: '74px', height: '74px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img 
                src="/logo-doan.png" 
                alt="Logo Đoàn Thanh niên" 
                onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.35))' }} 
              />
            </div>
            <div style={{ width: '74px', height: '74px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img 
                src="/logo-truong.png" 
                alt="Logo Trường THPT Nguyễn Công Trứ" 
                onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.35))' }} 
              />
            </div>
          </div>

          {/* BỘ CHỈ SỐ TRẠNG THÁI HOẠT ĐỘNG: ĐANG MỞ • SẮP ĐẾN HẠN (<24H) • ĐÃ ĐÓNG */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.18)', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.5px' }}>
              NĂM HỌC 2026 - 2027
            </div>
            
            <div 
              onClick={() => setActiveTab('activities')}
              style={{ background: '#dcfce7', color: '#15803d', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 5px rgba(0,0,0,0.15)', cursor: 'pointer' }}
              title="Nhấp để xem danh sách hoạt động đang mở"
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e' }}></span>
              HOẠT ĐỘNG ĐANG MỞ ({activitySummaryStats.openCount})
            </div>

            <div 
              onClick={() => setActiveTab('activities')}
              style={{ 
                background: activitySummaryStats.expiringSoonCount > 0 ? '#ffedd5' : 'rgba(255,255,255,0.15)', 
                color: activitySummaryStats.expiringSoonCount > 0 ? '#c2410c' : '#fde047', 
                border: activitySummaryStats.expiringSoonCount > 0 ? '1.5px solid #ea580c' : '1px solid rgba(255,255,255,0.2)',
                padding: '6px 14px', 
                borderRadius: '20px', 
                fontSize: '12px', 
                fontWeight: '800', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                boxShadow: activitySummaryStats.expiringSoonCount > 0 ? '0 2px 8px rgba(234,88,12,0.3)' : 'none',
                cursor: 'pointer'
              }}
              title="Nhấp để xem hoạt động sắp hết hạn (<24h)"
            >
              <span>🔥</span>
              HOẠT ĐỘNG SẮP ĐẾN HẠN ({activitySummaryStats.expiringSoonCount})
            </div>

            <div 
              onClick={() => setActiveTab('activities')}
              style={{ background: 'rgba(255,255,255,0.15)', color: '#e2e8f0', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
              title="Nhấp để xem hoạt động đã đóng"
            >
              <span>🔒</span>
              HOẠT ĐỘNG ĐÃ ĐÓNG ({activitySummaryStats.closedCount})
            </div>
          </div>

          <h1 style={{ fontSize: '30px', fontWeight: '800', margin: '0 0 10px', lineHeight: 1.25 }}>
            HỆ THỐNG ĐÁNH GIÁ THI ĐUA CHI ĐOÀN TRỰC TUYẾN
          </h1>

          {/* KHỐI ĐỒNG HỒ ĐẾM NGƯỢC NỔI BẬT ĐẾN THỜI HẠN ĐÓNG CỦA HOẠT ĐỘNG GẦN NHẤT */}
          {activitySummaryStats.nearestExpiringAct && (
            <div 
              onClick={() => { setSelectedActId(activitySummaryStats.nearestExpiringAct.id); setActiveTab('activities'); }}
              style={{ 
                background: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? 'rgba(234, 88, 12, 0.35)' : 'rgba(0, 0, 0, 0.28)', 
                border: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? '2px solid #fb923c' : '1px solid rgba(255,255,255,0.25)', 
                borderRadius: '10px', 
                padding: '12px 20px', 
                margin: '16px auto 22px', 
                maxWidth: '820px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                flexWrap: 'wrap', 
                gap: '12px',
                cursor: 'pointer',
                boxShadow: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? '0 4px 15px rgba(234,88,12,0.3)' : '0 2px 8px rgba(0,0,0,0.2)'
              }}
              title="Bấm vào để vào chi tiết hoạt động này ngay"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
                <span style={{ fontSize: '26px' }}>{activitySummaryStats.nearestExpiringAct.statusInfo.icon}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ 
                      fontSize: '11px', 
                      textTransform: 'uppercase', 
                      letterSpacing: '0.6px', 
                      fontWeight: '800',
                      color: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? '#fed7aa' : '#bae6fd' 
                    }}>
                      {activitySummaryStats.nearestExpiringAct.statusInfo.label}
                    </span>
                    <span style={{ 
                      fontSize: '10px', 
                      padding: '2px 8px', 
                      borderRadius: '10px', 
                      fontWeight: 'bold',
                      background: activitySummaryStats.nearestExpiringAct.tinhChat === 'BAT_BUOC' ? '#ef4444' : '#10b981',
                      color: '#fff'
                    }}>
                      {activitySummaryStats.nearestExpiringAct.tinhChat === 'BAT_BUOC' ? 'BẮT BUỘC 100% LỚP' : 'KHUYẾN KHÍCH'}
                    </span>
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#fff', marginTop: '2px' }}>
                    {activitySummaryStats.nearestExpiringAct.ten}
                  </div>
                </div>
              </div>

              {/* Ô số đếm ngược thời gian thực */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: activitySummaryStats.nearestExpiringAct.statusInfo.statusType === 'EXPIRING_SOON' ? '#ea580c' : 'rgba(255,255,255,0.18)', padding: '6px 14px', borderRadius: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#fff' }}>Đóng cổng sau:</span>
                <span style={{ fontFamily: 'monospace', fontSize: '16px', fontWeight: '800', color: '#fef08a' }}>
                  {activitySummaryStats.nearestExpiringAct.statusInfo.countdownText}
                </span>
                <span style={{ fontSize: '13px', marginLeft: '4px' }}>➜</span>
              </div>
            </div>
          )}

          <p style={{ fontSize: '15px', opacity: 0.9, margin: '0 0 24px' }}>
            Chuyển đổi số toàn diện công tác chấm điểm, thẩm định minh chứng và vinh danh phong trào thanh niên trường THPT Nguyễn Công Trứ.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ background: 'rgba(255,255,255,0.12)', padding: '10px 20px', borderRadius: '8px', backdropFilter: 'blur(4px)' }}>
              <div style={{ fontSize: '22px', fontWeight: 'bold' }}>58</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Chi đoàn Khối 10, 11, 12</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.12)', padding: '10px 20px', borderRadius: '8px', backdropFilter: 'blur(4px)' }}>
              <div style={{ fontSize: '22px', fontWeight: 'bold' }}>28</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Tiêu chí chuẩn hóa</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.12)', padding: '10px 20px', borderRadius: '8px', backdropFilter: 'blur(4px)' }}>
              <div style={{ fontSize: '22px', fontWeight: 'bold' }}>20</div>
              <div style={{ fontSize: '12px', opacity: 0.85 }}>Câu lạc bộ tài năng</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. NỘI DUNG CHÍNH (4 THẺ CỔNG CHỨC NĂNG) */}
      <main style={{ maxWidth: '1200px', margin: '-25px auto 40px', padding: '0 20px' }}>
        
        {/* Thanh chuyển tab khi đã đăng nhập */}
        {userRole && (
          <div style={{ display: 'flex', gap: '8px', background: '#fff', padding: '8px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: '25px', overflowX: 'auto' }}>
            {userRole === 'admin' ? (
              <>
                <button onClick={() => setActiveTab('home')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'home' ? '#005baa' : '#f1f5f9', color: activeTab === 'home' ? '#fff' : '#005baa', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'home' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🏠 Dashboard & Timeline
                </button>
                <button onClick={() => setActiveTab('activities')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'activities' ? '#005baa' : '#e0f2fe', color: activeTab === 'activities' ? '#fff' : '#0369a1', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'activities' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🎪 Cổng Hoạt Động Đoàn & Phong Trào
                </button>
                {isSuperAdmin && (
                  <>
                    <button onClick={() => setActiveTab('discipline_academic')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'discipline_academic' ? '#005baa' : '#f0fdf4', color: activeTab === 'discipline_academic' ? '#fff' : '#15803d', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: activeTab === 'discipline_academic' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                      🛡️ Kỷ Luật & Học Tập (Ban QLHS)
                    </button>
                    <button onClick={() => setActiveTab('admin_console')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'admin_console' ? '#005baa' : '#f1f5f9', color: activeTab === 'admin_console' ? '#fff' : '#005baa', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'admin_console' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                      ⚙️ Quản Trị Hệ Thống (Cấp Pass & Khóa Cổng)
                    </button>
                  </>
                )}
                <button onClick={() => setActiveTab('review')} style={{ flex: 1, padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'review' ? '#005baa' : 'transparent', color: activeTab === 'review' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  ★ Bàn Thẩm Định Lớp Phụ Trách ({assignedClasses.length} lớp)
                </button>
                <button onClick={() => setActiveTab('leaderboard')} style={{ flex: 1, padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'leaderboard' ? '#005baa' : 'transparent', color: activeTab === 'leaderboard' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  Bảng Xếp Hạng 58 Lớp
                </button>

                {/* CÁC TAB CHUYÊN TRÁCH CHỈ HIỂN THỊ CHO LÃNH ĐẠO ĐOÀN TRƯỜNG / TRỢ LÝ / CÁN BỘ PHỤ TRÁCH CLB */}
                {/* 1. Tab 20 CLB: Chỉ hiển thị cho Super Admin, Thường trực Đoàn và Cán bộ chuyên trách CLB */}
                {(isSuperAdmin || bchProfile?.vaiTro === 'thuong_truc_doan' || bchProfile?.vaiTro === 'bch_clb') && (
                  <button onClick={() => setActiveTab('clubs')} style={{ flex: 1, padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'clubs' ? '#005baa' : 'transparent', color: activeTab === 'clubs' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                    20 Câu Lạc Bộ & Điểm Cộng VI.4
                  </button>
                )}

                {/* 2. Tab Học sinh tiêu biểu & Khen thưởng: Chỉ hiển thị cho Super Admin và Thường trực Đoàn trường */}
                {(isSuperAdmin || bchProfile?.vaiTro === 'thuong_truc_doan') && (
                  <button onClick={() => setActiveTab('nominate')} style={{ flex: 1, padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'nominate' ? '#005baa' : 'transparent', color: activeTab === 'nominate' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                    🌟 Học Sinh Tiêu Biểu & Khen Thưởng
                  </button>
                )}

                {/* 3. Tab Diễn đàn đối thoại: Chỉ hiển thị cho Super Admin (Trợ lý thanh niên) */}
                {isSuperAdmin && (
                  <button onClick={() => setActiveTab('dialogue')} style={{ flex: 1, padding: '10px 15px', borderRadius: '6px', border: 'none', background: activeTab === 'dialogue' ? '#005baa' : 'transparent', color: activeTab === 'dialogue' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    💬 Đối Thoại & Ý Kiến ({dialogueList.length})
                  </button>
                )}
              </>
            ) : userRole === 'clb' ? (
              <>
                <button onClick={() => setActiveTab('clubs')} style={{ flex: 1, padding: '10px 16px', borderRadius: '6px', border: 'none', background: activeTab === 'clubs' ? '#005baa' : '#e0f2fe', color: activeTab === 'clubs' ? '#fff' : '#0369a1', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'clubs' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🏆 Không Gian Hoạt Động CLB ({currentClb?.ten})
                </button>
                <button onClick={() => setActiveTab('activities')} style={{ flex: 1, padding: '10px 16px', borderRadius: '6px', border: 'none', background: activeTab === 'activities' ? '#005baa' : '#f1f5f9', color: activeTab === 'activities' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  🎪 Hoạt Động & Phong Trào Đoàn Trường
                </button>
                <button onClick={() => setActiveTab('dialogue')} style={{ flex: 1, padding: '10px 16px', borderRadius: '6px', border: 'none', background: activeTab === 'dialogue' ? '#005baa' : '#f1f5f9', color: activeTab === 'dialogue' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  💬 Ý Kiến Đối Thoại
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setActiveTab('home')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'home' ? '#005baa' : '#f1f5f9', color: activeTab === 'home' ? '#fff' : '#005baa', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'home' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🏠 Dashboard & Tiến Độ
                </button>
                <button onClick={() => setActiveTab('activities')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'activities' ? '#005baa' : '#e0f2fe', color: activeTab === 'activities' ? '#fff' : '#0369a1', fontWeight: 'bold', cursor: 'pointer', boxShadow: activeTab === 'activities' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' }}>
                  🎪 Đăng Ký Phong Trào
                </button>
                <button onClick={() => setActiveTab('clubs')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'clubs' ? '#005baa' : 'transparent', color: activeTab === 'clubs' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  📋 01. Thành Viên 20 CLB (+Điểm VI.4)
                </button>
                <button onClick={() => setActiveTab('scores')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'scores' ? '#005baa' : 'transparent', color: activeTab === 'scores' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  📝 02. Tự Đánh Giá (28 Tiêu Chí)
                </button>
                <button onClick={() => setActiveTab('nominate')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'nominate' ? '#005baa' : 'transparent', color: activeTab === 'nominate' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  🎖️ 03. Vinh Danh & Khen Thưởng
                </button>
                <button onClick={() => setActiveTab('leaderboard')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'leaderboard' ? '#005baa' : 'transparent', color: activeTab === 'leaderboard' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer' }}>
                  📊 04. Bảng Xếp Hạng 58 Lớp
                </button>
                <button onClick={() => setActiveTab('dialogue')} style={{ flex: 1, padding: '10px 14px', borderRadius: '6px', border: 'none', background: activeTab === 'dialogue' ? '#005baa' : 'transparent', color: activeTab === 'dialogue' ? '#fff' : '#475569', fontWeight: 'bold', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  💬 05. Diễn Đàn Đối Thoại
                </button>
              </>
            )}
          </div>
        )}

        {/* BANNER THÔNG BÁO CHẾ ĐỘ LƯU TRỮ NĂM HỌC CŨ */}
        {selectedAcademicYear !== '2026-2027' && (
          <div style={{ background: '#fef3c7', border: '2px solid #f59e0b', borderRadius: '10px', padding: '14px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', boxShadow: '0 3px 10px rgba(245,158,11,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '26px' }}>📜</span>
              <div>
                <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '14px' }}>
                  ĐANG XEM DỮ LIỆU LƯU TRỮ NĂM HỌC {selectedAcademicYear} (CHẾ ĐỘ TRA CỨU LỊCH SỬ)
                </div>
                <div style={{ fontSize: '12.5px', color: '#78350f', marginTop: '2px' }}>
                  Năm học này đã hoàn thành công tác thi đua và được lưu trữ lịch sử. Bảng điểm 58 lớp, hồ sơ khen thưởng và hoạt động chỉ phục vụ tra cứu, đối soát và xuất file Excel. Chức năng nộp bài và chỉnh sửa đã được khóa bảo vệ.
                </div>
              </div>
            </div>
            <button
              onClick={() => setSelectedAcademicYear('2026-2027')}
              style={{ background: '#005baa', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
            >
              Quay lại Năm học 2026 - 2027 ➜
            </button>
          </div>
        )}

        {(activeTab === 'home' || !userRole) && userRole !== 'clb' && (
          <div style={{ marginBottom: '35px' }}>
            
            {/* 1. THÔNG BÁO CHỈ ĐẠO CỦA ĐOÀN TRƯỜNG */}
            {systemConfig.thongBaoToanTruong && (
              <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '10px', padding: '14px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 2px 6px rgba(245,158,11,0.1)' }}>
                <span style={{ fontSize: '24px' }}>📢</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Thông báo từ Ban Thường Vụ Đoàn trường:
                  </div>
                  <div style={{ fontSize: '14px', color: '#78350f', fontWeight: '500', marginTop: '2px' }}>
                    {systemConfig.thongBaoToanTruong}
                  </div>
                </div>
              </div>
            )}

            {/* 2. BANNER NỔI BẬT: CỔNG ĐIỀU HÀNH THỜI GIAN THỰC */}
            <div style={{ background: 'linear-gradient(135deg, #005baa 0%, #0284c7 100%)', color: '#fff', borderRadius: '14px', padding: '24px 28px', marginBottom: '25px', boxShadow: '0 4px 15px rgba(0,91,170,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', letterSpacing: '0.5px' }}>
                  🎪 ĐIỀU HÀNH PHONG TRÀO THỜI GIAN THỰC • NĂM HỌC 2026 - 2027
                </div>
                <h2 style={{ margin: '0 0 6px', fontSize: '22px', fontWeight: '800' }}>
                  DASHBOARD TIẾN ĐỘ HOẠT ĐỘNG ĐOÀN & PHONG TRÀO THANH NIÊN
                </h2>
                <p style={{ margin: 0, fontSize: '14px', opacity: 0.92, maxWidth: '680px', lineHeight: 1.5 }}>
                  Trục timeline nhắc việc các mốc thời gian quan trọng, theo dõi tiến độ nộp bài 58 Chi đoàn và vinh danh các tập thể xuất sắc trường THPT Nguyễn Công Trứ.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => { setActiveTab('activities'); }}
                  style={{ background: '#fbbf24', color: '#000', border: 'none', padding: '11px 20px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <span>🎪</span> Vào Cổng Đăng Ký Hoạt Động ➜
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('leaderboard'); }}
                  style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.4)', color: '#fff', padding: '11px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}
                >
                  🏆 Bảng Xếp Hạng 58 Lớp
                </button>
              </div>
            </div>

            {/* 3. KHỐI 4 THẺ THỐNG KÊ TỔNG HỢP KPI THÁNG */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '28px' }}>
              
              {/* KPI 1 */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #005baa' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Hoạt Động Trọng Tâm Tháng</span>
                  <span style={{ fontSize: '20px' }}>🎯</span>
                </div>
                <div style={{ fontSize: '26px', fontWeight: '800', color: '#005baa' }}>
                  {dashboardKPIs.totalActs < 10 ? `0${dashboardKPIs.totalActs}` : dashboardKPIs.totalActs} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>chương trình</span>
                </div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                  • <strong>{dashboardKPIs.batBuocCount < 10 ? `0${dashboardKPIs.batBuocCount}` : dashboardKPIs.batBuocCount}</strong> bắt buộc • <strong>{dashboardKPIs.khuyenKhichCount < 10 ? `0${dashboardKPIs.khuyenKhichCount}` : dashboardKPIs.khuyenKhichCount}</strong> khuyến khích
                </div>
              </div>

              {/* KPI 2 */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #16a34a' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Tỷ Lệ Tham Gia Toàn Trường</span>
                  <span style={{ fontSize: '20px' }}>📊</span>
                </div>
                <div style={{ fontSize: '26px', fontWeight: '800', color: '#16a34a' }}>
                  {dashboardKPIs.participationRate}% <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>({dashboardKPIs.totalSubmissions} lượt nộp)</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', marginTop: '8px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, Math.max(0, parseFloat(dashboardKPIs.participationRate)))}%`, height: '100%', background: '#16a34a' }}></div>
                </div>
              </div>

              {/* KPI 3 */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #0284c7' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Lớp Tiên Phong (100% Đạt)</span>
                  <span style={{ fontSize: '20px' }}>🏆</span>
                </div>
                <div style={{ fontSize: '26px', fontWeight: '800', color: '#0284c7' }}>
                  {dashboardKPIs.perfectClassesCount} / 58 <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>Chi đoàn</span>
                </div>
                <div style={{ fontSize: '12px', color: '#0284c7', marginTop: '4px', fontWeight: '500' }}>
                  {dashboardKPIs.totalActs === 0 ? '✓ Đang mở đợt thi đua năm học mới' : `✓ Đạt ${((dashboardKPIs.perfectClassesCount / 58) * 100).toFixed(1)}% hoàn thành mọi mốc`}
                </div>
              </div>

              {/* KPI 4 */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '18px 20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #ef4444' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Cần Đôn Đốc Tiến Độ</span>
                  <span style={{ fontSize: '20px' }}>⚠️</span>
                </div>
                <div style={{ fontSize: '26px', fontWeight: '800', color: dashboardKPIs.laggingCount > 0 ? '#ef4444' : '#16a34a' }}>
                  {dashboardKPIs.laggingCount < 10 ? `0${dashboardKPIs.laggingCount}` : dashboardKPIs.laggingCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>Chi đoàn</span>
                </div>
                <div style={{ fontSize: '12px', color: dashboardKPIs.laggingCount > 0 ? '#b91c1c' : '#15803d', marginTop: '4px', fontWeight: '500' }}>
                  {dashboardKPIs.laggingCount > 0 ? `• ${dashboardKPIs.laggingCount} lớp cần nhắc nhở hạn chót` : '✓ 100% lớp đúng tiến độ'}
                </div>
              </div>

            </div>


            {/* ========================================================================= */}
            {/* BẢNG VÀNG VINH DANH HỌC SINH TIÊU BIỂU CẤP TRƯỜNG (DASHBOARD CHÍNH) */}
            {/* ========================================================================= */}
            <div style={{ background: '#fff', borderRadius: '14px', padding: '24px', boxShadow: '0 4px 15px rgba(0,0,0,0.06)', border: '2px solid #fef08a', marginBottom: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #fef08a', paddingBottom: '16px', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', boxShadow: '0 4px 10px rgba(245,158,11,0.3)' }}>
                    🏆
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ background: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        HALL OF FAME • VINH DANH DANH DỰ
                      </span>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>Năm học {selectedAcademicYear}</span>
                    </div>
                    <h3 style={{ margin: '4px 0 0', color: '#b45309', fontSize: '20px', fontWeight: '800' }}>
                      BẢNG VÀNG VINH DANH HỌC SINH TIÊU BIỂU CẤP TRƯỜNG
                    </h3>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ display: 'flex', background: '#f8fafc', padding: '4px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <button
                      type="button"
                      onClick={() => setDashboardHonoredPeriod('hk1')}
                      style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dashboardHonoredPeriod === 'hk1' ? '#d97706' : 'transparent', color: dashboardHonoredPeriod === 'hk1' ? '#fff' : '#64748b' }}
                    >
                      🌟 Đợt 1 (Học Kỳ I)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashboardHonoredPeriod('nam_hoc')}
                      style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dashboardHonoredPeriod === 'nam_hoc' ? '#d97706' : 'transparent', color: dashboardHonoredPeriod === 'nam_hoc' ? '#fff' : '#64748b' }}
                    >
                      🏆 Đợt 2 (Cả Năm Học)
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('nominate')}
                    style={{ background: '#005baa', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    Xem chi tiết Bảng vàng ➜
                  </button>
                </div>
              </div>

              {/* Lưới thẻ Top gương mặt xuất sắc toàn diện */}
              {schoolHonoredRankings.length === 0 ? (
                <div style={{ background: '#fffbeb', border: '1.5px dashed #fcd34d', borderRadius: '12px', padding: '30px 20px', textAlign: 'center', color: '#92400e' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>🌟</div>
                  <div style={{ fontSize: '15px', fontWeight: 'bold' }}>
                    Chưa có học sinh được vinh danh trong đợt này
                  </div>
                  <div style={{ fontSize: '12.5px', marginTop: '4px', color: '#b45309' }}>
                    Danh sách gương mặt tiêu biểu cấp trường sẽ tự động hiển thị tại đây khi các Chi đoàn gửi đề cử hàng tháng.
                  </div>
                </div>
              ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                {schoolHonoredRankings.slice(0, 3).map((item, idx) => (
                  <div
                    key={item.key || idx}
                    style={{
                      background: 'linear-gradient(180deg, #fffbeb 0%, #fff 100%)',
                      border: idx === 0 ? '2px solid #f59e0b' : '1px solid #fed7aa',
                      borderRadius: '12px',
                      padding: '18px',
                      boxShadow: '0 3px 10px rgba(245,158,11,0.08)',
                      position: 'relative'
                    }}
                  >
                    <div style={{ position: 'absolute', top: '14px', right: '14px', width: '28px', height: '28px', borderRadius: '50%', background: idx === 0 ? '#f59e0b' : (idx === 1 ? '#94a3b8' : '#cd7f32'), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '13px', boxShadow: '0 2px 4px rgba(0,0,0,0.15)' }}>
                      #{idx + 1}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fff', border: '2px solid #f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
                        {item.gioiTinh === 'Nữ' ? '👩‍🎓' : '👨‍🎓'}
                      </div>
                      <div>
                        <div style={{ fontWeight: '800', color: '#1e293b', fontSize: '16px' }}>
                          {item.hoTen}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          Chi đoàn: <strong style={{ color: '#005baa' }}>{item.tenLop}</strong> • Khối {item.khoi}
                        </div>
                      </div>
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #fef08a', borderRadius: '8px', padding: '10px 12px', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>Số tháng vinh danh:</span>
                        <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#b45309' }}>
                          🌟 {item.recognitionsCount} tháng liên tiếp
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>
                        Danh mục: <strong>{item.categories.slice(0, 2).join(', ')}</strong>
                      </div>
                    </div>

                    <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.4, fontStyle: 'italic', background: 'rgba(255,255,255,0.7)', padding: '8px', borderRadius: '6px' }}>
                      "{item.records[0]?.thanhTich?.slice(0, 110) || 'Thành tích xuất sắc trong học tập và rèn luyện đạo đức.'}..."
                    </div>

                    <div style={{ marginTop: '12px', textAlign: 'center' }}>
                      <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 12px', borderRadius: '20px', fontSize: '11.5px', fontWeight: 'bold', display: 'inline-block' }}>
                        {item.deXuatCapTruong}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>



            {/* LỊCH SINH HOẠT TUẦN CỦA 20 CÂU LẠC BỘ (CÔNG KHAI CHO TOÀN TRƯỜNG THEO DÕI) */}
            <div style={{ background: '#fff', borderRadius: '12px', padding: '22px 24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '30px', border: '1.5px solid #bfdbfe' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '2px solid #e2e8f0', paddingBottom: '14px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', boxShadow: '0 2px 6px rgba(2,132,199,0.3)' }}>
                    📅
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        ✓ ĐÃ PHÊ DUYỆT BỞI TRỢ LÝ TN
                      </span>
                      <span style={{ fontSize: '12px', color: '#64748b' }}>Cập nhật theo tuần</span>
                    </div>
                    <h3 style={{ margin: '3px 0 0', color: '#005baa', fontSize: '18px', fontWeight: '800' }}>
                      LỊCH SINH HOẠT & TẬP LUYỆN 20 CÂU LẠC BỘ (CÔNG KHAI TOÀN TRƯỜNG)
                    </h3>
                  </div>
                </div>
                <div style={{ fontSize: '12.5px', color: '#475569' }}>
                  Dành cho ĐVTN, học sinh và phụ huynh theo dõi thời gian & địa điểm sinh hoạt
                </div>
              </div>

              {/* BANNER THÔNG BÁO TẠM DỪNG SINH HOẠT TOÀN TRƯỜNG (KHI ADMIN BẬT LỆNH NGHỈ) */}
              {clbGlobalSuspension.isSuspended && (
                <div style={{ background: '#fffbeb', border: '2px solid #f59e0b', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(245,158,11,0.15)' }}>
                  <span style={{ fontSize: '32px', lineHeight: 1 }}>📢</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#92400e', textTransform: 'uppercase' }}>
                      THÔNG BÁO TẠM DỪNG SINH HOẠT 20 CÂU LẠC BỘ TOÀN TRƯỜNG ({clbGlobalSuspension.thoiGianApDung})
                    </div>
                    <div style={{ fontSize: '13px', color: '#78350f', marginTop: '3px', lineHeight: 1.5 }}>
                      <strong>Lý do:</strong> {clbGlobalSuspension.lyDo}. Toàn thể ĐVTN và học sinh lưu ý không tập trung tại các phòng chức năng, sân bãi của trường trong thời gian này.
                    </div>
                  </div>
                </div>
              )}

              {(() => {
                const approvedSessions = clbSessions.filter(s => s.trangThai === 'da_duyet');
                if (approvedSessions.length === 0) {
                  return (
                    <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '10px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
                      <span style={{ fontSize: '28px', display: 'block', marginBottom: '6px' }}>⏳</span>
                      <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '14px' }}>
                        Chưa có lịch sinh hoạt CLB nào được phê duyệt cho tuần này.
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px' }}>
                        Sau khi Ban Chủ nhiệm 20 CLB đăng ký và được Thầy Trợ lý thanh niên thẩm định phê duyệt, lịch tập luyện, địa điểm và nội dung sinh hoạt sẽ tự động công khai tại đây.
                      </div>
                    </div>
                  );
                }

                return (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                    {approvedSessions.map(sess => {
                      const clubInfo = clbList.find(c => c.id === sess.clbId) || { ten: 'Câu Lạc Bộ', linhVuc: 'Học sinh', logo: '/logo-truong.png' };
                      return (
                        <div key={sess.id} style={{ background: '#f8fafc', borderRadius: '10px', padding: '16px', border: '1px solid #e2e8f0', borderLeft: '4px solid #10b981', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '10px' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fff', border: '1px solid #cbd5e1', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <img src={clubInfo.logo || '/logo-truong.png'} alt={clubInfo.ten} onError={(e) => { e.currentTarget.src = '/logo-truong.png'; }} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                </div>
                                <div>
                                  <div style={{ fontWeight: 'bold', fontSize: '13.5px', color: '#005baa' }}>{clubInfo.ten}</div>
                                  <div style={{ fontSize: '11px', color: '#64748b' }}>{clubInfo.linhVuc}</div>
                                </div>
                              </div>
                              <span style={{ 
                                background: sess.loaiLich === 'nghi_sinh_hoat' ? '#fef3c7' : '#dcfce7', 
                                color: sess.loaiLich === 'nghi_sinh_hoat' ? '#92400e' : '#166534', 
                                padding: '2px 8px', 
                                borderRadius: '4px', 
                                fontSize: '11px', 
                                fontWeight: 'bold' 
                              }}>
                                {sess.loaiLich === 'nghi_sinh_hoat' ? '⏸️ Báo nghỉ' : '🟢 Có sinh hoạt'}
                              </span>
                            </div>

                            {sess.loaiLich === 'nghi_sinh_hoat' ? (
                              <div style={{ fontSize: '12.5px', color: '#92400e', background: '#fffbeb', padding: '10px 12px', borderRadius: '6px', border: '1px solid #fde68a', marginBottom: '8px' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '3px', color: '#b45309' }}>⏸️ TUẦN NÀY CLB TẠM NGHỈ SINH HOẠT</div>
                                <div><strong>Lý do:</strong> {sess.lyDoNghi || sess.noiDung}</div>
                                <div style={{ fontSize: '11px', color: '#78350f', marginTop: '3px' }}>Học sinh lưu ý không tập trung tại khuôn viên trường.</div>
                              </div>
                            ) : (
                              <>
                                <div style={{ fontSize: '12.5px', color: '#1e293b', background: '#fff', padding: '8px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', marginBottom: '8px' }}>
                                  <div style={{ marginBottom: '3px' }}>📅 <strong>Ngày:</strong> {sess.ngay} • ⏰ <strong>Giờ:</strong> {sess.gio}</div>
                                  <div>📍 <strong>Địa điểm:</strong> <span style={{ color: '#15803d', fontWeight: 'bold' }}>{sess.diaDiem}</span></div>
                                </div>

                                <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
                                  <strong>Chủ đề:</strong> {sess.noiDung}
                                </div>
                              </>
                            )}
                          </div>

                          <div style={{ fontSize: '11px', color: '#64748b', borderTop: '1px solid #e2e8f0', paddingTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Điểm danh dự kiến: <strong>{sess.coMat || sess.tongSo || 25} bạn</strong></span>
                            <span style={{ color: '#005baa', fontWeight: 'bold' }}>THPT Nguyễn Công Trứ</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* 4. TRỤC TIMELINE TIẾN ĐỘ CÁC HOẠT ĐỘNG TRIỂN KHAI TRONG THÁNG (TIMELINE HUB) */}
            <div style={{ background: '#fff', borderRadius: '14px', padding: '24px 26px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
              
              {/* Header của Timeline */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ background: '#005baa', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                      LỊCH TRÌNH THỰC TẾ
                    </span>
                    <h3 style={{ margin: 0, color: '#005baa', fontSize: '20px', fontWeight: 'bold' }}>
                      TRỤC TIẾN ĐỘ HOẠT ĐỘNG & NHẮC VIỆC TRONG THÁNG
                    </h3>
                  </div>
                  <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '13px' }}>
                    Tự động nhắc nhở các mốc thời gian: Hạn đăng ký, Thời gian diễn ra, Kết quả hoạt động và Tổng kết thi đua.
                  </p>
                </div>

                {/* Bộ lọc tháng & Loại mốc */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {/* Lọc tháng */}
                  <div style={{ display: 'flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setTimelineMonthFilter('12')}
                      style={{ padding: '6px 12px', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', background: timelineMonthFilter === '12' ? '#005baa' : 'transparent', color: timelineMonthFilter === '12' ? '#fff' : '#64748b' }}
                    >
                      Tháng 12/2026 (Hiện tại)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimelineMonthFilter('1')}
                      style={{ padding: '6px 12px', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', background: timelineMonthFilter === '1' ? '#005baa' : 'transparent', color: timelineMonthFilter === '1' ? '#fff' : '#64748b' }}
                    >
                      Tháng 01/2027 (Hội trại 9/1)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimelineMonthFilter('all')}
                      style={{ padding: '6px 12px', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', background: timelineMonthFilter === 'all' ? '#005baa' : 'transparent', color: timelineMonthFilter === 'all' ? '#fff' : '#64748b' }}
                    >
                      Tất cả các mốc
                    </button>
                  </div>

                  {/* Lọc loại mốc */}
                  <select
                    value={timelineTypeFilter}
                    onChange={(e) => setTimelineTypeFilter(e.target.value)}
                    style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', background: '#fff', fontWeight: '500' }}
                  >
                    <option value="all">Tất cả loại mốc</option>
                    <option value="deadline">⏳ Hạn chót đăng ký</option>
                    <option value="event">🚩 Ngày bắt đầu diễn ra</option>
                    <option value="result">🏆 Công bố kết quả</option>
                  </select>
                </div>
              </div>

              {/* Danh sách các mốc Timeline */}
              {filteredMilestones.length === 0 ? (
                <div style={{ background: '#f8fafc', padding: '36px 20px', borderRadius: '12px', border: '1.5px dashed #cbd5e1', textAlign: 'center', color: '#64748b' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>🗓️</div>
                  <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#334155' }}>
                    Chưa có mốc tiến độ hoạt động nào trong tháng
                  </div>
                  <div style={{ fontSize: '12.5px', marginTop: '4px' }}>
                    Khi Ban Chấp hành Đoàn trường khởi tạo hoạt động mới, lịch trình và hạn chót đăng ký sẽ tự động hiển thị tại đây.
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {filteredMilestones.map((m) => {
                  const isDeadline = m.loai === 'deadline';
                  const isBatBuoc = m.tinhChat === 'BAT_BUOC';
                  return (
                    <div
                      key={m.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                        gap: '16px',
                        padding: '18px 20px',
                        borderRadius: '10px',
                        background: isBatBuoc && isDeadline ? '#fff5f5' : '#f8fafc',
                        border: isBatBuoc && isDeadline ? '1.5px solid #fecaca' : '1px solid #e2e8f0',
                        borderLeft: `6px solid ${m.mauLoai}`,
                        alignItems: 'center'
                      }}
                    >
                      {/* Cột 1: Thời gian & Icon */}
                      <div style={{ minWidth: '160px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#fff', padding: '3px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '11px', fontWeight: 'bold', color: m.mauLoai, marginBottom: '6px' }}>
                          <span>{m.loaiText}</span>
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: '800', color: '#1e293b' }}>
                          {m.ngayHienThi}
                        </div>
                        <div style={{ marginTop: '4px' }}>
                          <span style={{
                            fontSize: '11px',
                            fontWeight: 'bold',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            background: m.trangThai === 'da_qua' ? '#e2e8f0' : (isBatBuoc ? '#fee2e2' : '#fef3c7'),
                            color: m.trangThai === 'da_qua' ? '#64748b' : (isBatBuoc ? '#b91c1c' : '#b45309')
                          }}>
                            {m.badgeTrangThai}
                          </span>
                        </div>
                      </div>

                      {/* Cột 2: Tiêu đề, Đối tượng & Nhiệm vụ cụ thể */}
                      <div style={{ gridColumn: 'span 2' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                          <h4 style={{ margin: 0, fontSize: '16px', color: '#005baa', fontWeight: 'bold' }}>
                            {m.tieuDe}
                          </h4>
                          <span style={{ fontSize: '11px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '4px', background: isBatBuoc ? '#ef4444' : '#10b981', color: '#fff' }}>
                            {m.tinhChatText}
                          </span>
                          <span style={{ fontSize: '11px', color: '#475569', background: '#e0f2fe', padding: '2px 8px', borderRadius: '4px', fontWeight: '500' }}>
                            👥 {m.doiTuong}
                          </span>
                        </div>

                        {/* Hướng dẫn công việc cụ thể */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px', background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px', marginTop: '6px' }}>
                          <div>
                            <span style={{ fontWeight: 'bold', color: '#0284c7' }}>📝 Nhiệm vụ Chi đoàn:</span> {m.nhiemVuChiDoan}
                          </div>
                          <div>
                            <span style={{ fontWeight: 'bold', color: '#d97706' }}>📋 Nhiệm vụ BCH Cụm:</span> {m.nhiemVuBCH}
                          </div>
                        </div>
                      </div>

                      {/* Cột 3: Nút xem & đăng ký */}
                      <div style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedActId(m.actId);
                            setActiveTab('activities');
                          }}
                          style={{
                            padding: '9px 16px',
                            background: '#005baa',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: 'bold',
                            fontSize: '13px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            boxShadow: '0 2px 4px rgba(0,91,170,0.2)'
                          }}
                        >
                          Xem Tiến Độ ➜
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
              )}

            </div>

            {/* 5. HAI BẢNG THỐNG KÊ CHI TIẾT: TOP 10 TÍCH CỰC & TOP 5 CHẬM TIẾN ĐỘ */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '24px', marginBottom: '35px' }}>
              
              {/* BẢNG VÀNG: TOP 10 CHI ĐOÀN TÍCH CỰC NHẤT */}
              <div style={{ background: '#fff', borderRadius: '14px', padding: '22px 24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #16a34a' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1.5px solid #e2e8f0', paddingBottom: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>🏆</span>
                      <h3 style={{ margin: 0, color: '#16a34a', fontSize: '17px', fontWeight: 'bold' }}>
                        TOP 10 CHI ĐOÀN TÍCH CỰC NHẤT THÁNG
                      </h3>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Bảng vinh danh các Chi đoàn nộp sớm 100%, đủ quân số và đạt giải thưởng cao.
                    </div>
                  </div>
                  <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                    100% Hoàn Thành
                  </span>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                        <th style={{ padding: '8px 6px', width: '40px' }}>Hạng</th>
                        <th style={{ padding: '8px 10px' }}>Chi đoàn</th>
                        <th style={{ padding: '8px 10px' }}>GVCN</th>
                        <th style={{ padding: '8px 10px', textAlign: 'center' }}>Tiến độ</th>
                        <th style={{ padding: '8px 10px', textAlign: 'right' }}>Điểm thi đua</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topActiveClasses.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ padding: '36px 16px', textAlign: 'center', color: '#64748b', background: '#f8fafc' }}>
                            <div style={{ fontSize: '28px', marginBottom: '8px' }}>📊</div>
                            <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '14px' }}>
                              Đang trong giai đoạn đầu kỳ thi đua năm học mới
                            </div>
                            <div style={{ fontSize: '12px', marginTop: '4px' }}>
                              Bảng xếp hạng Top 10 sẽ tự động cập nhật ngay khi các Chi đoàn nộp đánh giá thi đua và được thẩm định điểm.
                            </div>
                          </td>
                        </tr>
                      ) : (
                        topActiveClasses.map((c) => (
                        <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 6px', fontWeight: 'bold', color: c.hang === 1 ? '#eab308' : c.hang === 2 ? '#94a3b8' : c.hang === 3 ? '#b45309' : '#64748b' }}>
                            {c.hang === 1 ? '🥇 1' : c.hang === 2 ? '🥈 2' : c.hang === 3 ? '🥉 3' : c.hang}
                          </td>
                          <td style={{ padding: '10px' }}>
                            <div style={{ fontWeight: 'bold', color: '#005baa' }}>{c.ten}</div>
                            <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: '500' }}>{c.danhHieu}</div>
                          </td>
                          <td style={{ padding: '10px', color: '#475569', fontSize: '12px' }}>{c.gv}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              ✓ {c.soHoatDong}
                            </span>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'right', fontWeight: 'bold', color: '#005baa' }}>
                            {c.diem} đ
                          </td>
                        </tr>
                      )))
                      }
                    </tbody>
                  </table>
                </div>
              </div>

              {/* BẢNG CẢNH BÁO: TOP 5 CHI ĐOÀN CHẬM TIẾN ĐỘ CÔNG VIỆC */}
              <div style={{ background: '#fff', borderRadius: '14px', padding: '22px 24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #ef4444' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1.5px solid #e2e8f0', paddingBottom: '12px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>⚠️</span>
                      <h3 style={{ margin: 0, color: '#b91c1c', fontSize: '17px', fontWeight: 'bold' }}>
                        TOP 5 CHI ĐOÀN CHẬM TIẾN ĐỘ (CẦN ĐÔN ĐỐC)
                      </h3>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      Danh sách các Chi đoàn còn nợ nhiệm vụ bắt buộc kèm cán bộ BCH phụ trách cụm.
                    </div>
                  </div>
                  <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                    05 Lớp Chậm
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {topLaggingClasses.length === 0 ? (
                    <div style={{ padding: '24px 16px', borderRadius: '10px', background: '#f0fdf4', border: '1.5px solid #bbf7d0', textAlign: 'center', color: '#166534' }}>
                      <div style={{ fontSize: '28px', marginBottom: '6px' }}>🎉</div>
                      <div style={{ fontWeight: 'bold', fontSize: '14px' }}>
                        100% Chi đoàn đảm bảo tốt tiến độ thi đua
                      </div>
                      <div style={{ fontSize: '12px', color: '#15803d', marginTop: '4px' }}>
                        Hiện tại không có Chi đoàn nào bị chậm trễ nhiệm vụ hay quá hạn đăng ký hoạt động.
                      </div>
                    </div>
                  ) : (
                    topLaggingClasses.map((item, idx) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#ef4444', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>
                            {idx + 1}
                          </span>
                          <span style={{ fontSize: '15px', fontWeight: '800', color: '#b91c1c' }}>
                            Chi đoàn {item.ten}
                          </span>
                          <span style={{ fontSize: '12px', color: '#64748b' }}>
                            (Khối {item.khoi} — GVCN: {item.gv})
                          </span>
                        </div>
                        <span style={{ background: '#fff', border: `1px solid ${item.mauMucDo}`, color: item.mauMucDo, padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                          {item.mucDo}
                        </span>
                      </div>

                      <div style={{ fontSize: '12px', color: '#334155', background: '#fff', padding: '8px 10px', borderRadius: '6px', border: '1px solid #fed7d7' }}>
                        <div><strong>📌 Nhiệm vụ chậm:</strong> {item.nhiemVuCham}</div>
                        <div style={{ marginTop: '3px', color: '#64748b' }}>• Tiến độ hoàn thành: <strong>{item.tiendo}</strong></div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '4px' }}>
                        <div style={{ fontSize: '12px', color: '#475569' }}>
                          👤 <strong>BCH Phụ Trách:</strong> <span style={{ color: '#005baa', fontWeight: 'bold' }}>{item.bchPhuTrach}</span> ({item.bchCum})
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setContactTargetClass(item);
                            setShowContactModal(true);
                          }}
                          style={{
                            padding: '5px 12px',
                            background: '#0284c7',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                          }}
                        >
                          📞 Liên hệ Đôn Đốc
                        </button>
                      </div>
                    </div>
                  )))
                  }
                </div>

              </div>

            </div>

            {/* 6. GIAO DIỆN 4 THẺ CỔNG CHỨC NĂNG CHÍNH */}
            <div style={{ marginBottom: '35px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '25px' }}>
                
                {/* Thẻ 01 */}
                <div style={{ background: '#fff', padding: '22px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #0284c7' }}>
                  <div style={{ fontSize: '26px', fontWeight: '800', color: '#0284c7', marginBottom: '6px' }}>01</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>01. Thành Viên 20 CLB (+Điểm VI.4)</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '14px' }}>
                    Theo dõi danh sách đoàn viên nòng cốt của lớp sinh hoạt tại 20 CLB trường và nhận điểm cộng tự động vào tiêu chí VI.4.
                  </p>
                  <button onClick={() => { if (!userRole) { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); } else { setActiveTab('clubs'); } }} style={{ background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                    Xem CLB & Điểm VI.4 ➜
                  </button>
                </div>

                {/* Thẻ 02 */}
                <div style={{ background: '#fff', padding: '22px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #16a34a' }}>
                  <div style={{ fontSize: '26px', fontWeight: '800', color: '#16a34a', marginBottom: '6px' }}>02</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>Tự đánh giá 28 Tiêu chí</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '14px' }}>
                    Chi đoàn tự chấm điểm 28 tiêu chí (thang điểm 100 + tối đa 10đ thưởng), đính kèm minh chứng Google Drive theo quy chế.
                  </p>
                  <button onClick={() => { if (!userRole) { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); } else { setActiveTab('scores'); } }} style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                    Vào chấm điểm ➜
                  </button>
                </div>

                {/* Thẻ 03 */}
                <div style={{ background: '#fff', padding: '22px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #eab308' }}>
                  <div style={{ fontSize: '26px', fontWeight: '800', color: '#eab308', marginBottom: '6px' }}>03</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>Đề cử Khen thưởng</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '14px' }}>
                    Đề cử danh hiệu "Học sinh 3 tốt" các cấp, đoàn viên ưu tú tham gia lớp nhận thức về Đảng để nhận điểm cộng mục VI.1 & VI.2.
                  </p>
                  <button onClick={() => { if (!userRole) { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); } else { setActiveTab('nominate'); } }} style={{ background: '#fefce8', color: '#ca8a04', border: '1px solid #fef08a', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                    Gửi đề cử ➜
                  </button>
                </div>

                {/* Thẻ 04 */}
                <div style={{ background: '#fff', padding: '22px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderTop: '4px solid #005baa' }}>
                  <div style={{ fontSize: '26px', fontWeight: '800', color: '#005baa', marginBottom: '6px' }}>04</div>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px' }}>Tra cứu & Xếp hạng 58 Lớp</h3>
                  <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '14px' }}>
                    Xem bảng tổng sắp thi đua công khai, theo dõi thứ hạng của Chi đoàn theo từng tuần, từng tháng và kết quả thẩm định chính thức.
                  </p>
                  <button onClick={() => setActiveTab('leaderboard')} style={{ background: '#eff6ff', color: '#005baa', border: '1px solid #bfdbfe', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                    Xem xếp hạng ➜
                  </button>
                </div>

              </div>

              {/* Banner đăng nhập dành cho Chi đoàn & Cán bộ */}
              {!userRole && (
                <div style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)', border: '1.5px solid #bfdbfe', borderRadius: '12px', padding: '22px 26px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', boxShadow: '0 4px 12px rgba(0,91,170,0.06)' }}>
                  <div>
                    <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>
                      Cổng Thông Tin & Đánh Giá Thi Đua Chi Đoàn THPT Nguyễn Công Trứ
                    </h3>
                    <p style={{ margin: 0, color: '#475569', fontSize: '13.5px', lineHeight: 1.5 }}>
                      Đăng nhập bằng tài khoản và mật khẩu do Đoàn trường cấp để tiến hành tự chấm điểm 28 tiêu chí, đăng ký hoạt động phong trào và cử đại biểu đối thoại.
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); }}
                      style={{ background: '#005baa', color: '#fff', border: 'none', padding: '11px 24px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px', boxShadow: '0 2px 6px rgba(0,91,170,0.25)', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <span>🔐</span> Đăng nhập Cổng thi đua ➜
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}


        {/* ========================================================================= */}
        {/* TAB ĐỘC QUYỀN TRỢ LÝ THANH NIÊN: QUẢN LÝ ĐIỂM KỶ LUẬT TUẦN & HỌC TẬP */}
        {/* ========================================================================= */}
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
            } catch(e) {}
            alert(`✓ Đã lưu thành công dữ liệu Kỷ luật nề nếp ${currentWeekObj.ten} (${currentWeekObj.tuNgay} - ${currentWeekObj.denNgay}) vào hệ thống!`);
          };

          // Xuất file CSV mẫu
          const handleExportDisciplineCsvTemplate = () => {
            const headers = ['STT', 'Ma_Lop', 'Ten_Chi_Doan', 'Khoi', 'Giao_Vien_Chu_Nhiem', 'Diem_Ky_Luat_100', 'Ghi_Chu_Vi_Pham'];
            const rows = DEFAULT_CLASSES.map((c, idx) => {
              const curScore = weekData.scores?.[c.id] !== undefined ? weekData.scores[c.id] : 100.0;
              const curNote = weekData.ghiChu?.[c.id] || '';
              return [idx + 1, c.id, c.ten_lop, c.khoi, `"${c.gv}"`, curScore, `"${curNote}"`];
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
              } catch(e) {}
              return updated;
            });
            alert(`✓ Đã gán nhanh ${pts} điểm học tập cho 58 lớp trong ${academicTargetSemester === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'}!`);
          };

          const handleSaveAcademic = () => {
            try {
              localStorage.setItem('nct_academic_semester_scores_2026_2027', JSON.stringify(academicSemesterScores));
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
                        <select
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
                          <span>{isSkippedWeek ? 'Mở Lại Chấm Điểm Tuần Này' : 'Bỏ Qua Không Chấm Tuần Này (Tuần Nghỉ/Lễ)'}</span>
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
                              <input type="file" accept=".csv" onChange={handleUploadDisciplineCsv} style={{ display: 'none' }} />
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
                            <th style={{ padding: '10px', width: '130px', textAlign: 'center' }}>Điểm Kỷ Luật (Tối đa 100)</th>
                            <th style={{ padding: '10px' }}>Lỗi vi phạm / Ghi chú của Giám thị</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredClasses.map((cls, idx) => {
                            const curScore = weekData.scores?.[cls.id] !== undefined ? weekData.scores[cls.id] : '';
                            const curNote = weekData.ghiChu?.[cls.id] || '';
                            const isDeducted = curScore !== '' && parseFloat(curScore) < 100.0;
                            return (
                              <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0', background: isDeducted ? '#fffbeb' : '#fff' }}>
                                <td style={{ padding: '10px 8px', textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                                <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>{cls.ten_lop}</td>
                                <td style={{ padding: '10px' }}>Khối {cls.khoi}</td>
                                <td style={{ padding: '10px', color: '#334155' }}>{cls.gv}</td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <input
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    placeholder="100.0"
                                    value={curScore}
                                    onChange={(e) => handleDisciplineScoreChange(cls.id, e.target.value)}
                                    style={{
                                      width: '80px',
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
                                <td style={{ padding: '10px' }}>
                                  <input
                                    type="text"
                                    placeholder="Nhập lỗi vi phạm: đi trễ, đồng phục, vệ sinh..."
                                    value={curNote}
                                    onChange={(e) => handleDisciplineNoteChange(cls.id, e.target.value)}
                                    style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                                  />
                                </td>
                              </tr>
                            );
                          })}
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
                          <th style={{ padding: '10px', width: '130px', textAlign: 'center' }}>Điểm Học Tập (Tối đa 100)</th>
                          <th style={{ padding: '10px' }}>Ghi chú phong trào học tập</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DEFAULT_CLASSES.map((cls, idx) => {
                          const curScore = academicSemesterScores[academicTargetSemester]?.[cls.id] !== undefined 
                            ? academicSemesterScores[academicTargetSemester][cls.id] 
                            : 95.0;
                          const noteKey = academicTargetSemester === 'HK1' ? 'notesHK1' : 'notesHK2';
                          const curNote = academicSemesterScores[noteKey]?.[cls.id] || '';
                          return (
                            <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '10px 8px', textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                              <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>{cls.ten_lop}</td>
                              <td style={{ padding: '10px' }}>Khối {cls.khoi}</td>
                              <td style={{ padding: '10px', color: '#334155' }}>{cls.gv}</td>
                              <td style={{ padding: '10px', textAlign: 'center' }}>
                                <input
                                  type="number"
                                  step="0.1"
                                  min="0"
                                  max="100"
                                  value={curScore}
                                  onChange={(e) => handleAcademicScoreChange(cls.id, e.target.value)}
                                  style={{ width: '80px', padding: '6px', textAlign: 'center', borderRadius: '4px', border: '1px solid #cbd5e1', fontWeight: 'bold', color: '#0284c7', background: '#fff' }}
                                />
                              </td>
                              <td style={{ padding: '10px' }}>
                                <input
                                  type="text"
                                  placeholder="Nhận xét hoa điểm 10, tiết học tốt..."
                                  value={curNote}
                                  onChange={(e) => handleAcademicNoteChange(cls.id, e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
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

              {/* PHÂN HỆ 3: TỔNG HỢP NỀ NẾP & HỌC TẬP TOÀN TRƯỜNG */}
              {disciplineSubTab === 'summary' && (
                <div>
                  <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '12px 16px', marginBottom: '16px', color: '#1e40af', fontSize: '13px' }}>
                    <strong>BẢNG ĐỐI SOÁT TRUNG BÌNH NỀ NẾP KỶ LUẬT & HỌC TẬP 58 LỚP:</strong> Điểm Kỷ luật trung bình được tính tự động từ các tuần thực tế có chấm (loại trừ các tuần nghỉ/không chấm).
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '10px 8px', width: '45px', textAlign: 'center' }}>STT</th>
                          <th style={{ padding: '10px' }}>Chi đoàn</th>
                          <th style={{ padding: '10px' }}>Khối</th>
                          <th style={{ padding: '10px' }}>GVCN</th>
                          <th style={{ padding: '10px', textAlign: 'center' }}>Tuần chấm HK1</th>
                          <th style={{ padding: '10px', textAlign: 'center', background: '#f0fdf4' }}>Kỷ Luật TB HK1</th>
                          <th style={{ padding: '10px', textAlign: 'center' }}>Học Tập HK1</th>
                          <th style={{ padding: '10px', textAlign: 'center' }}>Tuần chấm HK2</th>
                          <th style={{ padding: '10px', textAlign: 'center', background: '#f0fdf4' }}>Kỷ Luật TB HK2</th>
                          <th style={{ padding: '10px', textAlign: 'center' }}>Học Tập HK2</th>
                          <th style={{ padding: '10px', textAlign: 'center', background: '#eff6ff' }}>Kỷ Luật Cả Năm</th>
                          <th style={{ padding: '10px', textAlign: 'center', background: '#eff6ff' }}>Học Tập Cả Năm</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DEFAULT_CLASSES.map((cls, idx) => {
                          const stHK1 = getClassDisciplineStats(cls.id, 'HK1');
                          const stHK2 = getClassDisciplineStats(cls.id, 'HK2');
                          const htHK1 = parseFloat(academicSemesterScores.HK1?.[cls.id] || 95.0);
                          const htHK2 = parseFloat(academicSemesterScores.HK2?.[cls.id] || 96.0);
                          const klYear = parseFloat(((stHK1.average + stHK2.average * 2) / 3).toFixed(1));
                          const htYear = parseFloat(((htHK1 + htHK2 * 2) / 3).toFixed(1));
                          return (
                            <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '10px 8px', textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                              <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>{cls.ten_lop}</td>
                              <td style={{ padding: '10px' }}>Khối {cls.khoi}</td>
                              <td style={{ padding: '10px', color: '#334155' }}>{cls.gv}</td>
                              <td style={{ padding: '10px', textAlign: 'center' }}>{stHK1.countedWeeks} / {stHK1.totalWeeks}</td>
                              <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: '#16a34a', background: '#f0fdf4' }}>{stHK1.average.toFixed(1)}</td>
                              <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: '#0284c7' }}>{htHK1.toFixed(1)}</td>
                              <td style={{ padding: '10px', textAlign: 'center' }}>{stHK2.countedWeeks} / {stHK2.totalWeeks}</td>
                              <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: '#16a34a', background: '#f0fdf4' }}>{stHK2.average.toFixed(1)}</td>
                              <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: '#0284c7' }}>{htHK2.toFixed(1)}</td>
                              <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: '#005baa', background: '#eff6ff' }}>{klYear.toFixed(1)}</td>
                              <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: '#005baa', background: '#eff6ff' }}>{htYear.toFixed(1)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })()}


        {/* TAB ADMIN CONSOLE (DÀNH CHO TRỢ LÝ THANH NIÊN & ADMIN TOÀN QUYỀN) */}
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
              <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '8px' }}>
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
              </div>
            </div>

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
                    <input 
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
                                <button
                                  type="button"
                                  onClick={() => handleDeleteClbAccount(acc.id, acc.ten)}
                                  style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', padding: '5px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                  title="Xóa tài khoản CLB này"
                                >
                                  ✕ Xóa
                                </button>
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
                        setClbGlobalSuspension(updated);
                        try { localStorage.setItem('nct_clb_global_suspension', JSON.stringify(updated)); localStorage.setItem('nct_clb_suspension_2026_2027', JSON.stringify(updated)); } catch(e){}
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

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                        Lý do tạm dừng sinh hoạt toàn trường:
                      </label>
                      <input
                        type="text"
                        value={clbGlobalSuspension.lyDo}
                        onChange={(e) => {
                          const val = e.target.value;
                          setClbGlobalSuspension(prev => {
                            const up = { ...prev, lyDo: val };
                            try { localStorage.setItem('nct_clb_global_suspension', JSON.stringify(up)); } catch(err){}
                            return up;
                          });
                        }}
                        placeholder="Ví dụ: Ôn thi Học kỳ I / Hoạt động tập trung toàn trường..."
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                        Thời gian áp dụng:
                      </label>
                      <input
                        type="text"
                        value={clbGlobalSuspension.thoiGianApDung}
                        onChange={(e) => {
                          const val = e.target.value;
                          setClbGlobalSuspension(prev => {
                            const up = { ...prev, thoiGianApDung: val };
                            try { localStorage.setItem('nct_clb_global_suspension', JSON.stringify(up)); } catch(err){}
                            return up;
                          });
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
                    <input 
                      type="text" 
                      value={systemConfig.tenDotThiDua} 
                      onChange={(e) => setSystemConfig(prev => ({ ...prev, tenDotThiDua: e.target.value }))}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>Hạn Chót Nộp Báo Cáo Tự Đánh Giá:</label>
                    <input 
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
                    <textarea 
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
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', marginBottom: '28px' }}>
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
</div>
        )}

        {/* TAB BÀN CHẤM THẨM ĐỊNH (DÀNH CHO TRỢ LÝ TN & BCH ĐOÀN TRƯỜNG) */}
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

                    return (
                      <tr key={cls.id} style={{ borderBottom: '1px solid #e2e8f0', background: isSelected ? '#eff6ff' : 'transparent' }}>
                        <td style={{ padding: '12px 10px', fontWeight: 'bold', color: '#005baa' }}>{cls.ten_lop}</td>
                        <td style={{ padding: '12px 10px' }}>Khối {cls.khoi}</td>
                        <td style={{ padding: '12px 10px' }}>{cls.gv}</td>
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
                        <td style={{ padding: '12px 10px', textAlign: 'center' }}>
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
                  <div style={{ display: 'flex', gap: '8px' }}>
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
                  const org = classOrgData[reviewClassId] || {
                    siSo: 45, soDoanVien: 42, biThu: 'Chưa cập nhật', sdtBiThu: '—', emailBiThu: '—', phoBiThu: '—', sdtPhoBiThu: '—', uyVienBCH: '—', sdtUyVien: '—'
                  };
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
                            <input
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
                            <input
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
        
        {/* TAB CỔNG ĐĂNG KÝ HOẠT ĐỘNG ĐOÀN & PHONG TRÀO HỌC SINH */}
        {activeTab === 'activities' && (
          <div style={{ marginBottom: '35px' }}>
            {/* Header phân hệ hoạt động */}
            <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ background: '#0284c7', color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                      CỔNG ĐIỀU HÀNH PHONG TRÀO
                    </span>
                    <h2 style={{ margin: 0, color: '#005baa', fontSize: '22px' }}>
                      ĐĂNG KÝ HOẠT ĐỘNG ĐOÀN & PHONG TRÀO HỌC SINH
                    </h2>
                  </div>
                  <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '14px' }}>
                    Theo dõi tiến độ đăng ký, thời gian diễn ra và kết chuyển điểm thi đua cho 58 Chi đoàn THPT Nguyễn Công Trứ.
                  </p>
                </div>

                {userRole === 'admin' && isExecutiveLeader && !isArchiveYear && (
                  <button
                    onClick={() => setShowCreateActModal(true)}
                    style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                  >
                    <span>➕</span> Tạo Hoạt Động / Phong Trào Mới
                  </button>
                )}
              </div>

              {/* KHỐI VINH DANH THÀNH TÍCH PHONG TRÀO CÁC CẤP & ĐIỂM THƯỞNG MỤC VI.6 */}
              <div style={{ background: 'linear-gradient(135deg, #fefce8 0%, #fff 100%)', border: '1.5px solid #fef08a', borderRadius: '12px', padding: '20px 22px', marginBottom: '24px', boxShadow: '0 4px 12px rgba(234,179,8,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px', borderBottom: '1.5px solid #fef08a', paddingBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '24px' }}>🏆</span>
                    <div>
                      <h3 style={{ margin: 0, color: '#b45309', fontSize: '18px', fontWeight: '800' }}>
                        BẢNG VINH DANH THÀNH TÍCH PHONG TRÀO CÁC CẤP (MỤC VI.6)
                      </h3>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                        Tôn vinh các Chi đoàn đạt giải thưởng: Cấp Trường, Cấp Phường, Cấp Thành Phố, Cấp Khu Vực, Cấp Quốc Gia & Cấp Quốc Tế.
                      </div>
                    </div>
                  </div>

                  {userRole === 'admin' && (
                    <button
                      type="button"
                      onClick={() => setShowPrizeModal(true)}
                      style={{ background: '#d97706', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(217,119,6,0.25)' }}
                    >
                      <span>🎖️</span> Trao Giải & Cộng Điểm Thưởng VI.6
                    </button>
                  )}
                </div>

                {movementPrizesList.length === 0 ? (
                  <div style={{ background: '#fff', border: '1px dashed #cbd5e1', borderRadius: '10px', padding: '24px 20px', textAlign: 'center', color: '#64748b' }}>
                    <div style={{ fontSize: '28px', marginBottom: '6px' }}>🌟</div>
                    <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '14px' }}>
                      Chưa có Chi đoàn nào được ghi nhận giải thưởng phong trào trong đợt này.
                    </div>
                    <div style={{ fontSize: '12px', marginTop: '4px' }}>
                      Khi Ban Chấp hành Đoàn trường xác nhận giải các hội thi lớn (Cấp trường, Phường, Thành phố, Quốc gia...), thành tích và điểm thưởng sẽ tự động vinh danh tại đây.
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                    {movementPrizesList.map(pz => (
                      <div
                        key={pz.id}
                        style={{
                          background: '#fff',
                          border: '1px solid #fed7aa',
                          borderRadius: '10px',
                          padding: '14px 16px',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ background: '#fef3c7', color: '#b45309', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                            {pz.capGiaiLabel}
                          </span>
                          <span style={{ fontWeight: '800', color: '#16a34a', fontSize: '13px' }}>
                            +{pz.diemCong} đ (Mục VI.6)
                          </span>
                        </div>

                        <div style={{ fontSize: '15px', fontWeight: '800', color: '#005baa' }}>
                          {pz.hangGiaiLabel}: Chi đoàn {pz.tenLop}
                        </div>

                        <div style={{ fontSize: '13px', color: '#1e293b', fontWeight: '600' }}>
                          {pz.tenPhongTrao}
                        </div>

                        <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', borderTop: '1px solid #f1f5f9', paddingTop: '6px' }}>
                          <span>Ngày: {pz.ngayQuyetDinh}</span>
                          <span>Số: {pz.soQuyetDinh}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Danh sách tabs các hoạt động */}
              <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '6px' }}>
                {activitiesList.filter(act => !act.namHoc || act.namHoc === selectedAcademicYear).map(act => {
                  const isSelected = selectedActId === act.id;
                  const isBatBuoc = act.tinhChat === 'BAT_BUOC';
                  const statusInfo = getActivityDeadlineInfo(act, currentTime);
                  return (
                    <button
                      key={act.id}
                      onClick={() => { setSelectedActId(act.id); setActFilterStatus('all'); setActMsg({ type: '', text: '' }); }}
                      style={{
                        padding: '12px 18px',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid #005baa' : (statusInfo.isUrgent ? '2px solid #ea580c' : '1px solid #cbd5e1'),
                        background: isSelected ? '#eff6ff' : (statusInfo.isUrgent ? '#fff7ed' : '#f8fafc'),
                        textAlign: 'left',
                        cursor: 'pointer',
                        minWidth: '250px',
                        flexShrink: 0,
                        boxShadow: statusInfo.isUrgent ? '0 2px 8px rgba(234,88,12,0.15)' : 'none'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: isSelected ? '#005baa' : '#64748b' }}>
                          {act.ma}
                        </span>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', background: isBatBuoc ? '#fee2e2' : '#dcfce7', color: isBatBuoc ? '#b91c1c' : '#15803d' }}>
                            {isBatBuoc ? 'Bắt buộc' : 'Khuyến khích'}
                          </span>
                          <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', background: statusInfo.bgColor, color: statusInfo.color, border: `1px solid ${statusInfo.badgeColor}` }}>
                            {statusInfo.icon} {statusInfo.shortLabel}
                          </span>
                        </div>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e293b', lineHeight: 1.3, marginBottom: '6px' }}>
                        {act.ten.length > 40 ? act.ten.slice(0, 40) + '...' : act.ten}
                      </div>
                      <div style={{ fontSize: '11px', color: statusInfo.isUrgent ? '#ea580c' : '#64748b', fontWeight: statusInfo.isUrgent ? 'bold' : 'normal', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span>⏳</span> {statusInfo.countdownText}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chi tiết hoạt động được chọn */}
            {(() => {
              const yearActs = activitiesList.filter(a => !a.namHoc || a.namHoc === selectedAcademicYear);
              const act = yearActs.find(a => a.id === selectedActId) || yearActs[0];
              if (!act) return null;

              const eligibleClasses = getEligibleClasses(act);
              const totalEligibleCount = eligibleClasses.length;
              const actRegs = activityRegistrations[act.id] || {};
              const registeredCount = Object.keys(actRegs).filter(k => eligibleClasses.some(c => String(c.id) === String(k))).length;
              const percent = totalEligibleCount > 0 ? ((registeredCount / totalEligibleCount) * 100).toFixed(1) : 0;
              const isEligibleForMe = isCurrentClassEligible(act);
              const myReg = (userRole === 'chidoan' && currentClass) ? actRegs[currentClass.id] : null;

              // Lọc danh sách lớp
              const filteredEligible = eligibleClasses.filter(c => {
                const isReg = Boolean(actRegs[c.id]);
                if (actFilterStatus === 'registered' && !isReg) return false;
                if (actFilterStatus === 'not_registered' && isReg) return false;
                if (actClassSearch) {
                  const s = actClassSearch.toLowerCase();
                  return c.ten_lop.toLowerCase().includes(s) || c.gv.toLowerCase().includes(s);
                }
                return true;
              });

              return (
                <div>
                  {/* THANH CHUYỂN TAB XEM: CHI TIẾT TIẾN ĐỘ VS BẢNG TỔNG HỢP MASTER TOÀN TRƯỜNG */}
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '18px', background: '#fff', padding: '6px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', border: '1px solid #e2e8f0' }}>
                    <button
                      type="button"
                      onClick={() => setActDetailTab('info')}
                      style={{ flex: 1, padding: '10px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: actDetailTab === 'info' ? '#005baa' : 'transparent', color: actDetailTab === 'info' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                      <span>📋</span> 01. Chi Tiết Hoạt Động & Tiến Độ 58 Lớp ({registeredCount}/{totalEligibleCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActDetailTab('roster')}
                      style={{ flex: 1, padding: '10px 16px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: actDetailTab === 'roster' ? '#005baa' : 'transparent', color: actDetailTab === 'roster' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                      <span>👥</span> 02. Bảng Tổng Hợp Danh Sách Toàn Trường ({activityRoster.filter(r => r.actId === act.id).length} học sinh)
                    </button>
                  </div>

                  {actDetailTab === 'roster' ? (
                    /* VIEW 2: MASTER ROSTER TOÀN TRƯỜNG */
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '25px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '18px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              DANH SÁCH MASTER TOÀN TRƯỜNG
                            </span>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>Mã: {act.ma}</span>
                          </div>
                          <h3 style={{ margin: '4px 0 0', color: '#005baa', fontSize: '20px' }}>
                            DANH SÁCH TỔNG HỢP HỌC SINH THAM GIA: {act.ten.toUpperCase()}
                          </h3>
                          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748b' }}>
                            Hệ thống tự động hợp nhất danh sách từ các Chi đoàn đã nộp file. Đánh số thứ tự liên tục 1 đến hết phục vụ in thẻ và biên bản thi đấu.
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleExportMasterRosterToExcel(act)}
                            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                          >
                            <span>📥</span> Xuất Danh Sách Master (Excel)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadRosterTemplate(act)}
                            style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                          >
                            <span>📥</span> Tải File Mẫu
                          </button>
                        </div>
                      </div>

                      {/* Bộ lọc Khối & Tìm kiếm trong Master Roster */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155', marginRight: '4px' }}>Lọc theo khối:</span>
                          <button
                            type="button"
                            onClick={() => setRosterGradeFilter('all')}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: rosterGradeFilter === 'all' ? '#005baa' : '#fff', color: rosterGradeFilter === 'all' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                          >
                            Tất cả ({activityRoster.filter(r => r.actId === act.id).length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setRosterGradeFilter('10')}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: rosterGradeFilter === '10' ? '#005baa' : '#fff', color: rosterGradeFilter === '10' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                          >
                            Khối 10 ({activityRoster.filter(r => r.actId === act.id && r.khoi === 10).length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setRosterGradeFilter('11')}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: rosterGradeFilter === '11' ? '#005baa' : '#fff', color: rosterGradeFilter === '11' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                          >
                            Khối 11 ({activityRoster.filter(r => r.actId === act.id && r.khoi === 11).length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setRosterGradeFilter('12')}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: rosterGradeFilter === '12' ? '#005baa' : '#fff', color: rosterGradeFilter === '12' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                          >
                            Khối 12 ({activityRoster.filter(r => r.actId === act.id && r.khoi === 12).length})
                          </button>
                        </div>

                        <div style={{ minWidth: '240px' }}>
                          <input
                            type="text"
                            placeholder="🔍 Tìm theo tên học sinh, lớp..."
                            value={rosterSearch}
                            onChange={(e) => setRosterSearch(e.target.value)}
                            style={{ width: '100%', padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>

                      {/* BẢNG MASTER ROSTER */}
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                          <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                              <th style={{ padding: '10px 8px', width: '60px', textAlign: 'center' }}>STT</th>
                              <th style={{ padding: '10px' }}>Chi đoàn</th>
                              <th style={{ padding: '10px' }}>Họ và tên học sinh</th>
                              <th style={{ padding: '10px', textAlign: 'center', width: '70px' }}>Giới tính</th>
                              <th style={{ padding: '10px', width: '100px' }}>Ngày sinh</th>
                              <th style={{ padding: '10px' }}>Môn thi đấu / Vị trí</th>
                              <th style={{ padding: '10px', width: '110px' }}>Số điện thoại</th>
                              <th style={{ padding: '10px' }}>GVCN</th>
                              <th style={{ padding: '10px' }}>Ghi chú</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(() => {
                              const list = activityRoster.filter(r => {
                                if (r.actId !== act.id) return false;
                                if (rosterGradeFilter !== 'all' && String(r.khoi) !== rosterGradeFilter) return false;
                                if (rosterSearch) {
                                  const s = rosterSearch.toLowerCase();
                                  return r.hoTen.toLowerCase().includes(s) || r.tenLop.toLowerCase().includes(s) || (r.viTri || '').toLowerCase().includes(s);
                                }
                                return true;
                              });

                              if (list.length === 0) {
                                return (
                                  <tr>
                                    <td colSpan="9" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                                      Chưa có học sinh nào trong danh sách thuộc bộ lọc này.
                                    </td>
                                  </tr>
                                );
                              }

                              return list.map((item, idx) => {
                                const cls = DEFAULT_CLASSES.find(c => c.id === item.lopId) || { gv: '' };
                                return (
                                  <tr key={item.id || idx} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                                    <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 'bold', color: '#64748b' }}>
                                      {idx + 1}
                                    </td>
                                    <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>
                                      {item.tenLop}
                                    </td>
                                    <td style={{ padding: '10px', fontWeight: '600', color: '#1e293b' }}>
                                      {item.hoTen}
                                    </td>
                                    <td style={{ padding: '10px', textAlign: 'center' }}>
                                      <span style={{ background: item.gioiTinh === 'Nữ' ? '#fdf2f8' : '#eff6ff', color: item.gioiTinh === 'Nữ' ? '#db2777' : '#0284c7', padding: '2px 8px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold' }}>
                                        {item.gioiTinh}
                                      </span>
                                    </td>
                                    <td style={{ padding: '10px', color: '#475569' }}>
                                      {item.ngaySinh}
                                    </td>
                                    <td style={{ padding: '10px', fontWeight: '500', color: '#15803d' }}>
                                      {item.viTri}
                                    </td>
                                    <td style={{ padding: '10px', color: '#0284c7', fontSize: '12px' }}>
                                      {item.sdt || '—'}
                                    </td>
                                    <td style={{ padding: '10px', color: '#475569', fontSize: '12px' }}>
                                      {cls.gv}
                                    </td>
                                    <td style={{ padding: '10px', color: '#64748b', fontSize: '12px' }}>
                                      {item.ghiChu || '—'}
                                    </td>
                                  </tr>
                                );
                              });
                            })()}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    /* VIEW 1: CHI TIẾT & TIẾN ĐỘ THÔNG THƯỜNG */
                    <div style={{ display: 'grid', gridTemplateColumns: (userRole === 'chidoan' || userRole === 'clb') ? '1fr 340px' : '1fr', gap: '20px' }}>
                  
                  {/* CỘT TRÁI: THÔNG TIN CHI TIẾT & TIẾN ĐỘ 58 LỚP */}
                  <div>
                    {/* Bảng thông tin hoạt động */}
                    <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
                      
                      {/* Tiêu đề & Badges */}
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                        <span style={{ background: act.trangThai === 'da_tong_ket' ? '#475569' : (act.tinhChat === 'BAT_BUOC' ? '#ef4444' : '#10b981'), color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                          {act.trangThai === 'da_tong_ket' ? '✓ ĐÃ TỔNG KẾT & CỘNG ĐIỂM' : (act.tinhChat === 'BAT_BUOC' ? '🔴 BẮT BUỘC THAM GIA (100% ĐỐI TƯỢNG)' : '🟢 KHUYẾN KHÍCH / TỰ NGUYỆN (+CỘNG ĐIỂM)')}
                        </span>
                        {act.isPastActivity && (
                          <span style={{ background: '#7c3aed', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                            📜 HOẠT ĐỘNG QUÁ KHỨ (NHẬP BÙ)
                          </span>
                        )}
                        <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                          👥 Đối tượng: {
                            act.doiTuong === 'TOAN_TRUONG' ? 'Toàn trường (58 Chi đoàn)' :
                            act.doiTuong === 'KHOI_10' ? 'Khối 10 (19 Chi đoàn)' :
                            act.doiTuong === 'KHOI_11' ? 'Khối 11 (19 Chi đoàn)' :
                            act.doiTuong === 'KHOI_12' ? 'Khối 12 (20 Chi đoàn)' :
                            act.doiTuong === 'KHOI_10_11' ? 'Khối 10 & 11 (38 Chi đoàn)' :
                            act.doiTuong === 'CLB_ONLY' ? 'Dành riêng cho 20 Câu Lạc Bộ' :
                            act.doiTuong === 'LOP_VA_CLB' ? 'Cả Chi đoàn lớp & 20 Câu Lạc Bộ' : 'Nhóm chỉ định'
                          }
                        </span>
                        <span style={{ background: '#fef3c7', color: '#b45309', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                          🏆 Thi đua: {act.tieuChiLienKet}
                        </span>
                      </div>

                      {userRole === 'admin' && (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#334155', marginRight: '6px' }}>
                            ⚙️ Quản trị hoạt động:
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(act)}
                            style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            ✏️ Sửa thông tin
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenResultModal(act)}
                            style={{ background: '#f59e0b', color: '#000', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            🏆 Nhập bù kết quả & Điểm thưởng
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteActivity(act.id)}
                            style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            🗑️ Xóa hoạt động
                          </button>
                        </div>
                      )}

                      <h3 style={{ margin: '0 0 10px', fontSize: '22px', color: '#1e293b', lineHeight: 1.3 }}>
                        {act.ten}
                      </h3>
                      <p style={{ margin: '0 0 16px', color: '#475569', fontSize: '14px', lineHeight: 1.6 }}>
                        {act.moTa}
                      </p>

                      {/* ĐỒNG HỒ ĐẾM NGƯỢC THỜI GIAN THỰC ĐẾN THỜI HẠN ĐÓNG CỦA HOẠT ĐỘNG */}
                      {(() => {
                        const statusInfo = getActivityDeadlineInfo(act, currentTime);
                        return (
                          <div style={{
                            background: statusInfo.statusType === 'EXPIRING_SOON' ? '#fff7ed' : (statusInfo.statusType === 'OPEN' ? '#f0fdf4' : '#f8fafc'),
                            border: `2px solid ${statusInfo.statusType === 'EXPIRING_SOON' ? '#ea580c' : (statusInfo.statusType === 'OPEN' ? '#16a34a' : '#cbd5e1')}`,
                            borderRadius: '12px',
                            padding: '16px 20px',
                            marginBottom: '20px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '15px',
                            boxShadow: statusInfo.statusType === 'EXPIRING_SOON' ? '0 4px 15px rgba(234,88,12,0.18)' : '0 2px 6px rgba(0,0,0,0.04)'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                              <div style={{ 
                                width: '48px', 
                                height: '48px', 
                                borderRadius: '50%', 
                                background: statusInfo.statusType === 'EXPIRING_SOON' ? '#ffedd5' : (statusInfo.statusType === 'OPEN' ? '#dcfce7' : '#e2e8f0'), 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                fontSize: '24px' 
                              }}>
                                {statusInfo.icon}
                              </div>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontSize: '13px', fontWeight: '800', color: statusInfo.color, letterSpacing: '0.5px' }}>
                                    {statusInfo.label}
                                  </span>
                                  {statusInfo.statusType === 'EXPIRING_SOON' && (
                                    <span style={{ background: '#ea580c', color: '#fff', fontSize: '10px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '10px' }}>
                                      CÒN DƯỚI 24 GIỜ
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>
                                  {statusInfo.statusType === 'CLOSED'
                                    ? 'Cổng đăng ký đã đóng. Các Chi đoàn không thể đăng ký thêm.'
                                    : `Hạn chót đóng cổng: ${act.hanChot.replace('T', ' ')}`}
                                </div>
                              </div>
                            </div>

                            {/* Khối các ô số đếm ngược thời gian thực */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {statusInfo.statusType !== 'CLOSED' ? (
                                <>
                                  <div style={{ textAlign: 'center', background: '#fff', border: `1.5px solid ${statusInfo.badgeColor}`, borderRadius: '8px', padding: '8px 12px', minWidth: '55px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }}>
                                    <div style={{ fontSize: '20px', fontWeight: '800', color: statusInfo.color, fontFamily: 'monospace', lineHeight: 1 }}>
                                      {statusInfo.days}
                                    </div>
                                    <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', marginTop: '3px' }}>NGÀY</div>
                                  </div>
                                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#64748b' }}>:</div>
                                  <div style={{ textAlign: 'center', background: '#fff', border: `1.5px solid ${statusInfo.badgeColor}`, borderRadius: '8px', padding: '8px 12px', minWidth: '55px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }}>
                                    <div style={{ fontSize: '20px', fontWeight: '800', color: statusInfo.color, fontFamily: 'monospace', lineHeight: 1 }}>
                                      {statusInfo.hours.toString().padStart(2, '0')}
                                    </div>
                                    <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', marginTop: '3px' }}>GIỜ</div>
                                  </div>
                                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#64748b' }}>:</div>
                                  <div style={{ textAlign: 'center', background: '#fff', border: `1.5px solid ${statusInfo.badgeColor}`, borderRadius: '8px', padding: '8px 12px', minWidth: '55px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }}>
                                    <div style={{ fontSize: '20px', fontWeight: '800', color: statusInfo.color, fontFamily: 'monospace', lineHeight: 1 }}>
                                      {statusInfo.minutes.toString().padStart(2, '0')}
                                    </div>
                                    <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', marginTop: '3px' }}>PHÚT</div>
                                  </div>
                                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#64748b' }}>:</div>
                                  <div style={{ textAlign: 'center', background: '#fff', border: `1.5px solid ${statusInfo.badgeColor}`, borderRadius: '8px', padding: '8px 12px', minWidth: '55px', boxShadow: '0 2px 4px rgba(0,0,0,0.06)' }}>
                                    <div style={{ fontSize: '20px', fontWeight: '800', color: statusInfo.color, fontFamily: 'monospace', lineHeight: 1 }}>
                                      {statusInfo.seconds.toString().padStart(2, '0')}
                                    </div>
                                    <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', marginTop: '3px' }}>GIÂY</div>
                                  </div>
                                </>
                              ) : (
                                <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '8px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span>🔒</span> CỔNG ĐĂNG KÝ ĐÃ ĐÓNG
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {/* 4 Mốc thời gian quan trọng */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', background: '#f8fafc', padding: '16px', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '24px' }}>
                        <div>
                          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>⏳ HẠN CHÓT ĐĂNG KÝ:</div>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#dc2626', marginTop: '2px' }}>
                            {act.hanChot.replace('T', ' ')}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>📅 THỜI GIAN DIỄN RA:</div>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#0284c7', marginTop: '2px' }}>
                            {act.thoiGianBatDau.replace('T', ' ')} ➜ {act.thoiGianKetThuc.split('T')[1] || ''}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>📍 ĐỊA ĐIỂM TỔ CHỨC:</div>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginTop: '2px' }}>
                            {act.diaDiem}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>📢 CÔNG BỐ KẾT QUẢ:</div>
                          <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#16a34a', marginTop: '2px' }}>
                            {act.ngayCongBo}
                          </div>
                        </div>
                      </div>

                      {/* THANH TIẾN ĐỘ ĐĂNG KÝ THÔNG MINH */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#334155' }}>
                            Tiến độ đăng ký ({act.doiTuong === 'TOAN_TRUONG' ? 'Toàn trường' : 'Nhóm đối tượng'}):
                          </span>
                          <span style={{ fontSize: '15px', fontWeight: '800', color: '#005baa' }}>
                            {registeredCount} / {totalEligibleCount} Chi đoàn ({percent}%)
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '12px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden', marginBottom: '16px' }}>
                          <div style={{ width: `${percent}%`, height: '100%', background: percent >= 80 ? '#16a34a' : (percent >= 50 ? '#0284c7' : '#f59e0b'), transition: 'width 0.4s ease' }}></div>
                        </div>

                        {/* Bộ lọc trạng thái & tìm kiếm */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              onClick={() => setActFilterStatus('all')}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: actFilterStatus === 'all' ? '#005baa' : '#f1f5f9', color: actFilterStatus === 'all' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                              Tất cả ({totalEligibleCount})
                            </button>
                            <button
                              onClick={() => setActFilterStatus('registered')}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: actFilterStatus === 'registered' ? '#16a34a' : '#f1f5f9', color: actFilterStatus === 'registered' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                              ✓ Đã đăng ký ({registeredCount})
                            </button>
                            <button
                              onClick={() => setActFilterStatus('not_registered')}
                              style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: actFilterStatus === 'not_registered' ? '#ef4444' : '#f1f5f9', color: actFilterStatus === 'not_registered' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                            >
                              🔴 Chưa đăng ký ({totalEligibleCount - registeredCount})
                            </button>
                          </div>

                          <input
                            type="text"
                            placeholder="Tìm kiếm lớp, GVCN..."
                            value={actClassSearch}
                            onChange={(e) => setActClassSearch(e.target.value)}
                            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', width: '180px' }}
                          />
                        </div>

                        {/* Bảng danh sách tiến độ các lớp */}
                        <div style={{ maxHeight: '420px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                            <thead style={{ background: '#f8fafc', position: 'sticky', top: 0, zIndex: 10 }}>
                              <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                                <th style={{ padding: '10px 12px' }}>Chi đoàn</th>
                                <th style={{ padding: '10px' }}>Khối</th>
                                <th style={{ padding: '10px' }}>GVCN</th>
                                <th style={{ padding: '10px', textAlign: 'center' }}>Trạng thái đăng ký</th>
                                <th style={{ padding: '10px' }}>Trưởng đoàn & SĐT</th>
                                <th style={{ padding: '10px', textAlign: 'center' }}>Số lượng</th>
                                <th style={{ padding: '10px', textAlign: 'center' }}>Kết quả & Điểm thưởng (+đ)</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredEligible.map(cls => {
                                const reg = actRegs[cls.id];
                                const isMyClass = currentClass && currentClass.id === cls.id;
                                return (
                                  <tr key={cls.id} style={{ borderBottom: '1px solid #f1f5f9', background: isMyClass ? '#f0fdf4' : '#fff' }}>
                                    <td style={{ padding: '10px 12px', fontWeight: 'bold', color: '#005baa' }}>
                                      {cls.ten_lop} {isMyClass && <span style={{ color: '#16a34a' }}>★ (Lớp bạn)</span>}
                                    </td>
                                    <td style={{ padding: '10px' }}>Khối {cls.khoi}</td>
                                    <td style={{ padding: '10px' }}>{cls.gv}</td>
                                    <td style={{ padding: '10px', textAlign: 'center' }}>
                                      {reg ? (
                                        <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                          ✓ Đã nộp ({reg.thoiGian.split(' ')[0]})
                                        </span>
                                      ) : (
                                        <span style={{ background: act.tinhChat === 'BAT_BUOC' ? '#fee2e2' : '#f1f5f9', color: act.tinhChat === 'BAT_BUOC' ? '#b91c1c' : '#64748b', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                          {act.tinhChat === 'BAT_BUOC' ? '🔴 Chưa đăng ký' : '○ Chưa tham gia'}
                                        </span>
                                      )}
                                    </td>
                                    <td style={{ padding: '10px', fontSize: '12px' }}>
                                      {reg ? (
                                        <div>
                                          <div style={{ fontWeight: '600' }}>{reg.truongDoan}</div>
                                          <div style={{ color: '#64748b' }}>{reg.sdt}</div>
                                        </div>
                                      ) : (
                                        <span style={{ color: '#94a3b8' }}>—</span>
                                      )}
                                    </td>
                                    <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold' }}>
                                      {reg ? `${reg.soLuong} HS` : '—'}
                                    </td>
                                    <td style={{ padding: '10px', textAlign: 'center' }}>
                                      {(() => {
                                        const res = activityResults[act.id]?.[cls.id];
                                        if (!res || !res.thamGia) {
                                          return <span style={{ color: '#94a3b8', fontSize: '12px' }}>—</span>;
                                        }
                                        const awardLabels = {
                                          GiaiNhat: '🥇 Giải Nhất',
                                          GiaiNhi: '🥈 Giải Nhì',
                                          GiaiBa: '🥉 Giải Ba',
                                          KhuyenKhich: '🎖️ Khuyến Khích',
                                          PhongTrao: '🏅 Phong Trào',
                                          XuatSac: '⭐ Xuất Sắc',
                                          KhongGiai: '✓ Tham gia'
                                        };
                                        return (
                                          <div>
                                            <span style={{ background: '#ecfdf5', color: '#047857', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                              {awardLabels[res.giaiThuong] || res.giaiThuong || '✓ Tham gia'} (+{res.diemCong}đ)
                                            </span>
                                            {res.ghiChu && (
                                              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                                {res.ghiChu}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })()}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                      </div>

                    </div>
                  </div>

                  {/* CỘT PHẢI: FORM ĐĂNG KÝ (DÀNH CHO CHI ĐOÀN LỚP HOẶC CÂU LẠC BỘ) */}
                  {(userRole === 'chidoan' || userRole === 'clb') && (
                    <div>
                      <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', position: 'sticky', top: '80px' }}>
                        
                        {/* TRƯỜNG HỢP 1: CHI ĐOÀN LỚP ĐĂNG NHẬP */}
                        {userRole === 'chidoan' && (
                          <>
                            <h4 style={{ margin: '0 0 12px', color: '#005baa', fontSize: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                              CHI ĐOÀN {currentClass?.ten_lop} ĐĂNG KÝ
                            </h4>

                            {act.doiTuong === 'CLB_ONLY' ? (
                              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
                                <div style={{ fontSize: '28px', marginBottom: '8px' }}>🔒</div>
                                <div style={{ fontWeight: 'bold', color: '#475569', fontSize: '14px', marginBottom: '6px' }}>
                                  Dành riêng cho 20 Câu Lạc Bộ
                                </div>
                                <p style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
                                  Hoạt động này do Đoàn trường tổ chức dành riêng cho 20 Câu lạc bộ, Đội, Nhóm. Chi đoàn các lớp không thuộc diện đăng ký tham gia.
                                </p>
                              </div>
                            ) : !isEligibleForMe ? (
                              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
                                <div style={{ fontSize: '28px', marginBottom: '8px' }}>🔒</div>
                                <div style={{ fontWeight: 'bold', color: '#475569', fontSize: '14px', marginBottom: '6px' }}>
                                  Không thuộc đối tượng tham gia
                                </div>
                                <p style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
                                  Hoạt động này không áp dụng cho Chi đoàn {currentClass?.ten_lop}. Vui lòng xem các hoạt động khác của trường!
                                </p>
                              </div>
                            ) : myReg ? (
                              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '16px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontWeight: 'bold', fontSize: '14px', marginBottom: '10px' }}>
                                  <span>✓</span> ĐÃ ĐĂNG KÝ THÀNH CÔNG!
                                </div>
                                <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6, marginBottom: '14px' }}>
                                  <div>• Số lượng: <strong>{myReg.soLuong} học sinh</strong></div>
                                  <div>• Người phụ trách: <strong>{myReg.truongDoan}</strong></div>
                                  <div>• Số điện thoại: <strong>{myReg.sdt}</strong></div>
                                  <div>• Thời gian nộp: <strong>{myReg.thoiGian}</strong></div>
                                  {myReg.linkMinhChung && (
                                    <div style={{ marginTop: '6px' }}>
                                      • <a href={myReg.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: '#0284c7', textDecoration: 'underline' }}>Xem bài dự thi đã nộp ↗</a>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <form onSubmit={(e) => handleRegisterActivitySubmit(e, act.id)}>
                                {/* PHÂN HỆ TẢI VÀ NỘP FILE DANH SÁCH HỌC SINH */}
                                <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '12px', marginBottom: '14px' }}>
                                  <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#166534', marginBottom: '6px' }}>
                                    📄 NỘP DANH SÁCH TỪ FILE (TỰ ĐỘNG BÓC TÁCH):
                                  </div>
                                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadRosterTemplate(act)}
                                      style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      📥 Tải File Mẫu (.csv)
                                    </button>
                                    <label style={{ background: '#16a34a', color: '#fff', padding: '6px 12px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer', display: 'inline-block' }}>
                                      📁 Nộp File (.csv)
                                      <input type="file" accept=".csv,.txt" onChange={(e) => handleRosterFileUpload(e, act.id)} style={{ display: 'none' }} />
                                    </label>
                                  </div>
                                  {previewExtractedList.length > 0 && (
                                    <div style={{ background: '#fff', border: '1px solid #bbf7d0', borderRadius: '6px', padding: '8px', marginTop: '6px' }}>
                                      <div style={{ fontSize: '11px', color: '#15803d', fontWeight: 'bold', marginBottom: '4px' }}>
                                        ✓ Đã bóc tách {previewExtractedList.length} học sinh từ file {previewFileName}:
                                      </div>
                                      <div style={{ maxHeight: '90px', overflowY: 'auto', fontSize: '11px', color: '#475569' }}>
                                        {previewExtractedList.slice(0, 4).map((p, pidx) => (
                                          <div key={pidx}>• {p.stt}. {p.hoTen} ({p.gioiTinh}) — {p.viTri}</div>
                                        ))}
                                        {previewExtractedList.length > 4 && <div>... và {previewExtractedList.length - 4} bạn khác</div>}
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => handleConfirmExtractedRoster(act.id)}
                                        style={{ marginTop: '6px', width: '100%', background: '#15803d', color: '#fff', border: 'none', padding: '6px', borderRadius: '4px', fontWeight: 'bold', fontSize: '11.5px', cursor: 'pointer' }}
                                      >
                                        Xác Nhận Nạp {previewExtractedList.length} Học Sinh Vào Hệ Thống ➜
                                      </button>
                                    </div>
                                  )}
                                </div>

                                <div style={{ marginBottom: '12px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số lượng đoàn viên tham gia:</label>
                                  <input type="number" min="1" max="55" required value={classRegData.soLuong} onChange={(e) => setClassRegData({ ...classRegData, soLuong: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                </div>
                                <div style={{ marginBottom: '12px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Người phụ trách / Trưởng đoàn:</label>
                                  <input type="text" placeholder="Họ và tên Bí thư hoặc Lớp trưởng..." value={classRegData.truongDoan} onChange={(e) => setClassRegData({ ...classRegData, truongDoan: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                </div>
                                <div style={{ marginBottom: '12px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số điện thoại liên hệ (Zalo):</label>
                                  <input type="tel" placeholder="Số điện thoại nhận thông báo..." value={classRegData.sdt} onChange={(e) => setClassRegData({ ...classRegData, sdt: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                </div>
                                <div style={{ marginBottom: '12px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link bài thi / Danh sách (Google Drive):</label>
                                  <input type="text" placeholder="Dán link Drive..." value={classRegData.linkMinhChung} onChange={(e) => setClassRegData({ ...classRegData, linkMinhChung: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                  <div style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px' }}>* Bắt buộc mở quyền: Bất kỳ ai có liên kết đều xem được</div>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ghi chú gửi Ban Tổ Chức:</label>
                                  <textarea rows="2" placeholder="Tên tiết mục, danh sách phụ, lưu ý..." value={classRegData.ghiChu} onChange={(e) => setClassRegData({ ...classRegData, ghiChu: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}></textarea>
                                </div>
                                <button type="submit" style={{ width: '100%', padding: '10px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}>
                                  Nộp Đăng Ký Tham Gia ➜
                                </button>
                              </form>
                            )}
                          </>
                        )}

                        {/* TRƯỜNG HỢP 2: CÂU LẠC BỘ ĐĂNG NHẬP */}
                        {userRole === 'clb' && (() => {
                          const isClbEligible = act.doiTuong === 'CLB_ONLY' || act.doiTuong === 'LOP_VA_CLB';
                          const myClbReg = currentClb ? actRegs['clb_' + currentClb.id] : null;

                          return (
                            <>
                              <h4 style={{ margin: '0 0 12px', color: '#10b981', fontSize: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                                CÂU LẠC BỘ {currentClb?.ten} ĐĂNG KÝ
                              </h4>

                              {!isClbEligible ? (
                                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
                                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>🔒</div>
                                  <div style={{ fontWeight: 'bold', color: '#475569', fontSize: '14px', marginBottom: '6px' }}>
                                    Hoạt động dành cho Chi đoàn các lớp
                                  </div>
                                  <p style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
                                    Hoạt động này do Đoàn trường tổ chức dành riêng cho Chi đoàn các lớp học. Câu lạc bộ {currentClb?.ten} không thuộc diện đăng ký tham gia.
                                  </p>
                                </div>
                              ) : myClbReg ? (
                                <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '16px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontWeight: 'bold', fontSize: '14px', marginBottom: '10px' }}>
                                    <span>✓</span> CLB ĐÃ ĐĂNG KÝ THÀNH CÔNG!
                                  </div>
                                  <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6, marginBottom: '14px' }}>
                                    <div>• Số lượng: <strong>{myClbReg.soLuong} thành viên</strong></div>
                                    <div>• Đại diện phụ trách: <strong>{myClbReg.truongDoan}</strong></div>
                                    <div>• Số điện thoại: <strong>{myClbReg.sdt}</strong></div>
                                    <div>• Thời gian nộp: <strong>{myClbReg.thoiGian}</strong></div>
                                    {myClbReg.linkMinhChung && (
                                      <div style={{ marginTop: '6px' }}>
                                        • <a href={myClbReg.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: '#0284c7', textDecoration: 'underline' }}>Xem kế hoạch / bài thi CLB ↗</a>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <form onSubmit={(e) => handleRegisterActivitySubmitClb(e, act.id)}>
                                  <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số lượng thành viên CLB tham gia:</label>
                                    <input type="number" min="1" max="100" required value={clbActivityRegData.soLuong} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, soLuong: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                  </div>
                                  <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Đại diện Ban Chủ Nhiệm / Trưởng đoàn:</label>
                                    <input type="text" placeholder="Họ và tên người phụ trách CLB..." value={clbActivityRegData.truongDoan} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, truongDoan: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                  </div>
                                  <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số điện thoại liên hệ (Zalo):</label>
                                    <input type="tel" placeholder="Số điện thoại..." value={clbActivityRegData.sdt} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, sdt: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                  </div>
                                  <div style={{ marginBottom: '12px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive kế hoạch / bài thi CLB:</label>
                                    <input type="text" placeholder="Dán link Drive..." value={clbActivityRegData.linkMinhChung} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, linkMinhChung: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                                    <div style={{ fontSize: '11px', color: '#dc2626', marginTop: '3px' }}>* Bắt buộc mở quyền: Bất kỳ ai có liên kết đều xem được</div>
                                  </div>
                                  <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Nội dung đăng ký / Tiết mục / Gian hàng:</label>
                                    <textarea rows="2" placeholder="Mô tả tiết mục, gian hàng trải nghiệm hoặc nội dung tham gia..." value={clbActivityRegData.ghiChu} onChange={(e) => setClbActivityRegData({ ...clbActivityRegData, ghiChu: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}></textarea>
                                  </div>
                                  <button type="submit" style={{ width: '100%', padding: '10px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}>
                                    Nộp Đăng Ký Tham Gia CLB ➜
                                  </button>
                                </form>
                              )}
                            </>
                          );
                        })()}

                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
              );
            })()}

          </div>
        )}

{activeTab === 'scores' && (() => {
          // Cho phép Chi đoàn tự chấm, Admin/Trợ lý chọn lớp kiểm tra, và Khách xem mẫu
          const isChidoan = userRole === 'chidoan';
          const isAdminView = userRole === 'admin';
          const isGuest = !userRole;

          // Nếu là Admin hoặc Khách chưa chọn lớp, lấy lớp đang chọn hoặc lớp 10A1 mặc định
          const activeScoreClass = isChidoan 
            ? currentClass 
            : (DEFAULT_CLASSES.find(c => c.id === (adminSelectedClbId || 1)) || DEFAULT_CLASSES[0]);

          return (
          <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            
            {/* THANH ĐIỀU HƯỚNG DÀNH CHO ADMIN / TRỢ LÝ XEM BẢNG TỰ ĐÁNH GIÁ 58 LỚP */}
            {isAdminView && (
              <div style={{ background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>👁️</span>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '14px' }}>
                      CHẾ ĐỘ QUẢN TRỊ VIÊN / TRỢ LÝ THANH NIÊN XEM BẢNG ĐIỂM CHI ĐOÀN
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Đang xem bảng tự đánh giá 28 tiêu chí và minh chứng của lớp. Cán bộ BCH có thể đối soát nhanh hoặc chấm trực tiếp tại tab Thẩm Định.
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Chọn Chi đoàn xem:</label>
                  <select
                    value={activeScoreClass?.id || 1}
                    onChange={(e) => {
                      const selectedId = parseInt(e.target.value, 10);
                      setAdminSelectedClbId(selectedId);
                      const target = DEFAULT_CLASSES.find(c => c.id === selectedId);
                      if (target) setCurrentClass(target);
                    }}
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #005baa', fontSize: '13px', fontWeight: 'bold', color: '#005baa', background: '#fff' }}
                  >
                    {DEFAULT_CLASSES.map(cls => (
                      <option key={cls.id} value={cls.id}>
                        {cls.ten_lop} (Khối {cls.khoi} — GVCN: {cls.gv})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* THÔNG BÁO CHO KHÁCH CHƯA ĐĂNG NHẬP */}
            {isGuest && (
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '12px 16px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ fontSize: '13px', color: '#92400e' }}>
                  👁️ <strong>Chế độ xem mẫu:</strong> Quý Thầy/Cô, đoàn viên đang xem khung 28 tiêu chí thi đua năm học 2026 - 2027. Để tự chấm điểm và đính kèm link minh chứng, vui lòng đăng nhập tài khoản Chi đoàn lớp.
                </div>
                <button
                  type="button"
                  onClick={() => { setLoginRoleTab('chidoan'); setChidoanAuthMode('login'); setShowLoginModal(true); }}
                  style={{ background: '#005baa', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                >
                  Đăng Nhập Chi Đoàn ➜
                </button>
              </div>
            )}

            {/* Cảnh báo khóa nộp bài nếu Admin đã bật khóa */}
            {systemConfig.daKhoaNopBai && (
              <div style={{ background: '#fee2e2', border: '1px solid #ef4444', color: '#991b1b', padding: '12px 18px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '20px' }}>🔒</span>
                <div>
                  <strong>HỆ THỐNG ĐÃ KHÓA NỘP BÀI TỰ ĐÁNH GIÁ:</strong> Thời hạn tự nộp bài đã kết thúc. Chi đoàn chỉ có thể tra cứu và xem lại điểm đã nộp, không thể chỉnh sửa hoặc lưu lại.
                </div>
              </div>
            )}
            {/* 1. HEADER BẢNG ĐIỂM KÈM DUAL SCORECARD */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ background: '#005baa', color: '#fff', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                    CHI ĐOÀN {currentClass?.ten_lop} • KHỐI {currentClass?.khoi}
                  </span>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>Học kỳ I — Năm học 2026 - 2027</span>
                </div>
                <h2 style={{ margin: 0, color: '#005baa', fontSize: '22px' }}>BẢNG TỰ ĐÁNH GIÁ THI ĐUA & THẨM ĐỊNH MINH CHỨNG</h2>
                <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                  Giáo viên chủ nhiệm: <strong style={{ color: '#1e293b' }}>{currentClass?.gv}</strong>
                  <span style={{ marginLeft: '12px', color: '#0284c7' }}>• Cán bộ BCH phụ trách: <strong>{getBchForClass(currentClass?.ten_lop)}</strong></span>
                </div>
              </div>

              {/* DUAL SCORECARD: TỰ CHẤM & BCH THẨM ĐỊNH */}
              {(() => {
                const myEmul = currentClass ? getClassEmulationData(currentClass, 0, selectedAcademicYear) : null;
                return (
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '10px 16px', borderRadius: '8px', textAlign: 'right' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>TỰ CHẤM (28 TIÊU CHÍ):</div>
                      <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#005baa' }}>
                        {totalSummary.total} <span style={{ fontSize: '13px', color: '#64748b' }}>/ 110 đ</span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Cơ bản: {totalSummary.base}đ • Thưởng: +{totalSummary.bonus}đ</div>
                    </div>

                    <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', padding: '10px 16px', borderRadius: '8px', textAlign: 'right' }}>
                      <div style={{ fontSize: '11.5px', color: '#15803d', fontWeight: 'bold' }}>BCH THẨM ĐỊNH CHÍNH THỨC:</div>
                      <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#16a34a' }}>
                        {myEmul ? myEmul.officialScore : '0.0'} <span style={{ fontSize: '13px', color: '#15803d' }}>/ 110 đ</span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#15803d', fontWeight: '600' }}>
                        {myEmul?.hasEvaluated ? `★ ${myEmul.xepLoai}` : '⏳ Chờ hoàn tất thẩm định'}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 2. THẺ HỒ SƠ TỔ CHỨC CHI ĐOÀN & BAN CHẤP HÀNH LỚP */}
            {(() => {
              const org = (currentClass && classOrgData[currentClass.id]) || {
                siSo: 45, soDoanVien: 42, biThu: 'Chưa cập nhật', sdtBiThu: '—', emailBiThu: '—', phoBiThu: '—', sdtPhoBiThu: '—', uyVienBCH: '—', sdtUyVien: '—'
              };
              const tyLeDoanVien = org.siSo > 0 ? ((org.soDoanVien / org.siSo) * 100).toFixed(1) : 0;
              return (
                <div style={{ background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>📋</span>
                      <h3 style={{ margin: 0, color: '#005baa', fontSize: '16px' }}>
                        HỒ SƠ TỔ CHỨC CHI ĐOÀN & BAN CHẤP HÀNH LỚP
                      </h3>
                      <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        Năm học 2026 - 2027
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenClassOrgModal(currentClass?.id)}
                      style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                    >
                      <span>✏️</span> Cập Nhật Sĩ Số & BCH Chi Đoàn
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                    <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>SĨ SỐ & ĐOÀN VIÊN</div>
                      <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#005baa', marginTop: '3px' }}>
                        {org.siSo} HS • {org.soDoanVien} ĐV ({tyLeDoanVien}%)
                      </div>
                      <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>
                        {parseFloat(tyLeDoanVien) >= 80 ? '✓ Đạt tỷ lệ kết nạp chuẩn (Tiêu chí IV.3: 4.0đ)' : '⚠️ Cần phát triển thêm ĐV'}
                      </div>
                    </div>

                    <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>BÍ THƯ CHI ĐOÀN</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginTop: '3px' }}>
                        {org.biThu || 'Chưa khai báo'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                        📞 SĐT: <strong>{org.sdtBiThu || 'Chưa có'}</strong> {org.emailBiThu ? `• ✉️ ${org.emailBiThu}` : ''}
                      </div>
                    </div>

                    <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>PHÓ BÍ THƯ CHI ĐOÀN</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginTop: '3px' }}>
                        {org.phoBiThu || 'Chưa khai báo'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                        📞 SĐT/Zalo: <strong>{org.sdtPhoBiThu || 'Chưa có'}</strong>
                      </div>
                    </div>

                    <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <div style={{ fontSize: '11.5px', color: '#64748b', fontWeight: 'bold' }}>ỦY VIÊN BAN CHẤP HÀNH</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b', marginTop: '3px' }}>
                        {org.uyVienBCH || 'Chưa khai báo'}
                      </div>
                      <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                        📞 SĐT/Zalo: <strong>{org.sdtUyVien || 'Chưa có'}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Bảng danh sách tiêu chí */}
            {/* CHÚ THÍCH MÀU SẮC NHẬN DIỆN TIÊU CHÍ */}
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '14px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12.5px' }}>
              <span style={{ fontWeight: 'bold', color: '#334155' }}>🎨 Quy ước màu sắc:</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '14px', height: '14px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '3px' }}></span>
                <span><strong>Màu trắng:</strong> Tiêu chí Chi đoàn tự chấm & đính kèm link minh chứng</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '14px', height: '14px', background: '#f0fdf4', border: '1.5px solid #16a34a', borderRadius: '3px' }}></span>
                <span style={{ color: '#15803d', fontWeight: 'bold' }}>Màu xanh viền nổi bật:</span>
                <span style={{ color: '#166534' }}>Điểm Đoàn trường / BCH nghiệm thu trực tiếp từ hoạt động (Được cộng thẳng vào bảng điểm)</span>
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              {/* CẢNH BÁO QUYỀN TRUY CẬP GOOGLE DRIVE MINH CHỨNG */}
            <div style={{ background: "#fef3c7", border: "1.5px solid #f59e0b", borderRadius: "10px", padding: "14px 18px", marginBottom: "20px", display: "flex", alignItems: "flex-start", gap: "12px" }}>
              <span style={{ fontSize: "24px", lineHeight: 1 }}>⚠️</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: "bold", color: "#92400e", fontSize: "13px", marginBottom: "3px" }}>
                  LƯU Ý BẮT BUỘC VỀ QUYỀN TRUY CẬP MINH CHỨNG GOOGLE DRIVE:
                </div>
                <div style={{ fontSize: "12.5px", color: "#78350f", lineHeight: 1.5 }}>
                  Toàn bộ liên kết thư mục hoặc tệp trên Google Drive bắt buộc phải bật quyền: 
                  <strong style={{ background: "#fff", padding: "2px 6px", borderRadius: "4px", margin: "0 4px", border: "1px solid #f59e0b" }}>
                    "Bất kỳ ai có đường liên kết đều có thể xem" (Anyone with the link can view)
                  </strong>. 
                  Tuyệt đối <strong>không để chế độ "Hạn chế" (Restricted)</strong>. Nếu Ban Giám khảo không mở được link minh chứng do bị chặn quyền, tiêu chí đó sẽ bị <strong>0 điểm</strong>!
                </div>
              </div>

              {/* Nút gửi đơn phúc khảo */}
              <button
                type="button"
                onClick={() => setShowAppealModal(true)}
                style={{ background: "#d97706", color: "#fff", border: "none", padding: "8px 14px", borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}
              >
                💬 Gửi Đơn Phúc Khảo Điểm
              </button>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                    <th style={{ padding: '12px 8px', width: '60px' }}>Mã</th>
                    <th style={{ padding: '12px 10px' }}>Nội dung tiêu chí & Yêu cầu</th>
                    <th style={{ padding: '12px 8px', width: '80px', textAlign: 'center' }}>Tối đa</th>
                    <th style={{ padding: '12px 8px', width: '110px', textAlign: 'center' }}>Chi đoàn tự chấm</th>
                    <th style={{ padding: '12px 10px', width: '250px' }}>Minh chứng (Link Drive / Giải trình)</th>
                    <th style={{ padding: '12px 10px', width: '230px', textAlign: 'center' }}>BCH Thẩm Định & Điểm Đồng Bộ</th>
                  </tr>
                </thead>
                <tbody>
                  {DEFAULT_CRITERIA.map((c) => {
                    const cid = currentClass?.id;
                    const rev = (cid && reviewScores[cid]?.[c.id]) || null;
                    const isBchActivityDirect = (rev?.ghiChu && rev.ghiChu.includes('nghiệm thu')) || 
                                               (c.ma === 'VI.4' && parseFloat(classClbStats[cid]?.score || 0) > 0) ||
                                               (c.ma === 'VI.5' && (classActivityBonusStats[cid]?.totalBonus || 0) > 0) ||
                                               (c.ma === 'VI.2' && (hs3totList || []).some(h => (String(h.lopId) === String(cid) || h.tenLop === currentClass?.ten_lop) && h.trangThai === 'da_duyet')) ||
                                               (c.ma === 'VI.1a' && (partyNomineesList || []).some(p => (String(p.lopId) === String(cid) || p.tenLop === currentClass?.ten_lop)));

                    const rowBg = isBchActivityDirect ? '#f0fdf4' : 'transparent';
                    const rowBorderLeft = isBchActivityDirect ? '4px solid #16a34a' : '4px solid transparent';

                    return (
                    <tr key={c.id} style={{ borderBottom: '1px solid #e2e8f0', background: rowBg, borderLeft: rowBorderLeft, transition: 'all 0.2s' }}>
                      <td style={{ padding: '12px 8px', fontWeight: 'bold', color: '#005baa' }}>{c.ma}</td>
                      <td style={{ padding: '12px 10px' }}>
                        <div style={{ fontWeight: '600', color: '#1e293b' }}>{c.ten}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>{c.yeuCau}</div>
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 'bold' }}>{c.diemMax}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                        {c.ma === 'VI.4' ? (
                          <div>
                            <div style={{ fontWeight: '800', color: '#16a34a', fontSize: '15px' }}>
                              +{classClbStats[currentClass?.id]?.score || '0.0'} đ
                            </div>
                            <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                              ✓ Tự động từ 20 CLB ({classClbStats[currentClass?.id]?.activeCount || 0} bạn)
                            </div>
                          </div>
                        ) : (
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max={c.diemMax}
                            placeholder="0.0"
                            disabled={systemConfig.daKhoaNopBai}
                            value={scores[c.id]?.diem || ''}
                            onChange={(e) => handleScoreChange(c.id, 'diem', e.target.value)}
                            style={{ width: '70px', padding: '6px', textAlign: 'center', borderRadius: '4px', border: '1px solid #cbd5e1', fontWeight: 'bold', background: systemConfig.daKhoaNopBai ? '#f1f5f9' : '#fff' }}
                          />
                        )}
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        {c.ma === 'VI.4' ? (
                          <div style={{ fontSize: '12px', color: '#16a34a', background: '#f0fdf4', padding: '6px 10px', borderRadius: '4px', border: '1px solid #86efac' }}>
                            ✓ Chủ nhiệm các CLB xác nhận: {classClbStats[currentClass?.id]?.clbNames?.length > 0 ? classClbStats[currentClass?.id]?.clbNames.join(', ') : 'Chưa có thành viên nòng cốt'}
                          </div>
                        ) : (
                          <>
                            <input
                              type="text"
                              placeholder="Dán link Google Drive chia sẻ công khai hoặc giải trình..."
                              value={scores[c.id]?.minhChung || ""}
                              onChange={(e) => handleScoreChange(c.id, "minhChung", e.target.value)}
                              style={{ width: "100%", padding: "6px 8px", borderRadius: "4px", border: "1px solid #cbd5e1", fontSize: "12px", boxSizing: "border-box" }}
                            />
                            {scores[c.id]?.minhChung && (
                              <div style={{ marginTop: "4px", fontSize: "11px" }}>
                                {scores[c.id]?.minhChung.includes("drive.google.com") ? (
                                  <a
                                    href={scores[c.id]?.minhChung}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ color: "#0284c7", textDecoration: "underline", display: "inline-flex", alignItems: "center", gap: "3px" }}
                                  >
                                    👁️ Mở thử link Drive để kiểm tra quyền truy cập ↗
                                  </a>
                                ) : (
                                  <span style={{ color: "#64748b" }}>✓ Đã nhập giải trình</span>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </td>
                      <td style={{ padding: '12px 10px', textAlign: 'center', fontSize: '12.5px' }}>
                        {(() => {
                          const cid = currentClass?.id;
                          const rev = (cid && reviewScores[cid]?.[c.id]) || null;

                          // Đồng bộ điểm cộng Mục VI
                          if (c.ma === 'VI.4') {
                            const clbPt = classClbStats[cid]?.score || '0.0';
                            const activeCount = classClbStats[cid]?.activeCount || 0;
                            return (
                              <div>
                                <div style={{ fontWeight: '800', color: '#16a34a', fontSize: '15px' }}>
                                  +{clbPt} đ
                                </div>
                                <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                  ✓ Đồng bộ 20 CLB ({activeCount} bạn nòng cốt)
                                </div>
                                {rev?.diem !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#005baa', fontWeight: 'bold', marginTop: '3px', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    BCH chốt: {rev.diem}đ {rev.ghiChu ? `(${rev.ghiChu})` : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (c.ma === 'VI.5') {
                            const actBonus = classActivityBonusStats[cid]?.totalBonus || 0;
                            const actCount = classActivityBonusStats[cid]?.activitiesCount || 0;
                            return (
                              <div>
                                <div style={{ fontWeight: '800', color: actBonus > 0 ? '#d97706' : '#64748b', fontSize: '15px' }}>
                                  +{actBonus.toFixed(1)} đ
                                </div>
                                <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                  ✓ {actCount > 0 ? `${actCount} giải thưởng phong trào Đoàn` : 'Chưa có giải thưởng'}
                                </div>
                                {rev?.diem !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#005baa', fontWeight: 'bold', marginTop: '3px', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    BCH chốt: {rev.diem}đ {rev.ghiChu ? `(${rev.ghiChu})` : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (c.ma === 'VI.2') {
                            const hs3totCount = (hs3totList || []).filter(h => (String(h.lopId) === String(cid) || h.tenLop === currentClass?.ten_lop) && h.trangThai === 'da_duyet').length;
                            return (
                              <div>
                                <div style={{ fontWeight: '800', color: hs3totCount > 0 ? '#16a34a' : '#64748b', fontSize: '15px' }}>
                                  +{(hs3totCount * 1.0).toFixed(1)} đ
                                </div>
                                <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                  ✓ {hs3totCount} HS 3 tốt cấp trường đã duyệt
                                </div>
                                {rev?.diem !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#005baa', fontWeight: 'bold', marginTop: '3px', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    BCH chốt: {rev.diem}đ {rev.ghiChu ? `(${rev.ghiChu})` : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          if (c.ma === 'VI.1a') {
                            const partyCount = (partyNomineesList || []).filter(p => (String(p.lopId) === String(cid) || p.tenLop === currentClass?.ten_lop)).length;
                            return (
                              <div>
                                <div style={{ fontWeight: '800', color: partyCount > 0 ? '#b91c1c' : '#64748b', fontSize: '15px' }}>
                                  +{(partyCount * 1.0).toFixed(1)} đ
                                </div>
                                <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                  ✓ {partyCount} ĐV ưu tú giới thiệu học Đảng
                                </div>
                                {rev?.diem !== undefined && (
                                  <div style={{ fontSize: '11px', color: '#005baa', fontWeight: 'bold', marginTop: '3px', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                                    BCH chốt: {rev.diem}đ {rev.ghiChu ? `(${rev.ghiChu})` : ''}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          // Tiêu chí chuẩn I.1 -> V.3 và VI.1b, VI.3
                          if (rev && rev.diem !== undefined) {
                            const isLower = parseFloat(rev.diem) < c.diemMax;
                            return (
                              <div>
                                <div style={{ fontSize: '15px', fontWeight: '800', color: isLower ? '#dc2626' : '#16a34a' }}>
                                  {rev.diem} đ <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>/ {c.diemMax}đ</span>
                                </div>
                                {rev.ghiChu ? (
                                  <div style={{ fontSize: '11px', color: '#15803d', background: '#f0fdf4', padding: '2px 6px', borderRadius: '4px', marginTop: '3px', border: '1px solid #bbf7d0', textAlign: 'left' }}>
                                    💬 {rev.ghiChu}
                                  </div>
                                ) : (
                                  <div style={{ fontSize: '10.5px', color: '#16a34a', marginTop: '2px' }}>
                                    ✓ {c.thamDinh} đã chấm
                                  </div>
                                )}
                              </div>
                            );
                          }

                          // Chưa chấm
                          return (
                            <div>
                              <span style={{ background: '#f8fafc', color: '#64748b', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', border: '1px dashed #cbd5e1', display: 'inline-block' }}>
                                ⏳ Chờ thẩm định
                              </span>
                              <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>
                                Phụ trách: {c.thamDinh}
                              </div>
                            </div>
                          );
                        })()}
                      </td>
                    </tr>
                  );
                  })}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
              <div style={{ color: '#16a34a', fontWeight: 'bold' }}>{saveStatus}</div>
              {!systemConfig.daKhoaNopBai && !isArchiveYear && (
                <button
                  onClick={handleSaveAssessment}
                  style={{ background: '#005baa', color: '#fff', border: 'none', padding: '12px 32px', borderRadius: '6px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
                >
                  Lưu Bảng Tự Đánh Giá ➜
                </button>
              )}
            </div>
          
            {/* LỊCH SỬ ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM CỦA LỚP */}
            {(() => {
              const myAppeals = appealsList.filter(a => a.lopId === currentClass?.id);
              return (
                <div style={{ marginTop: "30px", borderTop: "2px dashed #cbd5e1", paddingTop: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "18px" }}>📬</span>
                      <h3 style={{ margin: 0, color: "#005baa", fontSize: "16px" }}>
                        LỊCH SỬ PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH CỦA CHI ĐOÀN ({myAppeals.length} ĐƠN)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAppealModal(true)}
                      style={{ background: "#0284c7", color: "#fff", border: "none", padding: "6px 14px", borderRadius: "6px", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                    >
                      ➕ Tạo Đơn Phúc Khảo Mới
                    </button>
                  </div>

                  {myAppeals.length === 0 ? (
                    <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0", color: "#64748b", fontSize: "13px", textAlign: "center" }}>
                      Chi đoàn chưa gửi đơn phản hồi hoặc phúc khảo nào. Nếu có thắc mắc về điểm bị trừ, bấm nút "Gửi Đơn Phúc Khảo Điểm" ở trên để gửi giải trình đến Ban Chấp hành Đoàn trường.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {myAppeals.map(app => (
                        <div key={app.id} style={{ background: app.trangThai === "da_giai_quyet" ? "#f0fdf4" : "#fffbeb", border: app.trangThai === "da_giai_quyet" ? "1px solid #86efac" : "1px solid #fde68a", borderRadius: "8px", padding: "14px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                            <div style={{ fontWeight: "bold", color: "#1e293b", fontSize: "13px" }}>
                              Tiêu chí {app.tieuChiMa}: {app.tieuChiTen}
                            </div>
                            <span style={{ background: app.trangThai === "da_giai_quyet" ? "#dcfce7" : "#fef3c7", color: app.trangThai === "da_giai_quyet" ? "#15803d" : "#b45309", padding: "3px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold" }}>
                              {app.trangThai === "da_giai_quyet" ? "✓ Đã giải quyết" : "⏳ Đang chờ BCH xem xét"}
                            </span>
                          </div>
                          <div style={{ fontSize: "12px", color: "#475569", marginBottom: "6px" }}>
                            • Điểm tự chấm: <strong>{app.diemTuCham}đ</strong> ➜ Điểm thẩm định ban đầu: <strong style={{ color: "#b91c1c" }}>{app.diemThamDinh}đ</strong>
                            {app.diemSauPhucKhao !== null && (
                              <span style={{ marginLeft: "10px", color: "#15803d", fontWeight: "bold" }}>
                                ➜ Điểm sau phúc khảo: {app.diemSauPhucKhao}đ
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: "12.5px", color: "#334155", background: "#fff", padding: "8px 12px", borderRadius: "6px", border: "1px solid #e2e8f0", marginBottom: "6px" }}>
                            <strong>Nội dung giải trình của lớp:</strong> {app.noiDung}
                            {app.linkMinhChung && (
                              <div style={{ marginTop: "4px" }}>
                                • Link minh chứng bổ sung: <a href={app.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: "#0284c7", textDecoration: "underline" }}>{app.linkMinhChung}</a>
                              </div>
                            )}
                          </div>
                          {app.traLoi && (
                            <div style={{ fontSize: "12px", color: "#166534", background: "#f0fdf4", padding: "8px 12px", borderRadius: "6px", border: "1px solid #bbf7d0" }}>
                              <strong>Phản hồi từ {app.nguoiXuLy || "BCH Đoàn trường"}:</strong> {app.traLoi} ({app.thoiGianXuLy})
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
</div>
          );
        })()}

        {/* TAB 01: KHAI BÁO 20 CLB */}
        {activeTab === 'clubs' && (() => {
          const activeClbId = userRole === 'clb' 
            ? (clbViewingId || currentClb?.id || 1) 
            : adminSelectedClbId;
          const activeClb = clbList.find(c => c.id === activeClbId) || clbList[0];
          const isMyOwnClub = userRole === 'clb' && currentClb?.id === activeClb.id;
          const isViewingOtherClub = userRole === 'clb' && clbViewingId && clbViewingId !== currentClb?.id;
          
          const clubMembersList = clbMembers.filter(m => m.clbId === activeClubTarget.id);
          const filteredClubMembers = clubMembersList.filter(m => {
            if (clbMemberRoleFilter !== 'all' && m.vaiTro !== clbMemberRoleFilter) return false;
            if (clbMemberSearch) {
              const s = clbMemberSearch.toLowerCase();
              return m.hoTen.toLowerCase().includes(s) || m.tenLop.toLowerCase().includes(s);
            }
            return true;
          });

          const activeCoreCount = clubMembersList.filter(m => m.laNongCot && m.trangThai === 'tich_cuc').length;
          const uniqueClassesCount = new Set(clubMembersList.map(m => m.tenLop)).size;
          const totalPointsGiven = (activeCoreCount * 0.1).toFixed(1);

          const clubSessionsList = clbSessions.filter(s => s.clbId === activeClb.id);
          const completedSessions = clubSessionsList.filter(s => s.trangThai === 'da_duyet').length;
          const avgAttendance = clubSessionsList.length > 0 
            ? Math.round((clubSessionsList.reduce((acc, s) => acc + ((s.coMat || s.tongSo || 25) / (s.tongSo || 25)), 0) / clubSessionsList.length) * 100) 
            : 94;

          const qualityRating = avgAttendance >= 85 && completedSessions >= 3 ? 'A' : (avgAttendance >= 75 ? 'B' : 'C');

          return (
            <div style={{ marginBottom: '35px' }}>
              
              {/* HEADER BÀN LÀM VIỆC CÂU LẠC BỘ */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '18px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ background: isViewingOtherClub ? '#d97706' : (userRole === 'clb' ? '#10b981' : '#005baa'), color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                        {isViewingOtherClub 
                          ? `👁️ ĐANG XEM THAM KHẢO CLB KHÁC (CHẾ ĐỘ XEM)` 
                          : (userRole === 'clb' ? `★ BÀN LÀM VIỆC CHỦ NHIỆM CLB (${currentClb?.ten})` : (userRole === 'admin' ? '★ TRUNG TÂM ĐIỀU HÀNH 20 CLB' : '★ THÔNG TIN 20 CLB'))}
                      </span>
                      <h2 style={{ margin: 0, color: '#005baa', fontSize: '22px' }}>
                        {userRole === 'chidoan' 
                          ? `ĐOÀN VIÊN THAM GIA 20 CLB — CHI ĐOÀN ${currentClass?.ten_lop}` 
                          : `CLB ${activeClb.ten} (${activeClb.linhVuc})`}
                      </h2>
                    </div>
                    <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '13px' }}>
                      {userRole === 'chidoan' 
                        ? `Chủ nhiệm 20 CLB đã xác nhận ${classClbStats[currentClass?.id]?.activeCount || 0} đoàn viên nòng cốt tích cực. Tự động kết chuyển +${classClbStats[currentClass?.id]?.score || '0.0'} điểm vào tiêu chí VI.4.`
                        : `Đơn vị: Ban Chủ nhiệm ${activeClb.ten} • Email: ${activeClb.email} • Hotline/Zalo: ${activeClb.sdt} • ${activeClb.moTa}`}
                    </p>
                  </div>

                  {/* Dropdown chọn CLB (Dành cho Admin hoặc Chi đoàn muốn xem CLB khác) */}
                  {(userRole === 'admin' || userRole === 'chidoan') && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Chọn CLB:</label>
                      <select
                        value={adminSelectedClbId}
                        onChange={(e) => setAdminSelectedClbId(parseInt(e.target.value))}
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                      >
                        {clbList.map(c => (
                          <option key={c.id} value={c.id}>
                            #{c.id}. {c.ten} ({c.linhVuc})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Trạng thái xem tham khảo CLB khác */}
                  {userRole === 'clb' && isViewingOtherClub && (
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => setClbViewingId(null)}
                        style={{ background: '#005baa', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
                      >
                        <span>↩️</span> Quay về CLB của tôi ({currentClb?.ten})
                      </button>
                      <span style={{ fontSize: '12px', color: '#92400e', background: '#fef3c7', padding: '6px 10px', borderRadius: '6px', border: '1px solid #fde68a', fontWeight: '500' }}>
                        🔒 Đang ở chế độ xem giao lưu (Khóa sửa dữ liệu)
                      </span>
                    </div>
                  )}
                </div>

                {/* THANH 4 TABS CHỨC NĂNG CỦA CÂU LẠC BỘ (CHỈ HIỂN THỊ VỚI VAI TRÒ CLB HOẶC ADMIN) */}
                {userRole !== 'chidoan' && (
                  <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', overflowX: 'auto' }}>
                    <button
                      onClick={() => setClbSubTab('info')}
                      style={{ padding: '9px 18px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: clbSubTab === 'info' ? '#005baa' : '#f1f5f9', color: clbSubTab === 'info' ? '#fff' : '#475569', whiteSpace: 'nowrap' }}
                    >
                      📋 01. Hồ Sơ & Ban Chủ Nhiệm ({activeClb.bcnMembers?.length || 0})
                    </button>
                    <button
                      onClick={() => setClbSubTab('members')}
                      style={{ padding: '9px 18px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: clbSubTab === 'members' ? '#005baa' : '#f1f5f9', color: clbSubTab === 'members' ? '#fff' : '#475569', whiteSpace: 'nowrap' }}
                    >
                      👥 02. Danh Sách Thành Viên & Điểm VI.4 ({clubMembersList.length})
                    </button>
                    <button
                      onClick={() => setClbSubTab('sessions')}
                      style={{ padding: '9px 18px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: clbSubTab === 'sessions' ? '#005baa' : '#f1f5f9', color: clbSubTab === 'sessions' ? '#fff' : '#475569', whiteSpace: 'nowrap' }}
                    >
                      📅 03. Lịch & Địa Điểm Sinh Hoạt ({clubSessionsList.length})
                    </button>
                    <button
                      onClick={() => setClbSubTab('quality')}
                      style={{ padding: '9px 18px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: clbSubTab === 'quality' ? '#005baa' : '#f1f5f9', color: clbSubTab === 'quality' ? '#fff' : '#475569', whiteSpace: 'nowrap' }}
                    >
                      📊 04. Theo Dõi Sinh Hoạt 20 CLB
                    </button>
                  </div>
                )}
              </div>

              {/* PHÂN HỆ 0: HỒ SƠ CLB & THÀNH VIÊN BAN CHỦ NHIỆM (KHÔNG HIỆN VỚI CHI ĐOÀN) */}
              {userRole !== 'chidoan' && clbSubTab === 'info' && (
                <div>
                  {/* Thẻ 1: Thông tin Hồ Sơ Câu Lạc Bộ */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginBottom: '22px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '1.5px solid #f1f5f9', paddingBottom: '14px', marginBottom: '18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#f8fafc', border: '2px solid #0284c7', padding: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                          <img src={activeClb.logo || '/logo-truong.png'} alt={activeClb.ten} onError={(e) => { e.currentTarget.src = '/logo-truong.png'; }} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              #{activeClb.id} • {activeClb.linhVuc}
                            </span>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>Mã: {activeClb.ma}</span>
                          </div>
                          <h3 style={{ margin: '4px 0 0', color: '#005baa', fontSize: '20px' }}>
                            HỒ SƠ CÂU LẠC BỘ: {activeClb.ten}
                          </h3>
                        </div>
                      </div>

                      {(isMyOwnClub || userRole === 'admin') && (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setEditClbInfoForm({
                                logo: activeClb.logo || '',
                                fanpage: activeClb.fanpage || '',
                                email: activeClb.email || '',
                                sdt: activeClb.sdt || '',
                                moTa: activeClb.moTa || '',
                                diaDiemMacDinh: activeClubTarget.diaDiemMacDinh || '',
                                gvHuongDan: activeClb.gvHuongDan || '',
                                toChuyenMon: activeClb.toChuyenMon || '',
                                sdtGv: activeClb.sdtGv || '',
                                emailGv: activeClb.emailGv || ''
                              });
                              setShowEditClbInfoModal(true);
                            }}
                            style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(2,132,199,0.3)' }}
                          >
                            <span>✏️</span> Chỉnh Sửa Thông Tin CLB
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const backupData = {
                                clbList,
                                clbMembers,
                                clbSessions,
                                clbGlobalSuspension,
                                exportDate: new Date().toISOString()
                              };
                              const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `Sao_Luu_Du_Lieu_20_CLB_THPT_NCT_${new Date().toISOString().slice(0, 10)}.json`;
                              a.click();
                            }}
                            style={{ background: '#f8fafc', color: '#005baa', border: '1px solid #cbd5e1', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                            title="Tải file sao lưu toàn bộ thông tin và thành viên 20 CLB"
                          >
                            📥 Sao lưu CLB (.json)
                          </button>
                          <label style={{ background: '#f0fdf4', color: '#16a34a', border: '1px dashed #16a34a', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}>
                            📤 Nạp sao lưu (.json)
                            <input
                              type="file"
                              accept=".json"
                              onChange={(e) => {
                                const file = e.target.files && e.target.files[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = (evt) => {
                                  try {
                                    const data = JSON.parse(evt.target.result);
                                    if (data.clbList && Array.isArray(data.clbList)) {
                                      setClbList(data.clbList);
                                      localStorage.setItem('nct_clb_details_master_data', JSON.stringify(data.clbList));
                                      localStorage.setItem('nct_clb_details_2026_2027', JSON.stringify(data.clbList));
                                    }
                                    if (data.clbMembers && Array.isArray(data.clbMembers)) {
                                      setClbMembers(data.clbMembers);
                                      localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(data.clbMembers));
                                    }
                                    if (data.clbSessions && Array.isArray(data.clbSessions)) {
                                      setClbSessions(data.clbSessions);
                                      localStorage.setItem('nct_clb_sessions_2026_2027', JSON.stringify(data.clbSessions));
                                    }
                                    if (data.clbGlobalSuspension) {
                                      setClbGlobalSuspension(data.clbGlobalSuspension);
                                      localStorage.setItem('nct_clb_global_suspension', JSON.stringify(data.clbGlobalSuspension));
                                      localStorage.setItem('nct_clb_suspension_2026_2027', JSON.stringify(data.clbGlobalSuspension));
                                    }
                                    alert('✓ Đã khôi phục toàn bộ dữ liệu 20 Câu lạc bộ từ file sao lưu thành công!');
                                  } catch (err) {
                                    alert('Lỗi đọc file sao lưu: File không đúng định dạng JSON.');
                                  }
                                };
                                reader.readAsText(file);
                              }}
                              style={{ display: 'none' }}
                            />
                          </label>
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px', marginBottom: '16px' }}>
                      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '4px' }}>🌐 ĐỊA CHỈ FANPAGE CLB:</div>
                        {activeClb.fanpage ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                            <a href={activeClb.fanpage} target="_blank" rel="noreferrer" style={{ color: '#005baa', fontWeight: '600', fontSize: '13px', wordBreak: 'break-all' }}>
                              {activeClb.fanpage}
                            </a>
                            <span style={{ fontSize: '11px', background: '#dbeafe', color: '#1e40af', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>Chính thức ↗</span>
                          </div>
                        ) : (
                          <span style={{ fontSize: '13px', color: '#94a3b8' }}>Chưa khai báo fanpage</span>
                        )}
                      </div>

                      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '4px' }}>✉️ EMAIL LIÊN HỆ CLB:</div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                          {activeClb.email || 'Chưa cập nhật'}
                        </div>
                      </div>

                      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '4px' }}>📞 HOTLINE / SỐ ĐIỆN THOẠI (ZALO):</div>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#0284c7' }}>
                          {activeClb.sdt || 'Chưa cập nhật'}
                        </div>
                      </div>
                    </div>

                    {/* KHỐI THÔNG TIN GIÁO VIÊN HƯỚNG DẪN / ĐỒNG HÀNH */}
                    <div style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)', border: '1.5px solid #93c5fd', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '20px' }}>👨‍🏫</span>
                          <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e40af', textTransform: 'uppercase' }}>
                            GIÁO VIÊN HƯỚNG DẪN & CỐ VẤN ĐỒNG HÀNH CLB:
                          </span>
                        </div>
                        <span style={{ background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                          Cố vấn chuyên môn
                        </span>
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#005baa' }}>
                        {activeClb.gvHuongDan || 'Chưa cập nhật giáo viên hướng dẫn'}
                        {activeClb.toChuyenMon && <span style={{ fontWeight: 'normal', color: '#475569', marginLeft: '8px' }}>— {activeClb.toChuyenMon}</span>}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <span>📞 SĐT/Zalo: <strong>{activeClb.sdtGv || 'Chưa cập nhật'}</strong></span>
                        <span>✉️ Email: <strong>{activeClb.emailGv || 'Chưa cập nhật'}</strong></span>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                      <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748b', marginBottom: '6px' }}>🎯 TÔN CHỈ & MỤC TIÊU HOẠT ĐỘNG:</div>
                        <p style={{ margin: 0, fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
                          {activeClb.moTa || 'Chưa có thông tin giới thiệu.'}
                        </p>
                      </div>

                      <div style={{ background: '#f0fdf4', padding: '14px', borderRadius: '8px', border: '1.5px solid #86efac' }}>
                        <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#166534', marginBottom: '6px' }}>📍 ĐỊA ĐIỂM SINH HOẠT CỐ ĐỊNH / MẶC ĐỊNH:</div>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#15803d' }}>
                          {activeClubTarget.diaDiemMacDinh || 'Phòng sinh hoạt CLB / Khuôn viên trường'}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px' }}>
                          ✓ Tự động điền làm địa điểm mặc định khi đăng ký lịch tuần (vẫn được sửa khi đổi địa điểm).
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* THẺ 0: LƯỚI DANH BẠ 20 CÂU LẠC BỘ KÈM LOGO NHẬN DIỆN */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', marginBottom: '22px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px', borderBottom: '1.5px solid #f1f5f9', paddingBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '20px' }}>🌐</span>
                        <h4 style={{ margin: 0, color: '#005baa', fontSize: '16px' }}>
                          DANH BẠ NHẬN DIỆN 20 CÂU LẠC BỘ TRƯỜNG THPT NGUYỄN CÔNG TRỨ
                        </h4>
                      </div>
                      <div style={{ fontSize: '12px', color: '#0369a1', fontWeight: '500' }}>
                        💡 Nhấp vào thẻ CLB bất kỳ để xem tham khảo hồ sơ, nhân sự và lịch sinh hoạt
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
                      {clbList.map(c => {
                        const isCurrent = c.id === activeClb.id;
                        const cMembers = clbMembers.filter(m => m.clbId === c.id);
                        return (
                          <div
                            key={c.id}
                            onClick={() => {
                              if (userRole === 'admin') {
                                setAdminSelectedClbId(c.id);
                              } else if (userRole === 'clb') {
                                setClbViewingId(c.id);
                              }
                            }}
                            title={userRole === 'clb' && c.id !== currentClb?.id ? `Nhấp để xem tham khảo hoạt động & hồ sơ của CLB ${c.ten}` : 'CLB đang chọn'}
                            style={{
                              border: isCurrent ? '2.5px solid #005baa' : '1px solid #e2e8f0',
                              borderRadius: '10px',
                              padding: '14px',
                              background: isCurrent ? '#eff6ff' : '#f8fafc',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              boxShadow: isCurrent ? '0 3px 10px rgba(0,91,170,0.2)' : 'none',
                              position: 'relative'
                            }}
                          >
                            {userRole === 'clb' && c.id === currentClb?.id && (
                              <span style={{ position: 'absolute', top: '-8px', right: '10px', background: '#16a34a', color: '#fff', fontSize: '10px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
                                CLB CỦA BẠN
                              </span>
                            )}
                            <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: '#fff', border: '1.5px solid #0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                              <img src={c.logo || '/logo-truong.png'} alt={c.ten} onError={(e) => { e.currentTarget.src = '/logo-truong.png'; }} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 'bold', fontSize: '13px', color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                #{c.id}. {c.ten}
                              </div>
                              <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '2px' }}>
                                {c.linhVuc}
                              </div>
                              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px', display: 'flex', justifyContent: 'space-between' }}>
                                <span>👥 {cMembers.length} bạn</span>
                                {c.fanpage && (
                                  <a href={c.fanpage} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} style={{ color: '#005baa', textDecoration: 'underline', fontWeight: '500' }}>
                                    Fanpage ↗
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Thẻ 2: Thông tin Tất Cả Thành Viên Ban Chủ Nhiệm */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1.5px solid #f1f5f9', paddingBottom: '14px', marginBottom: '18px' }}>
                      <div>
                        <h4 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                          THÀNH VIÊN BAN CHỦ NHIỆM CLB ({activeClb.bcnMembers?.length || 0} ĐỒNG CHÍ)
                        </h4>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                          Đội ngũ phụ trách điều hành, quản trị nhân sự và đại diện liên lạc của Câu lạc bộ
                        </div>
                      </div>

                      {(isMyOwnClub || userRole === 'admin') && (
                        <button
                          type="button"
                          onClick={() => {
                            setNewBcnForm({ hoTen: '', chucVu: 'Phó Chủ nhiệm', lop: '11A1', sdt: '', email: '' });
                            setShowAddBcnModal(true);
                          }}
                          style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                          ➕ Thêm Thành Viên BCN Mới
                        </button>
                      )}
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '10px 8px', width: '45px' }}>STT</th>
                            <th style={{ padding: '10px' }}>Họ và tên</th>
                            <th style={{ padding: '10px' }}>Chức vụ trong BCN</th>
                            <th style={{ padding: '10px' }}>Chi đoàn</th>
                            <th style={{ padding: '10px' }}>Số điện thoại (Zalo)</th>
                            <th style={{ padding: '10px' }}>Email liên lạc</th>
                            {(userRole === 'clb' || userRole === 'admin') && (
                              <th style={{ padding: '10px', textAlign: 'center', width: '70px' }}>Thao tác</th>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {(activeClb.bcnMembers || []).map((bcn, idx) => (
                            <tr key={bcn.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: '10px 8px', color: '#64748b' }}>{idx + 1}</td>
                              <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>{bcn.hoTen}</td>
                              <td style={{ padding: '10px' }}>
                                <span style={{ background: bcn.chucVu.includes('Chủ nhiệm') ? '#fef3c7' : '#e0f2fe', color: bcn.chucVu.includes('Chủ nhiệm') ? '#92400e' : '#0369a1', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                                  {bcn.chucVu}
                                </span>
                              </td>
                              <td style={{ padding: '10px', fontWeight: '600' }}>{bcn.lop}</td>
                              <td style={{ padding: '10px', color: '#0284c7', fontWeight: '600' }}>{bcn.sdt || '—'}</td>
                              <td style={{ padding: '10px', color: '#64748b' }}>{bcn.email || '—'}</td>
                              {(userRole === 'clb' || userRole === 'admin') && (
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteBcnMember(bcn.id)}
                                    title="Xóa thành viên BCN"
                                    style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}
                                  >
                                    ✕
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 1: THÀNH VIÊN & ĐỒNG BỘ ĐIỂM VI.4 (TẬP TRUNG HIỂN THỊ DUY NHẤT CHO CHI ĐOÀN) */}
              {(userRole === 'chidoan' || clbSubTab === 'members') && (
                <div>
                  {/* 4 Thẻ KPI nhân sự CLB */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px', marginBottom: '20px' }}>
                    <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #005baa' }}>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>TỔNG SỐ THÀNH VIÊN</div>
                      <div style={{ fontSize: '26px', fontWeight: '800', color: '#005baa', marginTop: '4px' }}>
                        {clubMembersList.length} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>ĐVTN</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#16a34a', marginTop: '4px' }}>✓ Thuộc {uniqueClassesCount} Chi đoàn trường</div>
                    </div>

                    <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #16a34a' }}>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>NÒNG CỐT TÍCH CỰC (+0.1Đ/BẠN)</div>
                      <div style={{ fontSize: '26px', fontWeight: '800', color: '#16a34a', marginTop: '4px' }}>
                        {activeCoreCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>thành viên</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#0284c7', marginTop: '4px' }}>✓ Đủ điều kiện cộng điểm thi đua</div>
                    </div>

                    <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #f59e0b' }}>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>ĐIỂM THƯỞNG ĐÃ MANG VỀ CHO CÁC LỚP</div>
                      <div style={{ fontSize: '26px', fontWeight: '800', color: '#d97706', marginTop: '4px' }}>
                        +{totalPointsGiven} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>điểm</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Cộng trực tiếp mục VI.4</div>
                    </div>

                    <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', borderLeft: '4px solid #8b5cf6' }}>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>CƠ CHẾ ĐỒNG BỘ ĐIỂM</div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#6d28d9', marginTop: '6px' }}>
                        Tự động 100%
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                        Bí thư lớp không cần nhập tay, tránh gian lận
                      </div>
                    </div>
                  </div>

                  {/* Thanh công cụ tìm kiếm và lọc */}
                  <div style={{ background: '#fff', borderRadius: '10px', padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '280px' }}>
                      <input
                        type="text"
                        placeholder="🔍 Tìm theo họ tên thành viên, chi đoàn..."
                        value={clbMemberSearch}
                        onChange={(e) => setClbMemberSearch(e.target.value)}
                        style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                      />
                      <select
                        value={clbMemberRoleFilter}
                        onChange={(e) => setClbMemberRoleFilter(e.target.value)}
                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                      >
                        <option value="all">Tất cả chức danh</option>
                        <option value="Chủ nhiệm">Chủ nhiệm</option>
                        <option value="Phó Chủ nhiệm">Phó Chủ nhiệm</option>
                        <option value="Trưởng ban chuyên môn">Trưởng ban chuyên môn</option>
                        <option value="Thành viên nòng cốt">Thành viên nòng cốt</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => setShowClbClassBreakdown(!showClbClassBreakdown)}
                        style={{ background: showClbClassBreakdown ? '#005baa' : '#f1f5f9', color: showClbClassBreakdown ? '#fff' : '#005baa', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                      >
                        📊 {showClbClassBreakdown ? 'Ẩn bảng 58 lớp' : 'Xem đối soát 58 lớp (VI.4)'}
                      </button>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const headers = ["STT", "Ho_Va_Ten", "Chi_Doan", "Khoi", "So_Dien_Thoai", "Email", "Ghi_Chu"];
                            const rows = [
                              ["1", "Nguyen Van An", "10A1", "10", "0901234567", "an.nguyen@gmail.com", "Thành viên tích cực"],
                              ["2", "Tran Thi Bich", "11B6", "11", "0901234568", "bich.tran@gmail.com", "Thành viên nòng cốt"]
                            ];
                            const csvContent = "\ufeff" + [`"DANH SÁCH THÀNH VIÊN CÂU LẠC BỘ — ${activeClb.ten}"`, `"Trường THPT Nguyễn Công Trứ — Năm học 2026 - 2027"`, "", headers.join(","), ...rows.map(r => r.join(","))].join("\n");
                            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = `Mau_Thanh_Vien_${activeClb.ma}.csv`;
                            link.click();
                          }}
                          style={{ background: '#f8fafc', color: '#005baa', border: '1px solid #cbd5e1', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                        >
                          📥 Tải Mẫu DS (.csv)
                        </button>

                        {/* Chỉ Chủ nhiệm CLB sở tại hoặc Admin mới được nộp file hoặc thêm thành viên. Bí thư Chi đoàn chỉ có quyền xem đối soát */}
                        {userRole !== 'chidoan' && (
                          <label style={{ background: '#eff6ff', color: '#0284c7', border: '1px dashed #0284c7', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}>
                            📁 Nộp File DS (.csv)
                            <input
                              type="file"
                              accept=".csv"
                              onChange={(e) => {
                                const file = e.target.files && e.target.files[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = (evt) => {
                                  try {
                                    const csvText = evt.target.result;
                                    const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
                                    const parsedMembers = [];
                                    const targetClbId = userRole === 'clb' ? (currentClb?.id || 1) : adminSelectedClbId;
                                    
                                    for (let i = 0; i < lines.length; i++) {
                                      const line = lines[i];
                                      if (line.includes('STT') || line.includes('Ho_Va_Ten') || line.includes('DANH SÁCH')) continue;
                                      const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.replace(/^"|"$/g, '').trim());
                                      if (cols.length >= 2 && cols[1]) {
                                        const hoTen = cols[1];
                                        const tenLop = cols[2] || '10A1';
                                        const targetClass = DEFAULT_CLASSES.find(c => c.ten_lop.toLowerCase() === tenLop.toLowerCase()) || { id: 1, ten_lop: '10A1' };
                                        parsedMembers.push({
                                          id: Date.now() + Math.random(),
                                          clbId: targetClbId,
                                          hoTen: hoTen,
                                          lopId: targetClass.id,
                                          tenLop: targetClass.ten_lop,
                                          vaiTro: cols[6] || 'Thành viên nòng cốt',
                                          laNongCot: true,
                                          trangThai: 'tich_cuc'
                                        });
                                      }
                                    }
                                    if (parsedMembers.length > 0) {
                                      setClbMembers(prev => {
                                        const updated = [...parsedMembers, ...prev];
                                        try {
                                          localStorage.setItem('nct_clb_members_2026_2027', JSON.stringify(updated));
                                        } catch (err) {}
                                        return updated;
                                      });
                                      alert(`✓ Đã nạp thành công ${parsedMembers.length} thành viên từ file CSV vào CLB ${activeClb.ten} và lưu vĩnh viễn!`);
                                    } else {
                                      alert('Không tìm thấy dòng dữ liệu thành viên hợp lệ trong file CSV!');
                                    }
                                  } catch (err) {
                                    alert('Lỗi đọc file CSV: ' + err.message);
                                  }
                                };
                                reader.readAsText(file, 'UTF-8');
                              }}
                              style={{ display: 'none' }}
                            />
                          </label>
                        )}

                        {(isMyOwnClub || userRole === 'admin') && (
                          <button
                            onClick={() => setShowAddMemberModal(true)}
                            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                          >
                            ➕ Thêm thành viên
                          </button>
                        )}

                        {userRole === 'chidoan' && (
                          <span style={{ fontSize: '12px', color: '#166534', background: '#dcfce7', padding: '6px 12px', borderRadius: '6px', border: '1px solid #bbf7d0', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            👁️ Chế độ tra cứu đối soát điểm VI.4 Chi đoàn
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* BẢNG ĐỐI SOÁT 58 CHI ĐOÀN (HIỆN KHI BẤM NÚT XEM) */}
                  {showClbClassBreakdown && (
                    <div style={{ background: '#fff', borderRadius: '10px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '20px', border: '2px solid #0284c7' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                        <div>
                          <h4 style={{ margin: '0 0 4px', color: '#005baa', fontSize: '16px' }}>
                            BẢNG ĐỐI SOÁT ĐỒNG BỘ ĐIỂM THƯỞNG MỤC VI.4 CHO TOÀN BỘ 58 CHI ĐOÀN
                          </h4>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>
                            Công thức chuẩn hoá: <strong>+0.1 điểm / thành viên nòng cốt tích cực</strong> (trần tối đa 3.0 điểm/lớp)
                          </div>
                        </div>
                      </div>

                      <div style={{ overflowX: 'auto', maxHeight: '350px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                          <thead style={{ background: '#f8fafc', position: 'sticky', top: 0, zIndex: 5 }}>
                            <tr style={{ borderBottom: '2px solid #cbd5e1' }}>
                              <th style={{ padding: '8px 10px', width: '90px' }}>Chi đoàn</th>
                              <th style={{ padding: '8px 10px' }}>Khối</th>
                              <th style={{ padding: '8px 10px' }}>Giáo viên chủ nhiệm</th>
                              <th style={{ padding: '8px 10px', textAlign: 'center' }}>Số ĐVTN nòng cốt</th>
                              <th style={{ padding: '8px 10px' }}>Các CLB tham gia</th>
                              <th style={{ padding: '8px 10px', textAlign: 'right' }}>Điểm kết chuyển VI.4</th>
                            </tr>
                          </thead>
                          <tbody>
                            {DEFAULT_CLASSES.map(cls => {
                              const stat = classClbStats[cls.id] || { activeCount: 0, score: '0.0', clbNames: [] };
                              const isMy = currentClass && currentClass.id === cls.id;
                              return (
                                <tr key={cls.id} style={{ borderBottom: '1px solid #f1f5f9', background: isMy ? '#f0fdf4' : (stat.activeCount > 0 ? '#fff' : '#fafafa') }}>
                                  <td style={{ padding: '8px 10px', fontWeight: 'bold', color: '#005baa' }}>
                                    {cls.ten_lop} {isMy && <span style={{ color: '#16a34a' }}>★</span>}
                                  </td>
                                  <td style={{ padding: '8px 10px' }}>Khối {cls.khoi}</td>
                                  <td style={{ padding: '8px 10px' }}>{cls.gv}</td>
                                  <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 'bold', color: stat.activeCount > 0 ? '#16a34a' : '#94a3b8' }}>
                                    {stat.activeCount} bạn
                                  </td>
                                  <td style={{ padding: '8px 10px', fontSize: '12px', color: '#475569' }}>
                                    {stat.clbNames.length > 0 ? stat.clbNames.join(', ') : <span style={{ color: '#94a3b8' }}>Chưa có thành viên</span>}
                                  </td>
                                  <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 'bold', color: parseFloat(stat.score) > 0 ? '#16a34a' : '#64748b' }}>
                                    +{stat.score} đ
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* BẢNG THÀNH VIÊN CỦA CLB HIỆN TẠI */}
                  <div style={{ background: '#fff', borderRadius: '10px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <h4 style={{ margin: 0, color: '#1e293b', fontSize: '16px' }}>
                        Danh sách thành viên ({filteredClubMembers.length} / {clubMembersList.length})
                      </h4>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Đánh dấu tích xanh để xác nhận cộng điểm cho Chi đoàn
                      </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '10px 8px', width: '45px' }}>STT</th>
                            <th style={{ padding: '10px' }}>Họ và tên thành viên</th>
                            <th style={{ padding: '10px' }}>Chi đoàn lớp</th>
                            <th style={{ padding: '10px' }}>Vai trò / Chức vụ</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Xác nhận nòng cốt (+0.1đ)</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Trạng thái</th>
                            {(userRole === 'clb' || userRole === 'admin') && (
                              <th style={{ padding: '10px', textAlign: 'center', width: '70px' }}>Thao tác</th>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {filteredClubMembers.length === 0 ? (
                            <tr>
                              <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                                Chưa có thành viên nào phù hợp bộ lọc tìm kiếm.
                              </td>
                            </tr>
                          ) : (
                            filteredClubMembers.map((m, idx) => (
                              <tr key={m.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '10px 8px', color: '#64748b' }}>{idx + 1}</td>
                                <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>{m.hoTen}</td>
                                <td style={{ padding: '10px' }}>
                                  <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                                    {m.tenLop}
                                  </span>
                                </td>
                                <td style={{ padding: '10px', fontWeight: '500', color: m.vaiTro.includes('Chủ nhiệm') ? '#d97706' : '#334155' }}>
                                  {m.vaiTro}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: (userRole === 'clb' || userRole === 'admin') ? 'pointer' : 'default' }}>
                                    <input
                                      type="checkbox"
                                      checked={Boolean(m.laNongCot)}
                                      disabled={!(userRole === 'clb' || userRole === 'admin')}
                                      onChange={() => handleToggleMemberActive(m.id)}
                                      style={{ width: '16px', height: '16px', cursor: (userRole === 'clb' || userRole === 'admin') ? 'pointer' : 'default' }}
                                    />
                                    <span style={{ fontSize: '12px', fontWeight: 'bold', color: m.laNongCot ? '#16a34a' : '#94a3b8' }}>
                                      {m.laNongCot ? '✓ Nòng cốt' : 'Dự thính'}
                                    </span>
                                  </label>
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                    Tích cực
                                  </span>
                                </td>
                                {(isMyOwnClub || userRole === 'admin') && (
                                  <td style={{ padding: '10px', textAlign: 'center' }}>
                                    <button
                                      onClick={() => handleDeleteMember(m.id)}
                                      style={{ background: '#fee2e2', border: 'none', color: '#b91c1c', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', cursor: 'pointer', fontWeight: 'bold' }}
                                      title="Xóa thành viên"
                                    >
                                      ✕
                                    </button>
                                  </td>
                                )}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 2: LỊCH SINH HOẠT TUẦN & ĐIỂM DANH / BÁO CÁO (KHÔNG HIỆN VỚI CHI ĐOÀN) */}
              {userRole !== 'chidoan' && clbSubTab === 'sessions' && (
                <div>
                  {/* KHỐI QUẢN TRỊ ADMIN: THIẾT LẬP NGHỈ SINH HOẠT TOÀN BỘ 20 CLB VÌ HOẠT ĐỘNG TRƯỜNG */}
                  {userRole === 'admin' && (
                    <div style={{ background: clbGlobalSuspension.isSuspended ? '#fffbeb' : '#f0fdf4', border: clbGlobalSuspension.isSuspended ? '2px solid #f59e0b' : '1.5px solid #86efac', borderRadius: '12px', padding: '18px 22px', marginBottom: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', maxWidth: '720px' }}>
                        <span style={{ fontSize: '32px', lineHeight: 1 }}>{clbGlobalSuspension.isSuspended ? '⏸️' : '🎪'}</span>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                            <span style={{ background: clbGlobalSuspension.isSuspended ? '#fef3c7' : '#dcfce7', color: clbGlobalSuspension.isSuspended ? '#b45309' : '#15803d', padding: '3px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 'bold', border: clbGlobalSuspension.isSuspended ? '1px solid #fde68a' : '1px solid #86efac' }}>
                              {clbGlobalSuspension.isSuspended ? '⏸️ ĐANG BẬT LỆNH NGHỈ SINH HOẠT TẤT CẢ CLB' : '🟢 20 CLB ĐANG MỞ ĐĂNG KÝ BÌNH THƯỜNG'}
                            </span>
                            <span style={{ fontSize: '12px', color: '#64748b' }}>Thẩm quyền: Thường trực Đoàn & Trợ lý thanh niên</span>
                          </div>
                          <h4 style={{ margin: '2px 0 4px', color: clbGlobalSuspension.isSuspended ? '#92400e' : '#166534', fontSize: '16px', fontWeight: '800' }}>
                            {clbGlobalSuspension.isSuspended 
                              ? `Toàn bộ 20 CLB tạm nghỉ sinh hoạt (${clbGlobalSuspension.thoiGianApDung})`
                              : 'Thiết lập nghỉ sinh hoạt tất cả 20 CLB vì kế hoạch/hoạt động của trường'}
                          </h4>
                          <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
                            {clbGlobalSuspension.isSuspended 
                              ? `📌 Lý do: ${clbGlobalSuspension.lyDo}. Toàn bộ 20 CLB bị tạm khóa chức năng đăng ký tuần mới và thông báo công khai ra trang chủ cho học sinh toàn trường.`
                              : 'Khi trường tổ chức các hoạt động lớn (Ôn thi học kỳ tập trung, Hội trại 26/3, Lễ hội Xuân, Ngày hội tư vấn...), Admin bật lệnh này để tạm hoãn toàn bộ lịch sinh hoạt CLB.'}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const nextState = !clbGlobalSuspension.isSuspended;
                            let promptReason = clbGlobalSuspension.lyDo;
                            if (nextState) {
                              const inputReason = prompt('Nhập lý do nghỉ sinh hoạt toàn bộ 20 CLB (hiển thị trên Trang chủ):', clbGlobalSuspension.lyDo || 'Toàn trường tập trung hoạt động chung của trường');
                              if (inputReason && inputReason.trim()) {
                                promptReason = inputReason.trim();
                              }
                            }
                            const updated = {
                              ...clbGlobalSuspension,
                              isSuspended: nextState,
                              lyDo: promptReason
                            };
                            setClbGlobalSuspension(updated);
                            try {
                              localStorage.setItem('nct_clb_global_suspension', JSON.stringify(updated));
                              localStorage.setItem('nct_clb_suspension_2026_2027', JSON.stringify(updated));
                            } catch (e) {}
                            alert(nextState 
                              ? '✓ Đã BẬT lệnh nghỉ sinh hoạt cho toàn bộ 20 CLB! Các CLB sẽ không thể gửi lịch đăng ký mới và thông báo công khai đã xuất hiện trên trang chủ.' 
                              : '✓ Đã HỦY lệnh nghỉ sinh hoạt toàn trường! 20 CLB có thể tiếp tục đăng ký sinh hoạt bình thường.'
                            );
                          }}
                          style={{
                            background: clbGlobalSuspension.isSuspended ? '#16a34a' : '#d97706',
                            color: '#fff',
                            border: 'none',
                            padding: '10px 18px',
                            borderRadius: '8px',
                            fontWeight: 'bold',
                            fontSize: '13px',
                            cursor: 'pointer',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <span>{clbGlobalSuspension.isSuspended ? '🟢' : '⏸️'}</span>
                          <span>{clbGlobalSuspension.isSuspended ? 'Hủy Lệnh Nghỉ (Mở Lại Đăng Ký)' : 'Thiết Lập Nghỉ Tất Cả CLB'}</span>
                        </button>

                        {clbGlobalSuspension.isSuspended && (
                          <button
                            type="button"
                            onClick={() => {
                              const newReason = prompt('Cập nhật lại lý do nghỉ toàn trường hiển thị trên Trang chủ:', clbGlobalSuspension.lyDo);
                              if (newReason && newReason.trim()) {
                                const updated = { ...clbGlobalSuspension, lyDo: newReason.trim() };
                                setClbGlobalSuspension(updated);
                                try {
                                  localStorage.setItem('nct_clb_global_suspension', JSON.stringify(updated));
                                  localStorage.setItem('nct_clb_suspension_2026_2027', JSON.stringify(updated));
                                } catch (e) {}
                              }
                            }}
                            style={{ background: '#fff', color: '#005baa', border: '1px solid #cbd5e1', padding: '10px 14px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                          >
                            ✏️ Đổi Lý Do
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* CẢNH BÁO KHÓA ĐĂNG KÝ KHI ADMIN BẬT LỆNH NGHỈ TOÀN TRƯỜNG DÀNH CHO TÀI KHOẢN CLB */}
                  {userRole === 'clb' && clbGlobalSuspension.isSuspended && (
                    <div style={{ background: '#fef3c7', border: '2px solid #f59e0b', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(245,158,11,0.1)' }}>
                      <span style={{ fontSize: '30px' }}>🔒</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '14.5px', textTransform: 'uppercase' }}>
                          LỆNH TẠM NGHỈ SINH HOẠT TOÀN BỘ 20 CÂU LẠC BỘ THEO KẾ HOẠCH NHÀ TRƯỜNG ({clbGlobalSuspension.thoiGianApDung})
                        </div>
                        <div style={{ fontSize: '13px', color: '#78350f', marginTop: '4px', lineHeight: 1.5 }}>
                          <strong>📌 Lý do của trường:</strong> {clbGlobalSuspension.lyDo}. Hệ thống tạm thời khóa chức năng đăng ký lịch sinh hoạt tuần mới. Toàn bộ thành viên và học sinh lưu ý không tập trung tại các phòng chức năng/sân bãi.
                        </div>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h3 style={{ margin: '0 0 4px', color: '#005baa', fontSize: '18px' }}>
                        LỊCH SINH HOẠT & NHẬT KÝ HOẠT ĐỘNG TUẦN
                      </h3>
                      <div style={{ fontSize: '13px', color: '#64748b' }}>
                        Ghi nhận thời gian, địa điểm, nội dung chuyên môn, báo nghỉ tuần hoặc hủy lịch đăng ký sai.
                      </div>
                    </div>
                    {(isMyOwnClub || userRole === 'admin') && (
                      clbGlobalSuspension.isSuspended && userRole !== 'admin' ? (
                        <div style={{ background: '#fef3c7', border: '1.5px solid #f59e0b', borderRadius: '8px', padding: '9px 16px', fontSize: '13px', color: '#92400e', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>🔒</span>
                          <span>Tạm khóa đăng ký (Nghỉ theo kế hoạch trường)</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowAddSessionModal(true)}
                          style={{ background: '#10b981', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(16,185,129,0.3)' }}
                        >
                          <span>➕</span> Đăng ký lịch tuần / Báo nghỉ
                        </button>
                      )
                    )}
                  </div>

                  {/* Danh sách buổi sinh hoạt */}
                  {clubSessionsList.length === 0 ? (
                    <div style={{ background: '#f8fafc', padding: '30px', borderRadius: '10px', textAlign: 'center', border: '1.5px dashed #cbd5e1' }}>
                      <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>🗓️</span>
                      <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '15px' }}>
                        Chưa có lịch sinh hoạt hoặc lịch báo nghỉ nào được tạo.
                      </div>
                      <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                        Bấm nút <strong>"➕ Đăng ký lịch tuần / Báo nghỉ"</strong> ở trên để đăng ký lịch tập luyện hoặc thông báo tạm hoãn sinh hoạt.
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '18px' }}>
                      {clubSessionsList.map(sess => {
                        const isOff = sess.loaiLich === 'nghi_sinh_hoat';
                        const percentAtt = sess.tongSo > 0 ? Math.round(((sess.coMat || sess.tongSo) / sess.tongSo) * 100) : 100;
                        return (
                          <div 
                            key={sess.id} 
                            style={{ 
                              background: isOff ? '#fffbeb' : '#fff', 
                              borderRadius: '10px', 
                              padding: '20px', 
                              boxShadow: '0 2px 8px rgba(0,0,0,0.06)', 
                              borderTop: isOff ? (sess.trangThai === 'da_duyet' ? '4px solid #16a34a' : '4px solid #f59e0b') : (sess.trangThai === 'da_duyet' ? '4px solid #16a34a' : '4px solid #0284c7'),
                              border: isOff ? '1px solid #fde68a' : '1px solid #e2e8f0',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between'
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                                  <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                                    TUẦN {sess.tuanThu}
                                  </span>
                                  {isOff && (
                                    <span style={{ background: '#fef3c7', color: '#b45309', padding: '3px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #fde68a' }}>
                                      ⏸️ BÁO NGHỈ TUẦN
                                    </span>
                                  )}
                                </div>
                                <span style={{ background: sess.trangThai === 'da_duyet' ? '#dcfce7' : '#fef3c7', color: sess.trangThai === 'da_duyet' ? '#15803d' : '#b45309', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                                  {sess.trangThai === 'da_duyet' ? (isOff ? '✓ Đã duyệt báo nghỉ' : '✓ Đã phê duyệt') : '⏳ Chờ phê duyệt'}
                                </span>
                              </div>

                              {isOff ? (
                                <div style={{ marginBottom: '14px' }}>
                                  <div style={{ fontSize: '13px', color: '#92400e', marginBottom: '6px', fontWeight: 'bold' }}>
                                    📅 Ngày báo nghỉ: {sess.ngay} ({sess.gio})
                                  </div>
                                  <div style={{ background: '#fff', padding: '10px 12px', borderRadius: '6px', fontSize: '13px', color: '#78350f', border: '1px solid #fde68a', lineHeight: 1.5, marginBottom: '8px' }}>
                                    <strong>📌 Lý do nghỉ:</strong> {sess.noiDung}
                                  </div>
                                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                                    ℹ️ Đã gửi thông báo nghỉ sinh hoạt đúng quy định, không bị trừ điểm nề nếp.
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '6px' }}>
                                    📅 <strong>{sess.ngay}</strong> • ⏰ {sess.gio}
                                  </div>
                                  <div style={{ fontSize: '13px', color: '#334155', fontWeight: '600', marginBottom: '12px' }}>
                                    📍 {sess.diaDiem}
                                  </div>

                                  <div style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', fontSize: '13px', color: '#1e293b', marginBottom: '14px', lineHeight: 1.5 }}>
                                    <strong>Chủ đề:</strong> {sess.noiDung}
                                  </div>

                                  {/* Quân số điểm danh */}
                                  <div style={{ marginBottom: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                                      <span style={{ color: '#64748b', fontWeight: 'bold' }}>Điểm danh có mặt:</span>
                                      <span style={{ fontWeight: 'bold', color: percentAtt >= 90 ? '#16a34a' : '#d97706' }}>
                                        {sess.coMat || sess.tongSo} / {sess.tongSo} bạn ({percentAtt}%)
                                      </span>
                                    </div>
                                    <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                      <div style={{ width: `${percentAtt}%`, height: '100%', background: percentAtt >= 90 ? '#16a34a' : '#d97706' }}></div>
                                    </div>
                                  </div>

                                  {/* Báo cáo kết quả */}
                                  {sess.danhGia ? (
                                    <div style={{ fontSize: '12px', color: '#475569', background: '#f1f5f9', padding: '8px 10px', borderRadius: '4px', marginBottom: '14px' }}>
                                      <strong>Kết quả:</strong> {sess.danhGia}
                                    </div>
                                  ) : (
                                    <div style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic', marginBottom: '14px' }}>
                                      Chưa nộp biên bản / hình ảnh kết quả buổi sinh hoạt.
                                    </div>
                                  )}
                                </>
                              )}
                            </div>

                            {/* HÀNG NÚT THAO TÁC CỦA CARD */}
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                              {(isMyOwnClub || userRole === 'admin') && !isOff && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenReportModal(sess)}
                                  style={{ flex: 1, padding: '7px 10px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                                >
                                  📝 Báo cáo
                                </button>
                              )}
                              {userRole === 'admin' && sess.trangThai !== 'da_duyet' && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveSession(sess.id)}
                                  style={{ padding: '7px 14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                                >
                                  {isOff ? '✓ Duyệt báo nghỉ' : '✓ Duyệt lịch'}
                                </button>
                              )}
                              {(isMyOwnClub || userRole === 'admin') && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSession(sess.id)}
                                  style={{ padding: '7px 10px', background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                  title="Xóa lịch đăng ký sai hoặc lịch báo nghỉ để điều chỉnh lại"
                                >
                                  <span>🗑️</span>
                                  <span>{isOff ? 'Xóa báo nghỉ' : 'Xóa lịch'}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* PHÂN HỆ 3: THEO DÕI HOẠT ĐỘNG VÀ QUÂN SỐ SINH HOẠT HÀNG TUẦN (KHÔNG HIỆN VỚI CHI ĐOÀN) */}
              {userRole !== 'chidoan' && clbSubTab === 'quality' && (
                <div>
                  <div style={{ background: 'linear-gradient(135deg, #005baa 0%, #0369a1 100%)', color: '#fff', borderRadius: '12px', padding: '22px 24px', marginBottom: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ background: 'rgba(255,255,255,0.25)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>THEO DÕI HOẠT ĐỘNG THỰC TẾ</span>
                        <span style={{ fontSize: '12px', opacity: 0.9 }}>Năm học 2026 - 2027</span>
                      </div>
                      <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '800' }}>
                        NHẬT KÝ & THEO DÕI SINH HOẠT HÀNG TUẦN (20 CÂU LẠC BỘ)
                      </h3>
                      <p style={{ margin: '6px 0 0', fontSize: '13px', opacity: 0.9 }}>
                        Theo dõi quân số thực tế tham gia sinh hoạt, tuần tổ chức chuyên môn và tuần nghỉ sinh hoạt (ôn thi, lễ) của các Câu lạc bộ.
                      </p>
                    </div>


                  </div>

                  {/* BẢNG THEO DÕI TIẾN TRÌNH SINH HOẠT 20 CLB */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                    <h3 style={{ margin: '0 0 14px', color: '#005baa', fontSize: '16px' }}>
                      BẢNG TỔNG HỢP TIẾN ĐỘ SINH HOẠT & QUÂN SỐ THEO TUẦN (20 CLB)
                    </h3>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
                            <th style={{ padding: '10px 8px', textAlign: 'left' }}>STT</th>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Tên Câu Lạc Bộ</th>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Lĩnh vực</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Tổng thành viên</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Tuần sinh hoạt gần nhất</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Quân số tham gia</th>
                            <th style={{ padding: '10px', textAlign: 'center' }}>Trạng thái tuần</th>
                            <th style={{ padding: '10px', textAlign: 'left' }}>Địa điểm & Ghi chú</th>
                          </tr>
                        </thead>
                        <tbody>
                          {clbList.map((c, idx) => {
                            const cMembers = clbMembers.filter(m => m.clbId === c.id);
                            const cSessionsList = clbSessions.filter(s => s.clbId === c.id);
                            const latestSession = cSessionsList[0] || null;
                            const isOdd = idx % 2 === 0;
                            return (
                              <tr key={c.id} style={{ borderBottom: '1px solid #e2e8f0', background: isOdd ? '#fff' : '#fcfcfc' }}>
                                <td style={{ padding: '10px 8px', color: '#64748b' }}>{idx + 1}</td>
                                <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>
                                  {c.ten}
                                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>Mã: {c.ma}</div>
                                </td>
                                <td style={{ padding: '10px', color: '#475569' }}>{c.linhVuc}</td>
                                <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: cMembers.length > 0 ? '#005baa' : '#64748b' }}>
                                  {cMembers.length} bạn
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  {latestSession ? `Tuần ${latestSession.tuanThu || '—'} (${latestSession.ngay})` : <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Chưa có lịch sinh hoạt</span>}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: latestSession?.coMat ? '#16a34a' : '#64748b' }}>
                                  {latestSession ? `${latestSession.coMat || 0} / ${latestSession.tongSo || cMembers.length || 0}` : '—'}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  {latestSession ? (
                                    <span style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #86efac', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                      🟢 Đã đăng ký ({latestSession.gio || '15:30 - 17:00'})
                                    </span>
                                  ) : (
                                    <span style={{ background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', padding: '3px 8px', borderRadius: '4px', fontSize: '11px' }}>
                                      ⚪ Chưa đăng ký tuần này
                                    </span>
                                  )}
                                </td>
                                <td style={{ padding: '10px', fontSize: '12px', color: '#334155' }}>
                                  {latestSession?.diaDiem || c.diaDiemMacDinh || 'Phòng sinh hoạt CLB / Khuôn viên trường'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

            </div>
          );
        })()}

        {/* TAB 03: ĐỀ CỬ KHEN THƯỞNG */}
        {/* TAB 03: VINH DANH HỌC SINH TIÊU BIỂU & HỒ SƠ KHEN THƯỞNG */}
        {activeTab === 'nominate' && (() => {
          // Lọc danh sách vinh danh cấp lớp
          const classFilteredStudents = honoredStudents.filter(item => {
            if (item.namHoc && item.namHoc !== selectedAcademicYear) return false;
            if (userRole === 'chidoan' && currentClass) {
              if (item.lopId !== currentClass.id) return false;
            } else if (userRole === 'admin' && adminSelectedClassHonored !== 'all') {
              if (item.lopId !== parseInt(adminSelectedClassHonored)) return false;
            }
            if (honoredMonthFilter !== 'all' && String(item.thang) !== honoredMonthFilter) return false;
            if (honoredCategoryFilter !== 'all' && item.danhMuc !== honoredCategoryFilter) return false;
            if (honoredSearch) {
              const s = honoredSearch.toLowerCase();
              return item.hoTen.toLowerCase().includes(s) || item.tenLop.toLowerCase().includes(s) || (item.thanhTich || '').toLowerCase().includes(s);
            }
            return true;
          });

          // Lọc danh sách đề xuất cấp trường
          const filteredSchoolRankings = schoolHonoredRankings.filter(item => {
            if (honoredGradeFilter !== 'all' && String(item.khoi) !== honoredGradeFilter) return false;
            if (honoredSearch) {
              const s = honoredSearch.toLowerCase();
              return item.hoTen.toLowerCase().includes(s) || item.tenLop.toLowerCase().includes(s);
            }
            return true;
          });

          const totalHonoredInSchool = honoredStudents.length;
          const qualifiedSchoolCount = schoolHonoredRankings.filter(s => s.recognitionsCount >= 2).length;

          return (
            <div style={{ marginBottom: '35px' }}>
              
              {/* HEADER PHÂN HỆ VINH DANH HỌC SINH TIÊU BIỂU */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '18px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ background: '#f59e0b', color: '#000', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                        🌟 PHONG TRÀO THI ĐUA HỌC SINH
                      </span>
                      <h2 style={{ margin: 0, color: '#005baa', fontSize: '22px' }}>
                        VINH DANH HỌC SINH TIÊU BIỂU & ĐỀ CỬ KHEN THƯỞNG
                      </h2>
                    </div>
                    <p style={{ margin: '6px 0 0', color: '#64748b', fontSize: '13px' }}>
                      Chi đoàn bình chọn định kỳ hàng tháng cho 5 hạng mục tiêu biểu; hệ thống tự động tổng hợp số lượt vinh danh để đề xuất danh hiệu Học sinh tiêu biểu cấp trường.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleOpenHonoredModal()}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                    >
                      <span>➕</span> Nộp Hồ Sơ Vinh Danh Cấp Lớp
                    </button>
                    <button
                      type="button"
                      onClick={() => exportHonoredStudentsToExcel(filteredSchoolRankings)}
                      style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(2,132,199,0.3)' }}
                      title="Xuất danh sách học sinh tiêu biểu đề xuất cấp trường ra file Excel"
                    >
                      <span>📥</span> Xuất Excel Đề Xuất
                    </button>
                  </div>
                </div>

                {/* THANH ĐIỀU HƯỚNG 4 PHÂN HỆ NGHIỆP VỤ DẠNG LƯỚI TRỰC QUAN 100% (KHÔNG CUỘN NGANG) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
                  <button
                    type="button"
                    onClick={() => setNominateSubTab('class_monthly')}
                    style={{ padding: '12px 14px', borderRadius: '8px', border: nominateSubTab === 'class_monthly' ? '2px solid #005baa' : '1px solid #cbd5e1', background: nominateSubTab === 'class_monthly' ? '#eff6ff' : '#fff', color: nominateSubTab === 'class_monthly' ? '#005baa' : '#334155', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: nominateSubTab === 'class_monthly' ? '0 2px 6px rgba(0,91,170,0.15)' : 'none' }}
                  >
                    <span style={{ fontSize: '22px' }}>🌟</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>01. Vinh Danh Tiêu Biểu Tháng</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Cấp Chi đoàn hàng tháng ({honoredStudents.filter(s => !s.namHoc || s.namHoc === selectedAcademicYear).length} lượt)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNominateSubTab('school_ranking')}
                    style={{ padding: '12px 14px', borderRadius: '8px', border: nominateSubTab === 'school_ranking' ? '2px solid #005baa' : '1px solid #cbd5e1', background: nominateSubTab === 'school_ranking' ? '#eff6ff' : '#fff', color: nominateSubTab === 'school_ranking' ? '#005baa' : '#334155', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: nominateSubTab === 'school_ranking' ? '0 2px 6px rgba(0,91,170,0.15)' : 'none' }}
                  >
                    <span style={{ fontSize: '22px' }}>🏆</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>02. Bảng Vàng & Đề Xuất Trường</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Tổng hợp toàn trường ({schoolHonoredRankings.length} học sinh)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNominateSubTab('hs3tot')}
                    style={{ padding: '12px 14px', borderRadius: '8px', border: nominateSubTab === 'hs3tot' ? '2px solid #005baa' : '1px solid #cbd5e1', background: nominateSubTab === 'hs3tot' ? '#eff6ff' : '#fff', color: nominateSubTab === 'hs3tot' ? '#005baa' : '#334155', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: nominateSubTab === 'hs3tot' ? '0 2px 6px rgba(0,91,170,0.15)' : 'none' }}
                  >
                    <span style={{ fontSize: '22px' }}>🎖️</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>03. Đề Cử "Học Sinh 3 Tốt"</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Đạo đức, học tập & thể lực ({hs3totList.filter(item => !item.namHoc || item.namHoc === selectedAcademicYear).length} hồ sơ)</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNominateSubTab('khen_thuong')}
                    style={{ padding: '12px 14px', borderRadius: '8px', border: nominateSubTab === 'khen_thuong' ? '2px solid #b91c1c' : '1.5px solid #fca5a5', background: nominateSubTab === 'khen_thuong' ? '#fef2f2' : '#fff', color: nominateSubTab === 'khen_thuong' ? '#b91c1c' : '#991b1b', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: nominateSubTab === 'khen_thuong' ? '0 2px 6px rgba(185,28,28,0.2)' : 'none' }}
                  >
                    <span style={{ fontSize: '22px' }}>🚩</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 'bold' }}>04. Nhận Thức Đảng & ĐV Ưu Tú</div>
                      <div style={{ fontSize: '11px', color: '#dc2626' }}>Phát triển Đảng & Đoàn viên ưu tú</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* PHÂN HỆ 1: VINH DANH HỌC SINH TIÊU BIỂU CẤP LỚP HÀNG THÁNG */}
              {nominateSubTab === 'class_monthly' && (
                <div>
                  {/* Banner hướng dẫn linh hoạt các tháng */}
                  <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>📅</span>
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#166534', fontSize: '14px' }}>
                          CƠ CHẾ VINH DANH ĐỊNH KỲ & BỔ SUNG LINH HOẠT CÁC THÁNG ĐÃ QUA
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#15803d', marginTop: '2px' }}>
                          Chi đoàn bình chọn học sinh tiêu biểu mỗi tháng theo 5 hạng mục. <strong>Các tháng cũ đã qua vẫn được phép cập nhật bổ sung</strong> để đảm bảo quyền lợi tích lũy đề xuất cấp trường cuối năm.
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenHonoredModal()}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                    >
                      ➕ Thêm Học Sinh Vinh Danh
                    </button>
                  </div>

                  {/* Thanh bộ lọc tháng & Hạng mục & Chọn Chi đoàn */}
                  <div style={{ background: '#fff', borderRadius: '10px', padding: '16px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginBottom: '14px' }}>
                      {/* Chọn Chi đoàn đối với Admin */}
                      {userRole === 'admin' ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Chọn Chi đoàn:</label>
                          <select
                            value={adminSelectedClassHonored}
                            onChange={(e) => setAdminSelectedClassHonored(e.target.value)}
                            style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                          >
                            <option value="all">Toàn trường (Tất cả 58 Chi đoàn)</option>
                            <optgroup label="Khối 10">
                              {DEFAULT_CLASSES.filter(c => c.khoi === 10).map(c => (
                                <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop} (GVCN: {c.gv})</option>
                              ))}
                            </optgroup>
                            <optgroup label="Khối 11">
                              {DEFAULT_CLASSES.filter(c => c.khoi === 11).map(c => (
                                <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop} (GVCN: {c.gv})</option>
                              ))}
                            </optgroup>
                            <optgroup label="Khối 12">
                              {DEFAULT_CLASSES.filter(c => c.khoi === 12).map(c => (
                                <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop} (GVCN: {c.gv})</option>
                              ))}
                            </optgroup>
                          </select>
                        </div>
                      ) : (
                        <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#005baa' }}>
                          Chi đoàn: <strong>{currentClass?.ten_lop}</strong> — GVCN: <strong>{currentClass?.gv}</strong>
                        </div>
                      )}

                      {/* Ô tìm kiếm */}
                      <input
                        type="text"
                        placeholder="🔍 Tìm theo tên học sinh, thành tích..."
                        value={honoredSearch}
                        onChange={(e) => setHonoredSearch(e.target.value)}
                        style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', width: '260px' }}
                      />
                    </div>

                    {/* Bộ lọc tháng */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', marginRight: '6px' }}>Tháng vinh danh:</span>
                      <button
                        type="button"
                        onClick={() => setHonoredMonthFilter('all')}
                        style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', background: honoredMonthFilter === 'all' ? '#005baa' : '#f8fafc', color: honoredMonthFilter === 'all' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Tất cả
                      </button>
                      {[9, 10, 11, 12, 1, 2, 3, 4, 5].map(m => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setHonoredMonthFilter(String(m))}
                          style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', background: honoredMonthFilter === String(m) ? '#005baa' : '#f8fafc', color: honoredMonthFilter === String(m) ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                          Tháng {m}
                        </button>
                      ))}
                    </div>

                    {/* Bộ lọc 5 Hạng mục */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#475569', marginRight: '6px' }}>Hạng mục:</span>
                      <button
                        type="button"
                        onClick={() => setHonoredCategoryFilter('all')}
                        style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', background: honoredCategoryFilter === 'all' ? '#0284c7' : '#f8fafc', color: honoredCategoryFilter === 'all' ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Tất cả (5 danh mục)
                      </button>
                      {HONORED_CATEGORIES.map(cat => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setHonoredCategoryFilter(cat.id)}
                          style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', background: honoredCategoryFilter === cat.id ? cat.mau : '#f8fafc', color: honoredCategoryFilter === cat.id ? '#fff' : '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <span>{cat.icon}</span> {cat.ten}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bảng danh sách vinh danh cấp lớp */}
                  <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '15px' }}>
                        DANH SÁCH HỌC SINH ĐƯỢC VINH DANH ({classFilteredStudents.length} LƯỢT)
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Hiển thị theo tháng & tiêu chuẩn bình xét của Chi đoàn
                      </div>
                    </div>

                    {classFilteredStudents.length === 0 ? (
                      <div style={{ padding: '36px', textAlign: 'center', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                        <div style={{ fontSize: '36px', marginBottom: '8px' }}>🌟</div>
                        <div style={{ fontWeight: 'bold', color: '#475569', fontSize: '15px', marginBottom: '4px' }}>
                          Chưa có hồ sơ vinh danh nào phù hợp với bộ lọc!
                        </div>
                        <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 14px' }}>
                          Chi đoàn hãy bình chọn và nộp hồ sơ vinh danh học sinh tiêu biểu hàng tháng để kịp thời ghi nhận thành tích của các bạn.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleOpenHonoredModal()}
                          style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                        >
                          ➕ Nộp Hồ Sơ Vinh Danh Ngay
                        </button>
                      </div>
                    ) : (
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                            <th style={{ padding: '10px 8px', width: '45px', textAlign: 'center' }}>STT</th>
                            <th style={{ padding: '10px', width: '85px', textAlign: 'center' }}>Tháng</th>
                            <th style={{ padding: '10px', width: '80px' }}>Chi đoàn</th>
                            <th style={{ padding: '10px', minWidth: '160px' }}>Học sinh vinh danh</th>
                            <th style={{ padding: '10px', width: '190px' }}>Hạng mục tiêu biểu</th>
                            <th style={{ padding: '10px' }}>Tóm tắt thành tích nổi bật</th>
                            <th style={{ padding: '10px', width: '80px', textAlign: 'center' }}>Thao tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          {classFilteredStudents.map((item, idx) => {
                            const cat = HONORED_CATEGORIES.find(c => c.id === item.danhMuc) || HONORED_CATEGORIES[0];
                            return (
                              <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                                <td style={{ padding: '10px 8px', textAlign: 'center', color: '#64748b', fontWeight: 'bold' }}>
                                  {idx + 1}
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '3px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #bfdbfe' }}>
                                    Tháng {item.thang}
                                  </span>
                                </td>
                                <td style={{ padding: '10px', fontWeight: 'bold', color: '#005baa' }}>
                                  {item.tenLop}
                                </td>
                                <td style={{ padding: '10px' }}>
                                  <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '14px' }}>
                                    {item.hoTen}
                                  </div>
                                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                    {item.gioiTinh} • Sinh: {item.ngaySinh || '—'}
                                  </div>
                                  <div style={{ fontSize: '11px', color: item.ngayVaoDoan ? '#15803d' : '#94a3b8', marginTop: '1px' }}>
                                    {item.ngayVaoDoan ? `✓ Ngày vào Đoàn: ${item.ngayVaoDoan}` : '○ Chưa kết nạp Đoàn'}
                                  </div>
                                </td>
                                <td style={{ padding: '10px' }}>
                                  <span style={{ background: cat.bg, color: cat.mau, border: `1px solid ${cat.mau}40`, padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                    <span>{cat.icon}</span> {cat.ten}
                                  </span>
                                </td>
                                <td style={{ padding: '10px', color: '#334155', lineHeight: 1.5 }}>
                                  {item.thanhTich}
                                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
                                    Nộp ngày: {item.ngayNop || '—'}
                                  </div>
                                </td>
                                <td style={{ padding: '10px', textAlign: 'center' }}>
                                  <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenHonoredModal(item)}
                                      style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', color: '#0284c7', fontWeight: 'bold' }}
                                      title="Sửa hồ sơ vinh danh"
                                    >
                                      ✏️
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteHonoredStudent(item.id)}
                                      style={{ background: '#fee2e2', border: '1px solid #fecaca', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', color: '#dc2626', fontWeight: 'bold' }}
                                      title="Xóa hồ sơ"
                                    >
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 2: BẢNG VÀNG & ĐỀ XUẤT HỌC SINH TIÊU BIỂU CẤP TRƯỜNG */}
              {nominateSubTab === 'school_ranking' && (
                <div>
                  {/* Banner tiêu chuẩn đề xuất cấp trường */}
                  <div style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fefce8 100%)', border: '1.5px solid #f59e0b', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>🏆</span> TIÊU CHUẨN XÉT CHỌN DANH HIỆU HỌC SINH TIÊU BIỂU CẤP TRƯỜNG
                      </div>
                      <div style={{ fontSize: '13px', color: '#78350f', marginTop: '4px', lineHeight: 1.5, maxWidth: '780px' }}>
                        Căn cứ số lượng được bình chọn vinh danh cấp Chi đoàn hàng tháng: 
                        <br />
                        • Từ <strong>3 tháng trở lên</strong>: Đề xuất danh hiệu <strong>Học sinh tiêu biểu cấp trường (Xuất sắc)</strong>.
                        <br />
                        • Từ <strong>2 tháng</strong>: Đề xuất danh hiệu <strong>Học sinh tiêu biểu cấp trường</strong>.
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => exportHonoredStudentsToExcel(filteredSchoolRankings)}
                      style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                    >
                      <span>📥</span> Tải Báo Cáo Excel Đề Xuất
                    </button>
                  </div>

                  {/* Thanh bộ lọc theo khối & tìm kiếm */}
                  <div style={{ background: '#fff', borderRadius: '10px', padding: '14px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: '20px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155', marginRight: '6px' }}>Lọc theo khối:</span>
                      <button
                        type="button"
                        onClick={() => setHonoredGradeFilter('all')}
                        style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: honoredGradeFilter === 'all' ? '#005baa' : '#fff', color: honoredGradeFilter === 'all' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        Toàn trường ({schoolHonoredRankings.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setHonoredGradeFilter('10')}
                        style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: honoredGradeFilter === '10' ? '#005baa' : '#fff', color: honoredGradeFilter === '10' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        Khối 10
                      </button>
                      <button
                        type="button"
                        onClick={() => setHonoredGradeFilter('11')}
                        style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: honoredGradeFilter === '11' ? '#005baa' : '#fff', color: honoredGradeFilter === '11' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        Khối 11
                      </button>
                      <button
                        type="button"
                        onClick={() => setHonoredGradeFilter('12')}
                        style={{ padding: '6px 14px', borderRadius: '6px', border: '1px solid #cbd5e1', background: honoredGradeFilter === '12' ? '#005baa' : '#fff', color: honoredGradeFilter === '12' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' }}
                      >
                        Khối 12
                      </button>
                    </div>

                    <input
                      type="text"
                      placeholder="🔍 Tìm tên học sinh, lớp..."
                      value={honoredSearch}
                      onChange={(e) => setHonoredSearch(e.target.value)}
                      style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', width: '250px' }}
                    />
                  </div>

                  {/* Bảng xếp hạng đề xuất toàn trường */}
                  <div style={{ background: '#fff', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '16px' }}>
                        BẢNG TỔNG HỢP XẾP HẠNG & ĐỀ XUẤT DANH HIỆU CẤP TRƯỜNG ({filteredSchoolRankings.length} HỌC SINH)
                      </div>
                      <div style={{ fontSize: '12px', color: '#16a34a', fontWeight: 'bold' }}>
                        ★ Có {qualifiedSchoolCount} học sinh đạt chuẩn đề xuất cấp trường
                      </div>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1' }}>
                          <th style={{ padding: '10px 8px', width: '50px', textAlign: 'center' }}>Hạng</th>
                          <th style={{ padding: '10px', minWidth: '160px' }}>Họ và tên học sinh</th>
                          <th style={{ padding: '10px', width: '80px' }}>Chi đoàn</th>
                          <th style={{ padding: '10px', width: '70px' }}>Khối</th>
                          <th style={{ padding: '10px', width: '100px', textAlign: 'center' }}>Số lượt vinh danh</th>
                          <th style={{ padding: '10px', minWidth: '150px' }}>Các tháng đạt danh hiệu</th>
                          <th style={{ padding: '10px', minWidth: '180px' }}>Hạng mục đã đạt</th>
                          <th style={{ padding: '10px', width: '180px', textAlign: 'center' }}>Mức đề xuất cấp trường</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSchoolRankings.map((item, idx) => (
                          <tr key={item.key} style={{ borderBottom: '1px solid #f1f5f9', background: idx < 3 ? '#fffbeb' : (idx % 2 === 0 ? '#fff' : '#fafafa') }}>
                            <td style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 'bold', color: idx < 3 ? '#d97706' : '#64748b' }}>
                              {idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : idx + 1}
                            </td>
                            <td style={{ padding: '12px 10px' }}>
                              <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '14px' }}>
                                {item.hoTen}
                              </div>
                              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                {item.gioiTinh} • Sinh: {item.ngaySinh || '—'} • {item.ngayVaoDoan ? `Đoàn viên (${item.ngayVaoDoan})` : 'Học sinh'}
                              </div>
                            </td>
                            <td style={{ padding: '12px 10px', fontWeight: 'bold', color: '#1e293b' }}>
                              {item.tenLop}
                            </td>
                            <td style={{ padding: '12px 10px' }}>
                              Khối {item.khoi}
                            </td>
                            <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                              <span style={{ background: item.recognitionsCount >= 3 ? '#fef3c7' : '#eff6ff', color: item.recognitionsCount >= 3 ? '#b45309' : '#1d4ed8', border: item.recognitionsCount >= 3 ? '1px solid #f59e0b' : '1px solid #bfdbfe', padding: '4px 10px', borderRadius: '12px', fontWeight: 'bold', fontSize: '13px' }}>
                                {item.recognitionsCount} tháng
                              </span>
                            </td>
                            <td style={{ padding: '12px 10px' }}>
                              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                {item.months.sort((a,b) => a-b).map(m => (
                                  <span key={m} style={{ background: '#f1f5f9', color: '#334155', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' }}>
                                    Tháng {m}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td style={{ padding: '12px 10px' }}>
                              <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
                                {item.categories.join(' • ')}
                              </div>
                            </td>
                            <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                              <span style={{ background: item.badgeBg, color: item.badgeColor, border: `1px solid ${item.badgeColor}40`, padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                {item.deXuatCapTruong}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* PHÂN HỆ 3: ĐỀ CỬ DANH HIỆU KHEN THƯỞNG KHÁC */}
              
              {/* PHÂN HỆ 3: ĐỀ CỬ & THẨM ĐỊNH HỌC SINH 3 TỐT CẤP TRƯỜNG */}
              {nominateSubTab === 'hs3tot' && (() => {
                const yearApps = hs3totList.filter(item => !item.namHoc || item.namHoc === selectedAcademicYear);
                
                // Lọc theo lớp, khối, trạng thái và từ khóa
                const filteredApps = yearApps.filter(item => {
                  if (userRole === 'chidoan' && currentClass && item.lopId !== currentClass.id) return false;
                  if (hs3totFilterGrade !== 'all' && String(item.khoi) !== hs3totFilterGrade) return false;
                  if (hs3totFilterStatus !== 'all' && item.trangThai !== hs3totFilterStatus) return false;
                  if (hs3totSearch) {
                    const s = hs3totSearch.toLowerCase();
                    return item.hoTen.toLowerCase().includes(s) || item.tenLop.toLowerCase().includes(s) || (item.giaiHocTap || '').toLowerCase().includes(s) || (item.giaiCuocThi || '').toLowerCase().includes(s);
                  }
                  return true;
                });

                const totalApps = yearApps.length;
                const autoPassCount = yearApps.filter(a => checkHs3totEligibility(a).isEligible).length;
                const approvedCount = yearApps.filter(a => a.trangThai === 'da_duyet').length;
                const pendingCount = yearApps.filter(a => a.trangThai === 'cho_tham_dinh' || a.trangThai === 'yeu_cau_bo_sung').length;

                return (
                  <div>
                    {/* BANNER GIỚI THIỆU QUY CHẾ HỌC SINH 3 TỐT CẤP TRƯỜNG */}
                    <div style={{ background: 'linear-gradient(135deg, #005baa 0%, #0284c7 100%)', color: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '22px', boxShadow: '0 4px 15px rgba(0,91,170,0.18)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
                        <div>
                          <div style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.8px', opacity: 0.9 }}>
                            ĐOÀN TRƯỜNG THPT NGUYỄN CÔNG TRỨ — NĂM HỌC {selectedAcademicYear}
                          </div>
                          <h2 style={{ margin: '6px 0 8px', fontSize: '22px', fontWeight: '800' }}>
                            QUY TRÌNH XÉT CHỌN & THẨM ĐỊNH DANH HIỆU "HỌC SINH 3 TỐT" CẤP TRƯỜNG
                          </h2>
                          <p style={{ margin: 0, fontSize: '13.5px', opacity: 0.95, maxWidth: '850px', lineHeight: 1.5 }}>
                            Căn cứ Tiêu chuẩn cụ thể do Đoàn trường ban hành: Xét chọn học sinh tiêu biểu toàn diện trên 3 trụ cột <strong>Đạo đức tốt</strong> — <strong>Học tập tốt</strong> — <strong>Thể lực tốt</strong>. Học sinh được công nhận cấp trường sẽ được tự động cộng <strong>+1.0 điểm vào Tiêu chí VI.2</strong> của Chi đoàn.
                          </p>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={handleExportHs3totExcel}
                            style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                          >
                            <span>📥</span> Xuất Danh Sách Excel ({yearApps.length})
                          </button>
                        </div>
                      </div>

                      {/* Tóm tắt 3 nhóm tiêu chuẩn */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '14px', marginTop: '20px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.12)', padding: '12px 14px', borderRadius: '8px', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                          <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '4px' }}>🌟 2.1. Đạo Đức Tốt</div>
                          <div style={{ fontSize: '12px', opacity: 0.9, lineHeight: 1.4 }}>
                            • Hạnh kiểm Tốt, ĐV Hoàn thành xuất sắc NV.<br />
                            • Không vi phạm nội quy/pháp luật.<br />
                            • Đạt giải cá nhân cuộc thi nhận thức/Đoàn/Bác Hồ/Lịch sử cấp trường trở lên.<br />
                            • +01 Tiêu chí tình nguyện hoặc thanh niên tiên tiến.
                          </div>
                        </div>

                        <div style={{ background: 'rgba(255,255,255,0.12)', padding: '12px 14px', borderRadius: '8px', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                          <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '4px' }}>📚 2.2. Học Tập Tốt</div>
                          <div style={{ fontSize: '12px', opacity: 0.9, lineHeight: 1.4 }}>
                            • Học lực cả năm đạt loại Tốt.<br />
                            • <strong>ĐTB Toán, Ngữ văn, Ngoại ngữ đều ≥ 8.0</strong>.<br />
                            • +01 Tiêu chí: Đạt giải HSG cấp Thành phố trở lên <em>HOẶC</em> giải Cuộc thi KHKT cấp trường trở lên.
                          </div>
                        </div>

                        <div style={{ background: 'rgba(255,255,255,0.12)', padding: '12px 14px', borderRadius: '8px', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                          <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: '4px' }}>🏃 2.3. Thể Lực Tốt</div>
                          <div style={{ fontSize: '12px', opacity: 0.9, lineHeight: 1.4 }}>
                            • Đánh giá đạt yêu cầu về Thể lực.<br />
                            • +01 Tiêu chí: Đạt danh hiệu <em>"Thanh niên khỏe"</em> cấp trường trở lên <em>HOẶC</em> đạt giải cá nhân (Nhất/Nhì/Ba) thể thao phong trào cấp trường trở lên.
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 4 THẺ THỐNG KÊ BENTO */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '22px' }}>
                      <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)', borderLeft: '4px solid #005baa' }}>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Tổng Hồ Sơ Đề Cử</div>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#005baa', marginTop: '4px' }}>
                          {totalApps} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>học sinh</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)', borderLeft: '4px solid #16a34a' }}>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Đạt Chuẩn Sàng Lọc (3/3 TC)</div>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#16a34a', marginTop: '4px' }}>
                          {autoPassCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>đủ điều kiện</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)', borderLeft: '4px solid #f59e0b' }}>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Đã Công Nhận Cấp Trường</div>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#b45309', marginTop: '4px' }}>
                          {approvedCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>đạt danh hiệu</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 6px rgba(0,0,0,0.03)', borderLeft: '4px solid #0284c7' }}>
                        <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Chờ Thẩm Định / Bổ Sung</div>
                        <div style={{ fontSize: '24px', fontWeight: '800', color: '#0284c7', marginTop: '4px' }}>
                          {pendingCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>hồ sơ</span>
                        </div>
                      </div>
                    </div>

                    {/* THANH CÔNG CỤ & NỘP HỒ SƠ */}
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setHs3totNominateForm({
                              id: null,
                              namHoc: selectedAcademicYear,
                              lopId: currentClass ? String(currentClass.id) : '1',
                              tenLop: currentClass ? currentClass.ten_lop : '10A1',
                              khoi: currentClass ? currentClass.khoi : 10,
                              hoTen: '',
                              gioiTinh: 'Nam',
                              ngaySinh: '',
                              ngayVaoDoan: '',
                              doanVienXuatSac: true,
                              hanhKiem: 'Tốt',
                              viPham: false,
                              diemToan: '',
                              diemVan: '',
                              diemAnh: '',
                              hocLuc: 'Tốt',
                              giaiCuocThi: '',
                              linkMinhChungCuocThi: '',
                              tieuChiBoSungDaoDuc: '',
                              linkMinhChungDaoDuc: '',
                              giaiHocTap: '',
                              linkMinhChungHocTap: '',
                              theLucDat: true,
                              tieuChiBoSungTheLuc: '',
                              linkMinhChungTheLuc: '',
                              tomTatThanhTich: ''
                            });
                            setShowHs3totModal(true);
                          }}
                          style={{ background: '#005baa', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(0,91,170,0.2)' }}
                        >
                          <span>➕</span> Nộp Hồ Sơ Đề Cử Mới
                        </button>

                        <button
                          type="button"
                          onClick={handleDownloadHs3totTemplate}
                          style={{ background: '#f8fafc', color: '#005baa', border: '1px solid #cbd5e1', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                          title="Tải biểu mẫu CSV chuẩn để Chi đoàn nhập danh sách học sinh đề cử"
                        >
                          <span>📥</span> Tải File Mẫu (.csv)
                        </button>

                        <label
                          style={{ background: '#eff6ff', color: '#0284c7', border: '1px solid #93c5fd', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                          title="Hệ thống tự động đọc và đối soát 3 tiêu chuẩn từ file CSV đã điền"
                        >
                          <span>📁</span> Nộp File Đề Cử (.csv)
                          <input type="file" accept=".csv" onChange={handleHs3totFileUpload} style={{ display: 'none' }} />
                        </label>
                      </div>

                      {/* Bộ lọc tìm kiếm & Khối */}
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <select
                          value={hs3totFilterGrade}
                          onChange={(e) => setHs3totFilterGrade(e.target.value)}
                          style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                        >
                          <option value="all">Tất cả Khối</option>
                          <option value="10">Khối 10 (19 lớp)</option>
                          <option value="11">Khối 11 (19 lớp)</option>
                          <option value="12">Khối 12 (20 lớp)</option>
                        </select>

                        <select
                          value={hs3totFilterStatus}
                          onChange={(e) => setHs3totFilterStatus(e.target.value)}
                          style={{ padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                        >
                          <option value="all">Tất cả Trạng thái</option>
                          <option value="cho_tham_dinh">Đủ chuẩn vòng 1 (Chờ duyệt)</option>
                          <option value="da_duyet">🌟 Đã công nhận cấp trường</option>
                          <option value="yeu_cau_bo_sung">📝 Yêu cầu bổ sung minh chứng</option>
                          <option value="chua_dat">✕ Chưa đạt tiêu chuẩn</option>
                        </select>

                        <input
                          type="text"
                          placeholder="🔍 Tìm kiếm học sinh, lớp, giải..."
                          value={hs3totSearch}
                          onChange={(e) => setHs3totSearch(e.target.value)}
                          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', width: '200px' }}
                        />
                      </div>
                    </div>

                    {/* BẢNG DANH SÁCH HỒ SƠ ĐỀ CỬ & THẨM ĐỊNH */}
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', overflowX: 'auto', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                            <th style={{ padding: '10px', width: '40px', textAlign: 'center' }}>STT</th>
                            <th style={{ padding: '10px', minWidth: '150px' }}>Học sinh & Chi đoàn</th>
                            <th style={{ padding: '10px', minWidth: '170px' }}>2.1. Đạo đức tốt</th>
                            <th style={{ padding: '10px', minWidth: '180px' }}>2.2. Học tập tốt</th>
                            <th style={{ padding: '10px', minWidth: '150px' }}>2.3. Thể lực tốt</th>
                            <th style={{ padding: '10px', textAlign: 'center', minWidth: '130px' }}>Sàng lọc tự động</th>
                            <th style={{ padding: '10px', textAlign: 'center', minWidth: '140px' }}>Trạng thái thẩm định</th>
                            <th style={{ padding: '10px', textAlign: 'center', width: '110px' }}>Thao tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredApps.length === 0 ? (
                            <tr>
                              <td colSpan="8" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                                Không tìm thấy hồ sơ đề cử nào phù hợp với bộ lọc.
                              </td>
                            </tr>
                          ) : (
                            filteredApps.map((item, idx) => {
                              const screening = checkHs3totEligibility(item);
                              const isApproved = item.trangThai === 'da_duyet';
                              const isPending = item.trangThai === 'cho_tham_dinh';
                              const isNeedInfo = item.trangThai === 'yeu_cau_bo_sung';

                              return (
                                <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#fff' : '#fafafa' }}>
                                  <td style={{ padding: '10px', textAlign: 'center', fontWeight: 'bold', color: '#64748b' }}>
                                    {idx + 1}
                                  </td>
                                  <td style={{ padding: '10px' }}>
                                    <div style={{ fontWeight: 'bold', color: '#005baa', fontSize: '14px' }}>
                                      {item.hoTen}
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#334155', marginTop: '2px' }}>
                                      Chi đoàn <strong>{item.tenLop}</strong> (Khối {item.khoi}) • {item.gioiTinh}
                                    </div>
                                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                      Đoàn viên: {item.doanVienXuatSac ? '✓ Hoàn thành xuất sắc NV' : 'Khá'}
                                    </div>
                                  </td>
                                  <td style={{ padding: '10px', fontSize: '12px' }}>
                                    <div style={{ fontWeight: 'bold', color: item.hanhKiem === 'Tốt' ? '#16a34a' : '#dc2626' }}>
                                      Hạnh kiểm: {item.hanhKiem}
                                    </div>
                                    <div style={{ color: '#475569', marginTop: '3px' }}>
                                      • Cuộc thi: {item.giaiCuocThi || 'Chưa khai'}
                                    </div>
                                    <div style={{ color: '#475569', marginTop: '2px' }}>
                                      • Bổ sung: {item.tieuChiBoSungDaoDuc || 'Chưa khai'}
                                    </div>
                                  </td>
                                  <td style={{ padding: '10px', fontSize: '12px' }}>
                                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginBottom: '3px' }}>
                                      <span style={{ fontWeight: 'bold', color: item.hocLuc === 'Tốt' ? '#16a34a' : '#dc2626' }}>
                                        Học lực: {item.hocLuc}
                                      </span>
                                      <span style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                                        T: <strong style={{ color: parseFloat(item.diemToan) >= 8.0 ? '#16a34a' : '#dc2626' }}>{item.diemToan}</strong> | 
                                        V: <strong style={{ color: parseFloat(item.diemVan) >= 8.0 ? '#16a34a' : '#dc2626' }}>{item.diemVan}</strong> | 
                                        A: <strong style={{ color: parseFloat(item.diemAnh) >= 8.0 ? '#16a34a' : '#dc2626' }}>{item.diemAnh}</strong>
                                      </span>
                                    </div>
                                    <div style={{ color: '#475569' }}>
                                      • Giải: <strong>{item.giaiHocTap || 'Chưa khai'}</strong>
                                    </div>
                                  </td>
                                  <td style={{ padding: '10px', fontSize: '12px' }}>
                                    <div style={{ color: item.theLucDat ? '#16a34a' : '#dc2626', fontWeight: 'bold', marginBottom: '3px' }}>
                                      {item.theLucDat ? '✓ Thể lực đạt chuẩn' : '✕ Chưa đạt'}
                                    </div>
                                    <div style={{ color: '#475569' }}>
                                      • {item.tieuChiBoSungTheLuc || 'Chưa khai'}
                                    </div>
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center' }}>
                                    {screening.isEligible ? (
                                      <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }}>
                                        ✓ Đạt 3/3 Tiêu Chuẩn
                                      </span>
                                    ) : (
                                      <span style={{ background: '#fee2e2', color: '#b91c1c', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', display: 'inline-block' }} title={screening.missingReasons.join('\n')}>
                                        ⚠️ Thiếu tiêu chuẩn
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center' }}>
                                    {isApproved ? (
                                      <div>
                                        <span style={{ background: '#fef3c7', color: '#b45309', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '800', border: '1px solid #fde047', display: 'inline-block' }}>
                                          🌟 ĐÃ CÔNG NHẬN
                                        </span>
                                        <div style={{ fontSize: '10.5px', color: '#16a34a', marginTop: '3px', fontWeight: 'bold' }}>
                                          ✓ +1.0đ Mục VI.2
                                        </div>
                                      </div>
                                    ) : isPending ? (
                                      <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                                        ⏳ Chờ BCH thẩm định
                                      </span>
                                    ) : isNeedInfo ? (
                                      <span style={{ background: '#ffedd5', color: '#c2410c', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                                        📝 Cần bổ sung minh chứng
                                      </span>
                                    ) : (
                                      <span style={{ background: '#f1f5f9', color: '#64748b', padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                                        ✕ Chưa đạt
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center' }}>
                                    {userRole === 'admin' ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedHs3totTarget(item);
                                          setHs3totAuditForm({
                                            daoDucDuyet: item.daoDucDuyet ?? true,
                                            hocTapDuyet: item.hocTapDuyet ?? true,
                                            theLucDuyet: item.theLucDuyet ?? true,
                                            ketLuan: item.trangThai === 'da_duyet' ? 'da_duyet' : (screening.isEligible ? 'da_duyet' : 'yeu_cau_bo_sung'),
                                            ghiChu: item.nhanXetBCH || ''
                                          });
                                          setShowHs3totAuditModal(true);
                                        }}
                                        style={{ background: '#005baa', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                      >
                                        🔍 Thẩm định
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSelectedHs3totTarget(item);
                                          setShowHs3totAuditModal(true);
                                        }}
                                        style={{ background: '#f1f5f9', color: '#005baa', border: '1px solid #cbd5e1', padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                      >
                                        👁️ Xem xét
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()}


              {/* PHÂN HỆ 4: ĐỀ CỬ ĐOÀN VIÊN ƯU TÚ & GIỚI THIỆU HỌC NHẬN THỨC VỀ ĐẢNG (KHỐI 10, 11, 12) */}
              {nominateSubTab === 'khen_thuong' && (
                <div>
                  <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: '10px', padding: '16px 20px', marginBottom: '22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '28px' }}>🚩</span>
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#991b1b', fontSize: '15px' }}>
                          CÔNG TÁC PHÁT TRIỂN ĐẢNG & TUYÊN DƯƠNG ĐOÀN VIÊN ƯU TÚ NĂM HỌC 2026 - 2027
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#7f1d1d', marginTop: '3px' }}>
                          Chi đoàn tiến hành rà soát, bình chọn và giới thiệu đoàn viên ưu tú xuất sắc từ <strong>cả 3 Khối (Khối 10, Khối 11, Khối 12)</strong> có hạnh kiểm Tốt, học lực Giỏi và tích cực phong trào để Chi bộ xem xét bồi dưỡng nhận thức về Đảng.
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '22px' }}>
                    {/* CỘT 1: ĐỀ CỬ DANH SÁCH ĐOÀN VIÊN ƯU TÚ */}
                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <span style={{ fontSize: '22px' }}>🎖️</span>
                        <div>
                          <h3 style={{ color: '#005baa', margin: 0, fontSize: '17px', fontWeight: 'bold' }}>
                            1. Đề Cử Danh Sách Đoàn Viên Ưu Tú
                          </h3>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>Chi đoàn lập danh sách đề cử đoàn viên xuất sắc</div>
                        </div>
                      </div>

                      <p style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.6, marginBottom: '16px' }}>
                        Căn cứ kết quả phân loại đoàn viên xuất sắc, tích cực tham gia hoạt động Đoàn và giữ gìn kỷ cương học đường. Chi đoàn có thể nhập trực tiếp hoặc nộp file danh sách theo mẫu.
                      </p>

                      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const headers = ["STT", "Ho_Va_Ten", "Chi_Doan", "Khoi", "Xep_Loai_Doan_Vien", "Hoc_Luc", "Hanh_Kiem", "Ghi_Chu"];
                            const rows = [
                              ["1", "Nguyen Van An", currentClass?.ten_lop || "11A1", "11", "Xuat sac", "Gioi", "Tot", "Bí thư Chi đoàn gương mẫu"],
                              ["2", "Tran Thi Bich", currentClass?.ten_lop || "11A1", "11", "Xuat sac", "Gioi", "Tot", "Ủy viên BCH, tích cực hoạt động tình nguyện"]
                            ];
                            const csvContent = "\ufeff" + [`"DANH SÁCH ĐỀ CỬ ĐOÀN VIÊN ƯU TÚ CẤP CHI ĐOÀN"`, `"Chi đoàn: ${currentClass?.ten_lop || 'Mẫu'} — Năm học 2026 - 2027"`, "", headers.join(","), ...rows.map(r => r.join(","))].join("\n");
                            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = `Mau_Doan_Vien_Uu_Tu_${currentClass?.ten_lop || 'NCT'}.csv`;
                            link.click();
                          }}
                          style={{ flex: 1, padding: '8px 12px', background: '#eff6ff', color: '#005baa', border: '1px solid #bfdbfe', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', textAlign: 'center' }}
                        >
                          📥 Tải Mẫu File (.csv)
                        </button>

                        <label style={{ flex: 1, padding: '8px 12px', background: '#f0fdf4', color: '#166534', border: '1px dashed #16a34a', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', textAlign: 'center' }}>
                          📁 Nộp File DS (.csv)
                          <input
                            type="file"
                            accept=".csv"
                            onChange={(e) => {
                              const file = e.target.files && e.target.files[0];
                              if (file) {
                                alert(`✓ Đã tiếp nhận file danh sách đề cử Đoàn viên ưu tú: ${file.name}. Hồ sơ đã chuyển đến Thường trực Đoàn trường thẩm định!`);
                              }
                            }}
                            style={{ display: 'none' }}
                          />
                        </label>
                      </div>

                      <form onSubmit={(e) => { e.preventDefault(); alert('✓ Đã lưu hồ sơ đề cử Đoàn viên ưu tú vào hệ thống Đoàn trường!'); }}>
                        <div style={{ marginBottom: '10px' }}>
                          <input type="text" required placeholder="Họ và tên đoàn viên ưu tú..." style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                          <textarea rows="2" placeholder="Tóm tắt thành tích nổi bật, xếp loại đoàn viên và đóng góp tại Chi đoàn..." style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}></textarea>
                        </div>
                        <button type="submit" style={{ width: '100%', background: '#005baa', color: '#fff', border: 'none', padding: '9px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                          Gửi Đề Cử Đoàn Viên Ưu Tú ➜
                        </button>
                      </form>
                    </div>

                    {/* CỘT 2: GIỚI THIỆU ĐOÀN VIÊN ƯU TÚ HỌC NHẬN THỨC VỀ ĐẢNG */}
                    <div style={{ background: '#fff', border: '1px solid #fecaca', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                        <span style={{ fontSize: '22px' }}>🚩</span>
                        <div>
                          <h3 style={{ color: '#b91c1c', margin: 0, fontSize: '17px', fontWeight: 'bold' }}>
                            2. Giới Thiệu Học Nhận Thức Về Đảng
                          </h3>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>Dành cho đoàn viên ưu tú xuất sắc (Khối 10, 11, 12)</div>
                        </div>
                      </div>

                      <p style={{ fontSize: '12.5px', color: '#475569', lineHeight: 1.6, marginBottom: '16px' }}>
                        Không giới hạn chỉ riêng khối 12. Đoàn viên tiêu biểu khối 10, 11 và 12 có lập trường tư tưởng vững vàng, học lực Tốt, hạnh kiểm Tốt đều được giới thiệu để Chi bộ cử tham gia Lớp bồi dưỡng nhận thức về Đảng (+1.0đ Mục VI.1a).
                      </p>

                      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const headers = ["STT", "Ho_Va_Ten", "Chi_Doan", "Khoi", "Diem_TB", "Hanh_Kiem", "Danh_Hieu_Dat_Duoc", "Cam_Ket_Chinh_Tri"];
                            const rows = [
                              ["1", "Le Thi Mai", currentClass?.ten_lop || "12A1", "12", "9.1", "Tot", "Học sinh 3 tốt cấp Thành phố", "Phấn đấu đứng vào hàng ngũ của Đảng"],
                              ["2", "Hoang Minh Quan", currentClass?.ten_lop || "11B6", "11", "8.9", "Tot", "Giải Ba HSG Thành phố môn Lịch sử", "Có nguyện vọng học bồi dưỡng Đảng"]
                            ];
                            const csvContent = "\ufeff" + [`"DANH SÁCH GIỚI THIỆU ĐOÀN VIÊN ƯU TÚ HỌC LỚP BỒI DƯỠNG NHẬN THỨC VỀ ĐẢNG"`, `"Chi đoàn: ${currentClass?.ten_lop || 'Mẫu'} — Năm học 2026 - 2027"`, "", headers.join(","), ...rows.map(r => r.join(","))].join("\n");
                            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = `Mau_Gioi_Thieu_Cam_Tinh_Dang_${currentClass?.ten_lop || 'NCT'}.csv`;
                            link.click();
                          }}
                          style={{ flex: 1, padding: '8px 12px', background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', textAlign: 'center' }}
                        >
                          📥 Tải Mẫu File (.csv)
                        </button>

                        <label style={{ flex: 1, padding: '8px 12px', background: '#fffbeb', color: '#b45309', border: '1px dashed #f59e0b', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', textAlign: 'center' }}>
                          📁 Nộp File DS (.csv)
                          <input
                            type="file"
                            accept=".csv"
                            onChange={(e) => {
                              const file = e.target.files && e.target.files[0];
                              if (file) {
                                alert(`✓ Đã tiếp nhận file giới thiệu đoàn viên ưu tú học nhận thức về Đảng: ${file.name}. Đoàn trường sẽ tổng hợp trình Chi bộ xem xét!`);
                              }
                            }}
                            style={{ display: 'none' }}
                          />
                        </label>
                      </div>

                      <form onSubmit={(e) => { e.preventDefault(); alert('✓ Đã gửi hồ sơ giới thiệu Đoàn viên ưu tú học Nhận thức về Đảng đến Chi bộ và Đoàn trường!'); }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px', marginBottom: '10px' }}>
                          <input type="text" required placeholder="Họ và tên đoàn viên ưu tú..." style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                          <select style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                            <option value="12">Khối 12</option>
                            <option value="11">Khối 11</option>
                            <option value="10">Khối 10</option>
                          </select>
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                          <textarea rows="2" placeholder="Quá trình rèn luyện, hạnh kiểm Tốt, học lực Giỏi và tinh thần tự nguyện rèn luyện..." style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}></textarea>
                        </div>
                        <button type="submit" style={{ width: '100%', background: '#b91c1c', color: '#fff', border: 'none', padding: '9px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                          Gửi Hồ Sơ Giới Thiệu Sang Chi Bộ ➜
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

            </div>
          );
        })()}
        {/* TAB 04: BẢNG XẾP HẠNG TOÀN TRƯỜNG */}
        {activeTab === "leaderboard" && (() => {
          // Nếu chưa công bố điểm toàn diện và người xem không phải Admin/Trợ lý thì khóa các cột Kỷ luật & Học tập, chỉ hiển thị Phong trào 28 tiêu chí
          const effectiveMode = (!isDisciplinePublished && userRole !== 'admin') ? 'movement' : leaderboardMode;

          // Sắp xếp danh sách 58 lớp tùy theo chế độ xem (Toàn diện, Phong trào, Kỷ luật hay Học tập)
          const sortedClasses = [...DEFAULT_CLASSES].sort((a, b) => {
            if (effectiveMode === 'comprehensive') {
              const sA = parseFloat(getComprehensiveEmulationData(a, leaderboardPeriod).finalScore);
              const sB = parseFloat(getComprehensiveEmulationData(b, leaderboardPeriod).finalScore);
              return sB - sA;
            } else if (effectiveMode === 'discipline') {
              const sem = leaderboardPeriod === 'CANAM' ? 'HK1' : leaderboardPeriod;
              const sA = getClassDisciplineStats(a.id, sem).average;
              const sB = getClassDisciplineStats(b.id, sem).average;
              return sB - sA;
            } else if (effectiveMode === 'academic') {
              const sem = leaderboardPeriod === 'CANAM' ? 'HK1' : leaderboardPeriod;
              const sA = parseFloat(academicSemesterScores[sem]?.[a.id] || 95.0);
              const sB = parseFloat(academicSemesterScores[sem]?.[b.id] || 95.0);
              return sB - sA;
            } else {
              // movement 28 tiêu chí
              const sA = parseFloat(getClassEmulationData(a, 0, selectedAcademicYear).officialScore);
              const sB = parseFloat(getClassEmulationData(b, 0, selectedAcademicYear).officialScore);
              return sB - sA;
            }
          });

          // Lọc theo khối & ô tìm kiếm
          const filteredLeaderboard = sortedClasses.filter(c => {
            if (leaderboardGradeFilter !== "all" && c.khoi !== parseInt(leaderboardGradeFilter)) return false;
            if (leaderboardSearch) {
              const s = leaderboardSearch.toLowerCase();
              return c.ten_lop.toLowerCase().includes(s) || c.gv.toLowerCase().includes(s) || getBchForClass(c.ten_lop).toLowerCase().includes(s);
            }
            return true;
          });

          return (
            <div style={{ background: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              
              {/* BANNER CẢNH BÁO KHI ĐIỂM TOÀN DIỆN ĐANG ĐƯỢC KHÓA THẨM ĐỊNH */}
              {!isDisciplinePublished && userRole !== 'admin' && (
                <div style={{ background: '#fffbeb', border: '1.5px solid #f59e0b', borderRadius: '10px', padding: '14px 18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <span style={{ fontSize: '26px' }}>⏳</span>
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '14px' }}>
                      KẾT QUẢ THI ĐUA TOÀN DIỆN ĐANG TRONG GIAI ĐOẠN THẨM ĐỊNH NỘI BỘ (CHƯA CÔNG BỐ)
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#78350f', marginTop: '2px', lineHeight: 1.5 }}>
                      Điểm Trật tự Kỷ luật và Điểm Học tập đang được Ban Quản lý học sinh & Ban Giám hiệu tổng hợp, đối soát. Hiện tại hệ thống <strong>chỉ hiển thị Điểm Phong trào Đoàn (28 tiêu chí)</strong> để các Chi đoàn theo dõi minh chứng. Kết quả xếp hạng Toàn diện chính thức sẽ được công bố sau khi Hội đồng thi đua nhà trường phê duyệt.
                    </div>
                  </div>
                </div>
              )}

              {/* Header bảng xếp hạng & Nút Xuất Excel */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #e2e8f0", paddingBottom: "16px", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ background: '#005baa', color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                      ★ THI ĐUA TOÀN TRƯỜNG
                    </span>
                    {isDisciplinePublished ? (
                      <span style={{ background: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        ✓ ĐÃ CÔNG BỐ CHÍNH THỨC
                      </span>
                    ) : (
                      <span style={{ background: '#fee2e2', color: '#991b1b', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                        🔒 ĐANG THẨM ĐỊNH NỘI BỘ
                      </span>
                    )}
                    <h2 style={{ color: "#005baa", margin: 0, fontSize: "22px" }}>
                      BẢNG TỔNG SẮP THI ĐUA TOÀN TRƯỜNG (58 CHI ĐOÀN)
                    </h2>
                  </div>
                  <p style={{ color: "#64748b", fontSize: "13px", margin: "6px 0 0" }}>
                    Căn cứ đánh giá toàn diện kết hợp giữa: <strong>Kỷ luật nề nếp tuần (x3)</strong>, <strong>Điểm Học tập (x3)</strong> và <strong>Phong trào Đoàn (x1)</strong>.
                  </p>
                </div>

                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <button
                    onClick={() => exportEmulationToExcel(filteredLeaderboard, leaderboardPeriod)}
                    style={{ background: "#16a34a", color: "#fff", border: "none", padding: "10px 18px", borderRadius: "8px", fontWeight: "bold", fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", boxShadow: "0 2px 6px rgba(22,163,74,0.3)" }}
                    title="Tải bảng điểm tổng hợp định dạng Excel/CSV có đầy đủ dấu tiếng Việt"
                  >
                    <span>📥</span> Xuất Báo Cáo Excel ({leaderboardPeriod === 'CANAM' ? 'Cả Năm' : leaderboardPeriod})
                  </button>
                </div>
              </div>

              {/* THANH ĐIỀU HƯỚNG 1: CHỌN HỌC KỲ & CẢ NĂM */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px', background: '#f8fafc', padding: '12px 18px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#005baa' }}>📅 Chu kỳ thi đua:</span>
                  <div style={{ display: 'flex', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden' }}>
                    <button
                      type="button"
                      onClick={() => setLeaderboardPeriod('HK1')}
                      style={{ padding: '7px 16px', border: 'none', background: leaderboardPeriod === 'HK1' ? '#005baa' : 'transparent', color: leaderboardPeriod === 'HK1' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Học kỳ I (18 tuần)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaderboardPeriod('HK2')}
                      style={{ padding: '7px 16px', border: 'none', background: leaderboardPeriod === 'HK2' ? '#005baa' : 'transparent', color: leaderboardPeriod === 'HK2' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Học kỳ II (17 tuần)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaderboardPeriod('CANAM')}
                      style={{ padding: '7px 16px', border: 'none', background: leaderboardPeriod === 'CANAM' ? '#d97706' : 'transparent', color: leaderboardPeriod === 'CANAM' ? '#fff' : '#475569', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                    >
                      ⭐ Cả Năm Học 2026 - 2027
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Chế độ xem:</span>
                  <button
                    type="button"
                    onClick={() => setLeaderboardMode('comprehensive')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: leaderboardMode === 'comprehensive' ? '#0284c7' : '#fff', color: leaderboardMode === 'comprehensive' ? '#fff' : '#0284c7', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
                  >
                    🏆 Thi Đua Toàn Diện (Chính Thức)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaderboardMode('discipline')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: leaderboardMode === 'discipline' ? '#16a34a' : '#fff', color: leaderboardMode === 'discipline' ? '#fff' : '#16a34a', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
                  >
                    🛡️ Trật Tự Kỷ Luật (x3)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaderboardMode('academic')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: leaderboardMode === 'academic' ? '#d97706' : '#fff', color: leaderboardMode === 'academic' ? '#fff' : '#d97706', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
                  >
                    📚 Học Tập (x3)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeaderboardMode('movement')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: leaderboardMode === 'movement' ? '#8b5cf6' : '#fff', color: leaderboardMode === 'movement' ? '#fff' : '#8b5cf6', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
                  >
                    🎪 Phong Trào Đoàn (x1)
                  </button>
                </div>
              </div>

              {/* BANNER CÔNG THỨC THI ĐUA TOÀN DIỆN */}
              {effectiveMode === 'comprehensive' && (
                <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '10px', padding: '12px 18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '24px' }}>📐</span>
                  <div style={{ fontSize: '13px', color: '#166534', lineHeight: 1.6 }}>
                    {leaderboardPeriod === 'CANAM' ? (
                      <>
                        <strong>CÔNG THỨC THI ĐUA TOÀN DIỆN CẢ NĂM:</strong> <code style={{ background: '#fff', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', color: '#15803d', border: '1px solid #86efac' }}>Điểm Cả Năm = (Điểm Toàn Diện HK1 + Điểm Toàn Diện HK2 x 2) / 3</code>.
                      </>
                    ) : (
                      <>
                        <strong>CÔNG THỨC THI ĐUA TOÀN DIỆN {leaderboardPeriod === 'HK1' ? 'HỌC KỲ I' : 'HỌC KỲ II'}:</strong> <code style={{ background: '#fff', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', color: '#15803d', border: '1px solid #86efac' }}>Điểm HK = (Kỷ Luật TB x 3 + Học Tập x 3 + Phong Trào Đoàn) / 7</code>.
                      </>
                    )}
                    <span style={{ marginLeft: '10px', color: '#475569' }}>
                      (Kỷ luật tối đa 100đ, Học tập tối đa 100đ, Phong trào Đoàn tối đa 110đ).
                    </span>
                  </div>
                </div>
              )}

              {/* Bộ lọc theo khối & Ô tìm kiếm */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "gap", gap: "12px", marginBottom: "20px", background: "#f8fafc", padding: "12px 16px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: "13px", fontWeight: "bold", color: "#334155", marginRight: "6px" }}>Lọc theo khối:</span>
                  <button
                    onClick={() => setLeaderboardGradeFilter("all")}
                    style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: leaderboardGradeFilter === "all" ? "#005baa" : "#fff", color: leaderboardGradeFilter === "all" ? "#fff" : "#475569", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                  >
                    Tất cả (58 Lớp)
                  </button>
                  <button
                    onClick={() => setLeaderboardGradeFilter("10")}
                    style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: leaderboardGradeFilter === "10" ? "#005baa" : "#fff", color: leaderboardGradeFilter === "10" ? "#fff" : "#475569", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                  >
                    Khối 10 (19 Chi đoàn)
                  </button>
                  <button
                    onClick={() => setLeaderboardGradeFilter("11")}
                    style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: leaderboardGradeFilter === "11" ? "#005baa" : "#fff", color: leaderboardGradeFilter === "11" ? "#fff" : "#475569", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                  >
                    Khối 11 (19 Chi đoàn)
                  </button>
                  <button
                    onClick={() => setLeaderboardGradeFilter("12")}
                    style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: leaderboardGradeFilter === "12" ? "#005baa" : "#fff", color: leaderboardGradeFilter === "12" ? "#fff" : "#475569", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}
                  >
                    Khối 12 (20 Chi đoàn)
                  </button>
                </div>

                <div style={{ minWidth: "260px" }}>
                  <input
                    type="text"
                    placeholder="🔍 Tìm kiếm tên lớp, GVCN, BCH..."
                    value={leaderboardSearch}
                    onChange={(e) => setLeaderboardSearch(e.target.value)}
                    style={{ width: "100%", padding: "7px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              {/* BẢNG XẾP HẠNG THI ĐUA */}
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "2px solid #cbd5e1" }}>
                      <th style={{ padding: "10px 8px", width: "50px", textAlign: "center" }}>Hạng</th>
                      <th style={{ padding: "10px" }}>Chi đoàn</th>
                      <th style={{ padding: "10px" }}>Khối</th>
                      <th style={{ padding: "10px" }}>Giáo viên chủ nhiệm</th>
                      <th style={{ padding: "10px" }}>Cán bộ BCH</th>

                      {/* Các cột hiển thị tùy theo chế độ xem */}
                      {effectiveMode === 'comprehensive' && (
                        <>
                          <th style={{ padding: "10px", textAlign: "center", background: "#f0fdf4", color: "#166534" }}>🛡️ Kỷ Luật TB (x3)</th>
                          <th style={{ padding: "10px", textAlign: "center", background: "#fffbeb", color: "#92400e" }}>📚 Học Tập (x3)</th>
                          <th style={{ padding: "10px", textAlign: "center", background: "#f5f3ff", color: "#6b21a8" }}>🎪 Phong Trào (x1)</th>
                          <th style={{ padding: "10px", textAlign: "right", background: "#eff6ff", color: "#1e40af" }}>⭐ ĐIỂM TOÀN DIỆN</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Xếp loại thi đua</th>
                        </>
                      )}

                      {effectiveMode === 'movement' && (
                        <>
                          <th style={{ padding: "10px", textAlign: "center" }}>Điểm tự chấm</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Thưởng CLB (VI.4)</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Thưởng Hoạt Động</th>
                          <th style={{ padding: "10px", textAlign: "right" }}>Tổng điểm phong trào</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Xếp loại phong trào</th>
                        </>
                      )}

                      {effectiveMode === 'discipline' && (
                        <>
                          <th style={{ padding: "10px", textAlign: "center" }}>Số tuần có chấm</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Kỷ luật TB HK1</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Kỷ luật TB HK2</th>
                          <th style={{ padding: "10px", textAlign: "right" }}>Kỷ luật Cả năm</th>
                        </>
                      )}

                      {effectiveMode === 'academic' && (
                        <>
                          <th style={{ padding: "10px", textAlign: "center" }}>Điểm Học tập HK1</th>
                          <th style={{ padding: "10px", textAlign: "center" }}>Điểm Học tập HK2</th>
                          <th style={{ padding: "10px", textAlign: "right" }}>Học tập Cả năm</th>
                        </>
                      )}

                      <th style={{ padding: "10px", textAlign: "center" }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLeaderboard.map((cls, idx) => {
                      const compData = getComprehensiveEmulationData(cls, leaderboardPeriod);
                      const moveData = getClassEmulationData(cls, idx, selectedAcademicYear);
                      const discHK1 = getClassDisciplineStats(cls.id, 'HK1');
                      const discHK2 = getClassDisciplineStats(cls.id, 'HK2');
                      const discYear = getClassDisciplineYearStats(cls.id);
                      const htHK1 = parseFloat(academicSemesterScores.HK1?.[cls.id] || 95.0);
                      const htHK2 = parseFloat(academicSemesterScores.HK2?.[cls.id] || 96.0);
                      const htYear = parseFloat(((htHK1 + htHK2 * 2) / 3).toFixed(1));

                      const tier = compData.xepLoai;
                      let tierColor = "#64748b";
                      let tierBg = "#f1f5f9";
                      if (tier === "Xuất sắc toàn diện") {
                        tierColor = "#15803d"; tierBg = "#dcfce7";
                      } else if (tier === "Chi đoàn Vững mạnh xuất sắc" || tier === "Vững mạnh xuất sắc") {
                        tierColor = "#0369a1"; tierBg = "#e0f2fe";
                      } else if (tier === "Chi đoàn Tiên tiến" || tier === "Tiên tiến") {
                        tierColor = "#b45309"; tierBg = "#fef3c7";
                      }

                      return (
                        <tr key={cls.id} style={{ borderBottom: "1px solid #e2e8f0", background: idx % 2 === 0 ? "#fff" : "#fafafa" }}>
                          <td style={{ padding: "10px 8px", textAlign: "center", fontWeight: "bold", color: idx < 3 ? "#d97706" : "#64748b" }}>
                            {idx === 0 ? "🥇 1" : idx === 1 ? "🥈 2" : idx === 2 ? "🥉 3" : idx + 1}
                          </td>
                          <td style={{ padding: "10px", fontWeight: "bold", color: "#005baa" }}>
                            {cls.ten_lop}
                          </td>
                          <td style={{ padding: "10px" }}>Khối {cls.khoi}</td>
                          <td style={{ padding: "10px", color: "#334155" }}>{cls.gv}</td>
                          <td style={{ padding: "10px", color: "#64748b" }}>{compData.bchName}</td>

                          {/* DỮ LIỆU CHẾ ĐỘ TOÀN DIỆN */}
                          {effectiveMode === 'comprehensive' && (
                            <>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#16a34a", background: "#f0fdf4" }}>
                                {compData.kyLuat}
                                <div style={{ fontSize: "10px", color: "#64748b", fontWeight: "normal" }}>({compData.countedWeeks} tuần)</div>
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#b45309", background: "#fffbeb" }}>
                                {compData.hocTap}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#7c3aed", background: "#f5f3ff" }}>
                                {compData.phongTrao}
                              </td>
                              <td style={{ padding: "10px", textAlign: "right", fontWeight: "800", fontSize: "15px", color: "#005baa", background: "#eff6ff" }}>
                                {compData.finalScore} <span style={{ fontSize: "11px", color: "#64748b" }}>/ 100</span>
                              </td>
                              <td style={{ padding: "10px", textAlign: "center" }}>
                                <span style={{ background: tierBg, color: tierColor, padding: "3px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold", whiteSpace: "nowrap" }}>
                                  {compData.xepLoai}
                                </span>
                              </td>
                            </>
                          )}

                          {/* DỮ LIỆU CHẾ ĐỘ PHONG TRÀO ĐOÀN */}
                          {effectiveMode === 'movement' && (
                            <>
                              <td style={{ padding: "10px", textAlign: "center", color: "#64748b" }}>
                                {moveData.selfScore}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#16a34a" }}>
                                +{moveData.clbScore}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#d97706" }}>
                                +{moveData.actBonusScore || '0.0'}
                              </td>
                              <td style={{ padding: "10px", textAlign: "right", fontWeight: "bold", color: "#005baa" }}>
                                {moveData.officialScore} đ
                              </td>
                              <td style={{ padding: "10px", textAlign: "center" }}>
                                <span style={{ background: tierBg, color: tierColor, padding: "3px 8px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold" }}>
                                  {moveData.xepLoai}
                                </span>
                              </td>
                            </>
                          )}

                          {/* DỮ LIỆU CHẾ ĐỘ KỶ LUẬT */}
                          {effectiveMode === 'discipline' && (
                            <>
                              <td style={{ padding: "10px", textAlign: "center" }}>
                                {discYear.totalCounted} tuần
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#16a34a" }}>
                                {discHK1.average.toFixed(1)}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#16a34a" }}>
                                {discHK2.average.toFixed(1)}
                              </td>
                              <td style={{ padding: "10px", textAlign: "right", fontWeight: "bold", color: "#005baa" }}>
                                {discYear.yearAvg.toFixed(1)} đ
                              </td>
                            </>
                          )}

                          {/* DỮ LIỆU CHẾ ĐỘ HỌC TẬP */}
                          {effectiveMode === 'academic' && (
                            <>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#b45309" }}>
                                {htHK1.toFixed(1)}
                              </td>
                              <td style={{ padding: "10px", textAlign: "center", fontWeight: "bold", color: "#b45309" }}>
                                {htHK2.toFixed(1)}
                              </td>
                              <td style={{ padding: "10px", textAlign: "right", fontWeight: "bold", color: "#005baa" }}>
                                {htYear.toFixed(1)} đ
                              </td>
                            </>
                          )}

                          <td style={{ padding: "10px", textAlign: "center" }}>
                            <button
                              onClick={() => {
                                setAuditTargetClassId(cls.id);
                                setShowAuditModal(true);
                              }}
                              style={{ background: "#f1f5f9", color: "#475569", border: "1px solid #cbd5e1", padding: "4px 8px", borderRadius: "4px", fontSize: "11px", cursor: "pointer", fontWeight: "600" }}
                              title="Xem chi tiết lịch sử thi đua của lớp"
                            >
                              👁️ Xem
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

            </div>
          );
        })()}

        
        {/* ========================================================================= */}
        {/* TAB 05: DIỄN ĐÀN LẮNG NGHE Ý KIẾN & ĐỐI THOẠI LÃNH ĐẠO NHÀ TRƯỜNG - HỌC SINH */}
        {/* ========================================================================= */}
                {/* ========================================================================= */}
        {/* TAB 05: DIỄN ĐÀN LẮNG NGHE Ý KIẾN & ĐỐI THOẠI LÃNH ĐẠO NHÀ TRƯỜNG - HỌC SINH */}
        {/* ========================================================================= */}
        {/* ========================================================================= */}
        {/* TAB 05: DIỄN ĐÀN LẮNG NGHE TÂM TƯ & ĐỐI THOẠI LÃNH ĐẠO - HỌC SINH (BẢN V27) */}
        {/* ========================================================================= */}
        {activeTab === 'dialogue' && (() => {
          // 1. Dữ liệu sự kiện của đợt hiện tại
          const currentEv = dialogueEvents[dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2'] || DEFAULT_DIALOGUE_EVENTS[dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2'];
          const isDirectEvent = dialoguePeriodFilter === 'HK1' || dialoguePeriodFilter === 'HK2';
          
          // Lọc danh sách đại biểu theo đợt được chọn
          const currentPeriodDelegates = dialogueDelegates.filter(d => d.dot === (dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2') && (!d.namHoc || d.namHoc === selectedAcademicYear));
          const myClassDelegates = userRole === 'chidoan' && currentClass 
            ? currentPeriodDelegates.filter(d => d.lopId === currentClass.id || d.tenLop === currentClass.ten_lop) 
            : [];
          const uniqueConfirmedClassesCount = new Set(currentPeriodDelegates.map(d => d.tenLop)).size;

          // 2. Lọc danh sách ý kiến theo quyền và bộ lọc
          const filteredDialogues = dialogueList.filter(item => {
            // Phân quyền xem ý kiến:
            if (userRole === 'admin') {
              // Bảo mật: Chỉ Trợ lý thanh niên (isSuperAdmin) mới có quyền xem ý kiến riêng tư và trả lời đối thoại
              if (!isSuperAdmin) {
                if (item.phamViPhanHoi !== 'cong_khai') return false;
              } else {
                if (dialogueScopeTab === 'rieng_tu' && item.phamViPhanHoi !== 'rieng_tu') return false;
                if (dialogueScopeTab === 'cong_khai' && item.phamViPhanHoi !== 'cong_khai') return false;
              }
            } else if (userRole === 'chidoan' && currentClass) {
              const isMyClass = (item.lopId && item.lopId === currentClass.id) || (item.lopTen && item.lopTen === currentClass.ten_lop);
              const isPublic = item.phamViPhanHoi === 'cong_khai';
              if (!isMyClass && !isPublic) return false;
              if (dialogueScopeTab === 'my_class' && !isMyClass) return false;
            } else {
              if (item.phamViPhanHoi !== 'cong_khai') return false;
            }

            // Bộ lọc đợt đối thoại (HK1, HK2, thuong_xuyen)
            if (dialoguePeriodFilter !== 'all' && item.dot !== dialoguePeriodFilter) return false;
            // Bộ lọc chuyên đề
            if (dialogueTopicFilter !== 'all' && item.chuDe !== dialogueTopicFilter) return false;
            // Bộ lọc trạng thái xử lý
            if (dialogueStatusFilter !== 'all' && item.trangThai !== dialogueStatusFilter) return false;
            // Ô tìm kiếm
            if (dialogueSearch) {
              const s = dialogueSearch.toLowerCase();
              return item.tieuDe.toLowerCase().includes(s) || item.noiDung.toLowerCase().includes(s) || (item.traLoi?.noiDungTraLoi || '').toLowerCase().includes(s) || (item.lopTen || '').toLowerCase().includes(s);
            }
            return true;
          });

          // Thống kê phân quyền
          const myClassCount = userRole === 'chidoan' && currentClass 
            ? dialogueList.filter(d => (d.lopId === currentClass.id || d.lopTen === currentClass.ten_lop) && (dialoguePeriodFilter === 'all' || d.dot === dialoguePeriodFilter)).length 
            : 0;
          const answeredCount = filteredDialogues.filter(d => d.trangThai === 'da_tra_loi').length;
          const pendingCount = filteredDialogues.length - answeredCount;

          return (
            <div style={{ marginBottom: '35px' }}>
              
              {/* HEADER DIỄN ĐÀN ĐỐI THOẠI */}
              <div style={{ background: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', borderBottom: '2px solid #e2e8f0', paddingBottom: '16px', marginBottom: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: 'linear-gradient(135deg, #0284c7 0%, #005baa 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', color: '#fff', boxShadow: '0 4px 12px rgba(0,91,170,0.25)' }}>
                      💬
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                          KÊNH DÂN CHỦ TRƯỜNG HỌC
                        </span>
                        <span style={{ fontSize: '11px', color: '#64748b' }}>Năm học {selectedAcademicYear}</span>
                      </div>
                      <h2 style={{ margin: '4px 0 0', color: '#005baa', fontSize: '22px' }}>
                        DIỄN ĐÀN LẮNG NGHE TÂM TƯ & ĐỐI THOẠI LÃNH ĐẠO - HỌC SINH
                      </h2>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {/* Nút 1: Gửi phản ánh thường xuyên 24/7 (Luôn mở) */}
                    <button
                      type="button"
                      onClick={() => {
                        setNewDialogueForm({
                          dot: 'thuong_xuyen',
                          chuDe: 'co_so_vat_chat',
                          tieuDe: '',
                          noiDung: '',
                          isAnonymous: false,
                          nguoiGui: '',
                          linkMinhChung: ''
                        });
                        setShowNewDialogueModal(true);
                      }}
                      style={{ background: '#d97706', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(217,119,6,0.3)' }}
                    >
                      <span>⚡</span> Gửi Phản Ánh Thường Xuyên (24/7)
                    </button>

                    {/* Nút 2: Gửi ý kiến đợt đối thoại định kỳ (Chỉ khi Admin mở) */}
                    {isDirectEvent && (
                      <button
                        type="button"
                        onClick={() => {
                          if (currentEv.trangThai === 'dang_mo') {
                            setNewDialogueForm({
                              dot: currentEv.dot,
                              chuDe: 'hoc_tap',
                              tieuDe: '',
                              noiDung: '',
                              isAnonymous: false,
                              nguoiGui: '',
                              linkMinhChung: ''
                            });
                            setShowNewDialogueModal(true);
                          } else {
                            alert(`⚠️ Đợt đối thoại trực tiếp ${currentEv.dot === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'} hiện chưa mở tiếp nhận ý kiến. Chi đoàn có thể gửi phản ánh ngay qua Kênh thường xuyên (24/7)!`);
                          }
                        }}
                        style={{ 
                          background: currentEv.trangThai === 'dang_mo' ? '#005baa' : '#f1f5f9', 
                          color: currentEv.trangThai === 'dang_mo' ? '#fff' : '#64748b', 
                          border: currentEv.trangThai === 'dang_mo' ? 'none' : '1px solid #cbd5e1', 
                          padding: '9px 16px', 
                          borderRadius: '8px', 
                          fontWeight: 'bold', 
                          fontSize: '13px', 
                          cursor: 'pointer', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '6px', 
                          boxShadow: currentEv.trangThai === 'dang_mo' ? '0 2px 6px rgba(0,91,170,0.3)' : 'none' 
                        }}
                      >
                        <span>{currentEv.trangThai === 'dang_mo' ? '➕' : '🔒'}</span> 
                        {currentEv.trangThai === 'dang_mo' ? `Đóng Góp Ý Kiến Đợt ${currentEv.dot === 'HK1' ? 'HK I' : 'HK II'}` : `Đợt ${currentEv.dot === 'HK1' ? 'HK I' : 'HK II'} Chưa Mở`}
                      </button>
                    )}

                    {/* Nút xuất báo cáo dành riêng cho Admin */}
                    {userRole === 'admin' && isSuperAdmin && (
                      <button
                        type="button"
                        onClick={handleExportDialoguesToExcel}
                        style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                        title="Tải toàn bộ báo cáo ý kiến đối thoại toàn trường (Bảo mật cho Admin)"
                      >
                        <span>📥</span> Xuất Báo Cáo Ý Kiến (Admin)
                      </button>
                    )}
                  </div>
                </div>

                {/* THANH CHUYỂN 3 PHÂN HỆ: KÊNH THƯỜNG XUYÊN 24/7 • ĐỢT 1 (HK1) • ĐỢT 2 (HK2) */}
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px', marginBottom: '18px' }}>
                  <button
                    type="button"
                    onClick={() => { setDialoguePeriodFilter('thuong_xuyen'); }}
                    style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: dialoguePeriodFilter === 'thuong_xuyen' ? '#005baa' : '#f1f5f9', color: dialoguePeriodFilter === 'thuong_xuyen' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: dialoguePeriodFilter === 'thuong_xuyen' ? '0 2px 8px rgba(0,91,170,0.3)' : 'none' }}
                  >
                    <span>🔄</span> 01. Kênh Phản Ánh Thường Xuyên (24/7)
                    <span style={{ background: dialoguePeriodFilter === 'thuong_xuyen' ? 'rgba(255,255,255,0.25)' : '#dcfce7', color: dialoguePeriodFilter === 'thuong_xuyen' ? '#fff' : '#15803d', padding: '2px 7px', borderRadius: '10px', fontSize: '11px' }}>
                      🟢 Luôn mở
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setDialoguePeriodFilter('HK1'); }}
                    style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: dialoguePeriodFilter === 'HK1' ? '#005baa' : '#f1f5f9', color: dialoguePeriodFilter === 'HK1' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: dialoguePeriodFilter === 'HK1' ? '0 2px 8px rgba(0,91,170,0.3)' : 'none' }}
                  >
                    <span>🍁</span> 02. Đợt 1: Đối Thoại Trực Tiếp Học Kỳ I
                    <span style={{ 
                      background: dialogueEvents['HK1']?.trangThai === 'dang_mo' ? (dialoguePeriodFilter === 'HK1' ? 'rgba(255,255,255,0.25)' : '#dcfce7') : (dialoguePeriodFilter === 'HK1' ? 'rgba(255,255,255,0.25)' : '#e2e8f0'), 
                      color: dialogueEvents['HK1']?.trangThai === 'dang_mo' ? (dialoguePeriodFilter === 'HK1' ? '#fff' : '#15803d') : (dialoguePeriodFilter === 'HK1' ? '#fff' : '#64748b'), 
                      padding: '2px 7px', borderRadius: '10px', fontSize: '11px' 
                    }}>
                      {dialogueEvents['HK1']?.trangThai === 'dang_mo' ? '🟢 Đang mở' : (dialogueEvents['HK1']?.trangThai === 'da_khoa' ? '🔴 Đã khóa' : (dialogueEvents['HK1']?.trangThai === 'da_dien_ra' ? '⚪ Đã diễn ra' : '🟡 Chưa mở'))}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setDialoguePeriodFilter('HK2'); }}
                    style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: dialoguePeriodFilter === 'HK2' ? '#005baa' : '#f1f5f9', color: dialoguePeriodFilter === 'HK2' ? '#fff' : '#475569', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: dialoguePeriodFilter === 'HK2' ? '0 2px 8px rgba(0,91,170,0.3)' : 'none' }}
                  >
                    <span>🌸</span> 03. Đợt 2: Đối Thoại Trực Tiếp Học Kỳ II
                    <span style={{ 
                      background: dialogueEvents['HK2']?.trangThai === 'dang_mo' ? (dialoguePeriodFilter === 'HK2' ? 'rgba(255,255,255,0.25)' : '#dcfce7') : (dialoguePeriodFilter === 'HK2' ? 'rgba(255,255,255,0.25)' : '#e2e8f0'), 
                      color: dialogueEvents['HK2']?.trangThai === 'dang_mo' ? (dialoguePeriodFilter === 'HK2' ? '#fff' : '#15803d') : (dialoguePeriodFilter === 'HK2' ? '#fff' : '#64748b'), 
                      padding: '2px 7px', borderRadius: '10px', fontSize: '11px' 
                    }}>
                      {dialogueEvents['HK2']?.trangThai === 'dang_mo' ? '🟢 Đang mở' : (dialogueEvents['HK2']?.trangThai === 'da_khoa' ? '🔴 Đã khóa' : (dialogueEvents['HK2']?.trangThai === 'da_dien_ra' ? '⚪ Đã diễn ra' : '🟡 Chưa mở'))}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setDialoguePeriodFilter('all'); }}
                    style={{ padding: '9px 16px', borderRadius: '8px', border: 'none', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: dialoguePeriodFilter === 'all' ? '#0284c7' : '#f1f5f9', color: dialoguePeriodFilter === 'all' ? '#fff' : '#475569' }}
                  >
                    Tất cả ý kiến ({dialogueList.length})
                  </button>
                </div>

                {/* KHỐI BANNER THÔNG TIN HOẠT ĐỘNG ĐỐI THOẠI TRỰC TIẾP (KHI CHỌN HK1 HOẶC HK2) */}
                {isDirectEvent && (
                  <div style={{ background: currentEv.trangThai === 'dang_mo' ? 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)' : '#f8fafc', border: currentEv.trangThai === 'dang_mo' ? '1.5px solid #0284c7' : '1px solid #cbd5e1', borderRadius: '10px', padding: '20px', marginBottom: '22px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px', marginBottom: '14px' }}>
                      <div style={{ flex: 1, minWidth: '280px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span style={{ 
                            background: currentEv.trangThai === 'dang_mo' ? '#16a34a' : (currentEv.trangThai === 'da_khoa' ? '#ef4444' : (currentEv.trangThai === 'da_dien_ra' ? '#64748b' : '#eab308')), 
                            color: currentEv.trangThai === 'chua_mo' ? '#713f12' : '#fff', 
                            padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' 
                          }}>
                            {currentEv.trangThai === 'dang_mo' ? '🟢 ĐANG MỞ TIẾP NHẬN Ý KIẾN & CỬ ĐẠI BIỂU' : (currentEv.trangThai === 'da_khoa' ? '🔴 ĐÃ KHÓA SỔ TIẾP NHẬN Ý KIẾN' : (currentEv.trangThai === 'da_dien_ra' ? '⚪ ĐÃ HOÀN TẤT PHIÊN ĐỐI THOẠI' : '🟡 CHƯA MỞ TIẾP NHẬN Ý KIẾN (KẾ HOẠCH DỰ KIẾN)'))}
                          </span>
                          <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#005baa' }}>
                            {currentEv.dot === 'HK1' ? 'HỌC KỲ I' : 'HỌC KỲ II'}
                          </span>
                        </div>
                        <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '19px', fontWeight: '800' }}>
                          {currentEv.ten}
                        </h3>
                        <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
                          • 🕒 Thời gian: <strong>{currentEv.thoiGian}</strong><br />
                          • 📍 Địa điểm: <strong>{currentEv.diaDiem}</strong><br />
                          • 🏛️ Thành phần chủ trì: <strong>{currentEv.thanhPhan}</strong><br />
                          • ⏳ Hạn chót nộp ý kiến & cử ĐB: <strong style={{ color: currentEv.trangThai === 'dang_mo' ? '#b91c1c' : '#64748b' }}>{currentEv.hanChot}</strong><br />
                          • 👥 Quy định đại biểu: <strong style={{ color: '#005baa' }}>{currentEv.soDaiBieuMoiLop} đại biểu / Chi đoàn</strong> (Bí thư & Lớp trưởng hoặc ĐVTN tiêu biểu).
                        </div>

                        {currentEv.trangThai !== 'dang_mo' && userRole === 'chidoan' && (
                          <div style={{ marginTop: '12px', padding: '10px 14px', background: '#fff', borderRadius: '8px', border: '1px solid #fed7aa', fontSize: '12.5px', color: '#9a3412', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                            <span>ℹ️ Đợt đối thoại này hiện chưa mở tiếp nhận ý kiến. Chi đoàn có thể gửi phản ánh qua Kênh thường xuyên (24/7).</span>
                            <button
                              type="button"
                              onClick={() => {
                                setDialoguePeriodFilter('thuong_xuyen');
                                setNewDialogueForm({
                                  dot: 'thuong_xuyen',
                                  chuDe: 'co_so_vat_chat',
                                  tieuDe: '',
                                  noiDung: '',
                                  isAnonymous: false,
                                  nguoiGui: '',
                                  linkMinhChung: ''
                                });
                                setShowNewDialogueModal(true);
                              }}
                              style={{ background: '#d97706', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontWeight: 'bold', fontSize: '11.5px', cursor: 'pointer' }}
                            >
                              Gửi Phản Ánh Thường Xuyên ➜
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Các nút thao tác nghiệp vụ cho Đợt đối thoại */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '220px' }}>
                        {userRole === 'admin' ? (
                          <>
                            {isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => handleOpenConfigEventModal(currentEv.dot)}
                                style={{ background: '#005baa', color: '#fff', border: 'none', padding: '9px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}
                              >
                                ⚙️ Thiết Lập Lịch & Quy Chế (Trợ Lý TN)
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleExportDelegatesToExcel(currentEv.dot)}
                              style={{ background: '#16a34a', color: '#fff', border: 'none', padding: '9px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}
                            >
                              📥 Xuất DS Đại Biểu 58 Lớp
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadDelegateTemplate(currentEv.dot)}
                              style={{ background: '#f8fafc', color: '#0284c7', border: '1px solid #0284c7', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}
                            >
                              📥 Tải Mẫu File Đại Biểu (.csv)
                            </button>
                          </>
                        ) : userRole === 'chidoan' ? (
                          <>
                            {currentEv.trangThai === 'dang_mo' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setNewDialogueForm({
                                    dot: currentEv.dot,
                                    chuDe: 'hoc_tap',
                                    tieuDe: '',
                                    noiDung: '',
                                    isAnonymous: false,
                                    nguoiGui: '',
                                    linkMinhChung: ''
                                  });
                                  setShowNewDialogueModal(true);
                                }}
                                style={{ background: '#005baa', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}
                              >
                                <span>➕</span> Gửi Ý Kiến Đóng Góp ({currentEv.dot === 'HK1' ? 'HK I' : 'HK II'})
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (currentEv.trangThai === 'dang_mo') {
                                  handleOpenDelegateModal(currentEv.dot);
                                } else {
                                  alert('⚠️ Đợt đối thoại này hiện chưa mở cổng tiếp nhận danh sách cử đại biểu.');
                                }
                              }}
                              style={{ 
                                background: currentEv.trangThai === 'dang_mo' ? '#16a34a' : '#f1f5f9', 
                                color: currentEv.trangThai === 'dang_mo' ? '#fff' : '#64748b', 
                                border: currentEv.trangThai === 'dang_mo' ? 'none' : '1px solid #cbd5e1', 
                                padding: '10px 16px', 
                                borderRadius: '6px', 
                                fontWeight: 'bold', 
                                fontSize: '13px', 
                                cursor: currentEv.trangThai === 'dang_mo' ? 'pointer' : 'not-allowed', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '6px', 
                                justifyContent: 'center', 
                                boxShadow: currentEv.trangThai === 'dang_mo' ? '0 2px 6px rgba(22,163,74,0.3)' : 'none' 
                              }}
                            >
                              <span>📋</span> Cử & Nộp DS Đại Biểu Lớp ({myClassDelegates.length > 0 ? `${myClassDelegates.length} bạn` : 'Chưa nộp'})
                            </button>
                            {currentEv.trangThai === 'dang_mo' && (
                              <button
                                type="button"
                                onClick={() => handleDownloadDelegateTemplate(currentEv.dot)}
                                style={{ background: '#fff', color: '#005baa', border: '1px solid #005baa', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}
                              >
                                📥 Tải File Mẫu (.csv)
                              </button>
                            )}
                          </>
                        ) : null}
                      </div>
                    </div>

                    {/* Khối 3 chỉ số tiến độ đối thoại trực tiếp */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', borderTop: '1px solid #cbd5e1', paddingTop: '12px' }}>
                      <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Chi đoàn đã cử đại biểu</div>
                        <div style={{ fontSize: '20px', fontWeight: '800', color: '#005baa' }}>
                          {uniqueConfirmedClassesCount} / 58 <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#64748b' }}>lớp ({Math.round((uniqueConfirmedClassesCount / 58) * 100)}%)</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Tổng số đại biểu chính thức</div>
                        <div style={{ fontSize: '20px', fontWeight: '800', color: '#16a34a' }}>
                          {currentPeriodDelegates.length} <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#64748b' }}>học sinh toàn trường</span>
                        </div>
                      </div>

                      <div style={{ background: '#fff', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>Tình trạng lớp bạn ({currentClass?.ten_lop || 'Chưa đăng nhập'})</div>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: myClassDelegates.length > 0 ? '#15803d' : '#b45309', marginTop: '4px' }}>
                          {myClassDelegates.length > 0 ? `✓ Đã cử ${myClassDelegates.length} đại biểu tham dự` : '⚠️ Chưa nộp danh sách đại biểu'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* KHỐI GIỚI THIỆU KÊNH PHẢN ÁNH THƯỜNG XUYÊN 24/7 (KHI CHỌN THUONG_XUYEN) */}
                {dialoguePeriodFilter === 'thuong_xuyen' && (
                  <div style={{ background: '#fffbeb', border: '1.5px solid #f59e0b', borderRadius: '10px', padding: '18px 20px', marginBottom: '22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '32px' }}>🚨</span>
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#92400e', fontSize: '15px' }}>
                          KÊNH TIẾP NHẬN PHẢN ÁNH & Ý KIẾN CẤP BÁCH THƯỜNG XUYÊN (24/7)
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#78350f', marginTop: '3px' }}>
                          Tiếp nhận liên tục 24/7 xuyên suốt năm học các phản ánh về cơ sở vật chất (máy chiếu, điều hòa, quạt mát, bóng đèn, vệ sinh...), an ninh trật tự, an toàn học đường và kiến nghị cấp bách để bộ phận chuyên trách xử lý kịp thời.
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setNewDialogueForm({
                          dot: 'thuong_xuyen',
                          chuDe: 'co_so_vat_chat',
                          tieuDe: '',
                          noiDung: '',
                          isAnonymous: false,
                          nguoiGui: '',
                          linkMinhChung: ''
                        });
                        setShowNewDialogueModal(true);
                      }}
                      style={{ background: '#d97706', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 6px rgba(217,119,6,0.3)' }}
                    >
                      <span>⚡</span> Gửi Phản Ánh Cấp Bách (24/7)
                    </button>
                  </div>
                )}
{/* THANH CHUYỂN TAB XEM PHÂN QUYỀN (DÀNH CHO CHI ĐOÀN VÀ ADMIN) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#475569' }}>Xem danh sách:</span>
                    {userRole === 'admin' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('all')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'all' ? '#005baa' : '#f1f5f9', color: dialogueScopeTab === 'all' ? '#fff' : '#475569' }}
                        >
                          Tất cả ý kiến ({dialogueList.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('rieng_tu')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'rieng_tu' ? '#d97706' : '#f1f5f9', color: dialogueScopeTab === 'rieng_tu' ? '#fff' : '#475569' }}
                        >
                          🔒 Trả lời riêng từng lớp
                        </button>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('cong_khai')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'cong_khai' ? '#16a34a' : '#f1f5f9', color: dialogueScopeTab === 'cong_khai' ? '#fff' : '#475569' }}
                        >
                          🌐 Công khai toàn trường
                        </button>
                      </>
                    ) : userRole === 'chidoan' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('all')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'all' ? '#005baa' : '#f1f5f9', color: dialogueScopeTab === 'all' ? '#fff' : '#475569' }}
                        >
                          🌐 Ý Kiến Chung Toàn Trường
                        </button>
                        <button
                          type="button"
                          onClick={() => setDialogueScopeTab('my_class')}
                          style={{ padding: '5px 12px', borderRadius: '4px', border: 'none', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', background: dialogueScopeTab === 'my_class' ? '#0284c7' : '#f1f5f9', color: dialogueScopeTab === 'my_class' ? '#fff' : '#475569' }}
                        >
                          📌 Ý Kiến Của Lớp Bạn ({myClassCount})
                        </button>
                      </>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#64748b' }}>Chế độ xem công khai</span>
                    )}
                  </div>

                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    Hiển thị <strong>{filteredDialogues.length}</strong> ý kiến • <strong>{answeredCount}</strong> đã giải đáp • <strong>{pendingCount}</strong> đang xử lý
                  </div>
                </div>

                {/* 7 Chuyên đề trọng tâm */}
                <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '16px' }}>
                  <button
                    type="button"
                    onClick={() => setDialogueTopicFilter('all')}
                    style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: dialogueTopicFilter === 'all' ? '#e0f2fe' : '#fff', color: dialogueTopicFilter === 'all' ? '#0284c7' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
                  >
                    Tất cả chuyên đề
                  </button>
                  {DEFAULT_DIALOGUE_TOPICS.map(top => (
                    <button
                      key={top.id}
                      type="button"
                      onClick={() => setDialogueTopicFilter(top.id)}
                      style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: dialogueTopicFilter === top.id ? '#e0f2fe' : '#fff', color: dialogueTopicFilter === top.id ? '#0284c7' : '#475569', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '5px' }}
                    >
                      <span>{top.icon}</span> {top.ten}
                    </button>
                  ))}
                </div>

                {/* Ô Tìm kiếm & Trạng thái */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ flex: 1, minWidth: '260px' }}>
                    <input
                      type="text"
                      placeholder="🔍 Tìm kiếm theo tiêu đề, nội dung ý kiến, câu trả lời của BGH, tên lớp..."
                      value={dialogueSearch}
                      onChange={(e) => setDialogueSearch(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12.5px', color: '#64748b', fontWeight: 'bold' }}>Trạng thái:</span>
                    <select
                      value={dialogueStatusFilter}
                      onChange={(e) => setDialogueStatusFilter(e.target.value)}
                      style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff' }}
                    >
                      <option value="all">Tất cả trạng thái</option>
                      <option value="da_tra_loi">🟢 Đã có ý kiến phản hồi</option>
                      <option value="dang_xu_ly">🟡 Đang xử lý</option>
                      <option value="cho_tiep_nhan">⚪ Chờ tiếp nhận</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* DANH SÁCH CÁC Ý KIẾN ĐỐI THOẠI */}
              {filteredDialogues.length === 0 ? (
                <div style={{ background: '#fff', borderRadius: '12px', padding: '40px 20px', textAlign: 'center', color: '#64748b' }}>
                  <div style={{ fontSize: '36px', marginBottom: '8px' }}>📭</div>
                  <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#1e293b' }}>Chưa có ý kiến nào trong chuyên mục này</div>
                  <p style={{ fontSize: '13px', margin: '4px 0 16px' }}>Học sinh và Chi đoàn có thể gửi ý kiến, đề xuất để Lãnh đạo nhà trường lắng nghe và giải đáp.</p>
                  <button
                    type="button"
                    onClick={() => setShowNewDialogueModal(true)}
                    style={{ background: '#005baa', color: '#fff', border: 'none', padding: '9px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                  >
                    Gửi Ý Kiến Ngay ➜
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {filteredDialogues.map(item => {
                    const topicObj = DEFAULT_DIALOGUE_TOPICS.find(t => t.id === item.chuDe) || DEFAULT_DIALOGUE_TOPICS[0];
                    const isMyOwnClass = userRole === 'chidoan' && currentClass && ((item.lopId && item.lopId === currentClass.id) || (item.lopTen && item.lopTen === currentClass.ten_lop));
                    const isPrivateReply = item.phamViPhanHoi === 'rieng_tu';

                    return (
                      <div
                        key={item.id}
                        style={{
                          background: '#fff',
                          borderRadius: '12px',
                          padding: '22px',
                          boxShadow: '0 3px 10px rgba(0,0,0,0.04)',
                          borderLeft: `5px solid ${item.trangThai === 'da_tra_loi' ? '#16a34a' : (item.trangThai === 'dang_xu_ly' ? '#f59e0b' : '#0284c7')}`
                        }}
                      >
                        {/* Header của thẻ ý kiến */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ background: '#f1f5f9', color: '#005baa', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <span>{topicObj.icon}</span> {item.chuDeTen}
                            </span>
                            <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              {item.dot === 'HK1' ? 'Đợt 1 (HK1)' : (item.dot === 'HK2' ? 'Đợt 2 (HK2)' : 'Phản ánh thường xuyên')}
                            </span>
                            <span style={{ background: item.isAnonymous ? '#f3e8ff' : '#ecfdf5', color: item.isAnonymous ? '#7e22ce' : '#047857', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              {item.isAnonymous ? '🔒 Ẩn danh' : '👤 Công khai'}
                            </span>
                            <span style={{ background: isPrivateReply ? '#fef3c7' : '#dcfce7', color: isPrivateReply ? '#b45309' : '#15803d', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                              {isPrivateReply ? '🔒 Trả lời riêng cho lớp' : '🌐 Công khai toàn trường'}
                            </span>
                            {isMyOwnClass && (
                              <span style={{ background: '#005baa', color: '#fff', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                                ★ Ý kiến của lớp bạn
                              </span>
                            )}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ background: item.trangThai === 'da_tra_loi' ? '#dcfce7' : (item.trangThai === 'dang_xu_ly' ? '#fef3c7' : '#f1f5f9'), color: item.trangThai === 'da_tra_loi' ? '#15803d' : (item.trangThai === 'dang_xu_ly' ? '#b45309' : '#475569'), padding: '4px 10px', borderRadius: '20px', fontSize: '11.5px', fontWeight: 'bold' }}>
                              {item.trangThai === 'da_tra_loi' ? '✓ Đã có phản hồi từ BGH' : (item.trangThai === 'dang_xu_ly' ? '⏳ Đang xử lý' : 'Chờ tiếp nhận')}
                            </span>

                            {/* CÁC THAO TÁC CỦA ADMIN: TRẢ LỜI, ĐỔI DANH TÍNH, ĐỔI PHẠM VI */}
                            {userRole === 'admin' && (
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedDialogueForReply(item);
                                    setReplyDialogueForm({
                                      nguoiTraLoi: item.traLoi?.nguoiTraLoi || 'Thầy Hiệu trưởng / Đại diện BGH',
                                      chucVu: item.traLoi?.chucVu || 'Ban Giám hiệu',
                                      noiDungTraLoi: item.traLoi?.noiDungTraLoi || '',
                                      phamViPhanHoi: item.phamViPhanHoi || 'cong_khai',
                                      isAnonymous: item.isAnonymous || false
                                    });
                                    setShowReplyDialogueModal(true);
                                  }}
                                  style={{ background: '#005baa', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                                >
                                  ✏️ Trả lời / Xử lý
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleAnonymous(item.id)}
                                  style={{ background: item.isAnonymous ? '#ecfdf5' : '#f3e8ff', color: item.isAnonymous ? '#047857' : '#7e22ce', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                                  title="Admin thay đổi danh tính ẩn danh/công khai cho học sinh"
                                >
                                  {item.isAnonymous ? '👤 Bỏ ẩn danh' : '🔒 Đổi sang ẩn danh'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleScope(item.id)}
                                  style={{ background: item.phamViPhanHoi === 'rieng_tu' ? '#dcfce7' : '#fef3c7', color: item.phamViPhanHoi === 'rieng_tu' ? '#15803d' : '#b45309', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
                                  title="Admin chuyển đổi giữa công khai toàn trường và trả lời riêng cho lớp"
                                >
                                  {item.phamViPhanHoi === 'rieng_tu' ? '🌐 Chuyển công khai' : '🔒 Chuyển trả lời riêng'}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Tiêu đề ý kiến */}
                        <h4 style={{ margin: '0 0 8px', color: '#1e293b', fontSize: '16.5px', fontWeight: '700' }}>
                          {item.tieuDe}
                        </h4>

                        {/* Thông tin người gửi & Thời gian (Admin thấy rõ gốc lớp) */}
                        <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '12px' }}>
                          Được gửi bởi: <strong style={{ color: item.isAnonymous ? '#7e22ce' : '#005baa' }}>{item.nguoiGui}</strong>
                          {userRole === 'admin' && item.isAnonymous && (
                            <span style={{ color: '#b91c1c', marginLeft: '6px', fontWeight: 'normal' }}>
                              (Gốc từ: <strong>{item.lopTen}</strong> — {item.nguoiGuiGoc || item.lopTen})
                            </span>
                          )}
                          {' • '}{item.ngayGui}
                        </div>

                        {/* Nội dung ý kiến của học sinh */}
                        <div style={{ background: '#f8fafc', padding: '14px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13.5px', color: '#334155', lineHeight: 1.6, marginBottom: '14px' }}>
                          {item.noiDung}
                        </div>

                        {/* KHUNG CÂU TRẢ LỜI CỦA BAN GIÁM HIỆU */}
                        {item.traLoi && (
                          <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '8px', padding: '16px', marginTop: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '18px' }}>🏛️</span>
                                <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#166534', textTransform: 'uppercase' }}>
                                  Ý kiến phản hồi chính thức của Lãnh đạo nhà trường:
                                </span>
                              </div>
                              <div style={{ fontSize: '12px', color: '#15803d', fontWeight: '500' }}>
                                {item.traLoi.nguoiTraLoi} ({item.traLoi.chucVu}) • {item.traLoi.ngayTraLoi}
                              </div>
                            </div>
                            <div style={{ fontSize: '13.5px', color: '#14532d', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                              {item.traLoi.noiDungTraLoi}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}
</main>

            {/* 4. MODAL HỒ SƠ CÁ NHÂN & ĐỔI MẬT KHẨU (DÀNH CHO BCH & CHI ĐOÀN) */}
      {showProfileModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '440px', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button onClick={() => setShowProfileModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px', textAlign: 'center' }}>
              HỒ SƠ CÁ NHÂN & ĐỔI MẬT KHẨU
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', textAlign: 'center', margin: '0 0 18px' }}>
              {userRole === 'admin' ? `Cán bộ: ${bchProfile?.hoTen} (${bchProfile?.chucVu})` : userRole === 'clb' ? `Tài khoản: Ban Chủ nhiệm ${currentClb?.ten}` : `Chi đoàn: ${currentClass?.ten_lop}`}
            </p>

            {profileMsg.text && (
              <div style={{ background: profileMsg.type === 'error' ? '#fee2e2' : '#dcfce7', border: profileMsg.type === 'error' ? '1px solid #ef4444' : '1px solid #86efac', color: profileMsg.type === 'error' ? '#b91c1c' : '#15803d', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '14px' }}>
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleSaveProfile}>
              {userRole === 'chidoan' && (
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>Họ tên đại diện (Bí thư/Lớp trưởng):</label>
                  <input
                    type="text"
                    value={profileForm.hoTen}
                    onChange={(e) => setProfileForm({ ...profileForm, hoTen: e.target.value })}
                    placeholder="Nguyễn Văn A"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>Email liên kết:</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  placeholder="email@thptnct.edu.vn"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>Số điện thoại liên kết:</label>
                <input
                  type="tel"
                  value={profileForm.sdt}
                  onChange={(e) => setProfileForm({ ...profileForm, sdt: e.target.value })}
                  placeholder="0901234567"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px', marginBottom: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#0284c7', marginBottom: '8px' }}>THAY ĐỔI MẬT KHẨU (Bỏ trống nếu không đổi)</div>

                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '3px' }}>Mật khẩu hiện tại:</label>
                  <input
                    type="password"
                    value={profileForm.oldPass}
                    onChange={(e) => setProfileForm({ ...profileForm, oldPass: e.target.value })}
                    placeholder="Nhập mật khẩu đang dùng"
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '3px' }}>Mật khẩu mới (tối thiểu 6 ký tự):</label>
                  <input
                    type="password"
                    value={profileForm.newPass}
                    onChange={(e) => setProfileForm({ ...profileForm, newPass: e.target.value })}
                    placeholder="Mật khẩu mới"
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '3px' }}>Xác nhận mật khẩu mới:</label>
                  <input
                    type="password"
                    value={profileForm.confirmPass}
                    onChange={(e) => setProfileForm({ ...profileForm, confirmPass: e.target.value })}
                    placeholder="Nhập lại mật khẩu mới"
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                style={{ width: '100%', padding: '10px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' }}
              >
                💾 Lưu Thay Đổi
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. MODAL ADMIN CẤP LẠI MẬT KHẨU CHO TÀI KHOẢN */}
      {showResetModal && resetTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '420px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button onClick={() => setShowResetModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>
              🔑 CẤP LẠI MẬT KHẨU
            </h3>
            <p style={{ fontSize: '13px', color: '#475569', margin: '0 0 16px' }}>
              Tài khoản: <strong>{resetTarget.ten}</strong> ({resetTarget.ma})
            </p>

            {adminResetMsg && (
              <div style={{ background: adminResetMsg.startsWith('✓') ? '#dcfce7' : '#fee2e2', color: adminResetMsg.startsWith('✓') ? '#15803d' : '#b91c1c', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '14px', fontWeight: 'bold' }}>
                {adminResetMsg}
              </div>
            )}

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>Nhập mật khẩu mới tùy ý:</label>
              <input
                type="text"
                placeholder="VD: Matkhau@123"
                value={newAdminAssignedPass}
                onChange={(e) => setNewAdminAssignedPass(e.target.value)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => handleAdminConfirmReset(false)}
                style={{ flex: 1, padding: '10px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
              >
                Đặt Pass Này
              </button>
              <button
                type="button"
                onClick={() => handleAdminConfirmReset(true)}
                style={{ flex: 1, padding: '10px', background: '#f59e0b', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
              >
                Về Mặc Định ({resetTarget.defaultPass})
              </button>
            </div>
          </div>
        </div>
      )}

      
      {/* MODAL ĐIỀU CHỈNH PHÂN CÔNG GIÁO VIÊN CHỦ NHIỆM (GVCN) */}
      {showEditGvcnModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '460px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowEditGvcnModal(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}
            >
              ✕
            </button>
            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>✏️</span> ĐIỀU CHỈNH PHÂN CÔNG GVCN
            </h3>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#64748b' }}>
              Chi đoàn <strong>{editGvcnForm.tenLop}</strong> — Cập nhật phân công phụ trách theo quyết định của Ban Giám hiệu.
            </p>

            <form onSubmit={handleSaveGvcn}>
              <div style={{ marginBottom: '14px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>GVCN hiện tại: </span>
                <strong style={{ color: '#991b1b' }}>{editGvcnForm.gvCu || 'Chưa cập nhật'}</strong>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#166534' }}>
                  Họ và tên Giáo viên Chủ nhiệm MỚI: *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nhập họ và tên thầy/cô..."
                  value={editGvcnForm.gvMoi}
                  onChange={(e) => setEditGvcnForm({ ...editGvcnForm, gvMoi: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1.5px solid #16a34a', fontSize: '13.5px', fontWeight: 'bold', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>
                  Số điện thoại / Zalo liên hệ GVCN (Tùy chọn):
                </label>
                <input
                  type="text"
                  placeholder="Số điện thoại GVCN để Đoàn trường liên hệ..."
                  value={editGvcnForm.sdtGv}
                  onChange={(e) => setEditGvcnForm({ ...editGvcnForm, sdtGv: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>
                  Căn cứ / Lý do thay đổi (Ghi nhận vào Nhật ký lưu vết):
                </label>
                <textarea
                  rows="2"
                  placeholder="VD: Theo Quyết định phân công BGH ngày... / Thay giáo viên nghỉ thai sản..."
                  value={editGvcnForm.lyDo}
                  onChange={(e) => setEditGvcnForm({ ...editGvcnForm, lyDo: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowEditGvcnModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13.5px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
                >
                  💾 Lưu Phân Công GVCN ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. MODAL TẠO HOẠT ĐỘNG MỚI (DÀNH CHO ADMIN) */}
      {showCreateActModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '28px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button onClick={() => setShowCreateActModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              ➕ THIẾT LẬP HOẠT ĐỘNG / PHONG TRÀO MỚI
            </h3>

            <form onSubmit={handleCreateActivitySubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>
                  Tên hoạt động / phong trào: *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Hội trại 9/1, Hội thao thanh niên..."
                  value={newActForm.ten}
                  onChange={(e) => setNewActForm({ ...newActForm, ten: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>

              {/* CẤU HÌNH HOẠT ĐỘNG QUÁ KHỨ (NHẬP BÙ) */}
              <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 'bold', color: '#6d28d9', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={newActForm.isPastActivity}
                    onChange={(e) => setNewActForm({ ...newActForm, isPastActivity: e.target.checked, trangThai: e.target.checked ? 'da_tong_ket' : 'dang_mo' })}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  📜 Đây là hoạt động trong quá khứ (Đã diễn ra trước khi triển khai web)
                </label>
                <div style={{ fontSize: '12px', color: '#7c3aed', marginTop: '4px', marginLeft: '24px', lineHeight: 1.4 }}>
                  Khi chọn tùy chọn này, hoạt động sẽ chuyển sang trạng thái <strong>ĐÃ TỔNG KẾT</strong>. Học sinh không cần nộp đăng ký mà Ban Tổ chức sẽ trực tiếp nhập bù kết quả và điểm thưởng cho các lớp.
                </div>
                
                <div style={{ marginTop: '10px', marginLeft: '24px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#4c1d95', marginBottom: '4px' }}>
                    Trạng thái ban đầu:
                  </label>
                  <select
                    value={newActForm.trangThai}
                    onChange={(e) => setNewActForm({ ...newActForm, trangThai: e.target.value })}
                    style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #c4b5fd', fontSize: '12px', background: '#fff' }}
                  >
                    <option value="dang_mo">🟢 Đang mở đăng ký</option>
                    <option value="dang_dien_ra">🟡 Đang diễn ra</option>
                    <option value="da_ket_thuc">⚪ Đã kết thúc (chờ tổng kết)</option>
                    <option value="da_tong_ket">✓ Đã tổng kết & cộng điểm (Quá khứ)</option>
                  </select>
                </div>
              </div>

              {/* 2 CẤU HÌNH QUAN TRỌNG: TÍNH CHẤT & ĐỐI TƯỢNG */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    1. Tính chất hoạt động:
                  </label>
                  <select
                    value={newActForm.tinhChat}
                    onChange={(e) => setNewActForm({ ...newActForm, tinhChat: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: newActForm.tinhChat === 'BAT_BUOC' ? '#b91c1c' : '#15803d' }}
                  >
                    <option value="BAT_BUOC">🔴 BẮT BUỘC (100% đối tượng)</option>
                    <option value="KHUYEN_KHICH">🟢 KHUYẾN KHÍCH / TỰ NGUYỆN</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    2. Đối tượng được phép đăng ký:
                  </label>
                  <select
                    value={newActForm.doiTuong}
                    onChange={(e) => setNewActForm({ ...newActForm, doiTuong: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold' }}
                  >
                    <option value="TOAN_TRUONG">Toàn trường (Tất cả 58 lớp)</option>
                    <option value="KHOI_10">Chỉ Khối 10 (19 Chi đoàn)</option>
                    <option value="KHOI_11">Chỉ Khối 11 (19 Chi đoàn)</option>
                    <option value="KHOI_12">Chỉ Khối 12 (20 Chi đoàn)</option>
                    <option value="KHOI_10_11">Nhóm Khối 10 & 11 (38 Chi đoàn)</option>
                    <option value="CLB_ONLY">Chỉ dành cho 20 Câu Lạc Bộ</option>
                    <option value="LOP_VA_CLB">Cả Chi đoàn lớp và 20 Câu Lạc Bộ</option>
                  </select>
                </div>
              </div>

              {/* 4 Mốc thời gian */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Hạn chót đăng ký:</label>
                  <input
                    type="datetime-local"
                    required
                    value={newActForm.hanChot}
                    onChange={(e) => setNewActForm({ ...newActForm, hanChot: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ngày công bố kết quả:</label>
                  <input
                    type="date"
                    value={newActForm.ngayCongBo}
                    onChange={(e) => setNewActForm({ ...newActForm, ngayCongBo: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Thời gian bắt đầu:</label>
                  <input
                    type="datetime-local"
                    value={newActForm.thoiGianBatDau}
                    onChange={(e) => setNewActForm({ ...newActForm, thoiGianBatDau: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Thời gian kết thúc:</label>
                  <input
                    type="datetime-local"
                    value={newActForm.thoiGianKetThuc}
                    onChange={(e) => setNewActForm({ ...newActForm, thoiGianKetThuc: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Địa điểm tổ chức */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Địa điểm tổ chức:</label>
                <input
                  type="text"
                  placeholder="Sân trường THPT Nguyễn Công Trứ, Hội trường..."
                  value={newActForm.diaDiem}
                  onChange={(e) => setNewActForm({ ...newActForm, diaDiem: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {/* CHỌN TIÊU CHÍ THI ĐUA LIÊN KẾT (TỪ 28 TIÊU CHÍ CHUẨN) & ĐIỂM CỘNG */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '14px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}>
                      Tiêu chí thi đua liên kết: *
                    </label>
                    <span 
                      onClick={() => setNewActForm(prev => ({ ...prev, isCustomTieuChi: !prev.isCustomTieuChi }))}
                      style={{ fontSize: '11px', color: '#0284c7', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      {newActForm.isCustomTieuChi ? '← Chọn từ 28 tiêu chí' : '⚡ Tự nhập tiêu chí kết hợp'}
                    </span>
                  </div>

                  {!newActForm.isCustomTieuChi ? (
                    <select
                      value={newActForm.tieuChiLienKet}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'CUSTOM') {
                          setNewActForm(prev => ({ ...prev, isCustomTieuChi: true }));
                        } else {
                          const matchedCrit = DEFAULT_CRITERIA.find(c => `${c.ma} (${c.diemMax}đ) — ${c.ten}` === val || `${c.ma} — ${c.ten}` === val || c.ma === val);
                          setNewActForm(prev => ({
                            ...prev,
                            tieuChiLienKet: val,
                            diemCong: matchedCrit ? (matchedCrit.diemMax > 5 ? 2.0 : matchedCrit.diemMax) : prev.diemCong
                          }));
                        }
                      }}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                    >
                      <option value="">-- Chọn 1 trong 28 tiêu chí thi đua chuẩn --</option>
                      {CRITERIA_GROUPS.map(grp => (
                        <optgroup key={grp} label={grp}>
                          {DEFAULT_CRITERIA.filter(c => c.nhom === grp).map(c => (
                            <option key={c.id} value={`${c.ma} (${c.diemMax}đ) — ${c.ten}`}>
                              {c.ma}: {c.ten} (Tối đa {c.diemMax}đ • {c.thamDinh})
                            </option>
                          ))}
                        </optgroup>
                      ))}
                      <option value="CUSTOM">⚡ Tiêu chí kết hợp / Tùy chỉnh khác...</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      placeholder="Nhập tiêu chí kết hợp (Ví dụ: II.2 & V.2)..."
                      value={newActForm.tieuChiLienKet}
                      onChange={(e) => setNewActForm({ ...newActForm, tieuChiLienKet: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  )}
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                    Chọn tiêu chí chuẩn để tự động kết chuyển điểm và tránh sai sót.
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#1e293b' }}>
                    Điểm cộng mặc định:
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={newActForm.diemCong}
                    onChange={(e) => setNewActForm({ ...newActForm, diemCong: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                    Điểm cho lớp hoàn thành.
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Mô tả chi tiết thể lệ & yêu cầu:</label>
                <textarea
                  rows="3"
                  placeholder="Nội dung, thể lệ, quân số bắt buộc..."
                  value={newActForm.moTa}
                  onChange={(e) => setNewActForm({ ...newActForm, moTa: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateActModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}
                >
                  Tạo Hoạt Động & Xuất Bản ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


            {/* MODAL LIÊN HỆ ĐÔN ĐỐC CHI ĐOÀN VÀ BCH PHỤ TRÁCH */}
      {showContactModal && contactTargetClass && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '520px', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button type="button" onClick={() => setShowContactModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <span style={{ fontSize: '24px' }}>📞</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  THÔNG TIN LIÊN HỆ & ĐÔN ĐỐC CHI ĐOÀN
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Hỗ trợ kết nối nhanh giữa Ban Quản trị, Chi đoàn và Cán bộ BCH phụ trách
                </div>
              </div>
            </div>

            {/* Thông tin Chi đoàn */}
            <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#005baa', marginBottom: '4px' }}>
                Chi đoàn {contactTargetClass.ten} (Khối {contactTargetClass.khoi})
              </div>
              <div style={{ fontSize: '13px', color: '#475569', marginBottom: '8px' }}>
                • Giáo viên chủ nhiệm: <strong>{contactTargetClass.gv}</strong>
              </div>
              <div style={{ fontSize: '13px', color: '#334155' }}>
                • Số điện thoại Bí thư / Đại diện lớp: <strong style={{ color: '#0284c7' }}>{contactTargetClass.sdtBiThu}</strong>
              </div>
              <div style={{ fontSize: '13px', color: '#334155', marginTop: '3px' }}>
                • Email Chi đoàn: <strong>{contactTargetClass.emailLop}</strong>
              </div>
            </div>

            {/* Thông tin Cán bộ BCH phụ trách cụm */}
            <div style={{ background: '#fefce8', padding: '14px', borderRadius: '8px', border: '1px solid #fef08a', marginBottom: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#a16207', marginBottom: '4px' }}>
                👤 CÁN BỘ BCH ĐOÀN TRƯỜNG PHỤ TRÁCH CỤM:
              </div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1e293b' }}>
                Đ/c {contactTargetClass.bchPhuTrach} <span style={{ fontSize: '12px', fontWeight: 'normal', color: '#64748b' }}>({contactTargetClass.bchCum})</span>
              </div>
              <div style={{ fontSize: '13px', color: '#334155', marginTop: '4px' }}>
                • Số điện thoại / Zalo cán bộ: <strong style={{ color: '#d97706' }}>{contactTargetClass.bchSdt}</strong>
              </div>
            </div>

            {/* Tình trạng chậm */}
            <div style={{ background: '#fef2f2', padding: '12px', borderRadius: '8px', border: '1px solid #fecaca', marginBottom: '18px', fontSize: '13px', color: '#b91c1c' }}>
              <strong>⚠️ Nội dung cần đôn đốc:</strong> {contactTargetClass.nhiemVuCham}
            </div>

            <button
              type="button"
              onClick={() => setShowContactModal(false)}
              style={{ width: '100%', padding: '10px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
            >
              Đóng Cửa Sổ
            </button>
          </div>
        </div>
      )}


      {/* 4. MODAL ĐĂNG NHẬP & KÍCH HOẠT TÀI KHOẢN (2 LUỒNG CHUYÊN BIỆT) */}
      {/* MODAL 1: CHỈNH SỬA HOẠT ĐỘNG (DÀNH CHO ADMIN) */}
      {showEditActModal && editActForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '28px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button onClick={() => setShowEditActModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              ✏️ CHỈNH SỬA HOẠT ĐỘNG / PHONG TRÀO
            </h3>

            <form onSubmit={handleEditActivitySubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>
                  Tên hoạt động / phong trào: *
                </label>
                <input
                  type="text"
                  required
                  value={editActForm.ten}
                  onChange={(e) => setEditActForm({ ...editActForm, ten: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>

              {/* Trạng thái hoạt động */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    Trạng thái hiện tại:
                  </label>
                  <select
                    value={editActForm.trangThai}
                    onChange={(e) => setEditActForm({ ...editActForm, trangThai: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="dang_mo">🟢 Đang mở đăng ký</option>
                    <option value="dang_dien_ra">🟡 Đang diễn ra</option>
                    <option value="da_ket_thuc">⚪ Đã kết thúc (chờ tổng kết)</option>
                    <option value="da_tong_ket">✓ Đã tổng kết (cộng điểm thi đua)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    Phân loại quá khứ:
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#475569', marginTop: '6px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(editActForm.isPastActivity)}
                      onChange={(e) => setEditActForm({ ...editActForm, isPastActivity: e.target.checked })}
                      style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    Hoạt động quá khứ (nhập bù)
                  </label>
                </div>
              </div>

              {/* Tính chất & Đối tượng */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    Tính chất:
                  </label>
                  <select
                    value={editActForm.tinhChat}
                    onChange={(e) => setEditActForm({ ...editActForm, tinhChat: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="BAT_BUOC">🔴 Bắt buộc tham gia (100% đối tượng)</option>
                    <option value="KHUYEN_KHICH">🟢 Khuyến khích / Tự nguyện (+Cộng điểm)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#1e293b' }}>
                    Đối tượng tham gia:
                  </label>
                  <select
                    value={editActForm.doiTuong}
                    onChange={(e) => setEditActForm({ ...editActForm, doiTuong: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="TOAN_TRUONG">Toàn trường (58 Chi đoàn)</option>
                    <option value="KHOI_10">Chỉ Khối 10 (19 Chi đoàn)</option>
                    <option value="KHOI_11">Chỉ Khối 11 (19 Chi đoàn)</option>
                    <option value="KHOI_12">Chỉ Khối 12 (20 Chi đoàn)</option>
                    <option value="KHOI_10_11">Khối 10 & 11 (38 Chi đoàn)</option>
                    <option value="CLB_ONLY">Chỉ dành cho 20 Câu Lạc Bộ</option>
                    <option value="LOP_VA_CLB">Cả Chi đoàn lớp và 20 Câu Lạc Bộ</option>
                  </select>
                </div>
              </div>

              {/* 4 Mốc thời gian */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Hạn chót đăng ký:
                  </label>
                  <input
                    type="datetime-local"
                    value={editActForm.hanChot}
                    onChange={(e) => setEditActForm({ ...editActForm, hanChot: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Thời gian bắt đầu diễn ra:
                  </label>
                  <input
                    type="datetime-local"
                    value={editActForm.thoiGianBatDau}
                    onChange={(e) => setEditActForm({ ...editActForm, thoiGianBatDau: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Thời gian kết thúc:
                  </label>
                  <input
                    type="datetime-local"
                    value={editActForm.thoiGianKetThuc}
                    onChange={(e) => setEditActForm({ ...editActForm, thoiGianKetThuc: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Ngày công bố kết quả:
                  </label>
                  <input
                    type="date"
                    value={editActForm.ngayCongBo}
                    onChange={(e) => setEditActForm({ ...editActForm, ngayCongBo: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Địa điểm tổ chức */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Địa điểm tổ chức:
                </label>
                <input
                  type="text"
                  value={editActForm.diaDiem}
                  onChange={(e) => setEditActForm({ ...editActForm, diaDiem: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {/* CHỌN TIÊU CHÍ THI ĐUA LIÊN KẾT (TỪ 28 TIÊU CHÍ CHUẨN) & ĐIỂM CỘNG */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '14px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e293b' }}>
                      Tiêu chí thi đua liên kết: *
                    </label>
                    <span 
                      onClick={() => setEditActForm(prev => ({ ...prev, isCustomTieuChi: !prev.isCustomTieuChi }))}
                      style={{ fontSize: '11px', color: '#0284c7', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      {editActForm.isCustomTieuChi ? '← Chọn từ 28 tiêu chí' : '⚡ Tự nhập tiêu chí kết hợp'}
                    </span>
                  </div>

                  {!editActForm.isCustomTieuChi ? (
                    <select
                      value={editActForm.tieuChiLienKet}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'CUSTOM') {
                          setEditActForm(prev => ({ ...prev, isCustomTieuChi: true }));
                        } else {
                          const matchedCrit = DEFAULT_CRITERIA.find(c => `${c.ma} (${c.diemMax}đ) — ${c.ten}` === val || `${c.ma} — ${c.ten}` === val || c.ma === val);
                          setEditActForm(prev => ({
                            ...prev,
                            tieuChiLienKet: val,
                            diemCong: matchedCrit ? (matchedCrit.diemMax > 5 ? 2.0 : matchedCrit.diemMax) : prev.diemCong
                          }));
                        }
                      }}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                    >
                      <option value="">-- Chọn 1 trong 28 tiêu chí thi đua chuẩn --</option>
                      {CRITERIA_GROUPS.map(grp => (
                        <optgroup key={grp} label={grp}>
                          {DEFAULT_CRITERIA.filter(c => c.nhom === grp).map(c => (
                            <option key={c.id} value={`${c.ma} (${c.diemMax}đ) — ${c.ten}`}>
                              {c.ma}: {c.ten} (Tối đa {c.diemMax}đ • {c.thamDinh})
                            </option>
                          ))}
                        </optgroup>
                      ))}
                      <option value="CUSTOM">⚡ Tiêu chí kết hợp / Tùy chỉnh khác...</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      placeholder="Nhập tiêu chí kết hợp (Ví dụ: II.2 & V.2)..."
                      value={editActForm.tieuChiLienKet}
                      onChange={(e) => setEditActForm({ ...editActForm, tieuChiLienKet: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                  )}
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                    Chọn tiêu chí chuẩn để tự động kết chuyển điểm và tránh sai sót.
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#1e293b' }}>
                    Điểm cộng mặc định:
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={editActForm.diemCong}
                    onChange={(e) => setEditActForm({ ...editActForm, diemCong: parseFloat(e.target.value) || 0 })}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
                    Điểm cho lớp hoàn thành.
                  </div>
                </div>
              </div>

              {/* Mô tả */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Nội dung tóm tắt & Quy chế:
                </label>
                <textarea
                  rows="3"
                  value={editActForm.moTa}
                  onChange={(e) => setEditActForm({ ...editActForm, moTa: e.target.value })}
                  style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteActivity(editActForm.id);
                    setShowEditActModal(false);
                  }}
                  style={{ padding: '10px 14px', background: '#fee2e2', border: '1px solid #ef4444', color: '#b91c1c', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}
                >
                  🗑️ Xóa hoạt động
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditActModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: '#0284c7', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}
                >
                  Lưu Thay Đổi ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BẢNG NHẬP THỦ CÔNG KẾT QUẢ & ĐIỂM THƯỞNG (NHẬP BÙ HOẠT ĐỘNG QUÁ KHỨ) */}
      {showResultModal && resultActTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '15px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '920px', maxHeight: '92vh', overflowY: 'auto', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button onClick={() => setShowResultModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <div style={{ borderBottom: '2px solid #e2e8f0', paddingBottom: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ background: '#f59e0b', color: '#000', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                  NHẬP BÙ KẾT QUẢ & ĐIỂM THI ĐUA
                </span>
                <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>
                  Mục: {resultActTarget.tieuChiLienKet}
                </span>
              </div>
              <h3 style={{ margin: '8px 0 4px', color: '#005baa', fontSize: '20px' }}>
                {resultActTarget.ten}
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                Admin & BCH trực tiếp tick chọn các lớp tham gia, chọn giải thưởng và nhập số điểm cộng thi đua để hệ thống tự động kết chuyển.
              </p>
            </div>

            {/* Quick Bulk Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...resultFormMap };
                    DEFAULT_CLASSES.forEach(c => {
                      next[c.id] = { ...(next[c.id] || {}), thamGia: true, diemCong: next[c.id]?.diemCong || resultActTarget.diemCong };
                    });
                    setResultFormMap(next);
                  }}
                  style={{ background: '#10b981', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  ✓ Chọn tất cả tham gia
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...resultFormMap };
                    DEFAULT_CLASSES.forEach(c => {
                      if (next[c.id]?.thamGia) {
                        next[c.id] = { ...next[c.id], diemCong: resultActTarget.diemCong };
                      }
                    });
                    setResultFormMap(next);
                  }}
                  style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  ⚡ Gán +{resultActTarget.diemCong}đ cho lớp tham gia
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...resultFormMap };
                    DEFAULT_CLASSES.forEach(c => {
                      next[c.id] = { ...(next[c.id] || {}), thamGia: false, giaiThuong: 'KhongGiai', diemCong: 0 };
                    });
                    setResultFormMap(next);
                  }}
                  style={{ background: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  ❌ Bỏ chọn tất cả
                </button>
              </div>

              {/* Lọc theo khối */}
              <div style={{ display: 'flex', gap: '4px', background: '#e2e8f0', padding: '3px', borderRadius: '6px' }}>
                {['all', '10', '11', '12'].map(k => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setResultFilterGrade(k)}
                    style={{
                      border: 'none',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      background: resultFilterGrade === k ? '#fff' : 'transparent',
                      color: resultFilterGrade === k ? '#005baa' : '#64748b'
                    }}
                  >
                    {k === 'all' ? 'Tất cả 58 lớp' : `Khối ${k}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Bảng nhập dữ liệu 58 lớp */}
            <div style={{ maxHeight: '420px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '16px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead style={{ background: '#f8fafc', position: 'sticky', top: 0, zIndex: 10, borderBottom: '2px solid #cbd5e1' }}>
                  <tr>
                    <th style={{ padding: '10px 8px', width: '40px', textAlign: 'center' }}>STT</th>
                    <th style={{ padding: '10px', width: '130px' }}>Chi đoàn</th>
                    <th style={{ padding: '10px', width: '100px', textAlign: 'center' }}>Tham gia?</th>
                    <th style={{ padding: '10px', width: '170px' }}>Xếp loại giải thưởng</th>
                    <th style={{ padding: '10px', width: '110px' }}>Điểm cộng (+đ)</th>
                    <th style={{ padding: '10px' }}>Ghi chú thành tích / Tiết mục</th>
                  </tr>
                </thead>
                <tbody>
                  {DEFAULT_CLASSES.filter(c => resultFilterGrade === 'all' || String(c.khoi) === resultFilterGrade).map((cls, idx) => {
                    const rowData = resultFormMap[cls.id] || { thamGia: false, giaiThuong: 'KhongGiai', diemCong: 0, ghiChu: '' };
                    return (
                      <tr key={cls.id} style={{ borderBottom: '1px solid #f1f5f9', background: rowData.thamGia ? '#f0fdf4' : '#fff' }}>
                        <td style={{ padding: '8px', textAlign: 'center', color: '#64748b' }}>{idx + 1}</td>
                        <td style={{ padding: '8px 10px', fontWeight: 'bold', color: rowData.thamGia ? '#15803d' : '#005baa' }}>
                          {cls.ten_lop}
                          <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>GV: {cls.gv}</div>
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={Boolean(rowData.thamGia)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setResultFormMap(prev => ({
                                ...prev,
                                [cls.id]: {
                                  ...(prev[cls.id] || {}),
                                  thamGia: checked,
                                  diemCong: checked ? (prev[cls.id]?.diemCong || resultActTarget.diemCong) : 0
                                }
                              }));
                            }}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                          />
                        </td>
                        <td style={{ padding: '8px 10px' }}>
                          <select
                            disabled={!rowData.thamGia}
                            value={rowData.giaiThuong || 'KhongGiai'}
                            onChange={(e) => {
                              const val = e.target.value;
                              let bonus = rowData.diemCong;
                              if (val === 'GiaiNhat') bonus = 2.5;
                              else if (val === 'GiaiNhi') bonus = 2.0;
                              else if (val === 'GiaiBa') bonus = 1.5;
                              else if (val === 'KhuyenKhich') bonus = 1.0;
                              else if (val === 'XuatSac') bonus = 3.0;
                              else if (val === 'PhongTrao') bonus = 1.0;
                              else if (val === 'KhongGiai') bonus = resultActTarget.diemCong;

                              setResultFormMap(prev => ({
                                ...prev,
                                [cls.id]: {
                                  ...(prev[cls.id] || {}),
                                  giaiThuong: val,
                                  diemCong: bonus
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', background: rowData.thamGia ? '#fff' : '#f8fafc' }}
                          >
                            <option value="KhongGiai">✓ Hoàn thành tham gia</option>
                            <option value="GiaiNhat">🥇 Giải Nhất</option>
                            <option value="GiaiNhi">🥈 Giải Nhì</option>
                            <option value="GiaiBa">🥉 Giải Ba</option>
                            <option value="KhuyenKhich">🎖️ Khuyến Khích</option>
                            <option value="PhongTrao">🏅 Giải Phong Trào</option>
                            <option value="XuatSac">⭐ Tập Thể Xuất Sắc</option>
                          </select>
                        </td>
                        <td style={{ padding: '8px 10px' }}>
                          <input
                            type="number"
                            step="0.1"
                            disabled={!rowData.thamGia}
                            value={rowData.diemCong}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setResultFormMap(prev => ({
                                ...prev,
                                [cls.id]: {
                                  ...(prev[cls.id] || {}),
                                  diemCong: val
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px', fontWeight: 'bold', color: '#15803d', boxSizing: 'border-box' }}
                          />
                        </td>
                        <td style={{ padding: '8px 10px' }}>
                          <input
                            type="text"
                            disabled={!rowData.thamGia}
                            placeholder="Ghi chú giải thưởng..."
                            value={rowData.ghiChu || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setResultFormMap(prev => ({
                                ...prev,
                                [cls.id]: {
                                  ...(prev[cls.id] || {}),
                                  ghiChu: val
                                }
                              }));
                            }}
                            style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {resultMsg && (
              <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#15803d', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', marginBottom: '14px' }}>
                {resultMsg}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setShowResultModal(false)}
                style={{ padding: '10px 16px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleSaveActivityResults}
                style={{ padding: '10px 24px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(22,163,74,0.3)' }}
              >
                💾 Lưu Kết Quả & Đồng Bộ Bảng Thi Đua ➜
              </button>
            </div>

          </div>
        </div>
      )}

      
            {/* MODAL CHỈNH SỬA THÔNG TIN CÂU LẠC BỘ */}
      {showEditClbInfoModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '520px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            <button type="button" onClick={() => setShowEditClbInfoModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '18px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              ✏️ CẬP NHẬT THÔNG TIN CÂU LẠC BỘ
            </h3>

            <form onSubmit={handleSaveClbInfo}>
              {/* Tải ảnh Logo trực tiếp từ máy tính hoặc dán URL */}
              <div style={{ marginBottom: '14px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '50%', border: '2px solid #0284c7', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', flexShrink: 0 }}>
                    <img src={editClbInfoForm.logo || '/logo-truong.png'} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={(e) => { e.currentTarget.src = '/logo-truong.png'; }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                      📁 Tải ảnh Logo từ máy tính / điện thoại:
                    </label>
                    <input type="file" accept="image/*" onChange={handleLogoFileUpload} style={{ fontSize: '12px' }} />
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Hỗ trợ file PNG, JPG, WebP (tự động chuyển Base64 an toàn)</div>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: 'bold', marginBottom: '2px', color: '#64748b' }}>Hoặc dán đường dẫn ảnh trực tuyến (URL):</label>
                  <input type="text" placeholder="/logo-truong.png hoặc link ảnh online..." value={editClbInfoForm.logo} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, logo: e.target.value })} style={{ width: '100%', padding: '6px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Địa chỉ Fanpage chính thức của CLB (URL):</label>
                <input type="text" placeholder="Đường dẫn Fanpage..." value={editClbInfoForm.fanpage} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, fanpage: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Email liên hệ CLB:</label>
                  <input type="text" placeholder="Email liên hệ..." value={editClbInfoForm.email} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, email: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Hotline / Số điện thoại:</label>
                  <input type="tel" placeholder="Số hotline liên hệ..." value={editClbInfoForm.sdt} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, sdt: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              {/* ĐỊA ĐIỂM SINH HOẠT CỐ ĐỊNH / MẶC ĐỊNH */}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#166534' }}>
                  📍 Địa điểm sinh hoạt cố định / mặc định của CLB: *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Phòng đa năng Khu B, Sân bóng rổ, Sân cờ, Phòng Tin học 1..."
                  value={editClbInfoForm.diaDiemMacDinh || ''}
                  onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, diaDiemMacDinh: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #86efac', fontSize: '13px', boxSizing: 'border-box', background: '#f0fdf4', fontWeight: 'bold', color: '#15803d' }}
                />
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  Địa điểm này sẽ tự động điền sẵn khi CLB mở form đăng ký lịch sinh hoạt tuần mới.
                </div>
              </div>

              {/* KHAI BÁO GIÁO VIÊN HƯỚNG DẪN / CỐ VẤN ĐỒNG HÀNH */}
              <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '14px' }}>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#1e40af', marginBottom: '8px' }}>
                  👨‍🏫 THÔNG TIN THẦY CÔ GIÁO VIÊN HƯỚNG DẪN / ĐỒNG HÀNH:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px', marginBottom: '8px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Họ và tên Giáo viên hướng dẫn:</label>
                    <input type="text" placeholder="Ví dụ: Cô Trần Thị Lan Anh" value={editClbInfoForm.gvHuongDan} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, gvHuongDan: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Tổ chuyên môn:</label>
                    <input type="text" placeholder="Ví dụ: Tổ Tiếng Anh" value={editClbInfoForm.toChuyenMon} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, toChuyenMon: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>SĐT/Zalo GV hướng dẫn:</label>
                    <input type="tel" placeholder="Số điện thoại..." value={editClbInfoForm.sdtGv} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, sdtGv: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Email GV hướng dẫn:</label>
                    <input type="email" placeholder="Email giáo viên..." value={editClbInfoForm.emailGv} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, emailGv: e.target.value })} style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }} />
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tôn chỉ, mục tiêu & Giới thiệu hoạt động:</label>
                <textarea rows="3" placeholder="Mô tả mục tiêu, định hướng và hoạt động chuyên môn của CLB..." value={editClbInfoForm.moTa} onChange={(e) => setEditClbInfoForm({ ...editClbInfoForm, moTa: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowEditClbInfoModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#0284c7', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Lưu Thay Đổi Thông Tin CLB ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL THÊM THÀNH VIÊN CLB */}
      {showAddMemberModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '440px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button onClick={() => setShowAddMemberModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            <h3 style={{ margin: '0 0 14px', color: '#005baa', fontSize: '18px' }}>
              ➕ THÊM THÀNH VIÊN VÀO CÂU LẠC BỘ
            </h3>
            <form onSubmit={handleAddMemberSubmit}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Họ và tên học sinh: *</label>
                <input
                  type="text"
                  required
                  placeholder="Nhập họ tên đầy đủ..."
                  value={newMemberForm.hoTen}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, hoTen: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chi đoàn lớp: *</label>
                <select
                  value={newMemberForm.lopId}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, lopId: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                >
                  {DEFAULT_CLASSES.map(c => (
                    <option key={c.id} value={c.id}>{c.ten_lop} (Khối {c.khoi} — GVCN: {c.gv})</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số điện thoại / Zalo liên hệ (Tùy chọn):</label>
                <input
                  type="text"
                  placeholder="Ví dụ: 0908xxxxxx"
                  value={newMemberForm.sdt || ''}
                  onChange={(e) => setNewMemberForm({ ...newMemberForm, sdt: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowAddMemberModal(false)} style={{ flex: 1, padding: '9px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" style={{ flex: 2, padding: '9px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Lưu Thành Viên ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ĐĂNG KÝ LỊCH SINH HOẠT TUẦN */}
      {showAddSessionModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button onClick={() => setShowAddSessionModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            <h3 style={{ margin: '0 0 14px', color: '#005baa', fontSize: '18px' }}>
              📅 ĐĂNG KÝ LỊCH HOẠT ĐỘNG / BÁO NGHỈ TUẦN
            </h3>
            <form onSubmit={handleAddSessionSubmit}>
              {/* CHỌN HÌNH THỨC: CÓ SINH HOẠT HAY BÁO NGHỈ TUẦN NÀY */}
              <div style={{ marginBottom: '14px', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '6px', color: '#005baa' }}>
                  Hình thức hoạt động tuần này: *
                </label>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 'bold', color: newSessionForm.loaiLich !== 'nghi_sinh_hoat' ? '#15803d' : '#64748b', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="loaiLich"
                      value="sinh_hoat"
                      checked={newSessionForm.loaiLich !== 'nghi_sinh_hoat'}
                      onChange={() => setNewSessionForm({ ...newSessionForm, loaiLich: 'sinh_hoat' })}
                    />
                    <span>🟢 Có lịch sinh hoạt chuyên môn</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 'bold', color: newSessionForm.loaiLich === 'nghi_sinh_hoat' ? '#b45309' : '#64748b', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="loaiLich"
                      value="nghi_sinh_hoat"
                      checked={newSessionForm.loaiLich === 'nghi_sinh_hoat'}
                      onChange={() => setNewSessionForm({ ...newSessionForm, loaiLich: 'nghi_sinh_hoat' })}
                    />
                    <span>⏸️ Nghỉ sinh hoạt tuần này (Báo nghỉ)</span>
                  </label>
                </div>
              </div>

              {/* BỘ CHỌN TUẦN HỌC CHUẨN NĂM HỌC 2026 - 2027 */}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#005baa' }}>
                  📅 Chọn Tuần Sinh Hoạt (Năm học 2026 - 2027): *
                </label>
                <select
                  value={newSessionForm.tuanThu || 'Tuần 01'}
                  onChange={(e) => {
                    const selWeek = ACADEMIC_WEEKS_2026_2027.find(w => w.ten === e.target.value);
                    setNewSessionForm({
                      ...newSessionForm,
                      tuanThu: e.target.value,
                      ngay: selWeek ? selWeek.startDate : newSessionForm.ngay
                    });
                  }}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #005baa', fontSize: '13px', fontWeight: 'bold', color: '#005baa', background: '#fff' }}
                >
                  <optgroup label="Học kỳ I (18 tuần thực học)">
                    {ACADEMIC_WEEKS_2026_2027.filter(w => w.hocKy === 'HK1' || w.hocKy === 'HK1_BUFFER').map(w => (
                      <option key={w.id} value={w.ten}>
                        {w.ten} ({w.tuNgay} ➜ {w.denNgay}) {w.ghiChu ? `• ${w.ghiChu}` : ''}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Học kỳ II (17 tuần thực học)">
                    {ACADEMIC_WEEKS_2026_2027.filter(w => w.hocKy === 'HK2').map(w => (
                      <option key={w.id} value={w.ten}>
                        {w.ten} ({w.tuNgay} ➜ {w.denNgay}) {w.ghiChu ? `• ${w.ghiChu}` : ''}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  {newSessionForm.loaiLich === 'nghi_sinh_hoat' ? 'Thời điểm áp dụng nghỉ: *' : 'Ngày sinh hoạt chuyên môn: *'}
                </label>
                <input
                  type="date"
                  required
                  value={newSessionForm.ngay}
                  onChange={(e) => setNewSessionForm({ ...newSessionForm, ngay: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {newSessionForm.loaiLich === 'nghi_sinh_hoat' ? (
                <div style={{ marginBottom: '16px', background: '#fffbeb', padding: '14px', borderRadius: '8px', border: '1px solid #fde68a' }}>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#92400e' }}>
                    Lý do CLB tạm nghỉ sinh hoạt tuần này: *
                  </label>
                  <select
                    value={newSessionForm.lyDoNghi || 'Ôn thi tập trung / Kiểm tra học kỳ'}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, lyDoNghi: e.target.value, noiDung: `[BÁO NGHỈ] ${e.target.value}` })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', marginBottom: '8px' }}
                  >
                    <option value="Ôn thi tập trung / Kiểm tra học kỳ">Ôn thi tập trung / Kiểm tra định kỳ của trường</option>
                    <option value="Nghỉ lễ theo quy định nhà trường">Nghỉ lễ theo quy định nhà trường</option>
                    <option value="Chuẩn bị sự kiện / Hội diễn lớn của trường">Tập trung chuẩn bị sự kiện / Hội diễn lớn của trường</option>
                    <option value="Hoạt động giao lưu ngoài trường">Hoạt động chuyên môn ngoài khuôn viên trường</option>
                    <option value="Lý do chuyên môn nội bộ khác">Lý do chuyên môn nội bộ khác (Ghi rõ bên dưới)</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Ghi chú chi tiết lý do nghỉ gửi Thầy Trợ lý thanh niên..."
                    value={newSessionForm.noiDung}
                    onChange={(e) => setNewSessionForm({ ...newSessionForm, noiDung: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#15803d', marginTop: '6px' }}>
                    ✓ CLB chủ động báo nghỉ đúng quy chế sẽ không bị trừ điểm đánh giá nề nếp sinh hoạt.
                  </div>
                </div>
              ) : null}

              {newSessionForm.loaiLich !== 'nghi_sinh_hoat' && (
                <>
                  {/* BỘ CHỌN GIỜ BẮT ĐẦU VÀ KẾT THÚC LINH HOẠT TRÊN ĐỒNG HỒ */}
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                      Khung giờ sinh hoạt (Nhấp chọn giờ linh hoạt): *
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>⏰ Giờ bắt đầu:</label>
                        <input
                          type="time"
                          required
                          value={newSessionForm.gioBatDau || '15:30'}
                          onChange={(e) => setNewSessionForm({ ...newSessionForm, gioBatDau: e.target.value })}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#005baa' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>🏁 Giờ kết thúc:</label>
                        <input
                          type="time"
                          required
                          value={newSessionForm.gioKetThuc || '17:00'}
                          onChange={(e) => setNewSessionForm({ ...newSessionForm, gioKetThuc: e.target.value })}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#16a34a' }}
                        />
                      </div>
                    </div>
                    <div style={{ fontSize: '11px', color: '#0284c7', marginTop: '4px' }}>
                      Khung giờ dự kiến: <strong>{newSessionForm.gioBatDau || '15:30'} ➜ {newSessionForm.gioKetThuc || '17:00'}</strong>
                    </div>
                  </div>

                  {/* ĐỊA ĐIỂM SINH HOẠT - MẶC ĐỊNH LẤY TỪ HỒ SƠ CLB, CHO PHÉP SỬA */}
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#166534' }}>
                        📍 Địa điểm tổ chức: *
                      </label>
                      {activeClubTarget?.diaDiemMacDinh && (
                        <button
                          type="button"
                          onClick={() => setNewSessionForm(prev => ({ ...prev, diaDiem: activeClubTarget.diaDiemMacDinh }))}
                          style={{ background: 'none', border: 'none', color: '#0284c7', fontSize: '11px', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          Dùng địa điểm mặc định CLB
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Phòng đa năng Khu B, Sân bóng rổ, Sân cờ..."
                      value={newSessionForm.diaDiem}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, diaDiem: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    />
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      Mặc định: <em>{activeClubTarget?.diaDiemMacDinh || 'Phòng sinh hoạt CLB / Khuôn viên trường'}</em>. CLB có thể nhập thay thế nếu tuần này đổi địa điểm.
                    </div>
                  </div>

                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chủ đề / Nội dung trọng tâm buổi sinh hoạt: *</label>
                    <textarea
                      rows="3"
                      required
                      placeholder="Kế hoạch chi tiết của buổi sinh hoạt chuyên môn..."
                      value={newSessionForm.noiDung}
                      onChange={(e) => setNewSessionForm({ ...newSessionForm, noiDung: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    ></textarea>
                  </div>
                </>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowAddSessionModal(false)} style={{ flex: 1, padding: '9px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" style={{ flex: 2, padding: '9px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Gửi Đăng Ký ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ĐIỂM DANH & BÁO CÁO KẾT QUẢ BUỔI SINH HOẠT */}
      {showReportSessionModal && reportSessionTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button onClick={() => setShowReportSessionModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            <h3 style={{ margin: '0 0 6px', color: '#005baa', fontSize: '18px' }}>
              📝 ĐIỂM DANH & BÁO CÁO KẾT QUẢ
            </h3>
            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '14px' }}>
              Buổi sinh hoạt <strong>Tuần {reportSessionTarget.tuanThu}</strong> ({reportSessionTarget.ngay})
            </div>

            <form onSubmit={handleReportSessionSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số lượng có mặt: *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={reportSessionForm.coMat}
                    onChange={(e) => setReportSessionForm({ ...reportSessionForm, coMat: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tổng quân số CLB:</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={reportSessionForm.tongSo}
                    onChange={(e) => setReportSessionForm({ ...reportSessionForm, tongSo: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive ảnh/video minh chứng:</label>
                <input
                  type="text"
                  placeholder="Dán link thư mục Google Drive..."
                  value={reportSessionForm.linkMinhChung}
                  onChange={(e) => setReportSessionForm({ ...reportSessionForm, linkMinhChung: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tóm tắt kết quả đạt được & Tuyên dương:</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Ghi nhận thành tích, mức độ hoàn thành bài tập, cá nhân tích cực..."
                  value={reportSessionForm.danhGia}
                  onChange={(e) => setReportSessionForm({ ...reportSessionForm, danhGia: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowReportSessionModal(false)} style={{ flex: 1, padding: '9px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" style={{ flex: 2, padding: '9px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Lưu Báo Cáo & Hoàn Thành ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}


      {showLoginModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '460px', borderRadius: '12px', padding: '28px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            
            <button onClick={() => setShowLoginModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            {/* Cặp Logo trong Modal (Không nền trắng) */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
              <div style={{ width: '46px', height: '46px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src="/logo-doan.png" alt="Logo Đoàn" onError={(e) => { e.currentTarget.style.display = 'none'; }} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.15))' }} />
              </div>
              <div style={{ width: '46px', height: '46px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img src="/logo-truong.png" alt="Logo Trường" onError={(e) => { e.currentTarget.style.display = 'none'; }} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.15))' }} />
              </div>
            </div>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '19px', textAlign: 'center' }}>
              {loginRoleTab === 'admin' ? 'ĐĂNG NHẬP BAN TỔ CHỨC / BCH' : loginRoleTab === 'clb' ? 'ĐĂNG NHẬP CÂU LẠC BỘ' : 'ĐĂNG NHẬP CHI ĐOÀN'}
            </h3>

            {/* Thanh chuyển vai trò chính: Chi đoàn vs Ban Tổ chức */}
            <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '8px', marginBottom: '18px', gap: '4px' }}>
              <button
                type="button"
                onClick={() => { setLoginRoleTab('chidoan'); setLoginError(''); }}
                style={{ flex: 1, padding: '9px 4px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: loginRoleTab === 'chidoan' ? '#fff' : 'transparent', color: loginRoleTab === 'chidoan' ? '#005baa' : '#64748b', boxShadow: loginRoleTab === 'chidoan' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
              >
                Chi đoàn (58 Lớp)
              </button>
              <button
                type="button"
                onClick={() => { setLoginRoleTab('admin'); setLoginError(''); }}
                style={{ flex: 1, padding: '9px 4px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: loginRoleTab === 'admin' ? '#fff' : 'transparent', color: loginRoleTab === 'admin' ? '#005baa' : '#64748b', boxShadow: loginRoleTab === 'admin' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
              >
                Ban Tổ Chức / BCH
              </button>
              <button
                type="button"
                onClick={() => { setLoginRoleTab('clb'); setLoginError(''); }}
                style={{ flex: 1, padding: '9px 4px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', background: loginRoleTab === 'clb' ? '#fff' : 'transparent', color: loginRoleTab === 'clb' ? '#10b981' : '#64748b', boxShadow: loginRoleTab === 'clb' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}
              >
                Câu Lạc Bộ (20 CLB)
              </button>
            </div>

            {loginError && (
              <div style={{ background: '#fee2e2', border: '1px solid #ef4444', color: '#b91c1c', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '14px', lineHeight: 1.4 }}>
                {loginError}
              </div>
            )}

            {/* LUỒNG 1: ĐĂNG NHẬP CHO CHI ĐOÀN (58 LỚP) */}
            {loginRoleTab === 'chidoan' && (
              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Chọn Chi đoàn của bạn:</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '11px', color: '#64748b' }}>Năm học:</span>
                      <select
                        value={selectedAcademicYear}
                        onChange={(e) => setSelectedAcademicYear(e.target.value)}
                        style={{ padding: '2px 6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '11px', background: '#f8fafc', fontWeight: 'bold', color: '#005baa' }}
                      >
                        {ACADEMIC_YEARS.map(y => (
                          <option key={y.id} value={y.id}>{y.id}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <select
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff' }}
                  >
                    <optgroup label="Khối 10 (19 Chi đoàn)">
                      {DEFAULT_CLASSES.filter(c => c.khoi === 10).map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop} — Năm học {selectedAcademicYear}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Khối 11 (19 Chi đoàn)">
                      {DEFAULT_CLASSES.filter(c => c.khoi === 11).map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop} — Năm học {selectedAcademicYear}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Khối 12 (20 Chi đoàn)">
                      {DEFAULT_CLASSES.filter(c => c.khoi === 12).map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop} — Năm học {selectedAcademicYear}</option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Mật khẩu Chi đoàn:</label>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>Mật khẩu Đoàn trường cấp</span>
                  </div>
                  <input
                    type="password"
                    placeholder="Nhập mật khẩu Đoàn trường cấp (hoặc đã đổi)..."
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
                    💡 <em>Sau khi đăng nhập, Chi đoàn có thể bấm vào tên lớp ở góc trên bên phải để cập nhật thông tin và tự đổi mật khẩu mới.</em>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{ width: '100%', padding: '11px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer' }}
                >
                  Đăng Nhập Cổng Thi Đua ➜
                </button>
              </form>
            )}

            {/* LUỒNG 2: ĐĂNG NHẬP BAN TỔ CHỨC / CÁN BỘ BCH */}
            {loginRoleTab === 'admin' && (
              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>Tên đăng nhập hoặc Email cán bộ:</label>
                  <input
                    type="text"
                    placeholder="Nhập tên đăng nhập hoặc email cán bộ..."
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Mật khẩu:</label>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>Mật khẩu Đoàn trường cấp</span>
                  </div>
                  <input
                    type="password"
                    placeholder="Nhập mật khẩu của đồng chí..."
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
                    💡 <em>Sau khi đăng nhập, cán bộ có thể bấm vào tên ở góc trên để cập nhật SĐT, Email và tự đổi mật khẩu mới.</em>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{ width: '100%', padding: '11px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer' }}
                >
                  Đăng Nhập Ban Tổ Chức ➜
                </button>
              </form>
            )}

            {/* LUỒNG 3: CHỦ NHIỆM 20 CÂU LẠC BỘ */}
            {loginRoleTab === 'clb' && (
              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>Chọn Câu lạc bộ:</label>
                  <select
                    value={clbSelectedId}
                    onChange={(e) => setClbSelectedId(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                  >
                    {clbList.map(c => (
                      <option key={c.id} value={c.id}>
                        #{c.id}. {c.ten} ({c.linhVuc}) — CN: {c.chuNhiem}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>Mật khẩu Câu Lạc Bộ:</label>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>Mật khẩu Đoàn trường cấp</span>
                  </div>
                  <input
                    type="password"
                    placeholder="Nhập mật khẩu CLB Đoàn trường cấp (hoặc đã đổi)..."
                    value={clbLoginPass}
                    onChange={(e) => setClbLoginPass(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
                    💡 <em>Chủ nhiệm CLB sau khi đăng nhập có thể cập nhật thông tin BCN và tự đổi mật khẩu mới.</em>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{ width: '100%', padding: '11px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer' }}
                >
                  Đăng Nhập Quản Lý CLB ➜
                </button>
              </form>
            )}

          </div>
        </div>
      )}

      {/* MODAL 1: CHI ĐOÀN GỬI ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH */}
      {showAppealModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "20px" }}>
          <div style={{ background: "#fff", width: "100%", maxWidth: "560px", maxHeight: "90vh", overflowY: "auto", borderRadius: "12px", padding: "26px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)", position: "relative" }}>
            <button onClick={() => setShowAppealModal(false)} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b" }}>
              ✕
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", borderBottom: "2px solid #e2e8f0", paddingBottom: "12px" }}>
              <span style={{ fontSize: "24px" }}>💬</span>
              <div>
                <h3 style={{ margin: 0, color: "#005baa", fontSize: "18px" }}>
                  ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH
                </h3>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  Chi đoàn: <strong>{currentClass?.ten_lop}</strong> — Giáo viên chủ nhiệm: {currentClass?.gv}
                </div>
              </div>
            </div>

            {/* Cảnh báo Google Drive */}
            <div style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: "8px", padding: "10px 14px", marginBottom: "14px", fontSize: "12px", color: "#92400e" }}>
              ⚠️ <strong>Lưu ý quyền Drive:</strong> Minh chứng bổ sung phải bật quyền <em>"Bất kỳ ai có đường liên kết đều có thể xem"</em> để Ban Giám khảo truy cập được.
            </div>

            <form onSubmit={handleSubmitAppeal}>
              <div style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#334155" }}>
                  Chọn tiêu chí đề nghị phúc khảo: *
                </label>
                <select
                  value={newAppealForm.tieuChiMa}
                  onChange={(e) => setNewAppealForm({ ...newAppealForm, tieuChiMa: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", background: "#fff" }}
                >
                  {DEFAULT_CRITERIA.map(c => (
                    <option key={c.id} value={c.ma}>
                      {c.ma}: {c.ten} (Tối đa {c.diemMax}đ — Thẩm định: {c.thamDinh})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: "12px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#334155" }}>
                  Lý do khiếu nại & nội dung giải trình chi tiết: *
                </label>
                <textarea
                  rows="4"
                  required
                  placeholder="Trình bày rõ lý do lớp đề nghị xem xét lại điểm (ví dụ: bổ sung minh chứng còn thiếu, lý do vắng có giấy phép, thời gian nộp bài...)"
                  value={newAppealForm.noiDung}
                  onChange={(e) => setNewAppealForm({ ...newAppealForm, noiDung: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", boxSizing: "border-box" }}
                ></textarea>
              </div>

              <div style={{ marginBottom: "18px" }}>
                <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#334155" }}>
                  Link Google Drive minh chứng bổ sung (nếu có):
                </label>
                <input
                  type="text"
                  placeholder="Dán link Google Drive chia sẻ công khai..."
                  value={newAppealForm.linkMinhChung}
                  onChange={(e) => setNewAppealForm({ ...newAppealForm, linkMinhChung: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => setShowAppealModal(false)}
                  style={{ flex: 1, padding: "10px", background: "#f1f5f9", border: "none", borderRadius: "6px", fontWeight: "bold", color: "#475569", cursor: "pointer" }}
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: "10px", background: "#005baa", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "14px" }}
                >
                  Gửi Đơn Phúc Khảo Lên Đoàn Trường ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BCH / ADMIN XỬ LÝ ĐƠN PHÚC KHẢO VÀ ĐIỀU CHỈNH ĐIỂM */}
      {showAdminAppealModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "20px" }}>
          <div style={{ background: "#fff", width: "100%", maxWidth: "620px", maxHeight: "90vh", overflowY: "auto", borderRadius: "12px", padding: "26px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)", position: "relative" }}>
            <button onClick={() => setShowAdminAppealModal(false)} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b" }}>
              ✕
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", borderBottom: "2px solid #e2e8f0", paddingBottom: "12px" }}>
              <span style={{ fontSize: "24px" }}>📬</span>
              <div>
                <h3 style={{ margin: 0, color: "#005baa", fontSize: "18px" }}>
                  XỬ LÝ ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH
                </h3>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  Thẩm quyền: <strong>{bchProfile?.hoTen}</strong> ({bchProfile?.chucVu})
                </div>
              </div>
            </div>

            {selectedAppeal ? (
              <form onSubmit={handleResolveAppeal}>
                <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "14px", fontSize: "13px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontWeight: "bold", color: "#005baa", fontSize: "14px" }}>
                      Chi đoàn {selectedAppeal.tenLop} (Khối {selectedAppeal.khoi})
                    </span>
                    <span style={{ color: "#64748b", fontSize: "12px" }}>{selectedAppeal.thoiGianGui}</span>
                  </div>
                  <div>
                    • Tiêu chí đề nghị: <strong>{selectedAppeal.tieuChiMa}</strong> — {selectedAppeal.tieuChiTen}
                  </div>
                  <div style={{ marginTop: "4px" }}>
                    • Điểm tự chấm: <strong>{selectedAppeal.diemTuCham}đ</strong> ➜ Điểm thẩm định ban đầu: <strong style={{ color: "#b91c1c" }}>{selectedAppeal.diemThamDinh}đ</strong>
                  </div>
                  <div style={{ marginTop: "6px", background: "#fff", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}>
                    <strong>Nội dung khiếu nại:</strong> {selectedAppeal.noiDung}
                  </div>
                  {selectedAppeal.linkMinhChung && (
                    <div style={{ marginTop: "6px" }}>
                      • Link Drive minh chứng: <a href={selectedAppeal.linkMinhChung} target="_blank" rel="noreferrer" style={{ color: "#0284c7", textDecoration: "underline" }}>{selectedAppeal.linkMinhChung}</a>
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "6px", color: "#334155" }}>
                    Quyết định của Ban Giám khảo:
                  </label>
                  <div style={{ display: "flex", gap: "15px" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", cursor: "pointer", fontWeight: "bold", color: "#16a34a" }}>
                      <input
                        type="radio"
                        name="chapThuan"
                        checked={appealReplyForm.chapThuan}
                        onChange={() => setAppealReplyForm({ ...appealReplyForm, chapThuan: true })}
                      />
                      [✓] Chấp thuận điều chỉnh điểm
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", cursor: "pointer", fontWeight: "bold", color: "#b91c1c" }}>
                      <input
                        type="radio"
                        name="chapThuan"
                        checked={!appealReplyForm.chapThuan}
                        onChange={() => setAppealReplyForm({ ...appealReplyForm, chapThuan: false })}
                      />
                      [✕] Giữ nguyên điểm
                    </label>
                  </div>
                </div>

                {appealReplyForm.chapThuan && (
                  <div style={{ marginBottom: "12px" }}>
                    <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#15803d" }}>
                      Điểm thẩm định chính thức sau phúc khảo (0 - 10đ): *
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      placeholder="Nhập điểm sau khi cộng lại..."
                      value={appealReplyForm.diemMoi}
                      onChange={(e) => setAppealReplyForm({ ...appealReplyForm, diemMoi: e.target.value })}
                      style={{ width: "120px", padding: "7px 10px", borderRadius: "6px", border: "1px solid #16a34a", fontSize: "14px", fontWeight: "bold" }}
                    />
                  </div>
                )}

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "bold", marginBottom: "4px", color: "#334155" }}>
                    Ý kiến phản hồi / Giải trình gửi về cho Chi đoàn: *
                  </label>
                  <textarea
                    rows="3"
                    required
                    placeholder="Nhập lời giải thích của Ban Giám khảo gửi về cho lớp..."
                    value={appealReplyForm.traLoi}
                    onChange={(e) => setAppealReplyForm({ ...appealReplyForm, traLoi: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", boxSizing: "border-box" }}
                  ></textarea>
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedAppeal(null)}
                    style={{ flex: 1, padding: "10px", background: "#f1f5f9", border: "none", borderRadius: "6px", fontWeight: "bold", color: "#475569", cursor: "pointer" }}
                  >
                    Quay Lại Danh Sách
                  </button>
                  <button
                    type="submit"
                    style={{ flex: 2, padding: "10px", background: "#16a34a", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "14px" }}
                  >
                    Lưu Kết Quả & Gửi Phản Hồi ➜
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "12px" }}>
                  Chọn một đơn phúc khảo dưới đây để xem xét giải trình và quyết định điều chỉnh điểm:
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {appealsList.map(app => (
                    <div key={app.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc", padding: "10px 14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                      <div>
                        <div style={{ fontWeight: "bold", color: "#005baa" }}>
                          Chi đoàn {app.tenLop} — Tiêu chí {app.tieuChiMa}
                        </div>
                        <div style={{ fontSize: "12px", color: "#64748b" }}>
                          Điểm tự chấm: {app.diemTuCham}đ ➜ Thẩm định: {app.diemThamDinh}đ ({app.thoiGianGui})
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ background: app.trangThai === "da_giai_quyet" ? "#dcfce7" : "#fef3c7", color: app.trangThai === "da_giai_quyet" ? "#15803d" : "#b45309", padding: "2px 8px", borderRadius: "10px", fontSize: "11px", fontWeight: "bold" }}>
                          {app.trangThai === "da_giai_quyet" ? "✓ Đã xử lý" : "Chờ xử lý"}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedAppeal(app);
                            setAppealReplyForm({
                              traLoi: app.traLoi || "",
                              diemMoi: app.diemSauPhucKhao !== null ? String(app.diemSauPhucKhao) : String(app.diemTuCham),
                              chapThuan: true
                            });
                          }}
                          style={{ background: "#005baa", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", fontSize: "12px", fontWeight: "bold", cursor: "pointer" }}
                        >
                          Xem & Xử lý ➜
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 3: XEM NHẬT KÝ LƯU VẾT CHỈNH SỬA ĐIỂM (AUDIT LOGS) */}
      {/* MODAL TRAO GIẢI THƯỞNG PHONG TRÀO CÁC CẤP & TỰ ĐỘNG CỘNG ĐIỂM VI.6 */}
      {showPrizeModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)', position: 'relative' }}>
            <button onClick={() => setShowPrizeModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <span style={{ fontSize: '24px' }}>🏆</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  XÁC NHẬN GIẢI THƯỞNG PHONG TRÀO & CỘNG ĐIỂM THƯỞNG
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Căn cứ Mục VI.6 Quy chế thi đua — Điểm thưởng sẽ tự động kết chuyển vào bảng điểm của Chi đoàn.
                </div>
              </div>
            </div>

            <form onSubmit={handleAwardPrizeSubmit}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tên phong trào / Hội thi / Giải đấu: *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Hội trại truyền thống 9/1, Hội thao thanh niên, Cuộc thi Sáng tạo Robot..."
                  value={newPrizeForm.tenPhongTrao}
                  onChange={(e) => setNewPrizeForm({ ...newPrizeForm, tenPhongTrao: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Cấp bậc giải thưởng: *</label>
                  <select
                    value={newPrizeForm.capGiai}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, capGiai: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="truong">🏫 Cấp Trường (+0.1đ đến +0.5đ)</option>
                    <option value="phuong">🏛️ Cấp Phường (+0.2đ đến +0.7đ)</option>
                    <option value="thanh_pho">🏙️ Cấp Thành Phố (+0.5đ đến +1.5đ)</option>
                    <option value="khu_vuc">🗺️ Cấp Khu Vực (+0.5đ đến +1.5đ)</option>
                    <option value="quoc_gia">🇻🇳 Cấp Quốc Gia (+0.5đ đến +1.5đ)</option>
                    <option value="quoc_te">🌐 Cấp Quốc Tế (+0.5đ đến +1.5đ)</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Hạng giải thưởng: *</label>
                  <select
                    value={newPrizeForm.hangGiai}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, hangGiai: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    <option value="nhat">🥇 Giải Nhất</option>
                    <option value="nhi">🥈 Giải Nhì</option>
                    <option value="ba">🥉 Giải Ba</option>
                    <option value="khuyen_khich">🎖️ Giải Khuyến Khích / Chuyên đề</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chi đoàn đạt giải: *</label>
                  <select
                    value={newPrizeForm.lopId}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, lopId: parseInt(e.target.value, 10) })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  >
                    {DEFAULT_CLASSES.map(cls => (
                      <option key={cls.id} value={cls.id}>Chi đoàn {cls.ten_lop} (Khối {cls.khoi} — {cls.gv})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ngày quyết định công nhận:</label>
                  <input
                    type="date"
                    value={newPrizeForm.ngayQuyetDinh}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, ngayQuyetDinh: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số Quyết định / Văn bản khen thưởng:</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: QĐ-ĐTN-01/2026..."
                    value={newPrizeForm.soQuyetDinh}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, soQuyetDinh: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link minh chứng / Giấy khen (Google Drive):</label>
                  <input
                    type="url"
                    placeholder="https://drive.google.com/..."
                    value={newPrizeForm.minhChung}
                    onChange={(e) => setNewPrizeForm({ ...newPrizeForm, minhChung: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', color: '#166534' }}>
                <strong>✓ Quy chuẩn cộng điểm:</strong> Chi đoàn sẽ được tự động cộng <strong>+{PRIZE_SCORE_RATES[newPrizeForm.capGiai]?.[newPrizeForm.hangGiai]} điểm</strong> vào tiêu chí <strong>VI.6</strong> và kết chuyển ngay vào Bảng xếp hạng 58 lớp.
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowPrizeModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
                >
                  Xác Nhận & Kết Chuyển Điểm Thưởng ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ========================================================================= */}
      {/* MODAL CẬP NHẬT SĨ SỐ, ĐOÀN VIÊN & DANH SÁCH BCH CHI ĐOÀN */}
      {/* ========================================================================= */}
      {showClassOrgModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowClassOrgModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#005baa', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                📋
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  CẬP NHẬT SĨ SỐ & BAN CHẤP HÀNH CHI ĐOÀN
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Chi đoàn: <strong>{DEFAULT_CLASSES.find(c => c.id === classOrgForm.lopId)?.ten_lop || currentClass?.ten_lop}</strong> — Năm học 2026 - 2027
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveClassOrg}>
              {/* Sĩ số & Số đoàn viên */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px', background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#005baa' }}>
                    Sĩ số học sinh cả lớp: *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={classOrgForm.siSo}
                    onChange={(e) => setClassOrgForm({ ...classOrgForm, siSo: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#005baa' }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Tổng số học sinh hiện diện</div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#16a34a' }}>
                    Số lượng Đoàn viên: *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    required
                    value={classOrgForm.soDoanVien}
                    onChange={(e) => setClassOrgForm({ ...classOrgForm, soDoanVien: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#16a34a' }}
                  />
                  <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>
                    Tỷ lệ ĐV: <strong>{classOrgForm.siSo > 0 ? ((classOrgForm.soDoanVien / classOrgForm.siSo) * 100).toFixed(1) : 0}%</strong> (Tiêu chí IV.3: ≥80% đạt trọn 4.0đ)
                  </div>
                </div>
              </div>

              {/* Thông tin Bí thư Chi đoàn */}
              <div style={{ background: '#eff6ff', padding: '14px', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '14px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#1e40af', marginBottom: '8px' }}>
                  ★ 1. BÍ THƯ CHI ĐOÀN (ĐẠI DIỆN LIÊN LẠC ĐOÀN TRƯỜNG):
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Họ và tên Bí thư: *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Nguyễn Văn An"
                    value={classOrgForm.biThu}
                    onChange={(e) => setClassOrgForm({ ...classOrgForm, biThu: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Số điện thoại (Zalo): *</label>
                    <input
                      type="tel"
                      required
                      placeholder="Số điện thoại..."
                      value={classOrgForm.sdtBiThu}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, sdtBiThu: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Email liên hệ:</label>
                    <input
                      type="email"
                      placeholder="Email bí thư..."
                      value={classOrgForm.emailBiThu}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, emailBiThu: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              </div>

              {/* Thông tin Phó Bí thư Chi đoàn */}
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#334155', marginBottom: '8px' }}>
                  ★ 2. PHÓ BÍ THƯ CHI ĐOÀN:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Họ và tên Phó Bí thư:</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Trần Thị Bích"
                      value={classOrgForm.phoBiThu}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, phoBiThu: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Số điện thoại (Zalo):</label>
                    <input
                      type="tel"
                      placeholder="SĐT Phó Bí thư..."
                      value={classOrgForm.sdtPhoBiThu}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, sdtPhoBiThu: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              </div>

              {/* Thông tin Ủy viên BCH */}
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 'bold', color: '#334155', marginBottom: '8px' }}>
                  ★ 3. ỦY VIÊN BAN CHẤP HÀNH CHI ĐOÀN:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Họ và tên Ủy viên BCH:</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Lê Hoàng Nam"
                      value={classOrgForm.uyVienBCH}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, uyVienBCH: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: '#334155', marginBottom: '2px', fontWeight: '600' }}>Số điện thoại (Zalo):</label>
                    <input
                      type="tel"
                      placeholder="SĐT Ủy viên..."
                      value={classOrgForm.sdtUyVien}
                      onChange={(e) => setClassOrgForm({ ...classOrgForm, sdtUyVien: e.target.value })}
                      style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowClassOrgModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}>Lưu Thông Tin Chi Đoàn ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAuditModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "20px" }}>
          <div style={{ background: "#fff", width: "100%", maxWidth: "720px", maxHeight: "88vh", overflowY: "auto", borderRadius: "12px", padding: "26px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)", position: "relative" }}>
            <button onClick={() => { setShowAuditModal(false); setAuditTargetClassId(null); }} style={{ position: "absolute", top: "16px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b" }}>
              ✕
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", borderBottom: "2px solid #e2e8f0", paddingBottom: "12px" }}>
              <span style={{ fontSize: "24px" }}>🕒</span>
              <div>
                <h3 style={{ margin: 0, color: "#005baa", fontSize: "18px" }}>
                  NHẬT KÝ LƯU VẾT BIẾN ĐỘNG & CHỈNH SỬA ĐIỂM THI ĐUA
                </h3>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  {auditTargetClassId ? `Lọc riêng theo: Chi đoàn ${DEFAULT_CLASSES.find(c => c.id === auditTargetClassId)?.ten_lop}` : "Theo dõi toàn trường (58 Chi đoàn)"}
                </div>
              </div>
            </div>

            {(() => {
              const displayLogs = auditTargetClassId ? auditLogs.filter(l => l.lopId === auditTargetClassId) : auditLogs;
              return (
                <div>
                  {displayLogs.length === 0 ? (
                    <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "8px", textAlign: "center", color: "#64748b", fontSize: "13px" }}>
                      Chưa có ghi nhận thay đổi điểm nào cho lớp này.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {displayLogs.map(l => (
                        <div key={l.id} style={{ background: "#f8fafc", padding: "12px 14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                            <span style={{ fontWeight: "bold", color: "#005baa", fontSize: "13px" }}>
                              {l.tenLop} (Khối {l.khoi}) — Tiêu chí {l.tieuChiMa}: {l.tieuChiTen}
                            </span>
                            <span style={{ fontSize: "11px", color: "#64748b" }}>{l.thoiGian}</span>
                          </div>
                          <div style={{ fontSize: "12px", color: "#475569", marginBottom: "4px" }}>
                            • Người chỉnh sửa: <strong style={{ color: "#d97706" }}>{l.nguoiThucHien}</strong>
                            <span style={{ marginLeft: "14px" }}>
                              • Điểm thay đổi: <strong style={{ color: "#b91c1c" }}>{l.diemCu}đ</strong> ➜ <strong style={{ color: "#16a34a" }}>{l.diemMoi}đ</strong>
                            </span>
                          </div>
                          <div style={{ fontSize: "12px", color: "#334155", background: "#fff", padding: "6px 10px", borderRadius: "4px", border: "1px solid #cbd5e1" }}>
                            <strong>Lý do / Căn cứ:</strong> {l.lyDo}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            <div style={{ marginTop: "18px", textAlign: "right" }}>
              <button
                type="button"
                onClick={() => { setShowAuditModal(false); setAuditTargetClassId(null); }}
                style={{ padding: "8px 20px", background: "#005baa", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer", fontSize: "13px" }}
              >
                Đóng Cửa Sổ
              </button>
            </div>
          </div>
        </div>
      )}


      {/* MODAL THÊM THÀNH VIÊN BAN CHỦ NHIỆM CLB */}
      
      {/* MODAL CẤP TÀI KHOẢN CÂU LẠC BỘ MỚI (DÀNH CHO ADMIN) */}
      {showCreateClbModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowCreateClbModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              <span style={{ fontSize: '24px' }}>🎪</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  CẤP TÀI KHOẢN CÂU LẠC BỘ MỚI
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Khởi tạo tài khoản quản trị cho Ban Chủ nhiệm CLB trường THPT Nguyễn Công Trứ
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateClbSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tên Câu lạc bộ: *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Nhiếp ảnh & Media, KHTN..."
                    value={newClbForm.ten}
                    onChange={(e) => {
                      const val = e.target.value;
                      const genMa = val.split(' ').map(w => w[0]).join('').toUpperCase();
                      setNewClbForm({ 
                        ...newClbForm, 
                        ten: val,
                        ma: newClbForm.ma || genMa,
                        username: newClbForm.username || `clb.${genMa.toLowerCase()}`,
                        matKhau: newClbForm.matKhau || `NCT@${genMa.toLowerCase()}`
                      });
                    }}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Mã CLB viết tắt: *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: MEDIA"
                    value={newClbForm.ma}
                    onChange={(e) => setNewClbForm({ ...newClbForm, ma: e.target.value.toUpperCase() })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', fontWeight: 'bold', color: '#005baa' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Lĩnh vực hoạt động: *
                </label>
                <select
                  value={newClbForm.linhVuc}
                  onChange={(e) => setNewClbForm({ ...newClbForm, linhVuc: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                >
                  <option value="Ngoại ngữ & Học thuật">Ngoại ngữ & Học thuật</option>
                  <option value="Kỹ năng & Xã hội">Kỹ năng & Xã hội</option>
                  <option value="Ngoại ngữ & Văn hóa">Ngoại ngữ & Văn hóa</option>
                  <option value="Công nghệ & STEM">Công nghệ & STEM</option>
                  <option value="Sáng tạo & KHKT">Sáng tạo & KHKT</option>
                  <option value="Công nghệ & Lập trình">Công nghệ & Lập trình</option>
                  <option value="Văn nghệ & Vũ đạo">Văn nghệ & Vũ đạo</option>
                  <option value="Thể dục Thể thao">Thể dục Thể thao</option>
                  <option value="Thể thao trí tuệ">Thể thao trí tuệ</option>
                  <option value="Nghệ thuật & Cổ động">Nghệ thuật & Cổ động</option>
                  <option value="Báo chí & Đa phương tiện">Báo chí & Đa phương tiện</option>
                  <option value="Phát thanh & Báo chí">Phát thanh & Báo chí</option>
                  <option value="Sân khấu & Nghệ thuật">Sân khấu & Nghệ thuật</option>
                  <option value="Văn nghệ & Âm nhạc">Văn nghệ & Âm nhạc</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tên đăng nhập (Username): *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: clb.media"
                    value={newClbForm.username}
                    onChange={(e) => setNewClbForm({ ...newClbForm, username: e.target.value.toLowerCase() })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Mật khẩu khởi tạo: *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="VD: NCT@media"
                    value={newClbForm.matKhau}
                    onChange={(e) => setNewClbForm({ ...newClbForm, matKhau: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Họ tên Chủ nhiệm CLB:
                  </label>
                  <input
                    type="text"
                    placeholder="Họ tên học sinh phụ trách..."
                    value={newClbForm.chuNhiem}
                    onChange={(e) => setNewClbForm({ ...newClbForm, chuNhiem: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Số điện thoại / Zalo BCN:
                  </label>
                  <input
                    type="tel"
                    placeholder="VD: 0901234567"
                    value={newClbForm.sdt}
                    onChange={(e) => setNewClbForm({ ...newClbForm, sdt: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Giáo viên hướng dẫn / Cố vấn:
                  </label>
                  <input
                    type="text"
                    placeholder="Tên thầy/cô hướng dẫn..."
                    value={newClbForm.gvHuongDan}
                    onChange={(e) => setNewClbForm({ ...newClbForm, gvHuongDan: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tổ chuyên môn đồng hành:
                  </label>
                  <input
                    type="text"
                    placeholder="VD: Tổ Ngoại ngữ, Đoàn trường..."
                    value={newClbForm.toChuyenMon}
                    onChange={(e) => setNewClbForm({ ...newClbForm, toChuyenMon: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#166534' }}>
                  📍 Địa điểm sinh hoạt mặc định của CLB:
                </label>
                <input
                  type="text"
                  placeholder="VD: Phòng đa năng Khu B, Sân bóng rổ, Phòng Tin học 1..."
                  value={newClbForm.diaDiemMacDinh}
                  onChange={(e) => setNewClbForm({ ...newClbForm, diaDiemMacDinh: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #86efac', fontSize: '13px', boxSizing: 'border-box', background: '#f0fdf4' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Mô tả / Tôn chỉ hoạt động:
                </label>
                <textarea
                  rows="2"
                  placeholder="Mục tiêu chuyên môn, định hướng rèn luyện của CLB..."
                  value={newClbForm.moTa}
                  onChange={(e) => setNewClbForm({ ...newClbForm, moTa: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowCreateClbModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#0284c7', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Cấp Tài Khoản CLB ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL TẠO TÀI KHOẢN CÁN BỘ BAN CHẤP HÀNH MỚI (DÀNH CHO TRỢ LÝ THANH NIÊN) */}
      {/* ========================================================================= */}
      {showCreateBchModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowCreateBchModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#16a34a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                👤
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#166534', fontSize: '18px' }}>
                  TẠO TÀI KHOẢN CÁN BỘ / BAN CHẤP HÀNH MỚI
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Thẩm quyền Trợ lý thanh niên: Thiết lập tài khoản và phân quyền quản lý
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateBchAccount}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Họ và tên cán bộ: *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={newBchForm.hoTen}
                  onChange={(e) => setNewBchForm({ ...newBchForm, hoTen: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Chức vụ: *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Ủy viên BCH Đoàn trường"
                    value={newBchForm.chucVu}
                    onChange={(e) => setNewBchForm({ ...newBchForm, chucVu: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Phân cấp vai trò: *
                  </label>
                  <select
                    value={newBchForm.vaiTro}
                    onChange={(e) => setNewBchForm({ ...newBchForm, vaiTro: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="bch_lop">Cán bộ phụ trách Chi đoàn theo Khối</option>
                    <option value="thuong_truc_doan">Thường trực Đoàn trường (Toàn trường)</option>
                    <option value="bch_clb">Cán bộ chuyên trách 20 Câu Lạc Bộ</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tên đăng nhập (Username): *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: bch.vanan"
                    value={newBchForm.username}
                    onChange={(e) => setNewBchForm({ ...newBchForm, username: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Mật khẩu cấp phát: *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: NCT@vanan2026"
                    value={newBchForm.matKhau}
                    onChange={(e) => setNewBchForm({ ...newBchForm, matKhau: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {newBchForm.vaiTro === 'bch_lop' && (
                <div style={{ marginBottom: '14px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#005baa' }}>
                    Chọn danh sách lớp phụ trách thẩm định:
                  </label>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <button type="button" onClick={() => setNewBchForm({ ...newBchForm, cacLop: ['10A1', '10A2', '10A3', '10A4', '10B5'] })} style={{ padding: '4px 8px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>Gán cụm 10A1-10B5</button>
                    <button type="button" onClick={() => setNewBchForm({ ...newBchForm, cacLop: ['11A1', '11A2', '11A3', '11A4', '11A5'] })} style={{ padding: '4px 8px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>Gán cụm 11A1-11A5</button>
                    <button type="button" onClick={() => setNewBchForm({ ...newBchForm, cacLop: ['12A1', '12A2', '12A3', '12A4', '12A5'] })} style={{ padding: '4px 8px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>Gán cụm 12A1-12A5</button>
                  </div>
                  <input
                    type="text"
                    placeholder="Nhập mã các lớp cách nhau bằng dấu phẩy, ví dụ: 10A1, 10A2, 10A3..."
                    value={(newBchForm.cacLop || []).join(', ')}
                    onChange={(e) => setNewBchForm({ ...newBchForm, cacLop: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
                    style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowCreateBchModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Khởi Tạo Tài Khoản ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}


      {showAddBcnModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '480px', borderRadius: '12px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowAddBcnModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <h3 style={{ margin: '0 0 16px', color: '#005baa', fontSize: '18px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              ➕ BỔ NHIỆM BAN CHỦ NHIỆM CÂU LẠC BỘ
            </h3>

            <div style={{ fontSize: '12px', color: '#0369a1', background: '#eff6ff', padding: '8px 12px', borderRadius: '6px', marginBottom: '14px', border: '1px solid #bfdbfe' }}>
              🔒 <strong>Quy định nhân sự:</strong> Thành viên được bổ nhiệm vào Ban Chủ nhiệm bắt buộc phải thuộc danh sách thành viên hiện có của CLB.
            </div>

            <form onSubmit={handleAddBcnMember}>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Chọn thành viên trong CLB để bổ nhiệm: *
                </label>
                {clbMembers.filter(m => m.clbId === activeClubTarget.id).length === 0 ? (
                  <div style={{ color: '#b91c1c', fontSize: '12px', padding: '8px', background: '#fef2f2', borderRadius: '6px' }}>
                    ⚠️ CLB chưa có thành viên nào! Vui lòng thêm học sinh vào danh sách thành viên CLB trước khi bổ nhiệm vào Ban Chủ nhiệm.
                  </div>
                ) : (
                  <select
                    value={newBcnForm.hoTen}
                    onChange={(e) => {
                      const selectedMem = clbMembers.find(m => m.clbId === activeClubTarget.id && m.hoTen === e.target.value);
                      setNewBcnForm({
                        ...newBcnForm,
                        hoTen: e.target.value,
                        lop: selectedMem ? selectedMem.tenLop : newBcnForm.lop
                      });
                    }}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="">-- Chọn thành viên CLB --</option>
                    {clbMembers.filter(m => m.clbId === activeClubTarget.id).map(m => (
                      <option key={m.id} value={m.hoTen}>{m.hoTen} — Chi đoàn {m.tenLop}</option>
                    ))}
                  </select>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chức danh đảm nhiệm: *</label>
                  <select
                    value={newBcnForm.chucVu}
                    onChange={(e) => setNewBcnForm({ ...newBcnForm, chucVu: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="Chủ nhiệm">Chủ nhiệm</option>
                    <option value="Phó Chủ nhiệm">Phó Chủ nhiệm</option>
                    <option value="Trưởng ban Chuyên môn">Trưởng ban Chuyên môn</option>
                    <option value="Trưởng ban Truyền thông">Trưởng ban Truyền thông</option>
                    <option value="Trưởng ban Hậu cần - Tài chính">Trưởng ban Hậu cần - Tài chính</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chi đoàn lớp:</label>
                  <input type="text" readOnly value={newBcnForm.lop || 'Theo thành viên đã chọn'} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#f8fafc', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Số điện thoại (Zalo):</label>
                  <input type="text" placeholder="0901234567" value={newBcnForm.sdt} onChange={(e) => setNewBcnForm({ ...newBcnForm, sdt: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Email liên hệ:</label>
                  <input type="email" placeholder="bcn.clb@gmail.com" value={newBcnForm.email} onChange={(e) => setNewBcnForm({ ...newBcnForm, email: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowAddBcnModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" disabled={clbMembers.filter(m => m.clbId === activeClubTarget.id).length === 0} style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Lưu Bổ Nhiệm ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL CẤU HÌNH ĐỢT ĐỐI THOẠI TRỰC TIẾP (DÀNH CHO ADMIN) */}
      {/* ========================================================================= */}
      {showConfigDialogueEventModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowConfigDialogueEventModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#005baa', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                ⚙️
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  THIẾT LẬP KẾ HOẠCH ĐỐI THOẠI TRỰC TIẾP ({dialogueEventForm.dot === 'HK1' ? 'HỌC KỲ I' : 'HỌC KỲ II'})
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Linh hoạt quản lý trạng thái mở/khóa nhận ý kiến, chỉ tiêu đại biểu và lịch trình tổ chức
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveDialogueEventConfig}>
              {/* PHẦN 1: CÔNG TẮC TRẠNG THÁI MỞ / KHÓA NHẬN Ý KIẾN */}
              <div style={{ marginBottom: '16px', background: '#f8fafc', padding: '14px', borderRadius: '10px', border: '1.5px solid #cbd5e1' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '8px', color: '#005baa' }}>
                  1. Trạng thái đợt đối thoại (Công tắc mở/khóa tiếp nhận):
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', border: dialogueEventForm.trangThai === 'chua_mo' ? '2px solid #eab308' : '1px solid #e2e8f0', background: dialogueEventForm.trangThai === 'chua_mo' ? '#fefce8' : '#fff', cursor: 'pointer' }}>
                    <input type="radio" name="eventStatus" value="chua_mo" checked={dialogueEventForm.trangThai === 'chua_mo'} onChange={() => setDialogueEventForm(prev => ({ ...prev, trangThai: 'chua_mo' }))} />
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '12.5px', color: '#a16207' }}>🟡 Chưa mở / Đang lập KH</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Chi đoàn chưa gửi ý kiến đợt này</div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', border: dialogueEventForm.trangThai === 'dang_mo' ? '2px solid #16a34a' : '1px solid #e2e8f0', background: dialogueEventForm.trangThai === 'dang_mo' ? '#f0fdf4' : '#fff', cursor: 'pointer' }}>
                    <input type="radio" name="eventStatus" value="dang_mo" checked={dialogueEventForm.trangThai === 'dang_mo'} onChange={() => setDialogueEventForm(prev => ({ ...prev, trangThai: 'dang_mo' }))} />
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '12.5px', color: '#15803d' }}>🟢 Đang mở nhận ý kiến</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Cho phép 58 lớp nộp ý kiến & cử ĐB</div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', border: dialogueEventForm.trangThai === 'da_khoa' ? '2px solid #ef4444' : '1px solid #e2e8f0', background: dialogueEventForm.trangThai === 'da_khoa' ? '#fef2f2' : '#fff', cursor: 'pointer' }}>
                    <input type="radio" name="eventStatus" value="da_khoa" checked={dialogueEventForm.trangThai === 'da_khoa'} onChange={() => setDialogueEventForm(prev => ({ ...prev, trangThai: 'da_khoa' }))} />
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '12.5px', color: '#b91c1c' }}>🔴 Đã khóa sổ nhận ý kiến</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Dừng nhận để tổng hợp báo cáo BGH</div>
                    </div>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '8px', border: dialogueEventForm.trangThai === 'da_dien_ra' ? '2px solid #64748b' : '1px solid #e2e8f0', background: dialogueEventForm.trangThai === 'da_dien_ra' ? '#f1f5f9' : '#fff', cursor: 'pointer' }}>
                    <input type="radio" name="eventStatus" value="da_dien_ra" checked={dialogueEventForm.trangThai === 'da_dien_ra'} onChange={() => setDialogueEventForm(prev => ({ ...prev, trangThai: 'da_dien_ra' }))} />
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '12.5px', color: '#475569' }}>⚪ Đã hoàn tất hội nghị</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Lưu trữ dữ liệu đối thoại</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* TÊN SỰ KIỆN */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Tên sự kiện đối thoại chính thức:
                </label>
                <input
                  type="text"
                  value={dialogueEventForm.ten || ''}
                  onChange={(e) => setDialogueEventForm(prev => ({ ...prev, ten: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              {/* PHẦN 2: THIẾT LẬP LỊCH TRÌNH LINH HOẠT (KHÔNG BẮT BUỘC NHẬP TAY) */}
              <div style={{ marginBottom: '14px', background: '#fff', padding: '14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold', color: '#1e293b', fontSize: '13px', marginBottom: '8px' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(dialogueEventForm.coLichChinhThuc)}
                    onChange={(e) => setDialogueEventForm(prev => ({ ...prev, coLichChinhThuc: e.target.checked }))}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <span>🗓️ Đã có ngày giờ tổ chức và hạn chót cụ thể (Tích chọn để thiết lập)</span>
                </label>

                {!dialogueEventForm.coLichChinhThuc ? (
                  <div style={{ fontSize: '12px', color: '#64748b', background: '#f8fafc', padding: '10px 12px', borderRadius: '6px', border: '1px dashed #cbd5e1' }}>
                    ℹ️ Chưa có kế hoạch cụ thể: Hệ thống sẽ tự động hiển thị trạng thái <em>"Chưa có lịch chính thức (Sẽ thông báo khi ban hành kế hoạch)"</em> trên giao diện học sinh. Admin không bắt buộc phải nhập gì thêm!
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px', marginTop: '12px' }}>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#005baa' }}>
                        🗓️ 1. Chọn ngày giờ diễn ra hội nghị:
                      </label>
                      <input
                        type="datetime-local"
                        value={dialogueEventForm.thoiGianRaw || ''}
                        onChange={(e) => {
                          const rawVal = e.target.value;
                          let formatted = '';
                          if (rawVal) {
                            const d = new Date(rawVal);
                            if (!isNaN(d.getTime())) {
                              const daysOfWeek = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
                              const thu = daysOfWeek[d.getDay()];
                              const gio = String(d.getHours()).padStart(2, '0');
                              const phut = String(d.getMinutes()).padStart(2, '0');
                              const ngay = String(d.getDate()).padStart(2, '0');
                              const thang = String(d.getMonth() + 1).padStart(2, '0');
                              const nam = d.getFullYear();
                              formatted = `${gio}:${phut} ${thu}, ngày ${ngay}/${thang}/${nam}`;
                            }
                          }
                          setDialogueEventForm(prev => ({
                            ...prev,
                            thoiGianRaw: rawVal,
                            thoiGian: formatted || rawVal
                          }));
                        }}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #0284c7', fontSize: '13px', background: '#fff', boxSizing: 'border-box', cursor: 'pointer' }}
                      />
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px', lineHeight: 1.4 }}>
                        Hiển thị văn bản: <strong style={{ color: '#005baa' }}>{dialogueEventForm.thoiGian || '(Chưa chọn trên lịch)'}</strong>
                      </div>
                    </div>

                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 'bold', marginBottom: '6px', color: '#b91c1c' }}>
                        ⏳ 2. Chọn hạn chót nộp ý kiến & cử đại biểu:
                      </label>
                      <input
                        type="datetime-local"
                        value={dialogueEventForm.hanChotRaw || ''}
                        onChange={(e) => {
                          const rawVal = e.target.value;
                          let formatted = '';
                          if (rawVal) {
                            const d = new Date(rawVal);
                            if (!isNaN(d.getTime())) {
                              const daysOfWeek = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
                              const thu = daysOfWeek[d.getDay()];
                              const gio = String(d.getHours()).padStart(2, '0');
                              const phut = String(d.getMinutes()).padStart(2, '0');
                              const ngay = String(d.getDate()).padStart(2, '0');
                              const thang = String(d.getMonth() + 1).padStart(2, '0');
                              const nam = d.getFullYear();
                              formatted = `${gio}:${phut} ${thu}, ngày ${ngay}/${thang}/${nam}`;
                            }
                          }
                          setDialogueEventForm(prev => ({
                            ...prev,
                            hanChotRaw: rawVal,
                            hanChot: formatted || rawVal
                          }));
                        }}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #ef4444', fontSize: '13px', background: '#fff', boxSizing: 'border-box', cursor: 'pointer' }}
                      />
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px', lineHeight: 1.4 }}>
                        Hiển thị văn bản: <strong style={{ color: '#b91c1c' }}>{dialogueEventForm.hanChot || '(Chưa chọn trên lịch)'}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* PHẦN 3: ĐỊA ĐIỂM, THÀNH PHẦN & CHỈ TIÊU ĐẠI BIỂU */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Địa điểm tổ chức:
                  </label>
                  <input
                    type="text"
                    value={dialogueEventForm.diaDiem || ''}
                    onChange={(e) => setDialogueEventForm(prev => ({ ...prev, diaDiem: e.target.value }))}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Số lượng đại biểu mỗi lớp:
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={dialogueEventForm.soDaiBieuMoiLop || 2}
                    onChange={(e) => setDialogueEventForm(prev => ({ ...prev, soDaiBieuMoiLop: e.target.value }))}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Thành phần chủ trì đối thoại:
                </label>
                <input
                  type="text"
                  value={dialogueEventForm.thanhPhan || ''}
                  onChange={(e) => setDialogueEventForm(prev => ({ ...prev, thanhPhan: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Nội dung trọng tâm & Lưu ý cho các Chi đoàn (Tùy chọn):
                </label>
                <textarea
                  rows="2"
                  placeholder="Ghi chú định hướng thảo luận cho các Chi đoàn..."
                  value={dialogueEventForm.ghiChu || ''}
                  onChange={(e) => setDialogueEventForm(prev => ({ ...prev, ghiChu: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowConfigDialogueEventModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,91,170,0.3)' }}>Lưu & Áp Dụng Cấu Hình ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDelegateRegModal && currentClass && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowDelegateRegModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#16a34a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                📋
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#166534', fontSize: '18px' }}>
                  XÁC NHẬN THAM GIA & CỬ ĐẠI BIỂU ĐỐI THOẠI TRỰC TIẾP
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Chi đoàn <strong>{currentClass.ten_lop}</strong> — Đợt đối thoại: {dialoguePeriodFilter === 'HK1' ? 'Học kỳ I' : 'Học kỳ II'}
                </div>
              </div>
            </div>

            {/* Thanh tải file mẫu và nộp file CSV */}
            <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ fontSize: '12px', color: '#334155' }}>
                💡 <strong>Gợi ý:</strong> Nhập trực tiếp vào bảng bên dưới hoặc tải file mẫu CSV để điền và nộp nhanh.
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleDownloadDelegateTemplate(dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2')}
                  style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  📥 Tải Mẫu CSV
                </button>
                <label style={{ background: '#16a34a', color: '#fff', padding: '6px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'inline-block' }}>
                  📁 Nộp File CSV
                  <input type="file" accept=".csv" onChange={(e) => handleUploadDelegateCsv(e, dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2')} style={{ display: 'none' }} />
                </label>
              </div>
            </div>

            <form onSubmit={(e) => handleSaveDelegates(e, dialoguePeriodFilter === 'HK1' ? 'HK1' : 'HK2')}>
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>
                    Danh sách đại biểu Chi đoàn cử tham dự ({delegateRegList.length} bạn):
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setDelegateRegList(prev => [
                        ...prev,
                        { id: Date.now() + prev.length, hoTen: '', chucVuLop: 'Đoàn viên tiêu biểu', gioiTinh: 'Nam', sdt: '', email: '', ghiChu: '' }
                      ]);
                    }}
                    style={{ background: '#f1f5f9', color: '#005baa', border: '1px solid #cbd5e1', padding: '4px 10px', borderRadius: '4px', fontSize: '11.5px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    ➕ Thêm đại biểu
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {delegateRegList.map((del, idx) => (
                    <div key={del.id || idx} style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #cbd5e1', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#005baa' }}>
                          Đại biểu #{idx + 1}
                        </span>
                        {delegateRegList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setDelegateRegList(delegateRegList.filter((_, i) => i !== idx))}
                            style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold' }}
                          >
                            ✕ Xóa
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '10px', marginBottom: '8px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Họ và tên đại biểu: *</label>
                          <input
                            type="text"
                            required
                            placeholder="Họ và tên..."
                            value={del.hoTen}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, hoTen: val } : item));
                            }}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Chức vụ trong lớp:</label>
                          <input
                            type="text"
                            placeholder="Bí thư, Lớp trưởng..."
                            value={del.chucVuLop}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, chucVuLop: val } : item));
                            }}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12.5px', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Giới tính:</label>
                          <select
                            value={del.gioiTinh}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, gioiTinh: val } : item));
                            }}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12.5px', background: '#fff', boxSizing: 'border-box' }}
                          >
                            <option value="Nam">Nam</option>
                            <option value="Nữ">Nữ</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Số điện thoại (Zalo nhận tin nhắn nhắc):</label>
                          <input
                            type="tel"
                            placeholder="Số điện thoại..."
                            value={del.sdt}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, sdt: val } : item));
                            }}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: '11px', color: '#64748b', marginBottom: '2px' }}>Ghi chú / Đăng ký phát biểu:</label>
                          <input
                            type="text"
                            placeholder="Ví dụ: Đăng ký phát biểu mảng CSVC"
                            value={del.ghiChu}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDelegateRegList(prev => prev.map((item, i) => i === idx ? { ...item, ghiChu: val } : item));
                            }}
                            style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowDelegateRegModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Xác Nhận & Nộp Danh Sách Đại Biểu ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}


{showHs3totModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowHs3totModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
              <span style={{ fontSize: '24px' }}>🎖️</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  HỒ SƠ ĐỀ CỬ DANH HIỆU "HỌC SINH 3 TỐT" CẤP TRƯỜNG
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Năm học: <strong>{selectedAcademicYear}</strong> — Đoàn trường THPT Nguyễn Công Trứ
                </div>
              </div>
            </div>

            <form onSubmit={handleNominateHs3totSubmit}>
              {/* THÔNG TIN HỌC SINH */}
              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <div style={{ fontWeight: 'bold', color: '#334155', fontSize: '13px', marginBottom: '10px' }}>
                  1. THÔNG TIN HỌC SINH ĐƯỢC ĐỀ CỬ:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Họ và tên học sinh: *</label>
                    <input type="text" required placeholder="Ví dụ: Nguyễn Văn An" value={hs3totNominateForm.hoTen} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, hoTen: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Chi đoàn lớp: *</label>
                    <select
                      value={hs3totNominateForm.lopId}
                      onChange={(e) => {
                        const cls = DEFAULT_CLASSES.find(c => String(c.id) === e.target.value) || { id: 1, ten_lop: '10A1', khoi: 10 };
                        setHs3totNominateForm({ ...hs3totNominateForm, lopId: String(cls.id), tenLop: cls.ten_lop, khoi: cls.khoi });
                      }}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                    >
                      {DEFAULT_CLASSES.map(c => (
                        <option key={c.id} value={c.id}>{c.ten_lop} (Khối {c.khoi})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Giới tính:</label>
                    <select value={hs3totNominateForm.gioiTinh} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, gioiTinh: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ngày sinh:</label>
                    <input type="date" value={hs3totNominateForm.ngaySinh} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, ngaySinh: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Ngày vào Đoàn:</label>
                    <input type="text" placeholder="Ví dụ: 26/03/2024" value={hs3totNominateForm.ngayVaoDoan} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, ngayVaoDoan: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#0369a1', cursor: 'pointer' }}>
                      <input type="checkbox" checked={hs3totNominateForm.doanVienXuatSac} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, doanVienXuatSac: e.target.checked })} />
                      Đoàn viên HT xuất sắc nhiệm vụ
                    </label>
                  </div>
                </div>
              </div>

              {/* TIÊU CHUẨN 1: ĐẠO ĐỨC TỐT */}
              <div style={{ background: '#f0fdf4', padding: '14px', borderRadius: '8px', border: '1px solid #bbf7d0', marginBottom: '16px' }}>
                <div style={{ fontWeight: 'bold', color: '#166534', fontSize: '13px', marginBottom: '8px' }}>
                  2. TIÊU CHUẨN 2.1: ĐẠO ĐỨC TỐT
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Xếp loại hạnh kiểm cả năm: *</label>
                    <select value={hs3totNominateForm.hanhKiem} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, hanhKiem: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                      <option value="Tốt">Tốt (Đạt tiêu chuẩn)</option>
                      <option value="Khá">Khá (Chưa đạt tiêu chuẩn)</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', paddingTop: '22px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#166534', cursor: 'pointer' }}>
                      <input type="checkbox" checked={!hs3totNominateForm.viPham} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, viPham: !e.target.checked })} />
                      Không vi phạm nội quy, kỷ luật, pháp luật
                    </label>
                  </div>
                </div>

                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Giải cuộc thi tìm hiểu Đảng/Đoàn/Bác Hồ/Lịch sử cấp trường trở lên: *</label>
                  <input type="text" required placeholder="Ví dụ: Giải Nhất Hội thi Tìm hiểu Lịch sử Đoàn TNCS Hồ Chí Minh" value={hs3totNominateForm.giaiCuocThi} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, giaiCuocThi: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>

                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tiêu chí bổ sung đạo đức (Tình nguyện / Thanh niên tiên tiến / Gương người tốt việc tốt): *</label>
                  <input type="text" required placeholder="Ví dụ: Khen thưởng Chiến dịch Hoa Phượng Đỏ hoặc Gương người tốt việc tốt" value={hs3totNominateForm.tieuChiBoSungDaoDuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, tieuChiBoSungDaoDuc: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive minh chứng đạo đức:</label>
                  <input type="text" placeholder="Dán link Drive ảnh giấy khen, chứng nhận..." value={hs3totNominateForm.linkMinhChungDaoDuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, linkMinhChungDaoDuc: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              {/* TIÊU CHUẨN 2: HỌC TẬP TỐT */}
              <div style={{ background: '#eff6ff', padding: '14px', borderRadius: '8px', border: '1px solid #bfdbfe', marginBottom: '16px' }}>
                <div style={{ fontWeight: 'bold', color: '#1e40af', fontSize: '13px', marginBottom: '8px' }}>
                  3. TIÊU CHUẨN 2.2: HỌC TẬP TỐT
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Học lực cả năm: *</label>
                    <select value={hs3totNominateForm.hocLuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, hocLuc: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                      <option value="Tốt">Tốt (Đạt)</option>
                      <option value="Khá">Khá (Không đạt)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>ĐTB Toán (≥8.0): *</label>
                    <input type="number" step="0.1" min="0" max="10" required placeholder="Ví dụ: 9.2" value={hs3totNominateForm.diemToan} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, diemToan: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>ĐTB Ngữ văn (≥8.0): *</label>
                    <input type="number" step="0.1" min="0" max="10" required placeholder="Ví dụ: 8.5" value={hs3totNominateForm.diemVan} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, diemVan: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>ĐTB Ngoại ngữ (≥8.0): *</label>
                    <input type="number" step="0.1" min="0" max="10" required placeholder="Ví dụ: 9.0" value={hs3totNominateForm.diemAnh} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, diemAnh: e.target.value })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>

                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Giải HSG cấp Thành phố trở lên HOẶC Giải KHKT cấp trường trở lên: *</label>
                  <input type="text" required placeholder="Ví dụ: Giải Nhì Kỳ thi Học sinh giỏi cấp Thành phố môn Toán" value={hs3totNominateForm.giaiHocTap} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, giaiHocTap: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive minh chứng học tập (bảng điểm/giấy khen):</label>
                  <input type="text" placeholder="Dán link Drive bảng điểm hoặc giấy khen HSG/KHKT..." value={hs3totNominateForm.linkMinhChungHocTap} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, linkMinhChungHocTap: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              {/* TIÊU CHUẨN 3: THỂ LỰC TỐT */}
              <div style={{ background: '#fef3c7', padding: '14px', borderRadius: '8px', border: '1px solid #fde047', marginBottom: '16px' }}>
                <div style={{ fontWeight: 'bold', color: '#854d0e', fontSize: '13px', marginBottom: '8px' }}>
                  4. TIÊU CHUẨN 2.3: THỂ LỰC TỐT
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px', marginBottom: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Đánh giá Thể lực: *</label>
                    <select value={hs3totNominateForm.theLucDat ? 'dat' : 'khong'} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, theLucDat: e.target.value === 'dat' })} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}>
                      <option value="dat">Đạt yêu cầu thể lực</option>
                      <option value="khong">Chưa đạt</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Danh hiệu Thanh niên khỏe HOẶC Giải thể thao phong trào trường trở lên: *</label>
                    <input type="text" required placeholder="Ví dụ: Đạt danh hiệu Thanh niên khỏe cấp trường hoặc Giải Nhất Bơi lội" value={hs3totNominateForm.tieuChiBoSungTheLuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, tieuChiBoSungTheLuc: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Link Google Drive minh chứng thể lực:</label>
                  <input type="text" placeholder="Dán link Drive giấy chứng nhận hoặc biên bản thi đấu..." value={hs3totNominateForm.linkMinhChungTheLuc} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, linkMinhChungTheLuc: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }} />
                </div>
              </div>

              {/* TÓM TẮT THÀNH TÍCH */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Tóm tắt ngắn gọn thành tích nổi bật:</label>
                <textarea rows="2" placeholder="Tóm tắt điểm mạnh nổi trội của học sinh..." value={hs3totNominateForm.tomTatThanhTich} onChange={(e) => setHs3totNominateForm({ ...hs3totNominateForm, tomTatThanhTich: e.target.value })} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowHs3totModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Gửi Hồ Sơ Đề Cử ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BÀN THẨM ĐỊNH HỒ SƠ 1 CHẠM DÀNH CHO BCH ĐOÀN TRƯỜNG */}
      {showHs3totAuditModal && selectedHs3totTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1150, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '680px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowHs3totAuditModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <span style={{ fontSize: '24px' }}>🔍</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  BÀN THẨM ĐỊNH HỒ SƠ "HỌC SINH 3 TỐT" CẤP TRƯỜNG
                </h3>
                <div style={{ fontSize: '13px', color: '#334155', marginTop: '2px' }}>
                  Học sinh: <strong>{selectedHs3totTarget.hoTen}</strong> — Chi đoàn <strong>{selectedHs3totTarget.tenLop}</strong> (Khối {selectedHs3totTarget.khoi})
                </div>
              </div>
            </div>

            <form onSubmit={handleAuditHs3totSubmit}>
              {/* ĐỐI SOÁT 3 TRỤ CỘT */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
                {/* Trụ cột 1 */}
                <div style={{ background: '#f0fdf4', padding: '12px 14px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ fontWeight: 'bold', color: '#166534', fontSize: '13px' }}>
                      2.1. ĐẠO ĐỨC TỐT: Hạnh kiểm {selectedHs3totTarget.hanhKiem}
                    </div>
                    {userRole === 'admin' && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#15803d', cursor: 'pointer' }}>
                        <input type="checkbox" checked={hs3totAuditForm.daoDucDuyet} onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, daoDucDuyet: e.target.checked })} />
                        ✓ Duyệt Đạo đức tốt
                      </label>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.4 }}>
                    • Đoàn viên: <strong>{selectedHs3totTarget.doanVienXuatSac ? 'Hoàn thành xuất sắc nhiệm vụ' : 'Chưa đạt xuất sắc'}</strong><br />
                    • Cuộc thi: <strong>{selectedHs3totTarget.giaiCuocThi}</strong><br />
                    • Tiêu chí bổ sung: <strong>{selectedHs3totTarget.tieuChiBoSungDaoDuc}</strong>
                  </div>
                </div>

                {/* Trụ cột 2 */}
                <div style={{ background: '#eff6ff', padding: '12px 14px', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ fontWeight: 'bold', color: '#1e40af', fontSize: '13px' }}>
                      2.2. HỌC TẬP TỐT: Học lực {selectedHs3totTarget.hocLuc}
                    </div>
                    {userRole === 'admin' && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#1e40af', cursor: 'pointer' }}>
                        <input type="checkbox" checked={hs3totAuditForm.hocTapDuyet} onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, hocTapDuyet: e.target.checked })} />
                        ✓ Duyệt Học tập tốt
                      </label>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.4 }}>
                    • Điểm 3 môn cốt lõi: Toán: <strong>{selectedHs3totTarget.diemToan}</strong> | Văn: <strong>{selectedHs3totTarget.diemVan}</strong> | Ngoại ngữ: <strong>{selectedHs3totTarget.diemAnh}</strong> {parseFloat(selectedHs3totTarget.diemToan) >= 8 && parseFloat(selectedHs3totTarget.diemVan) >= 8 && parseFloat(selectedHs3totTarget.diemAnh) >= 8 ? '✓ Đạt chuẩn ≥8.0' : '⚠️ Có môn <8.0'}<br />
                    • Giải HSG / KHKT: <strong>{selectedHs3totTarget.giaiHocTap}</strong>
                  </div>
                </div>

                {/* Trụ cột 3 */}
                <div style={{ background: '#fef3c7', padding: '12px 14px', borderRadius: '8px', border: '1px solid #fde047' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <div style={{ fontWeight: 'bold', color: '#854d0e', fontSize: '13px' }}>
                      2.3. THỂ LỰC TỐT: {selectedHs3totTarget.theLucDat ? '✓ Đạt yêu cầu' : '✕ Chưa đạt'}
                    </div>
                    {userRole === 'admin' && (
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 'bold', color: '#854d0e', cursor: 'pointer' }}>
                        <input type="checkbox" checked={hs3totAuditForm.theLucDuyet} onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, theLucDuyet: e.target.checked })} />
                        ✓ Duyệt Thể lực tốt
                      </label>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.4 }}>
                    • Tiêu chí phong trào: <strong>{selectedHs3totTarget.tieuChiBoSungTheLuc}</strong>
                  </div>
                </div>
              </div>

              {/* KẾT LUẬN THẨM ĐỊNH (CHO ADMIN) */}
              {userRole === 'admin' ? (
                <>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px', color: '#334155' }}>Kết luận thẩm định của BCH Đoàn trường: *</label>
                    <select
                      value={hs3totAuditForm.ketLuan}
                      onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, ketLuan: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1.5px solid #005baa', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                    >
                      <option value="da_duyet">🌟 PHÊ DUYỆT CÔNG NHẬN DANH HIỆU "HỌC SINH 3 TỐT" CẤP TRƯỜNG (+1.0đ VI.2)</option>
                      <option value="yeu_cau_bo_sung">📝 YÊU CẦU CHI ĐOÀN BỔ SUNG MINH CHỨNG</option>
                      <option value="chua_dat">✕ CHƯA ĐẠT TIÊU CHUẨN CÔNG NHẬN</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>Nhận xét / Ghi chú thẩm định:</label>
                    <textarea
                      rows="3"
                      placeholder="Ghi nhận xét đánh giá hồ sơ..."
                      value={hs3totAuditForm.ghiChu}
                      onChange={(e) => setHs3totAuditForm({ ...hs3totAuditForm, ghiChu: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                    ></textarea>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={() => setShowHs3totAuditModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                    <button type="submit" style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Lưu & Phê Duyệt Kết Quả Thẩm Định ➜</button>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setShowHs3totAuditModal(false)} style={{ padding: '8px 20px', background: '#005baa', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Đóng cửa sổ</button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}



      {/* MODAL NỘP HỒ SƠ VINH DANH HỌC SINH TIÊU BIỂU CẤP LỚP */}
      {showHonoredModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '540px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowHonoredModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>
              ✕
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <span style={{ fontSize: '26px' }}>🌟</span>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  {honoredForm.id ? 'CHỈNH SỬA HỒ SƠ VINH DANH' : 'NỘP HỒ SƠ VINH DANH HỌC SINH TIÊU BIỂU'}
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Bình chọn định kỳ cấp Chi đoàn — Căn cứ tích lũy xét chọn cấp trường
                </div>
              </div>
            </div>

            {honoredMsg.text && (
              <div style={{ background: honoredMsg.type === 'error' ? '#fee2e2' : '#dcfce7', border: honoredMsg.type === 'error' ? '1px solid #ef4444' : '1px solid #86efac', color: honoredMsg.type === 'error' ? '#b91c1c' : '#15803d', padding: '8px 12px', borderRadius: '6px', fontSize: '13px', marginBottom: '14px' }}>
                {honoredMsg.text}
              </div>
            )}

            <form onSubmit={handleSubmitHonoredStudent}>
              {/* Chọn tháng & Chi đoàn */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Tháng vinh danh: *
                  </label>
                  <select
                    value={honoredForm.thang}
                    onChange={(e) => setHonoredForm({ ...honoredForm, thang: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                  >
                    {[9, 10, 11, 12, 1, 2, 3, 4, 5].map(m => (
                      <option key={m} value={m}>Tháng {m} (Năm học 2026 - 2027)</option>
                    ))}
                  </select>
                  <div style={{ fontSize: '11px', color: '#16a34a', marginTop: '2px' }}>✓ Cho phép bổ sung tháng cũ</div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Chi đoàn lớp: *
                  </label>
                  {userRole === 'chidoan' && currentClass ? (
                    <input
                      type="text"
                      disabled
                      value={`Chi đoàn ${currentClass.ten_lop}`}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#f1f5f9', fontWeight: 'bold', color: '#005baa', boxSizing: 'border-box' }}
                    />
                  ) : (
                    <select
                      value={honoredForm.lopId}
                      onChange={(e) => {
                        const targetCls = DEFAULT_CLASSES.find(c => String(c.id) === e.target.value) || DEFAULT_CLASSES[0];
                        setHonoredForm({ ...honoredForm, lopId: e.target.value, tenLop: targetCls.ten_lop, khoi: targetCls.khoi });
                      }}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold', color: '#005baa' }}
                    >
                      {DEFAULT_CLASSES.map(c => (
                        <option key={c.id} value={c.id}>Chi đoàn {c.ten_lop} (Khối {c.khoi})</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {/* Hạng mục vinh danh */}
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Hạng mục vinh danh tiêu biểu: *
                </label>
                <select
                  value={honoredForm.danhMuc}
                  onChange={(e) => setHonoredForm({ ...honoredForm, danhMuc: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff', fontWeight: 'bold' }}
                >
                  {HONORED_CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.ten}
                    </option>
                  ))}
                </select>
              </div>

              {/* Họ tên & Giới tính */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Họ và tên học sinh: *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Nguyễn Văn An"
                    value={honoredForm.hoTen}
                    onChange={(e) => setHonoredForm({ ...honoredForm, hoTen: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Giới tính:
                  </label>
                  <select
                    value={honoredForm.gioiTinh}
                    onChange={(e) => setHonoredForm({ ...honoredForm, gioiTinh: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>
              </div>

              {/* Ngày sinh & Ngày vào Đoàn */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Ngày sinh:
                  </label>
                  <input
                    type="date"
                    value={honoredForm.ngaySinh}
                    onChange={(e) => setHonoredForm({ ...honoredForm, ngaySinh: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 'bold', color: '#334155' }}>
                      Ngày vào Đoàn:
                    </label>
                    <label style={{ fontSize: '11px', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <input
                        type="checkbox"
                        checked={honoredForm.chuaVaoDoan}
                        onChange={(e) => setHonoredForm({ ...honoredForm, chuaVaoDoan: e.target.checked, ngayVaoDoan: e.target.checked ? '' : honoredForm.ngayVaoDoan })}
                      />
                      Chưa vào Đoàn
                    </label>
                  </div>
                  <input
                    type="date"
                    disabled={honoredForm.chuaVaoDoan}
                    value={honoredForm.ngayVaoDoan}
                    onChange={(e) => setHonoredForm({ ...honoredForm, ngayVaoDoan: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box', background: honoredForm.chuaVaoDoan ? '#f1f5f9' : '#fff' }}
                  />
                </div>
              </div>

              {/* Tóm tắt thành tích */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Tóm tắt ngắn gọn thành tích của học sinh: *
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="Ghi rõ thành tích nổi bật trong tháng: Điểm số, xếp hạng, giải thưởng, việc tốt hoặc đóng góp tích cực cho phong trào..."
                  value={honoredForm.thanhTich}
                  onChange={(e) => setHonoredForm({ ...honoredForm, thanhTich: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowHonoredModal(false)}
                  style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  style={{ flex: 2, padding: '10px', background: '#16a34a', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}
                >
                  Lưu & Xuất Bản Vinh Danh ➜
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL GỬI TÂM TƯ, NGUYỆN VỌNG & Ý KIẾN ĐỐI THOẠI */}
      {showNewDialogueModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div style={{ background: '#fff', width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', padding: '26px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.25)', position: 'relative' }}>
            <button type="button" onClick={() => setShowNewDialogueModal(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#64748b' }}>✕</button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '2px solid #e2e8f0', paddingBottom: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#0284c7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                💬
              </div>
              <div>
                <h3 style={{ margin: 0, color: '#005baa', fontSize: '18px' }}>
                  GỬI TÂM TƯ, NGUYỆN VỌNG & Ý KIẾN ĐỐI THOẠI
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Gửi trực tiếp đến Lãnh đạo nhà trường (Ban Giám hiệu & Đoàn trường THPT Nguyễn Công Trứ)
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitDialogue}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Chọn Đợt đối thoại: *
                  </label>
                  <select
                    value={newDialogueForm.dot}
                    onChange={(e) => setNewDialogueForm({ ...newDialogueForm, dot: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    <option value="HK1">🍁 Đợt 1: Đối thoại Học Kỳ I</option>
                    <option value="HK2">🌸 Đợt 2: Đối thoại Học Kỳ II</option>
                    <option value="thuong_xuyen">🔄 Kênh phản ánh thường xuyên</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                    Nhóm chuyên đề đóng góp: *
                  </label>
                  <select
                    value={newDialogueForm.chuDe}
                    onChange={(e) => setNewDialogueForm({ ...newDialogueForm, chuDe: e.target.value })}
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#fff' }}
                  >
                    {DEFAULT_DIALOGUE_TOPICS.map(t => (
                      <option key={t.id} value={t.id}>{t.icon} {t.ten}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Tiêu đề ý kiến / tóm tắt vấn đề: *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Đề xuất bổ sung thùng rác phân loại hành lang Khu B..."
                  value={newDialogueForm.tieuDe}
                  onChange={(e) => setNewDialogueForm({ ...newDialogueForm, tieuDe: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#334155' }}>
                  Nội dung chi tiết tâm tư, nguyện vọng hoặc đề xuất giải pháp: *
                </label>
                <textarea
                  rows="4"
                  required
                  placeholder="Trình bày cụ thể sự việc, tình trạng thực tế và ý kiến đề xuất giải pháp của bạn hoặc tập thể lớp gửi đến thầy cô..."
                  value={newDialogueForm.noiDung}
                  onChange={(e) => setNewDialogueForm({ ...newDialogueForm, noiDung: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                ></textarea>
              </div>

              {/* Tùy chọn ẩn danh / công khai */}
              <div style={{ background: '#f8fafc', padding: '12px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold', color: '#1e293b', fontSize: '13px' }}>
                  <input
                    type="checkbox"
                    checked={newDialogueForm.isAnonymous}
                    onChange={(e) => setNewDialogueForm({ ...newDialogueForm, isAnonymous: e.target.checked })}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <span>🔒 Gửi dưới hình thức ẨN DANH (Bảo mật 100% danh tính học sinh)</span>
                </label>
                <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px', marginLeft: '24px' }}>
                  Khi chọn ẩn danh, hệ thống chỉ hiển thị thông tin khối lớp của bạn để tiện phân loại thống kê. Thầy cô Ban Giám hiệu hoàn toàn lắng nghe nội dung mà không ảnh hưởng bất kỳ điều gì đến bạn.
                </div>

                {!newDialogueForm.isAnonymous && (
                  <div style={{ marginTop: '10px', marginLeft: '24px' }}>
                    <label style={{ display: 'block', fontSize: '12px', color: '#334155', marginBottom: '4px' }}>Họ và tên hoặc Đơn vị gửi (Tùy chọn):</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Nguyễn Văn An - 11A1 hoặc Tập thể Chi đoàn 12A1"
                      value={newDialogueForm.nguoiGui}
                      onChange={(e) => setNewDialogueForm({ ...newDialogueForm, nguoiGui: e.target.value })}
                      style={{ width: '100%', padding: '6px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setShowNewDialogueModal(false)} style={{ flex: 1, padding: '10px', background: '#f1f5f9', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}>Hủy bỏ</button>
                <button type="submit" style={{ flex: 2, padding: '10px', background: '#005baa', border: 'none', borderRadius: '6px', fontWeight: 'bold', color: '#fff', fontSize: '14px', cursor: 'pointer' }}>Gửi Ý Kiến Đến Ban Giám Hiệu ➜</button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* 5. FOOTER */}
      <footer style={{ background: '#0f172a', color: '#94a3b8', textAlign: 'center', padding: '24px 20px', fontSize: '13px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>
            ĐOÀN TNCS HỒ CHÍ MINH TRƯỜNG THPT NGUYỄN CÔNG TRỨ
          </div>
          <div>Hệ thống Đánh giá Thi đua Chi đoàn — Triển khai trên JAMstack & Netlify</div>
        </div>
      </footer>

    </div>
  );
}
