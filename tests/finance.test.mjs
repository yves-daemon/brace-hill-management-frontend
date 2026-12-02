import test from 'node:test';
import assert from 'node:assert/strict';
import { reactive } from 'vue';
import { initializeFinanceData, categoryName, spendingFor } from '../src/features/budgets/model.js';

test('legacy combined records migrate without losing expenses or double-counting category allocations', () => {
    const legacy = [
        {
            id: 'EXP-1',
            category: 'Maintenance',
            budget: 10000,
            amount: 2400,
            date: '2026-10-09',
            status: 'Approved'
        },
        {
            id: 'EXP-2',
            category: 'Maintenance',
            budget: 10000,
            amount: 1800,
            date: '2026-10-11',
            status: 'Approved'
        }
    ];
    const records = reactive({ budgets: structuredClone(legacy) });
    initializeFinanceData(records, []);
    assert.deepEqual(records.expenses, legacy);
    assert.equal(records.budgets.length, 1);
    assert.equal(records.budgets[0].allocation, 10000);
    assert.equal(records.budgets[0].month, '2026-10');
    initializeFinanceData(records, []);
    assert.equal(records.expenses.length, 2);
    assert.equal(records.budgets.length, 1);
    assert.ok(records.expenseCategories.includes('Maintenance'));
});

test('budget comparisons include only approved spending in the matching category and month', () => {
    const budget = { category: 'Maintenance', month: '2026-10', allocation: 10000 };
    const expenses = [
        { category: 'Maintenance', amount: 2400, date: '2026-10-09', status: 'Approved' },
        { category: 'Maintenance', amount: 6200, date: '2026-10-10', status: 'Pending approval' },
        { category: 'Maintenance', amount: 900, date: '2026-09-10', status: 'Approved' },
        { category: 'Kitchen & feeding', amount: 1500, date: '2026-10-10', status: 'Approved' }
    ];
    assert.deepEqual(spendingFor(budget, expenses), {
        actual: 2400,
        pending: 6200,
        remaining: 7600
    });
    expenses[1].status = 'Approved';
    assert.deepEqual(spendingFor(budget, expenses), { actual: 8600, pending: 0, remaining: 1400 });
});

test('expense category creation normalizes whitespace and rejects duplicates and blank names', () => {
    assert.equal(categoryName('  Student   transport ', ['Maintenance']), 'Student transport');
    assert.throws(() => categoryName(' maintenance ', ['Maintenance']), /already exists/);
    assert.throws(() => categoryName(' ', []), /category name/);
});

test('intentionally emptied budget and expense lists are not reseeded', () => {
    const records = { budgets: [], expenses: [], expenseCategories: ['Transport'] };
    initializeFinanceData(records, [{ id: 'EXP-1', amount: 5 }]);
    assert.deepEqual(records.budgets, []);
    assert.deepEqual(records.expenses, []);
    assert.deepEqual(records.expenseCategories, ['Transport']);
});
