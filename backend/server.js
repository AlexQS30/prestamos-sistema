const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { testConnection, checkSampleData } = require('./config/database');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Middleware de log para debugging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// RUTAS TEMPORALES PARA REPORTES (colocar AL INICIO)
app.get('/api/reports/statistics', async (req, res) => {
    console.log('📊 Ruta temporal de estadísticas llamada');
    res.json({
        totalIncome: 5614,
        activeClients: 3,
        avgInterest: "13.3",
        paymentRate: "0.0"
    });
});

app.get('/api/reports/monthly-income/:year', async (req, res) => {
    console.log('📅 Ruta temporal de ingresos mensuales llamada');
    res.json([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5614]);
});

app.get('/api/reports/loans-distribution', async (req, res) => {
    console.log('📈 Ruta temporal de distribución llamada');
    res.json([
        { range: 'S/ 0 - 2,000', count: 0 },
        { range: 'S/ 2,001 - 5,000', count: 2 },
        { range: 'S/ 5,001 - 10,000', count: 1 },
        { range: 'S/ 10,001+', count: 0 }
    ]);
});

app.get('/api/reports/loans-by-status', async (req, res) => {
    console.log('📊 Ruta temporal de estados llamada');
    res.json([
        { status: 'Activo', count: 3, total_amount: 15000 },
        { status: 'Pagado', count: 0, total_amount: 0 },
        { status: 'Atrasado', count: 0, total_amount: 0 }
    ]);
});

app.get('/api/reports/payment-methods', async (req, res) => {
    console.log('💳 Ruta temporal de métodos de pago llamada');
    res.json([
        { payment_method: 'Efectivo', count: 2, total_amount: 2170 },
        { payment_method: 'Yape', count: 1, total_amount: 1310 },
        { payment_method: 'Transferencia', count: 1, total_amount: 1834 }
    ]);
});

// Ruta de health check - SIEMPRE funciona
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Servidor de préstamos funcionando',
        environment: process.env.NODE_ENV,
        timestamp: new Date().toISOString(),
        node_version: process.version
    });
});

// Ruta de test - SIEMPRE funciona
app.get('/api/test', (req, res) => {
    res.json({ 
        message: '✅ Servidor funcionando correctamente',
        timestamp: new Date().toISOString(),
        available_routes: [
            '/api/health',
            '/api/test', 
            '/api/auth/login',
            '/api/clients',
            '/api/loans',
            '/api/payments',
            '/api/reports/statistics'
        ]
    });
});

// CARGAR RUTAS DE API
console.log('🔄 Configurando rutas...');

try {
    console.log('📁 Cargando ruta auth...');
    const authRoutes = require('./routes/auth');
    app.use('/api/auth', authRoutes);
    console.log('✅ Ruta auth cargada');
} catch (error) {
    console.log('❌ Error cargando auth:', error.message);
}

try {
    console.log('📁 Cargando ruta clients...');
    const clientsRoutes = require('./routes/clients');
    app.use('/api/clients', clientsRoutes);
    console.log('✅ Ruta clients cargada');
} catch (error) {
    console.log('❌ Error cargando clients:', error.message);
}

try {
    console.log('📁 Cargando ruta loans...');
    const loansRoutes = require('./routes/loans');
    app.use('/api/loans', loansRoutes);
    console.log('✅ Ruta loans cargada');
} catch (error) {
    console.log('❌ Error cargando loans:', error.message);
}

try {
    console.log('📁 Cargando ruta payments...');
    const paymentsRoutes = require('./routes/payments');
    app.use('/api/payments', paymentsRoutes);
    console.log('✅ Ruta payments cargada');
} catch (error) {
    console.log('❌ Error cargando payments:', error.message);
}

try {
    console.log('📁 Cargando ruta notifications...');
    const notificationsRoutes = require('./routes/notifications');
    app.use('/api/notifications', notificationsRoutes);
    console.log('✅ Ruta notifications cargada');
} catch (error) {
    console.log('❌ Error cargando notifications:', error.message);
}

try {
    console.log('📁 Cargando ruta reports...');
    const reportsRoutes = require('./routes/reports');
    app.use('/api/reports', reportsRoutes);
    console.log('✅ Ruta reports cargada');
} catch (error) {
    console.log('❌ Error cargando reports:', error.message);
}

// Ruta de login página
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

// Servir aplicación frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error('Error del servidor:', err);
    res.status(500).json({ 
        message: 'Error interno del servidor',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

// Ruta no encontrada
app.use('*', (req, res) => {
    res.status(404).json({ 
        message: 'Ruta no encontrada',
        path: req.originalUrl,
        method: req.method
    });
});

// Función para inicializar con Docker
const initializeApp = async () => {
    console.log('🐳 Inicializando aplicación con Docker MySQL...');
    console.log('='.repeat(50));
    
    try {
        // Probar conexión a base de datos
        const dbConnected = await testConnection(3, 2000);
        
        if (dbConnected) {
            await checkSampleData();
            console.log('✅ Aplicación lista con base de datos MySQL Docker');
        } else {
            console.log('🚨 No se pudo conectar a MySQL');
            console.log('🔄 Usando datos en memoria temporalmente...');
        }
    } catch (error) {
        console.error('❌ Error durante inicialización:', error);
    }
    
    console.log('='.repeat(50));
};

// Inicializar la aplicación y luego iniciar el servidor
initializeApp().then(() => {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
        console.log(`📊 Entorno: ${process.env.NODE_ENV}`);
        console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
        console.log(`🔍 Test: http://localhost:${PORT}/api/test`);
        console.log(`🔍 Login: http://localhost:${PORT}/login`);
        console.log(`🏠 Dashboard: http://localhost:${PORT}/`);
        console.log(`📊 phpMyAdmin: http://localhost:8080`);
        console.log('');
        console.log('📊 URLs de Reportes para probar:');
        console.log(`   • http://localhost:${PORT}/api/reports/statistics`);
        console.log(`   • http://localhost:${PORT}/api/reports/monthly-income/2024`);
    });
}).catch(error => {
    console.error('❌ Error fatal inicializando la aplicación:', error);
    process.exit(1);
});