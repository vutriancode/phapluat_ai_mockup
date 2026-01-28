// Steps Editor - New workflow implementation
// 1. Select service → 2. Create steps → 3. Add questions → 4. Link variables → 5. Generate files

let currentService = null;
let steps = [];
let currentStepIndex = -1;
let editingStepIndex = -1;
let editingQuestionIndex = -1;

// Initialize when steps.html is loaded
function initializeStepsEditor() {
    // Get selected service from sidebar
    const serviceRadios = document.querySelectorAll('input[name="serviceType"]');
    serviceRadios.forEach(radio => {
        if (radio.checked) {
            currentService = radio.value;
            updateServiceDisplay();
        }
        radio.addEventListener('change', () => {
            currentService = radio.value;
            updateServiceDisplay();
            loadServiceSteps();
        });
    });
    
    if (currentService) {
        updateServiceDisplay();
        loadServiceSteps();
    }
}

function updateServiceDisplay() {
    const display = document.getElementById('serviceSelectedDisplay');
    const nameEl = document.getElementById('selectedServiceName');
    
    if (currentService && display && nameEl) {
        const serviceNames = {
            'dansu': '🏛️ Dân sự',
            'hinh-su': '⚖️ Hình sự',
            'hanh-chinh': '🏢 Hành chính'
        };
        nameEl.textContent = serviceNames[currentService] || currentService;
        display.classList.remove('hidden');
    }
}

function changeService() {
    // Just scroll to sidebar service selection
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showNotification('Chọn dịch vụ mới từ sidebar bên trái', 'info');
}

function loadServiceSteps() {
    // Load existing steps from data.js if available
    if (window.serviceSteps && window.serviceSteps[currentService]) {
        // Parse existing data structure if needed
        // For now, start fresh
    }
    renderSteps();
}

// Step Management
function addNewStep() {
    document.getElementById('addStepModal').classList.remove('hidden');
    editingStepIndex = -1;
    // Clear form
    document.getElementById('stepName').value = '';
    document.getElementById('stepDescription').value = '';
    document.getElementById('stepTemplate').value = '';
    
    // Load available templates for current service
    loadTemplateFilesForService();
}

function loadTemplateFilesForService() {
    const select = document.getElementById('stepTemplate');
    if (!select) return;
    
    // Clear existing options except first one
    select.innerHTML = '<option value="">-- Không sử dụng template --</option>';
    
    if (!currentService) return;
    
    // Hardcoded template list based on service (can be dynamic from backend later)
    const templatesByService = {
        'dansu': [
            'don-khieu-nai-mau.docx',
            'don-ly-hon.docx',
            'don-tranh-chap-hop-dong.docx',
            'don-doi-no.docx',
            'don-thua-ke-tai-san.docx'
        ],
        'hinh-su': [
            'don-to-cao.docx',
            'don-khoi-kien-hinh-su.docx',
            'don-khang-cao-ban-an.docx',
            'don-yeu-cau-boi-thuong-thiet-hai.docx'
        ],
        'hanh-chinh': [
            'don-khieu-kien-hanh-chinh.docx',
            'don-yeu-cau-cong-nhan-quyet-dinh.docx',
            'don-khieu-nai-quyet-dinh.docx',
            'don-khoi-kien-quyet-dinh.docx',
            'don-yeu-cau-huy-quyet-dinh.docx'
        ]
    };
    
    const templates = templatesByService[currentService] || [];
    
    templates.forEach(template => {
        const option = document.createElement('option');
        option.value = template;
        option.textContent = template;
        select.appendChild(option);
    });
    
    // If no templates available
    if (templates.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = '(Chưa có template nào)';
        option.disabled = true;
        select.appendChild(option);
    }
    
    // Add change event to load variables when template is selected
    select.removeEventListener('change', onTemplateSelected);
    select.addEventListener('change', onTemplateSelected);
}

// Handle template selection - auto-load variables
function onTemplateSelected(event) {
    const templateFile = event.target.value;
    if (!templateFile || editingStepIndex < 0) return;
    
    // Show loading notification
    showNotification('Đang tải biến từ template...', 'info');
    
    // Load variables from the selected template
    loadTemplateVariables(templateFile);
}

