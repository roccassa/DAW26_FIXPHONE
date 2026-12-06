const express = require('express');
const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ ok: true, message: 'FixPhone API funcionando' });
});

module.exports = router;