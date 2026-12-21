const ReportManager = {
    exportContainer: null,
    printContainer: null,
    exportMenu: null,
    printMenu: null,
    exportBtn: null,
    printBtn: null,
    boundDocHandler: null,
    isInitialized: false,

    init() {
        if (this.isInitialized) {
            this.destroy();
        }

        this.exportContainer = document.getElementById('export-dropdown-container');
        this.printContainer = document.getElementById('print-dropdown-container');
        this.exportMenu = document.getElementById('export-menu');
        this.printMenu = document.getElementById('print-menu');
        this.exportBtn = document.getElementById('export-toggle-btn');
        this.printBtn = document.getElementById('print-toggle-btn');

        if (!this.exportBtn && !this.printBtn) return;

        this.bindDropdowns();
        this.isInitialized = true;
    },

    bindDropdowns() {
        if (this.exportBtn) {
            this.exportBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.exportMenu) this.exportMenu.classList.toggle('hidden');
                if (this.printMenu) this.printMenu.classList.add('hidden');
            });
        }

        if (this.printBtn) {
            this.printBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.printMenu) this.printMenu.classList.toggle('hidden');
                if (this.exportMenu) this.exportMenu.classList.add('hidden');
            });
        }

        this.boundDocHandler = (e) => {
            if (this.exportContainer && this.exportMenu && !this.exportContainer.contains(e.target)) {
                this.exportMenu.classList.add('hidden');
            }
            if (this.printContainer && this.printMenu && !this.printContainer.contains(e.target)) {
                this.printMenu.classList.add('hidden');
            }
        };

        document.addEventListener('click', this.boundDocHandler);
    },

    destroy() {
        if (this.boundDocHandler) {
            document.removeEventListener('click', this.boundDocHandler);
            this.boundDocHandler = null;
        }

        this.exportContainer = null;
        this.printContainer = null;
        this.exportMenu = null;
        this.printMenu = null;
        this.exportBtn = null;
        this.printBtn = null;
        this.isInitialized = false;
    }
};

function exportCSV(url) {
    const exportMenu = document.getElementById('export-menu');
    const printMenu = document.getElementById('print-menu');
    if (exportMenu) exportMenu.classList.add('hidden');
    if (printMenu) printMenu.classList.add('hidden');
    
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = url;
    document.body.appendChild(iframe);
    setTimeout(() => {
        if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
        }
    }, 5000);
}

document.addEventListener('DOMContentLoaded', () => {
    // Don't call init here, App.init() in main.js handles it
});