// src/app/model/fase-planta.model.ts

export class EvolucaoFase {
  id?: number;
  diasRuim: number;
  diasMedios: number;
  diasBons: number;
  bonus: number;
  penalidade: number;

  constructor(
    id?: number,
    diasRuim: number = 0,
    diasMedios: number = 0,
    diasBons: number = 0,
    bonus: number = 0,
    penalidade: number = 0
  ) {
    this.id = id;
    this.diasRuim = diasRuim;
    this.diasMedios = diasMedios;
    this.diasBons = diasBons;
    this.bonus = bonus;
    this.penalidade = penalidade;
  }
}

export class NecessidadeFase {
  id?: number;
  luzIdeal: string;
  regasPorSemana: number;
  adubacoesPorMes: number;

  constructor(
    id?: number,
    luzIdeal: string = 'MEIA_SOMBRA',
    regasPorSemana: number = 2,
    adubacoesPorMes: number = 1
  ) {
    this.id = id;
    this.luzIdeal = luzIdeal;
    this.regasPorSemana = regasPorSemana;
    this.adubacoesPorMes = adubacoesPorMes;
  }
}

export class FasePlanta {
  id?: number;
  nome: string;
  ordem: number;
  diasBase: number;
  xpNecessario: number;
  imagem: string;
  especieId: number;
  evolucaoFase: EvolucaoFase;
  necessidadeFase: NecessidadeFase;
  luzIdeal?: string;
  regasPorSemana?: number;
  adubacoesPorMes?: number;

  constructor(
    id?: number,
    nome: string = '',
    ordem: number = 0,
    diasBase: number = 0,
    xpNecessario: number = 0,
    imagem: string = '',
    especieId: number = 0,
    evolucaoFase: EvolucaoFase = new EvolucaoFase(),
    necessidadeFase: NecessidadeFase = new NecessidadeFase()
  ) {
    this.id = id;
    this.nome = nome;
    this.ordem = ordem;
    this.diasBase = diasBase;
    this.xpNecessario = xpNecessario;
    this.imagem = imagem;
    this.especieId = especieId;
    this.evolucaoFase = evolucaoFase;
    this.necessidadeFase = necessidadeFase;
  }
}