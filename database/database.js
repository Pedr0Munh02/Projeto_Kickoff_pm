// Importa o suporte a SQLite que já vem dentro do Node.js
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

// Define onde o arquivo do banco será guardado: database/hackcycle.db
const caminhoBanco = path.join(__dirname, 'hackcycle.db');

// Abre o banco. Se o arquivo não existir, ele é criado automaticamente
const db = new DatabaseSync(caminhoBanco);

// Ativa as chaves estrangeiras (relacionamentos entre tabelas)
db.exec('PRAGMA foreign_keys = ON;');

// ---------------------------------------------------------
// CRIAÇÃO DAS TABELAS (só cria se ainda não existirem)
// ---------------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS residuos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    categoria TEXT NOT NULL,
    descricao TEXT,
    orientacao_descarte TEXT,
    exemplos TEXT,
    cuidados TEXT
  );

  CREATE TABLE IF NOT EXISTS pontos_coleta (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    endereco TEXT NOT NULL,
    cidade TEXT NOT NULL,
    bairro TEXT NOT NULL,
    descricao TEXT
  );

  CREATE TABLE IF NOT EXISTS materiais_aceitos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ponto_coleta_id INTEGER NOT NULL,
    residuo_id INTEGER NOT NULL,
    FOREIGN KEY (ponto_coleta_id) REFERENCES pontos_coleta(id) ON DELETE CASCADE,
    FOREIGN KEY (residuo_id) REFERENCES residuos(id) ON DELETE CASCADE,
    UNIQUE (ponto_coleta_id, residuo_id)
  );
