import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import 'dotenv/config';

import signUpRoute from './routes/signUpRoute.js';
import loginRoute from './routes/loginRoute.js';
import meRoute from './routes/meRoute.js'; 
import eventsRoute from './routes/eventsRoute.js';
import myEventsRoute from './routes/myEventsRoute.js';

const app = express();


app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());
app.use(cookieParser()); 

app.use('/api', signUpRoute);
app.use('/api', loginRoute);
app.use('/api', meRoute); 
app.use('/api', eventsRoute);
app.use('/api', myEventsRoute);


export default app;
