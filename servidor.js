import 'dotenv/config';

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

import rotasFilmes from './rotas/filmes.js';
import { testarConexao } from './banco/conexao.js';

const pastaAtual = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORTA = Number(process.env.PORTA) || 3000;

app.use(express.json());
app.use(express.static(path.join(pastaAtual, 'publico')));
app.use('/api/filmes', rotasFilmes);

app.use((requisicao, resposta) => {
  resposta.status(404).json({ erro: 'Rota não encontrada.' });
});

app.use((erro, requisicao, resposta, proximo) => {
  console.error('Erro na requisição:', erro.message);
  resposta.status(500).json({ erro: 'Erro interno no servidor. Confira o terminal.' });
});

try {
  await testarConexao();
  console.log('Conectado ao banco de dados com sucesso.');

  app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
  });
} catch (erro) {
  console.error('Não foi possível conectar ao banco de dados.');
  console.error(erro.message);
  console.error('Confira os dados do arquivo .env e se você está na rede do servidor.');
  process.exit(1);
}
