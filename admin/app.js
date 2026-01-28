// Main JS logic for admin panel

// Make serviceSteps available globally
window.serviceSteps = window.serviceSteps || serviceSteps;

// --- GLOBAL STATE ---
let currentService = 'dansu';
let currentQuestions = [];
let currentQuestionIndex = 0;

// --- NOTIFICATION COMPONENT ---
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-4 py-2 rounded-lg text-white z-50 ${
        type === 'success' ? 'bg-green-500' : 
        type === 'error' ? 'bg-red-500' : 'bg-blue-500'
    }`;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// --- SERVICE SELECTION ---
function initializeServiceSelection() {
    const serviceOptions = document.querySelectorAll('.service-option');
    serviceOptions.forEach(option => {
        option.addEventListener('click', function() {
            const serviceType = this.dataset.service;
            const radio = this.querySelector('input[type="radio"]');
            radio.checked = true;
            selectService(serviceType);
        });
    });
    selectService('dansu');
}

function selectService(serviceType) {
    currentService = serviceType;
    currentQuestions = [...serviceSteps[serviceType]];
    currentQuestionIndex = 0;
    const stepProcess = document.getElementById('stepProcess');
    if (stepProcess) stepProcess.style.display = 'block';
    loadQuestionsForService(serviceType);
    updateProgress();
    updateConversationPreview();
}

// --- QUESTION FLOW RENDERING ---
function loadQuestionsForService(serviceType) {
    const container = document.getElementById('questionsContainer');
    container.innerHTML = '';
    if (!currentQuestions || currentQuestions.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-question-circle text-4xl mb-3"></i>
                <p>Chưa có câu hỏi nào cho dịch vụ này</p>
                <p class="text-sm mt-2">Nhấn \"Thêm bước/câu hỏi\" để bắt đầu</p>
            </div>`;
        return;
    }

    // Flatten hierarchical structure for display
    const flatQuestions = [];
    currentQuestions.forEach((bigStep, bigIndex) => {
        flatQuestions.push({...bigStep, bigIndex, type: 'bigStep'});
        if (bigStep.smallSteps) {
            bigStep.smallSteps.forEach((smallStep, smallIndex) => {
                flatQuestions.push({...smallStep, bigIndex, smallIndex, type: 'smallStep'});
                if (smallStep.questions) {
                    smallStep.questions.forEach((q, qIndex) => {
                        flatQuestions.push({...q, bigIndex, smallIndex, qIndex, type: 'question'});
                    });
                }
            });
        }
    });

    // Render all items
    flatQuestions.forEach((item, index) => {
        const el = document.createElement('div');
        el.className = `mb-2 p-3 border rounded ${index === currentQuestionIndex ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`;
        
        if (item.type === 'bigStep') {
            el.innerHTML = `
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                        <i class="fas fa-layer-group text-blue-600"></i>
                        <span class="font-bold">Bước lớn: ${item.title}</span>
                    </div>
                    <button onclick="editBigStep(${item.bigIndex})" class="text-blue-500 hover:text-blue-700">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            `;
        } else if (item.type === 'smallStep') {
            el.innerHTML = `
                <div class="flex items-center justify-between pl-6">
                    <div class="flex items-center gap-2">
                        <i class="fas fa-angle-right text-green-600"></i>
                        <span class="font-semibold">Bước nhỏ: ${item.title}</span>
                    </div>
                    <button onclick="editSmallStep(${item.bigIndex}, ${item.smallIndex})" class="text-green-500 hover:text-green-700">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            `;
        } else if (item.type === 'question') {
            el.innerHTML = `
                <div class="flex items-center justify-between pl-12">
                    <div class="flex items-center gap-2">
                        <i class="fas fa-question text-gray-600"></i>
                        <span>${item.question}</span>
                    </div>
                    <button onclick="editQuestion(${item.bigIndex}, ${item.smallIndex}, ${item.qIndex})" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            `;
        }
        
        el.addEventListener('click', () => goToQuestion(index));
        container.appendChild(el);
    });
}

