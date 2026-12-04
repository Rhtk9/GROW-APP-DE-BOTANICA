import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline, peopleOutline, leafOutline, chevronDownOutline } from 'ionicons/icons';
import { AcompanhamentoTurmaService, AlunoAcompanhamento, PlantaAcompanhamento } from '../../services/acompanhamento-turma.service';
import { Turma } from '../../model/turma.model';
import { TurmaService } from '../../services/turma.service';
@Component({ selector:'app-acompanhamento-turma', standalone:true, imports:[CommonModule,IonicModule], templateUrl:'./acompanhamento-turma.page.html', styleUrls:['./acompanhamento-turma.page.scss'] })
export class AcompanhamentoTurmaPage implements OnInit {
  turmaId=0; turma:Turma|null=null; alunos:AlunoAcompanhamento[]=[]; carregando=true; erro='';
  constructor(private route:ActivatedRoute, private router:Router, private acompanhamentoService:AcompanhamentoTurmaService, private turmaService:TurmaService) { addIcons({arrowBackOutline,peopleOutline,leafOutline,chevronDownOutline}); }
  ngOnInit():void { this.turmaId=Number(this.route.snapshot.paramMap.get('turmaId')); if(!this.turmaId){this.erro='Turma inválida.';this.carregando=false;return;} this.turmaService.buscarPorId(this.turmaId).subscribe({next:t=>this.turma=t}); this.carregar(); }
  carregar():void { this.carregando=true; this.acompanhamentoService.listar(this.turmaId).subscribe({next:a=>{this.alunos=a||[];this.carregando=false;this.erro='';},error:e=>{console.error(e);this.erro=e?.status===403?'Você não tem permissão para acompanhar esta turma.':'Não foi possível carregar os alunos desta turma.';this.carregando=false;}}); }
  voltar():void { this.router.navigate(['/turma-plantas',this.turmaId]); }
  quantidadePlantas(a:AlunoAcompanhamento):number{return a.plantas?.length||0;}
  trackAluno(_:number,a:AlunoAcompanhamento):number{return a.alunoId;}
  trackPlanta(_:number,p:PlantaAcompanhamento):number{return p.planta.id;}
  formatarData(data?:string):string {if(!data)return 'Sem registro';const d=new Date(data);return Number.isNaN(d.getTime())?data:d.toLocaleString('pt-BR');}
}
