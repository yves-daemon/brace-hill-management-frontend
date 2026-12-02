<script setup>
    import { computed } from 'vue';
    import { school } from '@/shared/model/school';

    const props = defineProps({ groups: { type: Array, required: true }, reportCards: Boolean });
    const emit = defineEmits(['open']);
    const classes = computed(() => {
        const byClass = new Map(
            (school.records.classrooms || []).map(({ name }) => [
                name,
                { name, learners: new Set(), teachers: new Set(), total: 0, ready: 0 }
            ])
        );
        for (const group of props.groups) {
            const name = group.class;
            if (!byClass.has(name))
                byClass.set(name, {
                    name,
                    learners: new Set(),
                    teachers: new Set(),
                    total: 0,
                    ready: 0
                });
            const entry = byClass.get(name);
            entry.learners.add(group.studentId || group.name);
            for (const mark of group.rows) if (mark.teacher) entry.teachers.add(mark.teacher);
            entry.total += props.reportCards ? 1 : group.rows.length;
            entry.ready += Number(group.ready ?? false);
        }
        return [...byClass.values()].sort((a, b) =>
            a.name.localeCompare(b.name, undefined, { numeric: true })
        );
    });
</script>

<template>
    <div class="table-scroll">
        <table>
            <thead>
                <tr>
                    <th>Classroom</th>
                    <th>Teachers</th>
                    <th>Students with marks</th>
                    <th>{{ reportCards ? 'Term reports' : 'Subject marks' }}</th>
                    <th v-if="reportCards">Ready to print</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                <tr
                    v-for="room in classes"
                    :key="room.name"
                >
                    <td class="record-name">{{ room.name }}</td>
                    <td>{{ [...room.teachers].join(', ') || '—' }}</td>
                    <td>{{ room.learners.size }}</td>
                    <td>{{ room.total }}</td>
                    <td v-if="reportCards">{{ room.ready }}</td>
                    <td>
                        <button
                            class="button secondary"
                            type="button"
                            :aria-label="`View ${room.name} details`"
                            @click="emit('open', room.name)"
                        >
                            View details
                        </button>
                    </td>
                </tr>
                <tr v-if="!classes.length">
                    <td
                        :colspan="reportCards ? 6 : 5"
                        class="empty-state"
                    >
                        No classrooms or marks to show.
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
