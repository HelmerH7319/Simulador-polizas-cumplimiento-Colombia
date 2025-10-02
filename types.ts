export interface ContractInfo {
  parties: string;
  object: 'obra_civil' | 'prestacion_servicios' | 'suministro' | '';
  value: number;
  duration: number; // Assumed in months
  startDate: string;
  clauses: string;
}

export interface Coverage {
  id: string;
  name: string;
  description: string;
  selected: boolean;
  calculationMode: 'percentage' | 'manual';
  percentage: number;
  insuredValueInput: string;
  validityDays: number;
  premium: number;
  insuredValue: number;
}

export interface QuoteResult {
  subtotal: number;
  expeditionFee: number;
  iva: number;
  total: number;
}