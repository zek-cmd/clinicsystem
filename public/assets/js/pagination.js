const PaginationManager = {
    rowsPerPage: 10,
    currentPage: 1,
    totalRows: 0,
    totalPages: 0,
    tableBody: null,
    paginationContainer: null,
    pageInfo: null,
    boundClickHandler: null,

    init() {
        this.destroy();
        
        this.tableBody = document.querySelector('#patients-table tbody');
        this.paginationContainer = document.getElementById('pagination-container');
        this.pageInfo = document.getElementById('page-info');

        if (!this.tableBody) return;

        this.totalRows = this.tableBody.querySelectorAll('tr').length;
        this.totalPages = Math.ceil(this.totalRows / this.rowsPerPage);
        this.currentPage = 1;

        this.renderPagination();
        this.showPage(1);
        this.bindEvents();
    },

    showPage(page) {
        const rows = this.tableBody.querySelectorAll('tr');
        
        rows.forEach((row, index) => {
            const start = (page - 1) * this.rowsPerPage;
            const end = start + this.rowsPerPage;
            
            if (index >= start && index < end) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });

        this.currentPage = page;
        this.updatePageInfo();
        this.updateActiveButton();
    },

    renderPagination() {
        if (!this.paginationContainer || this.totalPages <= 1) {
            if (this.paginationContainer) {
                this.paginationContainer.innerHTML = '';
            }
            return;
        }

        let html = '<div class="flex items-center justify-between mt-6">';
        
        html += '<div class="flex-1 flex justify-between sm:hidden">';
        html += `<button data-page="prev" class="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 ${this.currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}" ${this.currentPage === 1 ? 'disabled' : ''}>Previous</button>`;
        html += `<button data-page="next" class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 ${this.currentPage === this.totalPages ? 'opacity-50 cursor-not-allowed' : ''}" ${this.currentPage === this.totalPages ? 'disabled' : ''}>Next</button>`;
        html += '</div>';

        html += '<div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">';
        html += '<div id="page-info" class="text-sm text-gray-700 dark:text-gray-300"></div>';
        html += '<nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">';
        html += `<button data-page="prev" class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 ${this.currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}" ${this.currentPage === 1 ? 'disabled' : ''}>`;
        html += '<svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>';
        html += '</button>';

for (let i = 1; i <= this.totalPages; i++) {
    html += `<button data-page="${i}" class="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm font-medium ${this.currentPage === i ? 'text-white bg-gray-600 dark:bg-gray-500 border-gray-600 dark:border-gray-400' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600'}">${i}</button>`;
}

        html += `<button data-page="next" class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 ${this.currentPage === this.totalPages ? 'opacity-50 cursor-not-allowed' : ''}" ${this.currentPage === this.totalPages ? 'disabled' : ''}>`;
        html += '<svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/></svg>';
        html += '</button>';
        html += '</nav>';
        html += '</div>';
        html += '</div>';

        this.paginationContainer.innerHTML = html;
        this.pageInfo = document.getElementById('page-info');
    },

    bindEvents() {
        if (!this.paginationContainer) return;

        this.boundClickHandler = (e) => {
            const button = e.target.closest('button[data-page]');
            if (!button) return;
            
            const page = button.getAttribute('data-page');
            
            if (page === 'prev') {
                if (this.currentPage > 1) {
                    this.showPage(this.currentPage - 1);
                }
            } else if (page === 'next') {
                if (this.currentPage < this.totalPages) {
                    this.showPage(this.currentPage + 1);
                }
            } else {
                this.showPage(parseInt(page));
            }
        };

        this.paginationContainer.addEventListener('click', this.boundClickHandler);
    },

    updatePageInfo() {
        if (this.pageInfo) {
            const start = (this.currentPage - 1) * this.rowsPerPage + 1;
            const end = Math.min(this.currentPage * this.rowsPerPage, this.totalRows);
            this.pageInfo.textContent = `Showing ${start} to ${end} of ${this.totalRows} results`;
        }
    },

   updateActiveButton() {
    if (!this.paginationContainer) return;

    this.paginationContainer.querySelectorAll('button[data-page]').forEach(button => {
        const page = button.getAttribute('data-page');
        
        if (page === 'prev') {
            button.disabled = this.currentPage === 1;
            button.classList.toggle('opacity-50', this.currentPage === 1);
            button.classList.toggle('cursor-not-allowed', this.currentPage === 1);
        } else if (page === 'next') {
            button.disabled = this.currentPage === this.totalPages;
            button.classList.toggle('opacity-50', this.currentPage === this.totalPages);
            button.classList.toggle('cursor-not-allowed', this.currentPage === this.totalPages);
        } else {
            const pageNum = parseInt(page);
            button.classList.toggle('text-white', pageNum === this.currentPage);
            button.classList.toggle('bg-gray-600', pageNum === this.currentPage);
            button.classList.toggle('dark:bg-gray-500', pageNum === this.currentPage);
            button.classList.toggle('border-gray-600', pageNum === this.currentPage);
            button.classList.toggle('dark:border-gray-400', pageNum === this.currentPage);
            button.classList.toggle('text-gray-700', pageNum !== this.currentPage);
            button.classList.toggle('dark:text-gray-200', pageNum !== this.currentPage);
            button.classList.toggle('bg-white', pageNum !== this.currentPage);
            button.classList.toggle('dark:bg-gray-700', pageNum !== this.currentPage);
            button.classList.toggle('hover:bg-gray-50', pageNum !== this.currentPage);
            button.classList.toggle('dark:hover:bg-gray-600', pageNum !== this.currentPage);
        }
    });
},

    destroy() {
        if (this.paginationContainer && this.boundClickHandler) {
            this.paginationContainer.removeEventListener('click', this.boundClickHandler);
            this.boundClickHandler = null;
        }
        
        if (this.paginationContainer) {
            this.paginationContainer.innerHTML = '';
        }
        
        this.tableBody = null;
        this.paginationContainer = null;
        this.pageInfo = null;
    }
};