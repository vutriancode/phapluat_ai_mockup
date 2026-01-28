# Chi tiet ve du an

# Quản lý kịch bản pháp luật (Admin Panel)

## Cấu trúc thư mục /admin

- `index.html` — Entry point, loads layout and scripts
- `layout.html` — Sidebar (service selection) + main content area
- `steps.html` — Main UI for editing steps/questions/scripts
- `app.js` — Main logic: dynamic loading, UI, event handlers
- `data.js` — serviceSteps data (hierarchical flow)
- `components.js` — Reusable UI components (modals, dialogs, fields)
- `styles.css` — Custom styles (modals, transitions)

## Cách hoạt động
- `index.html` loads `layout.html` into #layoutRoot, then loads `steps.html` into #mainContent
- All JS is loaded globally, data is accessible via `window.serviceSteps`
- UI logic is modularized in `app.js`, components in `components.js`

## Mở rộng
- Thêm dịch vụ: Sửa `layout.html` (sidebar) và `data.js`
- Thêm UI: Sửa `steps.html` hoặc tạo component mới trong `components.js`
- Thêm logic: Sửa hoặc mở rộng `app.js`

---

# Admin Panel Structure
- Modular, maintainable, easy to extend
- Vietnamese-first UI, Tailwind CSS, FontAwesome
- All logic/data separated for clarity
