const express = require('express');
const { pool } = require('../config/database');
const router = express.Router();

console.log('💰 Ruta loans inicializada con MySQL');

// Obtener todos los préstamos con información del cliente
router.get('/', async (req, res) => {
    try {
        console.log('📋 Obteniendo lista de préstamos desde MySQL');
        const [loans] = await pool.execute(`
            SELECT l.*, c.name as client_name 
            FROM loans l 
            JOIN clients c ON l.client_id = c.id 
            ORDER BY l.created_at DESC
        `);
        
        res.json(loans);
    } catch (error) {
        console.error('Error obteniendo préstamos:', error);
        res.status(500).json({ message: 'Error obteniendo préstamos' });
    }
});

// Crear nuevo préstamo
router.post('/', async (req, res) => {
    try {
        const { client_id, amount, interest_rate, weekly_payment, term_weeks, start_date } = req.body;
        
        console.log('➕ Creando nuevo préstamo para cliente:', client_id);
        
        const [result] = await pool.execute(
            `INSERT INTO loans (client_id, amount, interest_rate, weekly_payment, term_weeks, start_date) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [client_id, amount, interest_rate, weekly_payment, term_weeks, start_date]
        );
        
        res.json({ 
            id: result.insertId, 
            message: 'Préstamo creado exitosamente'
        });
    } catch (error) {
        console.error('Error creando préstamo:', error);
        res.status(500).json({ message: 'Error creando préstamo' });
    }
});

// Obtener préstamos por cliente
router.get('/client/:clientId', async (req, res) => {
    try {
        const { clientId } = req.params;
        
        const [loans] = await pool.execute(`
            SELECT l.*, c.name as client_name 
            FROM loans l 
            JOIN clients c ON l.client_id = c.id 
            WHERE l.client_id = ? 
            ORDER BY l.created_at DESC
        `, [clientId]);
        
        res.json(loans);
    } catch (error) {
        console.error('Error obteniendo préstamos del cliente:', error);
        res.status(500).json({ message: 'Error obteniendo préstamos del cliente' });
    }
});

module.exports = router;