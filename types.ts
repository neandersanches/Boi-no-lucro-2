
export enum ScenarioType {
  NOVILHA = 'novilha',
  BOI_MAGRO = 'boi_magro',
  VACA_MAGRA = 'vaca_magra'
}

export interface ScenarioData {
  preco: string;
  peso: string;
  comissao: string;
  frete: string;
  castracao: string;
  gastoDiario: string;
  gmd: string;
  rendimentoCarcaca: string;
  precoVendaArroba: string;
}

export interface Projection {
  dias: number;
  pesoFinal: number;
  arrobasCarneLiquidaTotal: number;
  custoManutencao: number;
  custoPorArrobaProduzida: number;
  custoTotalPeriodo: number;
  receitaTotal: number;
  lucroPrejuizo: number;
  roi: number;
  rentabilidadeMensal: number;
}

export interface AcquisitionResults {
  arrobasBrutas: number;
  precoArrobaBase: number;
  custoTotalAquisicao: number;
  custoPorArrobaAquisicao: number;
  custoPorKgAquisicao: number;
}
