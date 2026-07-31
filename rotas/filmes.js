import { Router } from 'express';
import { conexao, TABELA } from '../banco/conexao.js';

const rotas = Router();

const CLASSIFICACOES = ['Livre', '10', '12', '14', '16', '18'];

function validarFilme(corpo) {
  const erros = [];

  const titulo = String(corpo.title ?? '').trim();
  const genero = String(corpo.genre ?? '').trim();
  const duracao = Number(corpo.duration);
  const classificacao = String(corpo.age_rating ?? '').trim();

  if (!titulo) erros.push('O título é obrigatório.');
  else if (titulo.length > 150) erros.push('O título deve ter no máximo 150 caracteres.');

  if (!genero) erros.push('O gênero é obrigatório.');
  else if (genero.length > 60) erros.push('O gênero deve ter no máximo 60 caracteres.');

  if (!Number.isInteger(duracao) || duracao <= 0) {
    erros.push('A duração deve ser um número inteiro de minutos maior que zero.');
  } else if (duracao > 1000) {
    erros.push('A duração deve ser menor que 1000 minutos.');
  }

  if (!CLASSIFICACOES.includes(classificacao)) {
    erros.push(`A classificação etária deve ser uma destas: ${CLASSIFICACOES.join(', ')}.`);
  }

  return {
    erros,
    filme: { title: titulo, genre: genero, duration: duracao, age_rating: classificacao },
  };
}

rotas.get('/', async (requisicao, resposta) => {
  const [filmes] = await conexao.query(`SELECT * FROM ${TABELA} ORDER BY id DESC`);
  resposta.json(filmes);
});

rotas.get('/:id', async (requisicao, resposta) => {
  const [filmes] = await conexao.query(`SELECT * FROM ${TABELA} WHERE id = ?`, [
    requisicao.params.id,
  ]);

  if (filmes.length === 0) {
    return resposta.status(404).json({ erro: 'Filme não encontrado.' });
  }

  resposta.json(filmes[0]);
});

rotas.post('/', async (requisicao, resposta) => {
  const { erros, filme } = validarFilme(requisicao.body);

  if (erros.length > 0) {
    return resposta.status(400).json({ erro: erros.join(' ') });
  }

  const [resultado] = await conexao.query(
    `INSERT INTO ${TABELA} (title, genre, duration, age_rating) VALUES (?, ?, ?, ?)`,
    [filme.title, filme.genre, filme.duration, filme.age_rating]
  );

  resposta.status(201).json({ id: resultado.insertId, ...filme });
});

rotas.put('/:id', async (requisicao, resposta) => {
  const { erros, filme } = validarFilme(requisicao.body);

  if (erros.length > 0) {
    return resposta.status(400).json({ erro: erros.join(' ') });
  }

  const [resultado] = await conexao.query(
    `UPDATE ${TABELA} SET title = ?, genre = ?, duration = ?, age_rating = ? WHERE id = ?`,
    [filme.title, filme.genre, filme.duration, filme.age_rating, requisicao.params.id]
  );

  if (resultado.affectedRows === 0) {
    return resposta.status(404).json({ erro: 'Filme não encontrado.' });
  }

  resposta.json({ id: Number(requisicao.params.id), ...filme });
});

rotas.delete('/:id', async (requisicao, resposta) => {
  const [resultado] = await conexao.query(`DELETE FROM ${TABELA} WHERE id = ?`, [
    requisicao.params.id,
  ]);

  if (resultado.affectedRows === 0) {
    return resposta.status(404).json({ erro: 'Filme não encontrado.' });
  }

  resposta.json({ mensagem: 'Filme apagado com sucesso.' });
});

export default rotas;
