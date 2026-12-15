# Chunking Practice

Web app chạy local để luyện chunking tiếng Anh. Không cần cài đặt.

## Dùng trên iPhone (hoặc bất kỳ máy nào)

Mở **https://aunguyen.github.io/chunking/** bằng Safari → nút **Chia sẻ** → **Thêm vào MH chính** để có biểu tượng app.

- Không nghe thấy giọng đọc? Kiểm tra nút gạt im lặng và âm lượng.

## Giọng đọc AI (Kokoro)

App đọc tiếng Anh bằng **Kokoro** — giọng AI mã nguồn mở, miễn phí, nhấn nhá tự nhiên như người thật. Đổi giọng: menu **⋯** ở phần Dịch → **Giọng đọc** (hoặc **Tuỳ chỉnh** ở phần Nghe). Có 5 giọng: **Heart** (mặc định, nữ Mỹ), Bella, Emma (giọng Anh), Michael, Puck — bấm ▶ để nghe thử. Chọn **Giọng của máy** nếu muốn dùng giọng có sẵn của iPhone / máy tính.

- **Máy tính tạo giọng**: lần đầu tải mô hình (~330 MB nếu máy có GPU, ~90 MB nếu không — lưu lại trong trình duyệt, lần sau không tải nữa), rồi tự tạo âm thanh chạy nền cho mọi câu (cụm, đáp án, câu nghe, câu gợi ý), ưu tiên cụm đang mở. Mỗi câu thành một file MP3 nhỏ (~20 KB), lưu trong máy và trên tài khoản.
- **iPhone chỉ tải về** các file đó (nhẹ, không chạy mô hình). Câu chưa có giọng AI (vd. cụm vừa thêm trên iPhone) → tạm đọc bằng giọng của máy; mở app trên máy tính là được tạo bù.
- Sửa câu → câu mới tự được tạo lại. Đổi giọng → máy tính tạo lại toàn bộ (chạy nền).
- Công tắc **Tạo giọng trên máy này** trong bảng Giọng đọc: mặc định bật trên máy tính, tắt trên điện thoại (bật được nhưng nặng, chậm, tốn pin).
- Mất mạng: dùng âm thanh đã lưu trong máy.
- Mã nguồn: `js/tts.js` (tạo / lưu / tải), `js/kokoro-worker.js` (chạy mô hình), `js/speech.js` (phát).

**Cần một lần: cho phép lưu giọng lên tài khoản.** Firebase Console → Firestore Database → **Rules** → thay toàn bộ bằng đoạn dưới rồi bấm **Publish** (quy tắc cũ chỉ cho ghi vào `users/{uid}`, đoạn mới cho thêm các thư mục con như `users/{uid}/tts`, vẫn chỉ chủ tài khoản đọc / ghi được):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

## Tài khoản & đồng bộ (học tiếp trên máy khác)

Bấm **Đăng nhập** ở góc trên trang chủ → **Tạo tài khoản** (email + mật khẩu). Từ đó điểm, tiến độ, thời gian học, cụm tự thêm, từ tương đương… tự đồng bộ giữa các máy đăng nhập cùng tài khoản (dùng Firebase của Google, gói miễn phí).

- Lần đầu tạo tài khoản: dữ liệu đang có trên máy đó được đưa lên tài khoản. Máy đăng nhập sau sẽ nhận dữ liệu của tài khoản (thời gian học và chuỗi ngày thì được cộng gộp).
- Vẫn học được khi mất mạng; có mạng lại app tự đồng bộ. Chấm cạnh tên tài khoản: xanh = đã đồng bộ, cam = đang gửi, đỏ = lỗi (tự thử lại).
- **Đăng xuất** xoá dữ liệu trên máy đó (dữ liệu vẫn nằm trong tài khoản). Quên mật khẩu: bấm **Quên mật khẩu?** để nhận email đặt lại.
- **Khôi phục từ file** khi đang đăng nhập sẽ thay dữ liệu của cả tài khoản bằng dữ liệu trong file.
- Mã nguồn đồng bộ: `js/sync.js`. Dữ liệu nằm ở Firestore `users/{uid}` — chỉ chủ tài khoản đọc / ghi được.

