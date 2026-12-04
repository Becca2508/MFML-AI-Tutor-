import type { Matrix } from "../types/guide";

export interface SvdResult {
  gram: Matrix;
  u: Matrix;
  sigma: Matrix;
  v: Matrix;
}

export function transpose2(matrix: Matrix): Matrix {
  return [
    [matrix[0][0], matrix[1][0]],
    [matrix[0][1], matrix[1][1]],
  ];
}

export function multiply2(a: Matrix, b: Matrix): Matrix {
  return a.map(row =>
    [0, 1].map(column =>
      row[0] * b[0][column] +
      row[1] * b[1][column]
    )
  );
}

function normalize(vector: number[]): number[] {
  const length = Math.hypot(vector[0], vector[1]);

  if (!Number.isFinite(length) || length === 0) {
    throw new Error(
      "The calculated vector could not be normalized."
    );
  }

  return vector.map(value => value / length);
}

export function calculateSvd2x2(a: Matrix): SvdResult {
  if (
    a.length !== 2 || a.some(row =>
      row.length !== 2 ||
      row.some(value => !Number.isFinite(value) || Math.abs(value) > 100)
    )
  ) {
    throw new Error(
      "Enter a 2 × 2 matrix with finite entries between −100 and 100."
    );
  }

  if (a.every(row => row.every(value => value === 0))) {
    throw new Error(
      "Enter at least one nonzero entry."
    );
  }

  // 2. Calculate AᵀA.
  const gram = multiply2(transpose2(a), a);

  const p = gram[0][0];
  const q = gram[0][1];
  const r = gram[1][1];

  // 3. Solve det(AᵀA − λI) = 0.
  const discriminant = Math.hypot(p - r, 2 * q);
  const lambda1 = (p + r + discriminant) / 2;

  if (!Number.isFinite(lambda1) || lambda1 <= 0) {
    throw new Error("Try values with larger magnitudes");
  }

  const determinantA = a[0][0] * a[1][1] - a[0][1] * a[1][0];

  const sigma1 = Math.sqrt(lambda1);
  const sigma2 = Math.abs(determinantA) / sigma1;

  // 4. Solve (AᵀA − λ₁I)v₁ = 0.
  let v1: number[];

  if (q === 0) {
    v1 = p >= r ? [1, 0] : [0, 1];
  } else {
    const candidate1 = [q, lambda1 - p];
    const candidate2 = [lambda1 - r, q];

    const length1 = Math.hypot(...candidate1);
    const length2 = Math.hypot(...candidate2);
    v1 = normalize(
      length1 >= length2 ? candidate1 : candidate2
    );
  }
  const v2 = [-v1[1], v1[0]];
  const v: Matrix = [
    [v1[0], v2[0]],
    [v1[1], v2[1]],
  ];

  // 6. Calculate u₁ = Av₁ / σ₁.
  const av1 = [
    a[0][0] * v1[0] + a[0][1] * v1[1],
    a[1][0] * v1[0] + a[1][1] * v1[1],
  ];

  const u1 = normalize(
    av1.map(value => value / sigma1)
  );

  let u2: number[];

  const zeroTolerance = 32 * Number.EPSILON * sigma1;

  if (sigma2 > zeroTolerance) {
    // Calculate u₂ = Av₂ / σ₂.
    const candidate = [
      (a[0][0] * v2[0] + a[0][1] * v2[1]) / sigma2,
      (a[1][0] * v2[0] + a[1][1] * v2[1]) / sigma2,
    ];

    // Correct a small loss of orthogonality from rounding.
    const projection =
      candidate[0] * u1[0] +
      candidate[1] * u1[1];

    u2 = normalize([
      candidate[0] - projection * u1[0],
      candidate[1] - projection * u1[1],
    ]);
  } else {
    // For a zero singular value, finidng an orthonormal basis 
    const orientation = determinantA < 0 ? -1 : 1;

    u2 = [
      -orientation * u1[1],
      orientation * u1[0],
    ];
  }

  const u: Matrix = [
    [u1[0], u2[0]],
    [u1[1], u2[1]],
  ];
  
  const sigma: Matrix = [
    [sigma1, 0],
    [0, sigma2],
  ];

  return { gram, u, sigma, v };
}