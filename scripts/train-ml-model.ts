import * as fs from "fs";
import * as path from "path";

// Features mapping (indices for the weight array)
// 1. tenure (months)
// 2. usage_frequency (days/month)
// 3. monthly_charges ($$)
// 4. total_charges ($$)
// 5. contract_type (0=Month, 1=1Yr, 2=2Yr)
// 6. payment_method (0=Elec Check, 1=Mail, 2=Transfer, 3=Card)
// 7. support_calls (count)

const FEATURE_MAP = [
  "tenure",
  "usage_frequency",
  "monthly_charges",
  "total_charges",
  "contract_type",
  "payment_method",
  "support_calls"
];

const NUM_FEATURES = FEATURE_MAP.length;

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

function generateMockData(numRows: number) {
  const X: number[][] = [];
  const y: number[] = [];

  for (let i = 0; i < numRows; i++) {
    // Determine class randomly, then bias features strongly based on class reality
    const target = Math.random() > 0.5 ? 1 : 0; // 1 = Churn, 0 = Retain

    let tenure: number;
    let usage_frequency: number;
    let monthly_charges: number;
    let contract_type: number;
    let payment_method: number;
    let support_calls: number;

    if (target === 1) { // CHURNED (Risky)
      // Low tenure -> High chance of exit
      tenure = Math.floor(Math.random() * 12) + 1; // 1 to 12 months
      // Decreasing usage -> Customer may leave
      usage_frequency = Math.floor(Math.random() * 10) + 1; // 1 to 10 days/mo
      // High cost
      monthly_charges = Math.floor(Math.random() * 60) + 60; // $60 to $120
      // Month-to-month -> High churn
      contract_type = Math.random() > 0.2 ? 0 : 1; // 80% Month-to-month
      // Payment behavior delays/electronic checks
      payment_method = Math.random() > 0.5 ? 0 : 1; // E-check or Mailed
      // More complaints -> Higher probability
      support_calls = Math.floor(Math.random() * 5) + 3; // 3 to 7 calls
    } else { // RETAINED (Loyal)
      tenure = Math.floor(Math.random() * 60) + 12; // 12 to 72 months
      usage_frequency = Math.floor(Math.random() * 15) + 15; // 15 to 30 days/mo
      monthly_charges = Math.floor(Math.random() * 90) + 15; // $15 to $105
      contract_type = Math.random() > 0.6 ? 2 : 1; // 1 or 2 Year mostly
      payment_method = Math.floor(Math.random() * 4); // Any
      support_calls = Math.floor(Math.random() * 2); // 0 to 1 calls
    }

    const total_charges = tenure * monthly_charges;

    // Feature array (standardized roughly to 0..1 to help Model Gradient Descent)
    const row = [
      tenure / 72.0,                  // max roughly 72
      usage_frequency / 30.0,         // max 30
      monthly_charges / 150.0,        // max 150
      total_charges / 10000.0,        // max roughly 10000
      contract_type / 2.0,            // max 2
      payment_method / 3.0,           // max 3
      support_calls / 10.0            // max 10
    ];

    X.push(row);
    y.push(target);
  }

  return { X, y };
}

function trainLogisticRegression(X: number[][], y: number[], epochs = 5000, lr = 1.0) {
  const W = new Array(NUM_FEATURES).fill(0).map(() => (Math.random() - 0.5) * 0.1);
  let b = 0;
  const m = X.length;

  for (let epoch = 0; epoch < epochs; epoch++) {
    const dW = new Array(NUM_FEATURES).fill(0);
    let db = 0;
    let cost = 0;

    for (let i = 0; i < m; i++) {
        let z = b;
        for (let j = 0; j < NUM_FEATURES; j++) {
            z += W[j] * X[i][j];
        }
        
        const A = sigmoid(z);
        cost += -(y[i] * Math.log(A + 1e-8) + (1 - y[i]) * Math.log(1 - A + 1e-8));

        const dz = A - y[i];
        for (let j = 0; j < NUM_FEATURES; j++) {
            dW[j] += X[i][j] * dz;
        }
        db += dz;
    }

    for (let j = 0; j < NUM_FEATURES; j++) {
        W[j] -= lr * (dW[j] / m);
    }
    b -= lr * (db / m);

    if (epoch % 500 === 0) {
        console.log(`Epoch ${epoch} | Cost: ${(cost / m).toFixed(4)}`);
    }
  }

  let correct = 0;
  for (let i = 0; i < m; i++) {
    let z = b;
    for (let j = 0; j < NUM_FEATURES; j++) {
        z += W[j] * X[i][j];
    }
    const prediction = sigmoid(z) > 0.5 ? 1 : 0;
    if (prediction === y[i]) correct++;
  }
  
  console.log(`Final Training Accuracy: ${((correct / m) * 100).toFixed(2)}%`);
  return { W, b };
}

async function run() {
  console.log("Generating 5000 Interview-Ready synthetic customer records...");
  const { X, y } = generateMockData(5000);

  console.log("Training Custom TypeScript Logistic Regression Model...");
  const model = trainLogisticRegression(X, y, 3000, 2.0);

  const modelOutput = {
    features: FEATURE_MAP,
    weights: model.W,
    bias: model.b
  };

  const outputPath = path.join(process.cwd(), "lib", "ml-weights.json");
  fs.writeFileSync(outputPath, JSON.stringify(modelOutput, null, 2));
  
  console.log(`\n✅ Interview ML Model trained successfully!`);
  console.log(`🔍 Model Weights & Bias exported to: lib/ml-weights.json`);
}

run();