// --- PROGRESS BAR ---
function updateProgress() {
    const progressBar = document.getElementById('progressBar');
    if (progressBar && currentQuestions.length > 0) {
        const percent = ((currentQuestionIndex + 1) / currentQuestions.length * 100);
        progressBar.style.width = `${percent}%`;
    }
}

// --- CONVERSATION PREVIEW ---
function updateConversationPreview() {
    const panel = document.getElementById('conversationPanel');
    if (!panel) return;
    
    let preview = '<div class="space-y-2 text-sm">';
    currentQuestions.forEach((bigStep, i) => {
        preview += `<div class="font-semibold text-blue-600">${i+1}. ${bigStep.title}</div>`;
        if (bigStep.smallSteps) {
            bigStep.smallSteps.forEach((smallStep, j) => {
                preview += `<div class="pl-3 font-medium text-green-600">${i+1}.${j+1} ${smallStep.title}</div>`;
                if (smallStep.questions) {
                    smallStep.questions.forEach((q, k) => {
                        preview += `<div class="pl-6 text-gray-600">Q: ${q.question}</div>`;
                    });
                }
            });
        }
    });
    preview += '</div>';
    panel.innerHTML = preview;
}

// --- QUESTION NAVIGATION ---
function initializeQuestionNavigation() {
    document.getElementById('prevQuestion').addEventListener('click', goToPreviousQuestion);
    document.getElementById('nextQuestion').addEventListener('click', goToNextQuestion);
    document.getElementById('addQuestion').addEventListener('click', addNewQuestion);
}

function goToQuestion(questionIndex) {
    currentQuestionIndex = questionIndex;
    loadQuestionsForService(currentService);
    updateProgress();
}

function goToPreviousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        loadQuestionsForService(currentService);
        updateProgress();
    }
}

function goToNextQuestion() {
    if (currentQuestionIndex < currentQuestions.length - 1) {
        currentQuestionIndex++;
        loadQuestionsForService(currentService);
        updateProgress();
    }
}

function updateNavigationButtons() {
    const prevBtn = document.getElementById('prevQuestion');
    const nextBtn = document.getElementById('nextQuestion');
    if (prevBtn) prevBtn.disabled = currentQuestionIndex === 0;
    if (nextBtn) nextBtn.disabled = currentQuestionIndex >= currentQuestions.length - 1;
}

// --- QUESTION CRUD ---
function addNewQuestion() {
    showModal(`
        <h3 class="text-lg font-bold mb-4">Thêm bước/câu hỏi mới</h3>
        <div class="space-y-3">
            ${createInputField({label: 'Tiêu đề', id: 'newTitle', placeholder: 'Nhập tiêu đề...'})}
            ${createTextareaField({label: 'Nội dung câu hỏi', id: 'newQuestion', placeholder: 'Nhập câu hỏi...'})}
            <button onclick="saveNewQuestion()" class="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Lưu</button>
        </div>
    `);
}

window.saveNewQuestion = function() {
    const title = document.getElementById('newTitle').value;
    const question = document.getElementById('newQuestion').value;
    
    if (!title || !question) {
        showNotification('Vui lòng điền đầy đủ thông tin', 'error');
        return;
    }
    
    // Add to current service
    currentQuestions.push({
        title,
        smallSteps: [{
            title: 'Bước con mặc định',
            questions: [{question, variable: 'var_' + Date.now(), type: 'text'}]
        }]
    });
    
    serviceSteps[currentService] = currentQuestions;
    loadQuestionsForService(currentService);
    updateConversationPreview();
    showNotification('Đã thêm câu hỏi mới', 'success');
    document.querySelector('.fixed.inset-0').remove();
}

