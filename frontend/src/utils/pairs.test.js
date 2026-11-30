import { getPairs, getJustPairs, getShuffledArr } from './pairs';

// синтетические данные
const students = (n) => Array.from({ length: n }, (_, i) => ({ name: `Имя${i}`, surname: `Фамилия${i}` }));
const names = (n) => students(n).map((s) => `${s.name} ${s.surname}`).sort();

describe('формирование пар', () => {
  test('перемешивание не теряет элементы и не меняет исходный массив', () => {
    const source = [1, 2, 3, 4, 5];
    expect(getShuffledArr(source).sort()).toEqual([1, 2, 3, 4, 5]);
    expect(source).toEqual([1, 2, 3, 4, 5]);
  });

  test.each([2, 3, 4, 7, 12, 13])('пары: каждый из %i студентов ровно один раз', (n) => {
    for (let run = 0; run < 50; run += 1) {
      const groups = getJustPairs(students(n));
      expect(groups.flat().sort()).toEqual(names(n));
      expect(groups.every((g) => g.length === 2 || g.length === 3)).toBe(true);
      expect(groups.filter((g) => g.length === 3)).toHaveLength(n % 2);
    }
  });

  test.each([[8, 3], [9, 3], [12, 4], [13, 5]])('группы (%i студентов, размер %i) без потерь и дублей', (n, size) => {
    for (let run = 0; run < 50; run += 1) {
      expect(getPairs(students(n), size).flat().sort()).toEqual(names(n));
    }
  });
});
