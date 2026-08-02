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
     let charIndex = 0;
     let isDeleting = false;

     function typeLoop() {
          if (!nameElement) return;

          if (!isDeleting) {
               nameElement.innerHTML = nameText.substring(0, charIndex + 1);
               charIndex++;

               if (charIndex === nameText.length) {
                    isDeleting = true;
                    setTimeout(typeLoop, 2000);
                    return;
               }
          } else {
               nameElement.innerHTML = nameText.substring(0, charIndex - 1);
               charIndex--;

               if (charIndex === 0) {
                    isDeleting = false;
               }
          }

          const speed = isDeleting ? 100 : 150;
          setTimeout(typeLoop, speed);
     }

     typeLoop();
});