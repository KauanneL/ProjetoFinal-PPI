import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  email = '';
  senha = '';
  erro = signal('');
  carregando = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  entrar(): void {
    this.erro.set('');
    this.carregando.set(true);

    this.authService.login(this.email, this.senha).subscribe({
      next: () => {
        this.carregando.set(false);
        this.router.navigate(['/apoio']);
      },
      error: (erro) => {
        console.error(erro);
        this.carregando.set(false);
        this.erro.set(erro.error?.erro || 'Não foi possível realizar o login.');
      }
    });
  }
}