// Extract variables from template file
function loadTemplateVariables(templateFile) {
    // Map of template files to their variables
    const templateVariablesMap = {
        'don-khieu-nai-mau.docx': [
            'hovaten', 'namsinh', 'ngaysinh', 'cmnd', 'diachi_thuongtru',
            'coquan_tiepnhan', 'noidung_khieunai', 'yeucau_giaiquyet',
            'ky_ten', 'ngay_thang_nam'
        ],
        'don-ly-hon.docx': [
            'hovaten_vo', 'hovaten_chong', 'ngaysinh_vo', 'ngaysinh_chong',
            'cmnd_vo', 'cmnd_chong', 'diachi_vo', 'diachi_chong',
            'ngay_ket_hon', 'ly_do_ly_hon', 'tai_san_chung', 'nguoi_nuoi_con',
            'toa_an_tiepnhan'
        ],
        'don-tranh-chap-hop-dong.docx': [
            'hovaten', 'diachi', 'cmnd', 'so_hop_dong', 'ngay_ky_hop_dong',
            'ben_vi_pham', 'noi_dung_vi_pham', 'thiet_hai', 'yeu_cau',
            'chung_cu'
        ],
        'don-doi-no.docx': [
            'hovaten_nguoi_doi', 'cmnd_nguoi_doi', 'diachi_nguoi_doi',
            'hovaten_nguoi_no', 'cmnd_nguoi_no', 'diachi_nguoi_no',
            'so_tien', 'ngay_vay', 'han_tra', 'so_tien_con_lai', 'chung_cu'
        ],
        'don-thua-ke-tai-san.docx': [
            'hovaten_nguoi_yeu_cau', 'cmnd', 'diachi', 'hovaten_nguoi_mat',
            'ngay_mat', 'quan_he', 'tai_san_de_lai', 'nguoi_dong_thua_ke',
            'ly_do_yeu_cau'
        ],
        'don-to-cao.docx': [
            'hovaten', 'ngaysinh', 'cmnd', 'diachi', 'dien_thoai',
            'hovaten_bi_to_cao', 'diachi_bi_to_cao', 'hanh_vi_to_cao',
            'thoi_gian_dia_diem', 'tang_vat', 'nguoi_chung_kien'
        ],
        'don-khoi-kien-hinh-su.docx': [
            'hovaten', 'ngaysinh', 'cmnd', 'diachi', 'hovaten_bi_can',
            'hanh_vi_pham_toi', 'thiet_hai', 'yeu_cau_boi_thuong',
            'chung_cu_khoi_to'
        ],
        'don-khang-cao-ban-an.docx': [
            'hovaten', 'cmnd', 'diachi', 'so_ban_an', 'ngay_ban_an',
            'toa_an_cap', 'noi_dung_khang_cao', 'ly_do_khang_cao',
            'yeu_cau_sua_doi'
        ],
        'don-yeu-cau-boi-thuong-thiet-hai.docx': [
            'hovaten', 'cmnd', 'diachi', 'hovaten_gay_thiet_hai',
            'hanh_vi_gay_thiet_hai', 'thoi_gian_dia_diem', 'mo_ta_thiet_hai',
            'gia_tri_thiet_hai', 'chung_cu'
        ],
        'don-khieu-kien-hanh-chinh.docx': [
            'hovaten', 'cmnd', 'diachi', 'co_quan_ban_hanh', 'so_quyet_dinh',
            'ngay_quyet_dinh', 'noi_dung_quyet_dinh', 'ly_do_khieu_kien',
            'yeu_cau_huy_bo'
        ],
        'don-yeu-cau-cong-nhan-quyet-dinh.docx': [
            'hovaten', 'cmnd', 'diachi', 'co_quan_ban_hanh', 'so_quyet_dinh',
            'ngay_quyet_dinh', 'noi_dung_yeu_cau', 'can_cu_phap_ly'
        ],
        'don-khieu-nai-quyet-dinh.docx': [
            'hovaten', 'cmnd', 'diachi', 'co_quan_cap_duoi', 'so_quyet_dinh',
            'ngay_quyet_dinh', 'noi_dung_khieu_nai', 'yeu_cau_giai_quyet'
        ],
        'don-khoi-kien-quyet-dinh.docx': [
            'hovaten', 'cmnd', 'diachi', 'co_quan_bi_kien', 'so_quyet_dinh',
            'ngay_quyet_dinh', 'ly_do_khoi_kien', 'yeu_cau_toa_an'
        ],
        'don-yeu-cau-huy-quyet-dinh.docx': [
            'hovaten', 'cmnd', 'diachi', 'co_quan_ban_hanh', 'so_quyet_dinh',
            'ngay_quyet_dinh', 'ly_do_huy_bo', 'can_cu_phap_ly'
        ]
    };
    
    const variables = templateVariablesMap[templateFile] || [];
    
    if (variables.length > 0) {
        // Update the variables display
        const variablesList = document.getElementById('detectedVariablesList');
        if (variablesList) {
            variablesList.innerHTML = variables.map(v => `
                <span class="inline-flex items-center gap-1 bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                    <i class="fas fa-tag"></i> {${v}}
                </span>
            `).join('');
        }
        
        showNotification(`Đã phát hiện ${variables.length} biến từ template "${templateFile}"`, 'success');
        
        // Store variables to be added when step is saved
        window.pendingTemplateVariables = variables;
    } else {
        const variablesList = document.getElementById('detectedVariablesList');
        if (variablesList) {
            variablesList.innerHTML = '<span class="text-xs text-gray-500">Không tìm thấy biến trong template</span>';
        }
        showNotification('Template này chưa có biến được định nghĩa', 'info');
        window.pendingTemplateVariables = [];
    }
}

