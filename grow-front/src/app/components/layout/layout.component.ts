// src/app/components/layout/layout.component.ts
import { Component, OnDestroy } from '@angular/core';
import { ActionSheetController, IonicModule } from '@ionic/angular';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import {
  appsOutline,
  flowerOutline,
  homeOutline,
  leafOutline,
  menuOutline,
  peopleCircleOutline,
  schoolOutline,
  arrowBackOutline
} from 'ionicons/icons';
import { MenuPage } from '../../pages/menu/menu.page';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
  standalone: true,
  imports: [IonicModule, RouterLink, MenuPage]
})
export class LayoutComponent implements OnDestroy {
  tituloPagina = 'GROW';
  private urlAtual = '';
  private urlAnterior = '';
  private navegacao?: Subscription;
  constructor(
    private actionSheetController: ActionSheetController,
    private router: Router
  ) {
    addIcons({
      appsOutline,
      flowerOutline,
      homeOutline,
      leafOutline,
      menuOutline,
      peopleCircleOutline,
      schoolOutline,
      arrowBackOutline
    });
    this.urlAtual = this.router.url;
    this.atualizarTitulo(this.urlAtual);
    this.navegacao = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const novaUrl = event.urlAfterRedirects;
        if (novaUrl !== this.urlAtual) {
          this.urlAnterior = this.urlAtual;
          this.urlAtual = novaUrl;
        }
        this.atualizarTitulo(novaUrl);
      });
  }

  private atualizarTitulo(url: string): void {
    const caminho = url.split('?')[0];
    const titulos: Record<string, string> = {
      '/home': 'Início',
      '/painel-aluno': 'Painel do Aluno',
      '/painel-professor': 'Painel do Professor',
      '/minhas-plantas': 'Minhas Plantas',
      '/explorar-especies': 'Explorar Plantas',
      '/cadastrar-especie': 'Cadastrar Planta',
      '/turmas': 'Turmas',
      '/mais-opcoes': 'Mais Opções',
      '/notificacoes': 'Notificações',
      '/perfil': 'Meu Perfil',
      '/conteudos': 'Conteúdos',
      '/relatorios': 'Relatórios',
      '/responsavel': 'Painel do Responsável'
    };
    if (caminho.startsWith('/turma-plantas/')) this.tituloPagina = 'Plantas da turma';
    else if (caminho.startsWith('/acompanhamento-turma/')) this.tituloPagina = 'Acompanhamento dos alunos';
    else if (caminho.startsWith('/cuidados-planta/')) this.tituloPagina = 'Cuidados da planta';
    else if (caminho.startsWith('/atividades')) this.tituloPagina = 'Atividades';
    else this.tituloPagina = titulos[caminho] || 'GROW';
  }

  voltar(): void {
    if (this.urlAnterior && this.urlAnterior !== '/login' && this.urlAnterior !== this.urlAtual) {
      void this.router.navigateByUrl(this.urlAnterior);
    } else {
      void this.router.navigateByUrl('/home');
    }
  }

  ngOnDestroy(): void {
    this.navegacao?.unsubscribe();
  }

  isTabSelected(route: string): boolean {
    return this.router.isActive(this.router.createUrlTree([route]), {
      paths: 'exact',
      queryParams: 'ignored',
      fragment: 'ignored',
      matrixParams: 'ignored'
    });
  }

  isPainelSelected(): boolean {
    return ['/painel-aluno', '/painel-professor', '/painel-responsavel']
      .some(route => this.isTabSelected(route));
  }

  async abrirPaineis(): Promise<void> {
    const actionSheet = await this.actionSheetController.create({
      header: 'Painéis',
      buttons: [
        {
          text: 'Painel Aluno',
          icon: 'apps-outline',
          handler: () => { void this.router.navigateByUrl('/painel-aluno'); }
        },
        {
          text: 'Painel Professor',
          icon: 'school-outline',
          handler: () => { void this.router.navigateByUrl('/painel-professor'); }
        },
        {
          text: 'Painel Responsável',
          icon: 'people-circle-outline',
          handler: () => { void this.router.navigateByUrl('/painel-responsavel'); }
        },
        { text: 'Cancelar', role: 'cancel' }
      ]
    });

    await actionSheet.present();
  }
}