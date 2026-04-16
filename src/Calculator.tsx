import { useState, useCallback, useEffect, useRef } from 'react';
import {
  createInitialState,
  inputNumber,
  inputDecimal,
  inputOperator,
  calculate,
  clearAll,
  deleteLast,
  toggleSign,
  inputPercent,
  type Operator,
  type HistoryItem,
} from './calculatorLogic';

const buttons: { label: string; type: 'action' | 'operator' | 'number' | 'equals' | 'function'; value?: string }[] = [
  { label: 'AC', type: 'action', value: 'clear' },
  { label: '±', type: 'function', value: 'sign' },
  { label: '%', type: 'function', value: 'percent' },
  { label: '÷', type: 'operator', value: '/' },
  { label: '7', type: 'number', value: '7' },
  { label: '8', type: 'number', value: '8' },
  { label: '9', type: 'number', value: '9' },
  { label: '×', type: 'operator', value: '*' },
  { label: '4', type: 'number', value: '4' },
  { label: '5', type: 'number', value: '5' },
  { label: '6', type: 'number', value: '6' },
  { label: '-', type: 'operator', value: '-' },
  { label: '1', type: 'number', value: '1' },
  { label: '2', type: 'number', value: '2' },
  { label: '3', type: 'number', value: '3' },
  { label: '+', type: 'operator', value: '+' },
  { label: '0', type: 'number', value: '0' },
  { label: '.', type: 'number', value: '.' },
  { label: '=', type: 'equals', value: 'equals' },
];

const keyMap: Record<string, { type: string; value?: string }> = {
  '0': { type: 'number', value: '0' },
  '1': { type: 'number', value: '1' },
  '2': { type: 'number', value: '2' },
  '3': { type: 'number', value: '3' },
  '4': { type: 'number', value: '4' },
  '5': { type: 'number', value: '5' },
  '6': { type: 'number', value: '6' },
  '7': { type: 'number', value: '7' },
  '8': { type: 'number', value: '8' },
  '9': { type: 'number', value: '9' },
  '.': { type: 'number', value: '.' },
  '+': { type: 'operator', value: '+' },
  '-': { type: 'operator', value: '-' },
  '*': { type: 'operator', value: '*' },
  '/': { type: 'operator', value: '/' },
  '=': { type: 'equals', value: 'equals' },
  Enter: { type: 'equals', value: 'equals' },
  Escape: { type: 'action', value: 'clear' },
  Backspace: { type: 'action', value: 'delete' },
  '%': { type: 'function', value: 'percent' },
};

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  const stored = localStorage.getItem('calculator-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function getInitialHistory(): HistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem('calculator-history');
    return stored ? (JSON.parse(stored) as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

export default function Calculator() {
  const [state, setState] = useState(createInitialState);
  const [history, setHistory] = useState<HistoryItem[]>(getInitialHistory);
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme);
  const [mobileHistoryVisible, setMobileHistoryVisible] = useState(false);
  const [activeBtn, setActiveBtn] = useState<string | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastAddedRef = useRef<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('calculator-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('calculator-history', JSON.stringify(history));
  }, [history]);

  const addToHistory = useCallback((item: HistoryItem) => {
    setHistory((prev) => {
      const next = [item, ...prev];
      return next.slice(0, 10);
    });
  }, []);

  const handleAction = useCallback((type: string, value?: string) => {
    if (type === 'equals') {
      setState((prev) => {
        const result = calculate(prev);
        if (result.expression) {
          const key = `${result.expression}=${result.state.current}`;
          if (lastAddedRef.current !== key) {
            lastAddedRef.current = key;
            addToHistory({ expression: result.expression, result: result.state.current });
          }
        }
        return result.state;
      });
      return;
    }

    setState((prev) => {
      switch (type) {
        case 'action':
          if (value === 'clear') return clearAll();
          if (value === 'delete') return deleteLast(prev);
          return prev;
        case 'number':
          if (value === '.') return inputDecimal(prev);
          return inputNumber(prev, value || '0');
        case 'operator':
          return inputOperator(prev, (value as Operator) || '+');
        case 'function':
          if (value === 'sign') return toggleSign(prev);
          if (value === 'percent') return inputPercent(prev);
          return prev;
        default:
          return prev;
      }
    });
  }, [addToHistory]);

  const triggerBtn = useCallback((type: string, value?: string) => {
    const key = value || type;
    setActiveBtn(key);
    setTimeout(() => setActiveBtn((current) => (current === key ? null : current)), 150);
    const btn = btnRefs.current[key];
    if (btn) {
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 150);
    }
    handleAction(type, value);
  }, [handleAction]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key in keyMap) {
        e.preventDefault();
        const mapped = keyMap[e.key];
        triggerBtn(mapped.type, mapped.value);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerBtn]);

  const displayPrevious = state.previous && state.operator
    ? `${state.previous} ${state.operator}`
    : '';

  const isError = state.current === 'Error';

  const historyPanel = (
    <div className={`history ${mobileHistoryVisible ? 'mobile-visible' : ''}`} data-testid="history-panel">
      <h3>History</h3>
      {history.length === 0 ? (
        <div className="empty-history">No history yet</div>
      ) : (
        <ul data-testid="history-list">
          {history.map((item, index) => (
            <li
              key={index}
              tabIndex={0}
              role="button"
              aria-label={`${item.expression} equals ${item.result}`}
              onClick={() => setState((prev) => ({ ...prev, current: item.result, shouldResetScreen: true }))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setState((prev) => ({ ...prev, current: item.result, shouldResetScreen: true }));
                }
              }}
            >
              <span className="expr">{item.expression}</span>
              <span className="res">= {item.result}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <div className="calculator-wrapper">
      <div className="calculator">
        <div className="display" aria-live="polite" aria-atomic="true">
          <div className="display-header">
            <button
              className="theme-toggle"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              data-testid="theme-toggle"
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button
              className="history-toggle"
              onClick={() => setMobileHistoryVisible((v) => !v)}
              data-testid="history-toggle"
            >
              {mobileHistoryVisible ? 'Hide' : 'History'}
            </button>
          </div>
          <div className="previous" data-testid="previous-display">{displayPrevious}</div>
          <div className={`current ${isError ? 'error' : ''}`} data-testid="current-display">{state.current}</div>
        </div>
        <div className="keypad">
          {buttons.map((btn) => (
            <button
              key={btn.label}
              ref={(el) => { btnRefs.current[btn.value || btn.label] = el; }}
              className={`btn btn-${btn.type} ${btn.label === '0' ? 'btn-zero' : ''} ${activeBtn === (btn.value || btn.label) ? 'pressed' : ''}`}
              onClick={() => triggerBtn(btn.type, btn.value)}
              data-testid={`btn-${btn.value || btn.label}`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
      {historyPanel}
    </div>
  );
}
