
# Nzoji — Frontend

Interface Web da **Nzoji**, desenvolvida no âmbito do Trabalho de Conclusão de Curso em Engenharia Informática no Instituto Superior Politécnico de Tecnologias e Ciências (ISPTEC), Angola.

O frontend permite a interacção entre estudantes, empresas, Extensão e administradores, disponibilizando funcionalidades de gestão de perfis, vagas, candidaturas, validações e acompanhamento de estágios.

## 1. Tecnologias utilizadas

- Angular
- TypeScript
- HTML5
- CSS3
- Angular Router
- Angular HttpClient
- Node.js
- npm

O projecto foi desenvolvido com Angular 21 como referência. A versão exacta deve ser confirmada no ficheiro `package.json`.

## 2. Objectivo

Disponibilizar uma interface Web responsiva, acessível e organizada, permitindo centralizar os processos de candidatura e gestão dos estágios académicos no ISPTEC.

A plataforma estabelece comunicação com o backend Spring Boot através de uma API REST.

## 3. Perfis de acesso

### 3.1. Estudante

O estudante dispõe de interfaces para:

- Página inicial;
- Consulta de vagas;
- Recomendações de oportunidades;
- Minhas candidaturas;
- Gestão do perfil académico e profissional;
- Notificações;
- Apoio.

O acesso às oportunidades está sujeito às regras de elegibilidade e validação institucional.

### 3.2. Empresa

O perfil da empresa contempla funcionalidades de:

- Gestão do perfil empresarial;
- Criação e acompanhamento de vagas;
- Consulta e avaliação de candidaturas;
- Gestão de entrevistas;
- Consulta de notificações.

As empresas dependem da validação da Extensão para utilizar determinadas funcionalidades.

### 3.3. Extensão

A área da Extensão permite apoiar os processos institucionais através de:

- Validação de estudantes;
- Validação de empresas;
- Análise e aprovação de vagas;
- Acompanhamento de candidaturas e estágios;
- Consulta de informações e notificações.

### 3.4. Administrador

O administrador dispõe de interfaces para:

- Gestão de utilizadores;
- Criação de contas internas;
- Edição e bloqueio de contas;
- Consulta de informações administrativas;
- Monitorização das operações autorizadas.

A validação institucional de estudantes, empresas e vagas é responsabilidade da Extensão.

## 4. Requisitos para execução

Para executar o frontend localmente, são necessários:

- Node.js compatível com a versão do Angular;
- npm;
- Angular CLI;
- Git;
- Navegador Web actualizado.

A configuração exacta das dependências encontra-se no ficheiro `package.json`.

## 5. Instalação

### 5.1. Clonar o repositório

```bash
git clone https://github.com/Celita22/tccFront.git
cd tccFront
```

Se o repositório for privado, é necessária autorização de acesso.

### 5.2. Instalar as dependências

```bash
npm install
```

### 5.3. Executar a aplicação

```bash
npm start
```

Caso o projecto utilize directamente o Angular CLI:

```bash
npx ng serve
```

O frontend ficará normalmente acessível em:

`http://localhost:4200`

A porta e os comandos efectivos dependem da configuração do projecto.

## 6. Integração com o backend

O frontend comunica com uma API REST implementada em Java e Spring Boot.

No desenvolvimento local, o backend utiliza como endereço de referência:

`http://localhost:8080`

Entre as operações realizadas através da API encontram-se:

- Registo e autenticação;
- Consulta e actualização de perfis;
- Consulta e publicação de vagas;
- Submissão e acompanhamento de candidaturas;
- Validação institucional;
- Consulta de notificações;
- Consulta de vagas recomendadas.

A configuração do endereço da API deve ser confirmada nos ficheiros de ambiente e nos serviços HTTP do projecto Angular.

## 7. Autenticação e navegação

A plataforma disponibiliza páginas de autenticação e recuperação de acesso.

### Rotas de autenticação

| Rota | Descrição |
|---|---|
| `/login` | Início de sessão |
| `/register` | Registo de estudantes e empresas |
| `/forgot-password` | Recuperação da palavra-passe |
| `/reset-password` | Redefinição da palavra-passe |

### Rotas do estudante

| Rota | Descrição |
|---|---|
| `/student/home` | Página inicial |
| `/student/jobs` | Consulta de vagas |
| `/student/applications` | Minhas candidaturas |
| `/student/profile` | Perfil do estudante |
| `/student/notifications` | Notificações |
| `/student/support` | Apoio |

As rotas dos restantes perfis encontram-se organizadas nos respectivos layouts e módulos da aplicação.

## 8. Recomendação inteligente de vagas

O frontend apresenta ao estudante as oportunidades disponibilizadas pelo backend, respeitando os critérios de elegibilidade e compatibilidade.

O mecanismo de recomendação é implementado no backend, que verifica:

- Curso académico;
- Ano académico;
- Competências obrigatórias;
- Competências preferenciais;
- Interesses profissionais.

A API disponibiliza o endpoint:

```http
GET /api/students/me/recommended-jobs
```

O resultado permite apresentar oportunidades elegíveis, ordenadas segundo a pontuação de compatibilidade calculada.

A integração e a apresentação visual das pontuações devem ser confirmadas nos testes funcionais do frontend.

## 9. Estrutura principal

O frontend encontra-se organizado de acordo com a arquitectura de componentes do Angular.

```text
src/
└── app/
    ├── components/
    │   ├── shared/
    │   ├── student/
    │   ├── company/
    │   ├── extension/
    │   └── admin/
    ├── layouts/
    │   ├── student-layout/
    │   ├── company-layout/
    │   ├── extension-layout/
    │   └── admin-layout/
    ├── pages/
    │   ├── auth/
    │   ├── student/
    │   ├── company/
    │   ├── extension/
    │   └── admin/
    ├── models/
    ├── services/
    └── app.routes.ts
```

A estrutura apresentada resume a organização adoptada; os nomes e a localização dos ficheiros devem ser confirmados na versão final.

## 10. Compilação

Para compilar o projecto:

```bash
npm run build
```

Ou, através do Angular CLI:

```bash
npx ng build
```

Os ficheiros gerados são destinados à distribuição da aplicação Web.

## 11. Testes

Caso estejam configurados testes automatizados no `package.json`, podem ser executados com o comando correspondente.

Por exemplo:

```bash
npm test
```

A existência do comando e os resultados devem ser confirmados na configuração real do projecto.

Além dos testes automatizados, devem ser realizados testes funcionais para verificar:

- Autenticação;
- Registo de utilizadores;
- Navegação entre páginas;
- Actualização de perfis;
- Consulta de vagas;
- Submissão de candidaturas;
- Recomendações de oportunidades;
- Validações institucionais.

## 12. Segurança

O frontend utiliza os mecanismos de autenticação disponibilizados pelo backend.

As operações protegidas dependem das permissões associadas ao perfil autenticado.

Não devem ser adicionados ao código frontend:

- Chaves secretas JWT;
- Palavras-passe de serviços;
- Credenciais de base de dados;
- Informações confidenciais de utilizadores.

A validação efectiva das permissões deve ocorrer no backend.

## 13. Repositórios

**Frontend:**  
https://github.com/Celita22/tccFront

**Backend:**  
https://github.com/celitadomingos/nzoji-backend

## 14. Autoria

Projecto académico desenvolvido no âmbito do Trabalho de Conclusão de Curso em Engenharia Informática.

**Instituição:** Instituto Superior Politécnico de Tecnologias e Ciências — ISPTEC  
**Local:** Luanda, Angola  
**Ano:** 2026
