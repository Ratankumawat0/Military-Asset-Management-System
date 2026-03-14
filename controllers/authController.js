const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Base = require('../models/Base');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const user = await User.findOne({ 
      where: { username },
      include: [{ model: Base, as: 'assignedBase', required: false }]
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    if (!user.isActive) {
      return res.status(401).json({ error: 'Account is deactivated.' });
    }

    const isValid = await user.validatePassword(password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, assignedBaseId: user.assignedBaseId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        assignedBaseId: user.assignedBaseId,
        assignedBase: user.assignedBase || null
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Base, as: 'assignedBase', required: false }]
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const logout = async (req, res) => {
  res.json({ message: 'Logout successful' });
};

module.exports = { login, getProfile, logout };