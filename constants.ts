import type { Coverage } from './types';

export const SMMLV_VALUE = 1300000; // Salario Mínimo Mensual Legal Vigente 2024

export const INITIAL_COVERAGES: Coverage[] = [
  { id: 'seriedad_oferta', name: 'Seriedad de la oferta', description: 'Garantiza el mantenimiento de la oferta y la firma del contrato.', selected: false, calculationMode: 'percentage', percentage: 10, insuredValueInput: '', validityDays: 90, premium: 0, insuredValue: 0 },
  { id: 'cumplimiento', name: 'Cumplimiento del contrato', description: 'Cubre los perjuicios por incumplimiento de las obligaciones contractuales.', selected: false, calculationMode: 'percentage', percentage: 20, insuredValueInput: '', validityDays: 365, premium: 0, insuredValue: 0 },
  { id: 'anticipo', name: 'Buen manejo y correcta inversión del anticipo', description: 'Garantiza que el anticipo se use para los fines del contrato.', selected: false, calculationMode: 'percentage', percentage: 100, insuredValueInput: '', validityDays: 180, premium: 0, insuredValue: 0 },
  { id: 'salarios', name: 'Pago de salarios y prestaciones sociales', description: 'Cubre el pago de salarios y prestaciones del personal de la obra.', selected: false, calculationMode: 'percentage', percentage: 5, insuredValueInput: '', validityDays: 365, premium: 0, insuredValue: 0 },
  { id: 'estabilidad', name: 'Estabilidad de obra', description: 'Cubre los daños en la obra por defectos de construcción.', selected: false, calculationMode: 'percentage', percentage: 20, insuredValueInput: '', validityDays: 1825, premium: 0, insuredValue: 0 }, // 5 years
  { id: 'calidad_servicio', name: 'Calidad del servicio', description: 'Garantiza la calidad de los servicios prestados según el contrato.', selected: false, calculationMode: 'percentage', percentage: 20, insuredValueInput: '', validityDays: 365, premium: 0, insuredValue: 0 },
  { id: 'calidad_bienes', name: 'Calidad de los elementos o bienes', description: 'Asegura que los bienes suministrados cumplen con la calidad pactada.', selected: false, calculationMode: 'percentage', percentage: 20, insuredValueInput: '', validityDays: 365, premium: 0, insuredValue: 0 },
  { id: 'funcionamiento', name: 'Calidad y correcto funcionamiento', description: 'Cubre el correcto funcionamiento de equipos o sistemas instalados.', selected: false, calculationMode: 'percentage', percentage: 20, insuredValueInput: '', validityDays: 365, premium: 0, insuredValue: 0 },
  { id: 'rc_extracontractual', name: 'Responsabilidad civil extracontractual', description: 'Cubre daños a terceros causados durante la ejecución del contrato.', selected: false, calculationMode: 'percentage', percentage: 5, insuredValueInput: '', validityDays: 365, premium: 0, insuredValue: 0 },
];

export const BASE_RATE = 0.002; // 0.20%
export const SERIEDAD_OFERTA_RATE = 0.001; // 0.10%
export const EXPEDITION_FEE = 15000;
export const IVA_RATE = 0.19; // 19%