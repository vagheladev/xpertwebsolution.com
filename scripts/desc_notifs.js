const mysql = require('mysql2/promise');
mysql.createPool({
  host: '127.0.0.1',
  port: 3306,
  user: 'pma_admin',
  password: 'MyNewStrongPass123!',
  database: 'xwsai_db'
}).query('DESCRIBE notifications')
  .then(([r]) => console.log('NOTIFICATIONS SCHEMA:', r))
  .catch(e => console.error(e));
