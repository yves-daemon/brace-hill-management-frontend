<script setup>
    import { schoolPhotos } from '../model/content';
</script>
<template>
    <section class="landing-school-life">
        <div class="section-heading">
            <div>
                <p class="eyebrow">THIS IS WHAT GROWING TOGETHER LOOKS LIKE</p>
                <h2>A little glimpse of school life.</h2>
            </div>
            <RouterLink
                to="/school-life"
                class="text-button"
            >
                Step inside our school
                <i class="pi pi-arrow-up-right" />
            </RouterLink>
        </div>
        <div class="school-life-gallery">
            <RouterLink
                to="/school-life#classroom-life"
                class="life-photo-card"
            >
                <img
                    :src="schoolPhotos.classroom.src"
                    :alt="schoolPhotos.classroom.alt"
                    loading="lazy"
                    width="1536"
                    height="1024"
                />
                <div>
                    <span class="eyebrow">LEARN TOGETHER</span>
                    <h3>Big questions. Bright minds.</h3>
                    <p>Classrooms that make room for every voice.</p>
                </div>
            </RouterLink>
            <RouterLink
                to="/school-life#creative-life"
                class="life-photo-card"
            >
                <img
                    :src="schoolPhotos.life.src"
                    :alt="schoolPhotos.life.alt"
                    loading="lazy"
                    width="1536"
                    height="1024"
                />
                <div>
                    <span class="eyebrow">CREATE & CONNECT</span>
                    <h3>Room to try something new.</h3>
                    <p>Friendship and discovery beyond the lesson.</p>
                </div>
            </RouterLink>
            <RouterLink
                to="/school-life#reading"
                class="life-photo-card"
            >
                <img
                    :src="schoolPhotos.library.src"
                    :alt="schoolPhotos.library.alt"
                    loading="lazy"
                    width="1536"
                    height="1024"
                />
                <div>
                    <span class="eyebrow">READ & DISCOVER</span>
                    <h3>A whole world in a story.</h3>
                    <p>Building a lifelong love of learning.</p>
                </div>
            </RouterLink>
        </div>
        <p class="photo-disclaimer">
            AI-generated illustrative imagery featuring African schoolchildren. Not photographs of
            actual Brace Hill pupils or facilities.
        </p>
    </section>
</template>
