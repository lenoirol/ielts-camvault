# IELTS CamVault

Sổ tay web cá nhân lưu trữ và ôn tập **từ vựng, collocation, cặp paraphrase và câu ngữ cảnh** trích từ bộ đề **Cambridge IELTS** (mặc định nạp sẵn dữ liệu mẫu từ *Cambridge IELTS 21*), thiết kế theo phong cách **Warm Editorial Minimalism** (lấy cảm hứng từ Readwise Reader, Mochi Cards & Things 3), hỗ trợ **Mobile PWA Offline** và âm thanh chạm êm nhẹ (**Web Audio API**).

## Tính năng chính

- **Dashboard & Thư viện (Library):** Thống kê tổng thẻ, thẻ đến hạn SRS hôm nay, ngăn riêng **Writing Bank 7.0+** (Task 2), tìm kiếm nhanh và lọc đa điều kiện (Sách, Test, Kỹ năng, Chủ đề, Cấp độ SRS).
- **Passage Reader (Bôi đen để tạo thẻ):** Dán bài Reading / Audioscript từ PDF Cambridge (kèm công cụ **Dọn dòng gãy PDF**), bôi đen bất kỳ cụm từ nào để tự động trích nguyên câu gốc chứa cụm từ đó và đóng dấu lưu thẻ.
- **Ôn tập chủ động (Cloze Test & Leitner SRS 5 cấp):** Tự động ẩn cụm từ thành `_______` trong câu ngữ cảnh gốc, hỗ trợ gõ đáp án, gợi ý nghĩa/paraphrase, luyện đặt câu **Active Practice** và giãn lịch ôn tự động (`1 → 3 → 7 → 14 → 30 ngày`).
- **Mini-game Paraphrase Match:** Nối nhanh 5 cặp cụm từ gốc và paraphrase tương đương trên bố cục 2 cột tối ưu cho cả máy tính và điện thoại.
- **Phát âm & Âm thanh cơ học:** Đọc riêng cụm từ hoặc cả câu bằng **Web Speech API** (`UK en-GB` / `US en-US`) + bộ tổng hợp âm thanh phím cơ, bút dạ quang, đóng dấu bằng **Web Audio API**.
- **Local-first & JSON Backup:** Lưu trữ tức thì trên `localStorage` qua tầng `IVocabRepository` tách biệt (sẵn sàng nâng cấp lên Supabase), hỗ trợ **Export JSON** và **Import JSON** (*Merge* / *Replace*).

## Chạy dự án ở máy cá nhân

```bash
npm install
npm run dev
```

Build bản production:

```bash
npm run build
```
