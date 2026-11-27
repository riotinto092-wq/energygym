const fichas = [
  {
    codigo: 'A',
    nome: 'Peito e tríceps',
    itens: ['Supino reto', 'Crucifixo na máquina', 'Tríceps na polia']
  },
  {
    codigo: 'B',
    nome: 'Costas e bíceps',
    itens: ['Puxada frontal', 'Remada baixa', 'Rosca direta']
  },
  {
    codigo: 'C',
    nome: 'Pernas e glúteos',
    itens: ['Leg press', 'Cadeira extensora', 'Mesa flexora', 'Elevação pélvica']
  }
];

const porId = id => document.getElementById(id);
const chave = 'maromba-fit-v1';

let dados = { marcados: {}, historico: [] };
let ativa;

// Recupera o histórico e as marcações da sessão anterior.
try {
  const salvo = JSON.parse(localStorage.getItem(chave));

  if (salvo && salvo.marcados && Array.isArray(salvo.historico)) {
    dados = salvo;
  }
} catch {
  porId('status').textContent = 'O armazenamento local está indisponível.';
}

function salvar() {
  try {
    localStorage.setItem(chave, JSON.stringify(dados));
  } catch {
    porId('status').textContent =
      'Os dados ficaram disponíveis apenas nesta página.';
  }
}

function elemento(tag, texto, classe) {
  const el = document.createElement(tag);
  el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

function historico() {
  const painel = porId('history');
  painel.replaceChildren();

  if (!dados.historico.length) {
    painel.textContent = 'Seu primeiro treino concluído aparecerá aqui.';
  }

  for (const registro of dados.historico) {
    const linha = elemento('div', '', 'entry');
    const dataFormatada = new Date(registro.data).toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short'
    });

    linha.append(
      elemento('strong', registro.nome),
      elemento('time', dataFormatada)
    );

    painel.append(linha);
  }
}

function abrir(ficha) {
  ativa = ficha;

  // Cada ficha tem sua própria lista de exercícios já marcados.
  const feitos = dados.marcados[ficha.codigo] ||= [];

  porId('detail').hidden = false;
  porId('code').textContent = 'FICHA ' + ficha.codigo;
  porId('name').textContent = ficha.nome;
  porId('list').replaceChildren();

  function atualizar() {
    const todosFeitos = ficha.itens.every(item => feitos.includes(item));
    porId('finish').disabled = !todosFeitos;
  }

  for (const item of ficha.itens) {
    const linha = document.createElement('label');
    const caixa = document.createElement('input');

    caixa.type = 'checkbox';
    caixa.checked = feitos.includes(item);

    caixa.onchange = () => {
      if (caixa.checked) {
        feitos.push(item);
      } else {
        feitos.splice(feitos.indexOf(item), 1);
      }

      salvar();
      atualizar();
    };

    linha.append(caixa, item);
    porId('list').append(linha);
  }

  atualizar();

  for (const card of porId('cards').children) {
    const selecionada = card.dataset.codigo === ficha.codigo;
    card.setAttribute('aria-expanded', String(selecionada));
  }

  porId('detail').scrollIntoView({ block: 'nearest' });
}

// Monta os cartões a partir da lista de fichas.
for (const ficha of fichas) {
  const card = elemento('button', '', 'card');

  card.dataset.codigo = ficha.codigo;
  card.setAttribute('aria-controls', 'detail');
  card.setAttribute('aria-expanded', 'false');

  card.append(
    elemento('span', 'Ficha ' + ficha.codigo, 'tag'),
    elemento('strong', ficha.nome),
    elemento('span', ficha.itens.length + ' exercícios · Abrir ficha')
  );

  card.onclick = () => abrir(ficha);
  porId('cards').append(card);
}

// Registra a sessão e libera a ficha para o próximo treino.
porId('finish').onclick = () => {
  if (!ativa || porId('finish').disabled) return;

  dados.historico.unshift({
    nome: ativa.nome,
    data: new Date().toISOString()
  });

  delete dados.marcados[ativa.codigo];

  porId('status').textContent = 'Treino concluído e adicionado ao histórico.';

  salvar();
  abrir(ativa);
  historico();
  ativarAba('historico');
};

historico();

const abas = [...document.querySelectorAll('.tab')];
const secoes = [...document.querySelectorAll('.tab-panel')];

function ativarAba(id) {
  for (const aba of abas) {
    const ativa = aba.dataset.section === id;
    aba.classList.toggle('active', ativa);
    aba.setAttribute('aria-current', ativa ? 'page' : 'false');
    aba.setAttribute('aria-selected', String(ativa));
    aba.tabIndex = ativa ? 0 : -1;
  }

  for (const secao of secoes) {
    secao.hidden = secao.id !== id;
  }

  history.replaceState(null, '', '#' + id);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

for (const aba of abas) {
  aba.addEventListener('click', event => {
    event.preventDefault();
    ativarAba(aba.dataset.section);
  });
}

const inicial = location.hash.slice(1);
ativarAba(secoes.some(secao => secao.id === inicial) ? inicial : 'fichas');