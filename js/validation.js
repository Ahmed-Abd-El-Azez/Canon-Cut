// js/validation.js — basic form validation used by login.js and signup.js

function isValidEmail(email) {
  var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   // text@text.text with no spaces
  return pattern.test(email);
}

function showError(input, message) {
  input.classList.add("is-invalid");
  input.parentElement.querySelector(".invalid-feedback").textContent = message;
}

function clearError(input) {
  input.classList.remove("is-invalid");
}

function validateEmail(input) {
  var value = input.value.trim();
  if (value === "") {
    showError(input, "Email is required.");
    return false;
  }
  if (!isValidEmail(value)) {
    showError(input, "Enter a valid email address.");
    return false;
  }
  clearError(input);
  return true;
}

// minLength = 1 for login (just "not empty"), 8 for signup
function validatePassword(input, minLength) {
  if (input.value === "") {
    showError(input, "Password is required.");
    return false;
  }
  if (input.value.length < minLength) {
    showError(input, "Password must be at least " + minLength + " characters.");
    return false;
  }
  clearError(input);
  return true;
}

// Show / Hide buttons next to the password fields
function setupPasswordToggles() {
  var buttons = document.querySelectorAll("[data-toggle-password]");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      var input = document.getElementById(this.dataset.togglePassword);
      if (input.type === "password") {
        input.type = "text";
        this.textContent = "Hide";
      } else {
        input.type = "password";
        this.textContent = "Show";
      }
    });
  }
}
