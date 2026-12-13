// js/login.js — validates the login form, then goes to the home page
var form = document.getElementById("login-form");
var emailInput = document.getElementById("email");
var passwordInput = document.getElementById("password");

setupPasswordToggles();

form.addEventListener("submit", function (event) {
  event.preventDefault();                       // stop the page from reloading

  var emailOk = validateEmail(emailInput);
  var passwordOk = validatePassword(passwordInput, 1);

  if (emailOk && passwordOk) {
    window.location.href = "index.html";
  }
});
