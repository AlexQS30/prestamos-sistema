const express = require('express');
const router = express.Router();

console.log('🔑 Ruta auth inicializada');

// Login simple
router.post('/login', (req, res) => {
    console.log('📨 Login attempt received:', req.body);
    res.json({
        token: 'jwt-token-' + Date.now(),
        user: {
            id: 1,
            username: 'admin',
            email: 'admin@prestamos.com',
            full_name: 'Administrador del Sistema'
        }
    });
});

// Verificar token
router.get('/verify', (req, res) => {
    res.json({ valid: true, user: { username: 'admin' } });
});

module.exports = router;