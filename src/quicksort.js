/**
     * quickSort - returns a new sorted array without mutating the input.
     *
     * Improvements in this refactor:
     * - Performs an in-place quicksort on a shallow copy (avoids many allocations).
     * - Accepts an optional comparator function for custom ordering.
     * - Breaks logic into small helpers (swap, partition, quickSortInPlace) with
     *   descriptive names to make it easy to explain and test.
     *
     * @template T
     * @param {T[]} inputArray - The array to sort (will not be modified).
     * @param {(a: T, b: T) => number} [comparator] - Optional comparator returning
     *        negative if a<b, zero if equal, positive if a>b. Defaults to natural order.
     * @returns {T[]} A new array sorted according to the comparator.
     */
    function quickSort(inputArray, comparator) {
    if (!Array.isArray(inputArray)) {
        throw new TypeError('quickSort expects an array as the first argument');
    }

    // Use provided comparator or default natural comparator
    const compare = typeof comparator === 'function' ? comparator : defaultComparator;

    // Work on a shallow copy so the original array is not mutated.
    const arrayCopy = inputArray.slice();

    // Kick off the in-place recursive quicksort on the copy.
    quickSortInPlace(arrayCopy, 0, arrayCopy.length - 1, compare);

    return arrayCopy;
    }

    /** Default comparator for numbers and strings (natural ascending order). */
    function defaultComparator(a, b) {
    if (a === b) return 0;
    return a < b ? -1 : 1;
    }

    /** Swap two elements in an array. */
    function swap(arr, i, j) {
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
    }

    /**
     * Partition using Hoare's scheme with a middle pivot.
     * Returns the index where the partitioning finished (first index of right partition).
     */
    function partition(arr, left, right, compare) {
    const pivotIndex = Math.floor((left + right) / 2);
    const pivotValue = arr[pivotIndex];

    let i = left;
    let j = right;

    while (i <= j) {
        while (compare(arr[i], pivotValue) < 0) {
        i++;
        }
        while (compare(arr[j], pivotValue) > 0) {
        j--;
        }

        if (i <= j) {
        swap(arr, i, j);
        i++;
        j--;
        }
    }

    return i;
    }

    /**
     * Recursive in-place quicksort helper. Sorts the region arr[left..right].
     */
    function quickSortInPlace(arr, left, right, compare) {
    if (left >= right) return;

    const partitionIndex = partition(arr, left, right, compare);

    // Recursively sort left partition if needed
    if (left < partitionIndex - 1) {
        quickSortInPlace(arr, left, partitionIndex - 1, compare);
    }

    // Recursively sort right partition if needed
    if (partitionIndex < right) {
        quickSortInPlace(arr, partitionIndex, right, compare);
    }
    }

    /**
     * iterativeQuickSort - iterative version of quickSort using an explicit stack.
     * This function mirrors the behavior of the recursive quickSort wrapper:
     * - It does not mutate the input (works on a shallow copy).
     * - It accepts an optional comparator with the same semantics.
     *
     * Iterative approach summary:
     * - Use a stack to store subarray ranges [left, right] that still need sorting.
     * - Pop a range, partition it, then push the two resulting sub-ranges if they
     *   contain more than one element.
     * - Repeat until the stack is empty.
     *
     * @template T
     * @param {T[]} inputArray - Array to sort (original not modified).
     * @param {(a: T, b: T) => number} [comparator] - Optional comparator (a<b => negative).
     * @returns {T[]} New sorted array.
     */
    function iterativeQuickSort(inputArray, comparator) {
    if (!Array.isArray(inputArray)) {
        throw new TypeError('iterativeQuickSort expects an array as the first argument');
    }

    const compare = typeof comparator === 'function' ? comparator : defaultComparator;

    // Work on a shallow copy so the original array is preserved.
    const arr = inputArray.slice();

    // Stack stores pairs [left, right]
    const stack = [];
    const n = arr.length;

    if (n <= 1) return arr; // already sorted

    // Start with the full array range
    stack.push([0, n - 1]);

    while (stack.length > 0) {
        const [left, right] = stack.pop();

        if (left >= right) continue; // nothing to sort

        // Partition returns the index of the first element in the right partition
        const partitionIndex = partition(arr, left, right, compare);

        // Push left sub-range if it has two or more elements
        if (left < partitionIndex - 1) {
        stack.push([left, partitionIndex - 1]);
        }

        // Push right sub-range if it has two or more elements
        if (partitionIndex < right) {
        stack.push([partitionIndex, right]);
        }
    }

    return arr;
    }

    // Export for CommonJS and named imports
    module.exports = quickSort;
    exports.quickSort = quickSort;

    // Export the iterative implementation for testing/comparison
    module.exports.iterativeQuickSort = iterativeQuickSort;
    exports.iterativeQuickSort = iterativeQuickSort;
