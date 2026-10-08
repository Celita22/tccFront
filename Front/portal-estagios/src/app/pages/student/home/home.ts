import { Component } from '@angular/core';
import { StudentWelcome } from '../../../components/student/student-welcome/student-welcome';
import { StatCard } from '../../../components/shared/stat-card/stat-card';

@Component({
  selector: 'app-home',
  imports: [StudentWelcome,StatCard],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

  // Estatísticas temporárias para o protótipo
  stats = [
    {
      title: 'Candidaturas enviadas',
      value: 8,
      icon: 'description',
      color: 'blue' as const
    },
    {
      title: 'Em análise',
      value: 3,
      icon: 'schedule',
      color: 'yellow' as const
    },
    {
      title: 'Entrevistas',
      value: 2,
      icon: 'calendar_month',
      color: 'blue' as const
    },
    {
      title: 'Aceites',
      value: 1,
      icon: 'check_circle',
      color: 'green' as const
    },
    {
      title: 'Recusadas',
      value: 4,
      icon: 'cancel',
      color: 'red' as const
    }
  ];


}
