export type VehicleType = 'none' | 'automobile' | 'motorcycle' | 'moped';
export type VehicleEnergy = 'thermal' | 'electric';
export type StatusType = '' | 'success' | 'error' | 'warning';

export const SUPPORTED_TAX_YEAR = 2025;

export interface DeclarationGuideItem {
  section: string;
  amount: number;
  note: string;
}

export interface TaxDraft {
  year: number;
  salaryAmount: number;
  employerReimbursements: number;
  vehicleType: VehicleType;
  vehicleEnergy: VehicleEnergy;
  vehiclePower: number;
  professionalKm: number;
  tollsCost: number;
  parkingCost: number;
  loanInterestCost: number;
  publicTransportCost: number;
  mealCount: number;
  mealCost: number;
  employerMealContribution: number;
  teleworkDays: number;
  teleworkCostPerDay: number;
  equipmentCost: number;
  trainingCost: number;
  phoneInternetCost: number;
  otherCost: number;
  notes: string;
}

export interface TaxSummary {
  year: number;
  breakdown: {
    transport: number;
    mileageScale: number;
    publicTransport: number;
    meals: number;
    telework: number;
    equipment: number;
    training: number;
    phoneInternet: number;
    other: number;
  };
  totals: {
    grossRealExpenses: number;
    employerReimbursements: number;
    deductibleRealExpenses: number;
    standardDeduction: number;
    difference: number;
  };
  recommendation: {
    preferredMethod: string;
    message: string;
  };
  declarationGuide: DeclarationGuideItem[];
  notes: string[];
}

export function createInitialDraft(year = SUPPORTED_TAX_YEAR): TaxDraft {
  return {
    year,
    salaryAmount: 0,
    employerReimbursements: 0,
    vehicleType: 'none',
    vehicleEnergy: 'thermal',
    vehiclePower: 5,
    professionalKm: 0,
    tollsCost: 0,
    parkingCost: 0,
    loanInterestCost: 0,
    publicTransportCost: 0,
    mealCount: 0,
    mealCost: 0,
    employerMealContribution: 0,
    teleworkDays: 0,
    teleworkCostPerDay: 0,
    equipmentCost: 0,
    trainingCost: 0,
    phoneInternetCost: 0,
    otherCost: 0,
    notes: '',
  };
}

export function createEmptySummary(year = SUPPORTED_TAX_YEAR): TaxSummary {
  return {
    year,
    breakdown: {
      transport: 0,
      mileageScale: 0,
      publicTransport: 0,
      meals: 0,
      telework: 0,
      equipment: 0,
      training: 0,
      phoneInternet: 0,
      other: 0,
    },
    totals: {
      grossRealExpenses: 0,
      employerReimbursements: 0,
      deductibleRealExpenses: 0,
      standardDeduction: 0,
      difference: 0,
    },
    recommendation: {
      preferredMethod: 'aucune',
      message: 'Renseignez vos donnees pour comparer frais reels et deduction forfaitaire.',
    },
    declarationGuide: [],
    notes: ['Le bareme kilometrique officiel et les rappels de declaration apparaitront apres calcul.'],
  };
}
