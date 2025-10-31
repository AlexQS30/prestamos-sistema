const mysql = require('mysql2/promise');
require('dotenv').config();

// Configuración CORREGIDA para Docker MySQL (sin opciones inválidas)
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'rootpassword',
    database: process.env.DB_NAME || 'prestamos_db',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    timezone: '+00:00'
    // Removidas las opciones que causaban warnings
};

console.log('🔧 Configurando conexión a MySQL Docker...');
console.log(`   Host: ${dbConfig.host}:${dbConfig.port}`);
console.log(`   Database: ${dbConfig.database}`);

const pool = mysql.createPool(dbConfig);

// Función mejorada para probar conexión
const testConnection = async (maxRetries = 3, retryDelay = 2000) => {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`🔌 Intentando conectar a MySQL (intento ${attempt}/${maxRetries})...`);
            const connection = await pool.getConnection();
            
            console.log('✅ Conexión a MySQL establecida correctamente');
            
            // Verificar la base de datos - FORMA CORREGIDA
            const [databases] = await connection.execute(`SHOW DATABASES LIKE '${dbConfig.database}'`);
            if (databases.length > 0) {
                console.log(`📊 Base de datos "${dbConfig.database}" encontrada`);
                
                // Verificar tablas - FORMA CORREGIDA
                const [tables] = await connection.execute(
                    `SELECT TABLE_NAME FROM information_schema.tables WHERE table_schema = '${dbConfig.database}'`
                );
                
                console.log(`📋 Tablas encontradas: ${tables.length}`);
                
                if (tables.length > 0) {
                    console.log('🎯 Tablas disponibles:', tables.map(t => t.TABLE_NAME).join(', '));
                }
            } else {
                console.log(`❌ Base de datos "${dbConfig.database}" no encontrada`);
            }
            
            connection.release();
            return true;
            
        } catch (error) {
            console.log(`❌ Intento ${attempt} fallado: ${error.message}`);
            
            if (attempt < maxRetries) {
                console.log(`⏳ Reintentando en ${retryDelay/1000} segundos...`);
                await new Promise(resolve => setTimeout(resolve, retryDelay));
            } else {
                console.log('🚨 No se pudo conectar a MySQL después de varios intentos');
                return false;
            }
        }
    }
};
// Función para verificar datos de ejemplo
const checkSampleData = async () => {
    try {
        console.log('🔍 Verificando datos de ejemplo...');
        
        // Verificar usuarios
        const [users] = await pool.execute('SELECT COUNT(*) as count FROM users');
        console.log(`👤 Usuarios en sistema: ${users[0].count}`);
        
        // Verificar clientes
        const [clients] = await pool.execute('SELECT COUNT(*) as count FROM clients');
        console.log(`👥 Clientes registrados: ${clients[0].count}`);
        
        // Verificar préstamos
        const [loans] = await pool.execute('SELECT COUNT(*) as count FROM loans');
        console.log(`💰 Préstamos activos: ${loans[0].count}`);
        
        // Verificar pagos
        const [payments] = await pool.execute('SELECT COUNT(*) as count FROM payments');
        console.log(`💳 Pagos registrados: ${payments[0].count}`);
        
        return true;
    } catch (error) {
        console.error('❌ Error verificando datos:', error.message);
        return false;
    }
};

module.exports = { pool, testConnection, checkSampleData };

module.exports = { pool, testConnection, checkSampleData };