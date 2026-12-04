import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Devolucao, Item, ItemService } from '../../services/item.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-painel-apoio',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './painel-apoio.html'
})
export class PainelApoio implements OnInit {
  private itemService = inject(ItemService);
  private auth = inject(AuthService);
  private router = inject(Router);

  itens = signal<Item[]>([]);
  devolucoes = signal<Record<number, Devolucao>>({});
  erro = signal('');
  itemDevolucao = signal<Item | null>(null);
  nomeRetirante = '';
  dataDevolucao = '';

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.itemService.listar().subscribe({
      next: itens => this.itens.set(itens),
      error: e => this.tratarErro(e)
    });

    this.itemService.listarDevolucoes().subscribe({
      next: lista => this.devolucoes.set(
        Object.fromEntries(lista.map(d => [d.item_id, d]))
      ),
      error: e => this.tratarErro(e)
    });
  }

  abrirDevolucao(item: Item) {
    this.erro.set('');
    this.nomeRetirante = '';
    this.dataDevolucao = new Date().toLocaleDateString('en-CA'); // hoje, AAAA-MM-DD
    this.itemDevolucao.set(item);
  }

  confirmarDevolucao() {
    const item = this.itemDevolucao();
    if (!item || !this.nomeRetirante.trim() || !this.dataDevolucao) return;
    this.erro.set('');

    this.itemService
      .registrarDevolucao(item.id, this.nomeRetirante.trim(), this.dataDevolucao)
      .subscribe({
        next: () => {
          this.itemDevolucao.set(null);
          this.carregar();
        },
        error: e => this.tratarErro(e)
      });
  }

  marcarDisponivel(item: Item) {
    if (!confirm(`Marcar "${item.nome}" como disponível novamente?`)) return;
    this.erro.set('');
    this.itemService.atualizarSituacao(item.id, 'disponivel').subscribe({
      next: () => this.carregar(),
      error: e => this.tratarErro(e)
    });
  }

  excluir(item: Item) {
    if (!confirm(`Excluir "${item.nome}"? Essa ação não pode ser desfeita.`)) return;
    this.erro.set('');
    this.itemService.excluir(item.id).subscribe({
      next: () => this.carregar(),
      error: e => this.tratarErro(e)
    });
  }

  private tratarErro(e: any) {
    if (e.status === 401) { // sessão expirada
      this.auth.logout();
      this.router.navigate(['/login']);
      return;
    }
    this.erro.set(e.error?.erro || 'Não foi possível concluir a operação.');
  }
}