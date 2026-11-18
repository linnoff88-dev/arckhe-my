# Andaime

<div align="center">
  <img src="capa/logo.svg" alt="Arckhé AI" height="48" />
  <p><strong>Arckhé AI</strong></p>
</div>


**v1.16.0** â€” Plataforma pedagÃ³gica com IA socrÃ¡tica. A IA nunca entrega a resposta pronta: trabalha sobre a produÃ§Ã£o do aluno, devolve perguntas orientadoras e mantÃ©m a responsabilidade cognitiva com o estudante (princÃ­pio do espelho).

TrÃªs verticais funcionando ponta-a-ponta dentro de um mesmo classroom:

- **Andaime Junior** â€” ateliÃª de livros ilustrados para crianÃ§as (~10 anos). Personagens, objetos, cenas e capa via `flux2-klein` (self-hosted). PublicaÃ§Ã£o no mural da turma + mural global.
- **Andaime Math** â€” tutor socrÃ¡tico de matemÃ¡tica. Aluno tenta, IA faz pergunta de retomada (nunca revela a resposta, mesmo apÃ³s mÃºltiplos erros).
- **Filmes** â€” Storybook do Junior renderizado server-side em MP4 1080Ã—1920 via Remotion, com narraÃ§Ã£o TTS via inemavox (engine edge).

## PrÃ©-requisitos

- Node 20+, pnpm 10+
- Docker (Supabase local)
- `ANTHROPIC_API_KEY` (chat socrÃ¡tico + AI suggester + Math)
- Self-hosted opcional: `inemaimg` (`:8000`, geraÃ§Ã£o de imagem flux2-klein) e `inemavox` (`:8010`, TTS+Ã¡udio)

## Setup

```bash
pnpm install
cp .env.local.example .env.local            # ajuste valores
pnpm exec supabase start                    # Postgres + Auth local (portas 55321-55329)
pnpm exec supabase db reset                 # aplica todas as migraÃ§Ãµes 0001â€“0014
pnpm exec supabase gen types typescript --local > src/types/database.ts
pnpm dev                                    # http://localhost:3000
```

## Portas (Supabase local)

Para evitar conflito com outras instÃ¢ncias, este projeto usa **55321-55329**:

- API: `http://127.0.0.1:55321`
- DB: `postgresql://postgres:postgres@127.0.0.1:55322/postgres`
- Studio: `http://127.0.0.1:55323`

## Roles e fluxos

TrÃªs roles, cada uma com home prÃ³pria em `/dashboard`:

### Aluno (`student`)
1. `/signup` â†’ cria conta (default: student)
2. `/student/join` â†’ entra na turma com cÃ³digo `ANDA-XXXX`
3. Abre tarefa em `/student/assignment/[id]`
4. **Junior:** cria personagens â†’ objetos â†’ cenas â†’ publica livro no mural da turma
5. **RedaÃ§Ã£o:** "tente primeiro" â†’ diÃ¡logo socrÃ¡tico â†’ versÃ£o final â†’ score
6. **Math:** envia tentativa â†’ IA devolve pergunta (nunca a resposta)

### Professor (`teacher`)
1. `/signup` â†’ `/teacher/classes/new` (auto-promove para teacher)
2. Cria turma com template role-aware (junior/redaÃ§Ã£o/math) e starter assignment opcional
3. Convida alunos via link copiÃ¡vel + WhatsApp ou bulk-enroll por planilha
4. Painel: `/teacher/assignments/[id]` mostra mÃ©tricas + tentativas filtrÃ¡veis + estrela â˜… pra destacar no mural
5. `/teacher/junior/[attemptId]` para ver trilha do livro de uma crianÃ§a
6. AI suggester (`âœ¨ me dÃ¡ uma ideia`) gera enunciados; PDF download via jspdf

### Pai/MÃ£e (`parent`)
1. Self-upgrade do role student via `/api/auth/become`
2. VÃª tarefas dos filhos no mesmo dashboard

## Mural

- `/mural` â€” global (todos os livros publicados publicamente)
- `/aulas/[id]/mural` â€” mural da turma (acesso pÃºblico com service-role bypass de RLS)
- `/mural/[publicationId]` â€” leitor com cenas + Ã¡udio + render server MP4

## Filmes (Remotion + TTS)

- `<RenderServerButton>` chama `/api/junior/render?storybookId=â€¦&narrate=true`
- Composition: `src/remotion/Storybook.tsx` (1080Ã—1920, ken-burns + fade, 7s/cena)
- Backend: `selectComposition` + `renderMedia` em `src/lib/junior/render-storybook.ts`
- TTS: `src/lib/junior/inemavox-tts.ts` POST `/api/jobs/tts` engine edge â†’ base64 data URL â†’ `<Audio>` por cena
- Config: `next.config.ts` com `serverExternalPackages` para resolver compositor do Remotion sem Turbopack-error

## Math vertical (v1.16.0)

- `<MathWorkspace>` com submissÃ£o livre (texto)
- POST `/api/math/answer` chama Claude com prompt do problema (`assignment.prompt`), resposta esperada (`criteria`), histÃ³rico de tentativas (`turns`)
- ValidaÃ§Ã£o dura: regex bloqueia "a resposta Ã©â€¦" no output da IA; sempre devolve uma pergunta de retomada
- Sem schema novo â€” reusa `attempts/turns`. AnimaÃ§Ã£o Manim render real ainda pendente.

## Guardrails da IA

