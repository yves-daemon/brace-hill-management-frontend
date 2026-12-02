<script setup>
    import { computed, reactive, ref } from 'vue';
    import { announce, school } from '@/shared/model/school';
    import { persistAcademicWorkspace } from '../workspace';
    import { apiAuthEnabled } from '@/features/auth/model/auth';
    import { activeTermFromDates } from '../terms';

    const terms = computed(() => school.records.academicTerms);
    const editing = ref(null);
    const form = reactive({ year: '', number: '1', start: '', end: '' });
    const error = ref('');

    function edit(term) {
        editing.value = term;
        form.start = term.start;
        form.end = term.end;
        error.value = '';
    }

    async function save() {
        error.value = '';
        const name = editing.value?.name || `${form.year.trim()} · Term ${form.number}`;
        if (!form.start || !form.end || form.start > form.end) {
            error.value = 'Enter a start date on or before the end date.';
            return;
        }
        if (
            !editing.value &&
            (!form.year.trim() ||
                terms.value.some((term) => term.name.toLowerCase() === name.toLowerCase()))
        ) {
            error.value = 'Enter an academic year and term that is not already configured.';
            return;
        }
        const dates = { start: form.start, end: form.end };
        if (editing.value) Object.assign(editing.value, dates);
        else terms.value.push({ name, ...dates });
        if (!(await persistAcademicWorkspace())) {
            if (editing.value) editing.value = terms.value.find((term) => term.name === name);
            error.value = school.notice;
            return;
        }
        if (!apiAuthEnabled) school.records.activeAcademicTerm = activeTermFromDates(terms.value);
        editing.value = null;
        Object.assign(form, { year: '', number: '1', start: '', end: '' });
        announce('Term saved.');
    }

</script>

<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">ACADEMICS</p>
                <h1>Term configuration</h1>
                <p class="subtitle">
                    The active term follows the configured dates in Ghana, including the end date.
                    If dates overlap, the term with the latest start date takes precedence.
                </p>
            </div>
        </div>
        <section class="panel">
            <div class="panel-header"><h2>Academic terms</h2></div>
            <div class="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Term</th>
                            <th>Starts</th>
                            <th>Ends</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="term in terms"
                            :key="term.name"
                        >
                            <td>{{ term.name }}</td>
                            <td>{{ term.start || '—' }}</td>
                            <td>{{ term.end || '—' }}</td>
                            <td>
                                <span
                                    v-if="school.records.activeAcademicTerm === term.name"
                                    class="badge success"
                                >
                                    Active
                                </span>
                            </td>
                            <td>
                                <div class="row-actions">
                                    <button
                                        type="button"
                                        class="button secondary"
                                        @click="edit(term)"
                                    >
                                        Edit dates
                                    </button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
        <form
            class="panel settings-panel term-settings"
            @submit.prevent="save"
        >
            <h2>{{ editing ? `Edit ${editing.name}` : 'Add academic term' }}</h2>
            <div class="form-grid">
                <template v-if="!editing">
                    <label>
                        Academic year
                        <input
                            v-model="form.year"
                            placeholder="2026 / 27"
                            required
                        />
                    </label>
                    <label>
                        Term
                        <select v-model="form.number">
                            <option value="1">Term 1</option>
                            <option value="2">Term 2</option>
                            <option value="3">Term 3</option>
                        </select>
                    </label>
                </template>
                <label>
                    Start date
                    <input
                        v-model="form.start"
                        type="date"
                        required
                    />
                </label>
                <label>
                    End date
                    <input
                        v-model="form.end"
                        type="date"
                        :min="form.start || undefined"
                        required
                    />
                </label>
            </div>
            <p
                v-if="error"
                class="form-error"
                role="alert"
            >
                {{ error }}
            </p>
            <div class="modal-actions">
                <button
                    v-if="editing"
                    type="button"
                    class="button secondary"
                    @click="
                        editing = null;
                        form.start = '';
                        form.end = '';
                        error = '';
                    "
                >
                    Cancel
                </button>
                <button
                    class="button primary"
                    type="submit"
                >
                    Save term
                </button>
            </div>
        </form>
    </section>
</template>
