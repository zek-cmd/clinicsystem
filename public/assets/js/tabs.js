const TabManager = {
    tabButtons: [],
    tabPanels: [],
    recordsTab: null,
    reportTab: null,
    recordsPanel: null,
    reportPanel: null,
    boundHandlers: {},

    init() {
        this.destroy();
        
        this.tabButtons = document.querySelectorAll('.tab-button');
        this.tabPanels = document.querySelectorAll('.tab-panel');
        this.recordsTab = document.getElementById('tab-records');
        this.reportTab = document.getElementById('tab-report');
        this.recordsPanel = document.getElementById('panel-records');
        this.reportPanel = document.getElementById('panel-report');

        if (!this.recordsTab || !this.reportTab) return;

        this.bindEvents();
        
        const activeTab = sessionStorage.getItem('activeTab') || 'records';
        this.switchTab(activeTab);
    },

    bindEvents() {
        this.boundHandlers.records = () => this.switchTab('records');
        this.boundHandlers.report = () => this.switchTab('report');
        
        this.recordsTab.addEventListener('click', this.boundHandlers.records);
        this.reportTab.addEventListener('click', this.boundHandlers.report);
    },

    switchTab(tabName) {
        this.tabButtons.forEach(btn => {
            btn.classList.remove('text-teal-600', 'dark:text-teal-400', 'border-teal-600', 'dark:border-teal-400');
            btn.classList.add('text-gray-500', 'dark:text-gray-400', 'border-transparent', 'hover:text-gray-700', 'dark:hover:text-gray-300', 'hover:border-gray-300', 'dark:hover:border-gray-600');
        });

        this.tabPanels.forEach(panel => {
            panel.classList.add('hidden');
        });

        if (tabName === 'records') {
            this.recordsTab.classList.remove('text-gray-500', 'dark:text-gray-400', 'border-transparent');
            this.recordsTab.classList.add('text-teal-600', 'dark:text-teal-400', 'border-teal-600', 'dark:border-teal-400');
            this.recordsPanel.classList.remove('hidden');
        } else if (tabName === 'report') {
            this.reportTab.classList.remove('text-gray-500', 'dark:text-gray-400', 'border-transparent');
            this.reportTab.classList.add('text-teal-600', 'dark:text-teal-400', 'border-teal-600', 'dark:border-teal-400');
            this.reportPanel.classList.remove('hidden');
        }

        sessionStorage.setItem('activeTab', tabName);
    },

    destroy() {
        if (this.recordsTab && this.boundHandlers.records) {
            this.recordsTab.removeEventListener('click', this.boundHandlers.records);
        }
        if (this.reportTab && this.boundHandlers.report) {
            this.reportTab.removeEventListener('click', this.boundHandlers.report);
        }
        
        this.boundHandlers = {};
        this.tabButtons = [];
        this.tabPanels = [];
        this.recordsTab = null;
        this.reportTab = null;
        this.recordsPanel = null;
        this.reportPanel = null;
    }
};