function closeStepModal() {
    document.getElementById('addStepModal').classList.add('hidden');
}

function saveStep() {
    const name = document.getElementById('stepName').value.trim();
    const description = document.getElementById('stepDescription').value.trim();
    const template = document.getElementById('stepTemplate').value.trim();
    
    if (!name) {
        alert('Vui lòng nhập tên bước');
        return;
    }
    
    const step = {
        id: Date.now(),
        name,
        description,
        template,
        questions: [],
        variables: []
    };
    
    // Add detected template variables automatically
    if (template && window.pendingTemplateVariables && window.pendingTemplateVariables.length > 0) {
        step.variables = [...window.pendingTemplateVariables];
    }
    
    if (editingStepIndex >= 0) {
        steps[editingStepIndex] = { 
            ...steps[editingStepIndex], 
            ...step, 
            questions: steps[editingStepIndex].questions,
            // Merge variables (keep existing + add new)
            variables: [...new Set([...steps[editingStepIndex].variables, ...step.variables])]
        };
    } else {
        steps.push(step);
    }
    
    // Clear pending variables
    window.pendingTemplateVariables = [];
    
    renderSteps();
    closeStepModal();
    showNotification(`Bước "${name}" đã được ${editingStepIndex >= 0 ? 'cập nhật' : 'thêm'}. Đã liên kết ${step.variables.length} biến.`, 'success');
    updateProgress();
}

