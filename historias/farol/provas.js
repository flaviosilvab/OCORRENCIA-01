// provas.js — SÓ NO SERVIDOR. Imagens das provas, entregues ao navegador apenas quando a pista é descoberta.
// Cada prova é um desenho SVG (data URI). Pista sem imagem (testemunho: 5) aparece com o ícone de arquivo.
// Para usar uma foto sua no lugar: em IMG, troque a prova por uma string de data URI ou por uma URL.

const T = "font-family='Georgia,serif'";
const quadro = c => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240'><defs><radialGradient id='v' cx='50%' cy='50%' r='75%'><stop offset='55%' stop-color='#000' stop-opacity='0'/><stop offset='100%' stop-color='#000' stop-opacity='.6'/></radialGradient></defs>${c}<rect width='240' height='240' fill='url(#v)'/></svg>`;
const uri = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const linhas = (x, y, n, w, cor = '#8a7a58') => Array.from({ length: n }, (_, i) => `<rect x='${x}' y='${y + i * 14}' width='${i % 3 === 2 ? w * 0.6 : w}' height='3' rx='1.5' fill='${cor}' opacity='.55'/>`).join('');
const gotas = (pts, cor = '#cfd6dc') => pts.map(([x, y, r]) => `<circle cx='${x}' cy='${y}' r='${r}' fill='${cor}'/><circle cx='${x - r / 3}' cy='${y - r / 3}' r='${r / 3}' fill='#fff' opacity='.8'/>`).join('');

