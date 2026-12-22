const mysql = require('mysql2/promise');

// Create a connection pool using environment variables.
// Using a pool allows Express to reuse database connections efficiently.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'onyxview',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Verify database connectivity on server startup without leaking credentials.
async function testDatabaseConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    console.log(
      `Connected to MySQL database "${process.env.DB_NAME || 'onyxview'}" on ${process.env.DB_HOST || 'localhost'}:${Number(process.env.DB_PORT) || 3306}`
    );
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  testDatabaseConnection,
};
