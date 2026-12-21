const App = {
    initialized: false,

    init() {
        if (this.initialized) {
            this.destroy();
        }

        if (performance.navigation.type === 1) {
            sessionStorage.clear();
        }
        
        if (!sessionStorage.getItem('pageLoaded')) {
            sessionStorage.setItem('pageLoaded', 'true');
        }
        
        if (!sessionStorage.getItem('activeTab')) {
            sessionStorage.setItem('activeTab', 'records');
        }
        
        ThemeManager.init();
        TabManager.init();
        SearchManager.init();
        PaginationManager.init();
        SelectionManager.init();
        DeleteConfirmation.init();
        FormValidation.init();
        ModalManager.init();
        ReportManager.init();

        this.initialized = true;
    },

    destroy() {
        if (typeof ThemeManager !== 'undefined' && ThemeManager.destroy) ThemeManager.destroy();
        if (typeof TabManager !== 'undefined' && TabManager.destroy) TabManager.destroy();
        if (typeof SearchManager !== 'undefined' && SearchManager.destroy) SearchManager.destroy();
        if (typeof PaginationManager !== 'undefined' && PaginationManager.destroy) PaginationManager.destroy();
        if (typeof SelectionManager !== 'undefined' && SelectionManager.reset) SelectionManager.reset();
        if (typeof DeleteConfirmation !== 'undefined' && DeleteConfirmation.destroy) DeleteConfirmation.destroy();
        if (typeof FormValidation !== 'undefined' && FormValidation.destroy) FormValidation.destroy();
        if (typeof ModalManager !== 'undefined' && ModalManager.destroy) ModalManager.destroy();
        if (typeof ReportManager !== 'undefined' && ReportManager.destroy) ReportManager.destroy();
        
        this.initialized = false;
    }
};

document.addEventListener('DOMContentLoaded', function() {
    App.init();
});

window.addEventListener('beforeunload', function() {
    if (typeof SearchManager !== 'undefined' && SearchManager.debounceTimer) {
        clearTimeout(SearchManager.debounceTimer);
        SearchManager.debounceTimer = null;
    }
    if (App.initialized) App.destroy();
});

document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        if (typeof SearchManager !== 'undefined' && SearchManager.debounceTimer) {
            clearTimeout(SearchManager.debounceTimer);
            SearchManager.debounceTimer = null;
        }
    }
});

const ModalManager = {
    modal: null,
    overlay: null,
    modalContent: null,
    modalTitle: null,
    modalForm: null,
    closeBtn: null,
    isOpen: false,
    boundKeyHandler: null,
    boundOverlayHandler: null,
    boundCloseHandler: null,

    init() {
        this.modal = document.getElementById('patient-modal');
        this.overlay = document.getElementById('modal-overlay');
        this.modalContent = document.getElementById('modal-content');
        this.modalTitle = document.getElementById('modal-title');
        this.modalForm = document.getElementById('modal-form-container');
        this.closeBtn = document.getElementById('modal-close-btn');

        if (!this.modal) return;

        this.bindEvents();
    },

    bindEvents() {
        this.boundKeyHandler = (e) => {
            if (e.key === 'Escape' && this.isOpen) this.close();
        };

        this.boundOverlayHandler = (e) => {
            if (e.target === this.overlay) this.close();
        };

        this.boundCloseHandler = () => this.close();

        document.addEventListener('keydown', this.boundKeyHandler);
        if (this.overlay) this.overlay.addEventListener('click', this.boundOverlayHandler);
        if (this.closeBtn) this.closeBtn.addEventListener('click', this.boundCloseHandler);
    },

    open(mode, id) {
        if (mode === 'add') {
            this.modalTitle.textContent = 'Add Patient Record';
            this.loadForm('0');
        } else if (mode === 'edit' && id) {
            this.modalTitle.textContent = 'Edit Patient Record';
            this.loadForm(id);
        }
        this.modal.classList.remove('hidden');
        this.overlay.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
        this.isOpen = true;
    },

    close() {
        this.modal.classList.add('hidden');
        this.overlay.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
        this.isOpen = false;
    },

    loadForm(id) {
        fetch(`${window.appBaseUrl}patient/edit/${id}`, {
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
        })
        .then(response => response.text())
        .then(html => {
            this.modalForm.innerHTML = html;
            if (typeof FormValidation !== 'undefined') FormValidation.init();
        })
        .catch(error => console.error('Error loading form:', error));
    },

    destroy() {
        if (this.boundKeyHandler) document.removeEventListener('keydown', this.boundKeyHandler);
        if (this.overlay && this.boundOverlayHandler) this.overlay.removeEventListener('click', this.boundOverlayHandler);
        if (this.closeBtn && this.boundCloseHandler) this.closeBtn.removeEventListener('click', this.boundCloseHandler);
        
        this.boundKeyHandler = null;
        this.boundOverlayHandler = null;
        this.boundCloseHandler = null;
        this.modal = null;
        this.overlay = null;
        this.modalContent = null;
        this.modalTitle = null;
        this.modalForm = null;
        this.closeBtn = null;
    }
};

