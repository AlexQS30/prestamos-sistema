const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
    let connection;
    try {
        // Conectar sin especificar base de datos
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            port: process.env.DB_PORT || 3306
        });

        console.log('🔗 Conectado a MySQL server');

        // Crear base de datos si no existe
        await connection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        console.log(`✅ Base de datos '${process.env.DB_NAME}' creada/verificada`);

        // Usar la base de datos
        await connection.execute(`USE ${process.env.DB_NAME}`);

        // Crear tablas
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                email VARCHAR(100),
                full_name VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // ... resto del schema (copiar de schema.sql)

        console.log('✅ Tablas creadas exitosamente');
        console.log('🎉 Setup de base de datos completado!');

    } catch (error) {
        console.error('❌ Error en setup de base de datos:', error);
    } finally {
        if (connection) await connection.end();
    }
}

setupDatabase();