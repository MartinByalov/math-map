// Central registry of branches and lessons for Math Map.
// Adding a new lesson: drop a *.lesson.js file in content/mathematics/... and add 1 line here.
import peanoAxioms from './mathematics/arithmetic/natural/peano-axioms.lesson.js';
import divisibility from './mathematics/arithmetic/integers/divisibility.lesson.js';
import matrixRank from './mathematics/algebra/linear/matrices/rank.lesson.js';

export const BRANCHES = {
  'mathematics': {
    title: { bg: 'Математика', en: 'Mathematics' },
    description: {
      bg: 'Йерархична карта на математическите дялове, аксиоми, теореми и доказателства.',
      en: 'Hierarchical map of mathematical branches, axioms, theorems, and proofs.',
    },
    order: 0,
  },
  'mathematics/arithmetic': {
    title: { bg: 'Аритметика', en: 'Arithmetic' },
    description: {
      bg: 'Числа, броене, делимост и основни свойства на операциите.',
      en: 'Numbers, counting, divisibility, and foundational properties of operations.',
    },
    order: 1,
  },
  'mathematics/arithmetic/natural': {
    title: { bg: 'Естествени числа', en: 'Natural Numbers' },
    description: {
      bg: 'Аксиоматично изграждане на числата 0, 1, 2, ... и математическа индукция.',
      en: 'Axiomatic construction of 0, 1, 2, ... and mathematical induction.',
    },
    order: 1,
  },
  'mathematics/arithmetic/integers': {
    title: { bg: 'Цели числа', en: 'Integers' },
    description: {
      bg: 'Делимост, остатъци при деление и основи на теорията на числата.',
      en: 'Divisibility, Euclidean remainders, and foundations of number theory.',
    },
    order: 2,
  },
  'mathematics/algebra': {
    title: { bg: 'Алгебра', en: 'Algebra' },
    description: {
      bg: 'Структури, уравнения, векторни пространства и матрици.',
      en: 'Structures, equations, vector spaces, and matrices.',
    },
    order: 2,
  },
  'mathematics/algebra/linear': {
    title: { bg: 'Линейна алгебра', en: 'Linear Algebra' },
    description: {
      bg: 'Системи линейни уравнения, линейна независимост и преобразования.',
      en: 'Linear systems, linear independence, and linear transformations.',
    },
    order: 1,
  },
  'mathematics/algebra/linear/matrices': {
    title: { bg: 'Матрици', en: 'Matrices' },
    description: {
      bg: 'Операции по редове, стъпаловидна форма и ранг на матрица.',
      en: 'Row operations, row echelon form, and matrix rank.',
    },
    order: 1,
  },
};

export const LESSONS = {
  'mathematics/arithmetic/natural/peano-axioms': peanoAxioms,
  'mathematics/arithmetic/integers/divisibility': divisibility,
  'mathematics/algebra/linear/matrices/rank': matrixRank,
};
