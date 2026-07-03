const mysql = require('mysql2');
require('dotenv').config();

// Configuração do Pool para Produção
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'webcelseguros_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Teste de conexão ao iniciar
pool.getConnection((err, connection) => {
    if (err) {
        if (err.code === 'PROTOCOL_CONNECTION_LOST') {
            console.error('ERRO DB: A conexão com o banco foi fechada.');
        }
        if (err.code === 'ER_CON_COUNT_ERROR') {
            console.error('ERRO DB: O banco tem muitas conexões ativas.');
        }
        if (err.code === 'ECONNREFUSED') {
            console.error('ERRO DB: Conexão recusada. Verifique IP/Porta/Firewall.');
        }
        console.error('ERRO CRÍTICO NO DB:', err);
    } else {
        console.log('✅ Conectado ao MySQL com sucesso.');
    }
    if (connection) connection.release();
});

const promisePool = pool.promise();

module.exports = promisePool;