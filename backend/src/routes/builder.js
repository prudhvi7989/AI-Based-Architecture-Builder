const router = require('express').Router();
const { generate, getHistory } = require('../controllers/builderController');
const auth = require('../middleware/authMiddleware');

router.post('/generate', auth, generate);
router.get('/history', auth, getHistory);

module.exports = router;
