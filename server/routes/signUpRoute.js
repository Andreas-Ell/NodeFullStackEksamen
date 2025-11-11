import { Router } from 'express';
import signUpUser from '../controllers/signUpController.js';

const route = Router();



route.post('/signup', async (req, res) => {
  const { userName, userPassword } = req.body;        
  const result = await signUpUser(userName, userPassword);  
  res.json(result);                                  
});


export default route;