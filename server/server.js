import http from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import app from './app.js';
import 'dotenv/config';

const PORT = Number(process.env.PORT) || 8080;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    credentials: true
  }
});


function getCookie(req, name) {
  const cookie = req?.headers?.cookie || '';
  const parts = cookie.split(';').map(s => s.trim());
  const kv = parts.find(p => p.startsWith(name + '='));
  return kv ? decodeURIComponent(kv.split('=')[1]) : null;
}


io.use((socket, next) => {
  try {
    const token = getCookie(socket.handshake, 'token');
    if (!token) return next(new Error('No token'));
    const user = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = user; 
    next();
  } catch (e) {
    next(new Error('Invalid token'));
  }
});


server.listen(PORT, () => {
  console.log('Server is running on port', PORT);
});

export { io };
