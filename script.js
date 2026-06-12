const roles = [
  "Java Developer",
  "Backend Developer",
  "Software Engineer"
];

let roleIndex = 0;
let charIndex = 0;
let currentText = "";
let deleting = false;

function typeEffect() {

  const typingElement = document.querySelector(".typing");

  if (!typingElement) return;

  const currentRole = roles[roleIndex];

  if (!deleting) {

    currentText = currentRole.substring(0, charIndex + 1);
    charIndex++;

    if (charIndex === currentRole.length) {
      deleting = true;

      setTimeout(typeEffect, 1500);

      typingElement.textContent = currentText;

      return;
    }

  } else {

    currentText = currentRole.substring(0, charIndex - 1);
    charIndex--;

    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }

  typingElement.textContent = currentText;

  setTimeout(typeEffect, deleting ? 50 : 100);
}

typeEffect();

/* Smooth Reveal Animation */

const observer = new IntersectionObserver((entries) => {

  entries.forEach((entry) => {

    if (entry.isIntersecting) {
      entry.target.classList.add("show");
    }

  });

}, {
  threshold: 0.1
});

document.querySelectorAll("section").forEach((section) => {
  observer.observe(section);
});
/* Scroll Animation */
const hiddenElements = document.querySelectorAll(".hidden");

const hiddenObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        }
    });
});

hiddenElements.forEach((el) => hiddenObserver.observe(el));






