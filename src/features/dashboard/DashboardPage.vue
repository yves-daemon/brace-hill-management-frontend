<script setup>
    import { computed, onMounted, ref } from 'vue';
    import { apiUrl } from '@/shared/api';
    import { school } from '@/shared/model/school';
    import { apiAuthEnabled } from '@/features/auth/model/auth';
    import { teacherClassNames } from '@/features/academics/classroomScope';
    import { initializeAcademics } from '@/features/academics/setup';
    import { isSubmittedAssessment, scoreFor } from '@/features/academics/model';

    const teacher = computed(() => school.role === 'teacher');
    const summary = ref(null);
    const loading = ref(true);
    const error = ref('');
    const links = computed(() => [
        { title: teacher.value ? 'My students' : 'Students', icon: 'pi-users', path: teacher.value ? '/academics/my-students' : '/students' },
        { title: teacher.value ? 'My subjects' : 'Classrooms', icon: 'pi-list', path: teacher.value ? '/academics/my-subjects' : '/academics/classrooms' },
        { title: 'Assessments & exams', icon: 'pi-book', path: '/academics/assessments' },
        { title: 'Student report cards', icon: 'pi-file', path: '/academics/report-cards' }
    ]);

    function demoSummary() {
        initializeAcademics();
        const records = school.records;
        const assigned = teacherClassNames(school);
        const rooms = (records.classrooms || []).filter((room) => !teacher.value || assigned.has(room.name));
        const term = records.activeAcademicTerm;
        const summarize = (name) => {
            const inScope = (row) => (!name || row.class === name) && (!teacher.value || assigned.has(row.class));
            const students = (records.students || []).filter((row) => row.type === 'Student' && inScope(row));
            const marks = (records.academics || []).filter((row) => term && row.term === term && inScope(row));
            const scored = marks.filter(isSubmittedAssessment);
            return {
                students: students.length,
                activeStudents: students.filter((row) => row.status === 'Active').length,
                draft: teacher.value ? marks.filter((row) => row.status === 'Draft').length : 0,
                submitted: scored.filter((row) => row.status === 'Submitted').length,
                finalized: scored.filter((row) => row.status === 'Finalized').length,
                average: scored.length ? scored.reduce((sum, row) => sum + scoreFor(row).total, 0) / scored.length : null
            };
        };
        return {
            activeTerm: term ? { name: term } : null,
            totals: summarize(),
            classrooms: rooms.map((room) => ({ name: room.name, subjects: room.subjectIds?.length ?? 0, ...summarize(room.name) }))
        };
    }

    async function load() {
        loading.value = true;
        error.value = '';
        try {
            if (!apiAuthEnabled) {
                summary.value = demoSummary();
                return;
            }
            const response = await fetch(apiUrl('dashboard'), {
                credentials: 'include',
                signal: AbortSignal.timeout(10000)
            });
            if (!response.ok) throw new Error();
            summary.value = await response.json();
            school.activeTerm = summary.value.activeTerm;
        } catch {
            error.value = 'The academic dashboard could not be loaded.';
        } finally {
            loading.value = false;
        }
    }

    const formatAverage = (score) => score == null ? '—' : `${score.toFixed(1)}%`;
    onMounted(load);
</script>

<template>
    <section>
        <div class="page-heading">
            <div>
                <h1>{{ teacher ? 'My classroom overview' : 'Academic overview' }}</h1>
                <p class="subtitle">{{ summary?.activeTerm?.name || (summary ? 'No active term configured' : '') }}</p>
            </div>
        </div>

        <p v-if="loading" class="empty-state" role="status">Loading academic overview…</p>
        <div v-else-if="error" class="empty-state" role="alert">
            <p>{{ error }}</p>
            <button type="button" class="button secondary" @click="load">Try again</button>
        </div>
        <template v-else-if="summary">
            <div v-if="teacher && !summary.classrooms.length" class="panel empty-state">
                No classroom has been assigned to your account.
            </div>
            <template v-else>
                <div class="stats-grid">
                    <article class="stat-card">
                        <div class="stat-top"><span>Students</span><span class="stat-icon"><i class="pi pi-users" aria-hidden="true" /></span></div>
                        <strong>{{ summary.totals.students }}</strong>
                        <small>{{ summary.totals.activeStudents }} active</small>
                    </article>
                    <article class="stat-card">
                        <div class="stat-top"><span>Classrooms</span><span class="stat-icon"><i class="pi pi-building" aria-hidden="true" /></span></div>
                        <strong>{{ summary.classrooms.length }}</strong>
                    </article>
                    <article class="stat-card">
                        <div class="stat-top"><span>Submitted subject results</span><span class="stat-icon"><i class="pi pi-send" aria-hidden="true" /></span></div>
                        <strong>{{ summary.activeTerm ? summary.totals.submitted : '—' }}</strong>
                        <small>Awaiting finalization</small>
                    </article>
                    <article class="stat-card">
                        <div class="stat-top"><span>Finalized subject results</span><span class="stat-icon"><i class="pi pi-check-circle" aria-hidden="true" /></span></div>
                        <strong>{{ summary.activeTerm ? summary.totals.finalized : '—' }}</strong>
                    </article>
                </div>

                <section class="panel">
                    <div class="panel-header">
                        <div>
                            <h2>Classroom breakdown</h2>
                            <p class="panel-subtitle">Average scores use submitted and finalized subject results for the active term.</p>
                        </div>
                    </div>
                    <div v-if="summary.classrooms.length" class="table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th scope="col">Classroom</th>
                                    <th scope="col">Active students</th>
                                    <th scope="col">Configured subjects</th>
                                    <th v-if="teacher" scope="col">Draft results</th>
                                    <th scope="col">Submitted</th>
                                    <th scope="col">Finalized</th>
                                    <th scope="col">Average score</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="room in summary.classrooms" :key="room.name">
                                    <th scope="row">{{ room.name }}</th>
                                    <td>{{ room.activeStudents }}</td>
                                    <td>{{ room.subjects }}</td>
                                    <td v-if="teacher">{{ summary.activeTerm ? room.draft : '—' }}</td>
                                    <td>{{ summary.activeTerm ? room.submitted : '—' }}</td>
                                    <td>{{ summary.activeTerm ? room.finalized : '—' }}</td>
                                    <td>{{ formatAverage(room.average) }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p v-else class="empty-state">No classrooms are configured.</p>
                </section>

                <section class="quick-section">
                    <div class="section-heading"><h2>Academic records</h2></div>
                    <div class="quick-grid">
                        <RouterLink v-for="link in links" :key="link.path" :to="link.path" class="quick-card">
                            <span class="quick-icon"><i :class="['pi', link.icon]" aria-hidden="true" /></span>
                            <strong>{{ link.title }}</strong>
                            <i class="pi pi-arrow-up-right muted" aria-hidden="true" />
                        </RouterLink>
                    </div>
                </section>
            </template>
        </template>
    </section>
</template>
