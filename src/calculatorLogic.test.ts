import { describe, it, expect } from 'vitest';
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
} from './calculatorLogic';

describe('calculator', () => {
  describe('createInitialState', () => {
    it('should return initial state', () => {
      const state = createInitialState();
      expect(state.current).toBe('0');
      expect(state.previous).toBeNull();
      expect(state.operator).toBeNull();
      expect(state.shouldResetScreen).toBe(false);
    });
  });

  describe('inputNumber', () => {
    it('should replace 0 with input number', () => {
      const state = inputNumber(createInitialState(), '5');
      expect(state.current).toBe('5');
    });

    it('should append digits', () => {
      let state = inputNumber(createInitialState(), '1');
      state = inputNumber(state, '2');
      state = inputNumber(state, '3');
      expect(state.current).toBe('123');
    });

    it('should reset screen when shouldResetScreen is true', () => {
      let state = createInitialState();
      state = inputNumber(state, '5');
      state = inputOperator(state, '+');
      state = inputNumber(state, '3');
      expect(state.current).toBe('3');
    });

    it('should not exceed 16 digits', () => {
      let state = createInitialState();
      for (let i = 0; i < 20; i++) {
        state = inputNumber(state, '1');
      }
      expect(state.current.length).toBe(16);
    });
  });

  describe('inputDecimal', () => {
    it('should add decimal point', () => {
      const state = inputDecimal(inputNumber(createInitialState(), '1'));
      expect(state.current).toBe('1.');
    });

    it('should not add duplicate decimal', () => {
      let state = inputNumber(createInitialState(), '1');
      state = inputDecimal(state);
      state = inputDecimal(state);
      expect(state.current).toBe('1.');
    });

    it('should start with 0. when resetting', () => {
      let state = createInitialState();
      state = inputNumber(state, '5');
      state = inputOperator(state, '+');
      state = inputDecimal(state);
      expect(state.current).toBe('0.');
    });
  });

  describe('inputOperator', () => {
    it('should set operator and previous value', () => {
      let state = inputNumber(createInitialState(), '5');
      state = inputOperator(state, '+');
      expect(state.previous).toBe('5');
      expect(state.operator).toBe('+');
      expect(state.shouldResetScreen).toBe(true);
    });

    it('should chain calculations', () => {
      let state = inputNumber(createInitialState(), '5');
      state = inputOperator(state, '+');
      state = inputNumber(state, '3');
      state = inputOperator(state, '*');
      expect(state.current).toBe('8');
      expect(state.operator).toBe('*');
      expect(state.previous).toBe('8');
    });
  });

  describe('calculate', () => {
    it('should add numbers', () => {
      let state = inputNumber(createInitialState(), '5');
      state = inputOperator(state, '+');
      state = inputNumber(state, '3');
      const result = calculate(state);
      expect(result.state.current).toBe('8');
      expect(result.state.previous).toBeNull();
      expect(result.state.operator).toBeNull();
      expect(result.expression).toBe('5 + 3');
    });

    it('should subtract numbers', () => {
      let state = inputNumber(createInitialState(), '10');
      state = inputOperator(state, '-');
      state = inputNumber(state, '4');
      const result = calculate(state);
      expect(result.state.current).toBe('6');
    });

    it('should multiply numbers', () => {
      let state = inputNumber(createInitialState(), '6');
      state = inputOperator(state, '*');
      state = inputNumber(state, '7');
      const result = calculate(state);
      expect(result.state.current).toBe('42');
    });

    it('should divide numbers', () => {
      let state = inputNumber(createInitialState(), '15');
      state = inputOperator(state, '/');
      state = inputNumber(state, '3');
      const result = calculate(state);
      expect(result.state.current).toBe('5');
    });

    it('should handle division by zero', () => {
      let state = inputNumber(createInitialState(), '5');
      state = inputOperator(state, '/');
      state = inputNumber(state, '0');
      const result = calculate(state);
      expect(result.state.current).toBe('Error');
      expect(result.expression).toBe('5 / 0');
    });

    it('should do nothing without operator', () => {
      const result = calculate(createInitialState());
      expect(result.state.current).toBe('0');
      expect(result.expression).toBeNull();
    });
  });

  describe('clearAll', () => {
    it('should reset to initial state', () => {
      let state = inputNumber(createInitialState(), '5');
      state = inputOperator(state, '+');
      state = clearAll();
      expect(state.current).toBe('0');
      expect(state.previous).toBeNull();
      expect(state.operator).toBeNull();
    });
  });

  describe('deleteLast', () => {
    it('should delete last digit', () => {
      let state = inputNumber(createInitialState(), '123');
      state = deleteLast(state);
      expect(state.current).toBe('12');
    });

    it('should reset to 0 when single digit', () => {
      let state = inputNumber(createInitialState(), '5');
      state = deleteLast(state);
      expect(state.current).toBe('0');
    });

    it('should reset Error to 0', () => {
      let state = createInitialState();
      state = { ...state, current: 'Error' };
      state = deleteLast(state);
      expect(state.current).toBe('0');
    });
  });

  describe('toggleSign', () => {
    it('should toggle positive to negative', () => {
      let state = inputNumber(createInitialState(), '5');
      state = toggleSign(state);
      expect(state.current).toBe('-5');
    });

    it('should toggle negative to positive', () => {
      let state = createInitialState();
      state = { ...state, current: '-5' };
      state = toggleSign(state);
      expect(state.current).toBe('5');
    });

    it('should not toggle 0', () => {
      const state = toggleSign(createInitialState());
      expect(state.current).toBe('0');
    });
  });

  describe('inputPercent', () => {
    it('should convert to percent', () => {
      let state = inputNumber(createInitialState(), '50');
      state = inputPercent(state);
      expect(state.current).toBe('0.5');
    });

    it('should handle 0', () => {
      const state = inputPercent(createInitialState());
      expect(state.current).toBe('0');
    });
  });
});
