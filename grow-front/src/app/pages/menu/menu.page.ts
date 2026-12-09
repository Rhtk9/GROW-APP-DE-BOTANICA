
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import {
  IonItem,
  IonLabel,
  IonIcon
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';

import {
  homeOutline,
  leafOutline,
  flowerOutline,
  peopleOutline,
  gridOutline,
  ellipsisHorizontalOutline,
  schoolOutline,
  peopleCircleOutline,
  logOutOutline,
  addCircleOutline,
  logInOutline
} from 'ionicons/icons';

import { AuthService } from '../../core/services/auth.service';
import { Usuario } from '../../model/usuario.model';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonLabel,
    IonItem,
    RouterModule,
    CommonModule
  ]
})
export class MenuPage implements OnInit {

  usuario: Usuario | null = null;
  nomeUsuario = 'Usuário';
  emailUsuario = '';
  imagemUsuario = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({
      homeOutline,
      leafOutline,
      flowerOutline,
      peopleOutline,
      gridOutline,
      ellipsisHorizontalOutline,
      schoolOutline,
      peopleCircleOutline,
      logOutOutline,
      addCircleOutline,
      logInOutline
    });
  }

  ngOnInit() {
    this.carregarUsuario();
  }

  ionViewWillEnter() {
    this.carregarUsuario();
  }

  carregarUsuario() {
    this.usuario = this.authService.currentUser;

    if (this.usuario) {
      this.nomeUsuario = this.usuario.nome || 'Usuário';
      this.emailUsuario = this.usuario.email || '';
      this.imagemUsuario = this.usuario.imagem || '';
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
