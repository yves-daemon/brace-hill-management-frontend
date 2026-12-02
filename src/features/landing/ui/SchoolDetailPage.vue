<script setup>
    import { computed } from 'vue';
    import PublicHeader from './PublicHeader.vue';
    import PublicFooter from './PublicFooter.vue';
    import { schoolPages, schoolPhotos } from '../model/content';
    const props = defineProps({ pageKey: String });
    const page = computed(() => schoolPages[props.pageKey]);
</script>
<template>
    <div class="landing-page">
        <PublicHeader />
        <main class="public-main">
            <section class="detail-hero">
                <div>
                    <RouterLink
                        to="/"
                        class="detail-breadcrumb"
                    >
                        Home
                        <i class="pi pi-angle-right" />
                        {{
                            pageKey === 'about'
                                ? 'About us'
                                : pageKey === 'curriculum'
                                  ? 'Curriculum'
                                  : 'School life'
                        }}
                    </RouterLink>
                    <p class="eyebrow">{{ page.eyebrow }}</p>
                    <h1>{{ page.title }}</h1>
                    <p>{{ page.intro }}</p>
                </div>
                <figure>
                    <img
                        :src="schoolPhotos[page.photo].src"
                        :alt="schoolPhotos[page.photo].alt"
                        fetchpriority="high"
                        width="1536"
                        height="1024"
                    />
                    <figcaption>Illustrative school life · AI-generated image</figcaption>
                </figure>
            </section>
            <div class="detail-content-layout">
                <nav
                    class="detail-contents"
                    aria-label="On this page"
                >
                    <strong>ON THIS PAGE</strong>
                    <a
                        v-for="section in page.sections"
                        :key="section.id"
                        :href="`#${section.id}`"
                    >
                        {{ section.title }}
                    </a>
                    <RouterLink
                        to="/#admissions"
                        class="button primary"
                    >
                        Explore admissions
                    </RouterLink>
                </nav>
                <div class="detail-sections">
                    <section
                        v-for="section in page.sections"
                        :id="section.id"
                        :key="section.id"
                        class="detail-section"
                    >
                        <h2>{{ section.title }}</h2>
                        <p
                            v-for="paragraph in section.paragraphs"
                            :key="paragraph"
                        >
                            {{ paragraph }}
                        </p>
                        <ul v-if="section.bullets">
                            <li
                                v-for="bullet in section.bullets"
                                :key="bullet"
                            >
                                {{ bullet }}
                            </li>
                        </ul>
                        <figure v-if="section.photo">
                            <img
                                :src="schoolPhotos[section.photo].src"
                                :alt="schoolPhotos[section.photo].alt"
                                loading="lazy"
                                width="1536"
                                height="1024"
                            />
                            <figcaption>Illustrative school life · AI-generated image</figcaption>
                        </figure>
                    </section>
                </div>
            </div>
            <section class="public-page-cta">
                <p class="eyebrow">COME AND GET TO KNOW US</p>
                <h2>Find your place at Brace Hill.</h2>
                <p>
                    Explore our learning approach, discover everyday school life, and talk to the
                    school about the right next step for your family.
                </p>
                <div class="landing-actions">
                    <RouterLink
                        to="/#admissions"
                        class="button primary"
                    >
                        Explore admissions
                    </RouterLink>
                    <RouterLink
                        :to="pageKey === 'curriculum' ? '/school-life' : '/curriculum'"
                        class="button secondary"
                    >
                        {{
                            pageKey === 'curriculum'
                                ? 'Discover school life'
                                : 'Explore our curriculum'
                        }}
                    </RouterLink>
                </div>
            </section>
        </main>
        <PublicFooter />
    </div>
</template>
