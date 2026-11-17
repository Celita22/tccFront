import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
type SupportRole = 'student' | 'company' | 'admin';
interface Topic { icon: string; title: string; text: string; path: string; link: string; }
interface Question { question: string; answer: string; }
const content: Record<SupportRole, { label: string; topics: Topic[]; questions: Question[] }> = {
  student: {
    label: 'Estudante',
    topics: [
      { icon: 'account_circle', title: 'Prepara o teu perfil', text: 'Preenche os dados académicos, carrega a fotografia, o CV e o comprovativo e submete o perfil para validação.', path: 'profile', link: 'Abrir o meu perfil' },
      { icon: 'work', title: 'Encontra um estágio', text: 'Explora as vagas e consulta os requisitos, prazos e critérios de elegibilidade antes de te candidatares.', path: 'jobs', link: 'Explorar vagas' },
      { icon: 'assignment', title: 'Acompanha as candidaturas', text: 'Consulta o estado de cada candidatura, as observações da empresa e as informações das entrevistas.', path: 'applications', link: 'Ver candidaturas' },
      { icon: 'school', title: 'O teu estágio', text: 'Acompanha os dados e o estado do teu estágio na área dedicada.', path: 'internships', link: 'Consultar estágio' }
    ],
    questions: [
      { question: 'Porque não consigo candidatar-me a uma vaga?', answer: 'Verifica se o perfil está aprovado, se cumpres os requisitos e se o prazo está aberto. Consulta também a mensagem de elegibilidade da vaga.' },
      { question: 'Posso atualizar os documentos depois da aprovação?', answer: 'Sim. No perfil aprovado podes visualizar e substituir a fotografia, o CV e o comprovativo académico.' },
      { question: 'A Extensão pediu correções. O que faço?', answer: 'Consulta as observações no perfil, corrige os dados ou documentos e volta a submeter para análise.' },
      { question: 'Como vejo as informações de uma entrevista?', answer: 'Abre a candidatura correspondente e consulta a data, a modalidade, o local e as instruções registadas pela empresa.' }
    ]
  },
  company: {
    label: 'Empresa',
    topics: [
      { icon: 'apartment', title: 'Perfil da empresa', text: 'Completa os dados institucionais e os documentos e submete o perfil para análise da Extensão.', path: 'profile', link: 'Gerir perfil' },
      { icon: 'work', title: 'Publicar oportunidades', text: 'Prepara as condições e os requisitos da vaga e submete-a para validação antes da publicação.', path: 'jobs', link: 'Gerir vagas' },
      { icon: 'assignment', title: 'Selecionar candidatos', text: 'Consulta as candidaturas recebidas e gere os estados e as entrevistas pelo portal.', path: 'applications', link: 'Ver candidaturas recebidas' },
      { icon: 'school', title: 'Acompanhar estágios', text: 'Consulta os estágios e acompanha o processo de formalização e a sua evolução.', path: 'internships', link: 'Gerir estágios' }
    ],
    questions: [
      { question: 'Quando aparece a empresa na página pública?', answer: 'Depois da aprovação do perfil, desde que a conta esteja ativa. A página pública apresenta até 12 empresas, dando prioridade aos registos mais recentes.' },
      { question: 'Posso substituir o logótipo e os documentos após a aprovação?', answer: 'Sim. Abre o perfil da empresa para visualizar e substituir o logótipo, a certidão comercial e o documento de NIF.' },
      { question: 'Porque é que a vaga ainda não aparece aos estudantes?', answer: 'Confirma se a vaga foi submetida e aprovada pela Extensão. Uma vaga em rascunho ou em análise ainda não está publicada.' },
      { question: 'O que faço quando são pedidas correções?', answer: 'Consulta o motivo registado pela Extensão, atualiza os dados solicitados e volta a submeter para análise.' }
    ]
  },
  admin: {
    label: 'Administrador',
    topics: [
      { icon: 'group', title: 'Gerir utilizadores', text: 'Consulta os utilizadores e utiliza as ações de gestão disponibilizadas para cada conta.', path: 'users', link: 'Abrir utilizadores' },
      { icon: 'person', title: 'O teu perfil', text: 'Mantém os teus dados de contacto e a fotografia atualizados.', path: 'profile', link: 'Gerir o meu perfil' },
      { icon: 'notifications', title: 'Avisos do portal', text: 'Consulta as notificações e acompanha as mensagens relacionadas com a tua conta.', path: 'notifications', link: 'Ver notificações' },
      { icon: 'home', title: 'Visão geral', text: 'Regressa ao painel para consultar os indicadores administrativos disponíveis.', path: 'home', link: 'Abrir painel' }
    ],
    questions: [
      { question: 'Quem valida os perfis de estudantes e empresas?', answer: 'A Extensão é responsável pela validação dos perfis e das vagas. O administrador gere os utilizadores e as respetivas contas.' },
      { question: 'Como atualizo os meus dados e a fotografia?', answer: 'Abre Meu Perfil, atualiza os campos pretendidos e guarda. A fotografia pode ser carregada ou substituída nessa página.' },
      { question: 'Um utilizador não consegue aceder. O que devo verificar?', answer: 'Confirma o estado da conta na gestão de utilizadores e pede que a pessoa descreva a mensagem apresentada. Nunca solicites a sua palavra-passe.' },
      { question: 'Como reporto um problema técnico?', answer: 'Contacta o suporte com a página afetada, os passos para reproduzir e a mensagem de erro. Evita incluir palavras-passe, tokens ou documentos pessoais.' }
    ]
  }
};
@Component({ selector: 'app-portal-support', imports: [RouterLink], templateUrl: './portal-support.html', styleUrl: './portal-support.css' })
export class PortalSupport {
  readonly role = input<SupportRole>('student');
  readonly content = computed(() => content[this.role()]);
  readonly contactUrl = computed(() => 'mailto:nzoji.suporte@gmail.com?subject=' + encodeURIComponent('Suporte Nzoji — ' + this.content().label));
}
