// Dựng HTML hoá đơn để in ở trang quản trị (cửa sổ in mở bằng window.open + document.write).
// Mọi dữ liệu do người dùng nhập PHẢI đi qua escapeHtml (B90): cửa sổ in cùng origin với trang admin,
// nên HTML không escape = script của khách chạy với quyền admin. Không đặt <script> inline: CSP chặn.

export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildInvoiceHtml(selectedOrder, STEP_LABELS) {
  const itemsHtml = selectedOrder.items.map((item, idx) => {
    const title = item.title || item.bookTitle || 'Sách không tên';
    const price = Number(item.price || 0);
    const qty = Number(item.quantity || 0);
    return `
      <tr>
        <td style="padding: 10px 8px; border-bottom: 1px solid #e0ece7; text-align: center; font-family: monospace;">${idx + 1}</td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #e0ece7; font-family: Georgia, serif; font-size: 13px; color: #1c1c1c;">${escapeHtml(title)}</td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #e0ece7; text-align: right; font-family: monospace; font-size: 12px;">${price.toLocaleString('vi-VN')} đ</td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #e0ece7; text-align: center; font-family: monospace; font-size: 12px; color: #666;">${qty}</td>
        <td style="padding: 10px 8px; border-bottom: 1px solid #e0ece7; text-align: right; font-family: monospace; font-size: 12px; font-weight: bold; color: #2C4A3B;">${(price * qty).toLocaleString('vi-VN')} đ</td>
      </tr>
    `;
  }).join('');

  const totalOrigin = Number(selectedOrder.total_amount) + Number(selectedOrder.discount_amount || 0);
  const discountHtml = Number(selectedOrder.discount_amount || 0) > 0 
    ? `
      <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: #666;">
        <span style="text-transform: uppercase; letter-spacing: 0.5px;">Tổng tiền gốc:</span>
        <span style="font-family: monospace;">${totalOrigin.toLocaleString('vi-VN')} đ</span>
      </div>
      ${selectedOrder.coupon_code ? `
        <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: #2C4A3B;">
          <span style="text-transform: uppercase; letter-spacing: 0.5px;">Mã giảm giá (${escapeHtml(selectedOrder.coupon_code)}):</span>
          <span style="font-family: monospace; font-weight: bold;">-${Number(selectedOrder.discount_amount).toLocaleString('vi-VN')} đ</span>
        </div>
      ` : `
        <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: #2C4A3B;">
          <span style="text-transform: uppercase; letter-spacing: 0.5px;">Giảm giá:</span>
          <span style="font-family: monospace; font-weight: bold;">-${Number(selectedOrder.discount_amount).toLocaleString('vi-VN')} đ</span>
        </div>
      `}
    ` : '';

  return `
    <html>
      <head>
        <title>Hóa đơn Pigeon Bookstore #${escapeHtml(selectedOrder.hashId || selectedOrder.id)}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,400&display=swap');
          body { 
            font-family: 'Inter', sans-serif; 
            color: #1c1c1c; 
            padding: 40px; 
            margin: 0; 
            background-color: #ffffff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .header { 
            text-align: center; 
            margin-bottom: 35px; 
            border-bottom: 2px solid #2C4A3B; 
            padding-bottom: 20px; 
          }
          .logo { 
            font-family: 'Playfair Display', serif; 
            font-size: 26px; 
            font-weight: bold; 
            letter-spacing: 3px; 
            color: #2C4A3B; 
            margin: 0; 
          }
          .slogan { 
            font-family: 'Playfair Display', serif;
            font-style: italic; 
            font-size: 11px; 
            color: #555; 
            margin-top: 6px; 
            letter-spacing: 1px;
          }
          .title { 
            font-size: 18px; 
            font-weight: bold; 
            margin-top: 20px; 
            margin-bottom: 5px; 
            text-transform: uppercase; 
            letter-spacing: 2px; 
            color: #1c1c1c;
          }
          .meta-grid { 
            display: grid; 
            grid-template-columns: 1fr 1fr; 
            gap: 24px; 
            margin-bottom: 35px; 
          }
          .section-title { 
            font-size: 10px; 
            text-transform: uppercase; 
            letter-spacing: 1.5px; 
            color: #666; 
            font-weight: bold; 
            border-bottom: 1px solid #e0ece7; 
            padding-bottom: 6px; 
            margin-bottom: 10px; 
          }
          .info-box { 
            background: #faf8f5; 
            border: 1px solid #e0ece7; 
            padding: 16px; 
          }
          .info-row { 
            display: flex; 
            margin-bottom: 6px; 
            align-items: flex-start;
          }
          .info-label { 
            width: 90px; 
            color: #666; 
            font-weight: 600; 
            font-size: 11px; 
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .info-value { 
            font-weight: 500; 
            font-size: 12px; 
            color: #1c1c1c;
            flex: 1;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 35px; 
          }
          th { 
            background: #faf8f5; 
            padding: 12px 8px; 
            text-align: left; 
            font-weight: bold; 
            border-bottom: 2px solid #2C4A3B; 
            text-transform: uppercase; 
            font-size: 10px; 
            color: #666; 
            letter-spacing: 1px;
          }
          .summary-container {
            display: flex;
            justify-content: flex-end;
            margin-top: 20px;
          }
          .summary { 
            width: 320px; 
            background: #faf8f5; 
            border: 1px solid #e0ece7; 
            padding: 16px; 
          }
          .footer { 
            text-align: center; 
            margin-top: 70px; 
            font-size: 11px; 
            color: #777; 
            border-top: 1px dashed #c5a880; 
            padding-top: 20px; 
            font-style: italic; 
            font-family: 'Playfair Display', serif;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">PIGEON BOOKSTORE</div>
          <div class="slogan">"Khơi nguồn tri thức, chắp cánh tương lai"</div>
          <div class="title">Hóa đơn bán lẻ #${escapeHtml(selectedOrder.hashId || selectedOrder.id)}</div>
          <div style="font-size: 11px; color: #666; margin-top: 5px; font-family: monospace;">NGÀY ĐẶT: ${new Date(selectedOrder.created_at).toLocaleString('vi-VN')}</div>
        </div>

        <div class="meta-grid">
          <div class="info-box">
            <div class="section-title">Thông tin người nhận</div>
            <div class="info-row"><span class="info-label">Người nhận:</span><span class="info-value" style="font-family: Georgia, serif; font-size: 14px; font-weight: bold; color: #2C4A3B;">${escapeHtml(selectedOrder.shipping_name || selectedOrder.full_name || 'N/A')}</span></div>
            <div class="info-row"><span class="info-label">Điện thoại:</span><span class="info-value" style="font-family: monospace; font-weight: bold;">${escapeHtml(selectedOrder.shipping_phone || 'N/A')}</span></div>
            <div class="info-row"><span class="info-label">Địa chỉ:</span><span class="info-value">${escapeHtml(selectedOrder.shipping_address || 'N/A')}</span></div>
          </div>
          <div class="info-box">
            <div class="section-title">Thông tin giao dịch</div>
            <div class="info-row"><span class="info-label">Trạng thái:</span><span class="info-value" style="font-weight: bold; color: #2C4A3B;">${escapeHtml(STEP_LABELS[selectedOrder.status])}</span></div>
            <div class="info-row"><span class="info-label">Thanh toán:</span><span class="info-value" style="font-weight: bold;">${selectedOrder.payment_method === 'ONLINE' ? 'ONLINE (PAYOS)' : 'COD (TIỀN MẶT)'}</span></div>
            <div class="info-row"><span class="info-label">Ghi chú:</span><span class="info-value" style="font-style: italic; color: #555;">${escapeHtml(selectedOrder.shipping_notes || 'Không có ghi chú')}</span></div>
          </div>
        </div>

        <div class="section-title">Danh sách sách đã mua</div>
        <table>
          <thead>
            <tr>
              <th style="width: 50px; text-align: center;">STT</th>
              <th>Tên Sách</th>
              <th style="width: 120px; text-align: right;">Đơn Giá</th>
              <th style="width: 70px; text-align: center;">SL</th>
              <th style="width: 140px; text-align: right;">Thành Tiền</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="summary-container">
          <div class="summary">
            ${discountHtml}
            <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; color: #2C4A3B; margin-top: 6px; border-top: 1px solid #e0ece7; padding-top: 10px;">
              <span style="text-transform: uppercase; letter-spacing: 0.5px;">Tổng thực thu:</span>
              <span style="font-family: monospace; font-size: 16px;">${Number(selectedOrder.total_amount).toLocaleString('vi-VN')} đ</span>
            </div>
          </div>
        </div>
        
        <div style="clear: both;"></div>

        <div class="footer">
          Cảm ơn quý khách đã mua sắm tại Pigeon Bookstore!<br>
          Chúc quý khách luôn tìm thấy những trang sách đầy cảm hứng.
        </div>

      </body>
    </html>
  `;
}
