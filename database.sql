CREATE DATABASE clinic_system;

USE clinic_system;

CREATE TABLE patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_no VARCHAR(50),
    full_name VARCHAR(150) NOT NULL,
    age INT,
    gender VARCHAR(20),
    contact_no VARCHAR(30),
    address TEXT,
    guardian_name VARCHAR(150),
    section_course VARCHAR(100),
    health_condition TEXT,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);