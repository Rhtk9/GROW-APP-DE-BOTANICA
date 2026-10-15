import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  logOutOutline,
  notificationsOutline,
  personOutline,
  shareSocialOutline
} from 'ionicons/icons';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-mais-opcoes',
  templateUrl: './mais-opcoes.page.html',
  styleUrls: ['./mais-opcoes.page.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule, IonicModule]
})
export class MaisOpcoesPage {
  opcoes = [
    { titulo: 'Perfil', icone: 'person-outline', rota: '/perfil' },
    { titulo: 'Notificações', icone: 'notifications-outline', rota: '/notificacoes' },
    { titulo: 'Compartilhar', icone: 'share-social-outline', rota: '/compartilhar' }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({ logOutOutline, notificationsOutline, personOutline, shareSocialOutline });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}