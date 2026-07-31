import mysql from 'mysql2/promise';

export const TABELA = 'filmes_NicolasCarvalho';

export const conexao = mysql.createPool({
  host: process.env.BANCO_HOST,
  port: Number(process.env.BANCO_PORTA) || 3306,
  user: process.env.BANCO_USUARIO,
  password: process.env.BANCO_SENHA,
  database: process.env.BANCO_NOME,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
});

export async function testarConexao() {
  const ligacao = await conexao.getConnection();
  ligacao.release();
}