## Mở app

**Cách 1 — nhanh nhất:** mở thẳng file `index.html` bằng Chrome / Safari / Edge (double-click).

**Cách 2 — qua local server** (nên dùng nếu cách 1 bị lỗi giọng đọc):

```bash
cd ~/VibeCoding/CHUNKING && python3 -m http.server 8765
```

Rồi mở http://localhost:8765

> Font **Be Vietnam Pro** tải từ Google Fonts khi có mạng; không có mạng thì app tự dùng font hệ thống, mọi thứ vẫn chạy bình thường.

## Bộ chủ đề

Mỗi chủ đề là một **bộ** riêng, không trộn với nhau. Bấm tên bộ ở **góc trên bên trái** trang chủ (vd. **📚 Chunking ▾**) để đổi bộ:

- **📚 Chunking**: các cụm bạn đang học (cụm trong `data/chunks.js` + cụm tự thêm).
- **👶 Nói chuyện với con**: 10 cụm Mommy nói với bé hằng ngày (It's time for…, Let's…, Do you want… or…?, Be careful…, Good job…).
- **💼 Công việc & phỏng vấn**: 12 cụm cho phỏng vấn Trưởng phòng Hành chính – Nhân sự (be responsible for…, years of experience in…, one of my strengths is…, which helped…, There was a time when…).
- **＋ Tạo bộ mới**: đặt tên + chọn biểu tượng. Bộ tự tạo có thể **đổi tên** hoặc **xoá** (cụm trong bộ chuyển về 📚 Chunking, không mất điểm).

Chọn bộ nào thì trang chủ (thẻ Học tiếp, bộ lọc, ô tìm, danh sách) chỉ hiện bộ đó; máy nhớ bộ đang chọn. **Thêm cụm** khi đang ở bộ nào thì cụm vào bộ đó (đổi được ở ô **Thêm vào bộ**; ô Chủ đề câu tự điền theo bộ). Chuyển một cụm sang bộ khác: nút **⋯** trên thẻ cụm → **Chuyển sang bộ khác**, hoặc ô **Bộ** khi sửa cụm. Luyện tập, lịch ôn, **mục tiêu ngày và chuỗi ngày tính chung** cho mọi bộ.

## Trang chủ

- Giao diện vui tươi: nút to nổi khối, thẻ viền dày, font **Nunito**; tự đổi theo chế độ sáng / tối của máy.
- Hàng trên cùng: **chuỗi ngày** (ngọn lửa), **mục tiêu hôm nay** (vd. 3/5) và nút tài khoản.
- **Mục tiêu hôm nay** = số cụm đạt **100/100** phần Dịch trong ngày (mặc định 5; mỗi cụm tính 1 lần / ngày, kể cả lần ôn lại). Mỗi cụm đạt tô xanh 1 ô. Đổi số cụm ở trang **Tổng kết**.
- Thẻ **Đang học dở**: cụm vừa luyện (hoặc cụm đầu tiên chưa xong) với nút **LUYỆN TIẾP**.
- Mỗi cụm chỉ còn thanh **Dịch** (phần Nghe vẫn có trong cụm, để nghe lại lúc làm việc).
- Lọc theo trạng thái: **Chưa học / Đang luyện / Thành thạo** (thành thạo = thanh **Dịch** xong 100%; có câu đến hạn ôn thì tạm về Đang luyện), tìm kiếm cụm.
- Thanh điều hướng dưới: **Học · Tổng kết · Thêm cụm · Tương đương**.
- Cụm đã **dịch xong 100%** được xếp xuống cuối danh sách, dưới dòng "Đã dịch xong · N cụm". Khi có câu đến hạn ôn, cụm tự quay lên trên.

