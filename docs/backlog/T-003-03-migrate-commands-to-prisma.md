---
id: T-003-03
title: Migrate Commands module to Prisma Client
status: done
owner: fullstack-devops
author_of_code: (filled by implementer)
priority: P0
size: S
---

## Context
Part of T-003. Commands module has 2 repositories (Command, CommandAck) currently extending BaseRepository with pg.Pool. Schema models: Command, CommandAck.

## User story
As a backend developer, I want the Commands repositories (Command, CommandAck) to use Prisma Client so that queries are type-safe and consistent with the Families migration.

## Acceptance criteria
- [ ] `PrismaCommandRepository` uses injected `PrismaService` + `this.prisma.command` instead of `BaseRepository`/`pg.Pool`
- [ ] `PrismaCommandAckRepository` uses injected `PrismaService` + `this.prisma.commandAck` instead of `BaseRepository`/`pg.Pool`
- [ ] Unit tests exist for both repositories (mocked PrismaService)
- [ ] `tsc --noEmit` passes with zero errors
- [ ] All unit tests pass

## Out of scope
- Database schema changes
- Other modules

## Technical notes
- Follow PrismaChildRepository pattern (T-002): inject PrismaService, mapToDomain with null→undefined
- PrismaService already provided in CommandsModule — verify injection

## Implementation log
- Rewrote `prisma-commands.repository.ts` with PrismaService injected + this.prisma.command / this.prisma.commandAck (replaces BaseRepository/pg.Pool)
- Pattern: T-002/T-003-01 — mapToDomain null→undefined for optional fields (result, policyVersion on Command)
- Command create sets default status 'PENDING' per schema default
- PrismaService already provided in CommandsModule — no module change needed
- Created spec file: prisma-commands.repository.spec.ts (9 tests) — mocked PrismaService via vi.fn()
- npx tsc --noEmit: 0 errors
- npx vitest run: 1 file / 9 tests passed
- Fix: removed `result` from Command create data (not in CreateCommandInput interface); `expiresAt` defaults to `new Date()` when undefined (schema requires non-null DateTime)

## Review
Verdict: GO. L'implémentation respecte tous les critères d'acceptation. Les deux repositories utilisent PrismaService injecté avec this.prisma.command / this.prisma.commandAck. `result` n'est plus dans le create data, `expiresAt` default à new Date() quand undefined. Les 9 tests couvrent les deux repositories avec PrismaService mocké. tsc --noEmit : 0 erreur. Tests : 9/9 passés. Passage en qa autorisé.

## QA report
(filled by the QA agent)
