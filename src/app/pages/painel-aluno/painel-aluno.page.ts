import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowForwardOutline, barChartOutline, clipboardOutline, peopleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-painel-aluno',
  templateUrl: './painel-aluno.page.html',
  styleUrls: ['./painel-aluno.page.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule, IonicModule]
})
export class PainelAlunoPage {
  atalhos = [
    {
      titulo: 'Turmas',
      descricao: 'Suas turmas',
      icone: 'people-outline',
      rota: '/turmas'
    },
    {
      titulo: 'Minhas Atividades',
      descricao: 'Atividades escolares',
      icone: 'clipboard-outline',
      rota: '/atividades'
    },
    {
      titulo: 'Relatórios',
      descricao: 'Seu progresso',
      icone: 'bar-chart-outline',
      rota: '/relatorios'
    }
  ];

  constructor() {
    addIcons({ arrowForwardOutline, barChartOutline, clipboardOutline, peopleOutline });
  }
}