# Os Nossos Jogos

Uma página com os jogos de browser que vamos criando. Cada jogo vive na sua pasta.

Site: https://jogoshugo.github.io/

## Jogos

- **Road to the Belt** (`boxing/`): carreira de boxe com treino no ginásio, torneios até ao título mundial e uma pequena simulação de vida (em português e inglês). Código em `boxing/src`, junta-se com `sh boxing/build.sh`.
- **Sandrider** (`sandrider/`): corredor no deserto com especiaria e um verme gigante para montar.
- **Pinball** (`pinball/`): mesas de pinball 3D feitas em código com [three.js](https://threejs.org/). A primeira é "The Puppet Theatre".

## Acrescentar um jogo

1. Criar uma pasta nova, por exemplo `memoria/`, com o `index.html` do jogo.
2. Acrescentar uma linha à lista `GAMES` em `index.html`.
3. Para usar o Top 10 partilhado, usar um `game_id` próprio (letras minúsculas, números e hífenes), como faz `pinball/src/75_scores.js`.

## Estrutura

| Caminho | O que é |
|---|---|
| `index.html` | Página inicial, com a lista de jogos (`GAMES`). |
| `config.js` | Definições comuns a todos os jogos (endereço e chave do Top 10 partilhado). |
| `icons/`, `manifest.webmanifest` | Ícone do site (separador, ecrã principal do iPad/telemóvel). `icons/icon.svg` é o original; os PNG são gerados a partir dele. |
| `supabase/setup.sql` | Cria a tabela de pontuações partilhada no Supabase (uma só para todos os jogos). |
| `pinball/index.html` | Menu das mesas de pinball. Uma mesa nova é uma linha em `TABLES`. |
| `pinball/puppet-theatre/` | A mesa "The Puppet Theatre": `index.html` (gerado) e `music.mp3`. |
| `pinball/src/` | Código-fonte da mesa, em partes. |
| `pinball/build.sh` | Junta `pinball/src/` em `pinball/puppet-theatre/index.html`. |
| `pinball/tests/` | Testes de física (Node) e testes no navegador (Playwright). |

## Alterar o pinball

1. Editar os ficheiros em `pinball/src/`.
2. Correr `sh pinball/build.sh` (no Windows, no Git Bash).
3. `git add -A`, `git commit -m "..."` e `git push`. O site atualiza-se em cerca de um minuto.

## Top 10 partilhado

As pontuações ficam numa tabela do [Supabase](https://supabase.com) (plano gratuito), iguais em todos os dispositivos.

1. Criar um projeto no Supabase.
2. Em **SQL Editor**, correr o conteúdo de `supabase/setup.sql`.
3. Em **Project Settings > API Keys**, copiar o URL do projeto e a *publishable key* para `config.js`.

A chave *publishable* foi feita para ficar pública: as regras em `setup.sql` só deixam ler e acrescentar pontuações, nunca alterar ou apagar. Sem `config.js` preenchido, cada navegador guarda as suas próprias pontuações.

## Testes

```sh
npm install                                     # uma vez
cd pinball/tests && node test_phys.mjs          # física
sh pinball/tests/runshot.sh pinball/tests/t4.js  # jogo automático no navegador (precisa de Python + Playwright)
```
