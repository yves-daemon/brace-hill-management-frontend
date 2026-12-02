<script setup>
    import { reactive } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { school, announce } from '@/shared/model/school';
    const emit = defineEmits(['close']);
    const settings = reactive({ ...(school.records.grading || { a: 80, b: 70, c: 60, d: 50 }) });
    function save() {
        if (
            !(
                Number(settings.a) > Number(settings.b) &&
                Number(settings.b) > Number(settings.c) &&
                Number(settings.c) > Number(settings.d)
            )
        ) {
            announce('Grade thresholds must descend from A to D.');
            return;
        }
        school.records.grading = { ...settings };
        emit('close');
        announce('Grading scale saved. Finalized results retain their approved grade.');
    }
</script>

<template>
    <BaseModal
        title="Configure grading scale"
        @close="emit('close')"
    >
        <p class="helper">
            Assessment contributes 40 marks and examinations contribute 60. Set each grade's minimum
            total. Scores below D receive F.
        </p>
        <form @submit.prevent="save">
            <div class="form-grid">
                <label
                    v-for="grade in ['a', 'b', 'c', 'd']"
                    :key="grade"
                >
                    Grade {{ grade.toUpperCase() }} minimum
                    <input
                        v-model.number="settings[grade]"
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        required
                    />
                </label>
            </div>
            <div class="modal-actions">
                <button
                    type="button"
                    class="button secondary"
                    @click="emit('close')"
                >
                    Cancel
                </button>
                <button class="button primary">Save grading scale</button>
            </div>
        </form>
    </BaseModal>
</template>
