import { computed } from 'vue';
import { school } from '@/shared/model/school';
import { auth } from '@/features/auth/model/auth';

export const notificationSeed = [
    {
        id: 'notice-expense',
        title: 'Expense awaiting review',
        message:
            'The Term 1 textbook purchase is awaiting administrator approval. Review the expense entry before approving it.',
        category: 'Finance',
        icon: 'pi-wallet',
        roles: ['admin'],
        date: '2026-10-15T09:15:00Z',
        path: '/expenses',
        action: 'Review expenses'
    },
    {
        id: 'notice-marks',
        title: 'Assessment review reminder',
        message:
            'Review submitted assessments and finalize approved subject results before publishing term report cards.',
        category: 'Academics',
        icon: 'pi-book',
        roles: ['admin'],
        date: '2026-10-15T08:30:00Z',
        path: '/academics/assessments',
        action: 'Review assessments'
    },
    {
        id: 'notice-teacher-marks',
        title: 'Prepare your term assessments',
        message:
            'Enter classroom assessments and examination marks, then submit them for administrator review. Finalized subjects appear on student report cards.',
        category: 'Academics',
        icon: 'pi-book',
        roles: ['teacher'],
        date: '2026-10-15T08:30:00Z',
        path: '/academics/assessments',
        action: 'Open assessments'
    },
    {
        id: 'notice-assets',
        title: 'Classroom resources need attention',
        message:
            'Review the sample inventory for low-stock textbooks and assets requiring maintenance. Contact the school office if your classroom needs support.',
        category: 'Inventory',
        icon: 'pi-box',
        roles: ['admin', 'teacher'],
        date: '2026-10-14T14:00:00Z',
        path: '/inventory',
        action: 'View inventory'
    },
    {
        id: 'notice-fees',
        title: 'Outstanding school fee balances',
        message:
            'Some sample fee accounts have outstanding balances. Check payment history before preparing reminders for families.',
        category: 'Finance',
        icon: 'pi-wallet',
        roles: ['admin'],
        date: '2026-10-14T11:00:00Z',
        path: '/fees/school-fees',
        action: 'View school fees'
    },
    {
        id: 'notice-community',
        title: 'Welcome to the new term',
        message:
            'Your Brace Hill workspace brings school records, classroom learning and communication together. Check your classroom assignments and school updates as you settle into the term.',
        category: 'School updates',
        icon: 'pi-megaphone',
        roles: ['admin', 'teacher'],
        date: '2026-10-13T09:00:00Z',
        path: '/academics/classrooms',
        action: 'View classrooms',
        initialRead: true
    }
];

export function useNotifications() {
    const items = computed(() =>
        auth.user.value
            ? notificationSeed
                  .filter((item) => item.roles.includes(auth.user.value.role))
                  .map((item) => ({
                      ...item,
                      read:
                          school.records.notificationRead?.[auth.user.value.email]?.[item.id] ??
                          Boolean(item.initialRead)
                  }))
            : []
    );
    const unreadCount = computed(() => items.value.filter((item) => !item.read).length);
    function setRead(id, read = true) {
        const email = auth.user.value?.email;
        if (!email || !items.value.some((item) => item.id === id)) {
            return;
        }
        school.records.notificationRead ||= {};
        school.records.notificationRead[email] ||= {};
        school.records.notificationRead[email][id] = read;
    }
    function markAllRead() {
        items.value.forEach((item) => setRead(item.id));
    }
    return { items, unreadCount, setRead, markAllRead };
}

export function notificationDate(value) {
    return new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Atlantic/Reykjavik'
    }).format(new Date(value));
}
