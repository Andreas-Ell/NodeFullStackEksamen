import mysql from 'mysql2/promise';

async function db() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'dit_password',
    database: 'dit_database_navn'
  });
};