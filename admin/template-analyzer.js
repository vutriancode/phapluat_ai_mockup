// Template Analyzer Logic

let extractedVariables = [];
let groupedVariables = {};
let generatedQuestionsData = [];
let optimizedQuestions = [];

// Step 1: Analyze Template
window.analyzeTemplate = function() {
    const templateName = document.getElementById('templateName').value;
    const templateContent = document.getElementById('templateContent').value;
    
    if (!templateName || !templateContent) {
        showNotification('Vui lòng nhập tên và nội dung template', 'error');
        return;
    }
    
    // Extract variables {variable_name}
    const variableRegex = /\{([^}]+)\}/g;
    const matches = [...templateContent.matchAll(variableRegex)];
    
    extractedVariables = matches.map(match => {
        const varName = match[1];
        const startPos = match.index;
        
        // Find notes for this variable
        const noteRegex = new RegExp(`\\[Lưu ý:\\s*${varName}[^\\]]*\\]`, 'gi');
        const noteMatch = templateContent.match(noteRegex);
        const note = noteMatch ? noteMatch[0].replace(/\[Lưu ý:\s*/i, '').replace(/\]/g, '') : '';
        
        // Extract context (50 chars before and after)
        const contextStart = Math.max(0, startPos - 50);
        const contextEnd = Math.min(templateContent.length, startPos + varName.length + 50);
        const context = templateContent.substring(contextStart, contextEnd).replace(/\n/g, ' ').trim();
        
        return {
            name: varName,
            note: note,
            context: context,
            occurrences: 1
        };
    });
    
    // Count occurrences
    const varCounts = {};
    extractedVariables.forEach(v => {
        varCounts[v.name] = (varCounts[v.name] || 0) + 1;
    });
    
    // Remove duplicates and update counts
    const uniqueVars = {};
    extractedVariables.forEach(v => {
        if (!uniqueVars[v.name]) {
            uniqueVars[v.name] = {...v, occurrences: varCounts[v.name]};
        }
    });
    extractedVariables = Object.values(uniqueVars);
    
    // Display variables
    displayVariables();
    document.getElementById('variablesSection').classList.remove('hidden');
    showNotification(`Đã tìm thấy ${extractedVariables.length} biến unique`, 'success');
}

function displayVariables() {
    const container = document.getElementById('variablesList');
    container.innerHTML = extractedVariables.map((v, i) => `
        <div class="border rounded-lg p-4 bg-gray-50">
            <div class="flex items-start justify-between">
                <div class="flex-1">
                    <div class="font-bold text-lg text-blue-600">{${v.name}}</div>
                    ${v.note ? `<div class="text-sm text-orange-600 mt-1">📝 ${v.note}</div>` : ''}
                    <div class="text-sm text-gray-600 mt-2">Context: "${v.context}..."</div>
                    <div class="text-xs text-gray-500 mt-1">Xuất hiện: ${v.occurrences} lần</div>
                </div>
            </div>
        </div>
    `).join('');
}

// Step 2: Group Variables
window.groupVariables = function() {
    // Simple grouping by semantic similarity (can be enhanced with AI)
    groupedVariables = {
        'Thông tin định danh': [],
        'Địa chỉ & Liên lạc': [],
        'Thông tin pháp lý': [],
        'Thông tin khác': []
    };
    
    extractedVariables.forEach(v => {
        const name = v.name.toLowerCase();
        if (name.includes('ten') || name.includes('ho') || name.includes('sinh') || name.includes('tuoi') || name.includes('cmnd') || name.includes('cccd')) {
            groupedVariables['Thông tin định danh'].push(v);
        } else if (name.includes('diachi') || name.includes('sdt') || name.includes('email') || name.includes('phone')) {
            groupedVariables['Địa chỉ & Liên lạc'].push(v);
        } else if (name.includes('toa') || name.includes('quyet_dinh') || name.includes('so_') || name.includes('ngay')) {
            groupedVariables['Thông tin pháp lý'].push(v);
        } else {
            groupedVariables['Thông tin khác'].push(v);
        }
    });
    
    displayGroupedVariables();
    document.getElementById('groupedSection').classList.remove('hidden');
    showNotification('Đã gom nhóm biến theo ngữ nghĩa', 'success');
}