const DeleteConfirmation = {
    buttons: [],
    
    init() {
        this.destroy();
        this.buttons = document.querySelectorAll('.delete-btn');
        this.buttons.forEach(button => {
            button.addEventListener('click', this.handler);
        });
    },
    
    handler(e) {
        if (!confirm('Are you sure you want to delete this record? This action cannot be undone.')) {
            e.preventDefault();
        }
    },
    
    destroy() {
        if (this.buttons.length > 0) {
            this.buttons.forEach(button => {
                button.removeEventListener('click', this.handler);
            });
            this.buttons = [];
        }
    }
};

const FormValidation = {
    form: null,
    textareas: [],
    
    init() {
        this.destroy();
        this.form = document.querySelector('#patient-form');
        if (!this.form) return;

        this.form.addEventListener('submit', this.submitHandler);
        
        this.textareas = document.querySelectorAll('textarea');
        this.textareas.forEach(textarea => {
            textarea.addEventListener('input', this.resizeHandler);
        });
    },
    
    submitHandler(e) {
        e.preventDefault();
        const form = e.target;
        const fullName = form.querySelector('input[name="full_name"]');
        const sectionCourse = form.querySelector('input[name="section_course"]');
        let errors = [];

        if (!fullName.value.trim()) errors.push('Full Name is required.');
        if (!sectionCourse.value.trim()) errors.push('Section/Course is required.');

        const ageInput = form.querySelector('input[name="age"]');
        if (ageInput.value && (ageInput.value < 0 || ageInput.value > 150)) {
            errors.push('Please enter a valid age between 0 and 150.');
        }

        if (errors.length > 0) {
            alert(errors.join('\n'));
            return;
        }

        const formData = new FormData(form);
        const url = form.action;
        const isUpdate = form.querySelector('input[name="id"]') !== null;

        fetch(url, {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                if (typeof ModalManager !== 'undefined') ModalManager.close();
                window.location.reload();
            } else {
                alert(data.message || 'An error occurred.');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('An error occurred while saving.');
        });
    },
    
    resizeHandler(e) {
        const textarea = e.target;
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
    },
    
    destroy() {
        if (this.form) {
            this.form.removeEventListener('submit', this.submitHandler);
            this.form = null;
        }
        if (this.textareas.length > 0) {
            this.textareas.forEach(textarea => {
                textarea.removeEventListener('input', this.resizeHandler);
            });
            this.textareas = [];
        }
    }
};

function loadEditPatient(id) {
    if (typeof ModalManager !== 'undefined') ModalManager.open('edit', id);
}

function loadWeekDetails(yearWeek) {
    fetch(`${window.appBaseUrl}patient/week/${yearWeek}`, {
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
    })
    .then(response => response.text())
    .then(html => {
        document.getElementById('panel-report').innerHTML = html;
        if (typeof TabManager !== 'undefined') TabManager.switchTab('report');
        // Reinitialize ReportManager after DOM update
        setTimeout(() => {
            if (typeof ReportManager !== 'undefined') {
                ReportManager.destroy();
                ReportManager.init();
            }
        }, 100);
    })
    .catch(error => console.error('Error loading week details:', error));
}