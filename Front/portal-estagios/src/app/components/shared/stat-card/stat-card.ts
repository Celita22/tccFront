import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  imports: [],
  templateUrl: './stat-card.html',
  styleUrl: './stat-card.css',
})
export class StatCard {

  // Dados recebidos da página Home
  @Input() title = '';
  @Input() value = 0;
  @Input() icon = 'description';
  @Input() color: 'blue' | 'yellow' | 'green' | 'red' = 'blue';
}
