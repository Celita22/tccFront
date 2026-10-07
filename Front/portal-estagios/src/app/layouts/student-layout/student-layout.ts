import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar} from '../../components/shared/sidebar/sidebar';
import { Header } from '../../components/shared/header/header';

@Component({
  selector: 'app-student-layout',
  imports: [RouterOutlet, Sidebar,Header],
  templateUrl: './student-layout.html',
  styleUrl: './student-layout.css',
})
export class StudentLayout {


}