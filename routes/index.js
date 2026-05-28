const express = require('express');
const router = express.Router();

// Mock authentication route
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // In a real app, validate credentials
  if (username && password) {
    res.json({ 
      token: 'mock-jwt-token', 
      user: { id: 1, name: username } 
    });
  } else {
    res.status(400).json({ message: 'Invalid credentials' });
  }
});

router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  
  // In a real app, save user to database
  if (name && email && password) {
    res.json({ 
      message: 'User registered successfully', 
      user: { id: 2, name }
    });
  } else {
    res.status(400).json({ message: 'Invalid registration data' });
  }
});

module.exports = router;