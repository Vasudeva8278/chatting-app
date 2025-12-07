const express = require('express');
const router = express.Router();
const userRouter = require('./routes/userRouter')
// Add your routes here
// Example: router.get('/api/users', (req, res) => { ... });
router.use('/api',userRouter);


module.exports = router;
