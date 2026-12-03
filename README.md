# CVA STUDY – triển khai độc lập

Cấu trúc: `index.html` (toàn bộ giao diện + chức năng), `api/ai.js` (máy chủ trung gian gọi AI), `package.json`.

## Triển khai lên Vercel (miễn phí)
1. Tạo tài khoản tại vercel.com.
2. Đưa thư mục này lên GitHub (hoặc dùng Vercel CLI: `npm i -g vercel` rồi `vercel --prod` trong thư mục này).
3. Vercel > Add New > Project > chọn repo > Deploy.
4. Settings > Environment Variables: thêm `GEMINI_API_KEY` (tạo tại https://aistudio.google.com/app/apikey). Tùy chọn: `GEMINI_MODEL`.
5. Deployments > Redeploy để áp dụng biến môi trường.
6. Settings > Deployment Protection: tắt bảo vệ cho Production nếu muốn ai cũng mở được.
7. Mở link `https://<ten-du-an>.vercel.app` bằng cửa sổ ẩn danh để kiểm tra.

## Chuyển dữ liệu cũ
Dữ liệu lưu trong trình duyệt theo từng địa chỉ web, nên không tự chuyển sang địa chỉ mới.
Ở bản cũ: Tích hợp > Xuất dữ liệu > sao chép. Ở bản mới: đăng ký/đăng nhập > Tích hợp > dán > Nhập dữ liệu.

## Lưu ý
- Không có `GEMINI_API_KEY` thì các nút AI báo "AI chưa khả dụng", phần còn lại vẫn chạy.
- `/api/ai` công khai nên người lạ có thể gọi và tốn tiền API của bạn: đặt giới hạn sử dụng tại Google AI Studio/Google Cloud và bật Vercel Firewall/rate limit.
- Tài khoản và dữ liệu vẫn lưu cục bộ trong trình duyệt; muốn dùng chung cả trường cần Supabase.

## Bật đăng nhập Google qua Supabase
1. supabase.com > New project. Vào Project Settings > API, chép Project URL và anon key vào `config.js`, rồi triển khai lại.
2. Google Cloud Console (console.cloud.google.com): tạo project > APIs & Services > OAuth consent screen (External) > Credentials > Create OAuth client ID, loại Web application.
   - Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
   - Chép Client ID và Client Secret.
3. Supabase > Authentication > Providers > Google: bật, dán Client ID và Secret, Save.
4. Supabase > Authentication > URL Configuration: Site URL = link web của bạn (https://<ten>.vercel.app), thêm cùng link vào Redirect URLs.
5. Mở web, bấm "Tiếp tục với Google" để thử.

Lưu ý: đăng nhập Google chỉ xác thực danh tính. Người mới vào bằng Google mặc định là Học sinh; dữ liệu học tập vẫn lưu trong trình duyệt.

## Kiểm tra nhanh sau khi triển khai
- Mở `https://<ten>.vercel.app/api/ai` : phải thấy `{"ok":true,"configured":true}`. Nếu 404: chưa đưa thư mục `api/` lên. Nếu `configured:false`: chưa đặt `GEMINI_API_KEY` (đặt xong phải Redeploy).
- Khi AI lỗi, thông báo trên web sẽ nói rõ nguyên nhân. Flashcard, trắc nghiệm, mindmap, bài tập và kế hoạch vẫn tạo được từ nội dung dán vào mà không cần AI.
- Đọc ảnh thời khóa biểu cần AI; nếu chưa có, dùng ô "Nhập nhanh bằng văn bản".

 
## Cấu hình Google Sign-In
- Trong config.js, thay SUPABASE_URL bằng Project URL thật dạng https://<project-ref>.supabase.co và SUPABASE_ANON_KEY bằng publishable/anon key của đúng project. Không dùng URL mẫu https://supabase.co.
- Bật Google tại Supabase Authentication > Sign In / Providers > Google và khai báo OAuth Client ID/Secret ở Supabase.
- Trong Supabase URL Configuration, đặt Site URL là https://cvastudy.vercel.app và thêm URL này vào Redirect URLs.
- Đăng nhập Google không thể hoàn tất chỉ bằng sửa mã nguồn nếu chưa có cấu hình OAuth hợp lệ trong Supabase và Google Cloud.
