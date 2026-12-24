
// ========================================
// VIOLET PORTAL - SUPABASE AUTHENTICATION
// ========================================

// 1. SUPABASE CONFIGURATION
const SUPABASE_URL = "https://qnymujnnqwcjqjrzxbfx.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Lbrqkw0rcIPDZd-i2q8noA_MQujkOKS";

const supabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

// ========================================
// 2. SIGNUP WITH EMAIL OTP
// ========================================

async function signup(email, password) {
    email = email.trim().toLowerCase();

    if (!email || !password) {
        alert("Please enter Gmail and password.");
        return;
    }

    if (password.length < 8) {
        alert("Password must contain at least 8 characters.");
        return;
    }

    const { data, error } = await supabase.auth.signUp({
        email,
        password
    });

    if (error) {
        alert(error.message);
        return;
    }

    if (data.user && !data.session) {
        alert("OTP sent to your email! Check your inbox.");
        localStorage.setItem("violet_pending_email", email);

        if (typeof showOTPSection === "function") {
            showOTPSection();
        }
    } else {
        alert("Account created successfully!");
    }
}

// ========================================
// 3. VERIFY SIGNUP OTP
// ========================================

async function verifyOTP(email, token) {
    email = email.trim().toLowerCase();
    token = token.trim();

    if (!email || !token) {
        alert("Enter your email and OTP.");
        return;
    }

    const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: "signup"
    });

    if (error) {
        alert(error.message);
        return;
    }

    localStorage.removeItem("violet_pending_email");

    alert("Email verified successfully! Welcome to Violet Portal 💜");

    if (typeof showDashboard === "function") {
        showDashboard(data.user);
    }

    return data;
}

// ========================================
// 4. RESEND OTP
// ========================================

async function resendOTP(email) {
    email = email.trim().toLowerCase();

    const { error } = await supabase.auth.resend({
        type: "signup",
        email
    });

    if (error) {
        alert(error.message);
        return;
    }

    alert("A new OTP has been sent to your email!");
}

// ========================================
// 5. LOGIN
// ========================================

async function login(email, password) {
    email = email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        alert(error.message);
        return;
    }

    alert("Login successful! 💜");

    if (typeof showDashboard === "function") {
        showDashboard(data.user);
    }

    return data;
}

// ========================================
// 6. FORGOT PASSWORD
// ========================================

async function forgotPassword(email) {
    email = email.trim().toLowerCase();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/reset-password.html"
    });

    if (error) {
        alert(error.message);
        return;
    }

    alert("Password reset email sent!");
}

// ========================================
// 7. UPDATE PASSWORD
// ========================================

async function updatePassword(newPassword) {
    if (!newPassword || newPassword.length < 8) {
        alert("Password must contain at least 8 characters.");
        return;
    }

    const { error } = await supabase.auth.updateUser({
        password: newPassword
    });

    if (error) {
        alert(error.message);
        return;
    }

    alert("Password updated successfully!");
}

// ========================================
// 8. LOGOUT
// ========================================

async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    alert("Logged out successfully!");

    window.location.href = "/";
}

// ========================================
// 9. CHECK CURRENT SESSION
// ========================================

async function checkSession() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        console.error(error.message);
        return null;
    }

    return data.session;
}

// ========================================
// 10. AUTH STATE LISTENER
// ========================================

supabase.auth.onAuthStateChange((event, session) => {
    console.log("Violet Auth:", event);

    if (event === "SIGNED_IN") {
        console.log("User logged in:", session?.user?.email);
    }

    if (event === "SIGNED_OUT") {
        console.log("User logged out");
    }

    if (event === "PASSWORD_RECOVERY") {
        console.log("Password recovery started");
    }
});

console.log("💜 Violet Portal Authentication Loaded");
