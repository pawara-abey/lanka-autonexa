CREATE TABLE fuel_types (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(80) NOT NULL,
    unit_price DECIMAL(12, 2) NOT NULL,
    stock_litres DECIMAL(14, 3) NOT NULL DEFAULT 0.000,
    tank_capacity_litres DECIMAL(14, 3) NOT NULL DEFAULT 10000.000,
    low_stock_threshold_litres DECIMAL(14, 3) NOT NULL DEFAULT 500.000,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_fuel_types_code (code)
);

CREATE TABLE fuel_pumps (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pump_code VARCHAR(30) NOT NULL UNIQUE,
    pump_name VARCHAR(80) NOT NULL,
    fuel_type_id BIGINT NOT NULL,
    status VARCHAR(25) NOT NULL DEFAULT 'AVAILABLE',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_pump_fuel_type FOREIGN KEY (fuel_type_id) REFERENCES fuel_types(id),
    INDEX idx_pumps_status (status)
);

CREATE TABLE fuel_refills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fuel_type_id BIGINT NOT NULL,
    litres_added DECIMAL(14, 3) NOT NULL,
    supplier_name VARCHAR(120),
    delivery_reference VARCHAR(80),
    recorded_by_email VARCHAR(150) NOT NULL,
    refilled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_refill_fuel_type FOREIGN KEY (fuel_type_id) REFERENCES fuel_types(id),
    INDEX idx_refills_fuel_type (fuel_type_id)
);

CREATE TABLE fuel_sales (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    receipt_number VARCHAR(40) NOT NULL UNIQUE,
    pump_id BIGINT NOT NULL,
    fuel_type_id BIGINT NOT NULL,
    attendant_email VARCHAR(150) NOT NULL,
    litres DECIMAL(14, 3) NOT NULL,
    unit_price DECIMAL(12, 2) NOT NULL,
    total_amount DECIMAL(14, 2) NOT NULL,
    payment_method VARCHAR(25) NOT NULL,
    sold_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sale_pump FOREIGN KEY (pump_id) REFERENCES fuel_pumps(id),
    CONSTRAINT fk_sale_fuel_type FOREIGN KEY (fuel_type_id) REFERENCES fuel_types(id),
    INDEX idx_sales_sold_at (sold_at),
    INDEX idx_sales_attendant (attendant_email)
);

INSERT INTO fuel_types (code, name, unit_price, stock_litres, tank_capacity_litres, low_stock_threshold_litres) VALUES
('PETROL_92', 'Petrol 92 Octane', 332.00, 3500.000, 10000.000, 600.000),
('PETROL_95', 'Petrol 95 Octane', 379.00, 2200.000, 8000.000, 500.000),
('AUTO_DIESEL', 'Auto Diesel', 283.00, 4800.000, 12000.000, 800.000),
('SUPER_DIESEL', 'Super Diesel', 313.00, 1800.000, 8000.000, 400.000),
('KEROSENE', 'Kerosene', 185.00, 900.000, 4000.000, 200.000);
