// src/authMiddleware.js
// Verifica que la petición traiga un token JWT válido
// Si no hay token o es inválido → responde 401 Unauthorized

const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {
  // El token viene en el header: Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ ok: false, mensaje: 'Acceso denegado: token no proporcionado' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (e) {
    res.status(401).json({ ok: false, mensaje: 'Token inválido o expirado' });
  }
}

module.exports = verificarToken;