`);

// ---------------------------------------------------------
// DADOS DE EXEMPLO (só são inseridos se o banco estiver vazio)
// ---------------------------------------------------------
const total = db.prepare('SELECT COUNT(*) AS total FROM residuos').get().total;

if (total === 0) {
  const residuos = [
    {
      nome: 'Garrafa PET',
      categoria: 'Plástico',
      descricao: 'Garrafa plástica transparente usada em refrigerantes, águas e sucos.',
      orientacao_descarte: 'Esvazie, enxágue, amasse a garrafa e feche com a tampa. Descarte na coleta seletiva ou em um ponto de coleta que aceite plástico.',
      exemplos: 'Garrafa de refrigerante, garrafa de água, garrafa de suco',
      cuidados: 'Não precisa retirar o rótulo. Evite deixar restos de líquido dentro da garrafa.'
    },
    {
      nome: 'Sacola plástica',
      categoria: 'Plástico',
      descricao: 'Sacolas finas de mercado e embalagens plásticas flexíveis e limpas.',
      orientacao_descarte: 'Junte as sacolas limpas e secas dentro de uma sacola maior e leve à coleta seletiva ou a um ponto de coleta.',
      exemplos: 'Sacola de mercado, saco de pão, filme plástico limpo',
      cuidados: 'Plástico sujo de gordura ou comida não deve ser reciclado. Mantenha longe do alcance de crianças.'
    },
    {
      nome: 'Jornal e revista',
      categoria: 'Papel',
      descricao: 'Papéis impressos que podem ser reaproveitados para fabricar papel novo.',
      orientacao_descarte: 'Mantenha o papel seco, junte em pilhas ou pacotes e entregue na coleta seletiva ou em um ponto de coleta.',
      exemplos: 'Jornal, revista, folheto, folhas de caderno',
      cuidados: 'Papel molhado ou engordurado perde a qualidade e não pode ser reciclado.'
    },
    {
      nome: 'Caixa de papelão',
      categoria: 'Papel',
      descricao: 'Embalagens de papelão ondulado usadas em compras e transporte.',
      orientacao_descarte: 'Desmonte a caixa, achate e retire fitas adesivas grandes. Guarde seca e entregue na coleta seletiva.',
      exemplos: 'Caixa de eletrodoméstico, caixa de pizza limpa, caixa de entrega',
      cuidados: 'Caixa de pizza com gordura não deve ser reciclada. Mantenha o papelão longe de umidade.'
    },
    {
      nome: 'Garrafa de vidro',
      categoria: 'Vidro',
      descricao: 'Garrafas e potes de vidro, que podem ser reciclados diversas vezes.',
      orientacao_descarte: 'Esvazie e enxágue. Retire tampas de metal ou plástico e entregue inteiro em um ponto de coleta ou na coleta seletiva.',
      exemplos: 'Garrafa de bebida, pote de conserva, vidro de molho',
      cuidados: 'Vidro quebrado deve ser embrulhado em jornal e identificado como cortante. Espelhos, cerâmicas e vidros de janela não entram aqui.'
    },
    {
      nome: 'Lata de alumínio',
      categoria: 'Metal',
      descricao: 'Latas de bebidas feitas de alumínio, muito valorizadas na reciclagem.',
      orientacao_descarte: 'Esvazie, enxágue e amasse a lata para ocupar menos espaço. Entregue na coleta seletiva ou em um ponto de coleta.',
      exemplos: 'Lata de refrigerante, lata de cerveja, lata de energético',
      cuidados: 'Latas de aerossol e de tinta precisam de descarte específico. Não as misture com latas comuns.'
    },
    {
      nome: 'Casca de frutas e legumes',
      categoria: 'Orgânico',
      descricao: 'Restos de alimentos de origem vegetal que podem virar adubo.',
      orientacao_descarte: 'Separe dos demais resíduos e use em composteira caseira ou entregue em um ponto que aceite orgânicos.',
      exemplos: 'Casca de banana, borra de café, folhas e talos',
      cuidados: 'Evite misturar com carnes, laticínios e óleo, que atraem insetos e causam mau cheiro.'
    },
    {
      nome: 'Pilhas e baterias',
      categoria: 'Eletrônico',
      descricao: 'Pilhas e baterias que contêm substâncias nocivas ao meio ambiente.',
      orientacao_descarte: 'Guarde em um pote seco e entregue em pontos de coleta específicos, como lojas e mercados que aceitem esse material.',
      exemplos: 'Pilha comum, pilha recarregável, bateria de relógio',
      cuidados: 'Nunca jogue no lixo comum. Não perfure, não queime e mantenha longe de crianças.'
    },
    {
      nome: 'Celular antigo',
      categoria: 'Eletrônico',
      descricao: 'Aparelhos celulares sem uso, que contêm metais reaproveitáveis e componentes tóxicos.',
      orientacao_descarte: 'Apague seus dados, retire a bateria se possível e entregue em um ponto de coleta de eletrônicos.',
      exemplos: 'Celular quebrado, carregador, fone de ouvido com fio',
      cuidados: 'Apague contas e dados pessoais antes de entregar. Não desmonte o aparelho em casa.'
    },
    {
      nome: 'Óleo de cozinha usado',
      categoria: 'Outros',
      descricao: 'Óleo usado em frituras, que polui rios e entope encanamentos se for descartado na pia.',
      orientacao_descarte: 'Espere esfriar, coe e guarde em uma garrafa PET bem fechada. Entregue em um ponto de coleta que aceite óleo.',
      exemplos: 'Óleo de fritura, óleo de conservas',
      cuidados: 'Nunca jogue na pia ou no vaso sanitário. Espere o óleo esfriar completamente antes de guardar.'
    }
  ];

  const pontos = [
    {
      nome: 'Ecoponto Exemplo Centro',
      endereco: 'Rua Exemplo, 100',
      cidade: 'Curitiba',
      bairro: 'Centro',
      descricao: 'DADO FICTÍCIO DE EXEMPLO. Ponto criado apenas para testes do sistema.',
      aceitos: [1, 2, 3, 4, 5, 6]
    },
    {
      nome: 'Ponto Verde Exemplo Batel',
      endereco: 'Avenida Exemplo, 250',
      cidade: 'Curitiba',
      bairro: 'Batel',
      descricao: 'DADO FICTÍCIO DE EXEMPLO. Ponto criado apenas para testes do sistema.',
      aceitos: [3, 4, 5, 6, 10]
    },
    {
      nome: 'Eletro Coleta Exemplo',
      endereco: 'Rua Teste, 45',
      cidade: 'Curitiba',
      bairro: 'Água Verde',
      descricao: 'DADO FICTÍCIO DE EXEMPLO. Ponto criado apenas para testes do sistema.',
      aceitos: [8, 9]
    },
    {
      nome: 'Cooperativa Exemplo Bom Jesus',
      endereco: 'Rua Modelo, 320',
      cidade: 'São José dos Pinhais',
      bairro: 'Bom Jesus',
      descricao: 'DADO FICTÍCIO DE EXEMPLO. Ponto criado apenas para testes do sistema.',
      aceitos: [1, 2, 3, 4, 5, 6, 10]
    },
    {
      nome: 'Composteira Comunitária Exemplo',
      endereco: 'Travessa Exemplo, 12',
      cidade: 'Pinhais',
      bairro: 'Centro',
      descricao: 'DADO FICTÍCIO DE EXEMPLO. Ponto criado apenas para testes do sistema.',
      aceitos: [7]
    }
  ];

  // Comandos de inserção (os ? são preenchidos com os valores, o que evita SQL Injection)
  const inserirResiduo = db.prepare(
    'INSERT INTO residuos (nome, categoria, descricao, orientacao_descarte, exemplos, cuidados) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const inserirPonto = db.prepare(
    'INSERT INTO pontos_coleta (nome, endereco, cidade, bairro, descricao) VALUES (?, ?, ?, ?, ?)'
  );
  const inserirAceito = db.prepare(
    'INSERT INTO materiais_aceitos (ponto_coleta_id, residuo_id) VALUES (?, ?)'
  );

  // Usa uma transação: ou insere tudo, ou não insere nada
  db.exec('BEGIN');
  try {
    for (const r of residuos) {
      inserirResiduo.run(r.nome, r.categoria, r.descricao, r.orientacao_descarte, r.exemplos, r.cuidados);
    }

    for (const p of pontos) {
      const resultado = inserirPonto.run(p.nome, p.endereco, p.cidade, p.bairro, p.descricao);
      const pontoId = Number(resultado.lastInsertRowid);

      for (const residuoId of p.aceitos) {
        inserirAceito.run(pontoId, residuoId);
      }
    }

    db.exec('COMMIT');
    console.log('Banco inicializado com dados de exemplo.');
  } catch (erro) {
    db.exec('ROLLBACK');
    console.error('Erro ao inserir dados de exemplo:', erro.message);
  }
}

// Exporta a conexão para os outros arquivos poderem usar
module.exports = db;