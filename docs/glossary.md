# Glossary

The words of the domain: what the code calls a thing, and what the app shows. The copy lives in the core catalogs (`packages/core/src/i18n`), which win over this page. Names in `code` that are stored or synced never change ([ADR 0001](adr/0001-language-policy.md#compatibility-clause)).

## The app

| Code | English | Portuguese | Meaning |
|---|---|---|---|
| `Habit` (`habits`) | Habit | Hábito | Something repeated on a schedule |
| `HabitLog` (`logs`) | — | — | What happened to a habit on one day: a count, a skip or a slip |
| `Task` (`tasks`) | Task | Tarefa | Something to do, once or on a rule |
| `TaskLog` (`taskLogs`) | — | — | One finished or skipped occurrence of a recurring task |
| `Identity` (`identities`) | Identity | Identidade | Who the user is becoming ("I am a reader") |
| `ScorecardItem` (`scorecard`) | Habits Scorecard | Scorecard de hábitos | A current behavior the user rates |
| `JournalEntry` (`journal`) | Journal | Diário | A written entry of one of the journal kinds |
| `TrackerEntry` (`trackerEntries`) | — | — | One record made in a tracker |
| `Translation` (`translations`) | — | — | The user's own text in the other language |
| Day key | — | — | A local calendar day, `YYYY-MM-DD` |
| Tombstone (`deletedAt`) | — | — | A deleted record, kept so that the delete syncs |

## Habits

| Code | English | Portuguese | Meaning |
|---|---|---|---|
| `kind: "build"` | Build | Construir | A habit to do |
| `kind: "break"` | Break | Abandonar | A habit to stop |
| `target` | Daily goal | Meta diária | Repetitions that complete a day |
| `month.ts` | Monthly goal | Meta do mês | Derived from the daily goal and the schedule, never stored |
| Months won | Months won | Meses conquistados | Months that met the goal |
| Level up | Level up | Subir de nível | The suggestion to raise a goal after a strong month |
| Strength | Strength | Força | Moving average of the outcomes |
| Strength of a `break` habit | Freedom | Liberdade | The same number with another name |
| Vote | Votes | Votos | One repetition, counted for the habit's identity |
| Streak | Streak | Sequência | Periods in a row. It survives a single miss |
| Never miss twice | Never miss twice | Nunca falhe duas vezes | The rule behind the streak |
| Fresh start | Fresh start | Recomeço | The state after a broken streak |
| Clean | Clean | Livre | A day without the habit being broken |
| Slip | Slip | Recaída | A `break` habit that happened |
| Skip | Skip | Pular | A day that does not count, neither way |
| Setup task | Setup tasks | Tarefas de preparo | A task that prepares a habit |

## The four laws

A `break` habit uses the same stored fields with the inverse meaning. Read `blueprint.ts` before you label one.

| Code | English | Portuguese |
|---|---|---|
| Law 1 · cue | Make it obvious · Cue | Torne-o óbvio · Deixa |
| Law 2 · craving | Make it attractive · Craving | Torne-o atraente · Desejo |
| Law 3 · response | Make it easy · Response | Torne-o fácil · Resposta |
| Law 4 · reward | Make it satisfying · Reward | Torne-o satisfatório · Recompensa |
| `stackAfter` | Habit stacking | Empilhamento de hábitos |
| `environment` | Environment design | Design do ambiente |
| `bundle` | Temptation bundling | Agrupamento de tentações |
| `twoMinute` | Two-minute version | Versão de dois minutos |
| Blueprint | Blueprint | Planta |

## Journal kinds (`JOURNAL_KINDS`)

| Code | English | Portuguese |
|---|---|---|
| `evidence` | Evidence | Evidência |
| `awareness` | Notice a habit | Perceber um hábito |
| `recovery` | Comeback plan | Plano de retomada |
| `checkin` | Goldilocks check-in | Check-in Cachinhos Dourados |
| `contract` | Habit contract | Contrato de hábito |
| `belief` | Rewrite a belief | Reescrever uma crença |
| `review` | Review | Revisão |
| `integrity` | Integrity Report | Relatório de Integridade |
| `note` | Free note | Nota livre |

## Trackers

| Code | English | Portuguese |
|---|---|---|
| `expense` | Expense log | Registro de gastos |
| `reading` | Reading log | Diário de leitura |
| `workout` | Workout log | Registro de treinos |
| `session` | Timer | Timer |
| `writing` | Writing pad | Bloco de escrita |
| `wake` | Wake-up check-in | Check-in ao acordar |
| `sleep` | Bedtime log | Registro de sono |
| `plan` | Plan tomorrow | Planejar o amanhã |
| `connection` | Connection log | Registro de conexões |
| `slip` | Slip journal | Diário de recaídas |
| `photo` | Photo journal | Diário de fotos |
| `measure` | Number log | Registro numérico |

## Account and sync

| Code | English | Portuguese | Meaning |
|---|---|---|---|
| Atomic Cloud | Atomic Cloud | Atomic Cloud | The official server. Self-hosted ones run the same code |
| Pending | — | — | Changed here and not yet accepted by the server |
| `SCHEMA_REV` | — | — | The revision of the synced schemas. The server announces its own |
| Superseded | — | — | A record from a newer app version. It is read-only until this app updates |
| Merge | Merge both | Juntar os dois | First sign-in with data on both sides |
| Plan `free` / `pro` | Free / Pro | Grátis / Pro | What the account may use |
| Artifact | — | — | The single-file build that runs inside claude.ai |
