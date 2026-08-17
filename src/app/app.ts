import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EnrollmentStore } from './store/enrollment.store';
import { AuthService } from './service/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit{
  protected readonly title = signal('tms-client');


  //Temporary auto login on page load
  private store = inject(EnrollmentStore);
  private authService = inject(AuthService); // 2. Inject AuthService
  ngOnInit(): void {
    this.authService.login({ 
      username: 'admin', 
      password: 'Password123!' 
    })
    .then(() => {
      console.log('Login Handshake Successful!');
      // Start loading your data only after successful login handshake
      // this.store.loadEnrolments();
      // this.store.listenForLiveUpdates();
    })
    .catch(err => {
      console.error('Login Handshake Failed:', err);
    });
  }
}
