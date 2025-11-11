import { Router } from 'express';
import jwt from 'jsonwebtoken';
import 'dotenv/config';
import loginUser from '../controllers/loginController.js';

const route = Router();

route.post('/login', async (req, res) => {
  const { userName, userPassword } = req.body;
  const result = await loginUser(userName, userPassword);

  
  if (!result?.success) {
    const status = result?.status || 400;
    return res.status(status).json(result);
  }

  
  const token = jwt.sign(
    {
      userID: result.user.userID,
      userName: result.user.userName,
      role: result.user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  
  return res.json({
    success: true,
    message: 'Login lykkedes',
    user: result.user
  });
});


route.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: false
  });
  return res.json({ success: true, message: 'Logged out' });
});

export default route;
