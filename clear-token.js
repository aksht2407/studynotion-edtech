// Clear corrupted token and reload page
console.log("=== CLEARING CORRUPTED TOKEN ===");

// Clear the corrupted token
localStorage.removeItem("token");
console.log("Corrupted token removed from localStorage");

// Clear any other potentially corrupted data
localStorage.removeItem("user");
console.log("User data removed from localStorage");

// Reload the page to force re-login
console.log("Reloading page for fresh login...");
window.location.href = "/login";
