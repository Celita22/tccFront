# Nzoji — Frontend

Interface Web do Nzoji, desenvolvida no âmbito do Trabalho de Conclusão de Curso em Engenharia Informática no Instituto Superior Politécnico de Tecnologias e Ciências (ISPTEC), em Angola.

## 1. Tecnologias utilizadas

- Angular, Angular Router e Angular HttpClient
- TypeScript, HTML5 e CSS3
- Node.js e npm

As versões das dependências estão declaradas no `package.json`, na pasta `Front/portal-estagios`.

## 2. Objectivo

Disponibilizar uma interface Web para a gestão de candidaturas e o acompanhamento dos estágios académicos no ISPTEC. O frontend comunica com o backend Spring Boot através de uma API REST.

## 3. Perfis de acesso

| Perfil | Funcionalidades |
| --- | --- |
| Estudante | Gerir o perfil académico e profissional, consultar vagas e recomendações, submeter e acompanhar candidaturas, consultar notificações e aceder ao apoio. |
| Empresa | Gerir o perfil empresarial, criar e acompanhar vagas, avaliar candidaturas, gerir entrevistas e consultar notificações. |
| Extensão | Validar estudantes e empresas, analisar e aprovar vagas e acompanhar candidaturas e estágios. |
| Administrador | Gerir utilizadores e contas internas, editar ou bloquear contas e consultar informações administrativas. |

O acesso às funcionalidades depende do perfil autenticado e, quando aplicável, da validação institucional pela Extensão.

## 4. Requisitos para execução local

- Git e uma conta GitHub com acesso ao repositório privado
- Node.js compatível com a versão do Angular declarada no `package.json`
- npm
- Navegador Web actualizado
- Backend do Nzoji em execução para testar as funcionalidades que utilizam a API

## 5. Instalação e execução

### 5.1. Clonar o repositório

Aceita o convite para o repositório privado e autentica-te com a conta GitHub autorizada. Para trabalhar com a ramificação `develop`, executa os seguintes comandos.

```bash
git clone --branch develop https://github.com/Celita22/tccFront.git
cd tccFront/Front/portal-estagios
```

Executa os comandos das secções seguintes a partir de `Front/portal-estagios`, onde se encontra o `package.json`.

### 5.2. Instalar as dependências

Se a revisão incluir um `package-lock.json` actualizado, executa:

```bash
npm ci
```

Se a revisão não incluir um ficheiro de bloqueio, executa:

```bash
npm install
```

### 5.3. Executar a aplicação

Se o `package.json` definir o script `start`, executa:

```bash
npm start
```

Se o projecto usar directamente o Angular CLI instalado nas dependências, executa:

```bash
npx ng serve
```

Abre o endereço indicado no terminal. No ambiente de desenvolvimento, o endereço de referência é `http://localhost:4200`.

## 6. Integração com o backend

O endereço de referência da API no ambiente local é `http://localhost:8080`. Inicia o backend e confirma que o endereço configurado no frontend corresponde ao da API em execução.

A API é utilizada para autenticação, gestão de perfis, vagas, candidaturas, validações institucionais, notificações e recomendações.

## 7. Autenticação e navegação

| Rota | Descrição |
| --- | --- |
| `/login` | Início de sessão |
| `/register` | Registo de estudantes e empresas |
| `/forgot-password` | Recuperação da palavra-passe |
| `/reset-password` | Redefinição da palavra-passe |
| `/student/home` | Página inicial do estudante |
| `/student/jobs` | Consulta de vagas |
| `/student/applications` | Acompanhamento de candidaturas |
| `/student/profile` | Gestão do perfil |
| `/student/notifications` | Consulta de notificações |
| `/student/support` | Apoio |

## 8. Recomendação de vagas

O frontend apresenta as oportunidades devolvidas pelo endpoint `GET /api/students/me/recommended-jobs`.

O backend verifica o curso, o ano académico mínimo e as competências que a vaga define como eliminatórias. Em seguida, ordena as vagas elegíveis pela pontuação de compatibilidade, calculada com base nas competências valorizadas e nos interesses profissionais. As vagas às quais o estudante já se candidatou são excluídas.

## 9. Estrutura do repositório

```text
tccFront/
├── README.md
└── Front/
    └── portal-estagios/    # Aplicação Angular
        ├── package.json
        └── src/
```

## 10. Compilação

Se o `package.json` definir o script `build`, executa:

```bash
npm run build
```

Se o projecto usar directamente o Angular CLI, executa `npx ng build` a partir da pasta da aplicação.

## 11. Testes

Se o `package.json` definir o script `test`, executa:

```bash
npm test
```

Para a validação funcional, utiliza contas de teste dos perfis Estudante, Empresa, Extensão e Administrador. Verifica o início de sessão, a gestão de perfis, a consulta de vagas, as candidaturas, as recomendações e as validações institucionais. Regista os resultados efectivamente observados.

## 12. Segurança

A interface apresenta as funcionalidades de acordo com o perfil autenticado. O controlo efectivo das permissões é feito no backend.

Mantém as chaves JWT, as palavras-passe de serviços e as credenciais da base de dados fora do código do frontend. Utiliza dados fictícios nos testes e na demonstração.

## 13. Repositórios

- [Frontend do Nzoji](https://github.com/Celita22/tccFront)
- [Backend do Nzoji](https://github.com/celitadomingos/nzoji-backend)

Ambos os repositórios são privados e requerem autorização de acesso.

## 14. Autoria

Projecto académico desenvolvido por Celita Domingos no âmbito do Trabalho de Conclusão de Curso em Engenharia Informática no Instituto Superior Politécnico de Tecnologias e Ciências (ISPTEC), Luanda, Angola, 2026.
