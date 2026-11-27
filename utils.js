// Remove acentos e converte para minúsculas.
// Exemplo: "Água Verde" vira "agua verde".
// Assim a pesquisa funciona mesmo que o usuário não digite os acentos.
function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

module.exports = { normalizar };