const formTarefa      = document.getElementById('form-tarefa');
const campoNome       = document.getElementById('nome-tarefa');
const campoPrioridade = document.getElementById('prioridade');
const mensagemErro    = document.getElementById('mensagem-erro');

const listaPendentes = document.getElementById('lista-pendentes');
const listaConcluidas = document.getElementById('lista-concluidas');
const avisoVazioPendentes  = document.querySelector('#aviso-vazio-pendentes');
const avisoVazioConcluidas = document.querySelector('#aviso-vazio-concluidas');

const contadorPendentes  = document.getElementById('contador-pendentes');
const contadorConcluidas = document.getElementById('contador-concluidas');
const barraProgresso     = document.querySelector('#barra-progresso');
const textoProgresso     = document.querySelector('#texto-progresso');

const PRIORIDADES = {
  alta: {
    rotulo: 'Alta',
    cartao: ['border-red-500', 'bg-red-50'],
    selo:   ['bg-red-100', 'text-red-800']
  },
  media: {
    rotulo: 'Média',
    cartao: ['border-yellow-400', 'bg-yellow-50'],
    selo:   ['bg-yellow-100', 'text-yellow-800']
  },
  baixa: {
    rotulo: 'Baixa',
    cartao: ['border-green-500', 'bg-green-50'],
    selo:   ['bg-green-100', 'text-green-800']
  }
};

const CLASSES_CAMPO_ERRO   = ['border-red-500', 'ring-2', 'ring-red-200'];
const CLASSES_CAMPO_NORMAL = ['border-slate-300'];

const CLASSES_BTN_CONCLUIR = [
  'flex-1', 'rounded-lg', 'bg-indigo-700', 'px-3', 'py-1.5', 'text-sm', 'font-bold',
  'text-white', 'hover:bg-indigo-800', 'sm:flex-none'
];
const CLASSES_BTN_EXCLUIR = [
  'flex-1', 'rounded-lg', 'border', 'border-slate-300', 'bg-white', 'px-3', 'py-1.5',
  'text-sm', 'font-bold', 'text-slate-700', 'hover:bg-slate-100', 'sm:flex-none'
];

function mostrarErro(texto) {
  mensagemErro.textContent = texto;
  mensagemErro.classList.remove('hidden');

  campoNome.classList.remove(...CLASSES_CAMPO_NORMAL);
  campoNome.classList.add(...CLASSES_CAMPO_ERRO);
  campoNome.setAttribute('aria-invalid', 'true');
  campoNome.focus();
}

function limparErro() {
  mensagemErro.classList.add('hidden');

  campoNome.classList.remove(...CLASSES_CAMPO_ERRO);
  campoNome.classList.add(...CLASSES_CAMPO_NORMAL);
  campoNome.removeAttribute('aria-invalid');
}

function atualizarInterface() {
  const pendentes  = listaPendentes.children.length;
  const concluidas = listaConcluidas.children.length;
  const total      = pendentes + concluidas;

  contadorPendentes.textContent  = pendentes;
  contadorConcluidas.textContent = concluidas;

  if (pendentes === 0) {
    avisoVazioPendentes.classList.remove('hidden');
  } else {
    avisoVazioPendentes.classList.add('hidden');
  }

  if (concluidas === 0) {
    avisoVazioConcluidas.classList.remove('hidden');
  } else {
    avisoVazioConcluidas.classList.add('hidden');
  }

  const percentual = total === 0 ? 0 : Math.round((concluidas / total) * 100);
  barraProgresso.style.width = percentual + '%';
  barraProgresso.setAttribute('aria-valuenow', percentual);
  textoProgresso.textContent = percentual + '% das tarefas concluídas';
}

function criarBotao(texto, classes, aoClicar) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = texto;
  botao.classList.add(...classes);
  botao.addEventListener('click', aoClicar);
  return botao;
}

function criarInfoTarefa(nome, chavePrioridade) {
  const prioridade = PRIORIDADES[chavePrioridade];

  const info = document.createElement('div');
  info.classList.add('flex', 'min-w-0', 'flex-col', 'items-start', 'gap-1');

  const titulo = document.createElement('span');
  titulo.classList.add('max-w-full', 'break-words', 'font-bold');
  titulo.textContent = nome;

  const selo = document.createElement('span');
  selo.classList.add('rounded-full', 'px-2.5', 'py-0.5', 'text-xs', 'font-bold');
  selo.classList.add(...prioridade.selo);
  selo.textContent = 'Prioridade ' + prioridade.rotulo;

  info.appendChild(titulo);
  info.appendChild(selo);
  return info;
}

function criarCartaoPendente(nome, chavePrioridade) {
  const prioridade = PRIORIDADES[chavePrioridade];

  const cartao = document.createElement('li');
  cartao.classList.add(
    'flex', 'flex-col', 'gap-3', 'rounded-xl', 'border-l-4', 'p-4',
    'sm:flex-row', 'sm:items-center', 'sm:justify-between'
  );
  cartao.classList.add(...prioridade.cartao);

  cartao.dataset.nome = nome;
  cartao.dataset.prioridade = chavePrioridade;

  const botoes = document.createElement('div');
  botoes.classList.add('flex', 'gap-2', 'sm:shrink-0');

  botoes.appendChild(criarBotao('Concluir', CLASSES_BTN_CONCLUIR, function () {
    concluirTarefa(cartao);
  }));
  botoes.appendChild(criarBotao('Excluir', CLASSES_BTN_EXCLUIR, function () {
    excluirTarefa(cartao);
  }));

  cartao.appendChild(criarInfoTarefa(nome, chavePrioridade));
  cartao.appendChild(botoes);
  return cartao;
}

function criarCartaoConcluido(nome, chavePrioridade, data, hora) {
  const prioridade = PRIORIDADES[chavePrioridade];

  const cartao = document.createElement('li');
  cartao.classList.add('rounded-xl', 'border-l-4', 'p-4');
  cartao.classList.add(...prioridade.cartao);

  const registro = document.createElement('p');
  registro.classList.add('mt-2', 'text-sm', 'text-slate-600');
  registro.textContent = 'Concluída em ' + data + ' às ' + hora;

  cartao.appendChild(criarInfoTarefa(nome, chavePrioridade));
  cartao.appendChild(registro);
  return cartao;
}

function adicionarTarefa(evento) {
  evento.preventDefault();

  const nome = campoNome.value.trim();

  if (nome === '') {
    mostrarErro('Digite o nome da tarefa antes de adicionar.');
    return;
  }

  limparErro();
  listaPendentes.appendChild(criarCartaoPendente(nome, campoPrioridade.value));

  formTarefa.reset();
  campoNome.focus();
  atualizarInterface();
}

function excluirTarefa(cartao) {
  cartao.remove();
  atualizarInterface();
}

function concluirTarefa(cartao) {
  const agora = new Date();
  const data = agora.toLocaleDateString('pt-BR');
  const hora = agora.toLocaleTimeString('pt-BR');

  const registro = criarCartaoConcluido(
    cartao.dataset.nome,
    cartao.dataset.prioridade,
    data,
    hora
  );

  cartao.remove();
  listaConcluidas.appendChild(registro);
  atualizarInterface();
}

formTarefa.addEventListener('submit', adicionarTarefa);
campoNome.addEventListener('input', limparErro);

atualizarInterface();
