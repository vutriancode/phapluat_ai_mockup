// --- COMPONENTS LIBRARY ---

// Modal wrapper
function showModal(contentHtml, options = {}) {
    let modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-lg shadow-lg p-6 max-w-lg w-full relative animate-fadeIn">
            <button class="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl font-bold close-modal">&times;</button>
            ${contentHtml}
        </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('.close-modal').onclick = () => modal.remove();
    if (options.onClose) {
        modal.querySelector('.close-modal').onclick = () => {
            modal.remove();
            options.onClose();
        };
    }
    return modal;
}

// Confirmation dialog
function showConfirmDialog(message, onConfirm, onCancel) {
    const html = `
        <div class="text-center">
            <div class="mb-4 text-lg">${message}</div>
            <div class="flex justify-center gap-4">
                <button class="px-4 py-2 bg-blue-600 text-white rounded confirm-btn">Đồng ý</button>
                <button class="px-4 py-2 bg-gray-300 text-gray-700 rounded cancel-btn">Huỷ</button>
            </div>
        </div>
    `;
    const modal = showModal(html);
    modal.querySelector('.confirm-btn').onclick = () => {
        modal.remove();
        if (onConfirm) onConfirm();
    };
    modal.querySelector('.cancel-btn').onclick = () => {
        modal.remove();
        if (onCancel) onCancel();
    };
}

// Dynamic input field
function createInputField({label, value = '', placeholder = '', type = 'text', id = '', className = ''}) {
    return `
        <label class="block mb-2 text-sm font-medium text-gray-700">${label}</label>
        <input type="${type}" id="${id}" class="${className} w-full px-3 py-2 border rounded focus:outline-none focus:ring" value="${value}" placeholder="${placeholder}">
    `;
}

// Dynamic textarea
function createTextareaField({label, value = '', placeholder = '', id = '', className = ''}) {
    return `
        <label class="block mb-2 text-sm font-medium text-gray-700">${label}</label>
        <textarea id="${id}" class="${className} w-full px-3 py-2 border rounded focus:outline-none focus:ring" placeholder="${placeholder}">${value}</textarea>
    `;
}

// Export for global use
window.showModal = showModal;
window.showConfirmDialog = showConfirmDialog;
window.createInputField = createInputField;
window.createTextareaField = createTextareaField;
