// ============================================================
// SCROLL REVEAL ANIMATIONS
// ============================================================
(function () {
     const items = document.querySelectorAll('.reveal');
     const io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
               if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
               }
          });
     }, { threshold: 0.1 });

     items.forEach(function (el) { io.observe(el); });
})();


// ============================================================
// TYPEWRITER EFFECT FOR HERO SECTION (DESCRIPTION)
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
     const textToType = "Software Engineer specializing in Flutter & Mobile Infrastructure. Moving beyond basic UI integration to build resilient, enterprise-ready mobile applications. I design end-to-end software solutions featuring clean separation of concerns, optimized state architecture, and robust API contracts.";
     const typewriterElement = document.getElementById('typewriter-text');

     if (typewriterElement) {
          let i = 0;
          function typeWriter() {
               if (i < textToType.length) {
                    typewriterElement.innerHTML += textToType.charAt(i);
                    i++;
                    setTimeout(typeWriter, 20);
               }
          }
          setTimeout(typeWriter, 500);
     }
});


// ============================================================
// INFINITE TYPEWRITER FOR NAME
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
     const nameElement = document.getElementById('name-typewriter');
     const nameText = "Elsaid Atif";
     if (!nameElement) return;

     let charIndex = 0;
     const typeOnce = () => {
          nameElement.textContent = nameText.substring(0, charIndex + 1);
          charIndex++;
          if (charIndex < nameText.length) setTimeout(typeOnce, 110);
     };

     setTimeout(typeOnce, 350);
});


// ============================================================
// POINTER AND SCROLL POLISH
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
     const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
     const header = document.querySelector('header');
     const progress = document.getElementById('scrollProgress');

     function updateScroll() {
          const scrollable = document.documentElement.scrollHeight - window.innerHeight;
          const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
          if (progress) progress.style.width = percent + '%';
          if (header) header.classList.toggle('scrolled', window.scrollY > 24);
     }

     updateScroll();
     window.addEventListener('scroll', updateScroll, { passive: true });

     if (reduceMotion) return;

     const photo = document.querySelector('.photo-frame');
     if (photo) {
          photo.addEventListener('pointermove', (event) => {
               const rect = photo.getBoundingClientRect();
               const x = (event.clientX - rect.left) / rect.width - 0.5;
               const y = (event.clientY - rect.top) / rect.height - 0.5;
               photo.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${y * -7}deg)`;
          });
          photo.addEventListener('pointerleave', () => {
               photo.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
          });
     }

     document.querySelectorAll('.project-card').forEach((card) => {
          card.addEventListener('pointermove', (event) => {
               const rect = card.getBoundingClientRect();
               card.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
               card.style.setProperty('--my', (event.clientY - rect.top) + 'px');

               if (window.innerWidth >= 768) {
                    const x = (event.clientX - rect.left) / rect.width - .5;
                    const y = (event.clientY - rect.top) / rect.height - .5;
                    card.style.setProperty('--ry', (x * 5).toFixed(2) + 'deg');
                    card.style.setProperty('--rx', (y * -5).toFixed(2) + 'deg');
               }
          });
          card.addEventListener('pointerleave', () => {
               card.style.setProperty('--ry', '0deg');
               card.style.setProperty('--rx', '0deg');
          });
     });

     // Canvas particle field with restrained game-like energy
     const canvas = document.createElement('canvas');
     canvas.id = 'gameParticles';
     document.body.prepend(canvas);
     const ctx = canvas.getContext('2d');
     let width = 0;
     let height = 0;
     let particles = [];
     const pointer = { x: -1000, y: -1000 };

     function resize() {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          width = window.innerWidth;
          height = window.innerHeight;
          canvas.width = width * dpr;
          canvas.height = height * dpr;
          canvas.style.width = width + 'px';
          canvas.style.height = height + 'px';
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const count = Math.min(80, Math.floor(width * height / 18000));
          particles = Array.from({ length: count }, () => ({
               x: Math.random() * width,
               y: Math.random() * height,
               vx: (Math.random() - .5) * .12,
               vy: (Math.random() - .5) * .12,
               r: Math.random() * 1.2 + .35
          }));
     }

     function draw() {
          ctx.clearRect(0, 0, width, height);
          for (let i = 0; i < particles.length; i++) {
               const p = particles[i];
               p.x += p.vx;
               p.y += p.vy;
               if (p.x < 0) p.x = width;
               if (p.x > width) p.x = 0;
               if (p.y < 0) p.y = height;
               if (p.y > height) p.y = 0;

               const dx = p.x - pointer.x;
               const dy = p.y - pointer.y;
               const pointerDistance = Math.sqrt(dx * dx + dy * dy);

               ctx.beginPath();
               ctx.fillStyle = pointerDistance < 130 ? 'rgba(255,180,84,.8)' : 'rgba(120,255,214,.38)';
               ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
               ctx.fill();

               for (let j = i + 1; j < particles.length; j++) {
                    const q = particles[j];
                    const lineDx = p.x - q.x;
                    const lineDy = p.y - q.y;
                    const distance = Math.sqrt(lineDx * lineDx + lineDy * lineDy);
                    if (distance < 105) {
                         ctx.beginPath();
                         ctx.strokeStyle = 'rgba(108,140,255,' + (1 - distance / 105) * .08 + ')';
                         ctx.lineWidth = .5;
                         ctx.moveTo(p.x, p.y);
                         ctx.lineTo(q.x, q.y);
                         ctx.stroke();
                    }
               }
          }
          requestAnimationFrame(draw);
     }

     window.addEventListener('resize', resize);
     window.addEventListener('pointermove', (event) => {
          pointer.x = event.clientX;
          pointer.y = event.clientY;
     }, { passive: true });
     resize();
     draw();
});