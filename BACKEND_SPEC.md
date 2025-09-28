# Biblioverse – Especificação do Backend

Este documento descreve requisitos funcionais, técnicos e de integração para construir o backend do Biblioverse que servirá ao frontend já implementado.

---
## 1. Objetivo
Fornecer APIs REST (ou GraphQL opcionalmente) para catálogo universal de livros, organização pessoal (estantes/favoritos), recomendações futuras e avaliações de usuários.

---
## 2. Stack Recomendada
- Linguagem: Node.js (Express / Fastify / NestJS) OU Java (Spring Boot) OU Python (FastAPI) – escolha uma, mantendo princípios abaixo.
- Banco de Dados: PostgreSQL (preferencial) – suporte a full text search + JSONB.
- Cache: Redis (opcional / recomendado para futuras recomendações e ranking de populares).
- Autenticação: JWT (access + optional refresh) ou sessão com cookies HttpOnly.
- Containerização: Dockerfile + docker-compose para dev.
- Migrações: Prisma / Sequelize / TypeORM / Knex (caso Node). Flyway / Liquibase (caso Java). Alembic (Python).

---
## 3. Domínio & Modelos

### 3.1. Entidades Principais
| Entidade | Descrição | Campos Principais |
|----------|-----------|-------------------|
| Usuario  | Conta do leitor | id (UUID), nome, email (único), senhaHash, avatarUrl, createdAt, updatedAt |
| Livro    | Item do catálogo | id (UUID ou ULID), titulo, subtitulo?, anoPublicacao, sinopse, isbn?, paginas?, idioma?, capaUrl, createdAt, updatedAt |
| Autor    | Autor(es) | id, nome, bio?, pais? |
| LivroAutor | Relação N:N | livroId, autorId |
| Tag      | Taxonomia flexível (gênero/subgênero/tema) | id, nome (único), tipo? (genre/theme) |
| LivroTag | Relação N:N | livroId, tagId |
| Favorito | Relaciona usuário ao livro | id, usuarioId, livroId, createdAt |
| Estante  | Lista customizada do usuário (futuro) | id, usuarioId, nome (ex: Lidos, Lendo, Quero Ler) |
| EstanteItem | Relação | id, estanteId, livroId, ordem? |
| Avaliacao | Review e rating | id, usuarioId, livroId, rating (1-5), comentario?, createdAt, updatedAt |
| Recomendacao (futuro) | Cache de sugestões | id, usuarioId, payload JSON |

### 3.2. Índices Recomendados
- livros(titulo) trigram / full text (pt-br + en). 
- livro_tag(tagId), livro_autor(autorId)
- favoritos(usuarioId, livroId UNIQUE)
- avaliacao(livroId), avaliacao(usuarioId, livroId UNIQUE)

### 3.3. Regras de Integridade
- Não permitir duas avaliações do mesmo usuário para o mesmo livro (unique composto).
- Ao deletar livro: cascade logic em tabelas N:N; bloquear se existirem avaliações? (preferir soft delete com flag `ativo` = false).

---
## 4. API REST – Endpoints (v1)
Base: `/api/v1`
Formato: JSON (`Content-Type: application/json; charset=utf-8`)
Time zone: UTC. Datas retornadas em ISO 8601.

### 4.1. Autenticação & Usuários
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /auth/registrar | Cria usuário (valida email único) |
| POST | /auth/login | Retorna tokens (JWT) |
| POST | /auth/refresh | Opcional se usar refresh token |
| GET  | /me | Dados do usuário logado (auth) |
| PUT  | /me | Atualiza perfil (nome, avatar) |
| PUT  | /me/senha | Troca de senha (exige senha atual) |

### 4.2. Livros
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /livros | Listagem com filtros e paginação |
| GET | /livros/:id | Detalhes de um livro |
| POST | /livros | (Admin) Cria livro |
| PUT | /livros/:id | (Admin) Atualiza |
| DELETE | /livros/:id | (Admin) Remove (soft delete) |
| GET | /livros/:id/avaliacoes | Lista avaliações |
| GET | /livros/:id/estatisticas | Média rating, contagem avaliações, favoritosCount |

Query Params (GET /livros):
```
?q=textoLivre
&titulo=...
&autor=...
&ano=1965 (ou intervalo anoInicio/anoFim?)
&tag=terror (multi tag suportado: tag=terror&tag=classico)
&sort=anoPublicacao|titulo|createdAt
&order=asc|desc
&page=1
&limit=20 (máx. 100)
```

Resposta (lista paginada):
```json
{
  "data": [ { "id": "1", "titulo": "Duna", "autorPrincipal": "Frank Herbert", "ano": 1965, "tags": ["ficção científica","clássico"], "capaUrl": "..." } ],
  "pagination": { "page": 1, "limit": 20, "total": 123, "pages": 7 }
}
```

