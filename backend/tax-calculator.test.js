const test = require("node:test");
const assert = require("node:assert/strict");

const { buildSummary, parsePayload } = require("./tax-calculator");

test("parsePayload rejects unsupported tax year", () => {
  assert.throws(
    () => parsePayload({ year: 2026, vehicleType: "none", vehicleEnergy: "thermal" }),
    /Seuls les revenus 2025/
  );
});

test("parsePayload rejects negative values", () => {
  assert.throws(
    () => parsePayload({ year: 2025, vehicleType: "none", vehicleEnergy: "thermal", tollsCost: -1 }),
    /tollsCost/
  );
});

test("buildSummary recommends frais reels when deductible amount is higher", () => {
  const summary = buildSummary(
    parsePayload({
      year: 2025,
      salaryAmount: 40000,
      employerReimbursements: 500,
      vehicleType: "automobile",
      vehicleEnergy: "electric",
      vehiclePower: 5,
      professionalKm: 7000,
      tollsCost: 100,
      parkingCost: 50,
      loanInterestCost: 20,
      publicTransportCost: 0,
      mealCount: 100,
      mealCost: 13,
      employerMealContribution: 4,
      teleworkDays: 40,
      teleworkCostPerDay: 2.6,
      equipmentCost: 200,
      trainingCost: 100,
      phoneInternetCost: 120,
      otherCost: 80,
      notes: "Distance justifiee",
    })
  );

  assert.equal(summary.recommendation.preferredMethod, "frais reels");
  assert.equal(summary.totals.deductibleRealExpenses, 5301.8);
  assert.equal(summary.breakdown.mileageScale, 4672.8);
});
