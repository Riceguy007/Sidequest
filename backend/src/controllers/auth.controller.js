const prisma = require('../lib/prisma');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-development-key';

exports.register = async (req, res) => {
  try {
    const { username, phoneNumber, realName } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { phoneNumber }]
      }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Username or Phone Number already exists.' });
    }

    const user = await prisma.user.create({
      data: {
        username,
        phoneNumber,
        realName,
      }
    });

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ user, token });
  } catch (error) {
    res.status(500).json({ error: 'Failed to register user.', details: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    const user = await prisma.user.findUnique({
      where: { phoneNumber }
    });

    if (!user) {
      return res.status(401).json({ error: 'User with this phone number not found.' });
    }

    if (user.isBanned) {
      return res.status(403).json({ error: 'This account has been banned due to policy violations.' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ user, token });
  } catch (error) {
    res.status(500).json({ error: 'Failed to login.', details: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
