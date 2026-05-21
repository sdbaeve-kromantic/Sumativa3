const express = require('express');
const router  = express.Router();
const db      = require('./db');

// GET /api/clientes — obtener listado de clientes
router.get('/', async (req, res) => {
  try {
    const [clientes] = await db.execute('SELECT * FROM cliente');
    res.json({ ok: true, data: clientes });
  } catch (e) {
    res.status(500).json({ ok: false, mensaje: 'Error del servidor' });
  }
});

// GET /api/clientes/:id — obtener un cliente según su ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM cliente WHERE id_cliente = ?',
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ ok: false, mensaje: 'Cliente no encontrado' });

    res.json({ ok: true, data: rows[0] });
  } catch (e) {
    res.status(500).json({ ok: false, mensaje: 'Error del servidor' });
  }
});

// POST /api/clientes — crear cliente nuevo
router.post('/', async (req, res) => {
  const { nombre, email, telefono } = req.body;

  // Validar que los campos existan
  if (!nombre || !email || !telefono)
    return res.status(400).json({ ok: false, mensaje: 'nombre, email y telefono son obligatorios' });

  try {
    // Verificar email duplicado → 409 Conflict
    const [existe] = await db.execute(
      'SELECT id_cliente FROM cliente WHERE email = ?',
      [email]
    );
    if (existe.length > 0)
      return res.status(409).json({ ok: false, mensaje: 'El email ya está en uso' });

    const [result] = await db.execute(
      'INSERT INTO cliente (nombre, email, telefono) VALUES (?, ?, ?)',
      [nombre, email, telefono]
    );

    const [nuevo] = await db.execute(
      'SELECT * FROM cliente WHERE id_cliente = ?',
      [result.insertId]
    );
    res.status(201).json({ ok: true, data: nuevo[0] });
  } catch (e) {
    res.status(500).json({ ok: false, mensaje: 'Error del servidor' });
  }
});

// PUT /api/clientes/:id — actualizar datos de un cliente
router.put('/:id', async (req, res) => {
  const { nombre, email, telefono } = req.body;

  if (!nombre || !email || !telefono)
    return res.status(400).json({ ok: false, mensaje: 'nombre, email y telefono son obligatorios' });

  try {
    // Verificar que el cliente existe
    const [rows] = await db.execute(
      'SELECT * FROM cliente WHERE id_cliente = ?',
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ ok: false, mensaje: 'Cliente no encontrado' });

    // Verificar email duplicado en otro cliente
    const [existe] = await db.execute(
      'SELECT id_cliente FROM cliente WHERE email = ? AND id_cliente != ?',
      [email, req.params.id]
    );
    if (existe.length > 0)
      return res.status(409).json({ ok: false, mensaje: 'El email ya está en uso' });

    await db.execute(
      'UPDATE cliente SET nombre = ?, email = ?, telefono = ? WHERE id_cliente = ?',
      [nombre, email, telefono, req.params.id]
    );

    const [actualizado] = await db.execute(
      'SELECT * FROM cliente WHERE id_cliente = ?',
      [req.params.id]
    );
    res.json({ ok: true, data: actualizado[0] });
  } catch (e) {
    res.status(500).json({ ok: false, mensaje: 'Error del servidor' });
  }
});

// DELETE /api/clientes/:id — eliminar cliente
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.execute(
      'DELETE FROM cliente WHERE id_cliente = ?',
      [req.params.id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ ok: false, mensaje: 'Cliente no encontrado' });

    res.json({ ok: true, mensaje: 'Cliente eliminado' });
  } catch (e) {
    res.status(500).json({ ok: false, mensaje: 'Error del servidor' });
  }
});

module.exports = router;
