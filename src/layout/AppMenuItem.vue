<script setup>
    import { useRoute } from 'vue-router';

    defineProps({ item: { type: Object, required: true }, expanded: Boolean });
    const emit = defineEmits(['toggle']);
    const route = useRoute();
</script>

<template>
    <div
        v-if="item.children"
        class="nav-group"
    >
        <button
            :class="[
                'nav-item',
                'nav-group-toggle',
                {
                    'is-active': item.children.some(
                        (child) => child.path === route.path
                    )
                }
            ]"
            :aria-expanded="expanded"
            :aria-controls="`nav-${item.key}`"
            @click="emit('toggle')"
        >
            <i :class="`pi ${item.icon}`" />
            <span>{{ item.title }}</span>
            <i
                :class="[
                    'pi',
                    expanded ? 'pi-angle-up' : 'pi-angle-down',
                    'nav-chevron'
                ]"
            />
        </button>
        <div
            v-show="expanded"
            :id="`nav-${item.key}`"
            class="nav-submenu"
        >
            <RouterLink
                v-for="child in item.children"
                :key="child.path"
                :to="child.path"
                class="nav-subitem"
                active-class="is-active"
            >
                {{ child.title }}
            </RouterLink>
        </div>
    </div>
    <RouterLink
        v-else
        :to="item.path"
        class="nav-item"
        active-class="is-active"
    >
        <i :class="`pi ${item.icon}`" />
        {{ item.title }}
    </RouterLink>
</template>