## Phần 1 · Dịch Việt → Anh

- **Mỗi màn một câu**: trên cùng là nút ✕ (về trang chủ), thanh tiến độ dày + “3/10 ▾” và nút **⋯**; dưới là nhãn B1/B2, câu tiếng Việt, chip **Dùng cụm …** và ô gõ to; nút **GỢI Ý / KIỂM TRA** cố định ở đáy màn hình.
- Bấm **thanh tiến độ** → danh sách các câu (đã đúng ✓ / đang nghỉ đến ngày nào / làm mấy lần mới đúng / đang làm / chưa tới 🔒 / Ôn lại); bấm câu đã làm để **xem lại** đáp án.
- Nút **⋯**: tên cụm + nghĩa, **Nghe & nhắc lại**, **Gợi ý & nhắc lại**, **Nghe phát âm cụm**, **Sửa cụm**, **Làm lại cả bài** (có hỏi lại).
- Trong lúc gõ, dòng nhỏ dưới ô nhập báo **đã có / chưa thấy cụm chunk**.
- **Enter** (hoặc nút to **KIỂM TRA**) → chấm điểm: khung **xanh “Tuyệt vời!”** khi đúng 10/10, khung **đỏ “Chưa đúng”** khi sai, và **dừng lại ở câu đó**; **Enter lần nữa** (hoặc nút **TIẾP TỤC**) mới sang câu tiếp. Câu cuối thì nút là **XEM KẾT QUẢ** — màn kết quả có vòng điểm, 3 ô Điểm / Đúng ngay / Thời gian, ngày ôn lại và thanh mục tiêu hôm nay. Màn kết quả có nút **Về trang chủ**: tự cuộn tới (và nháy viền) cụm đầu tiên chưa xong phần Dịch. Đạt **100/100** thì chỉ cần bấm **Enter** (đợi khoảng nửa giây sau khi màn kết quả hiện ra).
- **Tự đọc câu đúng** (công tắc cạnh “Luyện đến khi đúng”, mặc định bật): mỗi lần Enter chấm câu — đúng hay sai — app đọc **câu đáp án đúng** (dòng “Sửa lại”) 1 lần, theo tốc độ / giọng đọc của Phần 2, để luyện nghe luôn. Không tính vào thanh Nghe.
- **Luyện đến khi đúng** (công tắc đầu phần Dịch, mặc định bật): câu chưa được 10/10 thì ở lại — khung đỏ hiện phần sửa lỗi, bấm **GÕ LẠI** (hoặc Enter) để gõ lại từ đầu; cần xem lại thì bấm nút **ĐÁP ÁN**. Gõ lại đến khi đúng 100% mới sang câu tiếp; không nhảy tới câu chưa làm được.
  Mỗi câu ghi “Lần 1: 7/10 → Lần 3: 10/10”; tổng điểm tính theo **lần làm đầu tiên**, màn kết quả có thêm số câu đúng ngay lần đầu và số lần làm lại. Chế độ này không có nút “Câu của mình cũng đúng ý” — câu đúng mà app chưa nhận ra thì dùng **Từ tương đương**. Tắt công tắc để quay về cách cũ.
- Phần sửa lỗi hiện 2 dòng:
  - **Bạn viết**: chỗ sai / thừa **in đậm đỏ**, chỗ thiếu từ hiện `__` đỏ.
  - **Sửa lại**: câu đúng gần nhất, chữ được sửa / thêm **in đậm đỏ**.
  - Kèm "Cách khác" (các đáp án khác) và nút 🔊 nghe.
