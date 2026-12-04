// src/app/pages/cadastrar-especie/cadastrar-especie.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';

import { Especie } from '../../model/especie.model';
import { FasePlanta } from '../../model/fase-planta.model';
import { AuthService } from '../../core/services/auth.service';
import { EspecieService } from '../../services/especie.service';
import { FaseService } from '../../services/fase.service';
import { FaseImagemLocalService } from '../../services/fase-imagem-local.service';
import { addIcons } from 'ionicons';
import { addOutline, barChartOutline, leafOutline, trophyOutline } from 'ionicons/icons';

// Opções para selects
const CLASSIFICACOES = ['Angiosperma', 'Gimnosperma', 'Pteridófita', 'Briófita', 'Alga', 'Fungo', 'Cacto', 'Suculenta', 'Trepadeira', 'Aquática'];
const AMBIENTES = ['Interno', 'Externo', 'Misto', 'Aquático', 'Desértico', 'Tropical', 'Temperado'];
const DIFICULDADES = ['Fácil', 'Média', 'Difícil'];
interface FasePlantaRequest {
  nome: string;
  ordem: number;
  diasBase: number;
  xpNecessario: number;
  imagem: string;
  especieId: number;
  
  // Evolução (Obrigatórios no DTO)
  diasRuim: number;
  diasMedios: number;
  diasBons: number;
  bonus?: number;
  penalidade?: number;

  // Necessidades (Obrigatórios no DTO)
  aguaMedia: number;
  luzMedia: number;
  temperaturaMedia: number;
  umidadeMedia: number;
  luzIdeal: string;
  regasPorSemana: number;
  adubacoesPorMes: number;
}

