import { createRouter, createWebHistory } from 'vue-router';
import AppLayout from '@/layout/AppLayout.vue';
import AuthLayout from '@/features/auth/ui/AuthLayout.vue';
import DashboardPage from '@/features/dashboard/DashboardPage.vue';
import ResourcePage from '@/app/ResourcePage.vue';
import { modules } from '@/app/modules';
import { studentDirectory } from '@/features/students/config';
import { feeTypes, feeModule } from '@/features/fees/types';
import subjects from '@/features/academics/subjectsConfig';
import { initializeAcademics } from '@/features/academics/setup';
import { refreshAcademicWorkspace } from '@/features/academics/workspace';
import { initializeFinance } from '@/features/budgets/store';
import { apiAuthEnabled, auth, safeRedirect } from '@/features/auth/model/auth';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        ...['/', '/about', '/curriculum', '/school-life'].map((path) => ({
            path,
            redirect: '/auth/login'
        })),
        {
            path: '/auth',
            component: AuthLayout,
            meta: { guestOnly: true },
            children: [
                { path: '', redirect: '/auth/login' },
                {
                    path: 'login',
                    component: () => import('@/features/auth/ui/LoginPage.vue'),
                    meta: { title: 'Sign in' }
                },
                {
                    path: 'register',
                    component: () => import('@/features/auth/ui/RegisterPage.vue'),
                    meta: { title: 'Create account' }
                },
                {
                    path: 'forgot-password',
                    component: () => import('@/features/auth/ui/ForgotPasswordPage.vue'),
                    meta: { title: 'Forgot password' }
                },
                {
                    path: 'check-email',
                    component: () => import('@/features/auth/ui/CheckEmailPage.vue'),
                    meta: { title: 'Check your email' }
                },
                {
                    path: 'reset-password',
                    component: () => import('@/features/auth/ui/ResetPasswordPage.vue'),
                    meta: { title: 'Reset password' }
                },
                {
                    path: 'verify-email',
                    component: () => import('@/features/auth/ui/VerifyEmailPage.vue'),
                    meta: { title: 'Verify email' }
                }
            ]
        },
        {
            path: '/auth/change-password',
            component: AuthLayout,
            meta: { requiresAuth: true, apiOnly: true, passwordChange: true },
            children: [
                {
                    path: '',
                    component: () => import('@/features/auth/ui/ChangePasswordPage.vue'),
                    meta: { title: 'Change temporary password' }
                }
            ]
        },
        {
            path: '/workspace',
            component: AppLayout,
            meta: { requiresAuth: true },
            children: [
                { path: '', redirect: '/dashboard' },
                {
                    path: '/budgets',
                    component: () => import('@/features/budgets/ui/BudgetsPage.vue'),
                    meta: { title: 'Budgets', adminOnly: true }
                },
                {
                    path: '/notifications',
                    component: () => import('@/features/notifications/ui/NotificationsPage.vue'),
                    meta: { title: 'Notifications' }
                },
                {
                    path: '/profile',
                    component: () => import('@/features/profile/ui/ProfilePage.vue'),
                    meta: { title: 'My profile' }
                },
                { path: '/dashboard', component: DashboardPage, meta: { title: 'Overview' } },
                {
                    path: '/staff-accounts',
                    component: () => import('@/features/auth/ui/StaffAccountsPage.vue'),
                    meta: { title: 'Staff accounts', adminOnly: true, apiOnly: true }
                },
                ...Object.values(modules)
                    .filter((module) => !['fees', 'academics', 'budgets'].includes(module.key))
                    .map((module) => ({
                        path: `/${module.key}`,
                        component: ResourcePage,
                        props: { module: module.key === 'students' ? studentDirectory : module },
                        meta: { title: module.title, adminOnly: module.adminOnly }
                    })),
                { path: '/fees', redirect: '/fees/school-fees' },
                ...feeTypes.map((type) => ({
                    path: `/fees/${type.slug}`,
                    component: ResourcePage,
                    props: { module: feeModule(type) },
                    meta: { title: type.title, adminOnly: true }
                })),
                { path: '/academics', redirect: '/academics/assessments' },
                {
                    path: '/academics/assessments',
                    component: ResourcePage,
                    props: { module: modules.academics },
                    meta: { title: 'Assessments & exams' }
                },
                {
                    path: '/academics/assessments/grades',
                    name: 'assessment-grades',
                    component: () => import('@/features/academics/ui/AssessmentGradesPage.vue'),
                    meta: { title: 'Assessment grades' }
                },
                {
                    path: '/academics/grades',
                    component: () => import('@/features/academics/ui/GradesPage.vue'),
                    meta: { title: 'Grade configuration', adminOnly: true }
                },
                {
                    path: '/academics/classrooms',
                    component: () => import('@/features/academics/ui/ClassroomsPage.vue'),
                    meta: { title: 'Classrooms', adminOnly: true }
                },
                ...['students', 'subjects'].map((view) => ({
                    path: `/academics/my-${view}`,
                    component: () => import('@/features/academics/ui/MyClassroomPage.vue'),
                    props: { view },
                    meta: { title: `My ${view}`, teacherOnly: true }
                })),
                {
                    path: '/academics/terms',
                    component: () => import('@/features/academics/ui/TermsPage.vue'),
                    meta: { title: 'Term configuration', adminOnly: true }
                },
                {
                    path: '/academics/report-cards',
                    component: () => import('@/features/academics/ui/ReportCardsPage.vue'),
                    meta: { title: 'Student report cards' }
                },
                {
                    path: '/academics/subjects',
                    component: ResourcePage,
                    props: { module: subjects },
                    meta: { title: 'Subjects', adminOnly: true }
                }
            ]
        },
        {
            path: '/access-denied',
            component: AuthLayout,
            meta: { requiresAuth: true },
            children: [
                {
                    path: '',
                    component: () => import('@/features/auth/ui/StatusPage.vue'),
                    meta: { title: 'Access restricted', denied: true }
                }
            ]
        },
        {
            path: '/:pathMatch(.*)*',
            component: AuthLayout,
            children: [
                {
                    path: '',
                    component: () => import('@/features/auth/ui/StatusPage.vue'),
                    meta: { title: 'Page not found' }
                }
            ]
        }
    ],
    scrollBehavior(to, from, saved) {
        if (saved) {
            return saved;
        }
        if (to.hash) {
            return { el: to.hash, top: 90 };
        }
        return { top: 0 };
    }
});
router.beforeEach(async (to) => {
    if (apiAuthEnabled) {
        const authPage = to.matched[0]?.path === '/auth';
        if (authPage && to.path !== '/auth/login') return '/auth/login';
        if (authPage || to.meta.requiresAuth) await auth.restore();
        else if (!auth.isAuthenticated.value) void auth.restore();
    } else if (to.meta.apiOnly) {
        return '/dashboard';
    }
    if (to.meta.requiresAuth && !auth.isAuthenticated.value) {
        return { path: '/auth/login', query: { redirect: to.fullPath } };
    }
    if (apiAuthEnabled) {
        const pending = auth.user.value?.mustChangePassword;
        if (to.meta.passwordChange && !pending) return safeRedirect(to.query.redirect);
        if (pending && !to.meta.passwordChange && (to.meta.requiresAuth || to.meta.guestOnly)) {
            return {
                path: '/auth/change-password',
                query: {
                    redirect: to.meta.guestOnly ? safeRedirect(to.query.redirect) : to.fullPath
                }
            };
        }
    }
    if (to.meta.guestOnly && auth.isAuthenticated.value) {
        return '/dashboard';
    }
    const role = auth.user.value?.role;
    if (to.path === '/students' && role === 'teacher') return '/academics/my-students';
    if ((to.meta.adminOnly && role !== 'admin') || (to.meta.teacherOnly && role !== 'teacher')) {
        return '/access-denied';
    }
    if (['/budgets', '/expenses'].includes(to.path)) {
        initializeFinance();
    }
    if (
        to.path.startsWith('/academics') ||
        to.path === '/students'
    ) {
        if (apiAuthEnabled) await refreshAcademicWorkspace();
        else if (to.path.startsWith('/academics') || role === 'teacher') initializeAcademics();
    }
    return true;
});
router.afterEach((to) => {
    document.title = `${to.meta.title || 'School workspace'} | Brace Hill Academy`;
});
export default router;
