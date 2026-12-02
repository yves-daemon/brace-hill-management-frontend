<template>
    <footer class="school-public-footer">
        <div class="public-footer-main">
            <div>
                <RouterLink
                    to="/"
                    class="brand"
                >
                    <span class="brand-mark"><i class="pi pi-graduation-cap" /></span>
                    <span>Brace Hill Academy</span>
                </RouterLink>
                <p>Rooted in care. Growing with purpose.</p>
            </div>
            <nav aria-label="Explore our school">
                <strong>Explore Brace Hill</strong>
                <RouterLink to="/about">About us</RouterLink>
                <RouterLink to="/curriculum">Our curriculum</RouterLink>
                <RouterLink to="/school-life">School life</RouterLink>
            </nav>
            <nav aria-label="School links">
                <strong>Connect with us</strong>
                <RouterLink to="/#admissions">Admissions</RouterLink>
                <RouterLink to="/auth/login">Staff sign in</RouterLink>
                <RouterLink to="/">School home</RouterLink>
            </nav>
        </div>
        <div class="public-footer-note">
            <span>Brace Hill Academy · {{ new Date().getFullYear() }}</span>
            <span>
                Sample school content. Images are AI-generated illustrations of school life, not
                actual pupils or facilities.
            </span>
        </div>
    </footer>
</template>