@Component({
  selector: 'app-cadastrar-especie',
  templateUrl: './cadastrar-especie.page.html',
  styleUrls: ['./cadastrar-especie.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class CadastrarEspeciePage implements OnInit {
  turmaId: number | null = null;

  // Controle de etapas
  currentStep: number = 1;
  totalSteps: number = 3;

  // Dados da espécie
  especie: Especie = {
    nomePopular: '',
    nomeCientifico: '',
    classificacao: '',
    descricao: '',
    dificuldadeCultivo: '',
    ambiente: '',
    imagem: '',
    publica: true,
    usuarioId: 0
  };

  // Lista de fases
  fases: FasePlanta[] = [];

  // Fase em edição
  faseEditando: FasePlanta | null = null;
  modalAberto: boolean = false;

  // Opções para selects
  classificacoes = CLASSIFICACOES;
  ambientes = AMBIENTES;
  dificuldades = DIFICULDADES;
  // Carregando
  loading: boolean = false;
  publicado: boolean = false;

  // Controle de validação extra
  formSubmitted: boolean = false;
  private especieIdEmCadastro: number | null = null;
  private fasesSalvas = new Set<string>();

  // Progresso das etapas
  stepLabels = ['Informações Básicas', 'Fases da Evolução', 'Revisão e Publicação'];

  constructor(
    private authService: AuthService,
    private especieService: EspecieService,
    private faseService: FaseService,
    private faseImagemLocalService: FaseImagemLocalService,
    private alertController: AlertController,
    private router: Router,
    private route: ActivatedRoute
  ) {
    addIcons({ addOutline, barChartOutline, leafOutline, trophyOutline });
  }

  ngOnInit() {
    const user = this.authService.currentUser;
    if (user?.id) this.especie.usuarioId = user.id;

    const id = Number(this.route.snapshot.queryParamMap.get('turmaId'));
    this.turmaId = Number.isFinite(id) && id > 0 ? id : null;
    if (this.turmaId) {
      this.especie.turmaId = this.turmaId;
      this.especie.publica = false;
    }
  }

// Preview reativo otimizado para File
imagemPreview: string = '';

onFileSelected(event: any) {
  const file = event.target.files?.[0];
  if (file) {
    this.especie.imagem = file; // Guarda o arquivo File real
    this.imagemPreview = URL.createObjectURL(file); // Gera URL temporária para o preview no HTML
  }
}

onFaseImageSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file || !this.faseEditando) return;

  input.value = '';
  if (!file.type.startsWith('image/')) {
    this.mostrarAlerta('Erro', 'Selecione um arquivo de imagem.');
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string' && this.faseEditando) {
      this.faseEditando.imagem = reader.result;
    } else {
      this.mostrarAlerta('Erro', 'Não foi possível carregar a imagem da fase.');
    }
  };
  reader.onerror = () => {
    this.mostrarAlerta('Erro', 'Não foi possível carregar a imagem da fase.');
  };
  reader.readAsDataURL(file);
}

  // ========== CONTROLE DE ETAPAS ==========
  proximoStep() {
    if (this.currentStep < this.totalSteps) {
      if (this.currentStep === 1 && !this.validarEtapa1()) {
        return;
      }
      this.currentStep++;
    }
  }

  voltarStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  irParaStep(step: number) {
    if (step < this.currentStep) {
      this.currentStep = step;
    }
  }

  // ========== VALIDAÇÕES ==========
  validarEtapa1(): boolean {
    if (!this.especie.nomePopular.trim()) {
      this.mostrarAlerta('Erro', 'O nome popular é obrigatório.');
      return false;
    }
    if (!this.especie.nomeCientifico.trim()) {      // ← adicione este bloco
      this.mostrarAlerta('Erro', 'O nome científico é obrigatório.');
      return false;
    }
    if (!this.especie.classificacao) {
      this.mostrarAlerta('Erro', 'Selecione uma classificação.');
      return false;
    }
    if (!this.especie.dificuldadeCultivo) {
      this.mostrarAlerta('Erro', 'Selecione a dificuldade de cultivo.');
      return false;
    }
    if (!this.especie.ambiente) {
      this.mostrarAlerta('Erro', 'Selecione o tipo de ambiente.');
      return false;
    }
    if (!this.especie.imagem) {
      this.formSubmitted = true;
      this.mostrarAlerta('Erro', 'Faça upload da imagem de capa.');
      return false;
    }
    if (!this.especie.descricao?.trim()) {
      this.mostrarAlerta('Erro', 'A descrição é obrigatória.');
      return false;
    }
    return true;
  }

  validarEtapa2(): boolean {
    if (this.fases.length === 0) {
      this.mostrarAlerta('Erro', 'Adicione pelo menos uma fase de evolução.');
      return false;
    }
    for (const fase of this.fases) {
      if (!fase.nome.trim()) {
        this.mostrarAlerta('Erro', 'Todas as fases precisam ter um nome.');
        return false;
      }
    }
    return true;
  }

  // ========== GERENCIAMENTO DE FASES ==========
  abrirModalFase(fase?: FasePlanta) {
    if (fase) {
      this.faseEditando = { ...fase };
    } else {
      this.faseEditando = {
        id: undefined,
        nome: '',
        ordem: this.fases.length + 1,
        diasBase: this.diasBasePadraoPorDificuldade(),
        xpNecessario: 100 + this.fases.length * 50,
        imagem: '',
        especieId: 0,
        evolucaoFase: {
          id: undefined,
          diasRuim: 0,
          diasMedios: 0,
          diasBons: 0,
          bonus: 0,
          penalidade: 0
        },
        necessidadeFase: {
          id: undefined,
          luzIdeal: 'MEIA_SOMBRA',
          regasPorSemana: 2,
          adubacoesPorMes: 1
        }
      };
    }
    this.modalAberto = true;
  }

  fecharModalFase() {
    this.modalAberto = false;
    this.faseEditando = null;
  }

  salvarFase() {
    if (!this.faseEditando) return;
    if (!this.faseEditando.nome.trim()) {
      this.mostrarAlerta('Erro', 'O nome da fase é obrigatório.');
      return;
    }

    // XP é sempre calculado pela ordem: 100 + (ordem - 1) * 50
    this.faseEditando.xpNecessario = 100 + (this.faseEditando.ordem - 1) * 50;

    if (this.faseEditando.id) {
      const index = this.fases.findIndex(f => f.id === this.faseEditando!.id);
      if (index !== -1) {
        this.fases[index] = { ...this.faseEditando };
      }
    } else {
      this.fases.push({ ...this.faseEditando });
      this.reordenarFases();
    }
    this.fecharModalFase();
  }

  editarFase(fase: FasePlanta) {
    this.abrirModalFase(fase);
  }

  removerFase(index: number) {
    this.fases.splice(index, 1);
    this.reordenarFases();
  }

  reordenarFases() {
    this.fases.forEach((f, i) => {
      f.ordem = i + 1;
      f.xpNecessario = 100 + i * 50;
    });
  }

  // ========== PUBLICAÇÃO REAL ==========
  publicarEspecie() {
    this.formSubmitted = true;
    if (!this.validarEtapa1() || !this.validarEtapa2()) return;

    const user = this.authService.currentUser;
    if (!user?.id) {
      this.mostrarAlerta('Erro', 'Usuário não autenticado.');
      return;
    }
    this.especie.usuarioId = user.id;
    if (this.turmaId) {
      this.especie.turmaId = this.turmaId;
      this.especie.publica = false;
    }
    this.loading = true;

    if (this.especieIdEmCadastro) {
      this.salvarFases(this.especieIdEmCadastro);
      return;
    }

    const formData = new FormData();
    const { imagem, ...dtoWithoutImage } = this.especie;
    formData.append(
      'dto',
      new Blob([JSON.stringify(dtoWithoutImage)], { type: 'application/json' })
    );
    if (imagem instanceof File) {
      formData.append('file', imagem, imagem.name);
    }

    this.especieService.criar(formData).subscribe({
      next: (especieCriada) => {
        if (!especieCriada?.id) {
          this.loading = false;
          this.mostrarAlerta('Erro', 'A API não retornou o ID da espécie criada.');
          return;
        }
        this.especieIdEmCadastro = especieCriada.id;
        this.salvarFases(especieCriada.id);
      },
      error: (err) => {
        console.error('Erro ao criar espécie', err);
        if (this.ehErroDeNomeCientificoDuplicado(err)) {
          this.retentarCadastroParcial(err);
          return;
        }
        this.loading = false;
        this.mostrarAlerta('Erro', this.obterMensagemErro(err, 'Não foi possível publicar a espécie.'));
      }
    });
  }

  private retentarCadastroParcial(erroOriginal: any) {
    const nomeCientifico = this.normalizarTexto(this.especie.nomeCientifico);
    this.especieService.buscarPorNomeCientifico(this.especie.nomeCientifico.trim()).subscribe({
      next: especies => {
        const especieExistente = especies.find(especie =>
          especie.id &&
          especie.usuarioId === this.especie.usuarioId &&
          this.normalizarTexto(especie.nomeCientifico) === nomeCientifico
        );
        if (!especieExistente?.id) {
          this.loading = false;
          this.mostrarAlerta('Erro', this.obterMensagemErro(erroOriginal, 'Já existe uma espécie com este nome científico.'));
          return;
        }
        this.especieIdEmCadastro = especieExistente.id;
        this.salvarFases(especieExistente.id);
      },
      error: erroBusca => {
        console.error('Não foi possível verificar o cadastro parcial da espécie', erroBusca);
        this.loading = false;
        this.mostrarAlerta('Erro', this.obterMensagemErro(erroOriginal, 'Já existe uma espécie com este nome científico.'));
      }
    });
  }

  private salvarFases(especieId: number) {
    this.faseService.listarPorEspecie(especieId).subscribe({
      next: fasesExistentes => {
        const fasesPendentes = this.fases.filter(fase => !this.fasesSalvas.has(this.normalizarTexto(fase.nome)));
        if (fasesPendentes.length === 0) {
          this.loading = false;
          this.publicado = true;
          return;
        }

        let concluidas = 0;
        let falhas = 0;
        let falhasImagens = 0;
        let primeiroErro: any;
        const total = fasesPendentes.length;

        const concluirFase = () => {
          concluidas++;
          if (concluidas + falhas !== total) return;

          this.loading = false;
          if (falhas > 0) {
            this.mostrarAlerta(
              'Atenção',
              this.obterMensagemErro(primeiroErro, `${falhas} fase(s) não puderam ser salvas. Tente publicar novamente para continuar.`)
            );
            return;
          }

          this.publicado = true;
          if (falhasImagens > 0) {
            this.mostrarAlerta(
              'Atenção',
              `${falhasImagens} imagem(ns) de fase não puderam ser salvas neste dispositivo.`
            );
          }
        };

        const registrarFase = async (fase: FasePlanta, faseId?: number) => {
          if (fase.imagem) {
            if (!faseId) {
              falhasImagens++;
              console.error('A API não retornou o ID da fase para associar a imagem localmente.');
            } else {
              try {
                await this.faseImagemLocalService.salvar(faseId, fase.imagem);
              } catch (err) {
                falhasImagens++;
                console.error('Erro ao salvar imagem da fase localmente', err);
              }
            }
          }
          this.fasesSalvas.add(this.normalizarTexto(fase.nome));
          concluirFase();
        };

        fasesPendentes.forEach(fase => {
          const faseExistente = fasesExistentes.find(item =>
            this.normalizarTexto(item.nome) === this.normalizarTexto(fase.nome)
          );
          if (faseExistente) {
            void registrarFase(fase, faseExistente.id);
            return;
          }

          const faseRequest: FasePlantaRequest = {
            nome: fase.nome,
            ordem: fase.ordem,
            diasBase: fase.diasBase || 15,
            xpNecessario: fase.xpNecessario || 100,
            imagem: '',
            especieId,
            diasRuim: fase.evolucaoFase?.diasRuim ?? 2,
            diasMedios: fase.evolucaoFase?.diasMedios ?? 4,
            diasBons: fase.evolucaoFase?.diasBons ?? 6,
            bonus: fase.evolucaoFase?.bonus ?? 0,
            penalidade: fase.evolucaoFase?.penalidade ?? 0,
            aguaMedia: 50,
            luzMedia: 50,
            temperaturaMedia: 25,
            umidadeMedia: 50,
            luzIdeal: fase.necessidadeFase?.luzIdeal || 'MEIA_SOMBRA',
            regasPorSemana: fase.necessidadeFase?.regasPorSemana ?? 2,
            adubacoesPorMes: fase.necessidadeFase?.adubacoesPorMes ?? 1
          };

          this.faseService.criar(faseRequest as any).subscribe({
            next: faseSalva => void registrarFase(fase, faseSalva?.id),
            error: err => {
              console.error('Erro ao salvar fase', err);
              primeiroErro = primeiroErro || err;
              falhas++;
              if (concluidas + falhas === total) {
                this.loading = false;
                this.mostrarAlerta(
                  'Atenção',
                  this.obterMensagemErro(primeiroErro, `${falhas} fase(s) não puderam ser salvas. Tente publicar novamente para continuar.`)
                );
              }
            }
          });
        });
      },
      error: err => {
        console.error('Não foi possível verificar as fases já cadastradas', err);
        this.loading = false;
        this.mostrarAlerta('Erro', this.obterMensagemErro(err, 'Não foi possível carregar as fases da espécie.'));
      }
    });
  }

  private ehErroDeNomeCientificoDuplicado(err: any): boolean {
    return this.normalizarTexto(this.obterMensagemErro(err, '')).includes('ja existe uma especie com este nome cientifico');
  }

  private normalizarTexto(texto: string): string {
    return texto.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  }

