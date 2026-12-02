import { school } from '@/shared/model/school';
import expenses from '@/features/expenses/config';
import { initializeFinanceData } from './model';
export function initializeFinance() {
    initializeFinanceData(school.records, expenses.seed);
}
