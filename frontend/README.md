# Frontend do HelpDesk Inteligente

Interface em React que consome a API Laravel do projeto.

## Telas

- **Entrar, criar conta e esqueci a senha:** cadastro, e-mail com link de redefinição e tela para definir a senha nova.
- **Minha conta:** edição de nome e e-mail e troca de senha.
- **Painel:** fila por status, chamados críticos, tempo médio de resolução, SLA, gráfico de chamados abertos e resolvidos por dia (7, 14, 30 ou 90 dias), chamados por categoria e por prioridade, com tooltip, navegação pelo teclado e visão em tabela.
- **Chamados:** busca, filtros (status, prioridade, categoria), ordenação e paginação, com os filtros salvos na URL.
- **Novo chamado:** a IA define categoria e prioridade ao abrir.
- **Detalhe do chamado:** classificação editável, comentários, anexos, histórico e o assistente de IA (resumo, resposta sugerida, relatório de encerramento e artigo de conhecimento).
- **Base de conhecimento:** lista e busca de artigos gerados.
- **Notificações:** lista com marcação individual e em lote; o contador de não lidas aparece no menu.

Tema claro e escuro conforme o sistema, e layout responsivo com menu lateral recolhível no celular.

## Tecnologias

React 19, TypeScript, Vite, React Router, Axios, Tailwind CSS 4, Lucide e a fonte Hanken Grotesk (via Fontsource).

## Como rodar

```bash
cp .env.example .env   # ajuste VITE_API_URL se a API não estiver em http://127.0.0.1:8000
npm install
npm run dev
```

A API precisa estar no ar. Para o link de "esqueci a senha" abrir esta tela, defina `FRONTEND_URL=http://localhost:5173` no `.env` do Laravel. Com `MAIL_MAILER=log` (padrão), o e-mail aparece em `storage/logs/laravel.log`. Resumo e artigo de conhecimento são gerados na fila do Laravel, então mantenha um worker rodando (`php artisan queue:work`).

## Estrutura

```text
src/
  api/          cliente Axios (token Bearer, tratamento de 401)
  auth/         contexto de sessão e rotas protegidas
  components/   ui/ (botões, campos, badges), layout/, charts/ (linhas, barras, medidor), Ticket/, AI/
  hooks/        useApi (GET com estado) e useAiJob (consulta jobs da fila)
  lib/          formatação de datas e rótulos
  pages/        uma por tela
  types/        tipos das respostas da API
```