function editBigStep(bigIndex) {
    const step = currentQuestions[bigIndex];
    showModal(`
        <h3 class="text-lg font-bold mb-4">Chỉnh sửa bước lớn</h3>
        <div class="space-y-3">
            ${createInputField({label: 'Tiêu đề', id: 'editTitle', value: step.title})}
            <div class="flex gap-2">
                <button onclick="saveBigStep(${bigIndex})" class="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Lưu</button>
                <button onclick="deleteBigStep(${bigIndex})" class="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">Xóa</button>
            </div>
        </div>
    `);
}

window.saveBigStep = function(bigIndex) {
    const title = document.getElementById('editTitle').value;
    if (!title) {
        showNotification('Vui lòng nhập tiêu đề', 'error');
        return;
    }
    currentQuestions[bigIndex].title = title;
    serviceSteps[currentService] = currentQuestions;
    loadQuestionsForService(currentService);
    updateConversationPreview();
    showNotification('Đã cập nhật bước lớn', 'success');
    document.querySelector('.fixed.inset-0').remove();
}

function deleteBigStep(bigIndex) {
    showConfirmDialog('Xóa bước lớn này?', () => {
        currentQuestions.splice(bigIndex, 1);
        serviceSteps[currentService] = currentQuestions;
        loadQuestionsForService(currentService);
        updateConversationPreview();
        showNotification('Đã xóa bước lớn', 'success');
    });
}

function editSmallStep(bigIndex, smallIndex) {
    const step = currentQuestions[bigIndex].smallSteps[smallIndex];
    showModal(`
        <h3 class="text-lg font-bold mb-4">Chỉnh sửa bước nhỏ</h3>
        <div class="space-y-3">
            ${createInputField({label: 'Tiêu đề', id: 'editSmallTitle', value: step.title})}
            <div class="flex gap-2">
                <button onclick="saveSmallStep(${bigIndex}, ${smallIndex})" class="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Lưu</button>
                <button onclick="deleteSmallStep(${bigIndex}, ${smallIndex})" class="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">Xóa</button>
            </div>
        </div>
    `);
}

window.saveSmallStep = function(bigIndex, smallIndex) {
    const title = document.getElementById('editSmallTitle').value;
    if (!title) {
        showNotification('Vui lòng nhập tiêu đề', 'error');
        return;
    }
    currentQuestions[bigIndex].smallSteps[smallIndex].title = title;
    serviceSteps[currentService] = currentQuestions;
    loadQuestionsForService(currentService);
    updateConversationPreview();
    showNotification('Đã cập nhật bước nhỏ', 'success');
    document.querySelector('.fixed.inset-0').remove();
}

function deleteSmallStep(bigIndex, smallIndex) {
    showConfirmDialog('Xóa bước nhỏ này?', () => {
        currentQuestions[bigIndex].smallSteps.splice(smallIndex, 1);
        serviceSteps[currentService] = currentQuestions;
        loadQuestionsForService(currentService);
        updateConversationPreview();
        showNotification('Đã xóa bước nhỏ', 'success');
    });
}

function editQuestion(bigIndex, smallIndex, qIndex) {
    const q = currentQuestions[bigIndex].smallSteps[smallIndex].questions[qIndex];
    showModal(`
        <h3 class="text-lg font-bold mb-4">Chỉnh sửa câu hỏi</h3>
        <div class="space-y-3">
            ${createTextareaField({label: 'Câu hỏi', id: 'editQuestionText', value: q.question})}
            ${createInputField({label: 'Biến', id: 'editVariable', value: q.variable || ''})}
            <div class="flex gap-2">
                <button onclick="saveQuestion(${bigIndex}, ${smallIndex}, ${qIndex})" class="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Lưu</button>
                <button onclick="deleteQuestion(${bigIndex}, ${smallIndex}, ${qIndex})" class="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">Xóa</button>
            </div>
        </div>
    `);
}

