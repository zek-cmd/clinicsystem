<?php ob_start(); ?>

<!-- Patient Modal -->
<div id="modal-overlay" class="hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"></div>
<div id="patient-modal" class="hidden fixed inset-0 z-50 overflow-y-auto">
    <div class="flex min-h-full items-center justify-center p-4">
        <div id="modal-content" class="relative w-full max-w-5xl bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700">
            <div class="flex items-center justify-between px-6 py-4 bg-teal-600 dark:bg-teal-700 rounded-t-xl border-b border-teal-500 dark:border-teal-600">
                <h2 id="modal-title" class="text-lg font-bold text-white">Add Patient Record</h2>
                <button id="modal-close-btn" class="text-white hover:text-teal-100 focus:outline-none p-1">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
            <div id="modal-form-container" class="p-6">
                <!-- Form loaded via AJAX -->
            </div>
        </div>
    </div>
</div>

<div class="w-full">
    
    <!-- Tab Navigation -->
    <div class="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav class="flex gap-4 md:gap-6 overflow-x-auto" aria-label="Tabs">
            <button id="tab-records" class="tab-button inline-flex items-center gap-2 px-1 py-4 text-sm font-medium border-b-2 transition-colors duration-200 whitespace-nowrap">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                Patient Records
            </button>

            <button id="tab-report" class="tab-button inline-flex items-center gap-2 px-1 py-4 text-sm font-medium border-b-2 transition-colors duration-200 whitespace-nowrap">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
                Weekly Report
            </button>
        </nav>
    </div>

    <!-- Tab Panels -->
    <div class="w-full">
        
        <!-- Patient Records Panel -->
        <div id="panel-records" class="tab-panel">
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div class="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 class="text-lg font-bold text-white">📋 Patient Records</h2>
                    
                    <form id="search-form" method="GET" action="" class="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                        <div class="relative flex-1 sm:flex-initial">
                            <input 
                                type="text" 
                                id="search-input"
                                name="search" 
                                value="<?php echo htmlspecialchars($search); ?>"
                                placeholder="🔍 Search records..."
                                class="w-full sm:w-64 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200"
                            >
                            <div id="search-loading" class="hidden absolute right-3 top-1/2 transform -translate-y-1/2">
                                <svg class="animate-spin h-4 w-4 text-teal-500" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            </div>
                        </div>
                        <div class="flex gap-2">
                            <button type="submit" class="px-4 py-2 bg-white hover:bg-gray-100 dark:bg-gray-600 dark:hover:bg-gray-500 text-teal-700 dark:text-white text-sm font-medium rounded-lg transition-colors duration-200">
                                Search
                            </button>
                            <button type="button" onclick="ModalManager.open('add')" class="px-4 py-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                </svg>
                                Add Patient
                            </button>
                            <a href="<?php echo $baseUrl; ?>" id="reset-search" class="px-4 py-2 bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 text-white text-sm font-medium rounded-lg transition-colors duration-200 inline-flex items-center">
                                Reset
                            </a>
                        </div>
                    </form>
                </div>
                
                <div class="p-4 md:p-6">
                    <div id="search-results">
                        <?php require 'table.php'; ?>
                    </div>
                    <div id="pagination-container"></div>
                </div>
            </div>
        </div>

        <!-- Weekly Report Panel -->
        <div id="panel-report" class="tab-panel hidden">
            <?php require 'report.php'; ?>
        </div>

    </div>

</div>

<?php 
$content = ob_get_clean();
require_once '../app/views/layouts/main.php';
?>