import { Router } from 'express';
import dbConnection from '../database/db.js';
import { verifyJWT, requireAdmin } from '../middlewares/authMiddleware.js';
import { createEvent, deleteEvent, joinEvent, unjoinEvent, listEvents } from '../controllers/eventController.js';

const route = Router();

route.get('/events', verifyJWT, async (req, res) => {
  const result = await listEvents();
  res.status(result.status).json(result.body);
});



route.post('/events', verifyJWT, requireAdmin, async (req, res) => {
  const result = await createEvent(req.body);
  res.status(result.status).json(result.body);
});



route.delete('/events/:id', verifyJWT, requireAdmin, async (req, res) => {
  const result = await deleteEvent(req.params.id);
  res.status(result.status).json(result.body);
});



route.post('/events/:id/join', verifyJWT, async (req, res) => {
  const result = await joinEvent(req.params.id, req.user?.userID);
  res.status(result.status).json(result.body);
});



route.delete('/events/:id/join', verifyJWT, async (req, res) => {
  const result = await unjoinEvent(req.params.id, req.user?.userID);
  res.status(result.status).json(result.body);
});



export default route;