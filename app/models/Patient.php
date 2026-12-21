<?php
class Patient {
    private $db;
    private $table = 'patients';

    public function __construct() {
        $this->db = new Database();
    }

    public function getDb() {
        return $this->db;
    }

    public function getTotalCount() {
        $result = $this->db->query("SELECT COUNT(*) as total FROM {$this->table}");
        $row = $result->fetch_assoc();
        return $row['total'];
    }

    public function getAllPatients() {
        return $this->db->query("SELECT * FROM {$this->table} ORDER BY id DESC");
    }

    public function getPatientsBatch($offset, $limit) {
        $stmt = $this->db->prepare("SELECT * FROM {$this->table} ORDER BY id DESC LIMIT ? OFFSET ?");
        $stmt->bind_param("ii", $limit, $offset);
        $stmt->execute();
        return $stmt->get_result();
    }

    public function searchPatients($search) {
        $stmt = $this->db->prepare("SELECT * FROM {$this->table} WHERE full_name LIKE ? OR student_no LIKE ? OR section_course LIKE ? ORDER BY id DESC");
        $search_param = "%{$search}%";
        $stmt->bind_param("sss", $search_param, $search_param, $search_param);
        $stmt->execute();
        return $stmt->get_result();
    }

    public function getPatientById($id) {
        $stmt = $this->db->prepare("SELECT * FROM {$this->table} WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        return $stmt->get_result()->fetch_assoc();
    }

    public function insertPatient($data) {
        $stmt = $this->db->prepare("INSERT INTO {$this->table} (student_no, full_name, age, gender, contact_no, address, guardian_name, section_course, health_condition, remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        
        $stmt->bind_param(
            "ssisssssss",
            $data['student_no'],
            $data['full_name'],
            $data['age'],
            $data['gender'],
            $data['contact_no'],
            $data['address'],
            $data['guardian_name'],
            $data['section_course'],
            $data['health_condition'],
            $data['remarks']
        );
        
        return $stmt->execute();
    }

    public function updatePatient($data) {
        $stmt = $this->db->prepare("UPDATE {$this->table} SET student_no = ?, full_name = ?, age = ?, gender = ?, contact_no = ?, address = ?, guardian_name = ?, section_course = ?, health_condition = ?, remarks = ? WHERE id = ?");
        
        $stmt->bind_param(
            "ssisssssssi",
            $data['student_no'],
            $data['full_name'],
            $data['age'],
            $data['gender'],
            $data['contact_no'],
            $data['address'],
            $data['guardian_name'],
            $data['section_course'],
            $data['health_condition'],
            $data['remarks'],
            $data['id']
        );
        
        return $stmt->execute();
    }

    public function deletePatient($id) {
        $stmt = $this->db->prepare("DELETE FROM {$this->table} WHERE id = ?");
        $stmt->bind_param("i", $id);
        return $stmt->execute();
    }

    public function getWeeklyReport() {
        $query = "SELECT 
                    YEARWEEK(created_at, 1) as year_week,
                    COUNT(*) as total_patients,
                    SUM(CASE WHEN gender = 'Male' THEN 1 ELSE 0 END) as male_count,
                    SUM(CASE WHEN gender = 'Female' THEN 1 ELSE 0 END) as female_count,
                    AVG(age) as avg_age,
                    COUNT(DISTINCT section_course) as total_sections,
                    COUNT(DISTINCT health_condition) as total_conditions
                  FROM {$this->table}
                  GROUP BY YEARWEEK(created_at, 1)
                  ORDER BY year_week DESC
                  LIMIT 12";
        
        return $this->db->query($query);
    }

    public function getWeeklyDetails($yearWeek) {
        $stmt = $this->db->prepare("SELECT 
                                      id, full_name, student_no, age, gender, 
                                      contact_no, address, guardian_name,
                                      section_course, health_condition, remarks, created_at
                                    FROM {$this->table}
                                    WHERE YEARWEEK(created_at, 1) = ?
                                    ORDER BY created_at DESC");
        $stmt->bind_param("s", $yearWeek);
        $stmt->execute();
        return $stmt->get_result();
    }

    public function getWeeklyDetailsBatch($yearWeek, $offset, $limit) {
        $stmt = $this->db->prepare("SELECT 
                                      id, full_name, student_no, age, gender, 
                                      contact_no, address, guardian_name,
                                      section_course, health_condition, remarks, created_at
                                    FROM {$this->table}
                                    WHERE YEARWEEK(created_at, 1) = ?
                                    ORDER BY created_at DESC
                                    LIMIT ? OFFSET ?");
        $stmt->bind_param("sii", $yearWeek, $limit, $offset);
        $stmt->execute();
        return $stmt->get_result();
    }

    public function getWeeklyCount($yearWeek) {
        $stmt = $this->db->prepare("SELECT COUNT(*) as total FROM {$this->table} WHERE YEARWEEK(created_at, 1) = ?");
        $stmt->bind_param("s", $yearWeek);
        $stmt->execute();
        $result = $stmt->get_result();
        $row = $result->fetch_assoc();
        return $row['total'];
    }

    public function getConditionSummary($yearWeek) {
        $stmt = $this->db->prepare("SELECT 
                                      health_condition, 
                                      COUNT(*) as count
                                    FROM {$this->table}
                                    WHERE YEARWEEK(created_at, 1) = ? AND health_condition != ''
                                    GROUP BY health_condition
                                    ORDER BY count DESC");
        $stmt->bind_param("s", $yearWeek);
        $stmt->execute();
        return $stmt->get_result();
    }

    public function getSectionSummary($yearWeek) {
        $stmt = $this->db->prepare("SELECT 
                                      section_course, 
                                      COUNT(*) as count
                                    FROM {$this->table}
                                    WHERE YEARWEEK(created_at, 1) = ? AND section_course != ''
                                    GROUP BY section_course
                                    ORDER BY count DESC");
        $stmt->bind_param("s", $yearWeek);
        $stmt->execute();
        return $stmt->get_result();
    }
}