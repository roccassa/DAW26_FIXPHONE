const express = require('express');
const authRouter = require('./authRouter');
const clientesRouter = require('./clientesRouter');
const tecnicosRouter = require('./tecnicosRouter');
const ordenesRouter = require('./ordenesRouter');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ ok: true, message: 'FixPhone API funcionando' });
});

router.use('/auth', authRouter);
router.use('/clientes', clientesRouter);
router.use('/tecnicos', tecnicosRouter);
router.use('/ordenes', ordenesRouter);

module.exports = router;