- **Gợi ý tăng dần** (nút trái ở đáy, thay cho “Xem đáp án” cũ): bấm lần 1 → **khung câu** (cụm chunk + từ nhỏ hiện sẵn, từ chính là `____`); lần 2 → **chữ cái đầu** (`r_________`); lần 3 → **cả đáp án** kèm nút 🔊. Xem rồi gõ lại câu.
- **Bậc thang cho câu khó** — câu dài được chia sẵn thành 2–4 mảnh ý:
  - **Bước 1 · Học từng mảnh**: mỗi mảnh hiện tiếng Việt → tiếng Anh (app đọc mảnh đó), bạn **gõ lại** mảnh; gõ khớp là tự sang mảnh sau. Enter khi chưa khớp → báo “Đúng 5/8 chữ — chữ … chưa khớp”.
  - **Bước 2 · Ghép cả câu**: chạm các thẻ chữ đã xáo trộn theo đúng thứ tự (cụm chunk là 1 thẻ vàng; chạm thẻ đã xếp để bỏ ra, Backspace bỏ thẻ cuối). Xếp sai thì giữ phần đầu đúng, trả phần sai về; xếp đúng → chấm 10/10.
  - **Tự bật** với câu **B2 lần đầu gặp**; **mọi câu của mọi cụm** (cả ngày ôn lại) đều có nút **Chia nhỏ câu** cạnh chip cụm. Nút **TỰ DỊCH** / **GÕ CẢ CÂU** ở đáy để thoát ra gõ bình thường.
  - Cách chia: mảnh soạn sẵn (`parts`) → app tự chia câu dài theo dấu câu / từ nối (có tiếng Việt từng mảnh) → câu từ 6 chữ cắt ở chỗ có cụm chunk (`Let's / count from one to ten.`) → câu rất ngắn thì Bước 1 là **nhìn & gõ lại cả câu**.
  - Câu dùng bậc thang hoặc gợi ý vẫn được điểm và tính vào mục tiêu, nhưng ghi **“Có trợ giúp”**: không tính “đúng ngay”, **hôm sau quay lại** (không được nghỉ 2+ ngày). Lần ôn sau không tự bật bậc thang — tự gõ cả câu, bí thì bấm Chia nhỏ câu / Gợi ý.
- **Nghỉ & ôn lại:** câu đúng 10/10 **ngay lần đầu** được nghỉ, và mỗi lần ôn lại vẫn đúng ngay thì nghỉ lâu hơn: **2 → 4 → 8 → 15 → 30 ngày** — hiện mờ với nhãn “Nghỉ đến T7, 10/10 · lần 2”, app bỏ qua (vẫn bấm xem lại được). Câu phải làm lại mới đúng thì **hôm sau** quay lại, rồi lần nghỉ sau ngắn hơn 1 bậc. Đến hạn, câu trở lại như mới với nhãn **Ôn lại**; trang chủ báo “N câu đến hạn ôn”, cụm mà mọi câu đang nghỉ thì hiện “Đã thuộc — ôn lại …”.
- Muốn sửa câu cũ → bấm vào câu đó, sửa, Enter để chấm lại.
- Xong 10 câu → **màn kết quả**: tổng điểm /100, điểm B1 / B2, số câu dùng đúng cụm, kỷ lục; nút **Làm lại các câu chưa tốt** (dưới 8 điểm) và **Sang phần Nghe**.

### Cách chấm (thang 10 / câu)

