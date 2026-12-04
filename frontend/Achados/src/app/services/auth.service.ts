import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

interface RespostaLogin {
  mensagem: string;
  token: string;
  funcionario: {
    id: number;
    nome: string;
    email: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = 'http://localhost:3000/api/auth';

  constructor(private http: HttpClient) { }

  private logado = signal(!!localStorage.getItem('token'));

  login(email: string, senha: string): Observable<RespostaLogin> {
    return this.http.post<RespostaLogin>(`${this.apiUrl}/login`, { email, senha }).pipe(
      tap(resposta => {
        localStorage.setItem('token', resposta.token);
        localStorage.setItem('funcionario', JSON.stringify(resposta.funcionario));
        this.logado.set(true);
      })
    );
  }

  estaAutenticado(): boolean {
    return this.logado();
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('funcionario');
    this.logado.set(false);
  }

  obterToken(): string | null {
    return localStorage.getItem('token');
  }

}
