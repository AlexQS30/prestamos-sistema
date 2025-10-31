const express = require('express');
const { pool } = require('../config/database');
const router = express.Router();

console.log('🔔 Ruta notifications inicializada');

// Obtener próximos vencimientos
router.get('/upcoming', async (req, res) => {
    try {
        const [results] = await pool.execute(`
            SELECT 
                l.id as loan_id,
                c.name as client_name,
                c.phone,
                l.weekly_payment,
                DATE_ADD(l.start_date, INTERVAL (l.term_weeks - 
                    (SELECT COUNT(*) FROM payments p WHERE p.loan_id = l.id)) WEEK) as next_payment_date,
                DATEDIFF(
                    DATE_ADD(l.start_date, INTERVAL (l.term_weeks - 
                    (SELECT COUNT(*) FROM payments p WHERE p.loan_id = l.id)) WEEK),
                    CURDATE()
                ) as days_until_due
            FROM loans l
            JOIN clients c ON l.client_id = c.id
            WHERE l.status = 'Activo'
            HAVING days_until_due BETWEEN 0 AND 7
            ORDER BY days_until_due ASC
        `);
        
        res.json(results);
    } catch (error) {
        console.error('Error obteniendo recordatorios:', error);
        res.status(500).json({ message: 'Error obteniendo recordatorios' });
    }
});

// Enviar recordatorio (simulado)
router.post('/send-reminder', async (req, res) => {
    try {
        const { clientId, message } = req.body;
        
        // Aquí integrarías con WhatsApp API, SMS, o Email
        console.log(`📱 Recordatorio enviado a cliente ${clientId}: ${message}`);
        
        res.json({ 
            success: true, 
            message: 'Recordatorio enviado exitosamente (simulado)',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error enviando recordatorio:', error);
        res.status(500).json({ message: 'Error enviando recordatorio' });
    }
});

module.exports = router;