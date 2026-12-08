// Lesson: Peano Axioms (BG + EN, properly escaped LaTeX)
export default {
  meta: {
    id: 'peano-axioms',
    order: 1,
    prerequisites: [],
    next: ['mathematics/arithmetic/integers/divisibility'],
  },
  bg: {
    title: 'Аксиоми на Пеано',
    history:
      'През 1889 г. италианският математик Джузепе Пеано формулира пет кратки правила, които описват броенето от нула нататък. Целта му е да постави цялата аритметика върху ясна и проверима основа.',
    axiomsAndDefinitions: String.raw`Започваме от числото $0$ и операция „следващо число“ $S(n)$. Петте правила казват: (1) $0$ е естествено число; (2) всяко $n$ има точно едно следващо $S(n)$; (3) $0$ не е следващо на никое число; (4) ако $S(a) = S(b)$, то $a = b$; (5) ако свойство важи за $0$ и се предава от $n$ на $S(n)$, то важи за всички естествени числа.`,
    theorem: String.raw`Всяко естествено число, различно от $0$, е следващо на някое естествено число.`,
    proof: [
      {
        step: String.raw`Разглеждаме свойството $P(n)$: „или $n = 0$, или $n = S(k)$ за някое естествено $k$“.`,
        reason: 'Защото искаме да приложим петата аксиома (математическата индукция).',
      },
      {
        step: String.raw`За $n = 0$ свойството $P(0)$ е вярно.`,
        reason: String.raw`Защото първата част на условието ($n = 0$) е изпълнена директно.`,
      },
      {
        step: String.raw`Ако $P(n)$ е вярно, то за $S(n)$ свойството $P(S(n))$ също е вярно.`,
        reason: String.raw`Защото $S(n)$ по дефиниция е следващо на $n$, т.е. $k = n$.`,
      },
      {
        step: String.raw`Следователно $P(n)$ важи за всяко естествено число $n$.`,
        reason: 'Защото петата аксиома на Пеано гарантира това, щом базата и стъпката са изпълнени.',
      },
    ],
    examples: [
      String.raw`Числото $1$ е просто съкратен запис за $S(0)$.`,
      String.raw`Числото $3$ е $S(S(S(0)))$ - три стъпки напред от $0$.`,
    ],
    exercises: [
      {
        question: String.raw`Запишете числото $4$ само чрез $0$ и функцията $S$.`,
        solution: String.raw`$4 = S(S(S(S(0))))$.`,
      },
      {
        question: String.raw`Коя аксиома забранява $S(n)$ да се завърти обратно към $0$?`,
        solution: String.raw`Третата аксиома: $0$ не е следващо на никое естествено число.`,
      },
    ],
  },
  en: {
    title: 'Peano Axioms',
    history:
      'In 1889, Italian mathematician Giuseppe Peano wrote down five short rules that capture counting from zero onward. His goal was to put all of arithmetic on a clear, checkable foundation.',
    axiomsAndDefinitions: String.raw`We start with $0$ and a successor operation $S(n)$. The five rules state: (1) $0$ is a natural number; (2) every $n$ has a unique successor $S(n)$; (3) $0$ is not the successor of any number; (4) if $S(a) = S(b)$, then $a = b$; (5) if a property holds for $0$ and passes from $n$ to $S(n)$, it holds for all natural numbers.`,
    theorem: String.raw`Every natural number other than $0$ is the successor of some natural number.`,
    proof: [
      {
        step: String.raw`Consider the property $P(n)$: "either $n = 0$, or $n = S(k)$ for some natural number $k$."`,
        reason: 'Because we want to apply the fifth axiom (mathematical induction).',
      },
      {
        step: String.raw`For $n = 0$, the property $P(0)$ holds.`,
        reason: String.raw`Because the first part of the condition ($n = 0$) is satisfied directly.`,
      },
      {
        step: String.raw`If $P(n)$ holds, then $P(S(n))$ also holds.`,
        reason: String.raw`Because $S(n)$ is by definition the successor of $n$, taking $k = n$.`,
      },
      {
        step: String.raw`Therefore $P(n)$ holds for every natural number $n$.`,
        reason: 'Because the fifth Peano axiom guarantees this once the base case and step are proven.',
      },
    ],
    examples: [
      String.raw`The number $1$ is simply shorthand for $S(0)$.`,
      String.raw`The number $3$ is $S(S(S(0)))$ - three steps forward from $0$.`,
    ],
    exercises: [
      {
        question: String.raw`Write the number $4$ using only $0$ and the function $S$.`,
        solution: String.raw`$4 = S(S(S(S(0))))$.`,
      },
      {
        question: String.raw`Which axiom prevents $S(n)$ from looping back to $0$?`,
        solution: String.raw`The third axiom: $0$ is not the successor of any natural number.`,
      },
    ],
  },
  interactive: {
    type: 'peano-stepper',
  },
};