function displayGroupedVariables() {
    const container = document.getElementById('groupedList');
    container.innerHTML = Object.entries(groupedVariables).map(([group, vars]) => `
        <div class="border-2 border-purple-200 rounded-lg p-4 bg-purple-50">
            <h4 class="font-bold text-lg text-purple-700 mb-3">${group} (${vars.length} biến)</h4>
            <div class="space-y-2">
                ${vars.map(v => `
                    <div class="bg-white p-2 rounded">
                        <span class="font-semibold text-blue-600">{${v.name}}</span>
                        ${v.note ? `<span class="text-sm text-gray-600 ml-2">- ${v.note}</span>` : ''}
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// Step 3: Generate Questions
window.generateQuestions = function() {
    generatedQuestionsData = [];
    let questionIndex = 1;
    
    Object.entries(groupedVariables).forEach(([group, vars]) => {
        if (vars.length === 0) return;
        
        vars.forEach(v => {
            const question = generateQuestionForVariable(v);
            generatedQuestionsData.push({
                id: questionIndex++,
                group: group,
                variable: v.name,
                question: question.text,
                type: question.type,
                validation: v.note || '',
                followUp: question.followUp
            });
        });
    });
    
    displayGeneratedQuestions();
    document.getElementById('questionsSection').classList.remove('hidden');
    showNotification(`Đã tạo ${generatedQuestionsData.length} câu hỏi`, 'success');
}

function generateQuestionForVariable(variable) {
    const name = variable.name.toLowerCase();
    let question = {
        text: '',
        type: 'text',
        followUp: ''
    };
    
    // AI-like question generation based on variable name
    if (name.includes('hovaten') || name.includes('ten')) {
        question.text = `Xin cho biết họ và tên đầy đủ của bạn?`;
        question.followUp = `Cảm ơn bạn, {${variable.name}}.`;
    } else if (name.includes('namsinh') || name.includes('nam_sinh')) {
        question.text = `Bạn sinh năm nào?`;
        question.type = 'number';
        question.followUp = `Được rồi, bạn sinh năm {${variable.name}}.`;
    } else if (name.includes('tuoi')) {
        question.text = `Bạn bao nhiêu tuổi?`;
        question.type = 'number';
    } else if (name.includes('diachi')) {
        question.text = `Địa chỉ thường trú của bạn là gì?`;
        question.followUp = `Đã ghi nhận địa chỉ: {${variable.name}}.`;
    } else if (name.includes('sdt') || name.includes('dienthoai') || name.includes('phone')) {
        question.text = `Số điện thoại liên lạc của bạn?`;
        question.type = 'tel';
    } else if (name.includes('email')) {
        question.text = `Địa chỉ email của bạn?`;
        question.type = 'email';
    } else if (name.includes('ngay')) {
        question.text = `${variable.name.replace(/_/g, ' ')} là ngày nào? (DD/MM/YYYY)`;
        question.type = 'date';
    } else {
        question.text = `Vui lòng cung cấp thông tin về ${variable.name.replace(/_/g, ' ')}?`;
    }
    
    return question;
}

function displayGeneratedQuestions() {
    const container = document.getElementById('generatedQuestions');
    container.innerHTML = generatedQuestionsData.map(q => `
        <div class="border rounded-lg p-4 bg-orange-50">
            <div class="flex items-start gap-3">
                <span class="bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">${q.id}</span>
                <div class="flex-1">
                    <div class="text-sm text-gray-500 mb-1">${q.group} → {${q.variable}}</div>
                    <div class="font-semibold text-lg mb-2">${q.question}</div>
                    <div class="text-sm text-gray-600">
                        <span class="bg-blue-100 px-2 py-1 rounded">Kiểu: ${q.type}</span>
                        ${q.validation ? `<span class="bg-yellow-100 px-2 py-1 rounded ml-2">Validation: ${q.validation}</span>` : ''}
                    </div>
                    ${q.followUp ? `<div class="text-sm text-green-600 mt-2">↪ ${q.followUp}</div>` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

// Step 4: Optimize Questions
window.optimizeQuestions = function() {
    // Simple optimization: group related questions
    optimizedQuestions = [...generatedQuestionsData];
    
    // Example: Combine hovaten + namsinh into one flow
    showNotification('Đã tối ưu hóa câu hỏi (gộp câu hỏi liên quan)', 'success');
    reorderQuestions();
}

window.reorderQuestions = function() {
    // Sort by logical order: identity first, then contact, then legal info
    const orderPriority = {
        'Thông tin định danh': 1,
        'Địa chỉ & Liên lạc': 2,
        'Thông tin pháp lý': 3,
        'Thông tin khác': 4
    };
    
    optimizedQuestions.sort((a, b) => {
        return (orderPriority[a.group] || 99) - (orderPriority[b.group] || 99);
    });
    
    // Re-number
    optimizedQuestions.forEach((q, i) => q.id = i + 1);
    
    displayFinalScript();
    document.getElementById('finalScriptSection').classList.remove('hidden');
    showNotification('Đã sắp xếp câu hỏi theo thứ tự logic', 'success');
}

function displayFinalScript() {
    const container = document.getElementById('finalScriptPreview');
    container.innerHTML = `
        <div class="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border-2 border-blue-200">
            <h4 class="font-bold text-xl mb-4">Kịch bản hoàn chỉnh (${optimizedQuestions.length} câu hỏi)</h4>
            <div class="space-y-3">
                ${optimizedQuestions.map(q => `
                    <div class="bg-white p-3 rounded-lg shadow-sm border-l-4 border-blue-500">
                        <div class="flex items-start gap-2">
                            <span class="bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">${q.id}</span>
                            <div class="flex-1">
                                <div class="font-semibold">${q.question}</div>
                                <div class="text-xs text-gray-500 mt-1">Biến: {${q.variable}} | Kiểu: ${q.type}</div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Step 5: Save to Manual Editor
window.saveToManualEditor = function() {
    // Convert to serviceSteps format
    const newBigStep = {
        title: document.getElementById('templateName').value || 'Template mới',
        smallSteps: [{
            title: 'Bước tự động từ template',
            questions: optimizedQuestions.map(q => ({
                variable: q.variable,
                question: q.question,
                type: q.type,
                required: true,
                validation: q.validation,
                followUp: q.followUp
            }))
        }]
    };
    
    // Add to current service
    if (!serviceSteps[currentService]) serviceSteps[currentService] = [];
    serviceSteps[currentService].push(newBigStep);
    
    showNotification('Đã lưu kịch bản vào Editor thủ công. Chuyển sang chế độ thủ công để xem.', 'success');
}

window.exportScript = function() {
    const data = {
        templateName: document.getElementById('templateName').value,
        service: currentService,
        questions: optimizedQuestions,
        createdAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `script_${currentService}_${Date.now()}.json`;
    a.click();
    
    showNotification('Đã xuất file JSON', 'success');
}

window.resetAnalyzer = function() {
    document.getElementById('templateName').value = '';
    document.getElementById('templateContent').value = '';
    document.getElementById('variablesSection').classList.add('hidden');
    document.getElementById('groupedSection').classList.add('hidden');
    document.getElementById('questionsSection').classList.add('hidden');
    document.getElementById('finalScriptSection').classList.add('hidden');
    extractedVariables = [];
    groupedVariables = {};
    generatedQuestionsData = [];
    optimizedQuestions = [];
    showNotification('Đã reset. Bắt đầu phân tích mới.', 'info');
}
