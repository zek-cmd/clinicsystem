<?php
$cssPath = $_SERVER['DOCUMENT_ROOT'] . '/clinic_system/public/assets/css/tailwind-output.css';
$jsPath = $_SERVER['DOCUMENT_ROOT'] . '/clinic_system/public/assets/js/';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo $title ?? 'Student Demography Information System'; ?></title>
    <link rel="stylesheet" href="<?php echo BASE_URL; ?>assets/css/tailwind-output.css?v=<?php echo file_exists($cssPath) ? filemtime($cssPath) : time(); ?>">
    <script>
        window.appBaseUrl = '<?php echo BASE_URL; ?>';
    </script>
</head>
<body class="bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">

<header class="bg-teal-600 dark:bg-teal-800 text-white shadow-lg sticky top-0 z-30">
    <div class="px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
            <div class="flex items-center gap-3">
                <img src="<?php echo BASE_URL; ?>assets/img/softnet.png" alt="SOFTNET Information Technology Center, Inc. logo" width="48" height="48" class="w-12 h-12 rounded-lg bg-white overflow-hidden block">
                <div>
                    <h1 class="text-xl md:text-2xl font-bold">🏥 Student Demography Information</h1>
                    <p class="text-teal-100 dark:text-teal-200 mt-0.5 text-xs md:text-sm">SOFTNET Information Technology Center, Inc.</p>
                </div>
            </div>
            <button id="theme-toggle" type="button" class="text-teal-100 dark:text-teal-200 hover:text-white focus:outline-none focus:ring-2 focus:ring-white rounded-lg p-2.5">
                <svg id="theme-toggle-dark-icon" class="w-5 h-5 hidden" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"></path>
                </svg>
                <svg id="theme-toggle-light-icon" class="w-5 h-5 hidden" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clip-rule="evenodd"></path>
                </svg>
            </button>
        </div>
    </div>
</header>

<main class="px-4 sm:px-6 lg:px-8 py-6 w-full">
    <?php echo $content; ?>
</main>

<script src="<?php echo BASE_URL; ?>assets/js/theme.js?v=<?php echo file_exists($jsPath . 'theme.js') ? filemtime($jsPath . 'theme.js') : time(); ?>"></script>
<script src="<?php echo BASE_URL; ?>assets/js/search.js?v=<?php echo file_exists($jsPath . 'search.js') ? filemtime($jsPath . 'search.js') : time(); ?>"></script>
<script src="<?php echo BASE_URL; ?>assets/js/pagination.js?v=<?php echo file_exists($jsPath . 'pagination.js') ? filemtime($jsPath . 'pagination.js') : time(); ?>"></script>
<script src="<?php echo BASE_URL; ?>assets/js/selection.js?v=<?php echo file_exists($jsPath . 'selection.js') ? filemtime($jsPath . 'selection.js') : time(); ?>"></script>
<script src="<?php echo BASE_URL; ?>assets/js/tabs.js?v=<?php echo file_exists($jsPath . 'tabs.js') ? filemtime($jsPath . 'tabs.js') : time(); ?>"></script>
<script src="<?php echo BASE_URL; ?>assets/js/report.js?v=<?php echo file_exists($jsPath . 'report.js') ? filemtime($jsPath . 'report.js') : time(); ?>"></script>
<script src="<?php echo BASE_URL; ?>assets/js/main.js?v=<?php echo file_exists($jsPath . 'main.js') ? filemtime($jsPath . 'main.js') : time(); ?>"></script>

</body>
</html>