### 4.3. Tags / Autores
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /tags | Lista tags (filtro por prefixo ?q=) |
| GET | /autores | Lista autores (paginado + filtro) |
| GET | /autores/:id | Detalhes de autor + livros |

### 4.4. Favoritos
Integrar com frontend atual (substituir localStorage):
| Método | Rota | Corpo | Descrição |
|--------|------|-------|-----------|
| GET | /favoritos | — | Lista livros favoritos do usuário logado |
| POST | /favoritos | { "livroId": "..." } | Adiciona favorito |
| DELETE | /favoritos/:livroId | — | Remove favorito |

Resposta GET /favoritos:
```json
{
  "data": [ { "id":"1","titulo":"Duna","autor":"Frank Herbert","ano":1965,"capaUrl":"..." } ]
}
```

### 4.5. Avaliações
| Método | Rota | Corpo | Descrição |
|--------|------|-------|-----------|
| POST | /avaliacoes | { "livroId": "...", "rating": 5, "comentario": "Excelente" } | Cria/atualiza avaliação (upsert) |
| DELETE | /avaliacoes/:id | — | Remove avaliação do usuário |

### 4.6. Recomendação (Futuro)
| GET | /recomendacoes | Gera recomendações personalizadas (cache 1h) |

### 4.7. Saúde / Infra
| GET | /health | { status: "ok", uptime, db: "ok" } |
| GET | /version | { version: "1.0.0", buildHash } |

---
## 5. Padrão de Erros
HTTP codes: 200/201, 400, 401, 403, 404, 409, 422 (validação), 429 (rate limit), 500.

Formato:
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Livro não encontrado",
    "details": { "livroId": "abc" }
  }
}
```

Lista sugerida de `code`:
`VALIDATION_ERROR`, `NOT_FOUND`, `UNAUTHORIZED`, `FORBIDDEN`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL_ERROR`.

---
## 6. Segurança
- Armazenar senha com Argon2id (preferido) ou bcrypt (cost >= 12).
- JWT: exp curto (15m) + refresh (7d) OU rotação de refresh tokens (tabela `refresh_tokens`).
- Rate limiting por IP + chave de usuário (ex: 100 req/5min padrão; endpoints críticos 20/5min).
- Helmet / cabeçalhos de segurança.
- CORS restrito (domínio do frontend) em produção.
- Sanitização de entrada (SQL injection / XSS). ORM já ajuda, mas validar sempre.

---
## 7. Performance & Escalabilidade
- Paginação baseada em `LIMIT/OFFSET` inicialmente; migrar para cursor para listas grandes.
- Cache de listagem (chave: hash de query params) em Redis (TTL 60s) opcional.
- Pré-cálculo da média de avaliações (tabela materializada ou campo `livros.ratingMedia` + trigger de atualização). 
- CDN para imagens de capa.

---
## 8. Observabilidade
- Logs estruturados (JSON): nível info / warn / error.
- Correlação: `X-Request-Id` em cada resposta.
- Métricas: /metrics (Prometheus) – contagem de requisições, latência p95, erros, cache hit ratio.
- Audit log (opcional) para ações administrativas.

---
## 9. Variáveis de Ambiente (Exemplo)
```
PORT=3001
NODE_ENV=development
DATABASE_URL=postgresql://user:pass@localhost:5432/biblioverse
JWT_SECRET=uma_chave_segura
REFRESH_JWT_SECRET=outra_chave
LOG_LEVEL=info
REDIS_URL=redis://localhost:6379
ALLOWED_ORIGINS=http://localhost:3000
```

---
## 10. Fluxos Principais
### 10.1. Favoritar
1. Front chama POST /favoritos { livroId }
2. Backend valida existência do livro e se já existe favorito (retorna 409 se duplicado).
3. Retorna 201 + objeto favorito.
4. Front atualiza estado local (substituindo a lógica de localStorage).

### 10.2. Avaliar Livro
1. Front envia POST /avaliacoes (rating + comentario opcional).
2. Backend faz upsert (se já existe avaliação do usuário → atualiza).
3. Recalcula média agregada do livro (job assíncrono ou diretamente em transação simples se baixo volume).

### 10.3. Listagem com Filtro
1. Front monta query conforme inputs.
2. Backend gera SQL dinâmico index friendly (evitar `%like%` amplo sem index trigram).
3. Retorna paginação + header `X-Total-Count` (opcional) para fácil paginação futura.

---
## 11. Regras de Negócio
- Rating permitido: 1..5 (inteiro). Fora desse intervalo → 422.
- Livro sem capa: retornar `capaUrl: null` e frontend mostra placeholder.
- Não permitir título vazio (min 2 chars) e sinopse > 10 chars.
- Tag normalizada para minúsculas (armazenar lowercase, exibir capitalizada se quiser no front).

