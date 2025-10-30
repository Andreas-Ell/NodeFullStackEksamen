import express from 'express';
import cors from 'cors';

const app = express();

app.use(cors());


app.get('/', (req, res) => {
    res.send(('test'));
});


const PORT = Number(process.env.PORT) || 8080;
app.listen(PORT, () => console.log("Server is running on port", PORT));