const IMG = {
  // 1 — marcas de sapato de sola lisa com gotículas de mercúrio no assoalho
  1: quadro(`<rect width='240' height='240' fill='#4a3320'/>${[0, 1, 2, 3, 4, 5].map(i => `<rect y='${i * 42}' width='240' height='40' fill='${i % 2 ? '#52391f' : '#47301d'}'/>`).join('')}
    <ellipse cx='120' cy='200' rx='96' ry='20' fill='#000' opacity='.25'/>
    <g fill='#2a1a10' opacity='.75'><path d='M70 150c-6-14 2-30 12-30s14 12 8 28c-2 6-4 12-8 12s-10-2-12-10z'/><rect x='72' y='160' width='16' height='10' rx='4'/><path d='M130 98c-6-14 2-30 12-30s14 12 8 28c-2 6-4 12-8 12s-10-2-12-10z'/><rect x='132' y='108' width='16' height='10' rx='4'/></g>
    ${gotas([[80, 128, 3], [86, 140, 2.4], [78, 150, 2.8], [142, 76, 3], [148, 88, 2.4], [138, 98, 2.8], [100, 176, 2.2], [160, 130, 2]])}`),

  // 2 — bilhete a lápis na fenda da gruta
  2: quadro(`<rect width='240' height='240' fill='#1e2a30'/><path d='M0 0h70q-20 90 6 240H0z' fill='#2c3a42'/><path d='M240 0h-60q18 100-8 240h68z' fill='#26343b'/><path d='M96 0q24 120 0 240h48q-24-120 0-240z' fill='#0e161a'/>
    <g transform='rotate(-6 120 130)'><rect x='74' y='84' width='92' height='96' fill='#e6dcc0'/><path d='M74 84l46 28 46-28' fill='none' stroke='#b9ae92' stroke-width='1.5'/>
    <text x='84' y='132' ${T} font-size='9' font-style='italic' fill='#3a3a44'>Depois da ronda</text><text x='84' y='146' ${T} font-size='9' font-style='italic' fill='#3a3a44'>das onze, te espero</text><text x='84' y='160' ${T} font-size='9' font-style='italic' fill='#3a3a44'>aqui.   C.</text></g>`),

  // 3 — página do livro do farol: letra do faroleiro até as 23h, outra mão depois, com o 7 cortado
  3: quadro(`<rect width='240' height='240' fill='#2a1a10'/><rect x='12' y='26' width='216' height='188' rx='8' fill='#4a2f1c'/>
    <rect x='20' y='34' width='200' height='172' rx='3' fill='#eadfc2'/><rect x='118' y='34' width='4' height='172' fill='#7a5a38'/>
    <text x='28' y='54' ${T} font-size='8' font-weight='bold' fill='#1a1a1a'>22h  Corda dada.</text>
    <text x='28' y='72' ${T} font-size='8' font-weight='bold' fill='#1a1a1a'>23h  Mar grosso.</text>
    <text x='28' y='90' ${T} font-size='8' font-weight='bold' fill='#1a1a1a'>Barômetro 761.</text>
    ${linhas(28, 104, 6, 84, '#a89870')}
    <text x='128' y='54' ${T} font-size='8' fill='#2a2a5a'>0h30  Corda dada.</text>
    <text x='128' y='72' ${T} font-size='8' fill='#2a2a5a'>Barômetro 757.</text>
    <ellipse cx='188' cy='69' rx='13' ry='8' fill='none' stroke='#8a1f1a' stroke-width='1.6' opacity='.85'/>
    <text x='128' y='90' ${T} font-size='8' fill='#2a2a5a'>2h  Corda dada.</text>
    <text x='128' y='108' ${T} font-size='8' fill='#2a2a5a'>4h  Corda dada.</text>
    <text x='128' y='126' ${T} font-size='8' fill='#2a2a5a'>Barômetro 757.</text>
    <ellipse cx='188' cy='123' rx='13' ry='8' fill='none' stroke='#8a1f1a' stroke-width='1.6' opacity='.85'/>
    ${linhas(128, 146, 4, 84, '#a89870')}`),

  // 4 — bilhete de ameaça amassado
  4: quadro(`<rect width='240' height='240' fill='#3a2a1c'/><g transform='rotate(4 120 120)'><path d='M44 44l56-6 66 10 34 30-8 70-52 36-60-10-30-44z' fill='#e2d6b6'/><path d='M100 38l12 50-40 30M166 48l-30 60 40 40M60 110l60 20-10 60' stroke='#b9ae92' stroke-width='1.4' fill='none' opacity='.7'/>
    <text x='62' y='100' ${T} font-size='10' font-style='italic' fill='#4a1a1a'>Você me tirou</text><text x='62' y='118' ${T} font-size='10' font-style='italic' fill='#4a1a1a'>o navio, Dutra.</text><text x='62' y='136' ${T} font-size='10' font-style='italic' fill='#4a1a1a'>Vai pagar.</text><text x='108' y='162' ${T} font-size='9' font-style='italic' fill='#4a1a1a'>O. Brandão</text></g>`),

  // 6 — rascunho de carta à Capitania
  6: quadro(`<rect width='240' height='240' fill='#4a3320'/><rect x='34' y='20' width='172' height='200' fill='#eee3c6' transform='rotate(-2 120 120)'/>
    <text x='50' y='48' ${T} font-size='9' font-weight='bold' fill='#2a2a3a' transform='rotate(-2 120 120)'>À Capitania dos Portos</text>
    ${linhas(50, 60, 5, 140, '#a89870')}
    <text x='50' y='134' ${T} font-size='8.5' font-style='italic' fill='#8a1f1a' transform='rotate(-2 120 120)'>luz falsa na Pedra do Gato</text>
    <path d='M48 138h128' stroke='#8a1f1a' stroke-width='1.2' opacity='.7' transform='rotate(-2 120 120)'/>
    ${linhas(50, 150, 4, 140, '#a89870')}
    <rect x='50' y='196' width='60' height='3' fill='#2a2a3a' opacity='.5' transform='rotate(-2 120 120)'/>`),

  // 7 — caixa com espoletas e pavio de mina
  7: quadro(`<rect width='240' height='240' fill='#3a2a1c'/><rect x='34' y='110' width='172' height='92' rx='6' fill='#6a4528' stroke='#2a1a10' stroke-width='4'/><path d='M34 140h172' stroke='#2a1a10' stroke-width='3'/>
    <rect x='46' y='84' width='148' height='34' rx='4' fill='#7a5232' stroke='#2a1a10' stroke-width='3'/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x='${58 + i * 28}' y='60' width='9' height='34' rx='2' fill='#b8721a'/><rect x='${58 + i * 28}' y='54' width='9' height='9' rx='2' fill='#8a8a8a'/>`).join('')}
    <path d='M52 170c30 20 60-20 90 0s50 10 60-6' fill='none' stroke='#cfc08a' stroke-width='5' stroke-linecap='round'/>
    <text x='120' y='194' text-anchor='middle' ${T} font-size='10' fill='#e8dcc0' letter-spacing='2'>PAVIO · ESPOLETAS</text>`),

  // 8 — caderno de capa preta: V. Dutra — luzes e navios
  8: quadro(`<rect width='240' height='240' fill='#241e1a'/><g transform='rotate(-5 120 120)'><rect x='56' y='32' width='128' height='176' rx='6' fill='#14110f' stroke='#3a342e' stroke-width='3'/><rect x='64' y='40' width='4' height='160' fill='#3a342e'/>
    <rect x='84' y='62' width='84' height='44' fill='#d8c9a0'/><text x='126' y='80' text-anchor='middle' ${T} font-size='9' fill='#2a2a3a'>V. Dutra</text><text x='126' y='94' text-anchor='middle' ${T} font-size='8.5' font-style='italic' fill='#2a2a3a'>luzes e navios</text>
    <path d='M84 140h84M84 154h70M84 168h78' stroke='#5a5148' stroke-width='2' opacity='.6'/>
    <circle cx='150' cy='186' r='5' fill='#c9a24a'/></g>`),

  // 10 — manivela de latão com mossa e fiapos de lã azul
  10: quadro(`<rect width='240' height='240' fill='#2a2a30'/><path d='M0 160h240v80H0z' fill='#1c1c22'/>
    <g transform='rotate(-24 120 130)'><rect x='36' y='118' width='168' height='20' rx='9' fill='#c9a24a'/><rect x='36' y='118' width='168' height='7' rx='3' fill='#e6c872' opacity='.7'/><rect x='176' y='92' width='28' height='72' rx='10' fill='#a8832f'/><circle cx='60' cy='128' r='16' fill='#a8832f'/><circle cx='60' cy='128' r='6' fill='#2a2a30'/>
    <path d='M118 118q6 8 0 14' fill='none' stroke='#6a4e18' stroke-width='3'/><path d='M110 112q-14-14-24-6M112 116q-18-6-28 4M114 112q-10-20-22-14' fill='none' stroke='#2f4a7a' stroke-width='1.6' opacity='.9'/></g>`),

  // 17 — edital da Capitania sobre os naufrágios
  17: quadro(`<rect width='240' height='240' fill='#3a2a1c'/><rect x='30' y='22' width='180' height='196' fill='#e6dcc0'/><rect x='30' y='22' width='180' height='28' fill='#2a3a4a'/>
    <text x='120' y='41' text-anchor='middle' ${T} font-size='10' fill='#e6dcc0' letter-spacing='1'>CAPITANIA DOS PORTOS</text>
    <text x='120' y='66' text-anchor='middle' ${T} font-size='9' font-weight='bold' fill='#2a2a3a'>EDITAL — INQUÉRITO</text>
    ${linhas(44, 78, 3, 152, '#a89870')}
    <text x='46' y='132' ${T} font-size='8' fill='#2a2a3a'>Naufrágios: 3 em 2 anos</text><text x='46' y='146' ${T} font-size='8' fill='#2a2a3a'>Seguradora: Cia. Atlântica</text><text x='46' y='160' ${T} font-size='8' font-weight='bold' fill='#8a1f1a'>Agente: E. Vilar</text><path d='M44 164h96' stroke='#8a1f1a' stroke-width='1.2'/>
    ${linhas(44, 174, 3, 152, '#a89870')}`),

  // 20 — sapatos de couro de sola lisa com gotículas prateadas
  20: quadro(`<rect width='240' height='240' fill='#3a2a1c'/><path d='M0 150h240v90H0z' fill='#2a1a10'/><path d='M0 150h240' stroke='#4a3320' stroke-width='4'/>
    <g transform='rotate(-10 120 150)'><path d='M34 140c0-20 10-30 30-30h40c14 0 30 14 40 20l24 10c6 4 8 12 2 16H44c-8 0-10-6-10-16z' fill='#1a1410'/><path d='M44 150h120' stroke='#3a2e22' stroke-width='3'/><rect x='34' y='156' width='132' height='7' rx='3' fill='#0e0a08'/></g>
    <g transform='rotate(8 150 200)'><path d='M110 200c0-14 8-22 22-22h28c10 0 22 10 30 14l16 8c4 3 5 9 1 12H116c-6 0-6-4-6-12z' fill='#1a1410'/><rect x='110' y='210' width='96' height='6' rx='3' fill='#0e0a08'/></g>
    ${gotas([[60, 166, 3], [86, 168, 2.4], [118, 166, 2.8], [150, 168, 2.2], [136, 218, 2.6], [170, 218, 2]])}`),

  // 21 — telegrama: cópia no livro do correio
  21: quadro(`<rect width='240' height='240' fill='#2a1a10'/><rect x='14' y='30' width='212' height='180' rx='8' fill='#4a2f1c'/>
    <rect x='20' y='36' width='200' height='168' rx='3' fill='#e6d9b8'/>
    <text x='30' y='56' ${T} font-size='8' fill='#6a604c' letter-spacing='1'>CÓPIAS · CORREIO DE PONTA NEGRA</text><path d='M28 60h184' stroke='#8a8068' stroke-width='1'/>
    <text x='30' y='80' ${T} font-size='9' font-style='italic' fill='#2a2a5a'>5h20  —  Vitória</text>
    <text x='30' y='104' ${T} font-size='10' font-weight='bold' fill='#1a1a1a'>DUTRA FORA DE CAUSA.</text>
    <text x='30' y='120' ${T} font-size='10' font-weight='bold' fill='#1a1a1a'>SEGUIR PLANO DO NAVIO</text>
    <text x='30' y='136' ${T} font-size='10' font-weight='bold' fill='#1a1a1a'>DE QUINTA. VILAR.</text>
    <text x='30' y='164' ${T} font-size='8' font-style='italic' fill='#8a1f1a'>a pedido do sr. E. Vilar</text><path d='M28 168h110' stroke='#8a1f1a' stroke-width='1' opacity='.6'/>
    ${linhas(30, 180, 1, 150, '#a89870')}`)
};

const imagem = id => (IMG[id] ? uri(IMG[id]) : null);
module.exports = { imagem };
