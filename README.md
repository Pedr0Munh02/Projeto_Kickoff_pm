# HackCycle

Aplicação web voltada à reciclagem e à sustentabilidade. O HackCycle ajuda o usuário a identificar tipos de resíduos, aprender a descartá-los corretamente e encontrar pontos de coleta.

Projeto acadêmico desenvolvido individualmente por estudante do Bacharelado em Ciência da Computação.

> **Aviso:** os pontos de coleta cadastrados no banco são **dados fictícios de exemplo**, criados apenas para testes. Nenhum deles representa um estabelecimento real.

## Objetivo

Facilitar o acesso a informações sobre reciclagem, permitindo que o usuário:

- consulte diferentes tipos de resíduos;
- veja orientações claras de separação, preparo e descarte;
- encontre locais onde entregar materiais recicláveis.

## Tecnologias utilizadas

- **HTML5**: estrutura das páginas.
- **CSS3**: estilo e responsividade.
- **JavaScript**: interações e comunicação com o servidor (`fetch`).
- **Node.js**: execução do servidor.
- **Express.js**: organização das rotas.
- **SQLite**: armazenamento dos dados, usando o módulo `node:sqlite`, que já vem incluído no Node.js.

Não foram utilizados frameworks de interface (React, Angular, Vue) nem APIs externas.

## Funcionalidades implementadas

- **Página inicial** com apresentação do projeto, a importância da reciclagem e atalhos para as demais páginas.
- **Consulta de resíduos** com cards de cada material e pesquisa pelo nome. A pesquisa ignora acentos e letras maiúsculas.
- **Orientações de descarte** em uma janela de detalhes, com: como separar e preparar o material, cuidados necessários, exemplos de materiais e pontos de coleta que o aceitam.
- **Pontos de coleta** com nome, endereço, bairro, cidade, observações e materiais aceitos.
- **Filtros de pontos de coleta** por tipo de resíduo, cidade e bairro, que podem ser combinados.
- **Ligação entre as páginas**: a janela de orientações possui um link que abre a página de pontos de coleta já filtrada pelo resíduo.
- **API em JSON**, com consultas parametrizadas para evitar SQL Injection.
- **Layout responsivo** para computadores e celulares, com menu adaptado para telas pequenas.
- **Acessibilidade básica**: contorno de foco na navegação por teclado e animações desativadas para quem prefere movimento reduzido.

### Fora do escopo desta versão

Não foram implementados: área administrativa (cadastro, edição e exclusão de dados), mapas, integração com APIs externas e login de usuários.

## Estrutura de pastas

```
HackCycle/
├── database/
│   ├── database.js        # conexão, criação das tabelas e dados de exemplo
│   └── hackcycle.db       # arquivo do banco (criado automaticamente)
├── public/
│   ├── css/
│   │   └── style.css
│   ├── images/            # vazia por enquanto
│   ├── js/
│   │   └── script.js
│   ├── index.html
│   ├── pontos-coleta.html
│   └── residuos.html
├── routes/
│   ├── pontos.js          # rotas dos pontos de coleta
│   └── residuos.js        # rotas dos resíduos
├── package.json
├── README.md
├── server.js              # inicia o servidor
└── utils.js               # função que ignora acentos nas pesquisas
```

## Instalação

### Requisitos

- [Node.js](https://nodejs.org) em versão recente (versão LTS). O projeto usa o módulo `node:sqlite`, que já vem no Node.js, e foi testado com a versão 26.13.1.

### Passos

1. Baixe ou copie a pasta do projeto e abra um terminal dentro dela.
2. Instale as dependências:

```
npm install
```

## Como executar

```
npm start
```

Depois, abra no navegador: **http://localhost:3000**

Para parar o servidor, aperte `Ctrl + C` no terminal.

### Problema comum no Windows (PowerShell)

Se aparecer o erro de que a execução de scripts está desabilitada ao usar o `npm`, execute uma vez:

```
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

e abra um novo terminal.

## Banco de dados

O banco é um arquivo SQLite (`database/hackcycle.db`), **criado e populado automaticamente** na primeira execução. Se as tabelas já existirem, nada é duplicado.

### Tabelas

| Tabela | Campos |
|---|---|
| `residuos` | id,