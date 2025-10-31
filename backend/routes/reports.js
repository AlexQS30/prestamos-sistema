const express = require('express');
const { pool } = require('../config/database');
const router = express.Router();

console.log('📊 Ruta reports inicializada');

// Obtener estadísticas generales
router.get('/statistics', async (req, res) => {
    try {
        console.log('📈 Solicitando estadísticas generales');
        
        const [totalIncome] = await pool.execute(`
            SELECT COALESCE(SUM(amount), 0) as total 
            FROM payments
        `);
        
        const [activeClients] = await pool.execute(`
            SELECT COUNT(*) as count 
            FROM clients 
            WHERE status = 'Activo'
        `);
        
        const [avgInterest] = await pool.execute(`
            SELECT COALESCE(AVG(interest_rate), 0) as avg 
            FROM loans 
            WHERE status = 'Activo'
        `);
        
        const [paymentRate] = await pool.execute(`
            SELECT 
                COALESCE(
                    (SELECT COUNT(*) FROM loans WHERE status = 'Pagado') * 100.0 / 
                    NULLIF((SELECT COUNT(*) FROM loans), 0), 
                0) as rate
        `);
        
        const statistics = {
            totalIncome: totalIncome[0].total,
            activeClients: activeClients[0].count,
            avgInterest: parseFloat(avgInterest[0].avg).toFixed(1),
            paymentRate: parseFloat(paymentRate[0].rate).toFixed(1)
        };
        
        console.log('📊 Estadísticas calculadas:', statistics);
        res.json(statistics);
        
    } catch (error) {
        console.error('❌ Error obteniendo estadísticas:', error);
        res.status(500).json({ message: 'Error obteniendo estadísticas' });
    }
});

// Obtener datos para gráfico de ingresos mensuales
router.get('/monthly-income/:year', async (req, res) => {
    try {
        const { year } = req.params;
        console.log(`📅 Solicitando ingresos mensuales para año: ${year}`);
        
        const [results] = await pool.execute(`
            SELECT 
                MONTH(payment_date) as month,
                COALESCE(SUM(amount), 0) as total
            FROM payments 
            WHERE YEAR(payment_date) = ?
            GROUP BY MONTH(payment_date)
            ORDER BY month
        `, [year]);
        
        console.log(`📋 Resultados brutos de ingresos:`, results);
        
        // Rellenar meses faltantes con cero
        const monthlyData = Array.from({ length: 12 }, (_, i) => {
            const monthData = results.find(r => r.month === i + 1);
            return monthData ? parseFloat(monthData.total) : 0;
        });
        
        console.log(`📊 Datos mensuales procesados:`, monthlyData);
        res.json(monthlyData);
        
    } catch (error) {
        console.error('❌ Error obteniendo ingresos mensuales:', error);
        res.status(500).json({ message: 'Error obteniendo ingresos mensuales' });
    }
});

// Obtener distribución de préstamos por monto
router.get('/loans-distribution', async (req, res) => {
    try {
        console.log('📊 Solicitando distribución de préstamos');
        
        const [results] = await pool.execute(`
            SELECT 
                CASE 
                    WHEN amount <= 2000 THEN 'S/ 0 - 2,000'
                    WHEN amount <= 5000 THEN 'S/ 2,001 - 5,000'
                    WHEN amount <= 10000 THEN 'S/ 5,001 - 10,000'
                    ELSE 'S/ 10,001+'
                END as range,
                COUNT(*) as count
            FROM loans 
            GROUP BY range
            ORDER BY MIN(amount)
        `);
        
        console.log('📈 Distribución de préstamos:', results);
        res.json(results);
        
    } catch (error) {
        console.error('❌ Error obteniendo distribución de préstamos:', error);
        res.status(500).json({ message: 'Error obteniendo distribución de préstamos' });
    }
});

// Obtener préstamos por estado
router.get('/loans-by-status', async (req, res) => {
    try {
        console.log('📊 Solicitando préstamos por estado');
        
        const [results] = await pool.execute(`
            SELECT 
                status,
                COUNT(*) as count,
                COALESCE(SUM(amount), 0) as total_amount
            FROM loans 
            GROUP BY status
        `);
        
        console.log('📈 Préstamos por estado:', results);
        res.json(results);
        
    } catch (error) {
        console.error('❌ Error obteniendo préstamos por estado:', error);
        res.status(500).json({ message: 'Error obteniendo préstamos por estado' });
    }
});

// Obtener métodos de pago
router.get('/payment-methods', async (req, res) => {
    try {
        console.log('📊 Solicitando métodos de pago');
        
        const [results] = await pool.execute(`
            SELECT 
                payment_method,
                COUNT(*) as count,
                COALESCE(SUM(amount), 0) as total_amount
            FROM payments 
            GROUP BY payment_method
        `);
        
        console.log('📈 Métodos de pago:', results);
        res.json(results);
        
    } catch (error) {
        console.error('❌ Error obteniendo métodos de pago:', error);
        res.status(500).json({ message: 'Error obteniendo métodos de pago' });
    }
});

// Reporte detallado
router.get('/detailed', async (req, res) => {
    try {
        const { type, startDate, endDate } = req.query;
        
        console.log(`📊 Solicitando reporte detallado:`, { type, startDate, endDate });
        
        let dateFormat, groupBy;
        
        switch (type) {
            case 'weekly':
                dateFormat = '%Y-%u';
                groupBy = 'WEEK(payment_date)';
                break;
            case 'monthly':
                dateFormat = '%Y-%m';
                groupBy = 'MONTH(payment_date)';
                break;
            case 'yearly':
                dateFormat = '%Y';
                groupBy = 'YEAR(payment_date)';
                break;
            default:
                dateFormat = '%Y-%m';
                groupBy = 'MONTH(payment_date)';
        }
        
        const [results] = await pool.execute(`
            SELECT 
                DATE_FORMAT(p.payment_date, ?) as period,
                COUNT(DISTINCT p.loan_id) as loans_count,
                COUNT(p.id) as payments_count,
                COALESCE(SUM(p.amount), 0) as total_collected,
                COUNT(DISTINCT c.id) as clients_served
            FROM payments p
            JOIN loans l ON p.loan_id = l.id
            JOIN clients c ON l.client_id = c.id
            WHERE p.payment_date BETWEEN ? AND ?
            GROUP BY period
            ORDER BY p.payment_date
        `, [dateFormat, startDate, endDate]);
        
        console.log('📈 Reporte detallado generado:', results);
        res.json(results);
        
    } catch (error) {
        console.error('❌ Error generando reporte detallado:', error);
        res.status(500).json({ message: 'Error generando reporte detallado' });
    }
});

module.exports = router;