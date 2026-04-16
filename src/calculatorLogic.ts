export type Operator = '+' | '-' | '*' | '/';

export interface CalculatorState {
  current: string;
  previous: string | null;
  operator: Operator | null;
  shouldResetScreen: boolean;
}

export interface HistoryItem {
  expression: string;
  result: string;
}

export function createInitialState(): CalculatorState {
  return {
    current: '0',
    previous: null,
    operator: null,
    shouldResetScreen: false,
  };
}

export function inputNumber(state: CalculatorState, num: string): CalculatorState {
  if (state.shouldResetScreen) {
    return {
      ...state,
      current: num,
      shouldResetScreen: false,
    };
  }

  if (state.current === '0') {
    return {
      ...state,
      current: num,
    };
  }

  if (state.current.length >= 16) {
    return state;
  }

  return {
    ...state,
    current: state.current + num,
  };
}

export function inputDecimal(state: CalculatorState): CalculatorState {
  if (state.shouldResetScreen) {
    return {
      ...state,
      current: '0.',
      shouldResetScreen: false,
    };
  }

  if (state.current.includes('.')) {
    return state;
  }

  return {
    ...state,
    current: state.current + '.',
  };
}

export function inputOperator(state: CalculatorState, op: Operator): CalculatorState {
  if (state.operator && !state.shouldResetScreen) {
    const { state: resultState } = calculate(state);
    return {
      ...resultState,
      previous: resultState.current,
      operator: op,
      shouldResetScreen: true,
    };
  }

  return {
    ...state,
    previous: state.current,
    operator: op,
    shouldResetScreen: true,
  };
}

export function calculate(state: CalculatorState): { state: CalculatorState; expression: string | null } {
  if (!state.operator || !state.previous) {
    return { state, expression: null };
  }

  const prev = parseFloat(state.previous);
  const current = parseFloat(state.current);

  if (Number.isNaN(prev) || Number.isNaN(current)) {
    return {
      state: {
        ...createInitialState(),
        current: 'Error',
      },
      expression: `${state.previous} ${state.operator} ${state.current}`,
    };
  }

  let result = 0;
  switch (state.operator) {
    case '+':
      result = prev + current;
      break;
    case '-':
      result = prev - current;
      break;
    case '*':
      result = prev * current;
      break;
    case '/':
      if (current === 0) {
        return {
          state: {
            ...createInitialState(),
            current: 'Error',
          },
          expression: `${state.previous} ${state.operator} ${state.current}`,
        };
      }
      result = prev / current;
      break;
    default:
      return { state, expression: null };
  }

  const formatted = formatResult(result);
  const expression = `${state.previous} ${state.operator} ${state.current}`;

  return {
    state: {
      current: formatted,
      previous: null,
      operator: null,
      shouldResetScreen: true,
    },
    expression,
  };
}

export function clearAll(): CalculatorState {
  return createInitialState();
}

export function deleteLast(state: CalculatorState): CalculatorState {
  if (state.current.length === 1 || state.current === 'Error') {
    return {
      ...state,
      current: '0',
    };
  }

  return {
    ...state,
    current: state.current.slice(0, -1),
  };
}

export function toggleSign(state: CalculatorState): CalculatorState {
  if (state.current === '0' || state.current === 'Error') {
    return state;
  }
  if (state.current.startsWith('-')) {
    return { ...state, current: state.current.slice(1) };
  }
  return { ...state, current: '-' + state.current };
}

export function inputPercent(state: CalculatorState): CalculatorState {
  const num = parseFloat(state.current);
  if (Number.isNaN(num)) {
    return state;
  }
  return { ...state, current: formatResult(num / 100) };
}

function formatResult(num: number): string {
  if (!Number.isFinite(num)) {
    return 'Error';
  }

  const str = num.toString();
  if (str.length > 16) {
    return num.toPrecision(12).replace(/\.?0+$/, '');
  }
  return str;
}
