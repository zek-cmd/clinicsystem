<?php
// Error reporting
error_reporting(E_ALL);
ini_set('display_errors', 0);

// Define base path
define('ROOT_PATH', dirname(__DIR__) . '/');

// Load config
require_once ROOT_PATH . 'config/config.php';

// Load core classes
require_once ROOT_PATH . 'app/core/Database.php';
require_once ROOT_PATH . 'app/core/Controller.php';
require_once ROOT_PATH . 'app/core/App.php';

// Initialize application
$app = new App();