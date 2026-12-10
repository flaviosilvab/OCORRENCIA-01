// Registro das histórias. Cada história vive na própria pasta: historias/<id>/ (historia.js, provas.js, cliente.js).
// Para adicionar uma nova: copie a pasta violino (ou veja _modelo/LEIA-ME.md), mude os arquivos e acrescente o id em IDS.
// A primeira da lista é a história padrão (a que abre quando o jogador ainda não escolheu nenhuma).
const IDS = ['violino'];

const cache = {};
const carrega = id => IDS.includes(id) ? (cache[id] || (cache[id] = require('./' + id + '/historia'))) : null;
const lista = () => IDS.map(id => { const m = carrega(id).meta; return { id, titulo: m.titulo, resumo: m.resumo }; });

module.exports = { IDS, PADRAO: IDS[0], carrega, lista };
