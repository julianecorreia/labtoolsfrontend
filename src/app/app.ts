import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

interface Produto {
  id?: number;
  nome: string;
  preco: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  private baseUrl = 'http://localhost:8080/produtos';
  produtos: Produto[] = [];
  loading = false;
  q: string = '';
  idEdicao?: number;

  form!: FormGroup;

  constructor(private http: HttpClient, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.maxLength(120)]],
      preco: ['', [Validators.required, Validators.min(0.01)]]
    });

    this.carregar();
  }

  carregar() {
    this.loading = true;
    const url = this.q ? `${this.baseUrl}?nome=${encodeURIComponent(this.q)}` : this.baseUrl;
    this.http.get<Produto[]>(url).subscribe({
      next: ps => { this.produtos = ps; this.loading = false; },
      error: _ => { this.loading = false; alert('Erro ao buscar'); }
    });
  }

  editar(p: Produto) {
    this.idEdicao = p.id;
    this.form.patchValue(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  reset() {
    this.idEdicao = undefined;
    this.form.reset({ nome: '', preco: '' });
  }

  salvar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = this.form.getRawValue() as Produto;
    const req = this.idEdicao
      ? this.http.put<Produto>(`${this.baseUrl}/${this.idEdicao}`, payload)
      : this.http.post<Produto>(this.baseUrl, payload);

    req.subscribe({ next: _ => { this.reset(); this.carregar(); } });
  }

  deletar(p: Produto) {
    if (confirm(`Excluir "${p.nome}"?`)) {
      this.http.delete(`${this.baseUrl}/${p.id}`).subscribe({ next: _ => this.carregar() });
    }
  }

  converterPreco() {
    let valor = this.form.get('preco')?.value;

    if (!valor) return;

    valor = valor.toString().replace(/[^\d,.-]/g, '');
    const numero = parseFloat(valor.replace(',', '.'));

    if (!isNaN(numero)) {
      this.form.get('preco')?.setValue(numero);
    } else {
      this.form.get('preco')?.setValue(null);
    }
  }
}
