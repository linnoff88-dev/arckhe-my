ï»¿# Andaime

<div align="center">
  <img src="capa/logo.svg" alt="ARCKHÉ AI" height="48" />
  <p><strong>ARCKHÉ AI</strong></p>
</div>


**v1.16.0** ê¢â¬â Plataforma pedagêÂ³gica com IA socrêÂ¡tica. A IA nunca entrega a resposta pronta: trabalha sobre a produêÂ§êÂ£o do aluno, devolve perguntas orientadoras e mantêÂ©m a responsabilidade cognitiva com o estudante (princêÂ­pio do espelho).

TrêÂªs verticais funcionando ponta-a-ponta dentro de um mesmo classroom:

- **Andaime Junior** ê¢â¬â ateliêÂª de livros ilustrados para crianêÂ§as (~10 anos). Personagens, objetos, cenas e capa via `flux2-klein` (self-hosted). PublicaêÂ§êÂ£o no mural da turma + mural global.
- **Andaime Math** ê¢â¬â tutor socrêÂ¡tico de matemêÂ¡tica. Aluno tenta, IA faz pergunta de retomada (nunca revela a resposta, mesmo apêÂ³s mêÂºltiplos erros).
- **Filmes** ê¢â¬â Storybook do Junior renderizado server-side em MP4 1080êâ1920 via Remotion, com narraêÂ§êÂ£o TTS via ARCKHÉvox (engine edge).

## PrêÂ©-requisitos

- Node 20+, pnpm 10+
- Docker (Supabase local)
- `ANTHROPIC_API_KEY` (chat socrêÂ¡tico + AI suggester + Math)
- Self-hosted opcional: `ARCKHÉimg` (`:8000`, geraêÂ§êÂ£o de imagem flux2-klein) e `ARCKHÉvox` (`:8010`, TTS+êÂ¡udio)

## Setup

```bash
pnpm install
cp .env.local.example .env.local            # ajuste valores
pnpm exec supabase start                    # Postgres + Auth local (portas 55321-55329)
pnpm exec supabase db reset                 # aplica todas as migraêÂ§êÂµes 0001ê¢â¬â0014
pnpm exec supabase gen types typescript --local > src/types/database.ts
pnpm dev                                    # http://localhost:3000
```

## Portas (Supabase local)

Para evitar conflito com outras instêÂ¢ncias, este projeto usa **55321-55329**:

- API: `http://127.0.0.1:55321`
- DB: `postgresql://postgres:postgres@127.0.0.1:55322/postgres`
- Studio: `http://127.0.0.1:55323`

## Roles e fluxos

TrêÂªs roles, cada uma com home prêÂ³pria em `/dashboard`:

### Aluno (`student`)
1. `/signup` ê¢â â cria conta (default: student)
2. `/student/join` ê¢â â entra na turma com cêÂ³digo `ANDA-XXXX`
3. Abre tarefa em `/student/assignment/[id]`
4. **Junior:** cria personagens ê¢â â objetos ê¢â â cenas ê¢â â publica livro no mural da turma
5. **RedaêÂ§êÂ£o:** "tente primeiro" ê¢â â diêÂ¡logo socrêÂ¡tico ê¢â â versêÂ£o final ê¢â â score
6. **Math:** envia tentativa ê¢â â IA devolve pergunta (nunca a resposta)

### Professor (`teacher`)
1. `/signup` ê¢â â `/teacher/classes/new` (auto-promove para teacher)
2. Cria turma com template role-aware (junior/redaêÂ§êÂ£o/math) e starter assignment opcional
3. Convida alunos via link copiêÂ¡vel + WhatsApp ou bulk-enroll por planilha
4. Painel: `/teacher/assignments/[id]` mostra mêÂ©tricas + tentativas filtrêÂ¡veis + estrela ê¢Ëâ¦ pra destacar no mural
5. `/teacher/junior/[attemptId]` para ver trilha do livro de uma crianêÂ§a
6. AI suggester (`ê¢ÅÂ¨ me dêÂ¡ uma ideia`) gera enunciados; PDF download via jspdf

### Pai/MêÂ£e (`parent`)
1. Self-upgrade do role student via `/api/auth/become`
2. VêÂª tarefas dos filhos no mesmo dashboard

## Mural

