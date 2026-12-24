/* =============================================================
   BUTIČNA POMOČ NA DOMU – SCRIPTS

   Contents
   1. Settings (form endpoint + messages)
   2. Mobile menu
   3. Contact form
   4. Footer year
   ============================================================= */


/* =============================================================
   1. SETTINGS
   ============================================================= */

/*
  The contact form is sent through Web3Forms (https://web3forms.com),
  a free service (250 messages/month) that forwards form submissions
  to an e-mail address. GitHub Pages can't send e-mails by itself,
  so a service like this is needed.

  FORM_ACCESS_KEY decides which inbox receives the messages. Get one at
  web3forms.com: enter the e-mail address → "Create Access Key" → the key
  arrives by e-mail. The key is safe to have in public code: it does not
  reveal the e-mail address.

  Currently: test inbox (replace with the client's key before launch).
*/
const FORM_ACCESS_KEY = "6a84e58d-15e2-4ad4-a166-1591c49f3dac";

const FORM_ENDPOINT = "https://api.web3forms.com/submit";

const FORM_SENDER_NAME = "Spletna stran – Harmonija doma";

/* After this many seconds the visitor sees FORM_MESSAGES.slow;
   after FORM_TIMEOUT_SECONDS the attempt is abandoned and shows the error */
const FORM_SLOW_SECONDS = 8;
const FORM_TIMEOUT_SECONDS = 30;

const FORM_EMAIL_SUBJECT = "Novo sporočilo s spletne strani";

const FORM_MESSAGES = {
  sending: "Pošiljam sporočilo …",
  slow:    "Pošiljanje traja malo dlje, prosimo počakajte …",
  success: "Hvala! Sporočilo je poslano. Odgovorim vam v najkrajšem možnem času.",
  error:   "Sporočila ni bilo mogoče poslati. Pokličite na 031 348 794 ali pišite na harmonijadoma@outlook.com.",
  invalid: "Prosimo, izpolnite vsa polja."
};


/* =============================================================
   2. MOBILE MENU
   ============================================================= */
const menuToggleButton = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
const MOBILE_MENU_BREAKPOINT = 900;   /* must match the 900px media query in style.css */

function setMobileMenuOpen(isOpen) {
  mainNav.classList.toggle("is-open", isOpen);
  menuToggleButton.setAttribute("aria-expanded", String(isOpen));
  menuToggleButton.setAttribute("aria-label", isOpen ? "Zapri meni" : "Odpri meni");
}

menuToggleButton.addEventListener("click", () => {
  const isOpen = !mainNav.classList.contains("is-open");
  setMobileMenuOpen(isOpen);
});

/* Close the menu after a link is tapped */
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMobileMenuOpen(false));
});

/* Close with the Escape key */
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMobileMenuOpen(false);
});

/* Reset when the window is resized to desktop width */
window.addEventListener("resize", () => {
  if (window.innerWidth > MOBILE_MENU_BREAKPOINT) setMobileMenuOpen(false);
});


/* =============================================================
   3. CONTACT FORM
   ============================================================= */
/* Only the homepage has the form; the "?." below lets this script run on other pages too */
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const formSubmitButton = contactForm?.querySelector(".form-submit");
const formRequiredInputs = contactForm?.querySelectorAll("[required]") ?? [];

function showFormStatus(message, type = "") {
  formStatus.textContent = message;
  formStatus.className = "form-status" + (type ? " is-" + type : "");
}

function validateForm() {
  let isValid = true;
  formRequiredInputs.forEach((input) => {
    const isEmpty = input.value.trim() === "";
    input.classList.toggle("is-invalid", isEmpty);
    if (isEmpty) isValid = false;
  });
  return isValid;
}

/* Remove the red border as soon as the person starts typing */
formRequiredInputs.forEach((input) => {
  input.addEventListener("input", () => input.classList.remove("is-invalid"));
});

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!validateForm()) {
    showFormStatus(FORM_MESSAGES.invalid, "error");
    return;
  }

  /* Spam trap filled in → silently pretend it worked */
  if (contactForm.elements["_honey"].value !== "") {
    contactForm.reset();
    showFormStatus(FORM_MESSAGES.success, "success");
    return;
  }

  const formData = {
    access_key: FORM_ACCESS_KEY,
    subject:    FORM_EMAIL_SUBJECT,
    from_name:  FORM_SENDER_NAME,
    "Ime in priimek":      contactForm.elements["ime"].value.trim(),
    "Telefon ali e-pošta": contactForm.elements["kontakt"].value.trim(),
    "Sporočilo":           contactForm.elements["sporocilo"].value.trim()
  };

  /* If the visitor left an e-mail address, "Reply" in your inbox goes straight to them */
  const contactValue = formData["Telefon ali e-pošta"];
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue)) {
    formData.replyto = contactValue;
  }

  formSubmitButton.disabled = true;
  showFormStatus(FORM_MESSAGES.sending);

  const slowTimer = setTimeout(() => showFormStatus(FORM_MESSAGES.slow), FORM_SLOW_SECONDS * 1000);
  const abort = new AbortController();
  const abortTimer = setTimeout(() => abort.abort(), FORM_TIMEOUT_SECONDS * 1000);

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(formData),
      signal: abort.signal
    });

    const result = await response.json();

    if (!response.ok || result.success !== true) {
      throw new Error(result.message || "Form request failed");
    }

    contactForm.reset();
    showFormStatus(FORM_MESSAGES.success, "success");
  } catch (error) {
    console.error("Contact form error:", error);
    showFormStatus(FORM_MESSAGES.error, "error");
  } finally {
    clearTimeout(slowTimer);
    clearTimeout(abortTimer);
    formSubmitButton.disabled = false;
  }
});


/* =============================================================
   4. FOOTER YEAR (keeps the © year current automatically)
   ============================================================= */
document.querySelector("#current-year").textContent = new Date().getFullYear();
