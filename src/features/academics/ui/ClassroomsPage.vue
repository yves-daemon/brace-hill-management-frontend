<script setup>
    import ActionButton from '@/shared/ui/ActionButton.vue';
    import { computed, onMounted, ref } from 'vue';
    import { apiAuthEnabled, auth } from '@/features/auth/model/auth';
    import { school, recordsFor, announce } from '@/shared/model/school';
    import studentsModule from '@/features/students/config';
    import { initializeAcademics } from '../setup';
    import { persistAcademicWorkspace } from '../workspace';
    import ClassroomModal from './modals/ClassroomModal.vue';
    initializeAcademics();
    const query = ref('');
    const editing = ref(undefined);
    const error = ref('');
    const people = computed(() => recordsFor(studentsModule));
    const students = computed(() => people.value.filter((person) => person.type === 'Student'));
    const teacherAccounts = ref([]);
    onMounted(async () => {
        if (!apiAuthEnabled) return;
        try {
            teacherAccounts.value = (await auth.listUsers()).filter(
                (user) => user.role === 'teacher'
            );
        } catch (issue) {
            announce(issue.message);
        }
    });
    const teachers = computed(() =>
        apiAuthEnabled
            ? teacherAccounts.value
            : people.value.filter((person) => person.type === 'Teacher')
    );
    const classrooms = computed(() =>
        school.records.classrooms.filter((room) =>
            room.name.toLowerCase().includes(query.value.toLowerCase())
        )
    );
    function teacherName(room) {
        return (
            teachers.value.find((teacher) => teacher.id === room.teacherId)?.name || 'Not assigned'
        );
    }
    function members(room) {
        return students.value.filter((student) => student.class === room.name);
    }
    async function save(form) {
        if (school.role !== 'admin') {
            return;
        }
        const name = form.name.trim();
        if (
            !name ||
            school.records.classrooms.some(
                (room) =>
                    room.id !== editing.value?.id && room.name.toLowerCase() === name.toLowerCase()
            )
        ) {
            error.value = 'Use a unique, non-empty classroom name.';
            return;
        }
        const selected = students.value.filter((student) => form.studentIds.includes(student.id));
        const teacher = teachers.value.find((person) => person.id === form.teacherId);
        if (form.teacherId && !teacher) {
            error.value = 'Select an available teacher account.';
            return;
        }
        if (selected.length > form.capacity) {
            error.value = 'Selected students exceed the classroom capacity.';
            return;
        }
        const previousName = editing.value?.name;
        students.value.forEach((student) => {
            if (form.studentIds.includes(student.id)) {
                student.class = name;
                student.year = form.year;
            } else if (previousName && student.class === previousName) {
                student.class = 'Unassigned';
            }
        });
        const room = {
            name,
            year: form.year.trim(),
            capacity: Number(form.capacity),
            teacherId: form.teacherId,
            subjectIds: form.subjectIds
        };
        if (editing.value) {
            Object.assign(editing.value, room);
        } else {
            school.records.classrooms.push({
                ...room,
                id: `CLS-${crypto.randomUUID().slice(0, 8)}`
            });
        }
        // Teachers may lead multiple classrooms; room.teacherId is the assignment source.
        const id = editing.value?.id;
        if (!(await persistAcademicWorkspace())) {
            if (id) editing.value = school.records.classrooms.find((room) => room.id === id);
            error.value = school.notice;
            return;
        }
        editing.value = undefined;
        error.value = '';
        announce('Classroom and student/teacher assignments saved.');
    }
</script>

<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">ACADEMICS</p>
                <h1>Classrooms</h1>
                <p class="subtitle">
                    Create classrooms and connect each one with its teacher and students.
                </p>
            </div>
            <button
                v-if="school.role === 'admin'"
                class="button primary"
                @click="
                    editing = null;
                    error = '';
                "
            >
                <i class="pi pi-plus" />
                Create classroom
            </button>
        </div>
        <div
            v-if="school.role === 'teacher'"
            class="info-banner"
        >
            Showing classrooms assigned to you. Administrators manage assignments.
        </div>
        <label class="search-box classroom-search">
            <i class="pi pi-search" />
            <input
                v-model="query"
                placeholder="Search classrooms…"
                aria-label="Search classrooms"
            />
        </label>
        <div class="classroom-grid">
            <article
                v-for="room in classrooms"
                :key="room.id"
                class="panel settings-panel"
            >
                <div class="section-heading">
                    <span class="stat-icon"><i class="pi pi-building" /></span>
                    <span class="badge success">{{ room.year }}</span>
                </div>
                <h2>{{ room.name }}</h2>
                <p class="helper">Class teacher · {{ teacherName(room) }}</p>
                <div class="classroom-count">
                    <strong>{{ members(room).length }}</strong>
                    <span>/ {{ room.capacity }} students</span>
                </div>
                <ul class="classroom-roster">
                    <li
                        v-for="student in members(room)"
                        :key="student.id"
                    >
                        {{ student.name }}
                        <small>{{ student.id }}</small>
                    </li>
                </ul>
                <p
                    v-if="!members(room).length"
                    class="helper"
                >
                    No students assigned yet.
                </p>
                <ActionButton
                    v-if="school.role === 'admin'"
                    :label="`Edit and assign people to ${room.name}`"
                    icon="pi-user-edit"
                    @click="
                        editing = room;
                        error = '';
                    "
                />
            </article>
        </div>
        <p
            v-if="!classrooms.length"
            class="empty-state"
        >
            No classrooms match your view.
        </p>
        <ClassroomModal
            v-if="editing !== undefined"
            :classroom="editing"
            :students="students"
            :teachers="teachers"
            :subjects="school.records.subjectCatalog || []"
            :error="error"
            @close="
                editing = undefined;
                error = '';
            "
            @save="save"
        />
    </section>
</template>
