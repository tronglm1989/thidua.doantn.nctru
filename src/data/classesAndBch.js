// Dữ liệu danh sách 58 Chi đoàn lớp, GVCN và Phân công 16 Cán bộ BCH Đoàn trường

export const DEFAULT_CLASSES = [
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

export const DEFAULT_BCH_ACCOUNTS = [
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

export const getBchForClass = (tenLop) => {
  if (!tenLop) return "Lê Minh Trọng (Trợ lý TN)";
  const b = DEFAULT_BCH_ACCOUNTS.find(acc => acc.cacLop && acc.cacLop.includes(tenLop));
  return b ? `${b.hoTen} (${b.chucVu})` : "Lê Minh Trọng (Trợ lý TN)";
};

// Helper: Kiểm tra link Google Drive và cảnh báo quyền truy cập
