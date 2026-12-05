import React from 'react';

export default function Footer({ ctx }) {
  return (
    <>
      <footer style={{ background: '#0f172a', color: '#94a3b8', textAlign: 'center', padding: '24px 20px', fontSize: '13px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>
            ĐOÀN TNCS HỒ CHÍ MINH TRƯỜNG THPT NGUYỄN CÔNG TRỨ
          </div>
          <div>Hệ thống Đánh giá Thi đua Chi đoàn — Triển khai trên JAMstack & Netlify</div>
        </div>
      </footer>

    </>
  );
}
