import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { addIcons } from 'ionicons';
import { addOutline, leafOutline, trashOutline, arrowBackOutline, peopleOutline } from 'ionicons/icons';

import { Especie } from '../../model/especie.model';
import { FasePlanta } from '../../model/fase-planta.model';
import { FaseService } from '../../services/fase.service';
import { PlantaUsuarioService } from '../../services/planta-usuario';
import { PlantaUsuarioRequest } from '../../model/planta-usuario.model';
import { Turma } from '../../model/turma.model';
import { EspecieService } from '../../services/especie.service';
import { TurmaService } from '../../services/turma.service';
import { ProfessorTurmaService } from '../../services/professor-turma.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-turma-plantas',
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule],
  templateUrl: './turma-plantas.page.html',
  styleUrls: ['./turma-plantas.page.scss']
})
export class TurmaPlantasPage implements OnInit {
  turmaId = 0;
  turma: Turma | null = null;
  plantas: Especie[] = [];
  carregando = true;
  erro = '';
  podeGerenciar = false;
  catalogo: Especie[] = [];
  especieSelecionadaId: number | null = null;
  dataDisponibilidade = new Date().toISOString().slice(0, 10);
  especieParaAdotar: Especie | null = null;
  fases: FasePlanta[] = [];
  apelido = '';
  faseSelecionadaId: number | null = null;
  modalAdocao = false;
  salvandoAdocao = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private especieService: EspecieService,
    private turmaService: TurmaService,
    private professorTurmaService: ProfessorTurmaService,
    private authService: AuthService,
    private faseService: FaseService,
    private plantaUsuarioService: PlantaUsuarioService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({ addOutline, leafOutline, trashOutline, arrowBackOutline, peopleOutline });
  }

  ngOnInit(): void {
    this.turmaId = Number(this.route.snapshot.paramMap.get('turmaId'));
    if (!this.turmaId) {
      this.erro = 'Turma inválida.';
      this.carregando = false;
      return;
    }
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;
    this.turmaService.buscarPorId(this.turmaId).subscribe({
      next: turma => this.turma = turma,
      error: err => console.error('Erro ao carregar turma:', err)
    });

    const usuarioId = this.authService.currentUser?.id;
    if (usuarioId) {
      this.professorTurmaService.listarPorUsuario(usuarioId).subscribe({
        next: vinculos => {
          const vinculo = (vinculos || []).find(v => v.turmaId === this.turmaId);
          this.podeGerenciar = !!vinculo && (vinculo.gerenciarTarefas || vinculo.edicao);
          if (this.podeGerenciar) this.carregarCatalogo();
        },
        error: err => console.error('Erro ao verificar permissões:', err)
      });
    }

    this.especieService.listarPorTurma(this.turmaId).subscribe({
      next: plantas => {
        this.plantas = plantas || [];
        this.carregando = false;
        this.erro = '';
        if (this.podeGerenciar) this.carregarCatalogo();
      },
      error: err => {
        console.error('Erro ao carregar plantas da turma:', err);
        this.erro = err?.status === 403 ? 'Você não participa desta turma.' : 'Não foi possível carregar as plantas desta turma.';
        this.carregando = false;
      }
    });
  }

  carregarCatalogo(): void {
    this.especieService.listar().subscribe({
      next: lista => {
        const jaVinculadas = new Set(this.plantas.map(p => p.id));
        this.catalogo = (lista || []).filter(p => !!p.id && !jaVinculadas.has(p.id));
      },
      error: err => console.error('Erro ao carregar catálogo:', err)
    });
  }

  async vincularPlantaExistente(): Promise<void> {
    if (!this.podeGerenciar || !this.turmaId) return;
    if (!this.catalogo.length) {
      await this.mostrarToast('Não há plantas disponíveis no catálogo para vincular.', 'warning');
      return;
    }
    const selecaoState: { especieId: number | null } = { especieId: null };
    const selecao = await this.alertController.create({
      header: 'Adicionar planta à turma',
      inputs: this.catalogo.map(p => ({ type: 'radio' as const, label: `${p.nomePopular} (${p.nomeCientifico})`, value: p.id!, name: 'especieId', checked: p.id === this.catalogo[0].id })),
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Continuar', role: 'confirm', handler: (values: any) => { selecaoState.especieId = Number(values?.especieId ?? values); } }
      ]
    });
    await selecao.present();
    const resultado = await selecao.onDidDismiss();
    if (resultado.role !== 'confirm' || !selecaoState.especieId) return;

    let dataEscolhida = this.dataDisponibilidade;
    const dataAlert = await this.alertController.create({
      header: 'Disponibilidade da planta',
      message: 'Escolha a data em que os alunos poderão adotar esta planta.',
      inputs: [{ name: 'dataDisponibilidade', type: 'date', value: this.dataDisponibilidade }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Vincular', role: 'confirm', handler: (values: any) => { dataEscolhida = values?.dataDisponibilidade || this.dataDisponibilidade; } }
      ]
    });
    await dataAlert.present();
    const dataResultado = await dataAlert.onDidDismiss();
    if (dataResultado.role !== 'confirm') return;
    const especieId = selecaoState.especieId;
    const dataDisponibilidade = dataEscolhida;

    this.especieService.vincularExistente(this.turmaId, especieId, dataDisponibilidade).subscribe({
      next: () => { this.dataDisponibilidade = dataDisponibilidade; this.mostrarToast('Planta vinculada à turma!', 'success'); this.carregarDados(); },
      error: err => this.mostrarToast(err?.error?.message || 'Não foi possível vincular a planta.', 'danger')
    });
  }

  abrirAdocao(planta: Especie): void {
    this.especieParaAdotar = planta;
    this.apelido = '';
    this.faseSelecionadaId = null;
    this.fases = [];
    this.modalAdocao = true;
    if (planta.id) this.faseService.listarPorEspecie(planta.id).subscribe({
      next: fases => { this.fases = [...(fases || [])].sort((a,b) => (a.ordem || 0) - (b.ordem || 0)); this.faseSelecionadaId = this.fases[0]?.id || null; },
      error: () => this.mostrarToast('Não foi possível carregar as fases desta planta.', 'danger')
    });
  }

  async adotarPlanta(): Promise<void> {
    const usuario = this.authService.currentUser;
    if (!usuario?.id || !this.especieParaAdotar?.id || !this.apelido.trim() || !this.faseSelecionadaId) {
      this.mostrarToast('Informe um apelido e selecione a fase inicial.', 'warning'); return;
    }
    this.salvandoAdocao = true;
    const request: PlantaUsuarioRequest = { apelido: this.apelido.trim(), usuarioId: usuario.id, especieId: this.especieParaAdotar.id, faseId: this.faseSelecionadaId };
    this.plantaUsuarioService.criar(request).subscribe({
      next: () => { this.salvandoAdocao = false; this.modalAdocao = false; this.mostrarToast('Planta adotada com sucesso!', 'success'); this.router.navigate(['/minhas-plantas']); },
      error: err => { this.salvandoAdocao = false; this.mostrarToast(err?.error?.message || 'Não foi possível adotar esta planta.', 'danger'); }
    });
  }

  acompanharAlunos(): void {
    this.router.navigate(['/acompanhamento-turma', this.turmaId]);
  }

  cadastrarPlanta(): void {
    this.router.navigate(['/cadastrar-especie'], { queryParams: { turmaId: this.turmaId } });
  }

  voltar(): void {
    this.router.navigate(['/turmas']);
  }

  async excluirPlanta(planta: Especie): Promise<void> {
    if (!planta.id) return;
    const alerta = await this.alertController.create({
      header: 'Remover da turma',
      message: `Deseja remover ${planta.nomePopular} desta turma? Ela continuará no catálogo geral.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Remover', role: 'destructive', handler: () => {
          this.especieService.desvincularExistente(this.turmaId, planta.id!).subscribe({
            next: () => { this.plantas = this.plantas.filter(p => p.id !== planta.id); this.carregarCatalogo(); this.mostrarToast('Planta removida da turma.', 'success'); },
            error: err => this.mostrarToast(err?.error?.message || 'Não foi possível remover a planta.', 'danger')
          });
        }}
      ]
    });
    await alerta.present();
  }

  private async mostrarToast(mensagem: string, cor: string): Promise<void> {
    const toast = await this.toastController.create({ message: mensagem, color: cor, duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
