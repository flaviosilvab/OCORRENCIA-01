// cliente.js — parte VISUAL desta história. Vai para o navegador: NUNCA coloque aqui segredos, solução ou pistas.
// Define como o jogador vê a história: rostos desenhados, mapa de Ponta Negra (cômodos, pontos que brilham, cenários em SVG),
// cores dos nomes no grupo e os nomes que "liberam" um contato quando aparecem na conversa.
window.CLIENTE = function (U) {
  const { SVG, GL } = U; // ajudantes de desenho que o app fornece

  // Rostos desenhados (reserva para quando não há foto). Chave = id do personagem.
  const LOOK = {
    anibal:   { p: '#d9a47a', c: '#241a12', r: '#4f5b3c', h: 'curto', hat: '#7a5a33', b: 'fino', x: 'camisa' },
    olegario: { p: '#cf9c76', c: '#e8e8e8', r: '#2e3d4f', h: 'curto', b: 'grosso', o: 'bravo', cap: '#2a3442' },
    celina:   { p: '#efc6a6', c: '#3a2418', r: '#5a3d7a', h: 'coque' },
    nicanor:  { p: '#c89268', c: '#2a2018', r: '#8a7a55', h: 'curto', o: 'sono', hat: '#cdb67a' },
    edmundo:  { p: '#e8c3a4', c: '#2b2b2e', r: '#26324d', h: 'onda', b: 'fino', x: 'gravata' },
    rui:      { p: '#d9a47a', c: '#241a12', r: '#6b5a3c', h: 'bagunca', o: 'sono' }
  };

  // Contatos do grupo de interrogatório (os suspeitos), na ordem em que aparecem.
  const GRUPO_IDS = ['olegario', 'celina', 'nicanor', 'edmundo'];

  // Quando um destes nomes aparece numa conversa, o personagem entra na lista de contatos.
  const CHAVES = { olegario: ['olegário', 'olegario', 'capitão', 'capitao'], celina: ['celina', 'telegrafista'], nicanor: ['nicanor', 'pescador'], edmundo: ['edmundo', 'vilar'] };

  // Cor do nome de cada pessoa no grupo: [cor no tema claro, cor no escuro].
  const CORES = { olegario: ['#8a5320', '#e0b27a'], celina: ['#6b3a86', '#c4a0e0'], nicanor: ['#2f6b66', '#8fd1cb'], edmundo: ['#33527a', '#9db4de'], rui: ['#2f5a7a', '#8fc4e0'], anibal: ['#2f4f7a', '#8fb4e0'] };

  // Mapa: cômodos, pontos que brilham, cenários e detalhes.
  const SALAS = {
    casa: { n: 'Casa do Faroleiro', a: [['Escrivaninha', 'escrivaninha', 22, 48, 'A escrivaninha de Venâncio, junto à parede.'], ['Aparador', 'gaveta', 55, 60, 'O aparador da sala, com gavetas.'], ['Fogão e mesa', 'fogao', 86, 46, 'O fogão a lenha e a mesa da cozinha.'], ['Conversar com Rui', '@rui', 38, 82]] },
    lanterna: { n: 'Sala da Lanterna', a: [['Livro do farol', 'livro', 22, 72, 'O livro do farol, aberto sobre a mesinha.'], ['Assoalho', 'piso', 50, 92, 'O assoalho de madeira, ainda úmido.'], ['Aparelho e lente', 'aparelho', 52, 45, 'A lente giratória e o mecanismo de corda.'], ['Porta da galeria', 'galeria', 88, 48, 'A porta que dá para a galeria externa.']] },
    praia: { n: 'Enseada', a: [['Menino Tião', 'tiao', 50, 75, 'Um menino remendando redes na areia.'], ['Gruta', 'gruta', 16, 60, 'A boca da gruta, na base do rochedo.'], ['Barraca de pesca', 'barraca', 84, 58, 'A barraca de pesca à beira da água.']] },
    vila: { n: 'Vila', a: [['Correio e telégrafo', 'correio', 22, 52, 'O correio e o telégrafo da vila.'], ['Mural de avisos', 'edital', 50, 48, 'O mural de avisos da Capitania.'], ['Taberna', 'taberna', 80, 52, 'A taberna da esquina.']] },
    cais: { n: 'Cais', a: [['Lancha Gaivota', 'lancha', 62, 56, 'A lancha Gaivota, atracada no cais.'], ['Barqueiro', 'barqueiro', 22, 60, 'O cais e o barqueiro da lancha.']] }
  };
  // Pontos que brilham dentro de cada cena: [id, x%, y%]. Aqui só há posições; o que existe em cada um é decidido no servidor.
  const HS = {
    escrivaninha: [['escrivaninha.rascunho', 72, 66], ['escrivaninha.tinteiro', 24, 40]],
    gaveta: [['gaveta.ameaca', 50, 58], ['gaveta.retrato', 20, 30]],
    fogao: [['fogao.xicaras', 60, 60], ['fogao.lampiao', 30, 78]],
    livro: [['livro.hoje', 45, 62], ['livro.antigos', 22, 30]],
    piso: [['piso.pegadas', 55, 60], ['piso.poca', 20, 35]],
    aparelho: [['aparelho.manivela', 30, 72], ['aparelho.mercurio', 65, 70], ['aparelho.relogio', 50, 25]],
    galeria: [['galeria.trinco', 60, 50], ['galeria.vento', 20, 30]],
    tiao: [['tiao.menino', 56, 55], ['tiao.redes', 20, 23]],
    gruta: [['gruta.bilhete', 50, 70], ['gruta.mare', 20, 30]],
    barraca: [['barraca.espoletas', 55, 60], ['barraca.rede', 25, 35]],
    correio: [['correio.copia', 62, 63], ['correio.balcao', 25, 50]],
    edital: [['edital.aviso', 30, 45], ['edital.cartaz', 68, 43]],
    taberna: [['taberna.balcao', 30, 60], ['taberna.quadro', 68, 40]],
    lancha: [['lancha.pasta', 50, 70], ['lancha.sapatos', 25, 78], ['lancha.casco', 75, 35]],
    barqueiro: [['barqueiro.ze', 55, 55], ['barqueiro.corda', 20, 28]]
  };

  // Pequenas peças reutilizadas nos desenhos.
  const tabuas = (n, w, h, c1, c2) => Array.from({ length: n }, (_, i) => `<rect x="${i * w}" width="${w}" height="${h}" fill="${i % 2 ? c1 : c2}"/>`).join('');
  const chuva = (n, x0, y0, dx) => Array.from({ length: n }, (_, i) => `<path d="M${x0 + i * dx} ${y0 + (i * 17) % 40}l-6 20" stroke="#9db4c8" stroke-width="1.5" opacity=".55"/>`).join('');
  const pessoa = (x, y, pele, roupa, chapeu) => `<ellipse cx="${x}" cy="${y + 56}" rx="26" ry="5" fill="#000" opacity=".3"/><path d="M${x - 24} ${y + 54}q2-36 24-36t24 36z" fill="${roupa}"/><circle cx="${x}" cy="${y}" r="13" fill="${pele}"/>${chapeu ? `<ellipse cx="${x}" cy="${y - 7}" rx="19" ry="4" fill="${chapeu}"/><path d="M${x - 11} ${y - 7}q0-14 11-14t11 14z" fill="${chapeu}"/>` : ''}`;

  const CENA = {
    casa: () => SVG(`<defs>${GL('cg', '#ffd27a')}</defs><rect width="400" height="300" fill="#4a3320"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M${i * 40} 0V215" stroke="#3a2616" stroke-width="2"/>`).join('')}<rect y="215" width="400" height="85" fill="#2e2016"/><rect y="212" width="400" height="6" fill="#1d130c"/>
    <rect x="176" y="30" width="88" height="90" fill="#0d1a2a" stroke="#6a4a2a" stroke-width="6"/><path d="M220 30v90M176 75h88" stroke="#6a4a2a" stroke-width="4"/>${chuva(5, 184, 36, 16)}
    <rect x="22" y="128" width="108" height="10" fill="#7a5232"/><rect x="30" y="138" width="8" height="78" fill="#5b3a22"/><rect x="114" y="138" width="8" height="78" fill="#5b3a22"/><rect x="40" y="114" width="42" height="14" fill="#e8dcc0" transform="rotate(-3 60 121)"/><circle cx="104" cy="122" r="7" fill="#1a1a22"/>
    <rect x="166" y="140" width="110" height="76" fill="#5b3a22" stroke="#2a1a10" stroke-width="3"/><path d="M166 178h110M221 140v76" stroke="#2a1a10" stroke-width="2"/><circle cx="195" cy="160" r="3" fill="#d9b25a"/><circle cx="247" cy="198" r="3" fill="#d9b25a"/>
    <rect x="312" y="84" width="74" height="132" rx="6" fill="#1a1612" stroke="#3a342e" stroke-width="4"/><rect x="326" y="150" width="46" height="34" rx="4" fill="#0e0a08"/><circle cx="349" cy="168" r="30" fill="url(#cg)" opacity=".7"/><rect x="330" y="60" width="14" height="30" fill="#3a342e"/>
    <circle cx="220" cy="12" r="70" fill="url(#cg)" opacity=".35"/>`),
    lanterna: () => SVG(`<defs>${GL('lg', '#ffe39a')}</defs><rect width="400" height="300" fill="#0d1620"/>${chuva(12, 10, 10, 32)}
    <circle cx="200" cy="112" r="150" fill="url(#lg)" opacity=".5"/><circle cx="200" cy="112" r="68" fill="#d6b34a" opacity=".35" stroke="#c9a24a" stroke-width="4"/>${[56, 42, 28, 14].map(r => `<circle cx="200" cy="112" r="${r}" fill="none" stroke="#fff2c0" stroke-width="2" opacity=".7"/>`).join('')}<circle cx="200" cy="112" r="8" fill="#fff6d0"/>
    <rect x="156" y="170" width="88" height="44" rx="4" fill="#3a3328" stroke="#6a5a40" stroke-width="3"/><rect x="170" y="180" width="60" height="24" fill="#1a1612"/><circle cx="200" cy="192" r="8" fill="#c9a24a"/>
    <rect y="222" width="400" height="78" fill="#4a3220"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<path d="M${i * 44} 222V300" stroke="#2a1a10" stroke-width="2" opacity=".7"/>`).join('')}
    <rect x="30" y="206" width="110" height="10" fill="#7a5232"/><rect x="38" y="216" width="7" height="30" fill="#5b3a22"/><rect x="124" y="216" width="7" height="30" fill="#5b3a22"/><path d="M52 206l8-14h50l8 14z" fill="#eadfc2"/><path d="M85 192v14" stroke="#7a5a38" stroke-width="2"/>
    <rect x="312" y="60" width="64" height="152" rx="4" fill="#142030" stroke="#6a4a2a" stroke-width="6"/><path d="M344 60v152" stroke="#6a4a2a" stroke-width="3"/><circle cx="330" cy="140" r="4" fill="#d9b25a"/>`),
    praia: () => SVG(`<defs>${GL('pg', '#ffe39a')}</defs><rect width="400" height="300" fill="#0a1424"/>${[[40, 30], [150, 18], [230, 40], [290, 22], [372, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff" opacity=".7"/>`).join('')}
    <rect y="120" width="400" height="100" fill="#10304a"/><path d="M0 150q40-10 80 0t80 0t80 0t80 0t80 0M0 180q40-10 80 0t80 0t80 0t80 0t80 0" fill="none" stroke="#6fa0c0" stroke-width="2" opacity=".5"/>
    <path d="M0 80Q60 70 130 96V300H0z" fill="#1a1a20"/><rect x="62" y="10" width="18" height="78" fill="#e8e4d0"/><rect x="62" y="30" width="18" height="10" fill="#8a2a2a"/><rect x="62" y="56" width="18" height="10" fill="#8a2a2a"/><rect x="58" y="4" width="26" height="12" fill="#2a2a30"/><circle cx="71" cy="10" r="26" fill="url(#pg)" opacity=".7"/>
    <path d="M30 220q0-50 34-50t34 50z" fill="#05080c"/><path d="M0 214h400v86H0z" fill="#c9b283"/><path d="M0 214q60-10 120 0t120 0t160 0V226H0z" fill="#e8dcc0" opacity=".5"/>
    <rect x="290" y="134" width="100" height="80" fill="#5b3a22" stroke="#2a1a10" stroke-width="3"/><path d="M280 136l60-34 60 34z" fill="#3a2616"/><rect x="316" y="160" width="26" height="54" fill="#1a120c"/>
    <ellipse cx="200" cy="240" rx="40" ry="8" fill="#000" opacity=".25"/><circle cx="200" cy="224" r="10" fill="#e2b693"/><path d="M180 262q4-30 20-30t20 30z" fill="#6a5a3c"/><path d="M160 256q40 20 80 0" fill="none" stroke="#8a7a58" stroke-width="3"/>`),
    vila: () => SVG(`<defs>${GL('vg', '#ffd27a')}</defs><rect width="400" height="300" fill="#0b1220"/>${[[50, 24], [120, 14], [210, 30], [300, 16], [372, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff" opacity=".7"/>`).join('')}
    <rect x="14" y="70" width="140" height="160" fill="#3d2c24"/><path d="M6 72l78-40 78 40z" fill="#2a1a14"/><rect x="34" y="104" width="34" height="46" fill="#ffd27a" opacity=".55"/><rect x="92" y="150" width="34" height="80" fill="#1a120c"/><rect x="40" y="82" width="86" height="14" fill="#e6dcc0"/><path d="M60 40v-20M60 20l22 6" stroke="#9a8a6a" stroke-width="2"/>
    <rect x="160" y="100" width="80" height="94" fill="#5b3a22" stroke="#2a1a10" stroke-width="4"/><rect x="170" y="110" width="26" height="34" fill="#e6dcc0"/><rect x="206" y="110" width="24" height="26" fill="#e8dcc0"/><rect x="176" y="194" width="8" height="38" fill="#3a2616"/><rect x="216" y="194" width="8" height="38" fill="#3a2616"/>
    <rect x="256" y="70" width="136" height="160" fill="#4a2a24"/><path d="M248 72l76-38 76 38z" fill="#2a1612"/><rect x="274" y="104" width="34" height="42" fill="#ffd27a" opacity=".6"/><rect x="336" y="104" width="34" height="42" fill="#ffd27a" opacity=".6"/><rect x="302" y="160" width="40" height="70" fill="#1a0e0a"/><circle cx="322" cy="86" r="24" fill="url(#vg)" opacity=".6"/>
    <rect y="228" width="400" height="72" fill="#26242a"/><path d="M0 252H400M0 276H400" stroke="#1a181c" stroke-width="2"/>`),
    cais: () => SVG(`<defs>${GL('kg', '#ffd27a')}</defs><rect width="400" height="300" fill="#0a1424"/><circle cx="46" cy="40" r="60" fill="url(#kg)" opacity=".4"/><rect x="42" y="40" width="6" height="140" fill="#222"/><circle cx="45" cy="36" r="6" fill="#ffe7a8"/>
    <rect y="110" width="400" height="100" fill="#10304a"/><path d="M0 140q40-10 80 0t80 0t80 0t80 0t80 0M0 190q40-10 80 0t80 0t80 0t80 0t80 0" fill="none" stroke="#6fa0c0" stroke-width="2" opacity=".5"/>
    <path d="M160 160h180l-20 40H190z" fill="#e8e4d0"/><rect x="168" y="172" width="164" height="8" fill="#ffffff"/><rect x="216" y="116" width="86" height="46" rx="4" fill="#3a3a44"/><rect x="226" y="124" width="26" height="22" fill="#9db4c8" opacity=".7"/><rect x="262" y="124" width="26" height="22" fill="#9db4c8" opacity=".7"/><path d="M318 96v66" stroke="#8a2a2a" stroke-width="3"/><path d="M318 96l22 8-22 8z" fill="#b33a2a"/>
    <rect y="206" width="400" height="94" fill="#5b3a22"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M${i * 50} 206V300" stroke="#2a1a10" stroke-width="2"/>`).join('')}<rect y="204" width="400" height="8" fill="#7a5232"/>
    <rect x="70" y="170" width="10" height="40" fill="#2a1a10"/><circle cx="75" cy="168" r="6" fill="#3a2616"/><path d="M75 166q40 20 90 12" fill="none" stroke="#cfc08a" stroke-width="3"/>`)
  };

  // ---- zoom: detalhes dos objetos (só o que se vê; nada diz o que fazer) ----
  const DET = {
    escrivaninha: () => SVG(`<defs>${GL('eg', '#ffd27a')}</defs><rect width="400" height="300" fill="#2e2016"/><rect width="400" height="70" fill="#4a3320"/><circle cx="330" cy="14" r="90" fill="url(#eg)" opacity=".5"/><rect y="70" width="400" height="230" fill="#6a4528"/><rect y="66" width="400" height="8" fill="#8a5a33"/>
    <circle cx="96" cy="124" r="15" fill="#1a1a22"/><rect x="88" y="108" width="16" height="8" fill="#2a2a34"/><path d="M104 116l36-50" stroke="#e8dcc0" stroke-width="3"/>
    <rect x="40" y="186" width="100" height="70" fill="#d8caa4" transform="rotate(6 90 221)"/><g transform="rotate(-5 288 198)"><rect x="224" y="150" width="128" height="96" fill="#eee3c6"/>${[0, 1, 2, 3, 4].map(i => `<rect x="236" y="${166 + i * 14}" width="${96 - (i % 2) * 24}" height="3" fill="#8a7a58" opacity=".6"/>`).join('')}<path d="M236 190h70" stroke="#8a1f1a" stroke-width="1.5"/></g>`),
    gaveta: () => SVG(`<rect width="400" height="300" fill="#3a2a1c"/><rect x="48" y="52" width="64" height="72" fill="#e8dcc0" stroke="#7a5232" stroke-width="6"/><circle cx="80" cy="82" r="12" fill="#b88a60"/><path d="M62 118q18-24 36 0z" fill="#3a2a22"/><rect x="62" y="100" width="36" height="4" fill="#8a8068"/>
    <rect x="30" y="132" width="340" height="168" fill="#5b3a22" stroke="#2a1a10" stroke-width="4"/><rect x="120" y="148" width="160" height="60" fill="#241810"/><path d="M130 190l24-22 38 12 28-14 40 20-20 22z" fill="#d8caa4" transform="rotate(-6 200 180)"/><path d="M150 186l60 6M170 176l40 4" stroke="#4a1a1a" stroke-width="2" opacity=".7"/>
    <path d="M30 218h340" stroke="#2a1a10" stroke-width="3"/><circle cx="200" cy="244" r="5" fill="#d9b25a"/><circle cx="96" cy="244" r="5" fill="#d9b25a"/><circle cx="304" cy="244" r="5" fill="#d9b25a"/>`),
    fogao: () => SVG(`<defs>${GL('fg', '#ffb04a')}</defs><rect width="400" height="300" fill="#2e2016"/><rect x="290" y="60" width="100" height="200" rx="8" fill="#1a1612" stroke="#3a342e" stroke-width="5"/><rect x="306" y="150" width="68" height="50" rx="5" fill="#0e0a08"/><circle cx="340" cy="178" r="44" fill="url(#fg)" opacity=".8"/><rect x="318" y="30" width="18" height="34" fill="#3a342e"/>
    <rect x="150" y="190" width="130" height="10" fill="#7a5232"/><rect x="160" y="200" width="8" height="70" fill="#5b3a22"/><rect x="262" y="200" width="8" height="70" fill="#5b3a22"/><path d="M226 190v-14h26v14z" fill="#f0e6d0"/><path d="M252 180q8 2 0 8" fill="none" stroke="#f0e6d0" stroke-width="3"/>
    <rect x="96" y="240" width="48" height="8" fill="#5b3a22"/><path d="M104 240v-12a16 16 0 0 1 32 0v12z" fill="#b8bcc4" opacity=".85"/><rect x="112" y="204" width="16" height="10" fill="#b8bcc4"/><circle cx="120" cy="222" r="30" fill="url(#fg)" opacity=".4"/>`),
    livro: () => SVG(`<defs>${GL('bg2', '#ffe39a')}</defs><rect width="400" height="300" fill="#1c1a22"/><circle cx="200" cy="40" r="140" fill="url(#bg2)" opacity=".3"/>
    <rect x="40" y="60" width="130" height="8" fill="#5b3a22"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${48 + i * 20}" y="${i % 2 ? 40 : 34}" width="16" height="${i % 2 ? 20 : 26}" fill="${['#7a1f2a', '#3a5a8a', '#2f7a4a', '#b8721a', '#5a3a6a', '#7a5a2a'][i]}"/>`).join('')}
    <rect y="160" width="400" height="140" fill="#5b3a22"/><rect y="156" width="400" height="8" fill="#7a5232"/>
    <g transform="rotate(-4 180 200)"><rect x="76" y="168" width="208" height="112" rx="5" fill="#4a2f1c"/><rect x="82" y="174" width="98" height="100" fill="#eadfc2"/><rect x="184" y="174" width="96" height="100" fill="#e6d9b8"/><rect x="179" y="174" width="6" height="100" fill="#7a5a38"/>${[0, 1, 2, 3, 4].map(i => `<rect x="90" y="${186 + i * 14}" width="${80 - (i % 2) * 20}" height="3" fill="#1a1a1a" opacity=".6"/>`).join('')}${[0, 1, 2, 3, 4].map(i => `<rect x="194" y="${186 + i * 14}" width="${78 - (i % 2) * 20}" height="2.5" fill="#2a2a5a" opacity=".55"/>`).join('')}</g>`),
    piso: () => SVG(`<rect width="400" height="300" fill="#4a3320"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect y="${i * 44}" width="400" height="42" fill="${i % 2 ? '#52391f' : '#47301d'}"/>`).join('')}<ellipse cx="80" cy="105" rx="58" ry="22" fill="#10304a" opacity=".75"/><ellipse cx="68" cy="100" rx="22" ry="6" fill="#6fa0c0" opacity=".5"/>
    <g fill="#241810" opacity=".85"><path d="M200 140c-8-22 2-44 16-44s20 18 12 42c-3 9-6 18-12 18s-14-3-16-16z"/><rect x="204" y="156" width="22" height="14" rx="6"/><path d="M250 230c-8-22 2-44 16-44s20 18 12 42c-3 9-6 18-12 18s-14-3-16-16z"/><rect x="254" y="246" width="22" height="14" rx="6"/></g>
    ${[[210, 118, 3], [220, 130, 2.4], [206, 146, 2.8], [262, 208, 3], [270, 222, 2.4], [258, 238, 2.8], [236, 168, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfd6dc"/><circle cx="${x - 1}" cy="${y - 1}" r="${r / 3}" fill="#fff"/>`).join('')}`),
    aparelho: () => SVG(`<defs>${GL('ag', '#ffe39a')}</defs><rect width="400" height="300" fill="#10161e"/><circle cx="200" cy="60" r="170" fill="url(#ag)" opacity=".45"/>
    <rect x="150" y="40" width="100" height="70" rx="6" fill="#3a3328" stroke="#6a5a40" stroke-width="4"/><circle cx="200" cy="75" r="24" fill="#e8dcc0" stroke="#c9a24a" stroke-width="3"/><path d="M200 75v-16M200 75l12 6" stroke="#2a1a10" stroke-width="3" stroke-linecap="round"/>
    <path d="M60 170h280" stroke="#3a342e" stroke-width="6"/><path d="M120 170v18" stroke="#3a342e" stroke-width="5"/><g transform="rotate(8 120 216)"><rect x="96" y="188" width="14" height="60" rx="6" fill="#c9a24a"/><rect x="86" y="244" width="40" height="16" rx="7" fill="#a8832f"/></g>
    <ellipse cx="260" cy="214" rx="64" ry="24" fill="#2a2a30" stroke="#6a5a40" stroke-width="4"/><ellipse cx="260" cy="212" rx="52" ry="17" fill="#cfd6dc"/><ellipse cx="248" cy="208" rx="22" ry="5" fill="#fff" opacity=".6"/><circle cx="330" cy="236" r="4" fill="#cfd6dc"/><circle cx="342" cy="244" r="3" fill="#cfd6dc"/>`),
    galeria: () => SVG(`<defs>${GL('gg', '#ffe39a')}</defs><rect width="400" height="300" fill="#10161e"/><rect x="30" y="40" width="130" height="130" fill="#0a1424" stroke="#6a4a2a" stroke-width="8"/>${chuva(6, 40, 50, 20)}<path d="M30 130q30-10 65 0t65 0" fill="none" stroke="#6fa0c0" stroke-width="3" opacity=".7"/>
    <rect x="190" y="30" width="170" height="240" rx="6" fill="#5b3a22" stroke="#2a1a10" stroke-width="6"/><rect x="206" y="46" width="138" height="208" fill="#4a2f1c" stroke="#3a2416" stroke-width="3"/>${[0, 1, 2, 3].map(i => `<path d="M${224 + i * 34} 50v200" stroke="#3a2416" stroke-width="1.5" opacity=".6"/>`).join('')}
    <rect x="226" y="140" width="40" height="14" rx="5" fill="#d9b25a"/><rect x="262" y="134" width="8" height="26" rx="3" fill="#a8832f"/><circle cx="318" cy="150" r="9" fill="#d9b25a"/><path d="M190 270h170" stroke="#2a1a10" stroke-width="4"/>`),
    tiao: () => SVG(`<rect width="400" height="300" fill="#0a1424"/><rect y="90" width="400" height="60" fill="#10304a"/><rect y="150" width="400" height="150" fill="#c9b283"/><path d="M0 150q60-10 120 0t120 0t160 0V162H0z" fill="#e8dcc0" opacity=".6"/>
    <rect x="30" y="40" width="8" height="120" fill="#5b3a22"/><rect x="170" y="40" width="8" height="120" fill="#5b3a22"/><path d="M34 52q70 30 140 0M34 80q70 30 140 0M34 108q70 30 140 0" fill="none" stroke="#8a7a58" stroke-width="2.5"/><path d="M60 60v50M90 66v52M120 66v52M150 60v50" stroke="#8a7a58" stroke-width="1.5" opacity=".7"/>
    ${pessoa(224, 150, '#d9a47a', '#8a7a55')}<path d="M190 214q34 22 80 0" fill="none" stroke="#8a7a58" stroke-width="3"/><rect x="290" y="210" width="70" height="30" rx="8" fill="#6a4528"/><ellipse cx="324" cy="212" rx="30" ry="6" fill="#4a2f1c"/>`),
    gruta: () => SVG(`<rect width="400" height="300" fill="#10181e"/><path d="M0 0h110q-30 140 10 300H0z" fill="#26343b"/><path d="M400 0h-90q34 150-14 300h104z" fill="#202c33"/><path d="M110 0q40 150 0 300h186q-40-150 0-300z" fill="#080e12"/>
    <path d="M30 70q40-12 80 0" fill="none" stroke="#6fa0c0" stroke-width="3" opacity=".8"/><path d="M30 92q40-12 80 0" fill="none" stroke="#6fa0c0" stroke-width="2" opacity=".5"/><path d="M0 260h400v40H0z" fill="#10304a" opacity=".6"/>
    <path d="M170 250l30-34 30 34" fill="#05080c" stroke="#3a4a52" stroke-width="3"/><g transform="rotate(-8 200 218)"><rect x="176" y="198" width="46" height="34" fill="#e6dcc0"/><path d="M182 208h32M182 216h26" stroke="#3a3a44" stroke-width="2" opacity=".7"/></g>`),
    barraca: () => SVG(`<rect width="400" height="300" fill="#2e2016"/>${tabuas(10, 40, 220, '#4a3220', '#52391f')}<rect y="220" width="400" height="80" fill="#3a2a1c"/>
    <path d="M40 40q70 36 140 0M40 70q70 36 140 0M40 100q70 36 140 0" fill="none" stroke="#a8986a" stroke-width="3"/><path d="M70 46v50M100 56v52M130 56v52M160 46v50" stroke="#a8986a" stroke-width="1.5" opacity=".7"/>
    <rect x="160" y="160" width="130" height="70" rx="5" fill="#6a4528" stroke="#2a1a10" stroke-width="4"/>${[0, 1, 2, 3].map(i => `<rect x="${176 + i * 28}" y="136" width="9" height="30" rx="2" fill="#b8721a"/>`).join('')}<path d="M170 196c24 14 48-14 70 0s30 6 40-4" fill="none" stroke="#cfc08a" stroke-width="5" stroke-linecap="round"/>
    <rect x="310" y="90" width="12" height="130" fill="#5b3a22"/><path d="M322 96l20 120" stroke="#8a8a8a" stroke-width="4"/>`),
    correio: () => SVG(`<rect width="400" height="300" fill="#3d2c24"/><rect x="20" y="30" width="360" height="90" fill="#2a1a14"/>${[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [0, 1].map(j => `<rect x="${34 + i * 44}" y="${40 + j * 40}" width="36" height="32" fill="#4a3220" stroke="#1a100a" stroke-width="2"/><rect x="${44 + i * 44}" y="${50 + j * 40}" width="16" height="10" fill="#e6dcc0" opacity=".7"/>`)).join('')}
    <rect y="130" width="400" height="170" fill="#5b3a22"/><rect y="126" width="400" height="10" fill="#8a5a33"/>
    <rect x="64" y="136" width="70" height="20" rx="4" fill="#2a2a30"/><rect x="84" y="118" width="40" height="22" rx="4" fill="#c9a24a"/><circle cx="96" cy="148" r="8" fill="#c9a24a"/><path d="M104 140l24-16" stroke="#e8dcc0" stroke-width="3"/>
    <g transform="rotate(-3 248 200)"><rect x="170" y="154" width="156" height="100" rx="4" fill="#4a2f1c"/><rect x="176" y="160" width="72" height="88" fill="#eadfc2"/><rect x="250" y="160" width="70" height="88" fill="#e6d9b8"/>${[0, 1, 2, 3, 4].map(i => `<rect x="184" y="${172 + i * 14}" width="${56 - (i % 2) * 14}" height="3" fill="#2a2a5a" opacity=".6"/>`).join('')}<rect x="258" y="188" width="54" height="5" fill="#8a1f1a" opacity=".75"/></g>`),
    edital: () => SVG(`<rect width="400" height="300" fill="#3a1f18"/><rect x="26" y="26" width="348" height="248" rx="10" fill="#8b6b47" stroke="#2a1a10" stroke-width="8"/><rect x="42" y="42" width="316" height="216" fill="#a98558"/>
    <g transform="rotate(-2 120 135)"><rect x="66" y="64" width="112" height="146" fill="#f2ecd8"/><rect x="66" y="64" width="112" height="22" fill="#2a3a4a"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="78" y="${96 + i * 12}" width="${88 - (i % 3) * 14}" height="3" fill="#b9ae92"/>`).join('')}<rect x="90" y="176" width="64" height="8" fill="#8a1f1a" opacity=".8"/><circle cx="122" cy="64" r="5" fill="#b3261e"/></g>
    <g transform="rotate(2 272 130)"><rect x="210" y="58" width="124" height="150" fill="#e8dcc0"/><path d="M222 110h100M222 124h100" stroke="#8a7a58" stroke-width="2"/><path d="M226 150l60-26h40v26z" fill="#2a3a4a"/><rect x="226" y="150" width="96" height="30" fill="#2a3a4a"/><circle cx="272" cy="58" r="5" fill="#2f7a4a"/></g>`),
    taberna: () => SVG(`<rect width="400" height="300" fill="#3a1d18"/><rect x="40" y="40" width="130" height="8" fill="#8a5a33"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${50 + i * 20}" y="${i % 2 ? 4 : 0}" width="14" height="${i % 2 ? 36 : 40}" rx="4" fill="${['#2f7a4a', '#b8721a', '#7a1f2a', '#3a5a8a'][i % 4]}"/>`).join('')}
    <rect x="216" y="76" width="112" height="88" fill="#d8c8a0" stroke="#7a5232" stroke-width="7"/><path d="M226 140h92l-26-26-24 18-18-12z" fill="#2a3a4a" opacity=".85"/><rect x="226" y="122" width="92" height="12" fill="#0a1424" opacity=".7"/><rect x="262" y="96" width="20" height="26" fill="#2a1a14"/>
    <rect y="196" width="400" height="104" fill="#5b3a22"/><rect y="184" width="400" height="16" fill="#8a5a33"/><path d="M96 184v-26h42v26z" fill="#e0a64a" opacity=".85"/><path d="M138 164q12 4 0 14" fill="none" stroke="#e0a64a" stroke-width="3"/><rect x="190" y="170" width="40" height="14" fill="#f2ecd8" transform="rotate(-5 210 177)"/>`),
    lancha: () => SVG(`<defs>${GL('lc', '#ffd27a')}</defs><rect width="400" height="300" fill="#2a1f18"/>${tabuas(10, 40, 300, '#3a2a1c', '#33241a')}<circle cx="300" cy="100" r="100" fill="url(#lc)" opacity=".3"/>
    <rect x="240" y="60" width="120" height="90" rx="8" fill="#0a1424" stroke="#c9a24a" stroke-width="6"/><rect x="240" y="108" width="120" height="14" fill="#ffffff" opacity=".9"/><rect x="240" y="122" width="120" height="28" fill="#e8e4d0" opacity=".6"/>
    <rect y="196" width="400" height="14" fill="#7a5232"/><rect y="210" width="400" height="90" fill="#4a3220"/><g><rect x="150" y="190" width="100" height="38" rx="6" fill="#3a2418" stroke="#1a100a" stroke-width="3"/><rect x="190" y="182" width="20" height="10" rx="3" fill="#c9a24a"/><path d="M158 202h84" stroke="#1a100a" stroke-width="2"/></g>
    <g transform="rotate(-8 100 234)"><path d="M62 236c0-12 8-18 20-18h24c10 0 20 8 26 12l14 6c4 3 4 8 0 10H68c-4 0-6-4-6-10z" fill="#1a1410"/><rect x="62" y="244" width="70" height="5" rx="2" fill="#0a0806"/></g>
    ${[[78, 250, 3], [100, 252, 2.4], [122, 250, 2.8], [92, 238, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfd6dc"/><circle cx="${x - 1}" cy="${y - 1}" r="${r / 3}" fill="#fff"/>`).join('')}`),
    barqueiro: () => SVG(`<rect width="400" height="300" fill="#0a1424"/><rect y="40" width="400" height="90" fill="#10304a"/><path d="M0 70q40-10 80 0t80 0t80 0t80 0t80 0" fill="none" stroke="#6fa0c0" stroke-width="2" opacity=".5"/>
    <rect y="190" width="400" height="110" fill="#5b3a22"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M${i * 50} 190V300" stroke="#2a1a10" stroke-width="2"/>`).join('')}<rect y="186" width="400" height="8" fill="#7a5232"/>
    <rect x="50" y="66" width="30" height="120" fill="#3a2616"/><path d="M64 70q50 30 20 70t30 40" fill="none" stroke="#cfc08a" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="68" r="12" fill="#2a1a10"/>
    ${pessoa(220, 130, '#c89268', '#3a4a6a', '#8a7a55')}<rect x="290" y="220" width="60" height="30" rx="4" fill="#2a2a30"/><path d="M300 220v-10h40v10" fill="none" stroke="#6a5a40" stroke-width="3"/>`)
  };

  return {
    sala: 'casa',                // cômodo em que o mapa abre
    vis: ['anibal', 'rui'],      // contatos que já aparecem no começo (o Inspetor 'anibal' é obrigatório)
    grupo: GRUPO_IDS, chaves: CHAVES, cores: CORES, look: LOOK, SALAS, HS, CENA, DET
  };
};
