import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../core/services/api.service';
import { PlantaUsuario, PlantaUsuarioRequest } from '../model/planta-usuario.model';

export interface InspecaoPlantaResponse {
  plantaId: number;
  saude: number;
  pragaEncontrada: boolean;
  pragaNome: string | null;
  sintomas: string | null;
  mensagem: string;
  podeTratar: boolean;
  tratamentoAplicado: boolean;
  inspecionadoEm: string;
}

@Injectable({ providedIn: 'root' })
export class PlantaUsuarioService extends ApiService {

  listarTodas(): Observable<PlantaUsuario[]> {
    return this.get<PlantaUsuario[]>('plantas-usuario');
  }

  listarPorUsuario(usuarioId: number): Observable<PlantaUsuario[]> {
    return this.get<PlantaUsuario[]>(`plantas-usuario/usuario/${usuarioId}`);
  }

  buscarPorId(id: number): Observable<PlantaUsuario> {
    return this.get<PlantaUsuario>(`plantas-usuario/${id}`);
  }

  criar(planta: PlantaUsuarioRequest): Observable<PlantaUsuario> {
    return this.post<PlantaUsuario>('plantas-usuario', planta);
  }

  alterarPosicao(id: number, posicao: string): Observable<PlantaUsuario> {
    return this.patch<PlantaUsuario>(
      'plantas-usuario',
      `${id}/posicao?posicao=${posicao}`,
      {}
    );
  }

  atualizar(id: number, planta: PlantaUsuario): Observable<PlantaUsuario> {
    return this.put<PlantaUsuario>('plantas-usuario', id, planta);
  }

  atualizarStatus(id: number, felicidade?: number, saude?: number): Observable<PlantaUsuario> {
    const params: any = {};
    if (felicidade !== undefined) params.felicidade = felicidade;
    if (saude !== undefined) params.saude = saude;
    return this.patch<PlantaUsuario>('plantas-usuario', id, params);
  }

  excluir(id: number): Observable<void> {
    return this.delete<void>('plantas-usuario', id);
  }

regar(id: number): Observable<PlantaUsuario> {
    return this.post<PlantaUsuario>(`plantas-usuario/${id}/regar`, {});
  }

replantar(id: number): Observable<PlantaUsuario> {
  return this.post<PlantaUsuario>(`plantas-usuario/${id}/replantar`, {});
}

observar(id: number): Observable<InspecaoPlantaResponse> {
  return this.post<InspecaoPlantaResponse>(`plantas-usuario/${id}/observar`, {});
}

tratarPraga(id: number): Observable<PlantaUsuario> {
  return this.post<PlantaUsuario>(`plantas-usuario/${id}/tratar-praga`, {});
}

  adubar(id: number): Observable<PlantaUsuario> {
    return this.post<PlantaUsuario>(`plantas-usuario/${id}/adubar`, {});
  }

  mover(id: number, posicao: string): Observable<PlantaUsuario> {
    return this.post<PlantaUsuario>(
      `plantas-usuario/${id}/mover?posicao=${posicao}`,
      {}
    );
  }
}