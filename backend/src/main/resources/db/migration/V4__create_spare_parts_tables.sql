CREATE TABLE spare_parts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    part_code VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    category VARCHAR(50) NOT NULL,
    unit_price DECIMAL(12, 2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    reorder_level INT NOT NULL DEFAULT 10,
    supplier_name VARCHAR(120),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_parts_category (category),
    INDEX idx_parts_stock (stock_quantity)
);

CREATE TABLE spare_part_movements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    part_id BIGINT NOT NULL,
    movement_type VARCHAR(20) NOT NULL,
    quantity_delta INT NOT NULL,
    reference_code VARCHAR(60),
    notes VARCHAR(255),
    actor_email VARCHAR(150) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_movement_part FOREIGN KEY (part_id) REFERENCES spare_parts(id),
    INDEX idx_movements_part (part_id)
);

CREATE TABLE job_part_usages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_card_id BIGINT NOT NULL,
    part_id BIGINT NOT NULL,
    quantity_used INT NOT NULL,
    unit_price DECIMAL(12, 2) NOT NULL,
    line_total DECIMAL(12, 2) NOT NULL,
    used_by_email VARCHAR(150) NOT NULL,
    used_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usage_job FOREIGN KEY (job_card_id) REFERENCES service_job_cards(id),
    CONSTRAINT fk_usage_part FOREIGN KEY (part_id) REFERENCES spare_parts(id),
    INDEX idx_usage_job (job_card_id)
);

INSERT INTO spare_parts (part_code, name, category, unit_price, stock_quantity, reorder_level, supplier_name) VALUES
('PRT-OIL-01', 'Full Synthetic Engine Oil (4L)', 'LUBRICANTS', 9800.00, 35, 10, 'Lanka Lubricants'),
('PRT-FLT-01', 'Spin-On Oil Filter', 'FILTERS', 1850.00, 50, 15, 'Sakura Auto Parts'),
('PRT-FLT-02', 'Cabin Air Filter', 'FILTERS', 2400.00, 8, 10, 'Sakura Auto Parts'),
('PRT-BRK-01', 'Ceramic Front Brake Pad Set', 'BRAKES', 7600.00, 18, 6, 'Akebono Lanka'),
('PRT-SPK-01', 'Iridium Spark Plug (Single)', 'IGNITION', 2950.00, 6, 12, 'Denso Ceylon');