import dbConnection from '../database/db.js';
import bcrypt from 'bcrypt';

async function loginUser(userName, userPassword) {
  try {
    if (!userName || !userPassword) {
      return { success: false, status: 400, message: 'Brugernavn og adgangskode er påkrævet' };
    }

    const connection = await dbConnection();

    const [rows] = await connection.execute(
      'SELECT userID, userName, userPassword, role FROM users WHERE userName = ? LIMIT 1',
      [userName]
    );

    await connection.end();

    if (!rows || rows.length === 0) {
      return { success: false, status: 401, message: 'Forkert brugernavn eller adgangskode' };
    }

    const user = rows[0];

    const passwordOk = await bcrypt.compare(userPassword, user.userPassword);
    if (!passwordOk) {
      return { success: false, status: 401, message: 'Forkert brugernavn eller adgangskode' };
    }

   
    return {
      success: true,
      message: 'Login lykkedes',
      user: { userID: user.userID, userName: user.userName, role: user.role }
    };
  } catch (error) {
    return { success: false, status: 500, message: 'Der opstod en fejl under login' };
  }
}

export default loginUser;
