const SearchManager = {
    searchForm: null,
    searchInput: null,
    searchResults: null,
    resetBtn: null,
    loadingSpinner: null,
    debounceTimer: null,
    boundInputHandler: null,
    boundSubmitHandler: null,
    boundResetHandler: null,

    init() {
        this.destroy();
        
        this.searchForm = document.getElementById('search-form');
        this.searchInput = document.getElementById('search-input');
        this.searchResults = document.getElementById('search-results');
        this.resetBtn = document.getElementById('reset-search');
        this.loadingSpinner = document.getElementById('search-loading');
        this.debounceTimer = null;

        if (!this.searchForm) return;

        this.bindEvents();
    },

    bindEvents() {
        this.boundInputHandler = (e) => {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = setTimeout(() => {
                this.performSearch(e.target.value);
            }, 500);
        };
        
        this.boundSubmitHandler = (e) => {
            e.preventDefault();
            const query = this.searchInput.value;
            this.performSearch(query);
        };
        
        this.boundResetHandler = (e) => {
            e.preventDefault();
            this.searchInput.value = '';
            this.performSearch('');
        };

        this.searchInput.addEventListener('input', this.boundInputHandler);
        this.searchForm.addEventListener('submit', this.boundSubmitHandler);

        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', this.boundResetHandler);
        }
    },

    performSearch(query) {
        this.showLoading();
        
        fetch(`${window.appBaseUrl}?search=${encodeURIComponent(query)}&ajax=1`, {
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            }
        })
        .then(response => response.text())
        .then(html => {
            if (this.searchResults) {
                // Destroy all components that depend on table DOM before replacing HTML
                if (typeof PaginationManager !== 'undefined' && PaginationManager.destroy) {
                    PaginationManager.destroy();
                }
                if (typeof SelectionManager !== 'undefined' && SelectionManager.reset) {
                    SelectionManager.reset();
                }
                if (typeof DeleteConfirmation !== 'undefined' && DeleteConfirmation.destroy) {
                    DeleteConfirmation.destroy();
                }
                
                // Insert new HTML
                this.searchResults.innerHTML = html;
                
                // Reinitialize all components with fresh DOM
                if (typeof PaginationManager !== 'undefined' && PaginationManager.init) {
                    PaginationManager.init();
                }
                if (typeof SelectionManager !== 'undefined' && SelectionManager.init) {
                    SelectionManager.init();
                }
                if (typeof DeleteConfirmation !== 'undefined' && DeleteConfirmation.init) {
                    DeleteConfirmation.init();
                }
            }
            this.hideLoading();
        })
        .catch(error => {
            console.error('Search error:', error);
            this.hideLoading();
        });
    },

    showLoading() {
        if (this.loadingSpinner) {
            this.loadingSpinner.classList.remove('hidden');
        }
    },

    hideLoading() {
        if (this.loadingSpinner) {
            this.loadingSpinner.classList.add('hidden');
        }
    },

    destroy() {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = null;
        }
        
        if (this.searchInput && this.boundInputHandler) {
            this.searchInput.removeEventListener('input', this.boundInputHandler);
        }
        
        if (this.searchForm && this.boundSubmitHandler) {
            this.searchForm.removeEventListener('submit', this.boundSubmitHandler);
        }
        
        if (this.resetBtn && this.boundResetHandler) {
            this.resetBtn.removeEventListener('click', this.boundResetHandler);
        }
        
        this.boundInputHandler = null;
        this.boundSubmitHandler = null;
        this.boundResetHandler = null;
        this.searchForm = null;
        this.searchInput = null;
        this.searchResults = null;
        this.resetBtn = null;
        this.loadingSpinner = null;
    }
};