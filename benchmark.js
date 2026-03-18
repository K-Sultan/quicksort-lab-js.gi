const { performance } = require('perf_hooks');
const quickSortModule = require('./src/quicksort');

const quickSort =
  typeof quickSortModule === 'function'
    ? quickSortModule
    : quickSortModule.quickSort;

const ARRAY_SIZES = [100, 1_000, 5_000, 10_000, 20_000];
const RUNS_PER_SIZE = 5;
const RANDOM_MIN = 0;
const RANDOM_MAX = 100_000;

function generateRandomArray(size) {
  return Array.from({ length: size }, () =>
    Math.floor(Math.random() * (RANDOM_MAX - RANDOM_MIN + 1)) + RANDOM_MIN
  );
}

function measure(label, fn) {
  const start = performance.now();
  const result = fn();
  const end = performance.now();

  return {
    label,
    durationMs: end - start,
    result,
  };
}

function average(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function arraysAreEqual(left, right) {
  if (left.length !== right.length) {
    return false;
  }

  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) {
      return false;
    }
  }

  return true;
}

function runBenchmark() {
  console.log('QuickSort vs JavaScript built-in sort benchmark\n');
  console.log(`Runs per size: ${RUNS_PER_SIZE}`);
  console.log(`Array sizes: ${ARRAY_SIZES.join(', ')}\n`);

  for (const size of ARRAY_SIZES) {
    const quickSortTimes = [];
    const builtInSortTimes = [];

    console.log(`Testing array size ${size}`);

    for (let run = 1; run <= RUNS_PER_SIZE; run += 1) {
      const sourceArray = generateRandomArray(size);

      const quickSortMeasurement = measure('quickSort', () => quickSort(sourceArray));
      const builtInSortMeasurement = measure('builtInSort', () =>
        sourceArray.slice().sort((a, b) => a - b)
      );

      if (
        !arraysAreEqual(
          quickSortMeasurement.result,
          builtInSortMeasurement.result
        )
      ) {
        throw new Error(`Sorting mismatch detected at size ${size}, run ${run}`);
      }

      quickSortTimes.push(quickSortMeasurement.durationMs);
      builtInSortTimes.push(builtInSortMeasurement.durationMs);

      console.log(
        `  Run ${run}: quickSort=${quickSortMeasurement.durationMs.toFixed(3)}ms, builtInSort=${builtInSortMeasurement.durationMs.toFixed(3)}ms`
      );
    }

    console.log(`  Average quickSort: ${average(quickSortTimes).toFixed(3)}ms`);
    console.log(`  Average builtInSort: ${average(builtInSortTimes).toFixed(3)}ms`);
    console.log('');
  }
}

runBenchmark();
