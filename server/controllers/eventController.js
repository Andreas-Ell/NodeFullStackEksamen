import dbConnection from '../database/db.js';
import { io } from '../server.js'; 



export async function listEvents() {
  try {
    const connection = await dbConnection();
    const [rows] = await connection.execute(
      'SELECT eventID, title, location, description, capacity, seats_taken FROM events'
    );
    await connection.end();

    return { status: 200, body: { success: true, events: rows } };
  } catch (err) {
    return { status: 500, body: { success: false, message: 'Serverfejl ved hentning af events' } };
  }
}



export async function createEvent(body) {
  try {
    const { title, location = null, description = null, capacity } = body || {};

    if (!title || typeof title !== 'string') {
      return { status: 400, body: { success: false, message: 'title er påkrævet' } };
    }

    const cap = Number(capacity);
    if (!Number.isInteger(cap) || cap < 1) {
      return { status: 400, body: { success: false, message: 'capacity skal være et heltal >= 1' } };
    }

    const connection = await dbConnection();

    const [result] = await connection.execute(
      'INSERT INTO events (title, location, description, capacity, seats_taken) VALUES (?, ?, ?, ?, 0)',
      [title, location, description, cap]
    );

    const insertId = result.insertId;
    const [rows] = await connection.execute(
      'SELECT eventID, title, location, description, capacity, seats_taken FROM events WHERE eventID = ?',
      [insertId]
    );
    await connection.end();

    return { status: 200, body: { success: true, event: rows[0] } };
  } catch (err) {
    return { status: 500, body: { success: false, message: 'Serverfejl ved oprettelse af event' } };
  }
}



export async function deleteEvent(id) {
  try {
    const eventID = Number(id);
    if (!Number.isInteger(eventID)) {
      return { status: 400, body: { success: false, message: 'Ugyldigt eventID' } };
    }

    const connection = await dbConnection();
    const [result] = await connection.execute('DELETE FROM events WHERE eventID = ?', [eventID]);
    await connection.end();

    if (result.affectedRows === 0) {
      return { status: 404, body: { success: false, message: 'Event ikke fundet' } };
    }

    return { status: 200, body: { success: true } };
  } catch (err) {
    return { status: 500, body: { success: false, message: 'Serverfejl ved sletning af event' } };
  }
}



export async function joinEvent(id, userID) {
  try {
    const eventID = Number(id);
    if (!Number.isInteger(eventID)) {
      return { status: 400, body: { success: false, message: 'Ugyldigt eventID' } };
    }
    if (!userID) {
      return { status: 401, body: { success: false, message: 'Ikke logget ind' } };
    }

    const connection = await dbConnection();
    try {
      await connection.beginTransaction();

      
      const [upd] = await connection.execute(
        'UPDATE events SET seats_taken = seats_taken + 1 WHERE eventID = ? AND seats_taken < capacity',
        [eventID]
      );
      if (upd.affectedRows === 0) {
        await connection.rollback();
        return { status: 409, body: { success: false, message: 'Eventet er fuldt eller findes ikke' } };
      }

      
      try {
        await connection.execute(
          'INSERT INTO event_signups (eventID, userID) VALUES (?, ?)',
          [eventID, userID]
        );
      } catch (e) {
        if (e?.code === 'ER_DUP_ENTRY' || e?.errno === 1062) {
          
          await connection.execute(
            'UPDATE events SET seats_taken = seats_taken - 1 WHERE eventID = ?',
            [eventID]
          );
          await connection.rollback();
          return { status: 409, body: { success: false, message: 'Du er allerede tilmeldt dette event' } };
        }
        throw e;
      }

      await connection.commit();

      const [rows] = await connection.execute(
        'SELECT eventID, title, location, description, capacity, seats_taken FROM events WHERE eventID = ?',
        [eventID]
      );


      io.emit('event:update', {
        eventID,
        seats_taken: rows[0].seats_taken,
        capacity: rows[0].capacity
      });

      return { status: 200, body: { success: true, event: rows[0] } };
    } catch (innerErr) {
      try { await connection.rollback(); } catch {}
      throw innerErr;
    } finally {
      try { await connection.end(); } catch {}
    }
  } catch (err) {
    return { status: 500, body: { success: false, message: 'Serverfejl ved tilmelding' } };
  }
}




export async function unjoinEvent(id, userID) {
  try {
    const eventID = Number(id);
    if (!Number.isInteger(eventID)) {
      return { status: 400, body: { success: false, message: 'Ugyldigt eventID' } };
    }
    if (!userID) {
      return { status: 401, body: { success: false, message: 'Ikke logget ind' } };
    }

    const connection = await dbConnection();
    try {
      await connection.beginTransaction();

      
      const [del] = await connection.execute(
        'DELETE FROM event_signups WHERE eventID = ? AND userID = ?',
        [eventID, userID]
      );
      if (del.affectedRows === 0) {
        await connection.rollback();
        return { status: 409, body: { success: false, message: 'Du er ikke tilmeldt dette event' } };
      }

      
      await connection.execute(
        'UPDATE events SET seats_taken = seats_taken - 1 WHERE eventID = ? AND seats_taken > 0',
        [eventID]
      );

      await connection.commit();

      const [rows] = await connection.execute(
        'SELECT eventID, title, location, description, capacity, seats_taken FROM events WHERE eventID = ?',
        [eventID]
      );

      io.emit('event:update', {
        eventID,
        seats_taken: rows[0].seats_taken,
        capacity: rows[0].capacity
      });

      return { status: 200, body: { success: true, event: rows[0] } };
    } catch (innerErr) {
      try { await connection.rollback(); } catch {}
      throw innerErr;
    } finally {
      try { await connection.end(); } catch {}
    }
  } catch (err) {
    return { status: 500, body: { success: false, message: 'Serverfejl ved framelding' } };
  }
}
