import jwt from 'jsonwebtoken';
import 'dotenv/config';

export function verifyJWT(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ authenticated: false, message: 'No token' });

    const userData = jwt.verify(token, process.env.JWT_SECRET);
    req.user = userData; 
    next();
  } catch (err) {
    return res.status(401).json({ authenticated: false, message: 'Invalid token' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
}
