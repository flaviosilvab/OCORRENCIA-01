// cliente.js — parte VISUAL desta história. Vai para o navegador: NUNCA coloque aqui segredos, solução ou pistas.
// Define como o jogador vê a história: rostos desenhados, mapa do teatro (cômodos, pontos que brilham, cenários em SVG),
// cores dos nomes no grupo e os nomes que "liberam" um contato quando aparecem na conversa.
window.CLIENTE = function (U) {
  const { SVG, GL } = U; // ajudantes de desenho que o app fornece

  // Rostos desenhados (reserva para quando não há foto). Chave = id do personagem.
  const LOOK = {
  anibal:    { p: '#d9a47a', c: '#241a12', r: '#4f5b3c', h: 'curto', hat: '#7a5a33', b: 'fino', x: 'camisa' },
  gaspar:    { p: '#e6bc9c', c: '#f0f0f0', r: '#17171c', h: 'bagunca', b: 'grosso', o: 'bravo', x: 'gravata' },
  violeta:   { p: '#efc6a6', c: '#4a2a1e', r: '#2f5d4a', h: 'coque', lab: '#b03a3a' },
  bento:     { p: '#d4a283', c: '#8d8d8d', r: '#80858c', h: 'nenhum', o: 'sono', x: 'avental', cap: '#4a4f58' },
  margarida: { p: '#f1cdb3', c: '#b7b9c4', r: '#6a3b54', h: 'coque', x: 'estola', lab: '#a33a3a' },
  aurelio:   { p: '#e2b693', c: '#1a1410', r: '#16161c', h: 'onda', b: 'fino', x: 'gravata' }
};

  // Contatos do grupo de interrogatório (os suspeitos), na ordem em que aparecem.
  const GRUPO_IDS = ['gaspar', 'violeta', 'bento', 'margarida'];

  // Quando um destes nomes aparece numa conversa, o personagem entra na lista de contatos.
  const CHAVES = { gaspar: ['pedro', 'maestro'], violeta: ['bianca'], bento: ['raimundo', 'zelador'], margarida: ['patrícia', 'patricia'] };

  // Cor do nome de cada pessoa no grupo: [cor no tema claro, cor no escuro].
  const CORES = { gaspar: ['#8f3a22', '#e0866a'], violeta: ['#6b3a86', '#c08ae0'], bento: ['#3f6b34', '#8fc27f'], margarida: ['#8a5a1b', '#e0b46a'], anibal: ['#2f4f7a', '#8fb4e0'] };

  // Mapa: cômodos, pontos que brilham, cenários e detalhes.
  const SALAS = {
  foyer: { n: 'Foyer', a: [['Bar', 'bar', 78, 52, 'O bar do foyer.'], ['Quadro de avisos', 'avisos', 22, 42, 'O mural de avisos do foyer.'], ['Conversar com Gabriel', '@aurelio', 46, 66]] },
  camarim: { n: 'Camarim', a: [['Estojo do violino', 'estojo', 22, 72, 'O estojo do La Sirena, aberto e vazio.'], ['Penteadeira', 'penteadeira', 64, 52, 'A penteadeira de Gabriel.'], ['Chão e móveis', 'chao', 46, 90, 'Tábuas, tapete e o pé da penteadeira.'], ['Porta', 'porta', 89, 45, 'A porta do camarim, vista por dentro.']] },
  corredor: { n: 'Corredor', a: [['Porta de serviço', 'servico', 50, 74, 'A porta do corredor de serviço.'], ['Posto dos lanterninhas', 'lanterninha', 24, 40, 'O cantinho dos lanterninhas, perto da escada de serviço.']] },
  zeladoria: { n: 'Zeladoria', a: [['Quadro de chaves', 'chaves', 30, 34, 'O quadro de chaves da zeladoria.'], ['Mesa do zelador', 'mesa', 72, 62, 'A mesa do zelador.']] },
  rua: { n: 'Pátio', a: [['Coche dos Calmon', 'coche', 84, 62, 'Um coche elegante, parado junto à saída de serviço.']] }
};
// Pontos que brilham dentro de cada cena: [id, x%, y%]. Aqui só há posições; o que existe em cada um é decidido no servidor.
const HS = {
  bar: [['bar.comanda', 81, 59], ['bar.copo', 45, 50]],
  avisos: [['avisos.edital', 29, 45], ['avisos.cartaz', 66, 43]],
  estojo: [['estojo.veludo', 80, 76], ['estojo.cavidade', 30, 51], ['estojo.fecho', 41, 86]],
  penteadeira: [['penteadeira.carta', 77, 80], ['penteadeira.gaveta', 22, 77], ['penteadeira.espelho', 50, 28]],
  chao: [['chao.breu', 58, 79], ['chao.tapete', 17, 50]],
  porta: [['porta.puxador', 64, 55], ['porta.fechadura', 80, 42], ['porta.ar', 27, 72]],
  servico: [['servico.trinco', 51, 57], ['servico.lampiao', 12, 31]],
  lanterninha: [['lanterninha.joca', 56, 55], ['lanterninha.programas', 20, 23]],
  chaves: [['chaves.anel', 39, 63], ['chaves.horario', 73, 48]],
  mesa: [['mesa.caderno', 50, 83], ['mesa.comanda', 80, 62]],
  coche: [['coche.cocheiro', 81, 42], ['coche.assento', 60, 53], ['coche.estribo', 50, 71]]
};
  const CENA = {
  foyer: () => SVG(`<defs><linearGradient id="fw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b2433"/><stop offset="1" stop-color="#2e1119"/></linearGradient>${GL('fg', '#ffd27a')}<pattern id="fp" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#e9dcc0"/><rect width="25" height="25" fill="#3b2b25"/><rect x="25" y="25" width="25" height="25" fill="#3b2b25"/></pattern></defs>
    <rect width="400" height="200" fill="url(#fw)"/><rect y="195" width="400" height="105" fill="url(#fp)"/><rect y="195" width="400" height="105" fill="#000" opacity=".4"/>
    <path d="M150 200V95a50 50 0 0 1 100 0v105z" fill="#150a0e" stroke="#c9a24a" stroke-width="4"/><path d="M160 200V98a40 40 0 0 1 80 0v102z" fill="#3a1520"/>
    <circle cx="200" cy="40" r="80" fill="url(#fg)"/><path d="M200 0v34M168 44h64" stroke="#c9a24a" stroke-width="3"/>${[172, 186, 200, 214, 228].map(x => `<circle cx="${x}" cy="46" r="4" fill="#ffe7a8"/>`).join('')}
    ${[18, 358].map(x => `<rect x="${x}" y="30" width="24" height="165" fill="#d8c8a0"/><rect x="${x + 12}" y="30" width="12" height="165" fill="#000" opacity=".15"/><rect x="${x - 6}" y="24" width="36" height="10" fill="#c9a24a"/><rect x="${x - 6}" y="190" width="36" height="8" fill="#c9a24a"/>`).join('')}
    <rect x="262" y="150" width="112" height="52" fill="#5b3a22"/><rect x="256" y="144" width="124" height="10" fill="#8a5a33"/>${[274, 296, 318].map((x, i) => `<rect x="${x}" y="122" width="9" height="22" rx="2" fill="${['#2f7a4a', '#b8721a', '#7a1f2a'][i]}"/>`).join('')}`),
  camarim: () => SVG(`<defs><pattern id="cs" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#3a2a3d"/><rect width="10" height="20" fill="#44304a"/></pattern>${GL('cg', '#ffd27a')}</defs>
    <rect width="400" height="215" fill="url(#cs)"/><rect y="212" width="400" height="88" fill="#4a3220"/><rect y="210" width="400" height="6" fill="#2a1a10"/><ellipse cx="190" cy="262" rx="150" ry="22" fill="#6a2430" opacity=".85"/>
    <circle cx="266" cy="92" r="120" fill="url(#cg)" opacity=".55"/><rect x="206" y="40" width="120" height="92" rx="10" fill="#9fb4c0" opacity=".6" stroke="#c9a24a" stroke-width="5"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${214 + i * 17}" cy="32" r="5" fill="#ffe9ad"/>`).join('')}
    <rect x="196" y="150" width="140" height="12" fill="#7a5232"/><rect x="202" y="162" width="8" height="52" fill="#5b3a22"/><rect x="322" y="162" width="8" height="52" fill="#5b3a22"/><circle cx="224" cy="142" r="8" fill="#e8dcc0"/><rect x="270" y="141" width="38" height="9" fill="#f2ecd8" transform="rotate(-4 270 145)"/>
    <rect x="36" y="196" width="118" height="52" rx="10" fill="#22140d"/><rect x="44" y="203" width="102" height="38" rx="7" fill="#7a1f2a"/><path d="M70 222c0-9 8-13 14-11 5-8 20-8 24 0 6-2 14 2 14 11 0 8-8 12-14 10-4 6-24 6-28 0-6 2-10-2-10-10z" fill="#5a1520"/>
    <rect x="346" y="66" width="46" height="152" fill="#5b3a22" stroke="#2a1a10" stroke-width="3"/><circle cx="357" cy="146" r="4" fill="#d9b25a"/>`),
  corredor: () => SVG(`<defs>${GL('og', '#ffd27a')}</defs><rect width="400" height="300" fill="#140c10"/>
    <path d="M0 0L160 100V200L0 300z" fill="#4a2230"/><path d="M400 0L240 100V200L400 300z" fill="#3d1c28"/><path d="M0 0H400L240 100H160z" fill="#2a1219"/><path d="M0 300H400L240 200H160z" fill="#6a4a30"/>
    <rect x="160" y="100" width="80" height="100" fill="#0b0608"/><rect x="182" y="130" width="36" height="70" fill="#5b3a22"/><path d="M110 300L180 200H220L290 300z" fill="#7a1f2a"/>
    <path d="M30 70L75 100V215L30 240z" fill="#5b3a22" stroke="#2a1a10" stroke-width="2"/><path d="M95 112L128 132V190L95 205z" fill="#5b3a22" stroke="#2a1a10" stroke-width="2"/>
    <path d="M370 70L325 100V215L370 240z" fill="#5b3a22" stroke="#2a1a10" stroke-width="2"/><path d="M305 112L272 132V190L305 205z" fill="#5b3a22" stroke="#2a1a10" stroke-width="2"/>
    <circle cx="140" cy="110" r="34" fill="url(#og)"/><circle cx="260" cy="110" r="34" fill="url(#og)"/><circle cx="140" cy="110" r="4" fill="#ffe7a8"/><circle cx="260" cy="110" r="4" fill="#ffe7a8"/>`),
  zeladoria: () => SVG(`<defs>${GL('zg', '#9be39b')}</defs><rect width="400" height="300" fill="#2f2a22"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M${i * 40} 0V232" stroke="#3a3328" stroke-width="2"/>`).join('')}<rect y="230" width="400" height="70" fill="#3d2c1e"/>
    <rect x="300" y="30" width="70" height="80" fill="#0e1a2b" stroke="#6a5a40" stroke-width="4"/><path d="M335 30v80M300 70h70" stroke="#6a5a40" stroke-width="3"/><circle cx="318" cy="50" r="6" fill="#f2ecd8"/>
    <rect x="36" y="36" width="178" height="116" rx="4" fill="#4a3220" stroke="#2a1a10" stroke-width="4"/>${[0, 1, 2].flatMap(r => [0, 1, 2, 3, 4, 5].map(c => { const x = 58 + c * 29, y = 52 + r * 33; return `<circle cx="${x}" cy="${y}" r="2.5" fill="#111"/><path d="M${x} ${y + 2}v14" stroke="#d9b25a" stroke-width="3"/><circle cx="${x}" cy="${y + 20}" r="5" fill="none" stroke="#d9b25a" stroke-width="2.5"/>`; })).join('')}
    <path d="M236 40h30l6 64h-42z" fill="#b8bcc4"/><circle cx="262" cy="150" r="64" fill="url(#zg)" opacity=".45"/>
    <rect x="224" y="178" width="160" height="12" fill="#7a5232"/><rect x="232" y="190" width="8" height="48" fill="#5b3a22"/><rect x="368" y="190" width="8" height="48" fill="#5b3a22"/>
    <path d="M262 178v-24" stroke="#222" stroke-width="3"/><path d="M246 158a16 10 0 0 1 32 0z" fill="#2f7a4a"/><rect x="300" y="170" width="42" height="8" fill="#e8dcc0"/><rect x="350" y="166" width="12" height="12" rx="2" fill="#b8721a"/>`),
  camarote: () => SVG(`<defs>${GL('kg', '#ffd27a')}</defs><rect width="400" height="300" fill="#1a0c12"/>
    <rect x="40" y="40" width="320" height="120" fill="#0d0508"/><path d="M200 44L150 160h100z" fill="#ffe7a8" opacity=".14"/><rect x="40" y="150" width="320" height="10" fill="#5b3a22"/>
    <path d="M40 40h64q-22 62-10 120H40z" fill="#7a1f2a"/><path d="M360 40h-64q22 62 10 120h54z" fill="#7a1f2a"/><rect x="40" y="36" width="320" height="14" fill="#9b2a38"/><circle cx="200" cy="10" r="90" fill="url(#kg)" opacity=".5"/>
    <rect y="190" width="400" height="110" fill="#6a1a28"/>${[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [0, 1].map(j => `<circle cx="${25 + i * 50 + j * 25}" cy="${225 + j * 30}" r="4" fill="#4a1019"/>`)).join('')}<rect y="184" width="400" height="12" fill="#c9a24a"/>
    <rect x="30" y="236" width="86" height="64" rx="12" fill="#8a2a3a"/><rect x="284" y="236" width="86" height="64" rx="12" fill="#8a2a3a"/>`),
  rua: () => SVG(`<defs>${GL('rg', '#ffd27a')}</defs><rect width="400" height="300" fill="#0a1020"/>${[[40, 30], [90, 62], [150, 22], [230, 40], [290, 72], [372, 100], [330, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff" opacity=".7"/>`).join('')}
    <circle cx="352" cy="44" r="18" fill="#e8e4d0" opacity=".85"/><circle cx="344" cy="40" r="17" fill="#0a1020"/>
    <rect x="0" y="62" width="244" height="165" fill="#2e1119"/><rect x="0" y="54" width="244" height="12" fill="#4a2230"/>${[22, 80, 138].map(x => `<rect x="${x}" y="86" width="34" height="50" rx="3" fill="#ffd27a" opacity=".55"/><path d="M${x + 17} 86v50M${x} 111h34" stroke="#2e1119" stroke-width="3"/>`).join('')}
    <circle cx="212" cy="140" r="46" fill="url(#rg)" opacity=".45"/><rect x="186" y="138" width="52" height="89" fill="#5b3a22" stroke="#2a1a10" stroke-width="4"/><rect x="194" y="146" width="36" height="12" fill="#c9a24a"/><circle cx="197" cy="190" r="3" fill="#d9b25a"/>
    <rect x="246" y="98" width="5" height="130" fill="#222"/><circle cx="248" cy="94" r="52" fill="url(#rg)" opacity=".6"/><circle cx="248" cy="94" r="5" fill="#ffe7a8"/>
    <rect y="225" width="400" height="75" fill="#26242a"/><path d="M0 250H400M0 275H400" stroke="#1a181c" stroke-width="2"/>
    <ellipse cx="332" cy="230" rx="64" ry="8" fill="#000" opacity=".4"/><path d="M276 152q62-34 124 0z" fill="#15091f"/><rect x="282" y="152" width="108" height="58" rx="10" fill="#1b1030" stroke="#c9a24a" stroke-width="2"/><rect x="294" y="164" width="34" height="26" rx="4" fill="#3a2d5a"/><rect x="338" y="164" width="34" height="26" rx="4" fill="#3a2d5a"/>
    ${[305, 365].map(x => `<circle cx="${x}" cy="214" r="20" fill="#111" stroke="#c9a24a" stroke-width="3"/><circle cx="${x}" cy="214" r="4" fill="#c9a24a"/>`).join('')}
    <rect x="256" y="170" width="30" height="8" fill="#15091f"/><circle cx="270" cy="154" r="8" fill="#e2b693"/><rect x="261" y="142" width="18" height="7" fill="#111"/><path d="M260 178q10-26 20 0z" fill="#3b2a1a"/>`)
};
  // ---- zoom: detalhes dos objetos (só o que se vê; nada diz o que fazer) ----
const DET = {
  estojo: () => SVG(`<defs><linearGradient id="ev" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a2a38"/><stop offset="1" stop-color="#5e1521"/></linearGradient></defs><rect width="400" height="300" fill="#2a1a10"/>
    <rect x="30" y="34" width="340" height="232" rx="24" fill="#150b06" stroke="#3a2416" stroke-width="4"/><rect x="50" y="54" width="300" height="192" rx="14" fill="url(#ev)"/>
    <path d="M92 150c0-28 24-38 42-32 9-24 56-24 66 0 18-6 42 4 42 32s-24 38-42 32c-10 24-56 24-66 0-18 6-42-4-42-32z" fill="#4a0f19" stroke="#350a11" stroke-width="3"/><rect x="276" y="142" width="64" height="16" rx="7" fill="#4a0f19"/><rect x="76" y="72" width="226" height="8" rx="4" fill="#4a0f19"/>
    <path d="M350 204V246H296z" fill="#efe6cf"/><path d="M350 192Q334 232 306 246H350z" fill="#b13a48"/><path d="M350 192Q334 232 306 246" fill="none" stroke="#350a11" stroke-width="2"/>
    <rect x="148" y="250" width="32" height="14" rx="3" fill="#c9a24a"/><rect x="222" y="250" width="32" height="14" rx="3" fill="#c9a24a"/>`),
  penteadeira: () => SVG(`<defs>${GL('pg', '#ffd27a')}</defs><rect width="400" height="300" fill="#3a2a3d"/><circle cx="200" cy="80" r="170" fill="url(#pg)" opacity=".45"/>
    <rect x="56" y="22" width="288" height="122" rx="14" fill="#9fb4c0" opacity=".6" stroke="#c9a24a" stroke-width="6"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<circle cx="${64 + i * 34}" cy="12" r="6" fill="#ffe9ad"/>`).join('')}
    <rect y="200" width="400" height="100" fill="#7a5232"/><rect y="196" width="400" height="8" fill="#9a6a40"/>
    <rect x="34" y="214" width="108" height="42" rx="4" fill="#6a4528" stroke="#3a2416" stroke-width="2"/><rect x="34" y="214" width="108" height="6" fill="#150b06"/><rect x="52" y="208" width="46" height="10" fill="#e8dcc0" transform="rotate(-3 75 213)"/><rect x="76" y="232" width="30" height="6" rx="3" fill="#d9b25a"/>
    <rect x="40" y="168" width="60" height="24" fill="#e8dcc0"/><ellipse cx="70" cy="168" rx="30" ry="9" fill="#f6efdc"/><path d="M120 200V162h20v-14h14v14h20v38z" fill="#7fb5c9" opacity=".85"/>
    <rect x="176" y="182" width="64" height="9" rx="4" fill="#5b3a22" transform="rotate(-12 208 186)"/>
    <g transform="rotate(-5 310 240)"><rect x="244" y="198" width="132" height="88" fill="#f2ecd8"/><rect x="256" y="208" width="52" height="8" fill="#6a604c"/>${[0, 1, 2, 3, 4].map(i => `<rect x="256" y="${224 + i * 10}" width="${100 - (i % 2) * 24}" height="3" fill="#b9ae92"/>`).join('')}<circle cx="350" cy="266" r="9" fill="#a33a3a"/></g>`),
  chao: () => SVG(`<rect width="400" height="300" fill="#4a3220"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect y="${i * 40}" width="400" height="38" fill="${i % 2 ? '#52391f' : '#47301d'}"/>`).join('')}
    <path d="M0 0H140Q160 150 140 300H0z" fill="#6a2430"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<path d="M${142 + (i % 2) * 2} ${i * 25 + 6}h12" stroke="#c9a24a" stroke-width="2"/>`).join('')}
    <ellipse cx="250" cy="236" rx="150" ry="42" fill="#000" opacity=".4"/><rect x="300" y="0" width="40" height="214" fill="#5b3a22"/><rect x="288" y="204" width="64" height="24" rx="6" fill="#3a2416"/>
    <rect x="212" y="226" width="40" height="22" rx="4" fill="#b8721a"/><rect x="217" y="229" width="14" height="6" rx="2" fill="#f2c46a" opacity=".7"/>`),
  porta: () => SVG(`<rect width="400" height="300" fill="#5b3a22"/><rect x="30" y="24" width="340" height="252" rx="6" fill="#6a4528" stroke="#2a1a10" stroke-width="6"/><rect x="64" y="54" width="272" height="192" rx="4" fill="#5b3a22" stroke="#3a2416" stroke-width="4"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${80 + i * 44} 60q8 90 0 180" stroke="#3a2416" stroke-width="1.5" fill="none" opacity=".6"/>`).join('')}
    <rect x="296" y="100" width="46" height="100" rx="16" fill="#d9b25a" stroke="#9a7a30" stroke-width="3"/><path d="M320 170H206" stroke="#c9a24a" stroke-width="18" stroke-linecap="round"/><circle cx="206" cy="170" r="13" fill="#d9b25a"/><circle cx="319" cy="126" r="6" fill="#2a1a10"/><path d="M319 128v16" stroke="#2a1a10" stroke-width="4"/>
    <ellipse cx="256" cy="166" rx="38" ry="9" fill="#e08a14" opacity=".55"/><ellipse cx="318" cy="180" rx="14" ry="20" fill="#e08a14" opacity=".45"/><path d="M214 163h74" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>`),
  servico: () => SVG(`<defs>${GL('sg', '#ffd27a')}</defs><rect width="400" height="300" fill="#3d1c28"/><circle cx="50" cy="90" r="70" fill="url(#sg)"/><rect x="44" y="82" width="12" height="20" rx="3" fill="#ffe7a8"/>
    <rect x="110" y="26" width="190" height="244" rx="4" fill="#5b3a22" stroke="#2a1a10" stroke-width="6"/><path d="M205 26V270" stroke="#2a1a10" stroke-width="4"/><rect x="150" y="66" width="110" height="28" rx="3" fill="#c9a24a"/>
    <text x="205" y="86" text-anchor="middle" font-size="15" font-weight="700" fill="#2a1a10" font-family="Georgia,serif">SERVIÇO</text><circle cx="190" cy="170" r="7" fill="#d9b25a"/><circle cx="220" cy="170" r="7" fill="#d9b25a"/>
    <rect y="270" width="400" height="30" fill="#6a4a30"/><path d="M335 60v40M322 60h26" stroke="#2a1a10" stroke-width="5"/>`),
  lanterninha: () => SVG(`<defs>${GL('lg2', '#ffd27a')}</defs><rect width="400" height="300" fill="#3d1c28"/><rect y="190" width="400" height="110" fill="#2a1219"/>
    <g transform="rotate(-6 80 70)"><rect x="40" y="40" width="46" height="60" fill="#f2ecd8"/><rect x="48" y="52" width="30" height="4" fill="#b9ae92"/><rect x="48" y="62" width="24" height="4" fill="#b9ae92"/></g><g transform="rotate(5 150 70)"><rect x="118" y="46" width="46" height="60" fill="#e8dcc0"/><rect x="126" y="58" width="30" height="4" fill="#b9ae92"/></g>
    <circle cx="90" cy="190" r="60" fill="url(#lg2)" opacity=".6"/><rect x="62" y="150" width="40" height="52" fill="#2a2a2a"/><rect x="68" y="158" width="28" height="36" fill="#ffd27a"/>
    <rect x="140" y="214" width="170" height="14" rx="4" fill="#7a5232"/><rect x="150" y="228" width="10" height="56" fill="#5b3a22"/><rect x="290" y="228" width="10" height="56" fill="#5b3a22"/>
    <path d="M168 214c0-30 22-44 56-44s56 14 56 44z" fill="#1f2f4a"/><circle cx="224" cy="150" r="20" fill="#e2b693"/><path d="M203 146a21 17 0 0 1 42 0z" fill="#1f2f4a"/><rect x="200" y="140" width="48" height="6" fill="#c9a24a"/><path d="M214 154h8M228 154h8" stroke="#2a1d17" stroke-width="2" stroke-linecap="round"/><rect x="168" y="198" width="112" height="6" fill="#c9a24a"/><rect x="252" y="208" width="46" height="8" rx="3" fill="#101b2c"/>`),
  chaves: () => SVG(`<rect width="400" height="300" fill="#2f2a22"/><rect x="18" y="18" width="364" height="264" rx="8" fill="#4a3220" stroke="#2a1a10" stroke-width="6"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const x = 70 + (i % 4) * 86, y = 52 + Math.floor(i / 4) * 116, d = `<circle cx="${x}" cy="${y}" r="4" fill="#111"/>`;
      return i === 5 ? d + `<path d="M${x} ${y + 4}v30" stroke="#d9b25a" stroke-width="4"/><circle cx="${x + 2}" cy="${y + 20}" r="14" fill="none" stroke="#d9b25a" stroke-width="4"/><rect x="${x - 4}" y="${y + 34}" width="10" height="10" fill="#d9b25a"/><rect x="${x - 3}" y="${y + 46}" width="6" height="24" fill="#e8dcc0" stroke="#8a6a30"/>`
        : d + `<path d="M${x} ${y + 4}v30" stroke="#d9b25a" stroke-width="4"/><rect x="${x - 4}" y="${y + 34}" width="10" height="10" fill="#d9b25a"/><rect x="${x - 14}" y="${y + 46}" width="28" height="24" rx="3" fill="#e8dcc0" stroke="#8a6a30"/><text x="${x}" y="${y + 63}" text-anchor="middle" font-size="14" font-weight="700" fill="#2a1a10" font-family="Georgia,serif">${i + 1}</text>`; }).join('')}<rect x="236" y="127" width="110" height="36" fill="#f2ecd8" transform="rotate(-1.5 291 145)"/><rect x="246" y="135" width="64" height="4" fill="#6a604c"/><rect x="246" y="145" width="88" height="3" fill="#b9ae92"/><rect x="246" y="153" width="72" height="3" fill="#b9ae92"/><circle cx="291" cy="127" r="4" fill="#b3261e"/>`),
  mesa: () => SVG(`<defs>${GL('mg', '#9be39b')}</defs><rect width="400" height="300" fill="#2f2a22"/><circle cx="90" cy="120" r="110" fill="url(#mg)" opacity=".45"/>
    <path d="M92 210v-70" stroke="#222" stroke-width="5"/><path d="M62 146a30 18 0 0 1 60 0z" fill="#2f7a4a"/><rect y="206" width="400" height="94" fill="#7a5232"/><rect y="202" width="400" height="8" fill="#9a6a40"/>
    <rect x="300" y="170" width="38" height="34" rx="6" fill="#e8dcc0"/><path d="M338 180q16 0 16 12t-16 10" fill="none" stroke="#e8dcc0" stroke-width="5"/><path d="M312 160q-6-10 0-20M326 160q-6-10 0-20" stroke="#fff" stroke-opacity=".4" stroke-width="3" fill="none"/>
    <rect x="30" y="184" width="86" height="20" rx="4" fill="#b8bcc4"/>
    <g transform="rotate(-4 200 244)"><rect x="140" y="212" width="124" height="72" fill="#f2ecd8"/><path d="M202 212v72" stroke="#b9ae92" stroke-width="2"/>${[0, 1, 2, 3, 4].map(i => `<rect x="150" y="${224 + i * 11}" width="${40 + (i * 7) % 14}" height="3" fill="#8a8068"/><rect x="212" y="${224 + i * 11}" width="${38 - (i * 5) % 12}" height="3" fill="#8a8068"/>`).join('')}</g><rect x="268" y="250" width="60" height="5" rx="2" fill="#d9b25a" transform="rotate(-14 298 252)"/>`),
  poltrona: () => SVG(`<defs>${GL('tg', '#ffd27a')}</defs><rect width="400" height="300" fill="#1a0c12"/><circle cx="200" cy="20" r="120" fill="url(#tg)" opacity=".4"/>
    <rect y="168" width="400" height="132" fill="#6a1a28"/>${[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [0, 1].map(j => `<circle cx="${25 + i * 50 + j * 25}" cy="${210 + j * 40}" r="5" fill="#4a1019"/>`)).join('')}<rect y="158" width="400" height="14" fill="#c9a24a"/>
    <circle cx="140" cy="122" r="28" fill="#1a1a22" stroke="#c9a24a" stroke-width="5"/><circle cx="214" cy="122" r="28" fill="#1a1a22" stroke="#c9a24a" stroke-width="5"/><rect x="164" y="114" width="26" height="14" fill="#c9a24a"/><circle cx="132" cy="114" r="7" fill="#fff" opacity=".25"/>
    <rect x="150" y="222" width="70" height="26" rx="10" fill="#8a2a3a"/><rect x="200" y="226" width="14" height="10" fill="#f2ecd8" transform="rotate(8 207 231)"/><path d="M262 200q2-48 40-52q38 4 40 52z" fill="#3b2a5a"/><circle cx="302" cy="132" r="14" fill="#e6bc9c"/><ellipse cx="302" cy="121" rx="17" ry="9" fill="#cfcfd6"/><path d="M291 134h7M306 134h7" stroke="#2a1d17" stroke-width="1.6" stroke-linecap="round"/><path d="M312 108q10-14 22-10" stroke="#c9a24a" stroke-width="3" fill="none"/><path d="M284 182l18-16 18 16z" fill="#e8dcc0"/><g transform="rotate(-8 70 230)"><rect x="40" y="190" width="64" height="86" fill="#f2ecd8"/><rect x="50" y="204" width="44" height="6" fill="#8a8068"/><rect x="50" y="218" width="34" height="4" fill="#b9ae92"/></g>`),
  bar: () => SVG(`<rect width="400" height="300" fill="#2e1119"/><rect y="40" width="400" height="6" fill="#8a5a33"/><rect y="110" width="400" height="6" fill="#8a5a33"/>
    ${[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x, i) => `<rect x="${x}" y="${i % 2 ? 66 : 58}" width="16" height="${i % 2 ? 44 : 52}" rx="4" fill="${['#2f7a4a', '#b8721a', '#7a1f2a', '#3a5a8a'][i % 4]}"/>`).join('')}
    <rect y="196" width="400" height="104" fill="#5b3a22"/><rect y="186" width="400" height="14" fill="#8a5a33"/>
    <path d="M150 186l8-64h46l8 64z" fill="#e08a14" opacity=".4" stroke="#f2ecd8" stroke-width="3"/><rect x="160" y="150" width="36" height="34" fill="#e08a14" opacity=".5"/><rect x="290" y="168" width="70" height="16" fill="#f2ecd8" transform="rotate(-6 325 176)"/><rect x="40" y="110" width="26" height="76" rx="6" fill="#2f7a4a"/>`),
  avisos: () => SVG(`<rect width="400" height="300" fill="#3a1520"/><rect x="30" y="26" width="340" height="248" rx="10" fill="#8b6b47" stroke="#2a1a10" stroke-width="8"/><rect x="46" y="42" width="308" height="216" fill="#a98558"/>
    <g transform="rotate(-2 118 135)"><rect x="62" y="62" width="112" height="146" fill="#f2ecd8"/><rect x="74" y="74" width="88" height="9" fill="#6a604c"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="74" y="${92 + i * 12}" width="${88 - (i % 3) * 14}" height="3" fill="#b9ae92"/>`).join('')}<rect x="104" y="184" width="58" height="8" fill="#a8420f"/><circle cx="118" cy="62" r="5" fill="#b3261e"/></g>
    <g transform="rotate(2 262 135)"><rect x="196" y="58" width="132" height="156" fill="#e8dcc0"/><path d="M262 84c-15 0-22 13-22 26s7 30 22 30 22-17 22-30-7-26-22-26z" fill="#7a1f2a"/><path d="M262 84v-12" stroke="#7a1f2a" stroke-width="5"/><rect x="214" y="156" width="96" height="7" fill="#6a604c"/><rect x="224" y="170" width="76" height="4" fill="#b9ae92"/><rect x="230" y="182" width="64" height="4" fill="#b9ae92"/><circle cx="262" cy="58" r="5" fill="#2f7a4a"/></g>
    <rect x="70" y="222" width="46" height="30" fill="#d9c9a0" transform="rotate(4 93 237)"/><circle cx="93" cy="224" r="4" fill="#3a5a8a"/>`),
  coche: () => SVG(`<defs>${GL('cg2', '#ffd27a')}</defs><rect width="400" height="300" fill="#0a1020"/><rect y="0" width="400" height="172" fill="#2e1119"/>
    <circle cx="46" cy="70" r="70" fill="url(#cg2)" opacity=".6"/><rect x="42" y="62" width="6" height="150" fill="#222"/><circle cx="45" cy="56" r="6" fill="#ffe7a8"/>
    <rect y="214" width="400" height="86" fill="#26242a"/><path d="M0 244H400M0 272H400" stroke="#1a181c" stroke-width="2"/><ellipse cx="205" cy="238" rx="140" ry="12" fill="#000" opacity=".45"/>
    <path d="M96 118q108-40 204 0z" fill="#15091f"/><rect x="104" y="118" width="190" height="92" rx="14" fill="#1b1030" stroke="#c9a24a" stroke-width="3"/><rect x="124" y="136" width="64" height="48" rx="6" fill="#3a2d5a"/><rect x="208" y="136" width="64" height="48" rx="6" fill="#3a2d5a"/><path d="M128 178h56M212 178h56" stroke="#8a2a3a" stroke-width="8"/>
    ${[150, 250].map(x => `<circle cx="${x}" cy="214" r="34" fill="#111" stroke="#c9a24a" stroke-width="4"/><circle cx="${x}" cy="214" r="6" fill="#c9a24a"/><path d="M${x} 182v64M${x - 32} 214h64" stroke="#c9a24a" stroke-width="2"/>`).join('')}
    <rect x="182" y="206" width="36" height="8" rx="3" fill="#3a2416"/><ellipse cx="200" cy="210" rx="14" ry="3" fill="#4a3220"/>
    <rect x="298" y="142" width="62" height="10" fill="#15091f"/><path d="M308 144q18-34 36 0z" fill="#3b2a1a"/><circle cx="326" cy="112" r="12" fill="#e2b693"/><path d="M312 108h28v-8q-14-10-28 0z" fill="#111"/><path d="M322 116h8" stroke="#2a1d17" stroke-width="2" stroke-linecap="round"/>`)
};

  return {
    sala: 'foyer',                // cômodo em que o mapa abre
    vis: ['anibal', 'aurelio'],   // contatos que já aparecem no começo (o Inspetor 'anibal' é obrigatório)
    grupo: GRUPO_IDS, chaves: CHAVES, cores: CORES, look: LOOK, SALAS, HS, CENA, DET
  };
};
