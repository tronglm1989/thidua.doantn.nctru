// Dữ liệu danh mục 20 Câu lạc bộ trực thuộc Đoàn trường THPT Nguyễn Công Trứ

export const DEFAULT_CLB_DETAILS = [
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

export const DEFAULT_CLBS = DEFAULT_CLB_DETAILS.map(c => c.ten);

// DANH SÁCH THÀNH VIÊN NÒNG CỐT CỦA 20 CLB (ĐỒNG BỘ ĐIỂM THƯỞNG MỤC VI.4 CHO 58 LỚP)
export const DEFAULT_CLB_MEMBERS = [];

// LỊCH VÀ BÁO CÁO SINH HOẠT TUẦN CỦA CÁC CÂU LẠC BỘ
export const DEFAULT_CLB_SESSIONS = [];

