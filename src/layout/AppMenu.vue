<script setup>
    import { computed, reactive, watch } from 'vue';
    import { useRoute } from 'vue-router';
    import { modules } from '@/app/modules';
    // import { feeTypes } from '@/features/fees/types';
    import { school } from '@/shared/model/school';
    import { apiAuthEnabled } from '@/features/auth/model/auth';
    import AppMenuItem from './AppMenuItem.vue';

    const items = [
        {
            key: 'students',
            title: modules.students.title,
            icon: modules.students.icon,
            adminOnly: true,
            path: '/students'
        },
        {
            key: 'staff-accounts',
            title: 'Staff accounts',
            icon: 'pi-id-card',
            adminOnly: true,
            apiOnly: true,
            path: '/staff-accounts'
        },
        /*
        {
            key: 'fees',
            title: 'Fees',
            icon: 'pi-wallet',
            adminOnly: true,
            children: feeTypes.map((type) => ({ title: type.title, path: `/fees/${type.slug}` }))
        },
        */
        {
            key: 'academic-setup',
            title: 'Academic setup',
            icon: 'pi-cog',
            adminOnly: true,
            children: [
                { title: 'Term configuration', path: '/academics/terms', adminOnly: true },
                { title: 'Grade configuration', path: '/academics/grades', adminOnly: true },
                { title: 'Subjects', path: '/academics/subjects', adminOnly: true },
                { title: 'Classrooms', path: '/academics/classrooms' }
            ]
        },
        {
            key: 'my-classroom',
            title: 'My classroom',
            icon: 'pi-book',
            teacherOnly: true,
            children: [
                { title: 'My students', path: '/academics/my-students' },
                { title: 'My subjects', path: '/academics/my-subjects' }
            ]
        },
        {
            key: 'assessments-reports',
            title: 'Assessments & reports',
            icon: 'pi-book',
            children: [
                { title: 'Assessments & exams', path: '/academics/assessments' },
                { title: 'Student report cards', path: '/academics/report-cards' }
            ]
        }
        /*
        {
            key: 'finance',
            title: 'Finance',
            icon: 'pi-chart-pie',
            adminOnly: true,
            children: [
                { title: modules.budgets.title, path: '/budgets', adminOnly: true },
                { title: modules.expenses.title, path: '/expenses', adminOnly: true },
                { title: modules.salaries.title, path: '/salaries', adminOnly: true }
            ]
        },
        ...['inventory', 'communications'].map((key) => ({
            key,
            title: modules[key].title,
            icon: modules[key].icon,
            path: `/${key}`,
            adminOnly: modules[key].adminOnly
        }))
        */
    ];

    const route = useRoute();
    const expanded = reactive(
        Object.fromEntries(items.filter((item) => item.children).map((item) => [item.key, false]))
    );
    const navigation = computed(() =>
        items
            .filter(
                (item) =>
                    (!item.adminOnly || school.role === 'admin') &&
                    (!item.teacherOnly || school.role === 'teacher') &&
                    (!item.apiOnly || apiAuthEnabled)
            )
            .map((item) => ({
                ...item,
                children: item.children?.filter(
                    (child) => school.role === 'admin' || !child.adminOnly
                )
            }))
    );
    watch(
        () => route.path,
        (path) => {
            for (const item of items) {
                if (item.children?.some((child) => child.path === path)) {
                    expanded[item.key] = true;
                }
            }
        },
        { immediate: true }
    );
</script>

<template>
    <nav aria-label="Main navigation">
        <RouterLink
            to="/dashboard"
            class="nav-item"
            exact-active-class="is-active"
        >
            <i class="pi pi-th-large" />
            Overview
        </RouterLink>
        <AppMenuItem
            v-for="item in navigation"
            :key="item.key"
            :item="item"
            :expanded="expanded[item.key]"
            @toggle="expanded[item.key] = !expanded[item.key]"
        />
    </nav>
</template>
