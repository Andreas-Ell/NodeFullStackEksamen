import { Router } from 'express';
import { verifyJWT } from '../middlewares/authMiddleware.js';

const route = Router();


route.get('/me', verifyJWT, (req, res) => {
  const { userID, userName, role } = req.user;
  return res.json({
    authenticated: true,
    user: { userID, userName, role }
  });
});

export default route;