window.saveQuestion = function(bigIndex, smallIndex, qIndex) {
    const question = document.getElementById('editQuestionText').value;
    const variable = document.getElementById('editVariable').value;
    
    if (!question) {
        showNotification('Vui lòng nhập câu hỏi', 'error');
        return;
    }
    
    currentQuestions[bigIndex].smallSteps[smallIndex].questions[qIndex].question = question;
    currentQuestions[bigIndex].smallSteps[smallIndex].questions[qIndex].variable = variable;
    serviceSteps[currentService] = currentQuestions;
    loadQuestionsForService(currentService);
    updateConversationPreview();
    showNotification('Đã cập nhật câu hỏi', 'success');
    document.querySelector('.fixed.inset-0').remove();
}

function deleteQuestion(bigIndex, smallIndex, qIndex) {
    showConfirmDialog('Xóa câu hỏi này?', () => {
        currentQuestions[bigIndex].smallSteps[smallIndex].questions.splice(qIndex, 1);
        serviceSteps[currentService] = currentQuestions;
        loadQuestionsForService(currentService);
        updateConversationPreview();
        showNotification('Đã xóa câu hỏi', 'success');
    });
}

// --- SCRIPT GENERATION ---
function initializeScriptGeneration() {
    const generateBtn = document.getElementById('generateScript');
    const exportBtn = document.getElementById('exportScript');
    const testBtn = document.getElementById('testScript');
    
    if (generateBtn) generateBtn.addEventListener('click', generateAIScript);
    if (exportBtn) exportBtn.addEventListener('click', exportScript);
    if (testBtn) testBtn.addEventListener('click', testScript);
}

function generateAIScript() {
    showNotification('Đang sinh kịch bản AI...', 'info');
    
    // Generate script based on current questions
    let script = `# Kịch bản AI cho ${getServiceName(currentService)}\n\n`;
    
    currentQuestions.forEach((bigStep, i) => {
        script += `## ${i+1}. ${bigStep.title}\n\n`;
        if (bigStep.smallSteps) {
            bigStep.smallSteps.forEach((smallStep, j) => {
                script += `### ${i+1}.${j+1} ${smallStep.title}\n\n`;
                if (smallStep.questions) {
                    smallStep.questions.forEach((q, k) => {
                        script += `**Q${k+1}:** ${q.question}\n`;
                        script += `- Biến: ${q.variable || 'chưa đặt'}\n`;
                        script += `- Kiểu: ${q.type || 'text'}\n\n`;
                    });
                }
            });
        }
    });
    
    showModal(`
        <h3 class="text-lg font-bold mb-4">Kịch bản AI</h3>
        <textarea readonly class="w-full h-64 p-3 border rounded font-mono text-sm">${script}</textarea>
        <button onclick="copyToClipboard(\`${script.replace(/`/g, '\\`')}\`)" class="mt-3 w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            <i class="fas fa-copy"></i> Sao chép
        </button>
    `);
    
    showNotification('Đã sinh kịch bản AI', 'success');
}

window.copyToClipboard = function(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Đã sao chép vào clipboard', 'success');
    });
}

function exportScript() {
    generateAIScript();
    showNotification('Tính năng xuất file đang được phát triển', 'info');
}

function testScript() {
    showNotification('Tính năng thử nghiệm đang được phát triển', 'info');
}

function getServiceName(serviceType) {
    const names = {
        'dansu': 'Dân sự',
        'hinh-su': 'Hình sự',
        'hanhchinh': 'Hành chính',
        'hanh-chinh': 'Hành chính'
    };
    return names[serviceType] || serviceType;
}

// --- BOOTSTRAP ---
// Make init functions global
window.initializeServiceSelection = initializeServiceSelection;
window.initializeQuestionNavigation = initializeQuestionNavigation;
window.initializeScriptGeneration = initializeScriptGeneration;
window.editBigStep = editBigStep;
window.editSmallStep = editSmallStep;
window.editQuestion = editQuestion;
window.deleteBigStep = deleteBigStep;
window.deleteSmallStep = deleteSmallStep;
window.deleteQuestion = deleteQuestion;
