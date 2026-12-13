// js/signup.js — validates the signup form, then goes to the login page
var form = document.getElementById("signup-form");
var nameInput = document.getElementById("name");
var emailInput = document.getElementById("email");
var passwordInput = document.getElementById("password");
var confirmInput = document.getElementById("confirm");

setupPasswordToggles();

function validateName() {
  if (nameInput.value.trim().length < 2) {
    showError(nameInput, "Enter at least 2 characters.");
    return false;
  }
  clearError(nameInput);
  return true;
}

function validateConfirm() {
  if (confirmInput.value !== passwordInput.value) {
    showError(confirmInput, "Passwords do not match.");
    return false;
  }
  clearError(confirmInput);
  return true;
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  var nameOk = validateName();
  var emailOk = validateEmail(emailInput);
  var passwordOk = validatePassword(passwordInput, 8);
  var confirmOk = validateConfirm();

  if (nameOk && emailOk && passwordOk && confirmOk) {
    window.location.href = "login.html";
  }
});
