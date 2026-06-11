const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-development-key';

exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authorized to access this route. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await prisma.user.findUnique({ where: { id: decoded.id } });
    
    if (!req.user) {
      return res.status(401).json({ error: 'User no longer exists.' });
    }

    if (req.user.isBanned) {
      return res.status(403).json({ error: 'Account banned.' });
    }

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Not authorized to access this route. Invalid token.' });
  }
};