- **Dùng đúng cụm chunk: 4 điểm.** App tự nhận các dạng chia (feel → feels / felt / feeling, get → got / getting…). Không dùng cụm thì tối đa 4 điểm.
- **Giống đáp án gần nhất: 6 điểm.** So từng từ, bỏ qua viết hoa, dấu câu, viết tắt (don't = do not), chính tả Anh–Mỹ (centre = center). Gõ sai 1 ký tự chỉ bị trừ nhẹ.
- Máy chấm theo đáp án mẫu nên có thể chưa nhận ra câu đúng nhưng diễn đạt khác → bấm **"Câu của mình cũng đúng ý"** để tự tính 10/10.
- **Từ tương đương** (link ở cuối trang chủ, hoặc "Thêm từ tương đương" trong phần sửa lỗi):
  - **Bộ có sẵn** do Claude soạn và cập nhật theo chủ đề, bật / tắt từng chủ đề. Hiện có: *Cụm đi với will* (I'll = ill, we'll = well, won't = wont…).
  - **Danh sách của bạn**: tự khai báo thêm, mỗi dòng một nhóm, ví dụ `outside = outdoors`, `kids = children`. Lưu xong, các câu đã chấm tự chấm lại.

## Phần 2 · Nghe & nhắc lại

- Nhịp mỗi câu: **nghe 2 lần** (cách nhau 0,5 giây) → tiếng **“ting”** → **lượt bạn nói = độ dài câu + 2 giây** (có vòng đếm ngược) → câu tiếp.
- Bấm các chip hoặc **Tuỳ chỉnh** để đổi: tốc độ đọc, số lần nghe (1/2/3), lượt nói (câu +1s / +2s / +3s, 1,5× / 2× câu), số vòng mỗi câu, hiện chữ (luôn hiện / chỉ hiện khi nhắc lại / ẩn), giọng đọc, tiếng “ting”, nghĩa tiếng Việt, lặp cả danh sách.
- Câu nghe xong được đánh dấu ✓; nghe hết danh sách = 1 lượt. Xong 1 lượt thì thanh **Nghe** trên trang chủ giữ **xanh** theo lịch giãn dần **2 → 4 → 8 → 15 → 30 ngày** (mỗi lần nghe lại đúng hạn thì lên 1 bậc; nghe thêm trong lúc đang xanh không tính); hết hạn thì về xám, tính lại từ đầu và hiện nhãn **Đến hạn nghe lại**.
- Phím tắt: `Space` phát / tạm dừng, `←` `→` chuyển câu.
- Giọng đọc: xem mục **Giọng đọc AI (Kokoro)** ở trên. Nếu chọn **Giọng của máy**, app tự ưu tiên giọng Premium / Enhanced; muốn thêm giọng: iPhone *Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói*, Mac *System Settings → Accessibility → Spoken Content → System Voice → Manage Voices*.

### Nghe trên iPhone khi tắt màn hình (Phần 2)

Trình duyệt dừng giọng đọc khi khoá màn hình, nên app tạo sẵn **file bài nghe** (.m4a) theo đúng nhịp trên:

1. (Có cụm thêm trên web?) Bấm **Tải file sao lưu** ở cuối trang chủ trước.
2. Bấm đúp file **`Tao-bai-nghe.command`** trong thư mục app. Mất khoảng 10 giây mỗi cụm; xong sẽ tự mở thư mục `audio/`
   (mỗi cụm 1 file + file **Tất cả các cụm.m4a**).
3. Chuột phải vào file → **Chia sẻ** → **AirDrop** → iPhone. Trên iPhone mở file trong app **Tệp**, bấm phát rồi khoá màn hình.
   Nếu bị dừng khi khoá, dùng app **VLC** (miễn phí).

Muốn đổi giọng / tốc độ / nhịp trong file: sửa phần `CONFIG` ở đầu file `tools/tao-bai-nghe.js` (hoặc nhờ Claude), rồi chạy lại bước 2.
Lần đầu bấm đúp, nếu macOS hỏi thì chọn **Mở**.

## Phần 3 · Gợi ý & nhắc lại

- Mỗi câu: nghe **đủ câu** → nghỉ 0,5 giây → nghe **gợi ý** (phần đầu câu + 1 chữ của phần sau) → “ting” → bạn nói lại **cả câu** (lượt nói = độ dài câu đầy đủ + 2 giây). Giúp nhớ câu dài.
- App tự cắt câu ở chỗ ngắt tự nhiên gần giữa câu (dấu phẩy, từ nối như *because, when, so that, without…*), không cắt ngang cụm chunk. Nhiều câu sẽ dừng ngay ở chữ đầu của cụm — bạn phải tự nhớ ra phần còn lại.
- Lúc gợi ý và lúc tới lượt nói, phần bị che được làm mờ (bấm vào để xem). Danh sách câu bên dưới: phần chữ nhạt là phần bị che.
- Dùng chung cài đặt với Phần 2 (tốc độ, lượt nói, số vòng, “ting”, giọng đọc); tiến độ tính riêng.

## Lưu cụm mới gặp trong lúc luyện

Gặp một cụm hay trong đáp án, “Cách khác” hay câu nghe → **bôi đen** nó (hoặc bấm đúp vào một từ). Một thanh nhỏ hiện ra:

- **Lưu để thêm sau** — cụm được **in đậm** ở mọi câu có nó và vào danh sách **Cụm mới đang chờ** ở trang chủ (kèm câu gốc). Khi rảnh bấm **Thêm cụm** ở đó.
- **Thêm cụm ngay** — mở trang Thêm cụm, điền sẵn cụm và câu gốc làm ngữ cảnh cho claude.ai.
- Bôi đen trúng cụm đã có → thanh báo “Đã có cụm này” kèm nút mở.
- **⚡ Luyện nhanh** — thêm đoạn vừa bôi đen vào tab Luyện nhanh (xem mục dưới).

## Luyện nhanh

Tab **⚡ Luyện nhanh** nằm cạnh tên bộ ở đầu trang chủ (số màu cam = số cụm đến hạn hôm nay). Dùng chung cho mọi bộ.

- **Thêm cụm:** trong lúc học, **bôi đen** một đoạn tiếng Anh (đáp án, “Cách khác”, câu nghe, mảnh bậc thang) → bấm **⚡ Luyện nhanh** trên thanh nhỏ → gõ **nghĩa tiếng Việt** → Enter / **Lưu**. App tự điền nghĩa khi đoán được (cụm trùng một mảnh bậc thang hoặc cả câu) và lưu kèm câu gốc. Lưu xong vẫn ở lại trang đang học. Hoặc thêm tay ở trang Luyện nhanh (ô Tiếng Việt / Tiếng Anh).
- **Trang Luyện nhanh:** nút **BẮT ĐẦU · N CỤM** (mỗi lượt tối đa 20 cụm đến hạn, xáo trộn), danh sách cụm — bấm để sửa / xoá. Hôm nay ôn xong thì có nút **Ôn sớm**.
- **Màn lật thẻ:** hiện cụm tiếng Việt → gõ tiếng Anh → Enter.
  - Đúng → nháy xanh, app đọc cụm, **tự sang thẻ sau** (gõ tiếp luôn cũng được); 🔥 đếm số thẻ đúng liên tiếp.
  - Sai 1 chữ cái → vẫn tính đúng, hiện cách viết chuẩn, Enter để đi tiếp.
  - Sai → hiện “Bạn viết / Đáp án”, gõ lại cho đúng mới đi tiếp; thẻ đó quay lại cuối lượt 1 lần.
  - **💡 Gợi ý** tăng dần: câu gốc có chỗ trống → chữ cái đầu → đáp án.
  - Chấm dễ: bỏ qua hoa/thường, dấu câu, viết tắt, Anh–Mỹ và **Từ tương đương**.
- **Lịch ôn:** lần đầu gặp thẻ trong lượt mà đúng ngay (không gợi ý) → nghỉ **1 → 3 → 7 → 14 → 30 ngày**; sai hoặc có gợi ý → **mai** ôn lại. Luyện nhanh tính vào chuỗi ngày 🔥, không tính vào mục tiêu “cụm 100/100”.
- **✅ Thành thạo** — trang Luyện nhanh có 2 ngăn **Đang luyện / Thành thạo**:
  - Cất cụm đã thuộc: bấm **✓** ở cuối dòng trong danh sách, hoặc nút **Cất vào Thành thạo** trong hộp Sửa cụm, hoặc bấm ✓ ở phần **“Cất vào Thành thạo?”** cuối mỗi lượt (liệt kê các cụm đúng ngay trong lượt). Có **Hoàn tác** ngay sau khi cất.
  - Cụm đúng ngay **3 lần liên tiếp** có nhãn **“Có thể cất”** — chỉ là gợi ý.
  - Cụm đã cất **không xuất hiện** trong lượt thường và không tính vào số đến hạn. Khi muốn ôn, mở ngăn Thành thạo → **LUYỆN THÀNH THẠO** (tối đa 20 cụm, xáo trộn).
  - Luyện Thành thạo mà sai hoặc dùng gợi ý → cụm **tự về Đang luyện**, ôn lại từ ngày mai; cuối lượt có danh sách “Quên N cụm”.
  - Ngăn Thành thạo: nút **↻** để tự đưa cụm về Đang luyện (đến hạn ngay hôm nay, lịch ôn bắt đầu lại).
  - Bôi đen trúng cụm đã cất → thanh nhỏ báo “Đã có trong Thành thạo”.
- Trên điện thoại, thanh trên chỉ còn 2 tab + tài khoản; 🔥 chuỗi ngày hiện ở thẻ **Mục tiêu hôm nay**.
- Đồng bộ giữa các máy qua tài khoản (gộp theo từng cụm), có trong file sao lưu. Máy tính tạo sẵn giọng AI cho các cụm để iPhone nghe được.

## Tổng kết

Bấm **Tổng kết** ở trang chủ:

- **Hôm nay**: số phút đã học (chia Dịch / Nghe), số câu dịch, điểm trung bình, số câu nghe – nhắc lại.
- Tổng thời gian, số ngày đã học, chuỗi ngày hiện tại và dài nhất — chọn xem **7 ngày / 30 ngày / Tất cả**.
- Biểu đồ thời gian học mỗi ngày (rê chuột vào cột để xem số phút, có nút **Xem dạng bảng**), bảng **theo bộ** (bấm để học bộ đó) và bảng theo từng cụm.
- **Lịch học**: 3 tháng gần nhất, mỗi khung 1 tháng (T2 → CN). Chọn **mục tiêu mỗi ngày** = số cụm đạt 100/100 (1 · 3 · 5 · 8 · 10 · tự nhập); mỗi ô dâng màu từ dưới lên theo số cụm đã đạt, đủ mục tiêu thì **xanh đậm**.
- **Cách tính giờ:** chỉ đếm khi đang ở phần Dịch / Nghe, trang đang hiện trên màn hình, và có thao tác trong 60 giây gần nhất hoặc đang phát audio. Để máy đó đi làm việc khác thì không bị tính.

## Thêm / sửa / xoá cụm ngay trên web

Bấm **Thêm cụm** ở trang chủ — miễn phí, nhờ claude.ai soạn câu:

1. Nhập cụm (nghĩa, chủ đề có thể để trống).
2. Bấm **Copy yêu cầu** → **Mở claude.ai** → dán vào khung chat và gửi.
3. Bấm nút Copy ở góc khối kết quả của Claude → quay lại dán vào ô số 3. App tự kiểm tra (đủ câu chưa, câu nào chưa dùng cụm).
4. **Xem trước & sửa** → **Lưu cụm**.

Hoặc bấm **tự nhập tay cả 10 câu**. Muốn **sửa / xoá** một cụm: bấm nút **⋯** ở góc thẻ cụm trên trang chủ → **Sửa cụm** / **Xoá cụm** (app hỏi lại trước khi xoá). Hoặc mở cụm → biểu tượng ✏️ cạnh tên cụm.

> Cụm thêm / sửa trên web, điểm và thời gian học được lưu **trong trình duyệt**. Thỉnh thoảng bấm **Tải file sao lưu** (cuối trang chủ) để giữ một bản; dùng **Khôi phục từ file** khi cần. Nhớ luôn mở app bằng cùng một trình duyệt.

## Thêm cụm bằng cách sửa file (cách cũ)

Mở file [`data/chunks.js`](data/chunks.js), copy một block có sẵn rồi sửa:

```js
{
  id: "look-forward-to",               // mã duy nhất, không dấu, không khoảng trắng
  chunk: "look forward to ...",        // dùng "..." / "sb" / "sth" cho chỗ trống
  meaning: "mong chờ điều gì",
  structure: "look forward to + V-ing", // tuỳ chọn — hiện thành công thức ở đầu trang
  sentences: [
    { level: "B1", vi: "Tôi rất mong được gặp bạn.",
      en: ["I look forward to meeting you.", "I'm looking forward to seeing you."] },
    // ... đủ 10 câu: 5 B1 + 5 B2
  ],
  // listen: ["Câu nghe riêng 1", { en: "Câu 2", vi: "Nghĩa câu 2" }]   // tuỳ chọn
}
```

Mẹo:
- `en` là **mảng** — càng ghi nhiều cách dịch đúng, chấm càng sát. Đáp án **đầu tiên** được dùng cho phần Nghe.
- `parts` (tuỳ chọn) — các mảnh cho bậc thang: `parts: [["Dù hạn chót rất gấp", "Although the deadline was very tight,"], ["cả nhóm vẫn hoàn thành", "the team still finished"]]`; ghép các mảnh tiếng Anh phải ra đúng đáp án đầu tiên. Bỏ trống thì app tự chia câu dài (≥ 8 chữ) theo dấu phẩy và từ nối (because, when, which, to…). Trên web: **Sửa cụm** → mỗi câu có mục **Chia mảnh cho bậc thang** (mỗi dòng `tiếng Việt = tiếng Anh`); yêu cầu gửi claude.ai cũng xin sẵn phần chia mảnh cho câu B2.
- `structure` tách bằng ` + `. Phần bắt đầu bằng `V`, `N`, `sb`, `sth`… hiện thành ô trống (viền đứt), phần còn lại tô vàng.
- Cụm có chỗ trống ở giữa thì ghi `…` (hoặc `sb` / `sth`) đúng chỗ, ví dụ `One thing I really like about … is`, `get sth done` → app chấp nhận tối đa 10 từ ở chỗ trống. Khi lưu, nếu cụm không khớp đáp án nào, app sẽ hỏi lại.
- Từ sở hữu / đại từ (my, your, her…; me, him, them…) được coi là tương đương, nên `make up one's mind` khớp với `made up her mind`.
- Nếu app nhận diện cụm chưa đúng, thêm trường `match` với regex tự viết, ví dụ `match: ["look(s|ed|ing)? forward to"]`.
- Lưu file rồi tải lại trang (`⌘R`) là thấy.

Tiến độ học lưu trong trình duyệt (localStorage) — mở bằng trình duyệt khác sẽ là tiến độ riêng.

## Cấu trúc thư mục

```
index.html        trang chính
css/styles.css    giao diện (tự đổi theo chế độ sáng/tối của máy)
data/chunks.js    DỮ LIỆU — cụm của bộ 📚 Chunking
data/decks.js     các bộ chủ đề soạn sẵn (👶 Nói chuyện với con, 💼 Công việc & phỏng vấn) + cụm của từng bộ
js/grader.js      chấm điểm + đánh dấu chỗ sai + tự chia câu dài thành mảnh (bậc thang)
js/speech.js      phát giọng đọc (file giọng AI hoặc Web Speech API)
js/tts.js         giọng AI Kokoro: tạo / lưu (IndexedDB + tài khoản) / tải âm thanh từng câu
js/kokoro-worker.js chạy mô hình Kokoro trong worker (tự lưu file mô hình vào IndexedDB)
js/sync.js        đăng nhập + đồng bộ tài khoản (Firebase)
js/app.js         trang chủ, phần Dịch, phần Nghe, Tổng kết, Thêm / sửa cụm, sao lưu
Tao-bai-nghe.command  bấm đúp để tạo file bài nghe cho iPhone
tools/tao-bai-nghe.js script tạo bài nghe (giọng macOS + afconvert)
audio/            file bài nghe (.m4a) + audio/index.js (tạo tự động)
```
