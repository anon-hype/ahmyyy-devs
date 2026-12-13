const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function alignHeroNavigation() {
    const heading = document.querySelector(".hero-heading-wrap .hero-heading");
    const nav = document.querySelector(".navbar");
    if (!heading || !nav || !heading.firstChild) return;

    const text = heading.textContent.toLowerCase();
    const targets = [
        { text: "hi", last: false },
        { text: "i'm", last: false },
        { text: "hm", last: false },
        { text: "y", last: true }
    ];
    const links = nav.querySelectorAll("a");
    const navLeft = nav.getBoundingClientRect().left;

    targets.forEach((target, index) => {
        const start = target.last ? text.lastIndexOf(target.text) : text.indexOf(target.text);
        if (start < 0 || !links[index]) return;

        const range = document.createRange();
        range.setStart(heading.firstChild, start);
        range.setEnd(heading.firstChild, start + target.text.length);
        const bounds = range.getBoundingClientRect();
        links[index].style.left = `${bounds.left + bounds.width / 2 - navLeft}px`;
    });
}

alignHeroNavigation();
window.addEventListener("resize", alignHeroNavigation, { passive: true });
document.fonts.ready.then(alignHeroNavigation);

document.querySelectorAll("[data-reveal]").forEach((element) => {
    const delay = Number(element.dataset.delay || 0);
    element.style.transitionDelay = `${delay}ms`;
    element.style.transform = element.classList.contains("hero-heading-wrap")
        ? "translateY(40px)"
        : element.classList.contains("hero-intro")
            ? "translateY(20px)"
            : element.classList.contains("contact-button")
                ? "translateY(20px)"
                : element.classList.contains("hero-portrait")
                    ? "translate(-50%, 30px)"
                    : "translateY(30px)";
});

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            entry.target.style.transform = "";
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.01, rootMargin: "50px" });

document.querySelectorAll("[data-reveal]").forEach((element, index) => {
    if (element.classList.contains("service-item")) element.style.transitionDelay = `${index * 100}ms`;
    revealObserver.observe(element);
});

document.querySelectorAll("[data-magnet]").forEach((element) => {
    const padding = 150;
    const strength = 3;

    element.addEventListener("mousemove", (event) => {
        if (reducedMotion) return;
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const offsetX = event.clientX - centerX;
        const offsetY = event.clientY - centerY;
        const inRange = Math.abs(offsetX) <= rect.width / 2 + padding && Math.abs(offsetY) <= rect.height / 2 + padding;
        if (inRange) {
            element.style.transition = "transform 0.3s ease-out";
            const x = offsetX / strength;
            const y = offsetY / strength;
            const mobileOffset = window.innerWidth < 640 ? "translate(-50%, calc(-50% + " + y + "px))" : "translate(calc(-50% + " + x + "px), " + y + "px)";
            const smOffset = window.innerWidth < 640 ? mobileOffset : "translate(calc(-50% + " + x + "px), " + y + "px)";
            element.style.transform = smOffset;
        }
    });

    element.addEventListener("mouseleave", () => {
        element.style.transition = "transform 0.6s ease-in-out";
        element.style.transform = window.innerWidth < 640 ? "translate(-50%, -50%)" : "translateX(-50%)";
    });
});

function duplicateMarqueeTracks() {
    document.querySelectorAll(".marquee-track").forEach((track) => {
        const images = [...track.children].map((image) => image.cloneNode(true));
        images.forEach((image) => track.appendChild(image));
    });
    document.querySelectorAll(".marquee-track").forEach((track) => {
        const images = [...track.children].map((image) => image.cloneNode(true));
        images.forEach((image) => track.appendChild(image));
    });
}
duplicateMarqueeTracks();

const marqueeSection = document.querySelector(".marquee-section");
function updateMarquee() {
    if (reducedMotion) return;
    const sectionTop = marqueeSection.offsetTop;
    const offset = (window.scrollY - sectionTop + window.innerHeight) * 0.3;
    document.querySelectorAll("[data-marquee]").forEach((row) => {
        const track = row.querySelector(".marquee-track");
        const transform = row.dataset.marquee === "right"
            ? `translateX(${offset - 200}px)`
            : `translateX(${-offset + 200}px)`;
        track.style.transform = transform;
    });

    document.querySelectorAll("[data-project-card]").forEach((cardWrap, index) => {
        const rect = cardWrap.getBoundingClientRect();
        const card = cardWrap.querySelector(".project-card");
        const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / window.innerHeight));
        const targetScale = 1 - ((3 - 1 - index) * 0.03);
        const scale = 1 - progress * (1 - targetScale) * 0.35;
        card.style.transform = `scale(${Math.max(targetScale, scale)})`;
        cardWrap.style.top = `${4.5 + index * 1.75}rem`;
    });
}
window.addEventListener("scroll", updateMarquee, { passive: true });
updateMarquee();

document.querySelectorAll("[data-scroll-text]").forEach((paragraph) => {
    const text = paragraph.textContent;
    paragraph.textContent = "";
    [...text].forEach((character) => {
        const span = document.createElement("span");
        span.className = "char";
        span.textContent = character;
        paragraph.appendChild(span);
    });

    function updateText() {
        if (reducedMotion) {
            paragraph.querySelectorAll(".char").forEach((char) => char.classList.add("is-active"));
            return;
        }
        const rect = paragraph.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (window.innerHeight * 0.8 - rect.top) / (window.innerHeight * 0.6)));
        const chars = [...paragraph.querySelectorAll(".char")];
        const activeCount = Math.floor(progress * chars.length);
        chars.forEach((char, index) => char.classList.toggle("is-active", index <= activeCount));
    }
    window.addEventListener("scroll", updateText, { passive: true });
    updateText();
});

const projectForm = document.querySelector("#project-form");
if (projectForm) {
    projectForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = new FormData(projectForm);
        const subject = `Project Inquiry: ${data.get("project")}`;
        const body = [
            `Name: ${data.get("name")}`,
            `Email: ${data.get("email")}`,
            `Project type: ${data.get("project")}`,
            `Budget: ${data.get("budget")}`,
            "",
            "Project details:",
            data.get("message")
        ].join("\n");
        window.location.href = `mailto:ar5771703@mail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
}
