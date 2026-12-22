# Motion AI — versão inicial

Site mobile-first para transformar uma ideia em roteiro e gerar um clipe com Agnes AI.

## Requisitos
- Node.js 18 ou superior (recomendado Node 20+)
- Conta e chave de API Agnes AI
- Acesso à internet no servidor

## Executar
1. Extraia o ZIP.
2. Instale Node.js no computador/servidor.
3. Na pasta do projeto, execute `npm install`.
4. Copie `.env.example` para `.env`.
5. Coloque sua chave em `AGNES_API_KEY` no `.env`.
6. Execute `npm start`.
7. Abra `http://localhost:3000`.

**Nunca coloque a chave em `public/`, no HTML, no JavaScript do navegador ou em repositório público.** O `.env` não deve ser enviado a ninguém.

## O que esta versão faz
- Recebe uma ideia em português.
- Usa `agnes-2.5-flash` para criar título, narração sugerida, cenas e prompt visual.
- Usa `agnes-video-2.5-flash` para solicitar um clipe de 5–12 segundos em 720p.
- Consulta o status da tarefa até o vídeo ficar pronto.
- Permite assistir e salvar o clipe retornado.

## Limitações desta primeira versão
- Gera um único clipe por solicitação, não uma montagem de várias cenas.
- A narração é apenas texto sugerido nesta versão; ainda não é sintetizada nem mixada no MP4.
- Não inclui trilha musical, efeitos sonoros, legendas queimadas nem edição automática.
- O uso pode consumir créditos e está sujeito às cotas, preços e disponibilidade da conta Agnes AI.

## Deploy
Publique o projeto em um host que execute Node.js. Configure `AGNES_API_KEY` como variável de ambiente privada no painel do host. Não compartilhe o arquivo `.env`.
