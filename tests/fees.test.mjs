import test from 'node:test';
import assert from 'node:assert/strict';
import { feeBalance, feePaid, openingAllocation } from '../src/features/fees/model.js';

const school = { charge: 'tuition', kind: 'Tuition' };
const feeding = { charge: 'feeding', kind: 'Feeding' };

test('migrates a fully paid legacy account without losing either fee category', () => {
    const row = { tuition: 2400, feeding: 600, paid: 3000, history: [] };
    assert.deepEqual(openingAllocation(row), { Tuition: 2400, Feeding: 600 });
    assert.equal(feeBalance(row, school), 0);
    assert.equal(feeBalance(row, feeding), 0);
});

test('a feeding payment reduces only feeding balance and preserves school balance', () => {
    const row = { tuition: 2200, carried: 200, feeding: 600, paid: 1500, history: [] };
    assert.equal(feeBalance(row, school), 900);
    assert.equal(feeBalance(row, feeding), 600);
    row.paid += 200;
    row.history.push({ amount: 200, kind: 'Feeding' });
    assert.equal(feeBalance(row, school), 900);
    assert.equal(feeBalance(row, feeding), 400);
    assert.equal(feePaid(row, 'Feeding'), 200);
});

test('legacy payment history retains its category while scholarships affect school fees', () => {
    const row = {
        tuition: 2400,
        discount: 600,
        feeding: 600,
        paid: 300,
        history: [{ amount: 300, kind: 'Feeding' }]
    };
    assert.equal(feeBalance(row, school), 1800);
    assert.equal(feeBalance(row, feeding), 300);
});