resetarFormulario() {
  this.publicado = false;
  this.currentStep = 1;
  this.formSubmitted = false;
  this.especieIdEmCadastro = null;
  this.fasesSalvas.clear();
  this.imagemPreview = ''; // Limpa preview
  this.especie = {
    nomePopular: '',
    nomeCientifico: '',
    classificacao: '',
    descricao: '',
    dificuldadeCultivo: '',
    ambiente: '',
    imagem: '',
    publica: !this.turmaId,
    usuarioId: this.authService.currentUser?.id || 0,
    turmaId: this.turmaId || undefined
  };
  this.fases = [];
}

  irParaExplorarPlantas() {
    if (this.turmaId) {
      this.router.navigate(['/turma-plantas', this.turmaId]);
    } else {
      this.router.navigate(['/explorar-especies']);
    }
  }

  diasBasePadraoPorDificuldade(): number {
    if (this.especie.dificuldadeCultivo === 'Fácil') return 4;
    if (this.especie.dificuldadeCultivo === 'Média') return 6;
    return 8; // Difícil
  }

  // ========== UTILITÁRIOS ==========
  async mostrarAlerta(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

  private obterMensagemErro(err: any, mensagemPadrao: string): string {
    const corpoErro = err?.error;
    const mensagem = typeof corpoErro === 'string'
      ? corpoErro
      : corpoErro?.message
        || corpoErro?.error
        || (corpoErro && typeof corpoErro === 'object'
          ? Object.values(corpoErro).find(valor => typeof valor === 'string')
          : undefined)
        || err?.message;
    return typeof mensagem === 'string' && mensagem.trim() ? mensagem : mensagemPadrao;
  }

  getNomeEtapa(step: number): string {
    return this.stepLabels[step - 1] || '';
  }

  getProgresso(): number {
    return ((this.currentStep - 1) / (this.totalSteps - 1)) * 100;
  }

  getCorDificuldade(dificuldade: string): string {
    const cores: Record<string, string> = {
      'Fácil': '#2D6A4F',
      'Média': '#F5A623',
      'Difícil': '#B71C1C'
    };
    return cores[dificuldade] || '#2D6A4F';
  }

  getBgDificuldade(dificuldade: string): string {
    const cores: Record<string, string> = {
      'Fácil': '#D8F3DC',
      'Média': '#FFF3CD',
      'Difícil': '#FFCDD2'
    };
    return cores[dificuldade] || '#D8F3DC';
  }

  getLabelLuz(valor: string): string {
    if (valor === 'SOMBRA') return 'Sombra';
    if (valor === 'SOL_PLENO') return 'Sol pleno';
    return 'Meia-sombra';
  }
}