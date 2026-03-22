const VEHICLE_TYPES = new Set(["none", "automobile", "motorcycle", "moped"]);
const ENERGY_TYPES = new Set(["thermal", "electric"]);

const TAX_RULES = {
  2025: {
    mealHomeValue: 5.45,
    standardDeductionMin: 509,
    standardDeductionMax: 14555,
  },
};

function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

function getTaxRules(year) {
  const rules = TAX_RULES[year];
  if (!rules) {
    throw new Error("L'annee demandee n'est pas prise en charge. Seuls les revenus 2025 sont actuellement disponibles.");
  }

  return rules;
}

function parseNonNegativeNumber(payload, key) {
  const value = Number(payload[key] ?? 0);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Le champ ${key} doit etre un nombre positif ou nul.`);
  }

  return value;
}

function parseIntegerRange(payload, key, min, max) {
  const value = Number(payload[key]);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`Le champ ${key} doit etre un entier entre ${min} et ${max}.`);
  }

  return value;
}

function parseVehicleType(payload) {
  const value = String(payload.vehicleType || "none");
  if (!VEHICLE_TYPES.has(value)) {
    throw new Error("Le type de vehicule est invalide.");
  }

  return value;
}

function parseEnergyType(payload) {
  const value = String(payload.vehicleEnergy || "thermal");
  if (!ENERGY_TYPES.has(value)) {
    throw new Error("Le type d'energie est invalide.");
  }

  return value;
}

function parsePayload(payload) {
  const year = parseIntegerRange(payload, "year", 2025, 2100);
  getTaxRules(year);

  const vehicleType = parseVehicleType(payload);
  const vehicleEnergy = parseEnergyType(payload);
  const vehiclePower = vehicleType === "moped" || vehicleType === "none"
    ? 0
    : parseIntegerRange(payload, "vehiclePower", 1, 12);

  return {
    year,
    salaryAmount: parseNonNegativeNumber(payload, "salaryAmount"),
    employerReimbursements: parseNonNegativeNumber(payload, "employerReimbursements"),
    vehicleType,
    vehicleEnergy,
    vehiclePower,
    professionalKm: parseNonNegativeNumber(payload, "professionalKm"),
    tollsCost: parseNonNegativeNumber(payload, "tollsCost"),
    parkingCost: parseNonNegativeNumber(payload, "parkingCost"),
    loanInterestCost: parseNonNegativeNumber(payload, "loanInterestCost"),
    publicTransportCost: parseNonNegativeNumber(payload, "publicTransportCost"),
    mealCount: parseNonNegativeNumber(payload, "mealCount"),
    mealCost: parseNonNegativeNumber(payload, "mealCost"),
    employerMealContribution: parseNonNegativeNumber(payload, "employerMealContribution"),
    teleworkDays: parseNonNegativeNumber(payload, "teleworkDays"),
    teleworkCostPerDay: parseNonNegativeNumber(payload, "teleworkCostPerDay"),
    equipmentCost: parseNonNegativeNumber(payload, "equipmentCost"),
    trainingCost: parseNonNegativeNumber(payload, "trainingCost"),
    phoneInternetCost: parseNonNegativeNumber(payload, "phoneInternetCost"),
    otherCost: parseNonNegativeNumber(payload, "otherCost"),
    notes: typeof payload.notes === "string" ? payload.notes.trim() : "",
  };
}

function calculateAutomobileScale(km, power) {
  if (km <= 5000) {
    const rates = { 3: 0.529, 4: 0.606, 5: 0.636, 6: 0.665, 7: 0.697 };
    return km * rates[Math.min(Math.max(power, 3), 7)];
  }

  if (km <= 20000) {
    const formulas = {
      3: { rate: 0.316, constant: 1065 },
      4: { rate: 0.34, constant: 1330 },
      5: { rate: 0.357, constant: 1395 },
      6: { rate: 0.374, constant: 1457 },
      7: { rate: 0.394, constant: 1515 },
    };
    const selected = formulas[Math.min(Math.max(power, 3), 7)];
    return km * selected.rate + selected.constant;
  }

  const rates = { 3: 0.37, 4: 0.407, 5: 0.427, 6: 0.447, 7: 0.47 };
  return km * rates[Math.min(Math.max(power, 3), 7)];
}

function calculateMotorcycleScale(km, power) {
  if (km <= 3000) {
    if (power <= 2) {
      return km * 0.395;
    }
    if (power <= 5) {
      return km * 0.468;
    }
    return km * 0.606;
  }

  if (km <= 6000) {
    if (power <= 2) {
      return km * 0.099 + 891;
    }
    if (power <= 5) {
      return km * 0.082 + 1158;
    }
    return km * 0.079 + 1583;
  }

  if (power <= 2) {
    return km * 0.248;
  }
  if (power <= 5) {
    return km * 0.275;
  }
  return km * 0.343;
}

function calculateMopedScale(km) {
  if (km <= 3000) {
    return km * 0.315;
  }

  if (km <= 6000) {
    return km * 0.079 + 711;
  }

  return km * 0.198;
}

function vehiclePowerLabel(type, power) {
  if (type === "moped" || type === "none") {
    return "non applicable";
  }

  return `${power} CV`;
}

function vehicleTypeLabel(type) {
  const labels = {
    none: "Aucun vehicule personnel",
    automobile: "Automobile",
    motorcycle: "Deux-roues > 50 cm3",
    moped: "Cyclomoteur <= 50 cm3",
  };

  return labels[type];
}

function calculateMileageScale(data) {
  if (data.vehicleType === "none" || data.professionalKm === 0) {
    return {
      amount: 0,
      label: vehicleTypeLabel(data.vehicleType),
      powerLabel: vehiclePowerLabel(data.vehicleType, data.vehiclePower),
      extraRateLabel: data.vehicleEnergy === "electric" ? "+20 % electrique" : "bareme standard",
    };
  }

  let baseAmount = 0;
  if (data.vehicleType === "automobile") {
    baseAmount = calculateAutomobileScale(data.professionalKm, data.vehiclePower);
  } else if (data.vehicleType === "motorcycle") {
    baseAmount = calculateMotorcycleScale(data.professionalKm, data.vehiclePower);
  } else {
    baseAmount = calculateMopedScale(data.professionalKm);
  }

  const multiplier = data.vehicleEnergy === "electric" ? 1.2 : 1;
  return {
    amount: roundCurrency(baseAmount * multiplier),
    label: vehicleTypeLabel(data.vehicleType),
    powerLabel: vehiclePowerLabel(data.vehicleType, data.vehiclePower),
    extraRateLabel: data.vehicleEnergy === "electric" ? "+20 % electrique" : "bareme standard",
  };
}

function calculateMealDeduction(data, rules) {
  if (data.mealCount === 0 || data.mealCost === 0) {
    return {
      amount: 0,
      deductiblePerMeal: 0,
    };
  }

  const deductiblePerMeal = Math.max(
    data.mealCost - rules.mealHomeValue - data.employerMealContribution,
    0
  );

  return {
    amount: roundCurrency(deductiblePerMeal * data.mealCount),
    deductiblePerMeal: roundCurrency(deductiblePerMeal),
  };
}

function calculateStandardDeduction(salaryAmount, rules) {
  if (salaryAmount <= 0) {
    return 0;
  }

  const raw = salaryAmount * 0.1;
  return roundCurrency(
    Math.min(rules.standardDeductionMax, Math.max(rules.standardDeductionMin, raw))
  );
}

function buildDeclarationGuide(breakdown) {
  const guide = [];
  const guideItems = [
    {
      key: "transport",
      label: "Transport domicile-travail et deplacements professionnels",
      note: "Conservez kilometrage, justificatifs de peage, parking et eventuels interets d'emprunt proratises.",
    },
    {
      key: "publicTransport",
      label: "Abonnements de transport en commun",
      note: "Gardez les abonnements annuels ou mensuels et la part restant a votre charge.",
    },
    {
      key: "meals",
      label: "Frais supplementaires de repas",
      note: "Conservez tickets, justificatifs et la part financee par l'employeur ou les titres-restaurant.",
    },
    {
      key: "telework",
      label: "Teletravail",
      note: "Conservez les justificatifs des frais engages et rapprochez-les des jours de teletravail.",
    },
    {
      key: "equipment",
      label: "Materiel et fournitures",
      note: "Factures d'equipement, fournitures et consommables lies a l'activite.",
    },
    {
      key: "training",
      label: "Formation et documentation",
      note: "Factures de formation, livres, abonnements professionnels et documentation.",
    },
    {
      key: "phoneInternet",
      label: "Telephone et internet",
      note: "Conservez les factures et justifiez la quote-part professionnelle retenue.",
    },
    {
      key: "other",
      label: "Autres frais",
      note: "Gardez une liste explicite des frais restant a documenter.",
    },
  ];

  for (const item of guideItems) {
    if (breakdown[item.key] > 0) {
      guide.push({
        section: item.label,
        amount: breakdown[item.key],
        note: item.note,
      });
    }
  }

  return guide;
}

function buildSummary(data) {
  const rules = getTaxRules(data.year);
  const mileage = calculateMileageScale(data);
  const meals = calculateMealDeduction(data, rules);

  const breakdown = {
    transport: roundCurrency(
      mileage.amount + data.tollsCost + data.parkingCost + data.loanInterestCost
    ),
    mileageScale: mileage.amount,
    tolls: roundCurrency(data.tollsCost),
    parking: roundCurrency(data.parkingCost),
    loanInterest: roundCurrency(data.loanInterestCost),
    publicTransport: roundCurrency(data.publicTransportCost),
    meals: meals.amount,
    telework: roundCurrency(data.teleworkDays * data.teleworkCostPerDay),
    equipment: roundCurrency(data.equipmentCost),
    training: roundCurrency(data.trainingCost),
    phoneInternet: roundCurrency(data.phoneInternetCost),
    other: roundCurrency(data.otherCost),
  };

  const grossRealExpenses = roundCurrency(
    breakdown.transport +
      breakdown.publicTransport +
      breakdown.meals +
      breakdown.telework +
      breakdown.equipment +
      breakdown.training +
      breakdown.phoneInternet +
      breakdown.other
  );

  const deductibleRealExpenses = roundCurrency(
    Math.max(grossRealExpenses - data.employerReimbursements, 0)
  );

  const standardDeduction = calculateStandardDeduction(data.salaryAmount, rules);
  const difference = roundCurrency(deductibleRealExpenses - standardDeduction);
  const preferredMethod =
    difference > 0
      ? "frais reels"
      : difference < 0
        ? "deduction forfaitaire de 10 %"
        : "equivalent";

  const notes = [
    "Le bareme kilometrique applique ici suit l'aide du simulateur IR 2026 pour les revenus 2025.",
    "Les peages, frais de parking et interets d'emprunt proratises peuvent s'ajouter au bareme kilometrique.",
    "Si vous optez pour les frais reels, reintegrez vos remboursements et allocations pour frais d'emploi dans les cases 1AJ a 1DJ.",
  ];

  if (data.professionalKm > 0 && data.vehicleType !== "none") {
    notes.push(
      `Bareme utilise : ${mileage.label}, ${mileage.powerLabel}, ${mileage.extraRateLabel}, ${data.professionalKm} km.`
    );
  }

  if (data.mealCount > 0) {
    notes.push(
      `Repas : deduction calculee sur une valeur foyer de ${rules.mealHomeValue} EUR par repas en 2025.`
    );
  }

  if (data.notes) {
    notes.push(`Notes personnelles : ${data.notes}`);
  }

  return {
    year: data.year,
    breakdown,
    totals: {
      grossRealExpenses,
      employerReimbursements: roundCurrency(data.employerReimbursements),
      deductibleRealExpenses,
      standardDeduction,
      difference,
    },
    recommendation: {
      preferredMethod,
      message:
        preferredMethod === "frais reels"
          ? "Les frais reels paraissent plus favorables que la deduction forfaitaire de 10 %."
          : preferredMethod === "deduction forfaitaire de 10 %"
            ? "La deduction forfaitaire de 10 % parait plus favorable avec les donnees saisies."
            : "Les deux methodes aboutissent au meme montant estime avec les donnees saisies.",
    },
    metadata: {
      vehicle: mileage,
      mealDeductionPerMeal: meals.deductiblePerMeal,
      mealHomeValue: rules.mealHomeValue,
      standardDeductionMin: rules.standardDeductionMin,
      standardDeductionMax: rules.standardDeductionMax,
    },
    declarationGuide: buildDeclarationGuide(breakdown),
    notes,
  };
}

module.exports = {
  TAX_RULES,
  buildSummary,
  parsePayload,
};
