const quickSortModule = require('../src/quicksort');

const quickSort =
  typeof quickSortModule === 'function'
    ? quickSortModule
    : quickSortModule.quickSort;

const { iterativeQuickSort } = quickSortModule;

describe('quickSort', () => {
  test('sorts numbers in ascending order', () => {
    expect(quickSort([5, 3, 8, 1, 2])).toEqual([1, 2, 3, 5, 8]);
  });

  test('does not mutate the original array', () => {
    const input = [4, 1, 3, 2];

    const result = quickSort(input);

    expect(result).toEqual([1, 2, 3, 4]);
    expect(input).toEqual([4, 1, 3, 2]);
  });

  test('supports a custom comparator', () => {
    const input = [
      { name: 'Ali', grade: 80 },
      { name: 'Sara', grade: 95 },
      { name: 'Mona', grade: 70 },
    ];

    const result = quickSort(input, (a, b) => b.grade - a.grade);

    expect(result.map((student) => student.name)).toEqual(['Sara', 'Ali', 'Mona']);
  });
});

describe('iterativeQuickSort', () => {
  test('sorts numbers in ascending order', () => {
    expect(iterativeQuickSort([9, 7, 5, 3, 1])).toEqual([1, 3, 5, 7, 9]);
  });

  test('handles duplicate values', () => {
    expect(iterativeQuickSort([4, 2, 4, 1, 2, 3])).toEqual([1, 2, 2, 3, 4, 4]);
  });

  test('does not mutate the original array', () => {
    const input = [3, 2, 1];

    const result = iterativeQuickSort(input);

    expect(result).toEqual([1, 2, 3]);
    expect(input).toEqual([3, 2, 1]);
  });
});
