# Nzoji — Frontend

Interface Web do Nzoji, desenvolvida no âmbito do Trabalho de Conclusão de Curso em Engenharia Informática no Instituto Superior Politécnico de Tecnologias e Ciências (ISPTEC), em Angola.

## 1. Tecnologias utilizadas

- Angular, Angular Router e Angular HttpClient
- TypeScript, HTML5 e CSS3
- Node.js e npm

As versões das dependências estão declaradas no ficheiro `package.json` em `Front/portal-estagios`.

## 2. Objectivo

Disponibilizar uma interface Web para gerir candidaturas e acompanhar estágios académicos no ISPTEC. O frontend comunica com o backend Spring Boot através de uma API REST.

## 3. Perfis de acesso

| Perfil | Funcionalidades |
| --- | --- |
| Estudante | Gerir o perfil académico e profissional, consultar vagas e recomendações, submeter e acompanhar candidaturas, consultar notificações e aceder ao apoio. |
| Empresa | Gerir o perfil empresarial, criar e acompanhar vagas, avaliar candidaturas, gerir entrevistas e consultar notificações. |
| Extensão | Validar estudantes e empresas, analisar e aprovar vagas, acompanhar candidaturas e estágios e consultar notificações. |
| Administrador | Gerir utilizadores e contas internas, editar ou bloquear contas e consultar informações administrativas. |

O acesso às funcionalidades depende do perfil autenticado e, quando aplicável, da validação institucional pela Extensão.

## 4. Requisitos para execução local

- Git e uma conta GitHub autorizada a consultar o repositório privado
- Node.js compatível com a versão do Angular declarada no `package.json`
- npm
- Navegador Web actualizado
- Backend do Nzoji em execução para testar as funcionalidades que usam a API

## 5. Instalação e execução

### 5.1. Clonar o repositório

Aceita o convite e autentica-te com a conta GitHub autorizada. Os comandos abaixo utilizam a ramificação `develop`. Se a entrega indicar uma etiqueta ou um commit, selecciona essa revisão antes de instalar as dependências.

```bash
git clone --branch develop https://github.com/Celita22/tccFront.git
cd tccFront/Front/portal-estagios
```

Executa os restantes comandos a partir de `Front/portal-estagios`, onde se encontra o `package.json`.

### 5.2. Instalar as dependências

Se existir um `package-lock.json` consistente com o `package.json`, instala as dependências a partir do ficheiro de bloqueio.

```bash
npm ci
```

Se a revisão não incluir um ficheiro de bloqueio, usa `npm install`.

### 5.3. Executar a aplicação

Se o `package.json` definir o script `start`, executa:

```bash
npm start
```

Se a revisão utilizar directamente o Angular CLI e este estiver instalado nas dependências locais, executa `npx ng serve`.

Abre o endereço indicado no terminal. O endereço de referência do frontend é `http://localhost:4200`.

## 6. Integração com o backend

O endereço de referência da API em desenvolvimento é `http://localhost:8080`. Inicia o backend e confirma que o endereço configurado no frontend corresponde ao da API em execução.

A API suporta o registo e a autenticação, a gestão de perfis, a consulta e a publicação de vagas, as candidaturas, as validações institucionais, as notificações e as recomendações.

## 7. Autenticação e navegação

### Rotas de autenticação

| Rota | Descrição |
| --- | --- |
| `/login` | Início de sessão |
| `/register` | Registo de estudantes e empresas |
| `/forgot-password` | Recuperação da palavra-passe |
| `/reset-password` | Redefinição da palavra-passe |

### Rotas do estudante

| Rota | Descrição |
| --- | --- |
| `/student/home` | Página inicial |
| `/student/jobs` | Consulta de vagas |
| `/student/applications` | Acompanhamento de candidaturas |
| `/student/profile` | Gestão do perfil |
| `/student/notifications` | Notificações |
| `/student/support` | Apoio |

## 8. Recomendação de vagas

O frontend apresenta as oportunidades devolvidas pelo backend.

```http
GET /api/students/me/recommended-jobs
```

O backend verifica o curso elegível, o ano académico mínimo e as competências que a vaga define como eliminatórias. Em seguida, ordena as vagas elegíveis pela pontuação de compatibilidade, que considera as competências valorizadas e os interesses profissionais. As vagas cuja compatibilidade é indeterminada ficam no fim. As vagas às quais o estudante já se candidatou são excluídas da recomendação.

## 9. Estrutura do repositório

Estrutura da aplicação na ramificação `develop`:

```text
tccFront/
├── README.md
└── Front/
    └── portal-estagios/
        ├── package.json
        └── src/
```

## 10. Compilação

Se o `package.json` definir o script `build`, executa:

```bash
npm run build
```

Se a revisão utilizar directamente o Angular CLI instalado nas dependências locais, executa `npx ng build`.

## 11. Testes

Se o `package.json` definir o script `test`, executa:

```bash
npm test
```

Na validação funcional, utiliza contas de teste dos perfis Estudante, Empresa, Extensão e Administrador. Verifica o registo, o início de sessão, a navegação, a gestão de perfis, as vagas, as candidaturas, as recomendações e as validações institucionais. Confirma também se as pontuações apresentadas correspondem aos valores devolvidos pela API.

## 12. Segurança

A interface apresenta as funcionalidades de acordo com o perfil autenticado. A API valida as permissões para cada operação protegida.

Mantém as chaves JWT, as palavras-passe de serviços e as credenciais da base de dados fora do código do frontend. Utiliza dados fictícios nos testes e nas demonstrações.

## 13. Repositórios

- [Frontend do Nzoji](https://github.com/Celita22/tccFront)
- [Backend do Nzoji](https://github.com/celitadomingos/nzoji-backend)

Ambos os repositórios são privados. A consulta pelo orientador e pelo júri depende de acesso concedido às respectivas contas GitHub.

## 14. Autoria

Projecto académico desenvolvido por Celita Domingos no âmbito do Trabalho de Conclusão de Curso em Engenharia Informática no Instituto Superior Politécnico de Tecnologias e Ciências (ISPTEC), Luanda, Angola, 2026.

## Referências técnicas

- [Angular — compatibilidade de versões](https://angular.dev/reference/versions)
- [npm — instalação com npm ci](https://docs.npmjs.com/cli/npm-ci/)
