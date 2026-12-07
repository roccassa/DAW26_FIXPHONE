const express = require('express');
const authRouter = require('./authRouter');
const clientesRouter = require('./clientesRouter');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ ok: true, message: 'FixPhone API funcionando' });
});

router.use('/auth', authRouter);
router.use('/clientes', clientesRouter);

module.exports = router;