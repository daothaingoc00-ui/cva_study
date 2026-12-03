# CVA STUDY – Tổng hợp những gì đã hoàn thành

## Chức năng
Đăng ký/đăng nhập (email, Google qua Supabase), vai trò Học sinh/Giáo viên, Dashboard, thời khóa biểu (có ảnh + nhập nhanh bằng văn bản + AI đọc ảnh), lịch kiểm tra, bài tập (trắc nghiệm chọn đáp án, điền khuyết, tự luận; tự chấm; nộp lại; tự soạn câu hỏi), kho tài liệu (mở, tải xuống, chia sẻ, sao chép nội dung), trợ lý AI, flashcard (lặp lại ngắt quãng), trắc nghiệm theo môn/khối/mức độ, mindmap (SVG, tải ảnh), kế hoạch ôn tập + gia sư AI, trang giáo viên, tích hợp liên kết Google/Microsoft, sao lưu dữ liệu, VI/EN.

## Lỗi đã sửa
- Ngày "hôm nay" lệch một ngày theo giờ quốc tế (sai flashcard, bài tập, lịch ôn).
- Nộp lại bài vượt số lần cho phép; tìm tài liệu mất ô nhập; thẻ "Quên" lặp lại ngay.
- Áp dụng kế hoạch ghi đè mục đã hoàn thành; thống kê đọc lịch sử cũ; mindmap AI thừa dấu gạch.
- Kiểm tra email, Enter để đăng nhập, báo lỗi khi tải ảnh sai định dạng.
- Tài liệu không mở/sao chép được: nay lưu tệp thật (IndexedDB).
- Bài tập/đề/flashcard/mindmap/kế hoạch không tạo được khi thiếu AI: nay có chế độ không cần AI.
- Thông báo lỗi AI nêu rõ nguyên nhân (thiếu /api/ai, thiếu API key, key sai).
- Google: kiểm tra trước khi chuyển hướng (thiếu config, key sai, Google chưa bật), tải thư viện dự phòng, hiện lỗi khi quay về.

## Hạn chế còn lại
Dữ liệu lưu trong từng trình duyệt (chưa dùng chung); phân quyền mới là giao diện; đọc ảnh thời khóa biểu và hỏi đáp tự do cần ANTHROPIC_API_KEY; tích hợp Google Drive/OneDrive mới ở mức liên kết.

## Lỗi Google thường gặp
- "Chưa điền config.js": điền SUPABASE_URL và SUPABASE_ANON_KEY rồi triển khai lại.
- "Google chưa bật": Supabase > Authentication > Providers > Google, nhập Client ID/Secret.
- Trang Google báo redirect_uri_mismatch: trong Google Cloud, Authorized redirect URI phải đúng `https://<mã-project>.supabase.co/auth/v1/callback`.
- Quay về nhưng chưa đăng nhập: thêm link web vào Supabase > Authentication > URL Configuration (Site URL và Redirect URLs).
