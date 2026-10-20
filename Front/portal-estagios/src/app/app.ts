import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  Notification as NotificationComponent
} from './components/shared/notification/notification';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NotificationComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('portal-estagios');
}
