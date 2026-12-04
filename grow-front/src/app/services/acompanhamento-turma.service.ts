import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../core/services/api.service';
import { PlantaUsuario } from '../model/planta-usuario.model';

export interface RegistroAcompanhamento {
  id: number;
  dataRegistro: string;
  tipoAcao?: string;
  xpRecebido: number;
  observacao?: string;
}

export interface PlantaAcompanhamento {
  planta: PlantaUsuario;
  registros: RegistroAcompanhamento[];
}

export interface AlunoAcompanhamento {
  alunoId: number;
  alunoNome: string;
  alunoImagem?: string;
  plantas: PlantaAcompanhamento[];
}

@Injectable({ providedIn: 'root' })
export class AcompanhamentoTurmaService extends ApiService {
  listar(turmaId: number): Observable<AlunoAcompanhamento[]> {
    return this.get<AlunoAcompanhamento[]>(`turmas/${turmaId}/acompanhamento`);
  }
}
