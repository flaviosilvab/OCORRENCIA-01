# Multiplayer cooperativo

Todos da sala investigam o MESMO caso: conversas, provas, mapa, contatos e quadro são compartilhados. Anotações pessoais (aba Anotações) ficam só com cada jogador.

## Como jogar
- Menu (☰) → "Jogar em grupo" no caso desejado: cria a sala e mostra o código de 5 caracteres.
- Toque na pílula com o código (topo da lista) → "Convidar": envia o link `/?sala=CODIGO`.
- Quem tem o código entra pelo menu (campo "Código") ou pelo link. Máximo de 8 pessoas por sala.
- Quem volta (mesmo navegador) reentra como o mesmo jogador e recupera tudo.

## Como funciona
- `sala.js` (novo) guarda o estado de cada sala e usa SSE (`/api/sala/:codigo/eventos`) para avisar os outros. Sem dependências novas.
- O navegador manda só o que é novo (`/api/sala/:codigo/sync`). Mensagens têm `mid` (id) e `ts` (hora do servidor), então juntam sem duplicar. Provas, contatos e marcas do mapa só crescem. O quadro: o último a mexer vence.
- Enquanto a IA responde, a pergunta e a resposta seguem juntas; os outros veem "digitando…" naquele contato.
- Tentativas de acusação e o desfecho são compartilhados (3 tentativas para o grupo todo). "Reiniciar caso" reinicia para todos.
- As rotas de IA não mudaram.

## Configuração
- `DATA_DIR` (opcional): pasta onde fica `salas.json` (cópia das salas, para sobreviver a reinícios). Na Railway, sem Volume o arquivo some a cada deploy; as salas ativas continuam funcionando em memória.
- Salas inativas por 24 h são apagadas. Limites: 300 salas, 12 criações/hora e 400 sincronizações/minuto por IP.

## Limites conhecidos
- O servidor valida formato e tamanho de tudo que recebe, mas as provas continuam sendo informadas pelo navegador (como no jogo solo). Para um jogo competitivo, o próximo passo seria o servidor ser o único a decidir o que foi achado.
- Duas pessoas mexendo ao mesmo tempo na MESMA nota ou no MESMO fio do quadro: vale a última.
