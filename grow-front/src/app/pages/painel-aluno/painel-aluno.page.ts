import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowForwardOutline, barChartOutline, peopleOutline } from 'ionicons/icons';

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
      descricao: 'Suas turmas e plantas',
      icone: 'people-outline',
      rota: '/turmas'
    },
    {
      titulo: 'Relatórios',
      descricao: 'Seu progresso',
      icone: 'bar-chart-outline',
      rota: '/relatorios'
    }
  ];

  constructor() {
    addIcons({ arrowForwardOutline, barChartOutline, peopleOutline });
  }
}