const test = require("node:test");
const assert = require("node:assert/strict");

const { createServer } = require("./create-server");

async function withServer(run) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();

  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
}

test("GET /hello returns the backend greeting", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/hello`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { message: "Hello from backend" });
  });
});

test("POST /api/frais-reels returns a tax summary", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/frais-reels`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        year: 2025,
        salaryAmount: 3000,
        employerReimbursements: 0,
        vehicleType: "none",
        vehicleEnergy: "thermal",
        vehiclePower: 1,
        professionalKm: 0,
        tollsCost: 0,
        parkingCost: 0,
        loanInterestCost: 0,
        publicTransportCost: 120,
        mealCount: 0,
        mealCost: 0,
        employerMealContribution: 0,
        teleworkDays: 0,
        teleworkCostPerDay: 0,
        equipmentCost: 0,
        trainingCost: 0,
        phoneInternetCost: 0,
        otherCost: 0,
        notes: "",
      }),
    });

    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.equal(payload.totals.standardDeduction, 509);
    assert.equal(payload.breakdown.publicTransport, 120);
    assert.equal(payload.recommendation.preferredMethod, "deduction forfaitaire de 10 %");
  });
});
