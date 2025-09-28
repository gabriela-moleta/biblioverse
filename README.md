## Biblioverse (Frontend)

Plataforma web social para leitores: descubra, organize e compartilhe livros de qualquer gênero.

### Páginas Implementadas
1. Home (`/`) – Hero, últimos adicionados (mock), favoritos recentes.
2. Listagem (`/livros`) – Filtros (título, autor, ano, tag) e tabela responsiva.
3. Detalhes (`/livros/[id]`) – Capa, dados, sinopse, tags, favoritar.
4. Favoritos (`/favoritos`) – Livros marcados (persistência localStorage por enquanto).
5. Sobre Mim (`/sobre-mim`) – Informações do autor do projeto.
6. NotFound customizado – `not-found.jsx`.

### Estrutura Principal
```
src/app/
	context/FavoritesContext.jsx
	livros/ (listagem + [id])
	favoritos/
	sobre-mim/
	not-found.jsx
```

### Favoritos
Gerenciados por Context + localStorage (`biblioverse:favorites`). Quando houver backend, basta sincronizar nos próprios `page.jsx` (sem criar arquivo central de API, conforme requisito).

### Integração Backend Futuro (locais para trocar mocks)

### Rodar Localmente
```bash
npm install
npm run dev
```
Abrir: http://localhost:3000

### Tecnologias
- Next.js 15 (App Router)
- React 19
- CSS Modules

### Próximos Passos Sugeridos
- Paginação + ordenação.
- Autenticação e perfis de usuário.
- Avaliações e sistema de notas.
- Recomendação personalizada.
- Upload de capas e integração externa (Google Books / Open Library).

### Licença
Uso educacional / estudo.