function renderSteps() {
    const container = document.getElementById('stepsContainer');
    if (!container) return;
    
    if (steps.length === 0) {
        container.innerHTML = `
            <div class="text-center text-gray-400 py-8">
                <i class="fas fa-folder-open text-4xl mb-2"></i>
                <p>Chưa có bước nào. Nhấn "Thêm Bước" để bắt đầu</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = steps.map((step, index) => `
        <div class="border-l-4 ${currentStepIndex === index ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'} rounded-lg p-4 hover:shadow-md transition cursor-pointer" onclick="selectStep(${index})">
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded">Bước ${index + 1}</span>
                        <span class="text-xs text-gray-500">${step.questions.length} câu hỏi</span>
                    </div>
                    <h4 class="font-bold text-gray-800">${step.name}</h4>
                    ${step.description ? `<p class="text-sm text-gray-600 mt-1">${step.description}</p>` : ''}
                    ${step.template ? `<div class="flex items-center gap-1 mt-2 text-xs text-purple-600"><i class="fas fa-file-word"></i> ${step.template}</div>` : ''}
                </div>
                <div class="flex gap-1">
                    <button onclick="editStep(${index}); event.stopPropagation();" class="text-blue-500 hover:text-blue-700 p-1" title="Chỉnh sửa">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteStep(${index}); event.stopPropagation();" class="text-red-500 hover:text-red-700 p-1" title="Xóa">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function selectStep(index) {
    currentStepIndex = index;
    renderSteps();
    renderQuestions();
    renderTemplateVariables();
    updateCurrentStepInfo();
    document.getElementById('addQuestionBtn').disabled = false;
}

function updateCurrentStepInfo() {
    const infoDiv = document.getElementById('currentStepInfo');
    const titleEl = document.getElementById('currentStepTitle');
    
    if (currentStepIndex >= 0 && currentStepIndex < steps.length) {
        infoDiv.classList.remove('hidden');
        titleEl.textContent = `Bước ${currentStepIndex + 1}: ${steps[currentStepIndex].name}`;
    } else {
        infoDiv.classList.add('hidden');
    }
}

function editStep(index) {
    editingStepIndex = index;
    const step = steps[index];
    
    document.getElementById('stepName').value = step.name;
    document.getElementById('stepDescription').value = step.description || '';
    
    // Load templates first, then set value
    loadTemplateFilesForService();
    setTimeout(() => {
        document.getElementById('stepTemplate').value = step.template || '';
    }, 50);
    
    document.getElementById('addStepModal').classList.remove('hidden');
}

function deleteStep(index) {
    if (!confirm(`Xóa bước "${steps[index].name}"?`)) return;
    
    steps.splice(index, 1);
    if (currentStepIndex >= steps.length) {
        currentStepIndex = steps.length - 1;
    }
    renderSteps();
    renderQuestions();
    showNotification('Đã xóa bước', 'success');
    updateProgress();
}

// Question Management
function addNewQuestion() {
    if (currentStepIndex < 0) {
        alert('Vui lòng chọn một bước trước');
        return;
    }
    
    document.getElementById('addQuestionModal').classList.remove('hidden');
    editingQuestionIndex = -1;
    // Clear form
    document.getElementById('questionText').value = '';
    document.getElementById('questionVariable').value = '';
    document.getElementById('questionType').value = 'text';
    document.getElementById('questionExample').value = '';
    
    // Populate available variables from current step
    populateAvailableVariables();
}

function populateAvailableVariables() {
    const datalist = document.getElementById('availableVariables');
    if (!datalist || currentStepIndex < 0) return;
    
    const step = steps[currentStepIndex];
    const variables = step.variables || [];
    
    datalist.innerHTML = variables.map(v => `<option value="${v}">{${v}}</option>`).join('');
}

function closeQuestionModal() {
    document.getElementById('addQuestionModal').classList.add('hidden');
}

function saveQuestion() {
    if (currentStepIndex < 0) return;
    
    const text = document.getElementById('questionText').value.trim();
    const variable = document.getElementById('questionVariable').value.trim();
    const type = document.getElementById('questionType').value;
    const example = document.getElementById('questionExample').value.trim();
    
    if (!text || !variable) {
        alert('Vui lòng nhập câu hỏi và tên biến');
        return;
    }
    
    const question = {
        id: Date.now(),
        text,
        variable,
        type,
        example
    };
    
    if (editingQuestionIndex >= 0) {
        steps[currentStepIndex].questions[editingQuestionIndex] = question;
    } else {
        steps[currentStepIndex].questions.push(question);
    }
    
    // Add variable to step if not exists
    if (!steps[currentStepIndex].variables.includes(variable)) {
        steps[currentStepIndex].variables.push(variable);
    }
    
    renderQuestions();
    renderTemplateVariables();
    renderConversationPreview();
    closeQuestionModal();
    showNotification('Đã lưu câu hỏi', 'success');
    updateProgress();
}

function renderQuestions() {
    const container = document.getElementById('questionsContainer');
    if (!container) return;
    
    if (currentStepIndex < 0 || !steps[currentStepIndex]) {
        container.innerHTML = `
            <div class="text-center text-gray-400 py-12">
                <i class="fas fa-comment-dots text-4xl mb-2"></i>
                <p>Chọn một bước để thêm câu hỏi</p>
            </div>
        `;
        return;
    }
    
    const questions = steps[currentStepIndex].questions;
    
    if (questions.length === 0) {
        container.innerHTML = `
            <div class="text-center text-gray-400 py-8">
                <i class="fas fa-question-circle text-3xl mb-2"></i>
                <p>Chưa có câu hỏi nào. Nhấn "Thêm Câu hỏi"</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = questions.map((q, index) => `
        <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition bg-white">
            <div class="flex justify-between items-start mb-2">
                <div class="flex items-center gap-2">
                    <span class="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">Q${index + 1}</span>
                    <span class="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">${q.type}</span>
                </div>
                <div class="flex gap-1">
                    <button onclick="editQuestion(${index})" class="text-blue-500 hover:text-blue-700 p-1">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteQuestion(${index})" class="text-red-500 hover:text-red-700 p-1">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <p class="text-gray-800 font-medium mb-2">${q.text}</p>
            <div class="flex items-center gap-2 text-sm">
                <span class="text-purple-600"><i class="fas fa-tag"></i> ${q.variable}</span>
                ${q.example ? `<span class="text-gray-500">• Ví dụ: ${q.example}</span>` : ''}
            </div>
        </div>
    `).join('');
}

function editQuestion(index) {
    if (currentStepIndex < 0) return;
    
    editingQuestionIndex = index;
    const q = steps[currentStepIndex].questions[index];
    
    document.getElementById('questionText').value = q.text;
    document.getElementById('questionVariable').value = q.variable;
    document.getElementById('questionType').value = q.type;
    document.getElementById('questionExample').value = q.example || '';
    document.getElementById('addQuestionModal').classList.remove('hidden');
}

function deleteQuestion(index) {
    if (currentStepIndex < 0) return;
    if (!confirm('Xóa câu hỏi này?')) return;
    
    steps[currentStepIndex].questions.splice(index, 1);
    renderQuestions();
    renderConversationPreview();
    showNotification('Đã xóa câu hỏi', 'success');
    updateProgress();
}

// Template Variables Management
function renderTemplateVariables() {
    const container = document.getElementById('templateVariables');
    if (!container) return;
    
    if (currentStepIndex < 0 || !steps[currentStepIndex]) {
        container.innerHTML = '<div class="text-sm text-gray-500">Chọn bước để xem biến template</div>';
        return;
    }
    
    const step = steps[currentStepIndex];
    const variables = step.variables;
    
    if (variables.length === 0) {
        container.innerHTML = '<div class="text-sm text-gray-500">Chưa có biến template nào</div>';
        return;
    }
    
    // Show template file info if available
    let headerHtml = '';
    if (step.template) {
        headerHtml = `<div class="mb-3 p-2 bg-blue-50 rounded border border-blue-200">
            <div class="text-xs text-blue-800 flex items-center gap-2">
                <i class="fas fa-file-word"></i>
                <span class="font-semibold">${step.template}</span>
            </div>
        </div>`;
    }
    
    container.innerHTML = headerHtml + variables.map(v => `
        <div class="flex items-center justify-between p-2 bg-purple-50 rounded border border-purple-200 mb-2">
            <span class="text-sm font-mono text-purple-700"><i class="fas fa-tag text-xs mr-1"></i>{${v}}</span>
            <button onclick="removeVariable('${v}')" class="text-red-500 hover:text-red-700 text-xs" title="Xóa biến">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

function addTemplateVariable() {
    if (currentStepIndex < 0) {
        alert('Vui lòng chọn một bước trước');
        return;
    }
    
    const variable = prompt('Nhập tên biến template (ví dụ: {{ho_ten}}):');
    if (!variable) return;
    
    if (!steps[currentStepIndex].variables.includes(variable)) {
        steps[currentStepIndex].variables.push(variable);
        renderTemplateVariables();
        showNotification('Đã thêm biến template', 'success');
    }
}

function removeVariable(variable) {
    if (currentStepIndex < 0) return;
    
    const index = steps[currentStepIndex].variables.indexOf(variable);
    if (index >= 0) {
        steps[currentStepIndex].variables.splice(index, 1);
        renderTemplateVariables();
        showNotification('Đã xóa biến', 'success');
    }
}

// Conversation Preview
function renderConversationPreview() {
    const container = document.getElementById('conversationPreview');
    if (!container) return;
    
    if (steps.length === 0) {
        container.innerHTML = `
            <div class="text-center text-gray-400 py-8">
                <i class="fas fa-robot text-3xl mb-2"></i>
                <p class="text-sm">Thêm bước và câu hỏi để xem preview</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    steps.forEach((step, stepIndex) => {
        if (step.questions.length > 0) {
            html += `<div class="mb-4"><div class="font-semibold text-blue-600 mb-2">📍 ${step.name}</div>`;
            step.questions.forEach((q, qIndex) => {
                html += `
                    <div class="mb-3">
                        <div class="flex items-start gap-2 mb-1">
                            <div class="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">AI</div>
                            <div class="flex-1 bg-white p-3 rounded-lg shadow-sm border">
                                <p class="text-sm">${q.text}</p>
                            </div>
                        </div>
                        ${q.example ? `
                        <div class="flex items-start gap-2 justify-end">
                            <div class="bg-blue-500 text-white p-3 rounded-lg shadow-sm max-w-xs">
                                <p class="text-sm">${q.example}</p>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                `;
            });
            html += '</div>';
        }
    });
    
    container.innerHTML = html || '<div class="text-center text-gray-400 py-8"><p class="text-sm">Chưa có câu hỏi nào</p></div>';
}

