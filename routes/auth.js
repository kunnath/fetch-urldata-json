const express = require('express');
const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username && password) {
    return res.json({ 
      token: 'mock-jwt-token', 
      user: { id: 1, name: username } 
    });
  }
  
  res.status(400).json({ message: 'Invalid credentials' });
});

router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  
  if (name && email && password) {
    return res.json({ 
      message: 'User registered successfully', 
      user: { id: 2, name }
    });
  }
  
  res.status(400).json({ message: 'Invalid registration data' });
});

module.exports = router;