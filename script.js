const numbersInput = document.getElementById('numbersInput');
const sortButton = document.getElementById('sortButton');
const benchmarkButton = document.getElementById('benchmarkButton');
const result = document.getElementById('result');
const benchmarkTableBody = document.getElementById('benchmarkTableBody');
const analysisText = document.getElementById('analysisText');
const quickAverage = document.getElementById('quickAverage');
const builtInAverage = document.getElementById('builtInAverage');
const winnerLabel = document.getElementById('winnerLabel');

const BENCHMARK_SIZES = [100, 1000, 5000, 10000];
const RUNS_PER_SIZE = 5;

function quickSort(array) {
  if (array.length <= 1) {
    return array;
  }

  const pivot = array[Math.floor(array.length / 2)];
  const left = [];
  const equal = [];
  const right = [];

  for (const number of array) {
    if (number < pivot) {
      left.push(number);
    } else if (number > pivot) {
      right.push(number);
    } else {
      equal.push(number);
    }
  }

  return [...quickSort(left), ...equal, ...quickSort(right)];
}

function parseNumbers(value) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '')
    .map((item) => {
      const parsed = Number(item);

      if (Number.isNaN(parsed)) {
        throw new Error(`"${item}" is not a valid number.`);
      }

      return parsed;
    });
}

function handleSort() {
  try {
    const values = parseNumbers(numbersInput.value);

    if (values.length === 0) {
      result.textContent = 'Please enter at least one number.';
      return;
    }

    const sorted = quickSort(values);
    result.textContent = sorted.join(', ');
  } catch (error) {
    result.textContent = error.message;
  }
}

function generateRandomArray(size) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 100000));
}

function measure(fn) {
  const start = performance.now();
  const resultValue = fn();
  const end = performance.now();

  return {
    duration: end - start,
    resultValue,
  };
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

function average(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function formatMs(value) {
  return `${value.toFixed(3)} ms`;
}

function renderBenchmarkRows(rows) {
  benchmarkTableBody.innerHTML = rows
    .map((row) => {
      const quickWon = row.quickSortAverage < row.builtInAverage;
      const difference = Math.abs(row.quickSortAverage - row.builtInAverage);

      return `
        <tr>
          <td>${row.size.toLocaleString()}</td>
          <td class="${quickWon ? 'winner' : ''}">${formatMs(row.quickSortAverage)}</td>
          <td class="${quickWon ? '' : 'winner'}">${formatMs(row.builtInAverage)}</td>
          <td class="${quickWon ? 'winner' : 'loser'}">
            ${quickWon ? 'QuickSort faster by ' : 'Built-in faster by '}${formatMs(difference)}
          </td>
        </tr>
      `;
    })
    .join('');
}

function updateSummary(rows) {
  const quickOverall = average(rows.map((row) => row.quickSortAverage));
  const builtInOverall = average(rows.map((row) => row.builtInAverage));
  const quickWins = rows.filter(
    (row) => row.quickSortAverage < row.builtInAverage
  ).length;
  const builtInWins = rows.length - quickWins;

  quickAverage.textContent = formatMs(quickOverall);
  builtInAverage.textContent = formatMs(builtInOverall);

  if (quickOverall < builtInOverall) {
    winnerLabel.textContent = 'QuickSort';
  } else {
    winnerLabel.textContent = 'Built-in sort';
  }

  analysisText.textContent =
    `QuickSort was faster on ${quickWins} of ${rows.length} tested sizes, while built-in sort was faster on ${builtInWins}. ` +
    `In browsers, results can vary by machine and current load, so use the averages as guidance rather than an absolute rule.`;
}

function runBenchmark() {
  benchmarkButton.disabled = true;
  benchmarkButton.textContent = 'Running...';
  analysisText.textContent =
    'Benchmark in progress. Generating random arrays and measuring both algorithms.';

  requestAnimationFrame(() => {
    try {
      const rows = BENCHMARK_SIZES.map((size) => {
        const quickSortTimes = [];
        const builtInTimes = [];

        for (let run = 0; run < RUNS_PER_SIZE; run += 1) {
          const source = generateRandomArray(size);

          const quick = measure(() => quickSort(source));
          const builtIn = measure(() => source.slice().sort((a, b) => a - b));

          if (!arraysAreEqual(quick.resultValue, builtIn.resultValue)) {
            throw new Error(`Mismatch detected while benchmarking size ${size}.`);
          }

          quickSortTimes.push(quick.duration);
          builtInTimes.push(builtIn.duration);
        }

        return {
          size,
          quickSortAverage: average(quickSortTimes),
          builtInAverage: average(builtInTimes),
        };
      });

      renderBenchmarkRows(rows);
      updateSummary(rows);
    } catch (error) {
      benchmarkTableBody.innerHTML = `
        <tr>
          <td colspan="4" class="empty-state">${error.message}</td>
        </tr>
      `;
      analysisText.textContent = 'The benchmark could not be completed.';
    } finally {
      benchmarkButton.disabled = false;
      benchmarkButton.textContent = 'Run Benchmark';
    }
  });
}

sortButton.addEventListener('click', handleSort);
benchmarkButton.addEventListener('click', runBenchmark);

numbersInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    handleSort();
  }
});
