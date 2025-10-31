const express = require('express');
const { pool } = require('../config/database');
const router = express.Router();

console.log('👥 Ruta clients inicializada con MySQL');

// Obtener todos los clientes
router.get('/', async (req, res) => {
    try {
        console.log('📋 Obteniendo lista de clientes desde MySQL');
        const [clients] = await pool.execute(`
            SELECT * FROM clients 
            ORDER BY created_at DESC
        `);
        
        res.json(clients);
    } catch (error) {
        console.error('Error obteniendo clientes:', error);
        res.status(500).json({ message: 'Error obteniendo clientes' });
    }
});

// Crear nuevo cliente
router.post('/', async (req, res) => {
    try {
        const { name, phone, email, address } = req.body;
        
        console.log('➕ Creando nuevo cliente:', name);
        
        const [result] = await pool.execute(
            'INSERT INTO clients (name, phone, email, address) VALUES (?, ?, ?, ?)',
            [name, phone, email, address]
        );
        
        res.json({ 
            id: result.insertId, 
            message: 'Cliente creado exitosamente',
            client: { id: result.insertId, name, phone, email, address, status: 'Activo' }
        });
    } catch (error) {
        console.error('Error creando cliente:', error);
        res.status(500).json({ message: 'Error creando cliente' });
    }
});

// Actualizar cliente
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, email, address, status } = req.body;
        
        await pool.execute(
            'UPDATE clients SET name = ?, phone = ?, email = ?, address = ?, status = ? WHERE id = ?',
            [name, phone, email, address, status, id]
        );
        
        res.json({ message: 'Cliente actualizado exitosamente' });
    } catch (error) {
        console.error('Error actualizando cliente:', error);
        res.status(500).json({ message: 'Error actualizando cliente' });
    }
});

module.exports = router;