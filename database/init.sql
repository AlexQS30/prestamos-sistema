-- Crear base de datos (por si acaso)
CREATE DATABASE IF NOT EXISTS prestamos_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Usar la base de datos
USE prestamos_db;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    full_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Tabla de clientes
CREATE TABLE IF NOT EXISTS clients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    address TEXT,
    status ENUM('Activo', 'Inactivo') DEFAULT 'Activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Tabla de préstamos
CREATE TABLE IF NOT EXISTS loans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    interest_rate DECIMAL(5,2) NOT NULL,
    weekly_payment DECIMAL(10,2) NOT NULL,
    term_weeks INT NOT NULL,
    start_date DATE NOT NULL,
    total_paid DECIMAL(12,2) DEFAULT 0,
    status ENUM('Activo', 'Pagado', 'Atrasado') DEFAULT 'Activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tabla de pagos
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    loan_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_method ENUM('Efectivo', 'Transferencia', 'Yape', 'Plin', 'Otro') DEFAULT 'Efectivo',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (loan_id) REFERENCES loans(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Insertar usuario admin por defecto
INSERT IGNORE INTO users (username, password, email, full_name) 
VALUES (
    'admin', 
    '$2a$10$8K1p/a0dRTlB0Z6bZ8BzE.O6oQJ.kYQZ5VcZ5VcZ5VcZ5VcZ5VcZ5', -- admin123
    'admin@prestamos.com', 
    'Administrador del Sistema'
);

-- Insertar datos de ejemplo
INSERT IGNORE INTO clients (name, phone, email, address) VALUES
('Juan Pérez', '555-1234', 'juan@example.com', 'Av. Principal 123, Lima'),
('María García', '555-5678', 'maria@example.com', 'Calle Los Olivos 456, Lima'),
('Carlos López', '555-9012', 'carlos@example.com', 'Jr. Union 789, Lima');

INSERT IGNORE INTO loans (client_id, amount, interest_rate, weekly_payment, term_weeks, start_date) VALUES
(1, 5000.00, 10.00, 1310.00, 4, '2024-01-01'),
(2, 3000.00, 20.00, 860.00, 4, '2024-01-15'),
(3, 7000.00, 10.00, 1834.00, 4, '2024-01-10');

INSERT IGNORE INTO payments (loan_id, amount, payment_date, payment_method, notes) VALUES
(1, 1310.00, '2024-01-08', 'Efectivo', 'Pago semana 1'),
(1, 1310.00, '2024-01-15', 'Yape', 'Pago semana 2'),
(3, 1834.00, '2024-01-17', 'Transferencia', 'Pago semana 1'),
(2, 860.00, '2024-01-22', 'Efectivo', 'Pago semana 1');