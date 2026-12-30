import { expect, it } from 'vitest';
import { formatCwSensorValue } from './cwSensorCardRows.js';

it('writes readings with two decimals, in the number format of the app', () => {
	expect(formatCwSensorValue(1200.5)).toBe('1,200.50');
	expect(formatCwSensorValue(1200.5, 'vi-VN')).toBe('1.200,50');
	expect(formatCwSensorValue(null, 'vi-VN')).toBe(formatCwSensorValue(null));
});