- `/mural` ê¢â¬â global (todos os livros publicados publicamente)
- `/aulas/[id]/mural` ê¢â¬â mural da turma (acesso pêÂºblico com service-role bypass de RLS)
- `/mural/[publicationId]` ê¢â¬â leitor com cenas + êÂ¡udio + render server MP4

## Filmes (Remotion + TTS)

- `<RenderServerButton>` chama `/api/junior/render?storybookId=ê¢â¬Â¦&narrate=true`
- Composition: `src/remotion/Storybook.tsx` (1080êâ1920, ken-burns + fade, 7s/cena)
- Backend: `selectComposition` + `renderMedia` em `src/lib/junior/render-storybook.ts`
- TTS: `src/lib/junior/ARCKHÉvox-tts.ts` POST `/api/jobs/tts` engine edge ê¢â â base64 data URL ê¢â â `<Audio>` por cena
- Config: `next.config.ts` com `serverExternalPackages` para resolver compositor do Remotion sem Turbopack-error

## Math vertical (v1.16.0)

- `<MathWorkspace>` com submissêÂ£o livre (texto)
- POST `/api/math/answer` chama Claude com prompt do problema (`assignment.prompt`), resposta esperada (`criteria`), histêÂ³rico de tentativas (`turns`)
- ValidaêÂ§êÂ£o dura: regex bloqueia "a resposta êÂ©ê¢â¬Â¦" no output da IA; sempre devolve uma pergunta de retomada
- Sem schema novo ê¢â¬â reusa `attempts/turns`. AnimaêÂ§êÂ£o Manim render real ainda pendente.

## Guardrails da IA

- **PrêÂ©-classificador** (regex, sem token): bloqueia "me dêÂ¡ a resposta", "responde isso", "nêÂ£o sei nada"
- **System prompt** rêÂ­gido (`src/lib/ai/system-prompt.ts`): princêÂ­pios nêÂ£o-negociêÂ¡veis, estrutura socrêÂ¡tica
- **PêÂ³s-validador**: respostas que comeêÂ§am com "a resposta êÂ©ê¢â¬Â¦" sêÂ£o substituêÂ­das por pergunta de recuo
- **Limite de pistas** por tarefa (configurêÂ¡vel)
- **Logging integral** em `turns` + `event_log` para auditoria pedagêÂ³gica
- **Mirror principle no Math**: mesmo apêÂ³s N erros, IA jamais revela a resposta

## Stack

- **Next.js 16** (App Router, TS, Turbopack) ê¢â¬â leia guides em `node_modules/next/dist/docs/` (breaking changes vs versêÂµes anteriores)
- **Tailwind 4** + **shadcn/ui** com tokens `parchment` (paper/ink/magic)
- **Supabase** (Postgres + Auth + RLS + realtime publication migr 0014)
- **Anthropic SDK** + **Claude Sonnet 4.6** com prompt caching
- **Remotion** vendored em v1.14+ para render server-side
- **Self-hosted infra** (vizinhos, opcionais): `ARCKHÉimg` (flux2-klein), `ARCKHÉvox` (TTS edge/chatterbox)

## Schema (migraêÂ§êÂµes)

| Mig   | ConteêÂºdo                                                                 |
|-------|--------------------------------------------------------------------------|
| 0001  | Esquema base: users, classes, assignments, attempts, turns, event_log    |
| 0009  | Slice 6: `assignments.lesson_type`, `junior_books.attempt_id`, scope     |
| 0010  | Slice 7: `assignments.featured_attempt_id` (destaque ê¢Ëâ¦)                  |
| 0011  | Role `parent` + trigger `handle_new_user` lêÂª `raw_user_meta_data->role`  |
| 0012  | Feedback do professor (`teacher_feedback`)                               |
| 0013  | Phase D: `attempt_messages` (chat), `notifications`                      |
| 0014  | Realtime publication para chat e notificaêÂ§êÂµes                            |

## Estrutura de rotas

