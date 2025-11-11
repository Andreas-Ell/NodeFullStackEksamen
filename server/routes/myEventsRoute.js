import { Router } from 'express';
import { verifyJWT } from '../middlewares/authMiddleware.js';
import dbConnection from '../database/db.js';

const route = Router();

// Returnér events som den aktuelle (auth) bruger er tilmeldt
route.get('/my-events', verifyJWT, async (req, res) => {
  try {
    const userID = req.user.userID; // fra JWT
    const db = await dbConnection();

    const [rows] = await db.execute(
      `SELECT e.eventID, e.title, e.location, e.description, e.capacity, e.seats_taken
       FROM events e
       JOIN event_signups s ON e.eventID = s.eventID
       WHERE s.userID = ?`,
      [userID]
    );

    await db.end();
    return res.json({ success: true, events: rows });
  } catch (err) {
    console.error('my-events error:', err);
    return res.status(500).json({ success: false, message: 'Serverfejl' });
  }
});

export default route;
