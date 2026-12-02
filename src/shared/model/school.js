import { reactive, watch } from 'vue';

const storageKey = 'evergreen-school-demo-v1';
let saved = {};
try {
    saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
} catch {
    saved = {};
}
const originalRecords = structuredClone(saved.records || {});

export const school = reactive({
    role: 'admin',
    userName: 'Alex Morgan',
    records: saved.records || {},
    activeTerm: undefined,
    notice: '',
    sharedRecordKeys: []
});

watch(
    () => school.records,
    (records) => {
        try {
            const local = { ...records };
            for (const key of school.sharedRecordKeys) {
                if (Object.hasOwn(originalRecords, key)) local[key] = originalRecords[key];
                else delete local[key];
            }
            localStorage.setItem(storageKey, JSON.stringify({ records: local }));
        } catch {
            school.notice = 'Browser storage is unavailable. Changes will last for this session.';
        }
    },
    { deep: true }
);

export function recordsFor(module) {
    if (!school.records[module.key]) {
        school.records[module.key] = structuredClone(module.seed);
    }
    return school.records[module.key];
}

export function announce(message) {
    school.notice = message;
}

export function money(value) {
    return new Intl.NumberFormat('en-GH', {
        style: 'currency',
        currency: 'GHS',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(Number(value) || 0);
}
