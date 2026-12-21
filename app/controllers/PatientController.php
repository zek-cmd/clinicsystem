<?php
class PatientController extends Controller {
    private $patientModel;

    public function __construct() {
        $this->patientModel = $this->model('Patient');
    }

    public function index() {
        $search = isset($_GET['search']) ? $_GET['search'] : '';
        $patients = $search ? $this->patientModel->searchPatients($search) : $this->patientModel->getAllPatients();

        $edit_mode = false;
        $edit_data = $this->getEmptyPatientData();

        $weeklyReport = $this->patientModel->getWeeklyReport();
        
        $selectedWeek = null;
        $weekDetails = null;
        $conditionSummary = null;
        $sectionSummary = null;
        
        $totalRecords = $this->patientModel->getTotalCount();

        $data = [
            'title' => 'Clinic Patient Record System',
            'patients' => $patients,
            'edit_mode' => $edit_mode,
            'edit_data' => $edit_data,
            'search' => $search,
            'baseUrl' => BASE_URL,
            'weeklyReport' => $weeklyReport,
            'selectedWeek' => $selectedWeek,
            'weekDetails' => $weekDetails,
            'conditionSummary' => $conditionSummary,
            'sectionSummary' => $sectionSummary,
            'totalRecords' => $totalRecords
        ];

        if (isset($_GET['ajax']) && $_GET['ajax'] == '1') {
            $this->view('patients/table', $data);
        } else {
            $this->view('patients/index', $data);
        }
    }

    public function edit($id) {
        if ($id == 0) {
            $edit_data = $this->getEmptyPatientData();
            $edit_mode = false;
        } else {
            $edit_data = $this->patientModel->getPatientById($id);
            $edit_mode = true;
        }
        
        $data = [
            'edit_mode' => $edit_mode,
            'edit_data' => $edit_data,
            'baseUrl' => BASE_URL
        ];
        $this->view('patients/form', $data);
    }

    public function week($yearWeek) {
        $weeklyReport = $this->patientModel->getWeeklyReport();
        $weekDetails = $this->patientModel->getWeeklyDetails($yearWeek);
        $conditionSummary = $this->patientModel->getConditionSummary($yearWeek);
        $sectionSummary = $this->patientModel->getSectionSummary($yearWeek);
        
        $data = [
            'weeklyReport' => $weeklyReport,
            'selectedWeek' => $yearWeek,
            'weekDetails' => $weekDetails,
            'conditionSummary' => $conditionSummary,
            'sectionSummary' => $sectionSummary,
            'baseUrl' => BASE_URL
        ];
        $this->view('patients/report', $data);
    }

    public function bulkDelete() {
        if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['selected_ids'])) {
            $ids = json_decode($_POST['selected_ids'], true);
            if (!empty($ids)) {
                $placeholders = implode(',', array_fill(0, count($ids), '?'));
                $stmt = $this->patientModel->getDb()->prepare("DELETE FROM patients WHERE id IN ($placeholders)");
                
                $types = str_repeat('i', count($ids));
                $stmt->bind_param($types, ...$ids);
                $stmt->execute();
            }
        }
        header("Location: " . BASE_URL);
        exit();
    }

    public function clearAll() {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $this->patientModel->getDb()->query("TRUNCATE TABLE patients");
        }
        header("Location: " . BASE_URL);
        exit();
    }

    public function exportCsv() {
        $week = isset($_GET['week']) ? $_GET['week'] : null;
        $batchSize = 500;
        
        if ($week) {
            $filename = 'weekly_report_week_' . $week . '_' . date('Ymd') . '.csv';
            $totalRecords = $this->patientModel->getWeeklyCount($week);
        } else {
            $filename = 'all_patients_' . date('Ymd') . '.csv';
            $totalRecords = $this->patientModel->getTotalCount();
        }
        
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        header('Cache-Control: no-cache, must-revalidate');
        header('Pragma: no-cache');
        header('Expires: 0');
        
        $output = fopen('php://output', 'w');
        fprintf($output, chr(0xEF) . chr(0xBB) . chr(0xBF));
        
        fputcsv($output, ['Student No.', 'Full Name', 'Age', 'Gender', 'Contact No.', 'Address', 'Guardian Name', 'Section/Course', 'Health Condition', 'Remarks', 'Date Added']);
        
        $offset = 0;
        $processedCount = 0;
        
        while ($offset < $totalRecords) {
            if ($week) {
                $patients = $this->patientModel->getWeeklyDetailsBatch($week, $offset, $batchSize);
            } else {
                $patients = $this->patientModel->getPatientsBatch($offset, $batchSize);
            }
            
            while ($row = $patients->fetch_assoc()) {
                $formattedDate = date('m/d/Y g:i A', strtotime($row['created_at']));
                fputcsv($output, [$row['student_no'], $row['full_name'], $row['age'], $row['gender'], $row['contact_no'], $row['address'], $row['guardian_name'], $row['section_course'], $row['health_condition'], $row['remarks'], "\t" . $formattedDate]);
                $processedCount++;
            }
            
            $patients->free();
            
            if ($processedCount % $batchSize === 0) {
                ob_flush();
                flush();
            }
            
            $offset += $batchSize;
        }
        
        fclose($output);
        exit();
    }

    public function printReport() {
        $week = isset($_GET['week']) ? $_GET['week'] : null;
        
        if ($week) {
            $patients = $this->patientModel->getWeeklyDetails($week);
        } else {
            $patients = $this->patientModel->getAllPatients();
        }
        
        $data = ['patients' => $patients, 'week' => $week, 'title' => 'Patient Report'];
        $this->view('patients/print', $data);
    }

    public function save() {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $patientData = $this->sanitizePatientData($_POST);
            
            if ($this->patientModel->insertPatient($patientData)) {
                echo json_encode(['success' => true, 'message' => 'Patient saved successfully.']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to save patient.']);
            }
            exit();
        }
    }

    public function update() {
        if ($_SERVER['REQUEST_METHOD'] === 'POST') {
            $patientData = $this->sanitizePatientData($_POST);
            $patientData['id'] = $_POST['id'];
            
            if ($this->patientModel->updatePatient($patientData)) {
                echo json_encode(['success' => true, 'message' => 'Patient updated successfully.']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to update patient.']);
            }
            exit();
        }
    }

    public function delete($id) {
        if ($this->patientModel->deletePatient($id)) {
            header("Location: " . BASE_URL);
            exit();
        }
    }

    private function sanitizePatientData($post) {
        return [
            'student_no' => isset($post['student_no']) ? $post['student_no'] : '',
            'full_name' => $post['full_name'],
            'age' => isset($post['age']) ? intval($post['age']) : 0,
            'gender' => isset($post['gender']) ? $post['gender'] : '',
            'contact_no' => isset($post['contact_no']) ? $post['contact_no'] : '',
            'address' => isset($post['address']) ? $post['address'] : '',
            'guardian_name' => isset($post['guardian_name']) ? $post['guardian_name'] : '',
            'section_course' => $post['section_course'],
            'health_condition' => isset($post['health_condition']) ? $post['health_condition'] : '',
            'remarks' => isset($post['remarks']) ? $post['remarks'] : ''
        ];
    }

    private function getEmptyPatientData() {
        return [
            "id" => "", "student_no" => "", "full_name" => "", "age" => "", "gender" => "",
            "contact_no" => "", "address" => "", "guardian_name" => "", "section_course" => "",
            "health_condition" => "", "remarks" => ""
        ];
    }
}