- **PrÃ©-classificador** (regex, sem token): bloqueia "me dÃ¡ a resposta", "responde isso", "nÃ£o sei nada"
- **System prompt** rÃ­gido (`src/lib/ai/system-prompt.ts`): princÃ­pios nÃ£o-negociÃ¡veis, estrutura socrÃ¡tica
- **PÃ³s-validador**: respostas que comeÃ§am com "a resposta Ã©â€¦" sÃ£o substituÃ­das por pergunta de recuo
- **Limite de pistas** por tarefa (configurÃ¡vel)
- **Logging integral** em `turns` + `event_log` para auditoria pedagÃ³gica
- **Mirror principle no Math**: mesmo apÃ³s N erros, IA jamais revela a resposta

## Stack

- **Next.js 16** (App Router, TS, Turbopack) â€” leia guides em `node_modules/next/dist/docs/` (breaking changes vs versÃµes anteriores)
- **Tailwind 4** + **shadcn/ui** com tokens `parchment` (paper/ink/magic)
- **Supabase** (Postgres + Auth + RLS + realtime publication migr 0014)
- **Anthropic SDK** + **Claude Sonnet 4.6** com prompt caching
- **Remotion** vendored em v1.14+ para render server-side
- **Self-hosted infra** (vizinhos, opcionais): `inemaimg` (flux2-klein), `inemavox` (TTS edge/chatterbox)

## Schema (migraÃ§Ãµes)

| Mig   | ConteÃºdo                                                                 |
|-------|--------------------------------------------------------------------------|
| 0001  | Esquema base: users, classes, assignments, attempts, turns, event_log    |
| 0009  | Slice 6: `assignments.lesson_type`, `junior_books.attempt_id`, scope     |
| 0010  | Slice 7: `assignments.featured_attempt_id` (destaque â˜…)                  |
| 0011  | Role `parent` + trigger `handle_new_user` lÃª `raw_user_meta_data->role`  |
| 0012  | Feedback do professor (`teacher_feedback`)                               |
| 0013  | Phase D: `attempt_messages` (chat), `notifications`                      |
| 0014  | Realtime publication para chat e notificaÃ§Ãµes                            |

## Estrutura de rotas

```
/                                           landing (3 cards de entrada)
/login, /signup, /callback                  auth
/dashboard                                  home role-aware
/junior                                     mural global
/junior/criar                               workspace (criar livro)
/aulas/[id]/mural                           mural da turma (pÃºblico)
/mural/[publicationId]                      leitor

/student/join                               entrar em turma por cÃ³digo
/student/assignment/[id]                    workspace do aluno (Junior/Math/RedaÃ§Ã£o)

/teacher/classes/new                        criar turma + template
/teacher/classes/[id]                       turma (alunos, tarefas, convite, bulk)
/teacher/classes/[id]/assignments/new       criar tarefa (com AI suggester)
/teacher/assignments/[id]                   mÃ©tricas + tentativas (â˜… destacar)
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

## HistÃ³rico de versÃµes

| VersÃ£o  | Tema                                                                  |
|---------|-----------------------------------------------------------------------|
| v1.3.0  | Slice 2 â€” workspace `/junior`, cookie-anon (deprecated em Slice 6)    |
| v1.4.0  | Slice 3 â€” cenas via flux2-klein multi-ref + caption ollama qwen2.5    |
| v1.5.0  | Slice 4 â€” workspace 6 atos + Filme slideshow                          |
| v1.6.0  | Slice 5 â€” mural + publicaÃ§Ã£o anÃ´nima                                  |
| v1.7.0  | Slice 6 â€” login simplificado, classroom unificado                     |
| v1.8.0  | Slice 6 â€” mig 0009, dispatcher, resolveBook                           |
| v1.9.0  | Slice 7 â€” painel pedagÃ³gico, mÃ©tricas, â˜… destacar                     |
| v1.9.1  | Role `parent`                                                         |
| v1.10.0 | Templates de turma role-aware                                         |
| v1.11.0 | Galeria de turmas, invite, CRUD, feedback                             |
| v1.12.0 | AI suggester, PDF, bulk-enroll, trocar conta                          |
| v1.13.0 | Phase D â€” chat, notificaÃ§Ãµes, math placeholder, render cliente .webm  |
| v1.14.0 | Remotion Phase 2 â€” server-side MP4 1080Ã—1920                          |
| v1.15.0 | Remotion Phase 3 â€” narraÃ§Ã£o TTS via inemavox edge                     |
| v1.16.0 | Math vertical â€” tutor socrÃ¡tico funcional                             |

## PrincÃ­pios nÃ£o-negociÃ¡veis

- **Mirror principle**: IA espelha esforÃ§o do aluno, nunca substitui (`memory/product_principle_mirror.md`)
- **Mirror no Math**: nunca revelar a resposta, mesmo apÃ³s N erros (`memory/mirror_principle_math.md`)
- **Sem dopamina-shortcut**: zero streaks, XP, badges (`memory/design_direction.md`)
- **HARD RULE infra**: nunca trocar modelo do `inemaimg` â€” sÃ³ `flux2-klein` (swap trava o servidor 10+ min)

## PrÃ³ximos passos

- Manim render real (vertical Math ainda sem animaÃ§Ã£o)
- Realtime subscription via `supabase.channel()` (substituir polling em chat e notifs â€” mig 0014 jÃ¡ ativou publication)
- Galeria compartilhada cross-book
- ModeraÃ§Ã£o automÃ¡tica para conteÃºdo de menores (LGPD)
- ImportaÃ§Ã£o Google Classroom

Mais detalhe em `docs/superpowers/specs/` e na memÃ³ria do projeto em `~/.claude/projects/-home-nmaldaner-projetos-my-inema/memory/MEMORY.md`.

---

<div align="center">
  <img src="capa/logo.svg" alt="Arckhé AI" height="32" />
  <p><strong>Arckhé AI</strong></p>
</div>