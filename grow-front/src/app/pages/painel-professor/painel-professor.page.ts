import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  closeOutline,
  cloudUploadOutline,
  copyOutline,
  documentAttachOutline,
  trashOutline,
  schoolOutline,
  leafOutline
} from 'ionicons/icons';

import { ProfessorTurmaService } from '../../services/professor-turma.service';
import { UsuarioTurmaService } from '../../services/usuario-turma.service';
import { UsuarioService } from '../../services/usuario.service';
import { PlantaUsuarioService } from '../../services/planta-usuario';
import { FaseService } from '../../services/fase.service';
import { AtividadeService } from '../../services/atividade.service';
import { TurmaService } from '../../services/turma.service';
import { AuthService } from '../../core/services/auth.service';

import { ProfessorTurma } from '../../model/professor-turma.model';
import { Usuario } from '../../model/usuario.model';
import { Atividade } from '../../model/atividade.model';

interface AlunoCard {
  usuario: Usuario;
  faseNivel: number;
  faseNome: string;
  progresso: number; // %
  saude: number; // %
  atencao: boolean;
  motivoAtencao: string;
}

type Aba = 'alunos' | 'plantas' | 'relatorio';

@Component({
  selector: 'app-painel-professor',
  templateUrl: './painel-professor.page.html',
  styleUrls: ['./painel-professor.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class PainelProfessorPage implements OnInit {

  turmasProfessor: ProfessorTurma[] = [];
  turmaSelecionada: ProfessorTurma | null = null;

  abaAtiva: Aba = 'alunos';

  alunos: AlunoCard[] = [];
  atividades: Atividade[] = [];

  qtdAlunos = 0;
  progressoMedio = 0;
  streakMedio = 0;
  qtdAtencao = 0;

  isLoadingTurmas = true;
  isLoadingAlunos = false;
  isLoadingAtividades = false;
  isSalvando = false;

  // ---------- Modal criar turma ----------
  modalCriarTurma = false;
  novaTurma = { nome: '', descricao: '' };

  // ---------- Modal criar atividade ----------
  modalCriarAtividade = false;
  novaAtividade = {
    titulo: '',
    descricao: '',
    pontuacao: 100,
    xp: 50,
    dataEntrega: '',
    tentativas: 3,
    dificuldade: 1
  };
  arquivoSelecionado: File | null = null;

  private primeiraEntrada = true;

  constructor(
    private professorTurmaService: ProfessorTurmaService,
    private usuarioTurmaService: UsuarioTurmaService,
    private usuarioService: UsuarioService,
    private plantaUsuarioService: PlantaUsuarioService,
    private faseService: FaseService,
    private atividadeService: AtividadeService,
    private turmaService: TurmaService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    addIcons({
      addCircleOutline,
      closeOutline,
      cloudUploadOutline,
      copyOutline,
      documentAttachOutline,
      trashOutline,
      schoolOutline,
      leafOutline
    });
  }

  ngOnInit() {
    this.carregarTurmasProfessor();
  }

  // Recarrega ao voltar pra essa tela (ex.: veio de /turmas com ?turma=ID)
  ionViewWillEnter() {
    if (this.route.snapshot.queryParamMap.get('criar') === '1') {
      this.abrirCriarTurma();
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { criar: null },
        queryParamsHandling: 'merge',
        replaceUrl: true
      });
    }

    if (this.primeiraEntrada) {
      this.primeiraEntrada = false;
      return;
    }
    this.carregarTurmasProfessor();
  }

  private get professorId(): number | null {
    return this.authService.currentUser?.id ?? null;
  }

  // ---------- Turmas em que o usuário logado é professor ----------
  async carregarTurmasProfessor(selecionarTurmaId?: number) {
    this.isLoadingTurmas = true;
    const id = this.professorId;

    if (!id) {
      this.isLoadingTurmas = false;
      return;
    }

    try {
      this.turmasProfessor = await this.professorTurmaService.listarPorUsuario(id).toPromise() || [];

      if (this.turmasProfessor.length === 0) {
        this.turmaSelecionada = null;
        return;
      }

      const turmaDaUrl = Number(this.route.snapshot.queryParamMap.get('turma')) || undefined;
      const alvoId = selecionarTurmaId ?? turmaDaUrl;
      if (alvoId) {
        const alvo = this.turmasProfessor.find(t => t.turmaId === alvoId);
        if (alvo) this.selecionarTurma(alvo);
        else this.turmaSelecionada = null;
      } else {
        // Primeiro mostra os cards; o código só aparece após abrir uma turma.
        this.turmaSelecionada = null;
      }
    } catch (error) {
      console.error('Erro ao carregar turmas do professor:', error);
    } finally {
      this.isLoadingTurmas = false;
    }
  }

  voltarListaTurmas() {
    this.turmaSelecionada = null;
    this.abaAtiva = 'alunos';
  }

  selecionarTurma(vinculo: ProfessorTurma) {
    this.turmaSelecionada = vinculo;
    this.abaAtiva = 'alunos';
    this.carregarAlunosDaTurma(vinculo.turmaId);
  }

  selecionarAba(aba: Aba) {
    this.abaAtiva = aba;
  }

  abrirPlantasDaTurma() {
    if (!this.turmaSelecionada) return;
    this.router.navigate(['/turma-plantas', this.turmaSelecionada.turmaId]);
  }

  // ---------- Alunos da turma selecionada ----------
  async carregarAlunosDaTurma(turmaId: number) {
    this.isLoadingAlunos = true;
    this.alunos = [];

    try {
      const vinculos = await this.usuarioTurmaService.listarPorTurma(turmaId).toPromise() || [];
      const ativos = vinculos.filter(v => v.ativo);
      this.qtdAlunos = ativos.length;

      const cards = await Promise.all(ativos.map(v => this.montarAlunoCard(v.usuarioId)));
      this.alunos = cards.filter((c): c is AlunoCard => !!c);

      this.progressoMedio = this.media(this.alunos.map(a => a.progresso));
      this.streakMedio = this.media(this.alunos.map(a => a.usuario.sequenciaDias || 0));
      this.qtdAtencao = this.alunos.filter(a => a.atencao).length;
    } catch (error) {
      console.error('Erro ao carregar alunos da turma:', error);
    } finally {
      this.isLoadingAlunos = false;
    }
  }

  private async montarAlunoCard(usuarioId: number): Promise<AlunoCard | null> {
    try {
      const usuario = await this.usuarioService.buscarPorId(usuarioId).toPromise();
      if (!usuario) return null;

      const plantas = await this.plantaUsuarioService.listarPorUsuario(usuarioId).toPromise() || [];
      let progresso = 0;
      let saude = 0;
      let faseNivel = 0;
      let faseNome = '—';

      if (plantas.length > 0) {
        const planta = [...plantas].sort((a, b) => b.xpAtual - a.xpAtual)[0];
        saude = planta.saude;
        faseNivel = planta.nivel;
        faseNome = planta.faseNome || planta.especieNomePopular || '';

        try {
          const fase = await this.faseService.buscarPorId(planta.faseId).toPromise();
          const xpNecessario = fase?.xpNecessario || 0;
          progresso = xpNecessario > 0
            ? Math.min(100, Math.round((planta.xpAtual / xpNecessario) * 100))
            : 0;
        } catch {
          progresso = 0;
        }
      }

      const streak = usuario.sequenciaDias || 0;
      const atencao = saude < 40 || streak === 0;
      const motivoAtencao = saude < 40
        ? 'Planta com saúde baixa'
        : (streak === 0 ? 'Sem sequência de estudo ativa' : '');

      return { usuario, faseNivel, faseNome, progresso, saude, atencao, motivoAtencao };
    } catch (error) {
      console.error(`Erro ao montar card do aluno ${usuarioId}:`, error);
      return null;
    }
  }

  // ---------- Atividades da turma selecionada ----------
  async carregarAtividadesDaTurma(turmaId: number) {
    this.isLoadingAtividades = true;
    try {
      const lista = await this.atividadeService.listarPorTurma(turmaId).toPromise() || [];
      this.atividades = lista.sort(
        (a, b) => new Date(b.dataEntrega).getTime() - new Date(a.dataEntrega).getTime()
      );
    } catch (error) {
      console.error('Erro ao carregar atividades da turma:', error);
    } finally {
      this.isLoadingAtividades = false;
    }
  }

  // ============ CRIAR TURMA ============
  abrirCriarTurma() {
    this.novaTurma = { nome: '', descricao: '' };
    this.modalCriarTurma = true;
  }

  fecharModalCriarTurma() {
    this.modalCriarTurma = false;
  }

  async confirmarCriarTurma() {
    const nome = this.novaTurma.nome?.trim();

    if (!nome) {
      this.mostrarToast('Digite o nome da turma', 'warning');
      return;
    }

    this.isSalvando = true;
    try {
      const payload = {
        nome,
        descricao: this.novaTurma.descricao?.trim() || '',
        ano: new Date().getFullYear(),
        usuarioId: this.professorId
      };

      const turmaCriada = await this.turmaService.criar(payload as any).toPromise();

      if (turmaCriada?.id) {
        this.mostrarToast('Turma criada com sucesso!', 'success');
        this.fecharModalCriarTurma();
        await this.carregarTurmasProfessor();
      }
    } catch (error: any) {
      console.error('Erro ao criar turma:', error);
      this.mostrarToast(error.error?.message || 'Erro ao criar turma', 'danger');
    } finally {
      this.isSalvando = false;
    }
  }

  async copiarCodigo() {
    const codigo = this.turmaSelecionada?.turmaCodigo;
    if (!codigo) return;
    try {
      await navigator.clipboard.writeText(codigo);
      this.mostrarToast('Código copiado!', 'success');
    } catch {
      this.mostrarToast(`Código da turma: ${codigo}`, 'primary');
    }
  }

  // ============ EXCLUIR TURMA ============
  async excluirTurma() {
    const turma = this.turmaSelecionada;
    if (!turma) return;

    if (this.atividades.length > 0) {
      this.mostrarToast('Não é possível excluir a turma com atividades.', 'danger');
      return;
    }

    const alert = await this.alertController.create({
      header: 'Excluir turma',
      message: `Excluir "${turma.turmaNome}"?\n\nAção irreversível.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: async () => {
            try {
              await this.turmaService.excluir(turma.turmaId).toPromise();
              this.mostrarToast('Turma excluída!', 'success');
              this.turmaSelecionada = null;
              await this.carregarTurmasProfessor();
            } catch (err: any) {
              this.mostrarToast(err.error?.message || 'Erro ao excluir', 'danger');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  // ============ CRIAR ATIVIDADE ============
  abrirCriarAtividade() {
    if (!this.turmaSelecionada) {
      this.mostrarToast('Selecione uma turma primeiro', 'warning');
      return;
    }
    this.novaAtividade = {
      titulo: '',
      descricao: '',
      pontuacao: 100,
      xp: 50,
      dataEntrega: '',
      tentativas: 3,
      dificuldade: 1
    };
    this.arquivoSelecionado = null;
    this.modalCriarAtividade = true;
  }

  fecharModalCriarAtividade() {
    this.modalCriarAtividade = false;
    this.arquivoSelecionado = null;
  }

  onArquivoSelecionado(event: any) {
    const file = event.target.files?.[0];
    if (file) {
      this.arquivoSelecionado = file;
    }
  }

  removerArquivo() {
    this.arquivoSelecionado = null;
  }

  async confirmarCriarAtividade() {
    if (!this.turmaSelecionada) return;

    if (!this.novaAtividade.titulo?.trim() || !this.novaAtividade.descricao?.trim() || !this.novaAtividade.dataEntrega) {
      this.mostrarToast('Preencha todos os campos obrigatórios', 'warning');
      return;
    }

    const dataEntrega = new Date(this.novaAtividade.dataEntrega);
    if (dataEntrega < new Date()) {
      this.mostrarToast('A data de entrega deve ser no futuro', 'warning');
      return;
    }

    this.isSalvando = true;
    try {
      const atividade = new Atividade();
      atividade.titulo = this.novaAtividade.titulo.trim();
      atividade.descricao = this.novaAtividade.descricao.trim();
      atividade.pontuacao = Number(this.novaAtividade.pontuacao) || 100;
      atividade.xp = Number(this.novaAtividade.xp) || 50;
      atividade.dataEntrega = this.novaAtividade.dataEntrega;
      atividade.tentativas = Number(this.novaAtividade.tentativas) || 3;
      atividade.status = 'ABERTA';
      atividade.dificuldade = Number(this.novaAtividade.dificuldade) || 1;
      atividade.turmaId = this.turmaSelecionada.turmaId;

      await this.atividadeService.criar(atividade, this.arquivoSelecionado || undefined).toPromise();

      this.mostrarToast('Atividade criada com sucesso!', 'success');
      this.fecharModalCriarAtividade();
      await this.carregarAtividadesDaTurma(this.turmaSelecionada.turmaId);
    } catch (error: any) {
      console.error('Erro ao criar atividade:', error);
      this.mostrarToast(error.error?.message || 'Erro ao criar atividade', 'danger');
    } finally {
      this.isSalvando = false;
    }
  }

  // ---------- Helpers ----------
  private mostrarToast(message: string, color: string = 'primary') {
    this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom',
      mode: 'ios'
    }).then(toast => toast.present());
  }

  private media(valores: number[]): number {
    if (valores.length === 0) return 0;
    return Math.round(valores.reduce((s, v) => s + v, 0) / valores.length);
  }

  getIniciais(nome?: string): string {
    if (!nome) return '?';
    const partes = nome.trim().split(' ');
    const primeiras = partes[0]?.[0] || '';
    const ultimas = partes.length > 1 ? partes[partes.length - 1][0] : '';
    return (primeiras + ultimas).toUpperCase();
  }

  corBarra(valor: number): string {
    if (valor >= 70) return 'success';
    if (valor >= 40) return 'warning';
    return 'danger';
  }

  isAtividadeVencida(dataEntrega: string): boolean {
    return new Date(dataEntrega).getTime() < Date.now();
  }
}
