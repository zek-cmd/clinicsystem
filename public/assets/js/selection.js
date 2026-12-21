const SelectionManager = {
    selectedIds: new Set(),
    selectAllCheckbox: null,
    itemCheckboxes: [],
    bulkDeleteBtn: null,
    clearAllBtn: null,
    selectedCount: null,
    selectionBar: null,
    isInitialized: false,
    boundSelectAllHandler: null,
    boundItemHandlers: [],
    boundBulkDeleteHandler: null,
    boundClearAllHandler: null,

    init() {
        // Clear stale selection on page refresh
        if (performance.navigation.type === 1) {
            sessionStorage.removeItem('selectedPatientIds');
            sessionStorage.removeItem('shouldRestoreSelection');
            this.selectedIds.clear();
        }

        // Destroy old bindings first
        this.removeEvents();
        
        this.selectAllCheckbox = document.getElementById('select-all');
        this.itemCheckboxes = document.querySelectorAll('.select-item');
        this.bulkDeleteBtn = document.getElementById('bulk-delete-btn');
        this.clearAllBtn = document.getElementById('clear-all-btn');
        this.selectedCount = document.getElementById('selected-count');
        this.selectionBar = document.getElementById('selection-bar');

        if (!this.selectAllCheckbox) {
            this.isInitialized = false;
            return;
        }

        this.bindEvents();
        this.isInitialized = true;
        
        const shouldRestore = sessionStorage.getItem('shouldRestoreSelection');
        if (shouldRestore === 'true') {
            this.loadSelectedState();
            sessionStorage.removeItem('shouldRestoreSelection');
        } else {
            this.updateUI();
        }
    },

    removeEvents() {
        // Remove select all handler
        if (this.selectAllCheckbox && this.boundSelectAllHandler) {
            this.selectAllCheckbox.removeEventListener('change', this.boundSelectAllHandler);
            this.boundSelectAllHandler = null;
        }

        // Remove item checkbox handlers
        if (this.boundItemHandlers.length > 0) {
            this.itemCheckboxes.forEach((checkbox, index) => {
                if (this.boundItemHandlers[index]) {
                    checkbox.removeEventListener('change', this.boundItemHandlers[index]);
                }
            });
            this.boundItemHandlers = [];
        }

        // Remove bulk delete handler
        if (this.bulkDeleteBtn && this.boundBulkDeleteHandler) {
            this.bulkDeleteBtn.removeEventListener('click', this.boundBulkDeleteHandler);
            this.boundBulkDeleteHandler = null;
        }

        // Remove clear all handler
        if (this.clearAllBtn && this.boundClearAllHandler) {
            this.clearAllBtn.removeEventListener('click', this.boundClearAllHandler);
            this.boundClearAllHandler = null;
        }
    },

    bindEvents() {
        if (!this.selectAllCheckbox) return;

        // Select All handler
        this.boundSelectAllHandler = () => {
            const isChecked = this.selectAllCheckbox.checked;
            
            this.itemCheckboxes.forEach(checkbox => {
                checkbox.checked = isChecked;
                const id = checkbox.getAttribute('data-id');
                
                if (isChecked) {
                    this.selectedIds.add(id);
                } else {
                    this.selectedIds.delete(id);
                }
            });

            this.updateUI();
            this.saveSelectedState();
        };
        this.selectAllCheckbox.addEventListener('change', this.boundSelectAllHandler);

        // Individual checkbox handlers
        this.itemCheckboxes.forEach(checkbox => {
            const handler = () => {
                const id = checkbox.getAttribute('data-id');
                
                if (checkbox.checked) {
                    this.selectedIds.add(id);
                } else {
                    this.selectedIds.delete(id);
                }

                if (this.selectAllCheckbox) {
                    this.selectAllCheckbox.checked = this.selectedIds.size === this.itemCheckboxes.length && this.itemCheckboxes.length > 0;
                    this.selectAllCheckbox.indeterminate = this.selectedIds.size > 0 && this.selectedIds.size < this.itemCheckboxes.length;
                }

                this.updateUI();
                this.saveSelectedState();
            };
            
            this.boundItemHandlers.push(handler);
            checkbox.addEventListener('change', handler);
        });

        // Bulk delete handler
        if (this.bulkDeleteBtn) {
            this.boundBulkDeleteHandler = () => {
                if (this.selectedIds.size === 0) {
                    alert('Please select at least one record to delete.');
                    return;
                }

                if (confirm(`Are you sure you want to delete ${this.selectedIds.size} selected record(s)? This action cannot be undone.`)) {
                    this.submitBulkDelete();
                }
            };
            this.bulkDeleteBtn.addEventListener('click', this.boundBulkDeleteHandler);
        }

        // Clear all handler
        if (this.clearAllBtn) {
            this.boundClearAllHandler = () => {
                if (confirm('⚠️ WARNING: This will permanently delete ALL patient records. This action cannot be undone. Are you absolutely sure?')) {
                    if (confirm('FINAL CONFIRMATION: All records will be lost forever. Click OK to proceed.')) {
                        const userInput = prompt('Type DELETE to confirm:');
                        if (userInput === 'DELETE') {
                            this.submitClearAll();
                        } else {
                            alert('Clear all cancelled.');
                        }
                    }
                }
            };
            this.clearAllBtn.addEventListener('click', this.boundClearAllHandler);
        }

        // Handle browser back/forward
        window.addEventListener('pageshow', (event) => {
            if (event.persisted) {
                sessionStorage.removeItem('selectedPatientIds');
                sessionStorage.removeItem('shouldRestoreSelection');
            }
        });
    },

    updateUI() {
        if (this.selectedCount) {
            this.selectedCount.textContent = this.selectedIds.size;
        }

        if (this.selectionBar) {
            if (this.selectedIds.size > 0) {
                this.selectionBar.classList.remove('hidden');
            } else {
                this.selectionBar.classList.add('hidden');
            }
        }
    },

    saveSelectedState() {
        const idsArray = Array.from(this.selectedIds);
        sessionStorage.setItem('selectedPatientIds', JSON.stringify(idsArray));
    },

    loadSelectedState() {
        const saved = sessionStorage.getItem('selectedPatientIds');
        if (saved) {
            try {
                const idsArray = JSON.parse(saved);
                this.selectedIds = new Set(idsArray);

                this.itemCheckboxes.forEach(checkbox => {
                    const id = checkbox.getAttribute('data-id');
                    if (this.selectedIds.has(id)) {
                        checkbox.checked = true;
                    }
                });

                if (this.selectAllCheckbox) {
                    this.selectAllCheckbox.checked = this.selectedIds.size === this.itemCheckboxes.length && this.itemCheckboxes.length > 0;
                    this.selectAllCheckbox.indeterminate = this.selectedIds.size > 0 && this.selectedIds.size < this.itemCheckboxes.length;
                }
                this.updateUI();
            } catch (e) {
                this.resetState();
            }
        }
    },

    submitBulkDelete() {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = window.appBaseUrl + 'patient/bulkDelete';

        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = 'selected_ids';
        input.value = JSON.stringify(Array.from(this.selectedIds));

        form.appendChild(input);
        document.body.appendChild(form);
        
        this.resetState();
        
        form.submit();
    },

    submitClearAll() {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = window.appBaseUrl + 'patient/clearAll';

        document.body.appendChild(form);
        
        this.resetState();
        
        form.submit();
    },

    resetState() {
        this.selectedIds.clear();
        
        if (this.selectAllCheckbox) {
            this.selectAllCheckbox.checked = false;
            this.selectAllCheckbox.indeterminate = false;
        }
        
        this.itemCheckboxes.forEach(checkbox => {
            checkbox.checked = false;
        });
        
        sessionStorage.removeItem('selectedPatientIds');
        sessionStorage.removeItem('shouldRestoreSelection');
        
        this.updateUI();
    },

    reset() {
        this.resetState();
    }
};