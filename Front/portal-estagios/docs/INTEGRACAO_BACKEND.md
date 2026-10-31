# Integração Angular com o backend Nzoji

## Fluxos disponíveis

- Estudante: painel com dados reais, edição do perfil académico, documentos privados,
  pedido de aprovação, identificação de quem decidiu, vagas compatíveis, candidatura,
  desistência, etapas de selecção, acompanhamento do estágio e notificações.
- Empresa: painel, perfil institucional e aprovação, rascunhos e edição de vagas,
  publicação directa, encerramento com motivo, candidatos e documentos associados,
  análise, entrevista, teste, decisão final e acompanhamento do estágio.
- Extensão: resumo geral, perfis paginados por tipo/estado, consulta de documentos,
  aprovação, rejeição e correcções com motivo, autorização de nova candidatura,
  consulta de vagas/candidaturas e acompanhamento de estágios.
- Administrador: mantém utilizadores e perfil existentes; acrescenta aprovação de
  perfis, vagas, candidaturas, resumo de estágios e notificações.

Não há aprovação de vagas pela Extensão. A empresa com perfil aprovado publica
em `POST /api/vacancies/{id}/publish`; a Extensão recebe um aviso informativo.
O menu Resumo de estágios apresenta os indicadores existentes no backend,
sem apresentar relatórios/exportações que a API ainda não disponibiliza.

## Organização e apresentação

As páginas reutilizam os componentes de `src/app/pages/workflow` e o serviço
`src/app/services/workflow/workflow-api.ts`. As páginas originais do estudante
continuam como componentes que apresentam os ecrãs partilhados. Os layouts de
empresa e Extensão seguem o padrão existente: sidebar azul, cabeçalho branco,
amarelo nas acções principais e cartões brancos. Os layouts de estudante e
administrador foram preservados, com navegação adaptada a ecrãs pequenos.

As rotas têm protecção por sessão/perfil; a API continua a ser a autoridade sobre
as permissões. O JWT existente é anexado pelo interceptor às chamadas privadas.
Erros do backend, carregamentos, ausência de dados e operações pendentes têm
estados próprios. Os formulários não submetem operações repetidas enquanto aguardam.

A campainha consulta o contador a cada 30 segundos e actualiza-o depois das
operações sobre notificações. O temporizador é terminado quando o componente
é destruído. Não é necessário WebSocket.

Downloads privados usam `HttpClient` e Blob para preservar o cabeçalho JWT.
Os URLs temporários de download são revogados. O upload usa FormData, sem fixar
Content-Type manualmente. O conteúdo dos documentos não é guardado no navegador.

A alteração do perfil aprovado ou upload de documentos exige nova aprovação,
conforme o backend. Alterações locais devem ser guardadas antes da submissão
para aprovação ou do upload de documentos.

Datas apresentadas usam o fuso de Luanda (`+0100`). O prazo introduzido no
formulário de vagas usa a hora local do dispositivo e é enviado em UTC.

## Executar

1. Iniciar o backend com PostgreSQL na porta 8080.
2. Nesta pasta, executar `npm start` e abrir `http://localhost:4200`.
3. Registar estudante/empresa ou iniciar sessão com a respectiva conta.
4. Completar os perfis e aprová-los numa conta da Extensão/Administrador.
5. Criar rascunho e publicar uma vaga numa empresa aprovada.
6. Num estudante aprovado com curso/interesses correspondentes, candidatar-se.
7. Na empresa, abrir a candidatura, passar para análise e decidir as próximas etapas.
8. Confirmar lugares disponíveis, histórico e notificações nas contas envolvidas.

O endereço da API segue a configuração existente: `http://localhost:8080/api`.
Para outro endereço, actualizar o serviço e a correspondência no interceptor,
assim como a configuração CORS do backend.

## Verificação

```bash
npm run build
npm test -- --watch=false
```

A produção mantém os limites de tamanho existentes e carrega as páginas por rotas.
O build não descarrega fontes externas: mantém os links de fontes já existentes
no HTML, para que a compilação seja reproduzível sem acesso ao Google Fonts.

Os testes novos verificam contratos HTTP, envio do JWT, documentos multipart e
Blob, protecção de rotas, aprovação de perfis, publicação directa, restrições de
candidatura, etapas de selecção, desistência, estágios e notificações. Os testes
antigos receberam os providers de navegação em falta e a expectativa inicial da
aplicação foi ajustada ao conteúdo actual.

O build e os testes Angular usam a API simulada. Não substituem a verificação
manual com o backend e PostgreSQL em execução. Não foi feito teste visual num
browser nesta sessão.


## Fotografias, perfil da Extensão e cartões

Os perfis de estudante e empresa incluem um selector de fotografia/logótipo,
com pré-visualização antes de guardar, substituição e remoção. A Extensão dispõe
de Meu perfil no menu e no avatar do cabeçalho, com fotografia, nome, telefone,
instituição, departamento e cargo. O e-mail permanece apenas para consulta.
A imagem guardada é apresentada no cabeçalho e actualizada depois do upload.
São aceites JPG/PNG até 2 MB. As imagens usam o endpoint privado
`/api/account/photo`, sem URL pública; o perfil da Extensão usa
`/api/extension/profile`. Uma alteração de fotografia não exige nova aprovação.
O perfil e a fotografia do administrador mantêm a implementação existente.

Os indicadores dos painéis receberam ícones e fundos em azul institucional,
amarelo, azul vivo e azul claro, com contraste de texto ajustado. Os cartões de
identidade têm destaque azul/amarelo, mantendo os formulários e os dados legíveis.
