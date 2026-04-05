const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.post('/message', chatbotController.sendMessage);

module.exports = router;