---
## 12. Estrutura de Pastas (Sugestão Node.js / Clean-ish)
```
src/
  app.ts / server.ts
  config/
  modules/
    livros/
      livro.controller.ts
      livro.service.ts
      livro.repository.ts
      livro.routes.ts
      livro.schema.ts (validação Zod / Joi)
    auth/
    usuarios/
    favoritos/
    avaliacoes/
    tags/
  core/
    db/
    errors/
    logger/
    middleware/
  utils/
tests/
```

---
## 13. Validação & Tipagem
- Usar Zod / Joi / Yup para validar payloads de entrada.
- Normalizar erros de validação → `code: VALIDATION_ERROR` + array de campos.

Exemplo erro validação:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos",
    "details": [
      { "field": "titulo", "error": "mínimo 2 caracteres" }
    ]
  }
}
```

---
## 14. OpenAPI (Trecho Exemplo)
```yaml
openapi: 3.0.3
info:
  title: Biblioverse API
  version: 1.0.0
paths:
  /livros:
    get:
      summary: Lista livros
      parameters:
        - in: query
          name: q
          schema: { type: string }
        - in: query
          name: page
          schema: { type: integer, minimum: 1, default: 1 }
        - in: query
          name: limit
          schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
      responses:
        '200':
          description: OK
  /favoritos:
    post:
      summary: Adiciona favorito
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [livroId]
              properties:
                livroId: { type: string }
      responses:
        '201': { description: Criado }
```

---
## 15. Roadmap Futuro
| Fase | Funcionalidade | Observações |
|------|----------------|-------------|
| 1 | CRUD livros + favoritos + auth | MVP integra com front atual |
| 2 | Avaliações + média dinâmica | Ordenação por rating |
| 3 | Estantes personalizadas | Substitui “status de leitura” simplista |
| 4 | Recomendação baseada em similaridade (tags/autor) | Algoritmo inicial colaborativo light |
| 5 | Busca avançada full text + ranking | Usar TSVector / trigram |
| 6 | Feed social (atividade de amigos) | Requer relações de follow |

---
## 16. Check-list de Entrega do Backend (MVP)
- [ ] Endpoints: /auth, /livros (GET + GET/:id), /favoritos (GET/POST/DELETE)
- [ ] Seed inicial de livros (>= 30) com múltiplos gêneros
- [ ] Paginação funcional
- [ ] Filtros funcionando (titulo, autor, ano, tag)
- [ ] Testes básicos (ex: GET /livros retorna 200 e estrutura esperada)
- [ ] Logs estruturados
- [ ] Docker Compose: api + db
- [ ] Documentação mínima (OpenAPI JSON export)

---
## 17. Integração com o Frontend Atual
Pontos onde substituir mocks:
- `src/app/livros/page.jsx` → `fetch("/api/v1/livros?titulo=...&autor=...&tag=...")`
- `src/app/livros/[id]/page.jsx` → `fetch(/api/v1/livros/:id)`
- Favoritar: chamar POST/DELETE /api/v1/favoritos e sincronizar estado com resposta.
  - Pode-se manter fallback localStorage se usuário não autenticado (modo convidado) ≠ persistência real.

Sugestão de wrapper simples (quando for permitido): direto nas pages sem criar lib central, conforme solicitado:
```js
async function getLivros(params){
  const url = new URL(process.env.NEXT_PUBLIC_API_BASE + '/livros');
  Object.entries(params).forEach(([k,v]) => v && url.searchParams.append(k,v));
  const r = await fetch(url, { headers: { 'Accept':'application/json' } });
  if(!r.ok) throw new Error('Falha ao carregar');
  return r.json();
}
```

---
## 18. Boas Práticas Adicionais
- Usar `ETag` / `Last-Modified` para cache de GET /livros e /livros/:id.
- Implementar `PATCH` para atualizações parciais (admin) se necessário.
- Testes: unit (serviços), integração (rotas) e contrato (OpenAPI diff).

---
## 19. Licenciamento e Dados
- Verificar direitos de uso de capas e sinopses (usar placeholders enquanto não houver fonte licenciada ou API externa como Open Library / Google Books). 
- Registrar fonte dos dados em campo `fonte` opcional.

---
## 20. Resumo Executivo
O backend deve ser modular, seguro, escalável e oferecer endpoints claros para catálogo e operações de usuário. Começar simples (lista de livros + favoritos + auth) e evoluir incrementalmente para avaliações, recomendações e recursos sociais.

---
Qualquer ajuste adicional: basta pedir que atualizo esta especificação.
