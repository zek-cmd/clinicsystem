const ThemeManager = {
    themeToggleDarkIcon: null,
    themeToggleLightIcon: null,
    themeToggleBtn: null,
    boundClickHandler: null,

    init() {
        this.destroy();
        
        this.themeToggleDarkIcon = document.getElementById('theme-toggle-dark-icon');
        this.themeToggleLightIcon = document.getElementById('theme-toggle-light-icon');
        this.themeToggleBtn = document.getElementById('theme-toggle');

        if (!this.themeToggleBtn) return;

        this.setInitialTheme();
        this.setInitialIcon();
        
        this.boundClickHandler = this.clickHandler.bind(this);
        this.themeToggleBtn.addEventListener('click', this.boundClickHandler);
    },

    setInitialTheme() {
        if (localStorage.getItem('color-theme') === 'dark' || 
            (!('color-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    },

    setInitialIcon() {
        if (document.documentElement.classList.contains('dark')) {
            this.themeToggleLightIcon.classList.remove('hidden');
        } else {
            this.themeToggleDarkIcon.classList.remove('hidden');
        }
    },

    clickHandler() {
        this.themeToggleDarkIcon.classList.toggle('hidden');
        this.themeToggleLightIcon.classList.toggle('hidden');

        if (localStorage.getItem('color-theme')) {
            if (localStorage.getItem('color-theme') === 'light') {
                document.documentElement.classList.add('dark');
                localStorage.setItem('color-theme', 'dark');
            } else {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('color-theme', 'light');
            }
        } else {
            if (document.documentElement.classList.contains('dark')) {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('color-theme', 'light');
            } else {
                document.documentElement.classList.add('dark');
                localStorage.setItem('color-theme', 'dark');
            }
        }
    },

    destroy() {
        if (this.themeToggleBtn && this.boundClickHandler) {
            this.themeToggleBtn.removeEventListener('click', this.boundClickHandler);
            this.boundClickHandler = null;
        }
        this.themeToggleDarkIcon = null;
        this.themeToggleLightIcon = null;
        this.themeToggleBtn = null;
    }
};