// ============================================================
// CONTACT FORM HANDLER
// ============================================================
(function () {
     const form = document.getElementById('contactForm');
     const toast = document.getElementById('toast');

     function showToast(msg) {
          toast.textContent = msg;
          toast.classList.add('show');
          setTimeout(function () { toast.classList.remove('show'); }, 3200);
     }

     form.addEventListener('submit', function (e) {
          e.preventDefault();
          const name = form.name.value.trim();
          const email = form.email.value.trim();
          const message = form.message.value.trim();

          if (!name || !email || !message) {
               showToast('// please fill in all fields first');
               return;
          }

          const subject = encodeURIComponent('Portfolio inquiry from ' + name);
          const body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
          window.location.href = 'mailto:elsaidatif9@gmail.com?subject=' + subject + '&body=' + body;
          showToast('// opening your email client…');
     });
})();