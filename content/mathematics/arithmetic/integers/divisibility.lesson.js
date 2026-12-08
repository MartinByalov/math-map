// Lesson: Divisibility of Integers (BG + EN, String.raw fixes broken \neq, \mid, \cdot escapes)
export default {
  meta: {
    id: 'divisibility',
    order: 1,
    prerequisites: ['mathematics/arithmetic/natural/peano-axioms'],
    next: [],
  },
  bg: {
    title: 'Делимост на цели числа',
    history:
      'Делимостта стои в основата на теорията на числата още от „Начала“ на Евклид (ок. 300 г. пр.н.е.), където се използва за намиране на най-голям общ делител и описание на простите числа.',
    axiomsAndDefinitions: String.raw`Казваме, че цялото число $b \neq 0$ дели цялото число $a$ (пишем $b \mid a$), ако съществува цяло число $k$, такова че $a = b \cdot k$.`,
    theorem: String.raw`Ако $d \mid a$ и $d \mid b$, то $d \mid (a + b)$.`,
    proof: [
      {
        step: String.raw`Записваме $a = d \cdot k$ и $b = d \cdot m$ за някакви цели числа $k$ и $m$.`,
        reason: String.raw`Защото това е точната дефиниция на $d \mid a$ и $d \mid b$.`,
      },
      {
        step: String.raw`Събираме двете равенства: $a + b = d \cdot k + d \cdot m = d \cdot (k + m)$.`,
        reason: 'Защото умножението е разпределително спрямо събирането.',
      },
      {
        step: String.raw`Числото $k + m$ е цяло, следователно $d \mid (a + b)$.`,
        reason: 'Защото сборът на две цели числа е цяло число, с което дефиницията за делимост е изпълнена.',
      },
    ],
    examples: [
      String.raw`$6 \mid 24$, защото $24 = 6 \cdot 4$.`,
      String.raw`$3 \mid 12$ и $3 \mid 15$, затова $3 \mid (12 + 15) = 27$.`,
    ],
    exercises: [
      {
        question: String.raw`Вярно ли е, че $7 \mid 49$? Обосновете с цяло число $k$.`,
        solution: String.raw`Да, защото $49 = 7 \cdot 7$ ($k = 7$).`,
      },
      {
        question: String.raw`Ако $5 \mid a$ и $5 \mid b$, дели ли $5$ разликата $a - b$?`,
        solution: String.raw`Да: $a = 5k$, $b = 5m$, значи $a - b = 5(k - m)$.`,
      },
    ],
  },
  en: {
    title: 'Divisibility of Integers',
    history:
      'Divisibility has been central to number theory since Euclid’s Elements (c. 300 BCE), where it underpins the greatest common divisor and prime factorization.',
    axiomsAndDefinitions: String.raw`We say a nonzero integer $b \neq 0$ divides an integer $a$ (written $b \mid a$) if there exists an integer $k$ such that $a = b \cdot k$.`,
    theorem: String.raw`If $d \mid a$ and $d \mid b$, then $d \mid (a + b)$.`,
    proof: [
      {
        step: String.raw`Write $a = d \cdot k$ and $b = d \cdot m$ for some integers $k$ and $m$.`,
        reason: String.raw`Because this is the exact definition of $d \mid a$ and $d \mid b$.`,
      },
      {
        step: String.raw`Add the two equations: $a + b = d \cdot k + d \cdot m = d \cdot (k + m)$.`,
        reason: 'Because multiplication distributes over addition.',
      },
      {
        step: String.raw`Since $k + m$ is an integer, $d \mid (a + b)$.`,
        reason: 'Because the sum of two integers is an integer, satisfying the definition of divisibility.',
      },
    ],
    examples: [
      String.raw`$6 \mid 24$, because $24 = 6 \cdot 4$.`,
      String.raw`$3 \mid 12$ and $3 \mid 15$, so $3 \mid (12 + 15) = 27$.`,
    ],
    exercises: [
      {
        question: String.raw`Is $7 \mid 49$ true? Justify with an integer $k$.`,
        solution: String.raw`Yes, because $49 = 7 \cdot 7$ ($k = 7$).`,
      },
      {
        question: String.raw`If $5 \mid a$ and $5 \mid b$, does $5$ divide $a - b$?`,
        solution: String.raw`Yes: $a = 5k$, $b = 5m$, so $a - b = 5(k - m)$.`,
      },
    ],
  },
  interactive: {
    type: 'divisibility-grid',
  },
};
