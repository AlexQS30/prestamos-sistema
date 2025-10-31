const express = require('express');
const { pool } = require('../config/database');
const router = express.Router();

console.log('💳 Ruta payments inicializada con MySQL');

// Obtener todos los pagos con información del préstamo y cliente
router.get('/', async (req, res) => {
    try {
        console.log('📋 Obteniendo historial de pagos desde MySQL');
        const [payments] = await pool.execute(`
            SELECT p.*, l.id as loan_id, c.name as client_name 
            FROM payments p 
            JOIN loans l ON p.loan_id = l.id 
            JOIN clients c ON l.client_id = c.id 
            ORDER BY p.payment_date DESC, p.created_at DESC
        `);
        
        res.json(payments);
    } catch (error) {
        console.error('Error obteniendo pagos:', error);
        res.status(500).json({ message: 'Error obteniendo pagos' });
    }
});

// Crear nuevo pago
router.post('/', async (req, res) => {
    try {
        const { loan_id, amount, payment_date, payment_method, notes } = req.body;
        
        console.log('➕ Registrando nuevo pago para préstamo:', loan_id);
        
        const [result] = await pool.execute(
            `INSERT INTO payments (loan_id, amount, payment_date, payment_method, notes) 
             VALUES (?, ?, ?, ?, ?)`,
            [loan_id, amount, payment_date, payment_method, notes]
        );
        
        // Actualizar el total pagado en el préstamo
        await pool.execute(
            `UPDATE loans SET total_paid = total_paid + ? WHERE id = ?`,
            [amount, loan_id]
        );
        
        res.json({ 
            id: result.insertId, 
            message: 'Pago registrado exitosamente'
        });
    } catch (error) {
        console.error('Error registrando pago:', error);
        res.status(500).json({ message: 'Error registrando pago' });
    }
});

// Obtener pagos por préstamo
router.get('/loan/:loanId', async (req, res) => {
    try {
        const { loanId } = req.params;
        
        const [payments] = await pool.execute(`
            SELECT p.*, c.name as client_name 
            FROM payments p 
            JOIN loans l ON p.loan_id = l.id 
            JOIN clients c ON l.client_id = c.id 
            WHERE p.loan_id = ? 
            ORDER BY p.payment_date DESC
        `, [loanId]);
        
        res.json(payments);
    } catch (error) {
        console.error('Error obteniendo pagos del préstamo:', error);
        res.status(500).json({ message: 'Error obteniendo pagos del préstamo' });
    }
});

module.exports = router;