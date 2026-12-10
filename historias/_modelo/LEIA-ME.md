# Como criar uma nova história

Cada história fica na própria pasta: `historias/<id>/`. O `<id>` é um nome curto, só com letras minúsculas, números e hífen (ex.: `farol`).

## Arquivos da pasta

| Arquivo | O que tem | Vai para o navegador? |
|---|---|---|
| `historia.js` | Texto, personagens, pistas, solução, prompts da IA e regras do mapa | **Não.** Tem a solução. |
| `provas.js` | Imagem de cada prova (opcional) | Só a imagem, quando a pista é descoberta |
| `cliente.js` | Parte visual: rostos desenhados, mapa, cenários, cores | Sim. **Sem segredos.** |

## Passo a passo

1. Copie a pasta `historias/violino` para `historias/<id>`.
2. Em `historia.js`, troque `META` (título e resumo que aparecem no menu), `LOCAIS`, `MAPA_TITULO`, o texto, os personagens, as pistas e a solução.
3. Em `cliente.js`, troque o mapa (`SALAS`, `HS`, `CENA`, `DET`), os rostos (`LOOK`), `GRUPO_IDS`, `CHAVES`, `CORES` e `vis`.
4. Registre o id em `historias/index.js`, na lista `IDS`. A primeira da lista é a história padrão.
5. Fotos opcionais: `fotos/<id>/<personagem>.jpg` e `locais/<id>/<lugar>.jpg`. Sem foto, o app usa o desenho.

## Regras que o app espera

- O Inspetor tem sempre o id `anibal` (o nome pode ser outro). Ele é o narrador e abre o jogo.
- `historia.js` precisa exportar: `meta, LOCAIS, suspeitos, pistas, pista, falaProva, examinar, mapa, publico, promptSuspeito, promptNarrador, promptAcusacao, promptGrupo, GRUPO, SOLUCAO, CULPADO, ARMAS, MOTIVOS, ARMA_CERTA, MOTIVO_CERTO`.
- Cada história guarda o progresso do jogador separado. A história padrão usa a chave antiga, então quem já estava jogando não perde nada.
- Os ids dos suspeitos são livres (ex.: `olegario`, `celina`), mas precisam estar na lista `GRUPO` de `historia.js` e em `GRUPO_IDS` de `cliente.js`. O servidor lê a lista `GRUPO` para montar o grupo de interrogatório. Só `anibal` (o Inspetor) tem id fixo.
- Exemplos prontos: `historias/violino` (teatro, 1908) e `historias/farol` (farol, 1931).
