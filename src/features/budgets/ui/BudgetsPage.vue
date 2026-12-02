<script setup>
    import { computed, ref } from 'vue';
    import ActionButton from '@/shared/ui/ActionButton.vue';
    import { school, money, announce } from '@/shared/model/school';
    import { initializeFinance } from '../store';
    import { spendingFor } from '../model';
    import BudgetModal from './modals/BudgetModal.vue';
    import ConfirmModal from '@/shared/ui/modals/ConfirmModal.vue';
    initializeFinance();
    const search = ref('');
    const month = ref('');
    const editing = ref(undefined);
    const error = ref('');
    const deleting = ref(null);
    const rows = computed(() =>
        school.records.budgets
            .filter(
                (row) =>
                    (!month.value || row.month === month.value) &&
                    `${row.category} ${row.notes || ''}`
                        .toLowerCase()
                        .includes(search.value.toLowerCase())
            )
            .map((row) => ({ ...row, ...spendingFor(row, school.records.expenses) }))
    );
    const total = computed(() => rows.value.reduce((sum, row) => sum + Number(row.allocation), 0));
    const spent = computed(() => rows.value.reduce((sum, row) => sum + row.actual, 0));
    function edit(row = null) {
        editing.value = row ? school.records.budgets.find((item) => item.id === row.id) : null;
        error.value = '';
    }
    function save(form) {
        if (school.role !== 'admin') {
            return;
        }
        if (
            !school.records.expenseCategories.includes(form.category) ||
            !form.month ||
            !Number.isFinite(form.allocation) ||
            form.allocation <= 0
        ) {
            error.value = 'Choose a category and month and enter a positive allocation.';
            return;
        }
        if (
            school.records.budgets.some(
                (row) =>
                    row.id !== editing.value?.id &&
                    row.category === form.category &&
                    row.month === form.month
            )
        ) {
            error.value =
                'A budget already exists for this category and month. Edit the existing allocation.';
            return;
        }
        if (editing.value) {
            Object.assign(editing.value, form);
        } else {
            school.records.budgets.unshift({
                ...form,
                id: `BUD-${crypto.randomUUID().slice(0, 8)}`
            });
        }
        editing.value = undefined;
        announce('Budget allocation saved.');
    }
    function remove() {
        if (school.role !== 'admin') {
            return;
        }
        school.records.budgets = school.records.budgets.filter(
            (row) => row.id !== deleting.value.id
        );
        deleting.value = null;
        announce('Budget removed. Expense records are preserved.');
    }
    function exportReport() {
        const escape = (value) =>
            `"${String(value)
                .replace(/"/g, '""')
                .replace(/^[=+@-]/, "'$&")}"`;
        const data = [
            [
                'Category',
                'Month',
                'Allocation',
                'Approved spending',
                'Pending approval',
                'Remaining'
            ],
            ...rows.value.map((row) => [
                row.category,
                row.month,
                row.allocation,
                row.actual,
                row.pending,
                row.remaining
            ])
        ]
            .map((row) => row.map(escape).join(','))
            .join('\r\n');
        const url = URL.createObjectURL(
            new Blob(['\uFEFF' + data], { type: 'text/csv;charset=utf-8' })
        );
        const link = document.createElement('a');
        link.href = url;
        link.download = 'school-budgets.csv';
        link.click();
        URL.revokeObjectURL(url);
    }
</script>
<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">FINANCE</p>
                <h1>Budgets</h1>
                <p class="subtitle">
                    Plan monthly allocations and compare them with approved spending.
                </p>
            </div>
            <div class="heading-actions">
                <button
                    class="button secondary"
                    @click="exportReport"
                >
                    <i class="pi pi-download" />
                    Export
                </button>
                <button
                    class="button primary"
                    @click="edit()"
                >
                    <i class="pi pi-plus" />
                    Create budget
                </button>
            </div>
        </div>
        <div class="resource-stats">
            <article class="mini-stat">
                <span>Allocated budget</span>
                <strong>{{ money(total) }}</strong>
            </article>
            <article class="mini-stat">
                <span>Approved spending</span>
                <strong>{{ money(spent) }}</strong>
            </article>
            <article class="mini-stat">
                <span>Remaining budget</span>
                <strong>{{ money(total - spent) }}</strong>
            </article>
        </div>
        <div class="info-banner">
            Budgets are set per category and month. Pending expenses are shown separately and do not
            reduce the remaining allocation until approved.
            <RouterLink
                to="/expenses"
                class="text-button"
            >
                Manage expenses
                <i class="pi pi-arrow-right" />
            </RouterLink>
        </div>
        <section class="panel">
            <div class="panel-header">
                <h2>
                    Budget allocations
                    <span class="count-chip">{{ rows.length }}</span>
                </h2>
                <div class="table-filters">
                    <label class="search-box">
                        <i class="pi pi-search" />
                        <input
                            v-model="search"
                            placeholder="Search budgets…"
                            aria-label="Search budgets"
                        />
                    </label>
                    <label>
                        Month
                        <input
                            v-model="month"
                            type="month"
                            aria-label="Filter budgets by month"
                        />
                    </label>
                    <button
                        v-if="month"
                        class="text-button"
                        @click="month = ''"
                    >
                        All months
                    </button>
                </div>
            </div>
            <div class="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Category</th>
                            <th>Month</th>
                            <th>Allocated</th>
                            <th>Approved spending</th>
                            <th>Pending approval</th>
                            <th>Remaining</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="row in rows"
                            :key="row.id"
                        >
                            <td class="record-name">{{ row.category }}</td>
                            <td>{{ row.month }}</td>
                            <td>{{ money(row.allocation) }}</td>
                            <td>{{ money(row.actual) }}</td>
                            <td>{{ money(row.pending) }}</td>
                            <td>
                                <span :class="['badge', row.remaining < 0 ? 'warning' : 'success']">
                                    {{ money(row.remaining) }}
                                </span>
                            </td>
                            <td>
                                <div class="row-actions">
                                    <ActionButton
                                        :label="`Edit ${row.category} budget`"
                                        icon="pi-pencil"
                                        @click="edit(row)"
                                    />
                                    <ActionButton
                                        :label="`Delete ${row.category} budget`"
                                        icon="pi-trash"
                                        destructive
                                        @click="deleting = row"
                                    />
                                </div>
                            </td>
                        </tr>
                        <tr v-if="!rows.length">
                            <td
                                colspan="7"
                                class="empty-state"
                            >
                                No budgets match this view. Create a budget or change your filters.
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
        <BudgetModal
            v-if="editing !== undefined"
            :record="editing"
            :error="error"
            @close="editing = undefined"
            @save="save"
        />
        <ConfirmModal
            v-if="deleting"
            title="Delete budget?"
            :message="`Remove the ${deleting.category} budget for ${deleting.month}? Existing expenses will be preserved.`"
            action="Delete budget"
            destructive
            @close="deleting = null"
            @confirm="remove"
        />
    </section>
</template>
