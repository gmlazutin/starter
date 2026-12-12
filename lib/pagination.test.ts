import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePagination } from './pagination';

test('без параметров возвращает первые 10 записей', () => {
  assert.deepEqual(parsePagination({}), { limit: 10, offset: 0 });
});

test('сохраняет размер страницы и смещение', () => {
  assert.deepEqual(parsePagination({ limit: '2', offset: '4' }), { limit: 2, offset: 4 });
});

test('ограничивает размер страницы сотней записей', () => {
  for (const limit of ['100', '101', '500']) {
    assert.deepEqual(parsePagination({ limit, offset: '8' }), { limit: 100, offset: 8 });
  }
});

test('заменяет только некорректный параметр', () => {
  for (const value of ['abc', '', '-1', '1.5', null]) {
    assert.deepEqual(parsePagination({ limit: value, offset: '5' }), { limit: 10, offset: 5 });
    assert.deepEqual(parsePagination({ limit: '3', offset: value }), { limit: 3, offset: 0 });
  }
  assert.equal(parsePagination({ limit: '0' }).limit, 10);
});
