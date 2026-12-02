<script setup>
    import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

    const props = defineProps({ title: String });
    const emit = defineEmits(['close']);
    const dialog = ref(null);
    let previousFocus;
    function onKey(event) {
        if (event.key === 'Escape') {
            emit('close');
        }
        if (event.key === 'Tab') {
            const elements = dialog.value.querySelectorAll(
                'button, input, select, textarea, [tabindex="0"]'
            );
            const first = elements[0];
            const last = elements[elements.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    }
    onMounted(async () => {
        previousFocus = document.activeElement;
        document.addEventListener('keydown', onKey);
        await nextTick();
        dialog.value.querySelector('input, select, textarea, button')?.focus();
    });
    onBeforeUnmount(() => {
        document.removeEventListener('keydown', onKey);
        previousFocus?.focus();
    });
</script>

<template>
    <Teleport to="body">
        <div
            class="modal-backdrop"
            @click.self="emit('close')"
        >
            <section
                ref="dialog"
                class="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                <header class="modal-header">
                    <h2 id="modal-title">{{ props.title }}</h2>
                    <button
                        class="icon-button"
                        aria-label="Close dialog"
                        @click="emit('close')"
                    >
                        <i class="pi pi-times" />
                    </button>
                </header>
                <slot />
            </section>
        </div>
    </Teleport>
</template>
