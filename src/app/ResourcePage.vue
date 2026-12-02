<script setup>
    import { computed, ref, watch } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { school, recordsFor, announce, money } from '@/shared/model/school';
    import RecordModal from './ui/modals/RecordModal.vue';
    import ExpenseModal from '@/features/expenses/ui/modals/ExpenseModal.vue';
    import MonthFilter from '@/shared/ui/MonthFilter.vue';
    import ActionButton from '@/shared/ui/ActionButton.vue';
    import ConfirmModal from '@/shared/ui/modals/ConfirmModal.vue';
    import PaymentModal from '@/features/fees/ui/modals/PaymentModal.vue';
    import PaymentHistoryModal from '@/features/fees/ui/modals/PaymentHistoryModal.vue';
    import FeePlansModal from '@/features/fees/ui/modals/FeePlansModal.vue';
    import { openingAllocation, feePaid, feeBalance } from '@/features/fees/model';
    import MovementModal from '@/features/inventory/ui/modals/MovementModal.vue';
    import {
        competitionRank,
        gradeFor,
        groupAssessments,
        isSubmittedAssessment,
        ordinal,
        scoreFor,
        subjectKey,
        workbookGrade,
        workbookScoring
    } from '@/features/academics/model';
    import ClassScoreSheet from '@/features/academics/ui/modals/ClassScoreSheet.vue';
    import ReportCardModal from '@/features/academics/ui/modals/ReportCardModal.vue';
    import StudentScoresModal from '@/features/academics/ui/modals/StudentScoresModal.vue';
    import ClassDirectory from '@/features/academics/ui/ClassDirectory.vue';
    import {
        persistAcademicWorkspace,
        refreshAcademicWorkspace
    } from '@/features/academics/workspace';
    import {
        classroomTeacher,
        mayAccessClass,
        mayEnterMarks
    } from '@/features/academics/classroomScope';

    const props = defineProps({ module: Object });
    const route = useRoute();
    const router = useRouter();
    const records = computed(() => {
        const rows = recordsFor(props.module);
        if (props.module.feeType) {
            rows.forEach(openingAllocation);
        }
        return rows;
    });
    const search = ref('');
    const filter = ref('All statuses');
    const editing = ref(undefined);
    const formError = ref('');
    const classroomNames = computed(() => [
        ...new Set((school.records.classrooms || []).map(({ name }) => name))
    ]);
    const formModule = computed(() => {
        if (props.module.directory !== 'students') return props.module;
        const existing = editing.value?.class;
        const options =
            existing && !classroomNames.value.includes(existing)
                ? [...classroomNames.value, existing]
                : classroomNames.value;
        return {
            ...props.module,
            fields: props.module.fields.map((field) =>
                field.key === 'class'
                    ? {
                          ...field,
                          options,
                          default: '',
                          placeholder: 'Select a classroom',
                          emptyMessage:
                              'Create a classroom under Academic setup before registering students.'
                      }
                    : field
            )
        };
    });
    watch(editing, () => {
        formError.value = '';
    });
    const payment = ref(null);
    const history = ref(null);
    const confirmation = ref(null);
    const settings = ref(null);
    const movement = ref(null);
    const report = ref(null);
    const scoreSheetOpen = ref(false);
    const month = ref('');
    const term = ref('');
    const isAcademics = computed(() => props.module.key === 'academics');
    const selectedClass = computed(() =>
        isAcademics.value && school.role === 'admin' && typeof route.query.class === 'string'
            ? route.query.class
            : ''
    );
    const showClassDirectory = computed(
        () => isAcademics.value && school.role === 'admin' && !selectedClass.value
    );
    function openClass(name) {
        return router.push({ path: '/academics/assessments', query: name ? { class: name } : {} });
    }
    const terms = computed(() => [
        ...new Set([
            ...(school.records.academicTerms || []).map(({ name }) => name),
            ...records.value.map((row) => row.term).filter(Boolean)
        ])
    ]);
    const directoryColumns = computed(() =>
        isAcademics.value
            ? ['name', 'class', 'term', 'subjectsEntered', 'status']
            : props.module.columns
    );
    const gradeScale = computed(() => school.records.grading || { a: 80, b: 70, c: 60, d: 50 });
    const canManage = computed(
        () => school.role === 'admin' || ['academics', 'communications'].includes(props.module.key)
    );
    const directoryRecords = computed(() =>
        records.value.filter((row) => {
            if (isAcademics.value && school.role === 'admin') return isSubmittedAssessment(row);
            if (props.module.directory === 'students') return row.type === 'Student';
            return true;
        })
    );
    const matchingRecords = computed(() =>
        directoryRecords.value.filter((row) => {
            const matchesRole = !isAcademics.value || mayAccessClass(school, row.class);
            const searchable = isAcademics.value
                ? `${row.name} ${row.studentId || ''}`
                : Object.values(row).join(' ');
            const query = search.value.trim().toLowerCase().split(/\s+/);
            return (
                matchesRole &&
                (!month.value || String(row.date || '').startsWith(month.value)) &&
                (!isAcademics.value || !term.value || row.term === term.value) &&
                (!isAcademics.value || !selectedClass.value || row.class === selectedClass.value) &&
                (isAcademics.value
                    ? query.every((part) => searchable.toLowerCase().includes(part))
                    : searchable.toLowerCase().includes(search.value.toLowerCase()))
            );
        })
    );
    const matchesStatus = (row) => filter.value === 'All statuses' || status(row) === filter.value;
    const visible = computed(() => matchingRecords.value.filter(matchesStatus));
    const directoryRows = computed(() => {
        if (!isAcademics.value) return visible.value;
        return [...groupAssessments(matchingRecords.value)]
            .filter(([, rows]) => rows.some(matchesStatus))
            .map(([id, assessmentRows]) => ({
                ...assessmentRows[0],
                id,
                assessmentRows,
                subjectsEntered: assessmentRows.length,
                status:
                    new Set(assessmentRows.map(status)).size > 1
                        ? 'Mixed'
                        : status(assessmentRows[0])
            }));
    });
    const assessmentGroups = computed(() =>
        isAcademics.value
            ? groupAssessments(
                  directoryRecords.value.filter((row) => mayAccessClass(school, row.class))
              ).size
            : directoryRecords.value.length
    );
    const statuses = computed(() => [...new Set(directoryRecords.value.map(status))]);
    const balance = (row) =>
        props.module.feeType
            ? feeBalance(row, props.module.feeType)
            : Math.max(
                  0,
                  Number(row.tuition || 0) +
                      Number(row.feeding || 0) +
                      Number(row.carried || 0) -
                      Number(row.discount || 0) -
                      Number(row.paid || 0)
              );
    function status(row) {
        if (props.module.key === 'fees') {
            const paid = props.module.feeType
                ? feePaid(row, props.module.feeType.kind)
                : Number(row.paid);
            return balance(row) === 0 ? 'Paid' : paid > 0 ? 'Partial' : 'Outstanding';
        }
        return row.status || 'Draft';
    }
    function value(row, key) {
        if (key === 'status') {
            return status(row);
        }
        if (key === 'balance') {
            return money(balance(row));
        }
        if (key === 'paid' && props.module.feeType) {
            return money(feePaid(row, props.module.feeType.kind));
        }
        if (key === 'net') {
            return money(
                Number(row.salary || 0) + Number(row.allowances || 0) - Number(row.deductions || 0)
            );
        }
        if (key === 'grade') {
            return gradeFor(row, gradeScale.value, school.records.workbookGrading);
        }
        if (key === 'position') {
            const peers = records.value.filter(
                (peer) =>
                    peer.class === row.class &&
                    mayAccessClass(school, peer.class) &&
                    peer.term === row.term &&
                    peer.scoring === row.scoring &&
                    subjectKey(peer.subject) === subjectKey(row.subject)
            );
            return ordinal(
                competitionRank(
                    scoreFor(row).total,
                    peers.map((peer) => scoreFor(peer).total)
                )
            );
        }
        if (props.module.key === 'academics' && ['assessment', 'exam'].includes(key)) {
            const max =
                row.scoring === workbookScoring
                    ? key === 'assessment'
                        ? 60
                        : 100
                    : key === 'assessment'
                      ? 40
                      : 60;
            return `${row[key] ?? '—'} / ${max}`;
        }
        if (
            [
                'tuition',
                'feeding',
                'paid',
                'salary',
                'allowances',
                'deductions',
                'budget',
                'amount'
            ].includes(key)
        ) {
            return money(row[key]);
        }
        return row[key] || '—';
    }
    function label(key) {
        return (
            props.module.fields.find((field) => field.key === key)?.label.replace(/ \(.*\)/, '') ||
            {
                id: 'Reference',
                balance: 'Balance',
                grade: 'Total / grade',
                position: 'Subject position',
                subjectsEntered: 'Subjects entered',
                net: 'Net salary',
                status: 'Status',
                paid: 'Paid'
            }[key] ||
            key
        );
    }
    const sharesDirectory = () => ['students', 'subjectCatalog'].includes(props.module.key);
    async function save(form) {
        if (!canManage.value) {
            return;
        }
        if (props.module.directory === 'students') {
            if (!classroomNames.value.includes(form.class) && form.class !== editing.value?.class) {
                formError.value = 'Select a configured classroom.';
                return;
            }
            form.type = 'Student';
        }
        if (props.module.key === 'students' && form.type === 'Teacher') {
            form.email = form.email.trim().toLowerCase();
            if (
                form.email &&
                records.value.some(
                    (person) =>
                        person.id !== editing.value?.id &&
                        person.type === 'Teacher' &&
                        person.email?.trim().toLowerCase() === form.email
                )
            ) {
                formError.value = 'That school account email is linked to another teacher.';
                return;
            }
        }
        if (
            props.module.key === 'expenses' &&
            (!form.name.trim() ||
                !form.requestedBy.trim() ||
                !school.records.expenseCategories.includes(form.category) ||
                !Number.isFinite(form.amount) ||
                form.amount <= 0)
        ) {
            formError.value =
                'Enter an expense description, category, positive amount and requester.';
            return;
        }
        if (props.module.key === 'subjectCatalog') {
            form.name = form.name.trim();
            form.code = form.code.trim().toUpperCase();
            if (!form.name || !form.code) {
                formError.value = 'Enter a subject name and code.';
                return;
            }
        }
        if (
            props.module.key === 'subjectCatalog' &&
            records.value.some(
                (row) =>
                    row.id !== editing.value?.id &&
                    (row.name.toLowerCase() === form.name.trim().toLowerCase() ||
                        row.code.toLowerCase() === form.code.trim().toLowerCase())
            )
        ) {
            formError.value = 'A subject with this name or code already exists.';
            return;
        }
        const original =
            editing.value ||
            (props.module.feeType
                ? records.value.find(
                      (row) => row.studentId === form.studentId && row.term === form.term
                  )
                : null);
        if (original) {
            Object.assign(original, form);
        } else {
            const id =
                props.module.key === 'students'
                    ? `${form.type === 'Student' ? 'STU' : 'EMP'}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
                    : `${props.module.key.slice(0, 3).toUpperCase()}-${crypto.randomUUID().slice(0, 8)}`;
            records.value.unshift({ ...form, id, status: form.status || 'Draft' });
        }
        const row = original || records.value[0];
        if (props.module.key === 'expenses') {
            row.status = Number(row.amount) >= 5000 ? 'Pending approval' : 'Approved';
        }
        if (sharesDirectory() && !(await persistAcademicWorkspace())) {
            if (original) editing.value = records.value.find((record) => record.id === original.id);
            formError.value = school.notice;
            return;
        }
        editing.value = undefined;
        announce(sharesDirectory() ? 'Changes saved.' : 'Changes saved to this demo workspace.');
    }
    function confirm(title, message, action, callback, destructive = false) {
        confirmation.value = { title, message, action, callback, destructive };
    }
    function completeConfirmation() {
        confirmation.value.callback();
        confirmation.value = null;
    }
    function remove(row) {
        confirm(
            'Delete record?',
            `Remove ${row.name}? This cannot be undone in this workspace.`,
            'Delete record',
            async () => {
                records.value.splice(records.value.indexOf(row), 1);
                if (sharesDirectory() && !(await persistAcademicWorkspace())) return;
                announce('Record deleted.');
            },
            true
        );
    }
    function promote(row) {
        const grade = Number(row.class.match(/Grade (\d+)/)?.[1]);
        if (!grade) {
            announce('Set a numbered Grade before promotion.');
            return;
        }
        confirm(
            'Promote student?',
            `${row.name} will move to Grade ${grade + 1}. Their permanent ID stays ${row.id}.`,
            'Promote student',
            async () => {
                row.class = `Grade ${grade + 1}`;
                if (!(await persistAcademicWorkspace())) return;
                announce('Student promoted. Permanent ID preserved.');
            }
        );
    }
    function pay(details) {
        if (details.amount <= 0 || details.amount > balance(payment.value)) {
            return;
        }
        const row = payment.value;
        openingAllocation(row);
        if (props.module.feeType) {
            details.kind = props.module.feeType.kind;
        }
        row.paid = Number(row.paid || 0) + details.amount;
        row.history ||= [];
        row.history.push({
            ...details,
            id: `RCP-${crypto.randomUUID().slice(0, 8)}`,
            date: new Date().toISOString().slice(0, 10)
        });
        payment.value = null;
        history.value = row;
        announce('Payment recorded. Your receipt is ready.');
    }
    function saveMovement(changes) {
        if (school.role !== 'admin') {
            return;
        }
        Object.assign(movement.value, changes);
        movement.value = null;
        announce('Asset movement recorded.');
    }
    function canSubmitMark(mark) {
        return (
            school.role === 'teacher' &&
            status(mark) === 'Draft' &&
            mayEnterMarks(school, mark.class, mark.term) &&
            mark.teacher === classroomTeacher(school)?.name
        );
    }
    function transition(row, next) {
        const source = next === 'Submitted' ? 'Draft' : 'Submitted';
        const targets = row.assessmentRows?.filter((mark) =>
            next === 'Submitted'
                ? canSubmitMark(mark)
                : school.role === 'admin' && status(mark) === source
        ) || [row];
        if (!targets.length) return;
        confirm(
            `${next === 'Demo sent' ? 'Simulate sending message' : next + ' record'}?`,
            next === 'Demo sent'
                ? 'This demo marks the message as sent. No email or SMS will be delivered.'
                : row.assessmentRows
                  ? `Update ${targets.length} ${source.toLowerCase()} subject marks for ${row.name} to ${next.toLowerCase()}?`
                  : `Update ${row.name} to ${next.toLowerCase()}?`,
            'Confirm',
            async () => {
                for (const mark of targets) {
                    if (next === 'Finalized') {
                        mark.finalGrade = gradeFor(
                            mark,
                            gradeScale.value,
                            school.records.workbookGrading
                        );
                        if (mark.scoring === workbookScoring) {
                            mark.finalReportGrade = workbookGrade(
                                mark,
                                true,
                                school.records.workbookGrading
                            );
                        }
                    }
                    mark.status = next;
                }
                if (row.assessmentRows && !(await persistAcademicWorkspace())) return;
                announce(`Record updated: ${next}.`);
            }
        );
    }
    function removeUnfinalizedMarks(row) {
        const targets = row.assessmentRows.filter((mark) => status(mark) !== 'Finalized');
        confirm(
            'Delete unfinalized marks?',
            `Delete ${targets.length} unfinalized subject marks for ${row.name} in ${row.term}?`,
            'Delete marks',
            async () => {
                for (const mark of targets) {
                    const index = records.value.indexOf(mark);
                    if (index !== -1 && status(mark) !== 'Finalized')
                        records.value.splice(index, 1);
                }
                if (!(await persistAcademicWorkspace())) return;
                announce('Unfinalized marks deleted.');
            },
            true
        );
    }
    function exportRows(
        rows = visible.value,
        filename = props.module.directory || props.module.key
    ) {
        const columns = props.module.columns;
        const escape = (input) =>
            `"${String(input)
                .replace(/"/g, '""')
                .replace(/^[=+@-]/, "'$&")}"`;
        const csv = [
            columns.map(label),
            ...rows.map((row) => columns.map((key) => value(row, key)))
        ]
            .map((row) => row.map(escape).join(','))
            .join('\r\n');
        const url = URL.createObjectURL(
            new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
        );
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        announce('Export downloaded.');
    }
</script>

<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">SCHOOL WORKSPACE</p>
                <h1>{{ module.title }}</h1>
                <p class="subtitle">{{ module.description }}</p>
            </div>
            <div class="heading-actions">
                <button
                    v-if="isAcademics && school.role === 'teacher'"
                    class="button secondary"
                    @click="scoreSheetOpen = true"
                >
                    Class score sheet
                </button>
                <button
                    v-if="isAcademics && school.role === 'admin'"
                    type="button"
                    class="button secondary"
                    @click="refreshAcademicWorkspace"
                >
                    Refresh
                </button>
                <button
                    class="button secondary"
                    @click="exportRows()"
                >
                    <i class="pi pi-download" />
                    Export
                </button>
                <button
                    v-if="canManage"
                    class="button primary"
                    @click="editing = null"
                >
                    <i class="pi pi-plus" />
                    {{ module.action }}
                </button>
            </div>
        </div>
        <div
            v-if="school.role === 'admin'"
            class="module-tools"
        >
            <button
                v-if="module.key === 'fees'"
                class="button secondary"
                @click="settings = 'fees'"
            >
                Class & term fee plans
            </button>
            <template v-if="module.key === 'academics'">
                <RouterLink
                    class="button secondary"
                    to="/academics/grades"
                >
                    View grading rules
                </RouterLink>
                <RouterLink
                    class="button secondary"
                    to="/academics/subjects"
                >
                    Subjects
                </RouterLink>
                <RouterLink
                    class="button secondary"
                    to="/academics/terms"
                >
                    Term configuration
                </RouterLink>
            </template>
        </div>
        <div
            v-if="module.key === 'academics'"
            class="info-banner"
        >
            <i class="pi pi-info-circle" />
            Classwork / 60 and exams / 100 each contribute 50 marks. Teacher submits → administrator
            reviews → finalized report.
        </div>
        <div
            v-if="module.key === 'communications'"
            class="info-banner"
        >
            <i class="pi pi-info-circle" />
            Demo delivery only. Save drafts and simulate email or SMS; no messages leave this
            browser.
        </div>
        <div
            v-if="module.key === 'expenses'"
            class="info-banner"
        >
            <i class="pi pi-info-circle" />
            Expenses ≥ GHS 5,000 require approval. Filter by month and export for monthly financial
            reporting.
        </div>
        <div
            v-if="school.role === 'teacher' && !canManage"
            class="info-banner"
        >
            Teacher view · Directory and asset custody are read-only. Ask an administrator to make
            changes.
        </div>
        <div class="resource-stats">
            <article class="mini-stat">
                <span>Total records</span>
                <strong>{{ assessmentGroups }}</strong>
            </article>
            <article class="mini-stat">
                <span>Matching your filters</span>
                <strong>{{ directoryRows.length }}</strong>
            </article>
            <article class="mini-stat">
                <span>{{ module.key === 'fees' ? 'Outstanding balance' : 'Academic period' }}</span>
                <strong>
                    {{
                        module.key === 'fees'
                            ? money(records.reduce((sum, row) => sum + balance(row), 0))
                            : (isAcademics && school.records.activeAcademicTerm) ||
                              '2026 / 27 · Term 1'
                    }}
                </strong>
            </article>
        </div>
        <section class="panel">
            <div
                :class="['panel-header', { 'expense-directory-header': module.key === 'expenses' }]"
            >
                <h2>
                    {{
                        showClassDirectory
                            ? 'Class assessments'
                            : selectedClass || module.title + ' directory'
                    }}
                    <span class="count-chip">{{ directoryRows.length }}</span>
                </h2>
                <div
                    :class="[
                        'table-filters',
                        { 'expense-directory-filters': module.key === 'expenses' }
                    ]"
                >
                    <label class="search-box">
                        <i class="pi pi-search" />
                        <input
                            v-model="search"
                            :placeholder="
                                isAcademics
                                    ? 'Search student name or ID…'
                                    : `Search ${module.title.toLowerCase()}…`
                            "
                            :aria-label="isAcademics ? 'Search students' : 'Search records'"
                        />
                    </label>
                    <MonthFilter
                        v-if="module.key === 'expenses' || module.key === 'salaries'"
                        v-model="month"
                    />
                    <select
                        v-if="isAcademics"
                        v-model="term"
                        aria-label="Filter by term"
                    >
                        <option value="">All terms</option>
                        <option
                            v-for="name in terms"
                            :key="name"
                            :value="name"
                        >
                            {{ name }}
                        </option>
                    </select>
                    <select
                        v-model="filter"
                        aria-label="Filter by status"
                    >
                        <option>All statuses</option>
                        <option
                            v-for="item in statuses"
                            :key="item"
                        >
                            {{ item }}
                        </option>
                    </select>
                </div>
            </div>
            <ClassDirectory
                v-if="showClassDirectory"
                :groups="directoryRows.map((row) => ({ ...row, rows: row.assessmentRows }))"
                @open="openClass"
            />
            <div
                v-else
                class="table-scroll"
            >
                <table>
                    <thead>
                        <tr>
                            <th
                                v-for="column in directoryColumns"
                                :key="column"
                            >
                                {{ label(column) }}
                            </th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="row in directoryRows"
                            :key="row.id"
                        >
                            <td
                                v-for="column in directoryColumns"
                                :key="column"
                            >
                                <span
                                    v-if="column === 'status'"
                                    :class="[
                                        'badge',
                                        [
                                            'Paid',
                                            'Active',
                                            'Good',
                                            'Approved',
                                            'Finalized',
                                            'Demo sent'
                                        ].includes(status(row))
                                            ? 'success'
                                            : 'warning'
                                    ]"
                                >
                                    {{ status(row) }}
                                </span>
                                <span
                                    v-else
                                    :class="{ 'record-name': column === 'name' }"
                                >
                                    {{ value(row, column) }}
                                </span>
                            </td>
                            <td>
                                <div class="row-actions">
                                    <ActionButton
                                        v-if="module.key === 'inventory' && canManage"
                                        label="Asset movements"
                                        icon="pi-arrows-h"
                                        @click="movement = row"
                                    />
                                    <ActionButton
                                        v-if="
                                            canManage &&
                                            (isAcademics
                                                ? school.role === 'admin' ||
                                                  (mayEnterMarks(school, row.class, row.term) &&
                                                      row.assessmentRows.some(canSubmitMark))
                                                : row.status !== 'Finalized')
                                        "
                                        :label="`Edit ${row.name}`"
                                        icon="pi-pencil"
                                        @click="editing = row"
                                    />
                                    <ActionButton
                                        v-if="
                                            module.key === 'students' &&
                                            row.type === 'Student' &&
                                            canManage
                                        "
                                        :label="`Promote ${row.name}`"
                                        icon="pi-arrow-up"
                                        @click="promote(row)"
                                    />
                                    <template v-if="module.key === 'fees'">
                                        <ActionButton
                                            v-if="balance(row) > 0"
                                            label="Record payment"
                                            icon="pi-wallet"
                                            @click="payment = row"
                                        />
                                        <ActionButton
                                            label="Payment history and receipts"
                                            icon="pi-history"
                                            @click="history = row"
                                        />
                                    </template>
                                    <template v-if="module.key === 'academics'">
                                        <RouterLink
                                            class="button secondary"
                                            :to="{
                                                name: 'assessment-grades',
                                                query: {
                                                    group: row.id,
                                                    ...(selectedClass && { class: selectedClass })
                                                }
                                            }"
                                            :aria-label="`View grades for ${row.name}`"
                                        >
                                            View grades
                                        </RouterLink>
                                        <ActionButton
                                            v-if="
                                                row.assessmentRows.some(canSubmitMark) && canManage
                                            "
                                            label="Submit"
                                            icon="pi-send"
                                            @click="transition(row, 'Submitted')"
                                        />
                                        <template
                                            v-if="
                                                row.assessmentRows.some(
                                                    (mark) => status(mark) === 'Submitted'
                                                ) && school.role === 'admin'
                                            "
                                        >
                                            <ActionButton
                                                label="Finalize assessment"
                                                icon="pi-check-circle"
                                                @click="transition(row, 'Finalized')"
                                            />
                                            <ActionButton
                                                label="Return to draft"
                                                icon="pi-undo"
                                                @click="transition(row, 'Draft')"
                                            />
                                        </template>
                                        <ActionButton
                                            :label="
                                                row.status === 'Finalized'
                                                    ? 'View report card'
                                                    : 'Preview report card'
                                            "
                                            icon="pi-file"
                                            @click="report = row"
                                        />
                                        <ActionButton
                                            v-if="
                                                school.role === 'admin' &&
                                                row.status !== 'Finalized'
                                            "
                                            label="Delete unfinalized marks"
                                            icon="pi-trash"
                                            destructive
                                            @click="removeUnfinalizedMarks(row)"
                                        />
                                    </template>
                                    <ActionButton
                                        v-if="
                                            module.key === 'expenses' &&
                                            row.status === 'Pending approval'
                                        "
                                        label="Approve expense"
                                        icon="pi-check"
                                        @click="transition(row, 'Approved')"
                                    />
                                    <ActionButton
                                        v-if="module.key === 'salaries' && row.status === 'Pending'"
                                        label="Mark salary as paid"
                                        icon="pi-money-bill"
                                        @click="transition(row, 'Paid')"
                                    />
                                    <ActionButton
                                        v-if="
                                            module.key === 'communications' &&
                                            row.status === 'Draft'
                                        "
                                        label="Simulate sending message"
                                        icon="pi-envelope"
                                        @click="transition(row, 'Demo sent')"
                                    />
                                    <ActionButton
                                        v-if="
                                            school.role === 'admin' &&
                                            row.status !== 'Finalized' &&
                                            !isAcademics &&
                                            !module.feeType
                                        "
                                        :label="`Delete ${row.name}`"
                                        icon="pi-trash"
                                        destructive
                                        @click="remove(row)"
                                    />
                                </div>
                            </td>
                        </tr>
                        <tr v-if="!directoryRows.length">
                            <td
                                :colspan="directoryColumns.length + 1"
                                class="empty-state"
                            >
                                No matching records. Try another search or add a new record.
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="table-footer">
                <button
                    v-if="selectedClass"
                    class="button secondary"
                    type="button"
                    @click="openClass('')"
                >
                    Back to classes
                </button>
                <span v-else>
                    Showing {{ directoryRows.length }} of {{ assessmentGroups }} records
                </span>
                <span>Changes are saved automatically</span>
            </div>
        </section>
        <RecordModal
            v-if="editing !== undefined && !['expenses', 'academics'].includes(module.key)"
            :module="formModule"
            :record="editing"
            :error="formError"
            @close="editing = undefined"
            @save="save"
        />
        <StudentScoresModal
            v-if="editing !== undefined && module.key === 'academics'"
            :record="editing"
            :initial-class="selectedClass"
            :records="records"
            @close="editing = undefined"
            @saved="
                (record) => {
                    editing = undefined;
                    report = record;
                }
            "
        />
        <ExpenseModal
            v-if="editing !== undefined && module.key === 'expenses'"
            :record="editing"
            :error="formError"
            @close="editing = undefined"
            @save="save"
        />
        <ConfirmModal
            v-if="confirmation"
            v-bind="confirmation"
            @close="confirmation = null"
            @confirm="completeConfirmation"
        />
        <PaymentModal
            v-if="payment"
            :record="payment"
            :balance="balance(payment)"
            :category="module.feeType?.kind"
            @close="payment = null"
            @save="pay"
        />
        <PaymentHistoryModal
            v-if="history"
            :record="history"
            :category="module.feeType?.kind"
            @close="history = null"
        />
        <FeePlansModal
            v-if="settings === 'fees'"
            @close="settings = null"
        />
        <MovementModal
            v-if="movement"
            :record="movement"
            @close="movement = null"
            @save="saveMovement"
        />
        <ReportCardModal
            v-if="report"
            :record="report"
            :submitted-only="isAcademics && school.role === 'admin'"
            @close="report = null"
        />
        <ClassScoreSheet
            v-if="scoreSheetOpen"
            :records="records"
            @close="scoreSheetOpen = false"
            @saved="
                (record) => {
                    scoreSheetOpen = false;
                    report = record;
                }
            "
        />
    </section>
</template>
