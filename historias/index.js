// Registro das histórias. Cada história vive na própria pasta: historias/<id>/ (historia.js, provas.js, cliente.js).
// Para adicionar uma nova: copie a pasta violino (ou veja _modelo/LEIA-ME.md), mude os arquivos e acrescente o id em IDS.
// A primeira da lista é a história padrão (a que abre quando o jogador ainda não escolheu nenhuma).
const IDS = ['violino'];

// Histórias anunciadas, ainda sem arquivos. Aparecem no menu como "Em breve". Quando uma ficar pronta, crie a pasta, passe o id para IDS e apague a linha daqui.
const EM_BREVE = [
  { id: 'farol', titulo: 'O Farol de Ponta Negra', resumo: 'Litoral do Espírito Santo, 1931. O faroleiro some numa noite de tempestade, mas a luz do farol nunca se apagou.', cor: ['#14394a', '#06121a'] },
  { id: 'casa-verde', titulo: 'A Herança da Casa Verde', resumo: 'Minas Gerais, 1927. Na leitura do testamento, a luz se apaga. Quando volta, o herdeiro está morto.', cor: ['#34431f', '#0b1208'] }
];

const cache = {};
const carrega = id => IDS.includes(id) ? (cache[id] || (cache[id] = require('./' + id + '/historia'))) : null;
const lista = () => [
  ...IDS.map(id => { const H = carrega(id); return { id, titulo: H.meta.titulo, resumo: H.meta.resumo, cor: H.meta.cor, total: H.pistas.length }; }),
  ...EM_BREVE.map(x => ({ ...x, emBreve: true }))
];

module.exports = { IDS, PADRAO: IDS[0], carrega, lista };
