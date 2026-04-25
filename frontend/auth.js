let isLogin = true;

function toggleForm() {
    const title = document.getElementById("formTitle");
    const button = document.querySelector("button");
    const text = document.getElementById("toggleText");

    isLogin = !isLogin;

    if (isLogin) {
        title.innerText = "Login";
        button.innerText = "Login";
        text.innerHTML = `Don't have an account? <span onclick="toggleForm()">Sign up</span>`;
    } else {
        title.innerText = "Sign Up";
        button.innerText = "Sign Up";
        text.innerHTML = `Already have an account? <span onclick="toggleForm()">Login</span>`;
    }
}

function handleAuth() {
    // Dummy logic (for now)
    alert(isLogin ? "Logged in!" : "Account created!");

    // Redirect to dashboard
    window.location.href = "dashboard.html";
}