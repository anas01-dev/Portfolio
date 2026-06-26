const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
const heroSection = document.querySelector('.main');
const revealEls = document.querySelectorAll('.reveal');
const toast = document.querySelector('.toast');
const contactForm = document.getElementById('contactForm');
const nameInput = document.getElementById('name');
const phoneInput = document.getElementById('phone');
const messageInput = document.getElementById('message');
const banner = document.querySelector('.banner');
const slider = document.querySelector('.banner .slider');

const skills = ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL', 'Figma', 'Design', 'Animation'];
const colors = ['#FF5C5C', '#5CC8FF', '#FFD15C', '#7C5CFF', '#5CFFB0', '#FF8C5C', '#FF5CC8', '#A0FF5C'];
const throttleDelay = 60;
let lastTime = 0;
let toastTimeout = null;
let rotation = 0;
let velocity = 0.08;
let isDragging = false;
let lastX = 0;
let dragVelocity = 0;
let lastMoveTime = 0;

function toggleNav(){
    if (!navToggle || !navLinks) return;
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navLinks.classList.toggle('open', !expanded);
}

navToggle?.addEventListener('click', toggleNav);

navLinks?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        if (!navToggle || !navLinks) return;
        navToggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('open');
    });
});

heroSection?.addEventListener('pointermove', (e) => {
    const now = Date.now();
    if (now - lastTime < throttleDelay) return;
    lastTime = now;

    const rect = heroSection.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    spawnSkillTag(x, y);
});

heroSection?.addEventListener('pointerleave', () => {
    lastTime = 0;
});

function spawnSkillTag(x, y) {
    if (!heroSection) return;
    const tag = document.createElement('span');
    tag.className = 'skill-tag';
    tag.textContent = skills[Math.floor(Math.random() * skills.length)];
    const color = colors[Math.floor(Math.random() * colors.length)];

    tag.style.left = `${x}px`;
    tag.style.top = `${y}px`;
    tag.style.color = color;
    tag.style.border = `1px solid ${color}`;
    tag.style.backgroundColor = `${color}1A`;

    heroSection.appendChild(tag);
    setTimeout(() => tag.remove(), 1100);
}

function showToast(message){
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove('show'), 2800);
}

if (contactForm){
    contactForm.addEventListener('submit', function(e){
        e.preventDefault();

        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        const message = messageInput.value.trim();

        if (!name || !phone || !message){
            showToast('Please complete all fields before sending.');
            return;
        }

        const text = `Hi! My name is ${name} (${phone}). ${message}`;
        const yourNumber = '21629686207';
        const url = `https://wa.me/${yourNumber}?text=${encodeURIComponent(text)}`;

        showToast('Opening WhatsApp...');
        window.open(url, '_blank');
        contactForm.reset();
    });
}

function render(){
    if (!slider) return;
    slider.style.transform = `perspective(1000px) rotateX(-16deg) rotateY(${rotation}deg)`;
}

function frame(){
    if (!isDragging){
        rotation += velocity;
        velocity += (0.08 - velocity) * 0.02;
    }
    render();
    requestAnimationFrame(frame);
}
frame();

function startDrag(x){
    if (!banner) return;
    isDragging = true;
    lastX = x;
    dragVelocity = 0;
    lastMoveTime = performance.now();
    banner.classList.add('dragging');
}

function moveDrag(x){
    if (!isDragging) return;
    const now = performance.now();
    const dt = Math.max(now - lastMoveTime, 1);
    const dx = x - lastX;
    rotation += dx * 0.5;
    dragVelocity = (dx * 0.5) / dt * 16;
    lastX = x;
    lastMoveTime = now;
    render();
}

function endDrag(){
    if (!isDragging) return;
    isDragging = false;
    velocity = dragVelocity;
    banner.classList.remove('dragging');
}

banner?.addEventListener('mousedown', e => startDrag(e.clientX));
window.addEventListener('mousemove', e => moveDrag(e.clientX));
window.addEventListener('mouseup', endDrag);

banner?.addEventListener('touchstart', e => startDrag(e.touches[0].clientX), {passive: true});
window.addEventListener('touchmove', e => moveDrag(e.touches[0].clientX), {passive: true});
window.addEventListener('touchend', endDrag);

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
        if (entry.isIntersecting){
            setTimeout(() => entry.target.classList.add('is-visible'), idx * 80);
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.16, rootMargin: '0px 0px -80px 0px' });

revealEls.forEach(el => revealObserver.observe(el));
