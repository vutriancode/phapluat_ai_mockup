// Templates Management Functions

function openCreateServiceModal() {
    const modal = document.getElementById('createServiceModal');
    if (modal) modal.classList.remove('hidden');
}

function closeCreateServiceModal() {
    const modal = document.getElementById('createServiceModal');
    if (modal) modal.classList.add('hidden');
    resetModal();
}

function resetModal() {
    const serviceName = document.getElementById('serviceName');
    const selectedIcon = document.getElementById('selectedIcon');
    const serviceDescription = document.getElementById('serviceDescription');
    const fileList = document.getElementById('fileList');
    
    if (serviceName) serviceName.value = '';
    if (selectedIcon) selectedIcon.value = '';
    if (serviceDescription) serviceDescription.value = '';
    if (fileList) fileList.innerHTML = '';

    // Reset icon selection
    document.querySelectorAll('.icon-option').forEach(btn => {
        btn.classList.remove('border-blue-500', 'bg-blue-50');
        btn.classList.add('border-gray-200');
    });
}

function createService() {
    const name = document.getElementById('serviceName')?.value.trim();
    const icon = document.getElementById('selectedIcon')?.value;
    const desc = document.getElementById('serviceDescription')?.value.trim();
    
    if (!name || !icon || !desc) {
        alert('Vui lòng điền đầy đủ thông tin (*)');
        return;
    }
    
    if (window.showNotification) {
        showNotification(`Dịch vụ "${name}" đã được tạo!`, 'success');
    } else {
        alert(`Dịch vụ "${name}" đã được tạo thành công!`);
    }
    closeCreateServiceModal();
}

function toggleService(id) {
    const content = document.getElementById(`content-${id}`);
    const arrow = document.getElementById(`arrow-${id}`);
    
    if (!content || !arrow) return;
    
    if (content.classList.contains('hidden')) {
        content.classList.remove('hidden');
        arrow.classList.add('fa-chevron-down');
        arrow.classList.remove('fa-chevron-right');
    } else {
        content.classList.add('hidden');
        arrow.classList.add('fa-chevron-right');
        arrow.classList.remove('fa-chevron-down');
    }
}

function editTemplate(templateName, serviceType) {
    // Navigate to edit-template.html with template info
    // Can pass parameters via localStorage or URL params
    localStorage.setItem('editingTemplate', JSON.stringify({
        name: templateName,
        service: serviceType,
        timestamp: Date.now()
    }));
    window.location.href = 'edit-template.html';
}

// Initialize templates module after DOM content loaded
function initializeTemplatesModule() {
    // Icon selection
    document.querySelectorAll('.icon-option').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.icon-option').forEach(b => {
                b.classList.remove('border-blue-500', 'bg-blue-50');
                b.classList.add('border-gray-200');
            });
            this.classList.add('border-blue-500', 'bg-blue-50');
            this.classList.remove('border-gray-200');
            const iconInput = document.getElementById('selectedIcon');
            if (iconInput) iconInput.value = this.dataset.icon;
        });
    });

    // File upload
    const templateFiles = document.getElementById('templateFiles');
    if (templateFiles) {
        templateFiles.addEventListener('change', function(e) {
            const fileList = document.getElementById('fileList');
            if (!fileList) return;
            
            fileList.innerHTML = '';
            
            for (let file of e.target.files) {
                const div = document.createElement('div');
                div.className = 'flex items-center justify-between p-2 bg-blue-50 rounded border border-blue-200';
                div.innerHTML = `
                    <div class="flex items-center gap-2">
                        <i class="fas fa-file-word text-blue-500"></i>
                        <span class="text-sm">${file.name}</span>
                        <span class="text-xs text-gray-500">(${formatFileSize(file.size)})</span>
                    </div>
                    <button type="button" class="text-red-500 hover:text-red-700" onclick="this.parentElement.remove()">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                fileList.appendChild(div);
            }
        });
    }

    // Close modal on outside click
    const modal = document.getElementById('createServiceModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) closeCreateServiceModal();
        });
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Auto-initialize when needed
if (typeof window !== 'undefined') {
    window.openCreateServiceModal = openCreateServiceModal;
    window.closeCreateServiceModal = closeCreateServiceModal;
    window.createService = createService;
    window.toggleService = toggleService;
    window.editTemplate = editTemplate;
    window.initializeTemplatesModule = initializeTemplatesModule;
}