// Actions
function generateDocuments() {
    if (steps.length === 0) {
        alert('Chưa có bước nào để tạo văn bản');
        return;
    }
    
    showNotification('Đang tạo văn bản từ template...', 'info');
    
    // Simulate document generation
    setTimeout(() => {
        const fileList = steps.filter(s => s.template).map(s => s.template).join(', ');
        showNotification(`Đã tạo văn bản: ${fileList || 'document.docx'}`, 'success');
    }, 1500);
}

function generateAIScript() {
    if (steps.length === 0) {
        alert('Chưa có dữ liệu để sinh kịch bản');
        return;
    }
    
    const script = {
        service: currentService,
        steps: steps
    };
    
    console.log('AI Script:', script);
    showNotification('Đã sinh kịch bản AI thành công!', 'success');
    
    // Download as JSON
    const blob = new Blob([JSON.stringify(script, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-script-${currentService}-${Date.now()}.json`;
    a.click();
}

function testConversation() {
    if (steps.length === 0 || steps.every(s => s.questions.length === 0)) {
        alert('Chưa có câu hỏi nào để thử nghiệm');
        return;
    }
    
    renderConversationPreview();
    showNotification('Xem preview cuộc hội thoại bên dưới', 'info');
}

// Progress
function updateProgress() {
    const totalQuestions = steps.reduce((sum, step) => sum + step.questions.length, 0);
    const progress = steps.length > 0 ? Math.min(100, (totalQuestions / steps.length) * 20) : 0;
    
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    if (progressBar) progressBar.style.width = progress + '%';
    if (progressText) progressText.textContent = Math.round(progress) + '%';
}

// Export functions to window
window.initializeStepsEditor = initializeStepsEditor;
window.changeService = changeService;
window.addNewStep = addNewStep;
window.closeStepModal = closeStepModal;
window.saveStep = saveStep;
window.selectStep = selectStep;
window.editStep = editStep;
window.deleteStep = deleteStep;
window.addNewQuestion = addNewQuestion;
window.closeQuestionModal = closeQuestionModal;
window.saveQuestion = saveQuestion;
window.editQuestion = editQuestion;
window.deleteQuestion = deleteQuestion;
window.addTemplateVariable = addTemplateVariable;
window.removeVariable = removeVariable;
window.generateDocuments = generateDocuments;
window.generateAIScript = generateAIScript;
window.testConversation = testConversation;
