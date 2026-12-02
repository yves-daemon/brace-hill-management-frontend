<script setup>
    import PublicHeader from './PublicHeader.vue';
    import PublicFooter from './PublicFooter.vue';
    import SchoolLifeSection from './SchoolLifeSection.vue';
    import { schoolPhotos } from '../model/content';
    import { auth } from '@/features/auth/model/auth';

    const programs = [
        {
            icon: 'pi-sun',
            stage: 'EARLY YEARS',
            title: 'A joyful first chapter.',
            text: 'Play, explore and build confidence in a warm, nurturing classroom.'
        },
        {
            icon: 'pi-book',
            stage: 'PRIMARY SCHOOL',
            title: 'Curiosity takes root.',
            text: 'Strong foundations in literacy, numeracy, creativity and everyday discovery.'
        },
        {
            icon: 'pi-compass',
            stage: 'JUNIOR SCHOOL',
            title: 'Ready for what’s next.',
            text: 'Independent thinking, meaningful friendships and the skills to go further.'
        }
    ];
</script>
<template>
    <div class="landing-page">
        <PublicHeader />
        <main class="public-main">
            <section class="landing-hero">
                <div class="landing-hero-copy">
                    <p class="eyebrow">
                        <span class="status-dot" />
                        WELCOME TO BRACE HILL ACADEMY
                    </p>
                    <h1>
                        Small discoveries.
                        <br />
                        Limitless
                        <em>possibilities.</em>
                    </h1>
                    <p>
                        A school where curiosity is celebrated, kindness is practiced, and every
                        child finds room to grow.
                    </p>
                    <div class="landing-actions">
                        <a
                            href="/curriculum"
                            class="button primary"
                        >
                            Discover our school
                            <i class="pi pi-arrow-right" />
                        </a>
                        <a
                            href="#admissions"
                            class="button secondary"
                        >
                            Explore admissions
                        </a>
                    </div>
                    <div class="hero-community">
                        <span class="community-symbol"><i class="pi pi-heart" /></span>
                        <span>
                            More than a classroom.
                            <small>A community that knows your child.</small>
                        </span>
                    </div>
                </div>
                <figure class="landing-hero-photo">
                    <img
                        :src="schoolPhotos.classroom.src"
                        :alt="schoolPhotos.classroom.alt"
                        width="1536"
                        height="1024"
                        fetchpriority="high"
                    />
                    <div class="hero-photo-caption">
                        <span class="stat-icon"><i class="pi pi-graduation-cap" /></span>
                        <div>
                            Rooted in care.
                            <strong>Growing with purpose.</strong>
                        </div>
                    </div>
                    <figcaption>Illustrative school life · AI-generated image</figcaption>
                </figure>
            </section>
            <section
                id="our-school"
                class="landing-values"
            >
                <p class="eyebrow">THE BRACE HILL WAY</p>
                <h2>Seen. Supported. Inspired.</h2>
                <p>
                    We believe children thrive when they feel they belong. Our approach brings
                    thoughtful teaching, hands-on learning and a caring school community together.
                </p>
                <div class="values-grid">
                    <div>
                        <i class="pi pi-users" />
                        <h3>People before everything</h3>
                        <p>
                            Teachers who listen. Families who belong. A school that grows together.
                        </p>
                    </div>
                    <div>
                        <i class="pi pi-lightbulb" />
                        <h3>Learning beyond the page</h3>
                        <p>
                            Questions, experiments and new experiences that make learning come
                            alive.
                        </p>
                    </div>
                    <div>
                        <i class="pi pi-globe" />
                        <h3>Ready for the wider world</h3>
                        <p>Confidence, compassion and the courage to make a positive difference.</p>
                    </div>
                </div>
            </section>
            <section
                id="learning"
                class="landing-learning"
            >
                <div class="section-heading">
                    <div>
                        <p class="eyebrow">EVERY STAGE. EVERY POSSIBILITY.</p>
                        <h2>A learning journey that grows with them.</h2>
                    </div>
                    <a
                        href="#admissions"
                        class="text-button"
                    >
                        Find their next chapter
                        <i class="pi pi-arrow-right" />
                    </a>
                </div>
                <div class="program-grid">
                    <article
                        v-for="program in programs"
                        :key="program.stage"
                        class="program-card"
                    >
                        <span class="program-icon"><i :class="['pi', program.icon]" /></span>
                        <p class="eyebrow">{{ program.stage }}</p>
                        <h3>{{ program.title }}</h3>
                        <p>{{ program.text }}</p>
                        <a
                            href="#admissions"
                            class="text-button"
                        >
                            Explore admissions
                            <i class="pi pi-arrow-up-right" />
                        </a>
                    </article>
                </div>
            </section>
            <section
                id="admissions"
                class="landing-admissions"
            >
                <div>
                    <p class="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
                    <h2>
                        Come curious.
                        <br />
                        Leave inspired.
                    </h2>
                    <p>
                        Discover a school day at Brace Hill. Meet the people, explore the classrooms,
                        and find the right learning journey for your child.
                    </p>
                </div>
                <div class="admissions-steps">
                    <article>
                        <span>01</span>
                        <div>
                            <h3>Get to know us</h3>
                            <p>
                                Explore our curriculum, get to know our values, and discover
                                everyday school life.
                            </p>
                        </div>
                    </article>
                    <article>
                        <span>02</span>
                        <div>
                            <h3>Connect with the school</h3>
                            <p>
                                Visit the school office to discuss admissions and arrange a campus
                                visit.
                            </p>
                        </div>
                    </article>
                    <article>
                        <span>03</span>
                        <div>
                            <h3>Begin your journey</h3>
                            <p>
                                Our team will guide you through enrollment and help your child
                                settle in.
                            </p>
                        </div>
                    </article>
                </div>
            </section>
            <SchoolLifeSection />
            <section class="landing-staff">
                <span class="stat-icon"><i class="pi pi-briefcase" /></span>
                <div>
                    <h2>Part of the Brace Hill team?</h2>
                    <p>Your classroom, students and school day are a sign-in away.</p>
                </div>
                <RouterLink
                    :to="auth.isAuthenticated.value ? '/dashboard' : '/auth/login'"
                    class="button primary"
                >
                    Open staff workspace
                    <i class="pi pi-arrow-up-right" />
                </RouterLink>
            </section>
        </main>
        <PublicFooter />
    </div>
</template>
