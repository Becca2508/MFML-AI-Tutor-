import type { Matrix } from "../types/guide";
import type { ChallengeProblem } from "../practice/types";

import { svdPractice } from "./mfmlPracticeSet";

import {
  calculateSvd2x2,
  multiply2,
  transpose2,
} from "../utils/svd2x2";

function formatNumber(value: number): string {
  return Number(value.toPrecision(8)).toString();
}

function formatMatrix(matrix: Matrix): string {
  return matrix.map(row =>`[${row.map(formatNumber).join("  ")}]`).join("\n");
}

export function createSvdChallenge(
  matrix: Matrix
): ChallengeProblem {
  // Find the existing full-SVD challenge.
  const base = svdPractice.challenge.find(challenge => challenge.id === "svd-full-challenge");

  const gramTemplate = base?.checkpoints?.find(checkpoint => checkpoint.id === "full-gram");

  const valueTemplate = base?.checkpoints?.find(checkpoint => checkpoint.id === "full-value");

  if (!base || !gramTemplate || !valueTemplate) {
    throw new Error(
      "The base SVD challenge or its checkpoint templates are missing."
    );
  }

  // Calculating the results for the input matrix by the user
  const { gram, u, sigma, v } = calculateSvd2x2(matrix);
  const sigma1 = sigma[0][0];
  const sigma2 = sigma[1][1];

  const reconstructed = multiply2(multiply2(u, sigma), transpose2(v));

  return {
    ...base,

    id: "custom-svd",

    prompt:
      "Find an SVD of your matrix. Submit U, Σ, and V, " + "with singular values in descending order. " +
      "Verify that A = UΣVᵀ.",

    finalAnswer: {
      kind: "svd",
      matrix,
      tolerance: 0.005,
    },

    hints: [
      base.hints[0],
      "Take nonnegative square roots of the eigenvalues. " +
      "For σᵢ > 0, calculate uᵢ = Avᵢ/σᵢ. " +
      "For a zero singular value, complete an orthonormal basis.",
    ],

    checkpoints: [
      {
        ...gramTemplate,
        id: "custom-gram",
        question: {
          ...gramTemplate.question,
          id: "custom-gram-question",
          answer: gram[0][1],
          tolerance: Math.max( 0.001,Math.abs(gram[0][1]) * 0.001),
          explanation:
            "The top-right entry is the dot product " +"of the two columns of your matrix.",
        },
      },
      {
        ...valueTemplate,
        id: "custom-value",
        question: {
          ...valueTemplate.question,
          id: "custom-value-question",
          answer: sigma1,
          tolerance: Math.max(0.001, sigma1 * 0.001),
          explanation:
            "The first diagonal entry of Σ is the " + "nonnegative square root of the largest " + "eigenvalue of AᵀA.",
        },
      },
    ],
    solution:
      "1. Calculate AᵀA:\n" +
      `${formatMatrix(gram)}\n\n` +

      "2. Solve det(AᵀA − λI) = 0:\n" +
      `(${formatNumber(gram[0][0])} − λ)` +
      `(${formatNumber(gram[1][1])} − λ)` +
      ` − (${formatNumber(gram[0][1])})² = 0\n\n` +

      `λ₁ ≈ ${formatNumber(sigma1 ** 2)}\n` +
      `λ₂ ≈ ${formatNumber(sigma2 ** 2)}\n\n` +

      "3. Take nonnegative square roots:\n" +
      `σ₁ ≈ ${formatNumber(sigma1)}\n` +
      `σ₂ ≈ ${formatNumber(sigma2)}\n\n` +

      "4. Solve for normalized eigenvectors of AᵀA.\n" +
      "One valid choice gives:\n" +
      `V ≈\n${formatMatrix(v)}\n\n` +

      "5. Use uᵢ = Avᵢ/σᵢ when σᵢ > 0.\n" +
      "For a zero singular value, complete an orthonormal basis.\n" +
      `U ≈\n${formatMatrix(u)}\n\n` +
      `Σ ≈\n${formatMatrix(sigma)}\n\n` +

      "6. Verify orthogonality and reconstruction:\n" +
      "UᵀU ≈ I and VᵀV ≈ I.\n" +
      `UΣVᵀ ≈\n${formatMatrix(reconstructed)}`,

    explanation:
      "The displayed matrices are one valid choice. " +
      "Consistent paired sign changes can also be valid. " +
      "Repeated singular values may allow different " +
      "orthonormal bases. Displayed values are rounded.",

    rubric:
      "- Calculate AᵀA correctly.\n" +
      "- Find its eigenvalues and their nonnegative square roots.\n" +
      "- Construct orthonormal columns for V and U.\n" +
      "- Keep singular values in descending order.\n" +
      "- Verify A = UΣVᵀ.\n" +
      "- Accept consistent paired vector sign changes.",
  };
}