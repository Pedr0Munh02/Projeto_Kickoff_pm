// ---------------------------------------------------------
// MENU DO CELULAR: abre e fecha ao clicar no botão ☰
// ---------------------------------------------------------
const menuBotao = document.getElementById('menuBotao');
const menu = document.getElementById('menu');

if (menuBotao && menu) {
  menuBotao.addEventListener('click', () => {
    const aberto = menu.classList.toggle('aberto');
    menuBotao.setAttribute('aria-expanded', aberto);
  });
}

// ---------------------------------------------------------
// RODAPÉ: escreve o ano atual automaticamente
// ---------------------------------------------------------
const anoElemento = document.getElementById('ano');

if (anoElemento) {
  anoElemento.textContent = new Date().getFullYear();
}

// =========================================================
// ETAPA 8 - PÁGINA DE RESÍDUOS
// =========================================================

// Protege a página: troca símbolos como < e > por texto seguro
function escaparHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto || '';
  return div.innerHTML;
}

// Monta o HTML de um card de resíduo
function criarCardResiduo(residuo) {
  return `
    <article class="card card-residuo">
      <span class="badge">${escaparHtml(residuo.categoria)}</span>
      <h3>${escaparHtml(residuo.nome)}</h3>
      <p>${escaparHtml(residuo.descricao)}</p>
      <p class="card-exemplos"><strong>Exemplos:</strong> ${escaparHtml(residuo.exemplos)}</p>
      <button type="button" class="botao botao-verde card-botao" data-id="${residuo.id}">
        Ver orientações
      </button>
    </article>
  `;
}

// Busca os resíduos na API e mostra na tela
async function carregarResiduos(busca = '') {
  const lista = document.getElementById('listaResiduos');
  const mensagem = document.getElementById('mensagemResiduos');

  mensagem.textContent = 'Carregando...';
  lista.innerHTML = '';

  try {
    const resposta = await fetch('/api/residuos?busca=' + encodeURIComponent(busca));

    if (!resposta.ok) {
      throw new Error('Falha na requisição');
    }

    const residuos = await resposta.json();

    if (residuos.length === 0) {
      mensagem.textContent = 'Nenhum resíduo encontrado para essa pesquisa.';
      return;
    }

    mensagem.textContent = residuos.length === 1
      ? '1 resíduo encontrado.'
      : residuos.length + ' resíduos encontrados.';

    lista.innerHTML = residuos.map(criarCardResiduo).join('');
  } catch (erro) {
    console.error(erro);
    mensagem.textContent = 'Não foi possível carregar os resíduos. Verifique se o servidor está rodando.';
  }
}

// Só executa se estivermos na página de resíduos
if (document.getElementById('listaResiduos')) {
  const formBusca = document.getElementById('formBuscaResiduos');
  const campoBusca = document.getElementById('campoBusca');

  // Carrega todos os resíduos ao abrir a página
  carregarResiduos();

  // Pesquisa ao clicar em "Pesquisar" ou apertar Enter
  formBusca.addEventListener('submit', (evento) => {
    evento.preventDefault();
    carregarResiduos(campoBusca.value.trim());
  });
}

// =========================================================
// ETAPA 9 - ORIENTAÇÕES DE DESCARTE (JANELA COM DETALHES)
// =========================================================

// Monta o HTML com os detalhes de um resíduo
function criarDetalhesResiduo(residuo) {
  let pontosHtml;

  if (residuo.pontos.length === 0) {
    pontosHtml = '<p>Nenhum ponto de coleta cadastrado para este material.</p>';
  } else {
    const itens = residuo.pontos.map((ponto) => `
      <li>
        <strong>${escaparHtml(ponto.nome)}</strong><br>
        ${escaparHtml(ponto.endereco)} - ${escaparHtml(ponto.bairro)}, ${escaparHtml(ponto.cidade)}
      </li>
    `).join('');

        pontosHtml = `
      <ul class="modal-pontos">${itens}</ul>
      <p class="modal-aviso">Pontos de exemplo, com dados fictícios usados para testes.</p>
      <p class="modal-link">
        <a href="/pontos-coleta.html?residuo=${residuo.id}">Ver na página de pontos de coleta →</a>
      </p>
    `;
  }

  return `
    <span class="badge">${escaparHtml(residuo.categoria)}</span>
    <h2>${escaparHtml(residuo.nome)}</h2>
    <p>${escaparHtml(residuo.descricao)}</p>

    <div class="modal-bloco">
      <h3>Como separar e preparar para o descarte</h3>
      <p>${escaparHtml(residuo.orientacao_descarte)}</p>
    </div>

    <div class="modal-bloco modal-bloco-alerta">
      <h3>Cuidados necessários</h3>
      <p>${escaparHtml(residuo.cuidados)}</p>
    </div>

    <div class="modal-bloco">
      <h3>Exemplos de materiais</h3>
      <p>${escaparHtml(residuo.exemplos)}</p>
    </div>

    <div class="modal-bloco">
      <h3>Onde descartar</h3>
      ${pontosHtml}
    </div>
  `;
}

// Abre a janela e carrega os detalhes do resíduo na API
async function abrirDetalhesResiduo(id) {
  const modal = document.getElementById('modalResiduo');
  const conteudo = document.getElementById('modalConteudo');

  conteudo.innerHTML = '<p class="mensagem">Carregando...</p>';
  modal.showModal();

  try {
    const resposta = await fetch('/api/residuos/' + id);

    if (!resposta.ok) {
      throw new Error('Falha na requisição');
    }

    const residuo = await resposta.json();
    conteudo.innerHTML = criarDetalhesResiduo(residuo);
  } catch (erro) {
    console.error(erro);
    conteudo.innerHTML = '<p class="mensagem">Não foi possível carregar as orientações.</p>';
  }
}

