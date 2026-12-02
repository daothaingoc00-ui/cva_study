# CVA STUDY – triển khai độc lập

Cấu trúc: `index.html` (toàn bộ giao diện + chức năng), `api/ai.js` (máy chủ trung gian gọi AI), `package.json`.

## Triển khai lên Vercel (miễn phí)
1. Tạo tài khoản tại vercel.com.
2. Đưa thư mục này lên GitHub (hoặc dùng Vercel CLI: `npm i -g vercel` rồi `vercel --prod` trong thư mục này).
3. Vercel > Add New > Project > chọn repo > Deploy.
4. Settings > Environment Variables: thêm `ANTHROPIC_API_KEY` (lấy tại console.anthropic.com). Tùy chọn: `ANTHROPIC_MODEL`.
5. Deployments > Redeploy để áp dụng biến môi trường.
6. Settings > Deployment Protection: tắt bảo vệ cho Production nếu muốn ai cũng mở được.
7. Mở link `https://<ten-du-an>.vercel.app` bằng cửa sổ ẩn danh để kiểm tra.

## Chuyển dữ liệu cũ
Dữ liệu lưu trong trình duyệt theo từng địa chỉ web, nên không tự chuyển sang địa chỉ mới.
Ở bản cũ: Tích hợp > Xuất dữ liệu > sao chép. Ở bản mới: đăng ký/đăng nhập > Tích hợp > dán > Nhập dữ liệu.

## Lưu ý
- Không có `ANTHROPIC_API_KEY` thì các nút AI báo "AI chưa khả dụng", phần còn lại vẫn chạy.
- `/api/ai` công khai nên người lạ có thể gọi và tốn tiền API của bạn: đặt giới hạn chi tiêu trong Anthropic Console và bật Vercel Firewall/rate limit.
- Tài khoản và dữ liệu vẫn lưu cục bộ trong trình duyệt; muốn dùng chung cả trường cần Supabase.
