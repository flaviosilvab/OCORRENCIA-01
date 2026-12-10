// provas.js — SÓ NO SERVIDOR. Imagens das provas, entregues ao navegador apenas quando a pista é descoberta.
// Cada prova é um desenho SVG (data URI). Pistas sem imagem (testemunhos: 5 e 9) aparecem com o ícone de arquivo.
// Para usar uma foto sua no lugar: em IMG, troque a prova por uma string de data URI ou por uma URL.

const T = "font-family='Georgia,serif'";
const quadro = c => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240'><defs><radialGradient id='v' cx='50%' cy='50%' r='75%'><stop offset='55%' stop-color='#000' stop-opacity='0'/><stop offset='100%' stop-color='#000' stop-opacity='.6'/></radialGradient></defs>${c}<rect width='240' height='240' fill='url(#v)'/></svg>`;
const uri = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const linhas = (x, y, n, w, cor = '#8a7a58') => Array.from({ length: n }, (_, i) => `<rect x='${x}' y='${y + i * 14}' width='${i % 3 === 2 ? w * 0.6 : w}' height='3' rx='1.5' fill='${cor}' opacity='.55'/>`).join('');

const IMG = {
  // 1 — quadro de chaves da zeladoria: a chave do camarim com o anel virado para fora
  1: quadro(`<rect width='240' height='240' fill='#3a2a1c'/><path d='M60 0v240M120 0v240M180 0v240' stroke='#241710' stroke-width='3' opacity='.6'/>
    <rect x='24' y='22' width='192' height='34' rx='4' fill='#d8c79c'/><text x='120' y='45' text-anchor='middle' ${T} font-size='12' fill='#3a2a1c' letter-spacing='1'>ZELADORIA · CHAVES</text>
    <g fill='#9a7b3a'><circle cx='56' cy='86' r='5'/><circle cx='184' cy='86' r='5'/><circle cx='120' cy='86' r='6' fill='#d4a93f'/></g>
    <g fill='#7a6230'><rect x='53' y='92' width='6' height='62'/><rect x='181' y='92' width='6' height='62'/></g>
    <circle cx='120' cy='116' r='19' fill='none' stroke='#d4a93f' stroke-width='7'/><rect x='117' y='134' width='6' height='68' fill='#d4a93f'/><rect x='123' y='184' width='12' height='5' fill='#d4a93f'/><rect x='123' y='194' width='9' height='5' fill='#d4a93f'/>
    <path d='M139 108l30 8v22l-30-8z' fill='#a33a2a'/><text x='154' y='132' text-anchor='middle' ${T} font-size='11' fill='#f3e6c8'>CAM.</text>`),

  // 2 — pedra de breu "V.P." embaixo da penteadeira
  2: quadro(`<rect width='240' height='240' fill='#5a4128'/><path d='M0 60h240M0 130h240M0 200h240' stroke='#3b2917' stroke-width='3' opacity='.7'/>
    <path d='M0 0h240v40c-60 24-180 24-240 0z' fill='#1d130b' opacity='.7'/>
    <ellipse cx='120' cy='176' rx='70' ry='12' fill='#000' opacity='.35'/>
    <rect x='64' y='96' width='112' height='74' rx='16' fill='#c98a1c'/><rect x='64' y='96' width='112' height='74' rx='16' fill='none' stroke='#f0c060' stroke-width='3' opacity='.6'/>
    <path d='M80 106c20-8 50-8 70-2' stroke='#fbe0a0' stroke-width='5' stroke-linecap='round' opacity='.55'/>
    <text x='120' y='146' text-anchor='middle' ${T} font-size='30' font-weight='bold' fill='#6b3f08' letter-spacing='4'>V.P.</text>`),

  // 3 — etiqueta do luthier sob o veludo do estojo
  3: quadro(`<rect width='240' height='240' fill='#4a1224'/><path d='M0 30c60 20 120-10 240 10M0 120c80 18 160-14 240 6M0 210c70-14 150 12 240-8' stroke='#6b1d36' stroke-width='6' opacity='.5' fill='none'/>
    <g transform='rotate(-3 120 120)'><rect x='26' y='34' width='188' height='172' rx='3' fill='#e9dcb8' stroke='#8a6a3b' stroke-width='2'/><rect x='34' y='42' width='172' height='156' fill='none' stroke='#8a6a3b' stroke-width='1'/>
    <g fill='#5a3d1c'><ellipse cx='120' cy='84' rx='14' ry='17'/><ellipse cx='120' cy='108' rx='11' ry='13'/><rect x='118' y='52' width='4' height='24'/></g>
    <text x='120' y='140' text-anchor='middle' ${T} font-size='11' letter-spacing='3' fill='#5a3d1c'>OFICINA</text>
    <text x='120' y='158' text-anchor='middle' ${T} font-size='17' font-weight='bold' fill='#3a2610'>DUARTE &amp; FILHO</text>
    <text x='120' y='174' text-anchor='middle' ${T} font-size='11' font-style='italic' fill='#5a3d1c'>cópia fiel do La Sirena · 1906</text>
    <text x='120' y='190' text-anchor='middle' ${T} font-size='11' font-style='italic' fill='#8a2a1a'>encomenda de D. M. C.</text></g>`),

  // 4 — carta de cobrança no bolso do Maestro
  4: quadro(`<rect width='240' height='240' fill='#2b2118'/>
    <g transform='rotate(2 120 120)'><rect x='34' y='28' width='172' height='188' rx='3' fill='#eadfc2'/>
    <text x='120' y='56' text-anchor='middle' ${T} font-size='16' font-weight='bold' fill='#3a2610' letter-spacing='3'>COBRANÇA</text>
    ${linhas(52, 70, 3, 136)}
    <text x='120' y='128' text-anchor='middle' ${T} font-size='15' fill='#7a1f14' font-weight='bold'>3:000$000</text>
    <text x='120' y='146' text-anchor='middle' ${T} font-size='11' font-style='italic' fill='#5a3d1c'>dívida de jogo · vence amanhã</text>
    ${linhas(52, 160, 3, 136)}<circle cx='170' cy='196' r='13' fill='#8a1f1a'/><circle cx='170' cy='196' r='7' fill='none' stroke='#c0453a' stroke-width='2'/></g>`),

  // 6 — carta da Seguradora Imperial sobre a penteadeira
  6: quadro(`<rect width='240' height='240' fill='#3a2a1c'/><rect y='170' width='240' height='70' fill='#2a1d12'/>
    <g transform='rotate(-2 120 120)'><rect x='34' y='24' width='172' height='192' rx='3' fill='#efe5cb'/>
    <circle cx='120' cy='54' r='13' fill='none' stroke='#1f3a5c' stroke-width='3'/><path d='M113 56l7-9 7 9z' fill='#1f3a5c'/>
    <text x='120' y='86' text-anchor='middle' ${T} font-size='10' font-weight='bold' fill='#1f3a5c' letter-spacing='1'>SEGURADORA IMPERIAL</text>
    ${linhas(52, 100, 2, 136)}
    <text x='120' y='146' text-anchor='middle' ${T} font-size='12' font-style='italic' fill='#3a2610'>Perícia do violino La Sirena</text>
    <text x='120' y='168' text-anchor='middle' ${T} font-size='18' font-weight='bold' fill='#7a1f14'>amanhã · 9h</text>
    ${linhas(52, 180, 2, 136)}</g>`),

  // 7 — caderno de gorjetas do zelador
  7: quadro(`<rect width='240' height='240' fill='#2a1a10'/><rect x='14' y='30' width='212' height='180' rx='8' fill='#4a2f1c'/>
    <rect x='20' y='36' width='98' height='168' rx='3' fill='#eadfc2'/><rect x='122' y='36' width='98' height='168' rx='3' fill='#e6d9b8'/><rect x='118' y='36' width='4' height='168' fill='#7a5a38'/>
    ${linhas(28, 58, 9, 82, '#a89870')}
    <text x='129' y='62' ${T} font-size='8' font-style='italic' fill='#2a2a5a'>salão — 20h — 1$000</text>
    <text x='129' y='82' ${T} font-size='8' font-style='italic' fill='#2a2a5a'>foyer — 21h — 1$500</text>
    <text x='129' y='102' ${T} font-size='8.5' font-style='italic' font-weight='bold' fill='#8a1f1a'>camarim — 22h —</text>
    <text x='129' y='114' ${T} font-size='8.5' font-style='italic' font-weight='bold' fill='#8a1f1a'>V.P. — 2$000</text>
    <path d='M127 118h84' stroke='#8a1f1a' stroke-width='1' opacity='.6'/>
    <text x='129' y='136' ${T} font-size='7.5' font-style='italic' fill='#2a2a5a'>escada — 22h30 — 500</text>
    ${linhas(129, 152, 4, 80, '#a89870')}`),

  // 8 — luva de renda branca manchada de verniz âmbar
  8: quadro(`<rect width='240' height='240' fill='#241418'/><path d='M0 40c70 30 150-10 240 20M0 190c80-20 160 20 240-10' stroke='#3a1f26' stroke-width='10' opacity='.5' fill='none'/>
    <defs><pattern id='r' width='8' height='8' patternUnits='userSpaceOnUse'><circle cx='4' cy='4' r='1.6' fill='#d8d2c4'/></pattern></defs>
    <g transform='rotate(-12 120 130)'><rect x='78' y='110' width='84' height='84' rx='22' fill='#f1ece0'/><rect x='78' y='110' width='84' height='84' rx='22' fill='url(#r)' opacity='.7'/>
    <rect x='78' y='60' width='17' height='64' rx='8.5' fill='#f1ece0'/><rect x='99' y='46' width='17' height='76' rx='8.5' fill='#f1ece0'/><rect x='120' y='52' width='17' height='72' rx='8.5' fill='#f1ece0'/><rect x='141' y='68' width='17' height='58' rx='8.5' fill='#f1ece0'/>
    <rect x='60' y='128' width='32' height='17' rx='8.5' fill='#f1ece0' transform='rotate(-30 76 136)'/>
    <rect x='80' y='190' width='80' height='16' rx='4' fill='#e4dccb'/>
    <ellipse cx='106' cy='142' rx='15' ry='10' fill='#d08a12' opacity='.8'/><ellipse cx='136' cy='160' rx='10' ry='7' fill='#c07a0a' opacity='.8'/><ellipse cx='108' cy='84' rx='6' ry='9' fill='#d08a12' opacity='.75'/><circle cx='148' cy='108' r='4' fill='#c07a0a' opacity='.8'/></g>`)
};

const imagem = id => (IMG[id] ? uri(IMG[id]) : null);
module.exports = { imagem };
