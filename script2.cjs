const fs = require('fs');
const path = require('path');

const filePath = path.join('d:', 'Information Technology', 'Personal-Project', 'pmo-wave75-driver', 'src', 'pages', 'Keymap', 'KeymapPage.tsx');
let content = fs.readFileSync(filePath, 'utf8');

const replacements = {
    'Chuyển sang tab <strong>Manage FN Shortcuts</strong> ở đầu trang. Tìm tổ hợp muốn đổi (ví dụ FN + F1) rồi chọn tính năng mới (ví dụ Caps Lock). System sẽ nạp trực tiếp vào phím.': 'Switch to the <strong>Manage FN Shortcuts</strong> tab. Find the combination to change and select the new feature. It will be mapped directly.',
    'Bật tab <strong>Virtual Keyboard</strong>. Nếu dùng Windows, hãy bấm nút chọn lớp <strong>L3 (Dự phòng/FN)</strong> ở trên đầu. Chọn phím <strong>U</strong> trên bàn phím ảo, sau đó bấm nút <strong>PrtSc</strong> trong bảng mã phím phía dưới để hoàn tất.': 'Open the <strong>Virtual Keyboard</strong> tab. If using Windows, select <strong>L3 (Fallback/FN)</strong>. Select the key on the virtual keyboard, then choose the keycode below.',
    'Danh sách mã phím cơ bản (F-Keys)': 'Basic Keycodes (F-Keys)',
    'Các phím chữ cơ bản': 'Basic Alphanumeric Keys',
    'L3 (Dự phòng/FN)': 'L3 (Fallback/FN)'
};

for (const [key, value] of Object.entries(replacements)) {
    content = content.replaceAll(key, value);
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('KeymapPage.tsx updated again');
