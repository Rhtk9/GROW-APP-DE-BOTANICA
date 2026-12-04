import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, leafOutline, trashOutline, arrowBackOutline, peopleOutline } from 'ionicons/icons';

import { Especie } from '../../model/especie.model';
import { Turma } from '../../model/turma.model';
import { EspecieService } from '../../services/especie.service';
import { TurmaService } from '../../services/turma.service';
import { ProfessorTurmaService } from '../../services/professor-turma.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-turma-plantas',
  standalone: true,
  imports: [CommonModule, IonicModule],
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

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private especieService: EspecieService,
    private turmaService: TurmaService,
    private professorTurmaService: ProfessorTurmaService,
    private authService: AuthService,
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
        },
        error: err => console.error('Erro ao verificar permissões:', err)
      });
    }

    this.especieService.listarPorTurma(this.turmaId).subscribe({
      next: plantas => {
        this.plantas = plantas || [];
        this.carregando = false;
        this.erro = '';
      },
      error: err => {
        console.error('Erro ao carregar plantas da turma:', err);
        this.erro = err?.status === 403 ? 'Você não participa desta turma.' : 'Não foi possível carregar as plantas desta turma.';
        this.carregando = false;
      }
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
      header: 'Excluir planta',
      message: `Deseja excluir ${planta.nomePopular} desta turma?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir', role: 'destructive',
          handler: () => {
            this.especieService.excluir(planta.id!).subscribe({
              next: () => {
                this.plantas = this.plantas.filter(p => p.id !== planta.id);
                this.mostrarToast('Planta excluída da turma.', 'success');
              },
              error: err => {
                console.error('Erro ao excluir planta:', err);
                this.mostrarToast('Não foi possível excluir a planta.', 'danger');
              }
            });
          }
        }
      ]
    });
    await alerta.present();
  }

  private async mostrarToast(mensagem: string, cor: string): Promise<void> {
    const toast = await this.toastController.create({ message: mensagem, color: cor, duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
