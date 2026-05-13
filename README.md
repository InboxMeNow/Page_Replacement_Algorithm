# Page Replacement Algorithm

Ứng dụng web mô phỏng các thuật toán thay thế trang trong môn Nguyên lý hệ điều hành. Người dùng nhập chuỗi tham chiếu trang và số frame, sau đó chương trình hiển thị từng bước trạng thái frame, số page fault, page hit và tỉ lệ fault.

## Demo

### Chọn thuật toán và nhập dữ liệu

![Màn hình nhập dữ liệu mô phỏng](demo/image.png)

### Kết quả mô phỏng

![Bảng kết quả mô phỏng](demo/image%20copy.png)

## Chức năng chính

- Chọn một trong ba thuật toán: FIFO, LRU hoặc Second Chance.
- Nhập chuỗi số hiệu trang, hỗ trợ phân tách bằng dấu phẩy, dấu chấm phẩy hoặc khoảng trắng.
- Nhập số lượng frame cần mô phỏng.
- Hiển thị tổng số page fault, page hit và tỉ lệ page fault.
- Trực quan hóa trạng thái từng frame sau mỗi lần tham chiếu trang.
- Đánh dấu trạng thái `F` cho page fault và `H` cho page hit.

## Thuật toán hỗ trợ

### FIFO

FIFO (First In First Out) thay thế trang được nạp vào bộ nhớ sớm nhất. Nếu trang cần truy cập chưa có trong frame và frame đã đầy, trang cũ nhất sẽ bị thay bằng trang mới.

### LRU

LRU (Least Recently Used) thay thế trang lâu nhất chưa được sử dụng. Mỗi trang trong frame được theo dõi bằng timer; trang có timer lớn nhất sẽ bị thay thế khi xảy ra page fault và không còn frame trống.

### Second Chance

Second Chance sử dụng `ref bit` để cho trang một cơ hội thứ hai trước khi bị thay thế. Khi con trỏ gặp trang có `ref bit = 1`, bit này được đặt lại thành `0` và con trỏ chuyển sang frame tiếp theo. Trang có `ref bit = 0` sẽ được chọn để thay thế.

## Cách chạy

Vì dự án chỉ dùng HTML, CSS và JavaScript thuần, có thể chạy trực tiếp bằng trình duyệt:

1. Clone repository:

```bash
git clone https://github.com/InboxMeNow/Page_Replacement_Algorithm.git
```

2. Mở thư mục dự án:

```bash
cd Page_Replacement_Algorithm
```

3. Mở file `index.html` trong trình duyệt.

Nếu dùng VS Code, có thể mở bằng tiện ích Live Server để tự động reload khi chỉnh sửa.

## Cấu trúc dự án

```text
Page_Replacement_Algorithm/
|-- app.js                 # Điều khiển giao diện và render kết quả mô phỏng
|-- fifo.js                # Xử lý input chung và thuật toán FIFO
|-- lru.js                 # Thuật toán LRU
|-- second-chance.js       # Thuật toán Second Chance
|-- index.html             # Giao diện chính
|-- styles.css             # Định dạng giao diện
`-- demo/
    |-- image.png          # Ảnh demo phần nhập dữ liệu
    `-- image copy.png     # Ảnh demo phần kết quả
```

## Ví dụ input

```text
Chuỗi trang: 3,6,1,2,5,1,2,3,4,5,6,3
Số frame: 3
```

Với ví dụ trong ảnh demo, chương trình hiển thị:

- Page fault: 8
- Page hit: 4
- Tỉ lệ fault: 67%

## Công nghệ sử dụng

- HTML
- CSS
- JavaScript
