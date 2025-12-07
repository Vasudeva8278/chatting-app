const express = require('express');
const userController = require('../controllers/usercontrollers');
const usertokenverify = require('../utils/auth');




const router = express.Router();

router.post('/category', userController.addcategory);

router.post('/login', userController.userlogin);
router.post('/verifyotp', userController.veriyotp);
router.get('/users', usertokenverify, userController.getalluser);

// Message routes
router.post('/message/send', usertokenverify, userController.sendMessage);
router.get('/message/receive', usertokenverify, userController.getMessages);




module.exports = router