// Lesson: Rank of a Matrix (BG + EN, String.raw fixes broken \operatorname, \times, \begin, \\ escapes)
export default {
  meta: {
    id: 'matrix-rank',
    order: 1,
    prerequisites: [],
    next: [],
  },
  bg: {
    title: 'Ранг на матрица',
    history:
      'Понятието ранг е въведено от Фердинанд Георг Фробениус през 1879 г., за да опише колко наистина независими уравнения има в една линейна система.',
    axiomsAndDefinitions: String.raw`Рангът $\operatorname{rank}(A)$ на матрица $A$ е максималният брой линейно независими редове в $A$. Елементарните операции по редове (размяна, умножение с ненулево число, прибавяне на кратен ред към друг) не променят ранга.`,
    theorem: String.raw`Рангът на матрица $A$ е равен на броя ненулеви редове в нейната стъпаловидна форма.`,
    proof: [
      {
        step: String.raw`Привеждаме $A$ в стъпаловидна форма $U$ чрез елементарни операции по редове.`,
        reason: 'Защото елементарните операции са обратими и не променят пространството, породено от редовете.',
      },
      {
        step: String.raw`Всеки ненулев ред на $U$ има водещ ненулев елемент по-надясно от предходния ред.`,
        reason: 'Защото това е дефиницията на стъпаловидна форма.',
      },
      {
        step: String.raw`Ненулевите редове на $U$ са линейно независими, а нулевите не добавят нови посоки.`,
        reason: 'Защото никой ненулев ред не може да се получи като комбинация от редовете под него.',
      },
    ],
    examples: [
      String.raw`Единичната матрица $I_3$ има 3 ненулеви стъпаловидни реда, следователно $\operatorname{rank}(I_3) = 3$.`,
      String.raw`Ако вторият ред е $2 \times$ първия ред, той се нулира при елиминация и не увеличава ранга.`,
    ],
    exercises: [
      {
        question: String.raw`Какъв е рангът на нулевата матрица $0_{2\times 3}$?`,
        solution: String.raw`Рангът е $0$, защото няма нито един ненулев ред.`,
      },
      {
        question: String.raw`Какъв е рангът на матрицата $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$?`,
        solution: String.raw`Изваждаме $2 \cdot R_1$ от $R_2$ и получаваме $\begin{pmatrix} 1 & 2 \\ 0 & 0 \end{pmatrix}$. Остава 1 ненулев ред, значи рангът е $1$.`,
      },
    ],
  },
  en: {
    title: 'Rank of a Matrix',
    history:
      'Ferdinand Georg Frobenius introduced matrix rank in 1879 to measure how many genuinely independent equations exist in a linear system.',
    axiomsAndDefinitions: String.raw`The rank $\operatorname{rank}(A)$ of a matrix $A$ is the maximum number of linearly independent rows of $A$. Elementary row operations (swapping rows, scaling by a nonzero number, adding a multiple of one row to another) preserve the rank.`,
    theorem: String.raw`The rank of a matrix $A$ equals the number of nonzero rows in its row echelon form.`,
    proof: [
      {
        step: String.raw`Reduce $A$ to row echelon form $U$ using elementary row operations.`,
        reason: 'Because elementary row operations are reversible and preserve the row space.',
      },
      {
        step: String.raw`Each nonzero row of $U$ has its leading entry strictly to the right of the row above it.`,
        reason: 'Because this is the definition of row echelon form.',
      },
      {
        step: String.raw`The nonzero rows of $U$ are linearly independent, while zero rows add no new directions.`,
        reason: 'Because no nonzero row can be written as a combination of the rows below it.',
      },
    ],
    examples: [
      String.raw`The identity matrix $I_3$ has 3 nonzero echelon rows, so $\operatorname{rank}(I_3) = 3$.`,
      String.raw`If row 2 equals $2 \times$ row 1, elimination turns it into a zero row, so it does not increase the rank.`,
    ],
    exercises: [
      {
        question: String.raw`What is the rank of the zero matrix $0_{2\times 3}$?`,
        solution: String.raw`The rank is $0$, because there are no nonzero rows.`,
      },
      {
        question: String.raw`What is the rank of $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$?`,
        solution: String.raw`Subtracting $2 \cdot R_1$ from $R_2$ gives $\begin{pmatrix} 1 & 2 \\ 0 & 0 \end{pmatrix}$. There is 1 nonzero row, so the rank is $1$.`,
      },
    ],
  },
  interactive: {
    type: 'matrix-rank',
  },
};
