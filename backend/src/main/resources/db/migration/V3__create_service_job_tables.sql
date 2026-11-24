CREATE TABLE customer_vehicles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_email VARCHAR(150) NOT NULL,
    license_plate VARCHAR(30) NOT NULL UNIQUE,
    make VARCHAR(60) NOT NULL,
    model VARCHAR(60) NOT NULL,
    manufacture_year INT NOT NULL,
    fuel_type_hint VARCHAR(30),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_vehicles_owner (owner_email)
);

CREATE TABLE service_packages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    base_price DECIMAL(12, 2) NOT NULL,
    estimated_minutes INT NOT NULL DEFAULT 60,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE service_bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_code VARCHAR(40) NOT NULL UNIQUE,
    customer_email VARCHAR(150) NOT NULL,
    vehicle_id BIGINT NOT NULL,
    service_package_id BIGINT NOT NULL,
    preferred_date DATE NOT NULL,
    time_slot VARCHAR(30) NOT NULL,
    customer_notes VARCHAR(300),
    status VARCHAR(25) NOT NULL DEFAULT 'BOOKED',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_booking_vehicle FOREIGN KEY (vehicle_id) REFERENCES customer_vehicles(id),
    CONSTRAINT fk_booking_package FOREIGN KEY (service_package_id) REFERENCES service_packages(id),
    INDEX idx_bookings_customer (customer_email),
    INDEX idx_bookings_status (status)
);

CREATE TABLE service_job_cards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_number VARCHAR(40) NOT NULL UNIQUE,
    booking_id BIGINT NOT NULL UNIQUE,
    bay_number VARCHAR(25),
    technician_email VARCHAR(150),
    status VARCHAR(25) NOT NULL DEFAULT 'PENDING',
    diagnostic_notes VARCHAR(500),
    labour_cost DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    parts_cost DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    total_cost DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_job_booking FOREIGN KEY (booking_id) REFERENCES service_bookings(id),
    INDEX idx_jobs_technician (technician_email),
    INDEX idx_jobs_status (status)
);

INSERT INTO service_packages (code, name, description, base_price, estimated_minutes) VALUES
('FULL_SVC', 'Full Periodic Service', 'Engine oil, oil filter, air filter, safety & brake inspection', 18500.00, 120),
('OIL_CHG', 'Express Oil & Filter Change', 'Synthetic/semi-synthetic oil replacement and oil filter check', 8500.00, 45),
('BRAKE_CHK', 'Brake System Service', 'Brake pad inspection, disc check, and brake fluid top-up', 6500.00, 60),
('AC_TUNING', 'A/C & Cabin Care', 'A/C performance check, cabin filter clean, and cooling check', 7200.00, 60),
('DIAG_SCAN', 'Computer Diagnostic Scan', 'OBD-II fault code scan and electrical health report', 4500.00, 40);