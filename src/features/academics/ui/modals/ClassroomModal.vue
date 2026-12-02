<script setup>
    import { computed, reactive, ref } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    const props = defineProps({
        classroom: Object,
        teachers: Array,
        subjects: Array,
        students: Array,
        error: String
    });
    const emit = defineEmits(['close', 'save']);
    const query = ref('');
    const subjectsEdited = ref(false);
    const form = reactive({
        name: props.classroom?.name || '',
        year: props.classroom?.year || '2026 / 27',
        capacity: props.classroom?.capacity || 30,
        teacherId: props.classroom?.teacherId || '',
        subjectIds: [...(props.classroom?.subjectIds || [])],
        studentIds: props.classroom
            ? props.students
                  .filter((student) => student.class === props.classroom.name)
                  .map((student) => student.id)
            : []
    });
    const visible = computed(() =>
        props.students.filter((student) =>
            `${student.name} ${student.id}`.toLowerCase().includes(query.value.toLowerCase())
        )
    );
</script>

<template>
    <BaseModal
        :title="classroom ? 'Edit classroom & assignments' : 'Create classroom'"
        @close="emit('close')"
    >
        <form
            @submit.prevent="
                emit('save', {
                    ...form,
                    studentIds: [...form.studentIds],
                    subjectIds:
                        !classroom || subjectsEdited ? [...form.subjectIds] : classroom.subjectIds
                })
            "
        >
            <div class="form-grid">
                <label>
                    Classroom name
                    <input
                        v-model="form.name"
                        required
                        maxlength="80"
                    />
                </label>
                <label>
                    Academic year
                    <input
                        v-model="form.year"
                        required
                    />
                </label>
                <label>
                    Capacity
                    <input
                        v-model.number="form.capacity"
                        type="number"
                        min="1"
                        step="1"
                        required
                    />
                </label>
                <label>
                    Class teacher
                    <select v-model="form.teacherId">
                        <option value="">Not assigned</option>
                        <option
                            v-for="teacher in teachers"
                            :key="teacher.id"
                            :value="teacher.id"
                        >
                            {{ teacher.name }}
                        </option>
                    </select>
                </label>
            </div>
            <div class="assignment-heading"><h3>Assign subjects</h3></div>
            <div class="student-picker">
                <label
                    v-for="subject in subjects"
                    :key="subject.id"
                    class="student-option"
                >
                    <input
                        v-model="form.subjectIds"
                        type="checkbox"
                        :value="subject.id"
                        @change="subjectsEdited = true"
                    />
                    <span>
                        {{ subject.name }}{{ subject.status === 'Inactive' ? ' (inactive)' : '' }}
                    </span>
                </label>
                <p
                    v-if="!subjects.length"
                    class="helper"
                >
                    Create subjects under Academic setup first.
                </p>
            </div>
            <div class="assignment-heading">
                <h3>Assign students</h3>
                <span class="badge success">
                    {{ form.studentIds.length }} / {{ form.capacity }}
                </span>
            </div>
            <input
                v-model="query"
                type="search"
                placeholder="Search student name or ID"
                aria-label="Search students to assign"
                class="assignment-search"
            />
            <div class="student-picker">
                <label
                    v-for="student in visible"
                    :key="student.id"
                    class="student-option"
                >
                    <input
                        v-model="form.studentIds"
                        type="checkbox"
                        :value="student.id"
                    />
                    <span>
                        {{ student.name }}
                        <small>{{ student.id }} · {{ student.class || 'Unassigned' }}</small>
                    </span>
                </label>
                <p
                    v-if="!visible.length"
                    class="helper"
                >
                    No students match your search.
                </p>
            </div>
            <p class="helper">
                Selecting a student moves them from their current classroom. Unchecked current
                students become unassigned. Permanent student IDs stay unchanged.
            </p>
            <p
                v-if="form.studentIds.length > form.capacity"
                class="form-error"
                role="alert"
            >
                Selected students exceed classroom capacity.
            </p>
            <div class="modal-actions">
                <p
                    v-if="error"
                    class="form-error"
                    role="alert"
                >
                    {{ error }}
                </p>
                <button
                    type="button"
                    class="button secondary"
                    @click="emit('close')"
                >
                    Cancel
                </button>
                <button
                    class="button primary"
                    :disabled="form.studentIds.length > form.capacity"
                >
                    Save classroom
                </button>
            </div>
        </form>
    </BaseModal>
</template>
