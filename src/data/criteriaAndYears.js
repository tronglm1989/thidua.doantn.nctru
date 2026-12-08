// Thang điểm 29 tiêu chí, Năm học, Tuần kỷ luật, Đối thoại & Tiện ích

export const HONORED_CATEGORIES = [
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

export const DEFAULT_HONORED_STUDENTS = [];

export const DEFAULT_CRITERIA = [
  // Mục I (25.0đ)
  { id: 1, ma: 'I.1', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Học tập và làm theo Bác & Không gian văn hóa HCM', diemMax: 6.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Thực hiện ít nhất 01 mô hình/Không gian VH HCM (4đ) + tương tác fanpage 1 bài/tháng (2đ)' },
  { id: 2, ma: 'I.2', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Giáo dục truyền thống, lịch sử và văn hóa địa phương', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Tham gia kỷ niệm ngày lễ lớn, về nguồn, địa chỉ đỏ; >=80% quân số đạt 4.0đ' },
  { id: 3, ma: 'I.3', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Tuyên truyền pháp luật, ATGT & Phòng chống tệ nạn', diemMax: 4.0, thamDinh: 'Trợ lý thanh niên', yeuCau: '100% ĐVTN ký cam kết; không vi phạm GT, ma túy, thuốc lá điện tử, tệ nạn' },
  { id: 4, ma: 'I.4', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Văn hóa đọc & Trường học hạnh phúc', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Duy trì "Mỗi tháng 1 quyển sách"/góc thư viện (1.5đ) + video/bài review & lớp học hạnh phúc (1.5đ)' },
  { id: 5, ma: 'I.5', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Cuộc vận động "Mỗi ngày 1 tin tốt, mỗi tuần 1 câu chuyện đẹp"', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Tối thiểu 01 tin/tháng vinh danh gương tốt + 100% tương tác văn minh trên fanpage' },
  { id: 6, ma: 'I.6', nhom: 'I. Giáo dục chính trị tư tưởng & đạo đức lối sống', ten: 'Sinh hoạt chi đoàn chủ điểm & Phòng chống bạo lực học đường', diemMax: 5.0, thamDinh: 'Trợ lý TN & BCH Đoàn trường', yeuCau: 'Đủ số kỳ sinh hoạt chủ điểm + diễn đàn "Tình bạn đẹp, nói không với bạo lực học đường"' },
  // Mục II (25.0đ)
  { id: 7, ma: 'II.1', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Phong trào "Học sinh 3 tốt"', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: '100% ĐV đăng ký rèn luyện (2.0đ); kế hoạch bồi dưỡng & hoàn thiện hồ sơ đề cử (2.0đ)' },
  { id: 8, ma: 'II.2', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Hoạt động tình nguyện vì cộng đồng', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Tham gia ít nhất 02 hoạt động tình nguyện trong năm (2.0đ/hoạt động)' },
  { id: 9, ma: 'II.3', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Chuyển đổi số & Năng lực số', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Bình dân học vụ số, Ngày hội kỹ năng số, ứng dụng CNTT quản lý & sinh hoạt chi đoàn' },
  { id: 10, ma: 'II.4', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Xây dựng "Trường học Xanh" & Môi trường', diemMax: 5.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Ngày Chủ nhật xanh, vệ sinh cuối tuần, chăm sóc mảng xanh, nói không với rác thải nhựa' },
  { id: 11, ma: 'II.5', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Tương thân tương ái & Bảo hiểm y tế (BHYT)', diemMax: 4.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Chăm lo bạn khó khăn + 100% học sinh tham gia BHYT bắt buộc' },
  { id: 12, ma: 'II.6', nhom: 'II. Phong trào, nề nếp & Trường học an toàn', ten: 'Nề nếp kỷ luật & Giờ ra chơi không điện thoại', diemMax: 5.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Mô hình Tủ điện thoại & kỷ luật tuần (3.0đ) + Hưởng ứng Thứ Tư tình bạn (+0.5đ/lần, tối đa 2.0đ)' },
  // Mục III (10.0đ)
  { id: 13, ma: 'III.1', nhom: 'III. Đồng hành với học sinh', ten: 'Tư vấn hướng nghiệp, tâm lý & khởi nghiệp', diemMax: 5.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Chuyên đề tư vấn hướng nghiệp, khảo sát sức khỏe tâm thần, giáo dục khởi nghiệp' },
  { id: 14, ma: 'III.2', nhom: 'III. Đồng hành với học sinh', ten: 'Rèn luyện TDTT & Văn hóa văn nghệ', diemMax: 5.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Tham gia đầy đủ giải thể thao, hội diễn văn nghệ, trò chơi dân gian cấp trường' },
  // Mục IV (20.0đ)
  { id: 15, ma: 'IV.1', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Đại hội / Hội nghị Chi đoàn', diemMax: 5.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Đúng quy trình, nộp đủ biên bản, nghị quyết đúng tiến độ (trễ hạn trừ 1.0đ/ngày)' },
  { id: 16, ma: 'IV.2', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Học lý luận chính trị trên App Thanh niên VN', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: '100% đoàn viên mới kết nạp hoàn thành học & kiểm tra 4 bài LLCT trên ứng dụng' },
  { id: 17, ma: 'IV.3', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Công tác phát triển đoàn viên mới', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Tỷ lệ ĐV: ≥80% (+4đ); 65–<80% (+3đ); 50–<65% (+2đ); 1–<50% (+1đ)' },
  { id: 18, ma: 'IV.4', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Quản lý đoàn viên (QLĐV) & Thu nộp Đoàn phí', diemMax: 4.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Cập nhật đầy đủ QLĐV (2.0đ) + Thu nộp đoàn phí đầy đủ, đúng hạn (2.0đ)' },
  { id: 19, ma: 'IV.5', nhom: 'IV. Xây dựng tổ chức Đoàn', ten: 'Tuyên dương, khen thưởng nội bộ chi đoàn', diemMax: 3.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Bình xét, biểu dương học sinh tiêu biểu hàng tuần/tháng tại lớp' },
  // Mục V (20.0đ)
  { id: 20, ma: 'V.1', nhom: 'V. Tham mưu, hội họp & Phối hợp', ten: 'Chế độ giao ban & Báo cáo thi đua', diemMax: 8.0, thamDinh: 'Trợ lý TN & BCH Đoàn trường', yeuCau: 'Họp giao ban đầy đủ (vắng không phép trừ 2.0đ/lần) + nộp báo cáo đúng hạn (trễ trừ 1.0đ/ngày)' },
  { id: 21, ma: 'V.2', nhom: 'V. Tham mưu, hội họp & Phối hợp', ten: 'Huy động quân số hoạt động tập trung', diemMax: 8.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Đảm bảo quân số lễ, tập huấn, chuyên đề, cổ vũ hội thi (thiếu trừ theo tỷ lệ %)' },
  { id: 22, ma: 'V.3', nhom: 'V. Tham mưu, hội họp & Phối hợp', ten: 'Tinh thần đoàn kết, phối hợp liên chi đoàn', diemMax: 4.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Hỗ trợ hoạt động Đoàn trường; phối hợp, tương trợ các chi đoàn khác' },
  // Mục VI (Trần tối đa toàn mục 10.0đ)
  { id: 23, ma: 'VI.1a', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Phát triển Đảng: Học lớp nhận thức về Đảng', diemMax: 10.0, thamDinh: 'Trợ lý thanh niên', yeuCau: '+2.0đ/học sinh được Chi bộ cử đi học lớp bồi dưỡng nhận thức về Đảng' },
  { id: 24, ma: 'VI.1b', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Phát triển Đảng: Kết nạp Đảng viên mới', diemMax: 10.0, thamDinh: 'Trợ lý thanh niên', yeuCau: '+5.0đ/đoàn viên ưu tú là học sinh được kết nạp vào Đảng' },
  { id: 25, ma: 'VI.2', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Vinh danh danh hiệu "Học sinh 3 tốt"', diemMax: 10.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Trường (+0.5đ), Phường (+1.0đ), Thành phố (+1.5đ), Trung ương (+3.0đ) — tính mức cao nhất/HS' },
  { id: 26, ma: 'VI.3', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Chứng nhận "Đại sứ số học đường"', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: 'Chi đoàn có từ 90% học sinh trở lên hoàn thành chứng nhận (+3.0đ)' },
  { id: 27, ma: 'VI.4', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Thành viên nòng cốt Câu lạc bộ trường', diemMax: 3.0, thamDinh: 'BCH Đoàn trường', yeuCau: '+0.25đ/học sinh là thành viên nòng cốt sinh hoạt tích cực (tối đa 3.0đ)' },
  { id: 28, ma: 'VI.5', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Thi đua nề nếp tuần xuất sắc', diemMax: 2.0, thamDinh: 'Trợ lý thanh niên', yeuCau: 'Tập thể lớp đạt Hạng I thi đua nề nếp tuần của khối liên tục 04 tuần (+1.0đ/lần, tối đa 2.0đ)' },
  { id: 29, ma: 'VI.6', nhom: 'VI. Điểm cộng khuyến khích (Tối đa 10đ)', ten: 'Đạt giải các hội thi, cuộc thi các cấp', diemMax: 10.0, thamDinh: 'Trợ lý TN & BCH Đoàn trường', yeuCau: 'Trường (III/KK +0.1đ, II +0.3đ, I +0.5đ); Phường (+0.2/+0.5/+0.7đ); Cụm/TP/QG (+0.5/+1.0/+1.5đ)' }
];

// 6 NHÓM TIÊU CHÍ THI ĐUA CHUẨN ĐOÀN TRƯỜNG THPT NGUYỄN CÔNG TRỨ
export const CRITERIA_GROUPS = [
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
export const ACADEMIC_YEARS = [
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
export const ACADEMIC_WEEKS_2026_2027 = [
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


export const DEFAULT_ACTIVITIES_2025_2026 = [];

export const DEFAULT_HONORED_STUDENTS_2025_2026 = [];

export const DEFAULT_HS3TOT_APPLICATIONS = [];



export const DEFAULT_ACTIVITIES = [];

// DỮ LIỆU ĐĂNG KÝ MẪU CỦA CÁC CHI ĐOÀN ĐỂ TIẾN ĐỘ TRỰC QUAN NGAY KHI MỞ TRANG
export const DEFAULT_ACTIVITY_REGISTRATIONS = {};

// KẾT QUẢ VÀ ĐIỂM THƯỞNG CỦA CÁC HOẠT ĐỘNG (HỖ TRỢ NHẬP BÙ THỦ CÔNG CÁC HOẠT ĐỘNG QUÁ KHỨ)
export const DEFAULT_ACTIVITY_RESULTS = {};


// HÀM XÁC ĐỊNH TRẠNG THÁI & ĐẾM NGƯỢC THỜI GIAN THỰC CHO MỖI HOẠT ĐỘNG

// =========================================================================
// 5. DANH SÁCH NHẬT KÝ LƯU VẾT CHỈNH SỬA ĐIỂM (AUDIT LOGS)
// =========================================================================
export const DEFAULT_AUDIT_LOGS = [];

// =========================================================================
// 6. DANH SÁCH ĐƠN PHẢN HỒI & PHÚC KHẢO ĐIỂM THẨM ĐỊNH (APPEALS)
// =========================================================================
export const DEFAULT_APPEALS = [];

// Helper: Lấy cán bộ BCH phụ trách cụm

export const validateGoogleDriveLink = (url) => {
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


export function getActivityDeadlineInfo(act, nowTs = Date.now()) {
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
export const DEFAULT_DIALOGUE_TOPICS = [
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
export const DEFAULT_DIALOGUE_EVENTS = {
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

export const DEFAULT_DIALOGUE_DELEGATES = [];

export const DEFAULT_DIALOGUES = [];

// 8. DANH SÁCH THÀNH VIÊN ĐĂNG KÝ HOẠT ĐỘNG TOÀN TRƯỜNG (MASTER ROSTER)
export const DEFAULT_ACTIVITY_ROSTER = [];


// =========================================================================
// v121: TỰ ĐỘNG SINH BỘ 35 TUẦN HỌC CHO CÁC NĂM HỌC MỚI KHI KẾT CHUYỂN
// =========================================================================
export const getAcademicWeeksForYear = (yearId = '2026-2027') => {
  if (!yearId || yearId === '2026-2027') return ACADEMIC_WEEKS_2026_2027;
  const parts = String(yearId).split('-');
  const startYear = parseInt(parts[0], 10) || 2027;
  const sep1 = new Date(Date.UTC(startYear, 8, 1));
  const day = sep1.getUTCDay();
  const diffToMon = day === 0 ? 1 : (day === 1 ? 0 : (8 - day));
  const firstMon = new Date(Date.UTC(startYear, 8, 1 + diffToMon));

  const fmtVN = (d) => {
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getUTCFullYear()}`;
  };
  const fmtISO = (d) => d.toISOString().slice(0, 10);

  const weeks = [];
  let cursor = new Date(firstMon.getTime());
  for (let i = 1; i <= 18; i++) {
    const end = new Date(cursor.getTime() + 6 * 86400000);
    weeks.push({
      id: `HK1-T${String(i).padStart(2, '0')}`,
      soTuan: i,
      hocKy: 'HK1',
      ten: `Tuần ${String(i).padStart(2, '0')}`,
      tuNgay: fmtVN(cursor),
      denNgay: fmtVN(end),
      startDate: fmtISO(cursor),
      endDate: fmtISO(end),
      ghiChu: i === 1 ? 'Khai giảng & Ổn định nề nếp' : ''
    });
    cursor = new Date(cursor.getTime() + 7 * 86400000);
  }
  const bufEnd = new Date(cursor.getTime() + 6 * 86400000);
  weeks.push({
    id: 'HK1-DEM',
    soTuan: 18.5,
    hocKy: 'HK1_BUFFER',
    ten: 'Tuần Sơ Kết HK1',
    tuNgay: fmtVN(cursor),
    denNgay: fmtVN(bufEnd),
    startDate: fmtISO(cursor),
    endDate: fmtISO(bufEnd),
    ghiChu: 'Sơ kết HK1',
    isBuffer: true
  });
  cursor = new Date(cursor.getTime() + 7 * 86400000);

  for (let j = 1; j <= 17; j++) {
    const st = 18 + j;
    const end = new Date(cursor.getTime() + 6 * 86400000);
    weeks.push({
      id: `HK2-T${String(j).padStart(2, '0')}`,
      soTuan: st,
      tuanHK2: j,
      hocKy: 'HK2',
      ten: `Tuần ${st} (HK2-T${String(j).padStart(2, '0')})`,
      tuNgay: fmtVN(cursor),
      denNgay: fmtVN(end),
      startDate: fmtISO(cursor),
      endDate: fmtISO(end),
      ghiChu: j === 1 ? 'Bắt đầu Học kỳ II' : (j === 17 ? 'Lễ Bế giảng & Tổng kết Năm học' : '')
    });
    cursor = new Date(cursor.getTime() + 7 * 86400000);
  }
  return weeks;
};


export const DEFAULT_ACTIVITY_REG_CONFIG = {
  templateId: 'custom',
  allowLienMinh: true,
  rosterMode: 'optional', // 'required' | 'optional' | 'hidden'
  driveMode: 'optional',  // 'required' | 'optional' | 'hidden'
  driveLabel: 'Link bài thi / Danh sách (Google Drive)',
  customFields: []
};

export const ACTIVITY_REG_TEMPLATES = [
  {
    id: 'van_nghe',
    label: '🎭 Văn nghệ',
    desc: 'Bật Liên minh, bắt buộc DS HS, bắt buộc Link nhạc/kịch bản + Tên tiết mục, Thể loại, Thời lượng, Kỹ thuật',
    config: {
      templateId: 'van_nghe',
      allowLienMinh: true,
      rosterMode: 'required',
      driveMode: 'required',
      driveLabel: 'Link nhạc nền (.mp3) & Kịch bản / Slide trình chiếu (Google Drive)',
      customFields: [
        { id: 'ten_tiet_muc', label: 'Tên tiết mục dự thi', type: 'text', required: true, placeholder: 'Ví dụ: Hào khí Việt Nam...' },
        { id: 'the_loai_vn', label: 'Thể loại', type: 'select', required: true, options: 'Đơn ca, Song / Tam ca, Tốp ca, Múa, Nhảy hiện đại, Kịch / Tiểu phẩm' },
        { id: 'thoi_luong', label: 'Thời lượng dự kiến (phút)', type: 'number', required: false, placeholder: 'Ví dụ: 5' },
        { id: 'yeu_cau_kt', label: 'Yêu cầu kỹ thuật (Micro / Đạo cụ)', type: 'text', required: false, placeholder: 'Ví dụ: 4 micro không dây, 1 bàn...' }
      ]
    }
  },
  {
    id: 'the_thao',
    label: '⚽ Thể thao',
    desc: 'Bật Liên minh, bắt buộc DS VĐV, tùy chọn Link sức khỏe + Nội dung thi đấu, Tên đội / Màu áo',
    config: {
      templateId: 'the_thao',
      allowLienMinh: true,
      rosterMode: 'required',
      driveMode: 'optional',
      driveLabel: 'Link Giấy cam kết sức khỏe / Ảnh thẻ VĐV (Google Drive)',
      customFields: [
        { id: 'noi_dung_tt', label: 'Nội dung / Bộ môn đăng ký', type: 'select', required: true, options: 'Đơn nam, Đơn nữ, Đôi nam, Đôi nữ, Đôi nam nữ, Đồng đội / Kéo co' },
        { id: 'ten_doi_ao', label: 'Tên đội / Màu áo thi đấu', type: 'text', required: false, placeholder: 'Ví dụ: Áo xanh dương...' }
      ]
    }
  },
  {
    id: 'hoc_thuat',
    label: '💡 Học thuật',
    desc: 'Bật Liên minh, bắt buộc DS thành viên, bắt buộc Link hồ sơ/video + Tên đề tài, Lĩnh vực, GV hướng dẫn',
    config: {
      templateId: 'hoc_thuat',
      allowLienMinh: true,
      rosterMode: 'required',
      driveMode: 'required',
      driveLabel: 'Link hồ sơ dự án / Video thuyết minh / Sản phẩm số (Google Drive)',
      customFields: [
        { id: 'ten_de_tai', label: 'Tên đề tài / Sản phẩm dự thi', type: 'text', required: true, placeholder: 'Nhập tên đề tài hoặc sản phẩm...' },
        { id: 'linh_vuc_ht', label: 'Lĩnh vực dự thi', type: 'select', required: true, options: 'Khoa học kỹ thuật, Tin học trẻ, Khởi nghiệp, Thiết kế ấn phẩm số, Khác' },
        { id: 'gv_huong_dan', label: 'Giáo viên hướng dẫn (nếu có)', type: 'text', required: false, placeholder: 'Họ tên GV hướng dẫn...' }
      ]
    }
  },
  {
    id: 'tinh_nguyen',
    label: '🌱 Tình nguyện',
    desc: 'Tắt Liên minh, tùy chọn DS HS, tùy chọn Link ảnh minh chứng + Ca/Khu vực, Dụng cụ đóng góp',
    config: {
      templateId: 'tinh_nguyen',
      allowLienMinh: false,
      rosterMode: 'optional',
      driveMode: 'optional',
      driveLabel: 'Link ảnh minh chứng trước - sau / Danh sách (Google Drive)',
      customFields: [
        { id: 'ca_khu_vuc', label: 'Ca / Khu vực đăng ký đảm nhận', type: 'text', required: false, placeholder: 'Ví dụ: Sáng Chủ nhật — Sân sau...' },
        { id: 'dung_cu_dong_gop', label: 'Dụng cụ / Hiện vật đóng góp', type: 'text', required: false, placeholder: 'Ví dụ: 5 chổi, 20 quyển tập...' }
      ]
    }
  },
  {
    id: 'tuyen_truyen',
    label: '📝 Tuyên truyền-%',
    desc: 'Tắt Liên minh, ẩn DS chi tiết (chỉ nhập SL để tính %), tùy chọn Link chứng nhận + Số lượt đạt CN',
    config: {
      templateId: 'tuyen_truyen',
      allowLienMinh: false,
      rosterMode: 'hidden',
      driveMode: 'optional',
      driveLabel: 'Link ảnh chụp chứng nhận hoàn thành / Bản scan cam kết (Google Drive)',
      customFields: [
        { id: 'so_chung_nhan', label: 'Số lượt đạt chứng nhận / Điểm TB', type: 'number', required: false, placeholder: 'Ví dụ: 40' }
      ]
    }
  },
  {
    id: 'su_kien',
    label: '🎪 Sự kiện tập trung',
    desc: 'Tắt Liên minh, tùy chọn DS HS, ẩn mục Link Drive + Vị trí/Tên gian hàng (nếu Hội trại)',
    config: {
      templateId: 'su_kien',
      allowLienMinh: false,
      rosterMode: 'optional',
      driveMode: 'hidden',
      driveLabel: 'Link thiết kế / Thực đơn gian hàng (Google Drive)',
      customFields: [
        { id: 'vi_tri_gian_hang', label: 'Vị trí / Tên gian hàng hoặc Chủ đề (nếu có)', type: 'text', required: false, placeholder: 'Ví dụ: Gian hàng ẩm thực 11A1...' }
      ]
    }
  }
];
