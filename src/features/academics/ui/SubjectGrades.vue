<script setup>
    import { school } from '@/shared/model/school';
    import { gradeFor, workbookScoring } from '../model';

    defineProps({ rows: { type: Array, required: true } });
</script>

<template>
    <div class="table-scroll">
        <table aria-label="Subject grades">
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Teacher</th>
                    <th>Class score</th>
                    <th>Exam score</th>
                    <th>Total and grade</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                <tr
                    v-for="row in rows"
                    :key="row.id"
                >
                    <td class="record-name">{{ row.subject }}</td>
                    <td>{{ row.teacher || '—' }}</td>
                    <td>
                        {{ row.assessment ?? '—' }} /
                        {{ row.scoring === workbookScoring ? 60 : 40 }}
                    </td>
                    <td>
                        {{ row.exam ?? '—' }} / {{ row.scoring === workbookScoring ? 100 : 60 }}
                    </td>
                    <td>
                        {{ gradeFor(row, school.records.grading, school.records.workbookGrading) }}
                    </td>
                    <td>
                        <span
                            :class="['badge', row.status === 'Finalized' ? 'success' : 'warning']"
                        >
                            {{ row.status || 'Draft' }}
                        </span>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
