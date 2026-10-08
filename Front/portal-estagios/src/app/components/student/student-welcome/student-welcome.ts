import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-student-welcome',
  imports: [],
  templateUrl: './student-welcome.html',
  styleUrl: './student-welcome.css',
})
export class StudentWelcome {

  /* Nome temporário até ligarmos o backend */
  @Input() studentName = 'Celita';
}
