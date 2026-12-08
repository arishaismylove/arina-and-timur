
const welcomeScreen = document.getElementById("welcome-screen");
const siteShell = document.getElementById("site-shell");

const startDate = new Date(2026, 5, 8, 0, 0, 0);

function getElapsedTime(start, now) {
    let cursor = new Date(start);
    let years = 0;
    let months = 0;

    while (true) {
        const next = new Date(cursor);
        next.setFullYear(next.getFullYear() + 1);

        if (next > now) break;

        cursor = next;
        years++;
    }

    while (true) {
        const next = new Date(cursor);
        next.setMonth(next.getMonth() + 1);

        if (next > now) break;

        cursor = next;
        months++;
    }

    const difference = now - cursor;
    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    return { years, months, days, hours, minutes, seconds };
}

function updateCounter() {
    const now = new Date();
    const elapsed = getElapsedTime(startDate, now);

    const elements = {
        years: document.getElementById("years"),
        months: document.getElementById("months"),
        days: document.getElementById("days"),
        hours: document.getElementById("hours"),
        minutes: document.getElementById("minutes"),
        seconds: document.getElementById("seconds")
    };

    if (elements.years) elements.years.textContent = elapsed.years;
    if (elements.months) elements.months.textContent = elapsed.months;
    if (elements.days) elements.days.textContent = elapsed.days;
    if (elements.hours) elements.hours.textContent = String(elapsed.hours).padStart(2, "0");
    if (elements.minutes) elements.minutes.textContent = String(elapsed.minutes).padStart(2, "0");
    if (elements.seconds) elements.seconds.textContent = String(elapsed.seconds).padStart(2, "0");
}

updateCounter();
setInterval(updateCounter, 1000);

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("menu-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
}

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
        if (navLinks) {
            navLinks.classList.remove("menu-open");
        }

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
});

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

function revealSections() {
    document.querySelectorAll(".section-reveal:not(.hero)").forEach(section => {
        revealObserver.observe(section);
    });
}

function showSite() {
    if (welcomeScreen) {
        welcomeScreen.classList.add("leaving");
    }

    setTimeout(() => {
        if (welcomeScreen) {
            welcomeScreen.style.display = "none";
        }

        if (siteShell) {
            siteShell.classList.add("site-visible");
        }

        const hero = document.querySelector(".hero");

        if (hero) {
            hero.classList.add("is-visible");
        }

        revealSections();
    }, 1000);
}

function startSite() {
    setTimeout(showSite, 2500);
}

function openHomeWithoutWelcome() {
    if (welcomeScreen) {
        welcomeScreen.style.display = "none";
    }

    if (siteShell) {
        siteShell.classList.add("site-visible");
    }

    const hero = document.querySelector(".hero");

    if (hero) {
        hero.classList.add("is-visible");
    }

    revealSections();
}

if (window.location.hash === "#home") {
    openHomeWithoutWelcome();
} else if (document.readyState === "complete") {
    startSite();
} else {
    window.addEventListener("load", startSite, { once: true });
}

const navbar = document.querySelector(".navbar");

if (navbar) {
    if (getComputedStyle(navbar).position === "static") {
        navbar.style.position = "relative";
    }

    const flyingBubu = document.createElement("img");
    flyingBubu.src = "photos/bubu_fly.gif";
    flyingBubu.alt = "";
    flyingBubu.className = "navbar-flying-bubu";
    navbar.appendChild(flyingBubu);

    let bubuPosition = navbar.clientWidth - 100;
    let bubuDirection = -1;
    let bubuLastTime = 0;

    function animateBubu(timestamp) {
        if (!bubuLastTime) bubuLastTime = timestamp;

        const delta = Math.min((timestamp - bubuLastTime) / 1000, 0.05);
        bubuLastTime = timestamp;

        const maxPosition = Math.max(0, navbar.clientWidth - flyingBubu.offsetWidth);

        bubuPosition += bubuDirection * 180 * delta;

        if (bubuPosition <= 0) {
            bubuPosition = 0;
            bubuDirection = 1;
        } else if (bubuPosition >= maxPosition) {
            bubuPosition = maxPosition;
            bubuDirection = -1;
        }

        flyingBubu.style.transform = `translate3d(${bubuPosition}px, -50%, 0) scaleX(${bubuDirection === -1 ? 1 : -1})`;

        requestAnimationFrame(animateBubu);
    }

    requestAnimationFrame(animateBubu);
}
