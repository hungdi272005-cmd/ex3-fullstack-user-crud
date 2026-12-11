import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeRegex, parseListQuery, pickUserInput, validateId } from '../src/utils/validation.js';

test('literal search cannot become a regular-expression wildcard', () => {
  const regex = new RegExp(escapeRegex('a.b[1]'), 'i');
  assert.equal(regex.test('A.B[1]'), true);
  assert.equal(regex.test('axb1'), false);
});

test('pagination rejects invalid values before they reach MongoDB', () => {
  assert.deepEqual(parseListQuery({}), { page: 1, limit: 5, search: '' });
  assert.throws(() => parseListQuery({ page: '0' }), /page/);
  assert.throws(() => parseListQuery({ limit: '101' }), /limit/);
  assert.throws(() => parseListQuery({ search: ['x', 'y'] }), /search/);
});

test('invalid IDs and age values return client errors', () => {
  assert.throws(() => validateId('not-an-id'), /ID/);
  assert.throws(() => pickUserInput({ name: 'A', age: -5, email: 'a@example.com' }), /Tuổi/);
  assert.throws(() => pickUserInput({ name: 'A', age: '20', email: 'a@example.com' }), /Tuổi/);
  assert.throws(() => pickUserInput({}, { partial: true }), /ít nhất một trường/);
});
