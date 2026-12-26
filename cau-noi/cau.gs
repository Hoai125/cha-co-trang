/**
 * Cầu nối app Chả Cô Trang <-> SePay (chạy trên Google Apps Script).
 * App hỏi: ?ma=CT123456&tien=160000  ->  {tt:'du'|'thieu'|'cho'|'loi', nhan: số tiền đã nhận}
 * KHÔNG dán khóa API vào file này. Lưu khóa ở: Cài đặt dự án > Thuộc tính tập lệnh,
 * tên SEPAY_TOKEN. Chỉ trả về số tiền của đúng mã đơn được hỏi, không lộ giao dịch khác.
 */
function doGet(e) {
  var kq;
  try { kq = kiemTra_(e.parameter.ma, Number(e.parameter.tien)); }
  catch (err) { console.error(err); kq = { tt: 'loi', nhan: 0 }; }
  return ContentService.createTextOutput(JSON.stringify(kq)).setMimeType(ContentService.MimeType.JSON);
}

function kiemTra_(ma, tien) {
  if (!/^CT\d{8}$/.test(ma || '') || !(tien > 0)) return { tt: 'loi', nhan: 0 };
  var nhan = 0;
  layGiaoDich_().forEach(function (g) { if (g.nd.indexOf(ma) >= 0) nhan += g.tien; });
  return { tt: nhan >= tien ? 'du' : nhan > 0 ? 'thieu' : 'cho', nhan: nhan };
}

/** Tiền vào trong 60 phút gần nhất, nhớ tạm 3 giây để không gọi SePay quá nhiều. */
function layGiaoDich_() {
  var nho = CacheService.getScriptCache(), cu = nho.get('gd');
  if (cu) return JSON.parse(cu);
  var khoa = PropertiesService.getScriptProperties().getProperty('SEPAY_TOKEN');
  if (!khoa) throw new Error('Chưa có SEPAY_TOKEN');
  var tu = Utilities.formatDate(new Date(Date.now() - 3600000), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss');
  var r = UrlFetchApp.fetch('https://userapi.sepay.vn/v2/transactions?per_page=100&transaction_date_from=' + encodeURIComponent(tu),
    { headers: { Authorization: 'Bearer ' + khoa }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('SePay trả về ' + r.getResponseCode());
  var ds = (JSON.parse(r.getContentText()).data || []).filter(function (x) { return Number(x.amount_in) > 0; }).map(function (x) {
    return { nd: String(x.transaction_content || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), tien: Number(x.amount_in) };
  });
  nho.put('gd', JSON.stringify(ds), 3);
  return ds;
}

/** Bấm Chạy hàm này một lần để cấp quyền và thử khóa. */
function thuKetNoi() { console.log('Kết nối được. Số khoản tiền vào trong 60 phút: ' + layGiaoDich_().length); }
