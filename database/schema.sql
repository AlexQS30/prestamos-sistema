-- database/schema.sql
CREATE DATABASE IF NOT EXISTS prestamos_db;
USE prestamos_db;

-- Tabla de usuarios
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    full_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de clientes
CREATE TABLE clients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Activo', 'Inactivo') DEFAULT 'Activo'
);

-- Tabla de préstamos
CREATE TABLE loans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT,
    amount DECIMAL(10,2) NOT NULL,
    interest_rate DECIMAL(5,2) NOT NULL,
    weekly_payment DECIMAL(10,2) NOT NULL,
    term_weeks INT NOT NULL,
    start_date DATE NOT NULL,
    total_paid DECIMAL(10,2) DEFAULT 0,
    status ENUM('Activo', 'Pagado', 'Atrasado') DEFAULT 'Activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES clients(id)
);

-- Tabla de pagos
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    loan_id INT,
    amount DECIMAL(10,2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_method ENUM('Efectivo', 'Transferencia', 'Yape', 'Plin', 'Otro'),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (loan_id) REFERENCES loans(id)
);

-- Insertar usuario admin por defecto
INSERT INTO users (username, password, email, full_name) 
VALUES ('admin', '$2a$10$8K1p/a0dRTlB0Z6bZ8BzE.O6oQJ.kYQZ5VcZ5VcZ5VcZ5VcZ5VcZ5', 'admin@prestamos.com', 'Administrador');