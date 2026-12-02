import { describe, expect, it } from 'vitest';
import { CW_FIELD_STATUS_LABELS, cwDescribedBy, cwFieldStatus } from './cwFieldStatus.js';

describe('cwFieldStatus', () => {
	it('shows nothing without an error, a valid value or a note', () => {
		expect(cwFieldStatus({})).toBeNull();
		expect(cwFieldStatus({ error: '', valid: false, info: '' })).toBeNull();
		expect(cwFieldStatus({ valid: '' })).toBeNull();
	});

	it('shows an error in red with its message', () => {
		expect(cwFieldStatus({ error: 'Required' })).toEqual({
			tone: 'danger',
			name: 'Error',
			message: 'Required'
		});
	});

	it('shows a valid value in green, with its own message or the built-in one', () => {
		expect(cwFieldStatus({ valid: true })).toEqual({
			tone: 'success',
			name: 'Looks good',
			message: 'Looks good'
		});
		expect(cwFieldStatus({ valid: 'Name is free' })).toEqual({
			tone: 'success',
			name: 'Looks good',
			message: 'Name is free'
		});
	});

	it('shows a note in blue', () => {
		expect(cwFieldStatus({ info: '2 more digits' })).toEqual({
			tone: 'info',
			name: 'Information',
			message: '2 more digits'
		});
	});

	it('puts an error first, then a valid value, then a note', () => {
		expect(cwFieldStatus({ error: 'Bad', valid: true, info: 'Note' })?.tone).toBe('danger');
		expect(cwFieldStatus({ valid: true, info: 'Note' })?.tone).toBe('success');
	});

	it('uses the labels it is given', () => {
		const labels = { statusError: 'エラー', statusValid: '問題ありません', statusInfo: '情報' };
		expect(cwFieldStatus({ error: '必須です' }, labels)?.name).toBe('エラー');
		expect(cwFieldStatus({ valid: true }, labels)?.message).toBe('問題ありません');
		expect(cwFieldStatus({ info: 'メモ' }, labels)?.name).toBe('情報');
		expect(CW_FIELD_STATUS_LABELS.statusError).toBe('Error');
	});
});

describe('cwDescribedBy', () => {
	it('joins the ids that are set', () => {
		expect(cwDescribedBy('own', 'x-status', undefined, 'x-hint')).toBe('own x-status x-hint');
		expect(cwDescribedBy(undefined, false, null, '')).toBeUndefined();
	});
});