```
/                                           landing (3 cards de entrada)
/login, /signup, /callback                  auth
/dashboard                                  home role-aware
/junior                                     mural global
/junior/criar                               workspace (criar livro)
/aulas/[id]/mural                           mural da turma (pêÂºblico)
/mural/[publicationId]                      leitor

/student/join                               entrar em turma por cêÂ³digo
/student/assignment/[id]                    workspace do aluno (Junior/Math/RedaêÂ§êÂ£o)

/teacher/classes/new                        criar turma + template
/teacher/classes/[id]                       turma (alunos, tarefas, convite, bulk)
/teacher/classes/[id]/assignments/new       criar tarefa (com AI suggester)
/teacher/assignments/[id]                   mêÂ©tricas + tentativas (ê¢Ëâ¦ destacar)
/teacher/attempts/[id]                      trilha de uma tentativa
/teacher/junior/[attemptId]                 trilha de livro Junior

API (POST/GET/PATCH/DELETE):
/api/auth/{signout,switch,become}
/api/class/{create,join,[id],[id]/bulk-enroll}
/api/assignment/{create,suggest,[id],[id]/feature}
/api/attempt/{start,finalize,[id]/messages}
/api/junior/{ambient,publish,render}
/api/math/answer
/api/mural,  /api/mural/[id]
/api/notifications
/api/chat
```

## Testes

```bash
pnpm test          # unit (Vitest)
pnpm tsc --noEmit  # typecheck
pnpm lint
pnpm build         # production build
```

## HistêÂ³rico de versêÂµes

| VersêÂ£o  | Tema                                                                  |
|---------|-----------------------------------------------------------------------|
| v1.3.0  | Slice 2 ê¢â¬â workspace `/junior`, cookie-anon (deprecated em Slice 6)    |
| v1.4.0  | Slice 3 ê¢â¬â cenas via flux2-klein multi-ref + caption ollama qwen2.5    |
| v1.5.0  | Slice 4 ê¢â¬â workspace 6 atos + Filme slideshow                          |
| v1.6.0  | Slice 5 ê¢â¬â mural + publicaêÂ§êÂ£o anêÂ´nima                                  |
| v1.7.0  | Slice 6 ê¢â¬â login simplificado, classroom unificado                     |
| v1.8.0  | Slice 6 ê¢â¬â mig 0009, dispatcher, resolveBook                           |
| v1.9.0  | Slice 7 ê¢â¬â painel pedagêÂ³gico, mêÂ©tricas, ê¢Ëâ¦ destacar                     |
| v1.9.1  | Role `parent`                                                         |
| v1.10.0 | Templates de turma role-aware                                         |
| v1.11.0 | Galeria de turmas, invite, CRUD, feedback                             |
| v1.12.0 | AI suggester, PDF, bulk-enroll, trocar conta                          |
| v1.13.0 | Phase D ê¢â¬â chat, notificaêÂ§êÂµes, math placeholder, render cliente .webm  |
| v1.14.0 | Remotion Phase 2 ê¢â¬â server-side MP4 1080êâ1920                          |
| v1.15.0 | Remotion Phase 3 ê¢â¬â narraêÂ§êÂ£o TTS via ARCKHÉvox edge                     |
| v1.16.0 | Math vertical ê¢â¬â tutor socrêÂ¡tico funcional                             |

## PrincêÂ­pios nêÂ£o-negociêÂ¡veis

- **Mirror principle**: IA espelha esforêÂ§o do aluno, nunca substitui (`memory/product_principle_mirror.md`)
- **Mirror no Math**: nunca revelar a resposta, mesmo apêÂ³s N erros (`memory/mirror_principle_math.md`)
- **Sem dopamina-shortcut**: zero streaks, XP, badges (`memory/design_direction.md`)
- **HARD RULE infra**: nunca trocar modelo do `ARCKHÉimg` ê¢â¬â sêÂ³ `flux2-klein` (swap trava o servidor 10+ min)

## PrêÂ³ximos passos

- Manim render real (vertical Math ainda sem animaêÂ§êÂ£o)
- Realtime subscription via `supabase.channel()` (substituir polling em chat e notifs ê¢â¬â mig 0014 jêÂ¡ ativou publication)
- Galeria compartilhada cross-book
- ModeraêÂ§êÂ£o automêÂ¡tica para conteêÂºdo de menores (LGPD)
- ImportaêÂ§êÂ£o Google Classroom

Mais detalhe em `docs/superpowers/specs/` e na memêÂ³ria do projeto em `~/.claude/projects/-home-nmaldaner-projetos-my-ARCKHÉ/memory/MEMORY.md`.

---

<div align="center">
  <img src="capa/logo.svg" alt="ARCKHÉ AI" height="32" />
  <p><strong>ARCKHÉ AI</strong></p>
</div>