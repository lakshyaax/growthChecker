// auth.js — handles login/signup toggle and simple validation

// This function switches between Login and Signup forms
function showForm(formName) {
  // Get both form elements
  var loginForm = document.getElementById("loginForm");
  var signupForm = document.getElementById("signupForm");

  // Get both toggle buttons
  var loginBtn = document.getElementById("showLogin");
  var signupBtn = document.getElementById("showSignup");

  if (formName === "login") {
    // Show login, hide signup
    loginForm.style.display = "block";
    signupForm.style.display = "none";

    // Make login button look active
    loginBtn.classList.add("active");
    signupBtn.classList.remove("active");

  } else {
    // Show signup, hide login
    loginForm.style.display = "none";
    signupForm.style.display = "block";

    // Make signup button look active
    signupBtn.classList.add("active");
    loginBtn.classList.remove("active");
  }
}

// Called when user clicks "Login" button
function handleLogin() {
  var email = document.getElementById("loginEmail").value;
  var password = document.getElementById("loginPassword").value;
  var errorMsg = document.getElementById("loginError");

  // Simple check: fields should not be empty
  if (email === "" || password === "") {
    errorMsg.textContent = "Please fill in all fields.";
    return;
  }

  // Save user info to localStorage so dashboard can show their name
  localStorage.setItem("userName", email.split("@")[0]); // use part before @ as name

  // Redirect to dashboard
  window.location.href = "dashboard.html";
}

// Called when user clicks "Sign Up" button
function handleSignup() {
  var name = document.getElementById("signupName").value;
  var email = document.getElementById("signupEmail").value;
  var password = document.getElementById("signupPassword").value;
  var errorMsg = document.getElementById("signupError");

  // Check all fields are filled
  if (name === "" || email === "" || password === "") {
    errorMsg.textContent = "Please fill in all fields.";
    return;
  }

  // Simple password length check
  if (password.length < 6) {
    errorMsg.textContent = "Password must be at least 6 characters.";
    return;
  }

  // Save user's name to localStorage
  localStorage.setItem("userName", name);

  // Redirect to dashboard
  window.location.href = "dashboard.html";
}
