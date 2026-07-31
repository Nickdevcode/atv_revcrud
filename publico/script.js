const API = '/api/filmes';

const formulario = document.getElementById('formulario');
const tituloFormulario = document.getElementById('titulo-formulario');
const erroFormulario = document.getElementById('erro-formulario');
const campoId = document.getElementById('id-filme');
const campoTitulo = document.getElementById('titulo');
const campoGenero = document.getElementById('genero');
const campoDuracao = document.getElementById('duracao');
const campoClassificacao = document.getElementById('classificacao');
const botaoEnviar = document.getElementById('botao-enviar');
const textoBotaoEnviar = document.getElementById('texto-botao-enviar');
const botaoCancelar = document.getElementById('botao-cancelar');

const grade = document.getElementById('grade-filmes');
const contagem = document.getElementById('contagem-filmes');
const mensagemEstado = document.getElementById('mensagem-estado');

const dialogoApagar = document.getElementById('dialogo-apagar');
const alvoApagar = document.getElementById('alvo-apagar');
const confirmarApagar = document.getElementById('confirmar-apagar');
const cancelarApagar = document.getElementById('cancelar-apagar');

const aviso = document.getElementById('aviso');
const iconeAviso = document.getElementById('icone-aviso');
const textoAviso = document.getElementById('texto-aviso');

let filmeParaApagar = null;
let tempoAviso = null;

function escaparHtml(valor) {
  return String(valor).replace(
    /[&<>"']/g,
    (caractere) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[caractere]
  );
}

function formatarDuracao(minutos) {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;

  if (horas === 0) return `${resto}min`;
  if (resto === 0) return `${horas}h`;
  return `${horas}h ${resto}min`;
}

function mostrarAviso(mensagem, tipo = 'sucesso') {
  clearTimeout(tempoAviso);

  textoAviso.textContent = mensagem;
  aviso.classList.toggle('aviso--erro', tipo === 'erro');
  iconeAviso.querySelector('use').setAttribute('href', tipo === 'erro' ? '#icone-alerta' : '#icone-certo');
  aviso.hidden = false;

  tempoAviso = setTimeout(() => {
    aviso.hidden = true;
  }, 3200);
}

async function requisitar(endereco, opcoes = {}) {
  let resposta;

  try {
    resposta = await fetch(endereco, opcoes);
  } catch {
    throw new Error('Não foi possível falar com o servidor. Ele está rodando?');
  }

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(dados.erro || 'Algo deu errado na requisição.');
  }

  return dados;
}

function montarCartao(filme) {
  return `
    <article class="cartao">
      <div class="cartao__topo">
        <h3 class="cartao__titulo">${escaparHtml(filme.title)}</h3>
        <span class="cartao__id">#${filme.id}</span>
      </div>

      <div class="cartao__dados">
        <span class="etiqueta">
          <svg class="icone" aria-hidden="true"><use href="#icone-etiqueta" /></svg>
          ${escaparHtml(filme.genre)}
        </span>
        <span class="etiqueta">
          <svg class="icone" aria-hidden="true"><use href="#icone-relogio" /></svg>
          ${formatarDuracao(filme.duration)}
        </span>
        <span class="etiqueta etiqueta--classificacao" data-classificacao="${escaparHtml(filme.age_rating)}">
          ${filme.age_rating === 'Livre' ? 'Livre' : `${escaparHtml(filme.age_rating)} anos`}
        </span>
      </div>

      <div class="cartao__acoes">
        <button type="button" class="botao-icone" data-acao="editar" data-id="${filme.id}">
          <svg class="icone" aria-hidden="true"><use href="#icone-lapis" /></svg>
          Editar
        </button>
        <button type="button" class="botao-icone botao-icone--perigo" data-acao="apagar" data-id="${filme.id}">
          <svg class="icone" aria-hidden="true"><use href="#icone-lixeira" /></svg>
          Apagar
        </button>
      </div>
    </article>
  `;
}

async function carregarFilmes() {
  mensagemEstado.hidden = false;
  mensagemEstado.textContent = 'Carregando filmes...';

  try {
    const filmes = await requisitar(API);

    contagem.textContent = filmes.length;
    grade.innerHTML = filmes.map(montarCartao).join('');
    mensagemEstado.hidden = filmes.length > 0;

    if (filmes.length === 0) {
      mensagemEstado.textContent = 'Nenhum filme cadastrado ainda. Use o formulário ao lado para começar.';
    }
  } catch (erro) {
    grade.innerHTML = '';
    contagem.textContent = '0';
    mensagemEstado.hidden = false;
    mensagemEstado.textContent = erro.message;
  }
}

function limparFormulario() {
  formulario.reset();
  campoId.value = '';
  tituloFormulario.textContent = 'Adicionar filme';
  textoBotaoEnviar.textContent = 'Adicionar';
  botaoCancelar.hidden = true;
  erroFormulario.hidden = true;
}

async function iniciarEdicao(id) {
  try {
    const filme = await requisitar(`${API}/${id}`);

    campoId.value = filme.id;
    campoTitulo.value = filme.title;
    campoGenero.value = filme.genre;
    campoDuracao.value = filme.duration;
    campoClassificacao.value = filme.age_rating;

    tituloFormulario.textContent = `Editando #${filme.id}`;
    textoBotaoEnviar.textContent = 'Salvar alterações';
    botaoCancelar.hidden = false;
    erroFormulario.hidden = true;

    formulario.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    campoTitulo.focus();
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  }
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  erroFormulario.hidden = true;

  const id = campoId.value;
  const filme = {
    title: campoTitulo.value.trim(),
    genre: campoGenero.value.trim(),
    duration: Number(campoDuracao.value),
    age_rating: campoClassificacao.value,
  };

  botaoEnviar.disabled = true;

  try {
    await requisitar(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(filme),
    });

    mostrarAviso(id ? 'Filme atualizado com sucesso.' : 'Filme adicionado com sucesso.');
    limparFormulario();
    await carregarFilmes();
  } catch (erro) {
    erroFormulario.textContent = erro.message;
    erroFormulario.hidden = false;
  } finally {
    botaoEnviar.disabled = false;
  }
});

botaoCancelar.addEventListener('click', limparFormulario);

grade.addEventListener('click', (evento) => {
  const botao = evento.target.closest('button[data-acao]');
  if (!botao) return;

  const { acao, id } = botao.dataset;

  if (acao === 'editar') {
    iniciarEdicao(id);
    return;
  }

  const titulo = botao.closest('.cartao').querySelector('.cartao__titulo').textContent.trim();
  filmeParaApagar = { id, titulo };
  alvoApagar.textContent = titulo;
  dialogoApagar.showModal();
});

cancelarApagar.addEventListener('click', () => dialogoApagar.close());

confirmarApagar.addEventListener('click', async () => {
  if (!filmeParaApagar) return;

  confirmarApagar.disabled = true;

  try {
    await requisitar(`${API}/${filmeParaApagar.id}`, { method: 'DELETE' });
    mostrarAviso(`"${filmeParaApagar.titulo}" foi apagado.`);

    if (campoId.value === filmeParaApagar.id) limparFormulario();

    await carregarFilmes();
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
  } finally {
    confirmarApagar.disabled = false;
    filmeParaApagar = null;
    dialogoApagar.close();
  }
});

carregarFilmes();
