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
  The contact form is sent through FormSubmit (https://formsubmit.co),
  a free service that forwards form submissions to an e-mail address.
  GitHub Pages can't send e-mails by itself, so a service like this is needed.

  FORM_RECIPIENT is the inbox that receives the messages. Two ways to fill it in:

  1. Before activation: the e-mail address, Base64-encoded, so it doesn't
     appear as plain text in the page source (keeps simple spam scrapers away).
     Encode a new address in the browser console with:  btoa("name@example.com")
     and put it here with the "b64:" prefix.

  2. After activation (recommended): FormSubmit e-mails you a random alias
     (e.g. "a1b2c3d4e5f6...") – put it here WITHOUT the "b64:" prefix.
     The real address is then not in the page at all.

  Currently: test inbox (switch to the client's address before launch).
*/
const FORM_RECIPIENT = "b64:cGVuZWFsZWtzYW5kZXJAZ21haWwuY29t";

const FORM_ENDPOINT = "https://formsubmit.co/ajax/" +
  (FORM_RECIPIENT.startsWith("b64:") ? atob(FORM_RECIPIENT.slice(4)) : FORM_RECIPIENT);

const FORM_EMAIL_SUBJECT = "Novo sporočilo s spletne strani";

const FORM_MESSAGES = {
  sending: "Pošiljam sporočilo …",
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
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const formSubmitButton = contactForm.querySelector(".form-submit");
const formRequiredInputs = contactForm.querySelectorAll("[required]");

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

contactForm.addEventListener("submit", async (event) => {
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
    "Ime in priimek":     contactForm.elements["ime"].value.trim(),
    "Telefon ali e-pošta": contactForm.elements["kontakt"].value.trim(),
    "Sporočilo":          contactForm.elements["sporocilo"].value.trim(),
    _subject:  FORM_EMAIL_SUBJECT,
    _template: "table"
  };

  /* If the visitor left an e-mail address, "Reply" in your inbox goes straight to them */
  const contactValue = formData["Telefon ali e-pošta"];
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue)) {
    formData._replyto = contactValue;
  }

  formSubmitButton.disabled = true;
  showFormStatus(FORM_MESSAGES.sending);

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(formData)
    });

    const result = await response.json();

    /* FormSubmit returns success as the string "true" or "false" */
    if (!response.ok || String(result.success) !== "true") {
      throw new Error(result.message || "Form request failed");
    }

    contactForm.reset();
    showFormStatus(FORM_MESSAGES.success, "success");
  } catch (error) {
    console.error("Contact form error:", error);
    showFormStatus(FORM_MESSAGES.error, "error");
  } finally {
    formSubmitButton.disabled = false;
  }
});


/* =============================================================
   4. FOOTER YEAR (keeps the © year current automatically)
   ============================================================= */
document.querySelector("#current-year").textContent = new Date().getFullYear();
