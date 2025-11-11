import dbConnection from '../database/db.js';
import bcrypt from 'bcrypt';


async function signUpUser(userName, userPassword) {
    try {

    const hashPassword = await bcrypt.hash(userPassword, 10);

    const connection = await dbConnection();
    
    const sql = 'INSERT INTO users (userName, userPassword, role) VALUES (?, ?, ?)';
    await connection.execute(sql, [userName, hashPassword, 'user']);

    await connection.end();

    return { success: true, message: 'User created successfully' };
  } catch (error) {
    if (error?.errno === 1062 || error?.code === 'ER_DUP_ENTRY') {
    return { success: false, status: 409, message: 'Brugernavnet er allerede i brug' };
    }
    return { success: false, status: 500, message: 'Failed to create user' };
  }
}

export default signUpUser;