// Liga os botões e o fechamento da janela (só na página de resíduos)
if (document.getElementById('modalResiduo')) {
  const modalResiduo = document.getElementById('modalResiduo');
  const modalFechar = document.getElementById('modalFechar');
  const listaCards = document.getElementById('listaResiduos');

  // Os cards são criados pelo JavaScript, então escutamos os cliques na lista inteira
  listaCards.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.card-botao');

    if (botao) {
      abrirDetalhesResiduo(botao.dataset.id);
    }
  });

  // Fecha ao clicar no botão "Fechar"
  modalFechar.addEventListener('click', () => modalResiduo.close());

  // Fecha ao clicar na área escura fora da janela
  modalResiduo.addEventListener('click', (evento) => {
    if (evento.target === modalResiduo) {
      modalResiduo.close();
    }
  });
}

// =========================================================
// ETAPA 10 - PÁGINA DE PONTOS DE COLETA
// =========================================================

// Monta o HTML de um card de ponto de coleta
function criarCardPonto(ponto) {
  let aceitosHtml;

  if (ponto.residuos_aceitos.length === 0) {
    aceitosHtml = '<p>Nenhum material cadastrado.</p>';
  } else {
    aceitosHtml = ponto.residuos_aceitos
      .map((residuo) => `<span class="badge">${escaparHtml(residuo.nome)}</span>`)
      .join('');
  }

  return `
    <article class="card card-ponto">
      <h3>${escaparHtml(ponto.nome)}</h3>
      <p class="ponto-local">
        📍 ${escaparHtml(ponto.endereco)}<br>
        ${escaparHtml(ponto.bairro)} - ${escaparHtml(ponto.cidade)}
      </p>
      <p>${escaparHtml(ponto.descricao)}</p>
      <p class="aceitos-titulo"><strong>Aceita:</strong></p>
      <div class="aceitos">${aceitosHtml}</div>
    </article>
  `;
}

// Busca os pontos na API e mostra na tela.
// O parâmetro "filtros" já está pronto para a Etapa 11 (por enquanto fica vazio).
async function carregarPontos(filtros = {}) {
  const lista = document.getElementById('listaPontos');
  const mensagem = document.getElementById('mensagemPontos');

  mensagem.textContent = 'Carregando...';
  lista.innerHTML = '';

  // Monta a parte final do endereço (?cidade=...&bairro=...) só com os filtros preenchidos
  const parametros = new URLSearchParams();
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor) {
      parametros.append(chave, valor);
    }
  }
  const textoParametros = parametros.toString();
  const endereco = '/api/pontos' + (textoParametros ? '?' + textoParametros : '');

  try {
    const resposta = await fetch(endereco);

    if (!resposta.ok) {
      throw new Error('Falha na requisição');
    }

    const pontos = await resposta.json();

    if (pontos.length === 0) {
      mensagem.textContent = 'Nenhum ponto de coleta encontrado.';
      return;
    }

    mensagem.textContent = pontos.length === 1
      ? '1 ponto de coleta encontrado.'
      : pontos.length + ' pontos de coleta encontrados.';

    lista.innerHTML = pontos.map(criarCardPonto).join('');
  } catch (erro) {
    console.error(erro);
    mensagem.textContent = 'Não foi possível carregar os pontos de coleta. Verifique se o servidor está rodando.';
  }
}

// =========================================================
// ETAPA 11 - FILTROS DOS PONTOS DE COLETA
// =========================================================

// Preenche a lista "Tipo de resíduo" com os resíduos do banco
async function carregarOpcoesResiduos() {
  const select = document.getElementById('filtroResiduo');

  try {
    const resposta = await fetch('/api/residuos');

    if (!resposta.ok) {
      throw new Error('Falha na requisição');
    }

    const residuos = await resposta.json();

    for (const residuo of residuos) {
      const opcao = document.createElement('option');
      opcao.value = residuo.id;
      opcao.textContent = residuo.nome;
      select.appendChild(opcao);
    }
  } catch (erro) {
    console.error(erro);
  }
}

// Só executa se estivermos na página de pontos de coleta
if (document.getElementById('listaPontos')) {
  const formFiltros = document.getElementById('formFiltrosPontos');
  const filtroResiduo = document.getElementById('filtroResiduo');
  const filtroCidade = document.getElementById('filtroCidade');
  const filtroBairro = document.getElementById('filtroBairro');
  const botaoLimpar = document.getElementById('botaoLimpar');

    // Se a página foi aberta com ?residuo=ID (vindo da janela de orientações),
  // seleciona esse resíduo e já aplica o filtro
  const residuoDaUrl = new URLSearchParams(window.location.search).get('residuo');

  // Primeiro carrega as opções da lista; depois seleciona o resíduo e busca os pontos
    carregarOpcoesResiduos().then(() => {
    if (residuoDaUrl) {
      filtroResiduo.value = residuoDaUrl;

      // Se o ID não existe na lista, nenhuma opção fica selecionada: volta para "Todos"
      if (filtroResiduo.selectedIndex === -1) {
        filtroResiduo.selectedIndex = 0;
      }
    }

    carregarPontos({ residuo: filtroResiduo.value });
  });

  // Filtra ao clicar em "Filtrar" ou apertar Enter
  formFiltros.addEventListener('submit', (evento) => {
    evento.preventDefault();

    carregarPontos({
      residuo: filtroResiduo.value,
      cidade: filtroCidade.value.trim(),
      bairro: filtroBairro.value.trim()
    });
  });

  // Limpa os campos e mostra todos os pontos de novo
  botaoLimpar.addEventListener('click', () => {
    formFiltros.reset();
    carregarPontos();
  });
}