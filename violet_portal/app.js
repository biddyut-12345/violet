
/* ==========================================
   VIOLET PORTAL - AUTHENTICATION SYSTEM
   Supabase + Gmail OTP + Member Dashboard
========================================== */

// SUPABASE CONFIGURATION
const SUPABASE_URL = "https://qnymujnnqwcjqjrzxbfx.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Lbrqkw0rcIPDZd-i2q8noA_MQujkOKS";

const sb = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

let currentProfile = null;

// HELPER FUNCTIONS
const $ = id => document.getElementById(id);

function show(section) {
    [
        "welcome",
        "signup",
        "login",
        "adminLogin",
        "dashboard",
        "adminPanel"
    ].forEach(id => {
        $(id)?.classList.toggle("hidden", id !== section);
    });
}
// FIX: CONNECT ALL NAVIGATION BUTTONS

document.querySelectorAll("[data-show]").forEach(button => {
    button.addEventListener("click", () => {
        show(button.dataset.show);
    });
});
function message(text) {
    const notice = $("notice");
    if (notice) {
        notice.textContent = text;
        notice.classList.remove("hidden");
    } else {
        alert(text);
    }
}

function emailValue(id) {
    return $(id).value.trim().toLowerCase();
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

// NAVIGATION

// ==========================================
// VIOLET PORTAL - HOME / PROFILE TAB FIX
// ==========================================


/* =====================================
   VIOLET PORTAL - PROFILE TAB FIX
===================================== */

function switchDashboardTab(tabName) {

    const home = document.getElementById("homeTab");
    const profile = document.getElementById("profileTab");

    const homeButton = document.querySelector(
        '[data-tab="homeTab"]'
    );

    const profileButton = document.querySelector(
        '[data-tab="profileTab"]'
    );

    if (!home || !profile) {
        console.error("Dashboard tab sections not found");
        return;
    }

    // Hide both sections first
    home.classList.add("hidden");
    profile.classList.add("hidden");

    home.style.setProperty("display", "none", "important");
    profile.style.setProperty("display", "none", "important");

    // Reset active buttons
    homeButton?.classList.remove("active");
    profileButton?.classList.remove("active");

    // Show selected section
    if (tabName === "homeTab") {
        home.classList.remove("hidden");
        home.style.setProperty("display", "block", "important");
        homeButton?.classList.add("active");
    }

    if (tabName === "profileTab") {
        profile.classList.remove("hidden");
        profile.style.setProperty("display", "block", "important");
        profileButton?.classList.add("active");
    }
}

// Connect buttons
document.querySelectorAll("[data-tab]").forEach(button => {

    button.addEventListener("click", () => {
        switchDashboardTab(button.dataset.tab);
    });

});

// Default dashboard tab
switchDashboardTab("homeTab");



// ==========================================
// 1. SIGNUP + SEND OTP
// ==========================================

async function signup() {
    const username = $("suName").value.trim();
    const email = emailValue("suEmail");
    const password = $("suPass").value;

    if (!username || !email || !password) {
        return message("Please fill all fields.");
    }

    if (password.length < 8) {
        return message("Password must be at least 8 characters.");
    }

    const button = $("sendOtp");
    button.disabled = true;
    button.textContent = "Sending OTP...";

    try {
        const { data, error } = await sb.auth.signUp({
            email,
            password,
            options: {
                data: {
                    username: username
                }
            }
        });

        if (error) throw error;

        $("otpArea").classList.remove("hidden");

        message(
            data.session
                ? "Account created successfully!"
                : "OTP sent! Check your Gmail inbox and spam folder."
        );

    } catch (error) {
        message(error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Create account & send OTP";
    }
}

$("sendOtp")?.addEventListener("click", signup);

// ==========================================
// 2. VERIFY OTP
// ==========================================

async function verifyOTP() {
    const email = emailValue("suEmail");
    const token = $("suOtp").value.trim();

    if (!email || !/^\d{6,8}$/.test(token)) {
        return message("Enter your email and 6-8 digit OTP.");
    }

    const button = $("verifyOtp");
    button.disabled = true;

    try {
        const { data, error } = await sb.auth.verifyOtp({
            email,
            token,
            type: "signup"
        });

        if (error) throw error;

        $("suOtp").value = "";

        message("Email verified successfully! Welcome to Violet Portal 💜");

        await loadUser(data.user);

    } catch (error) {
        message(error.message);
    } finally {
        button.disabled = false;
    }
}

$("verifyOtp")?.addEventListener("click", verifyOTP);

// ==========================================
// 3. RESEND OTP
// ==========================================

async function resendOTP() {
    const email = emailValue("suEmail");

    if (!email) {
        return message("Enter your Gmail first.");
    }

    try {
        const { error } = await sb.auth.resend({
            type: "signup",
            email
        });

        if (error) throw error;

        message("New OTP requested. Check your Gmail.");

    } catch (error) {
        message(error.message);
    }
}

// Create resend button automatically
const otpArea = $("otpArea");

if (otpArea && !$("resendOtp")) {
    const resend = document.createElement("button");

    resend.id = "resendOtp";
    resend.type = "button";
    resend.textContent = "Resend OTP";
    resend.className = "btn ghost full";

    otpArea.appendChild(resend);
    resend.addEventListener("click", resendOTP);
}

// ==========================================
// 4. USER LOGIN
// ==========================================

async function login() {
    const email = emailValue("liEmail");
    const password = $("liPass").value;

    if (!email || !password) {
        return message("Enter email and password.");
    }

    const button = $("userLogin");
    button.disabled = true;

    try {
        const { data, error } =
            await sb.auth.signInWithPassword({
                email,
                password
            });

        if (error) throw error;

        await loadUser(data.user);

    } catch (error) {
        message(error.message);
    } finally {
        button.disabled = false;
    }
}

$("userLogin")?.addEventListener("click", login);

// ==========================================
// 5. ADMIN LOGIN
// ==========================================

async function adminLogin() {
    const email = emailValue("adEmail");
    const password = $("adPass").value;

    if (!email || !password) {
        return message("Enter admin email and password.");
    }

    const button = $("adminSignIn");
    button.disabled = true;

    try {
        const { data, error } =
            await sb.auth.signInWithPassword({
                email,
                password
            });

        if (error) throw error;

        const { data: profile, error: profileError } =
            await sb.from("profiles")
                .select("id,is_admin,username,email,progress")
                .eq("id", data.user.id)
                .maybeSingle();

        if (profileError) throw profileError;

        if (!profile || profile.is_admin !== true) {
            await sb.auth.signOut();
            return message("Admin access denied.");
        }

        currentProfile = profile;
        await loadAdmin();
        show("adminPanel");

    } catch (error) {
        message(error.message);
    } finally {
        button.disabled = false;
    }
}

$("adminSignIn")?.addEventListener("click", adminLogin);

// ==========================================
// 6. LOAD USER PROFILE
// ==========================================

async function loadUser(user) {
    const { data: profile, error } =
        await sb.from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle();

    if (error) {
        return message("Profile loading failed: " + error.message);
    }

    if (!profile) {
        return message(
            "Profile not found. Check your Supabase profile creation trigger."
        );
    }

    if (profile.is_admin === true) {
        currentProfile = profile;
        await loadAdmin();
        show("adminPanel");
        return;
    }

    currentProfile = profile;

    $("hello").textContent =
        "Hello, " + (profile.username || "Member");

    $("profileName").textContent =
        profile.username || "Member";

    $("profileEmail").textContent = user.email || "";

    $("progress").textContent =
        Number(profile.progress || 0);

    // Record login activity
    const { error: activityError } =
        await sb.from("login_events")
            .insert({ user_id: user.id });

    if (activityError) {
        console.warn("Activity logging:", activityError.message);
    }

    show("dashboard");
}

// ==========================================
// 7. ADMIN DASHBOARD
// ==========================================

async function loadAdmin() {
    const { data: users, error: usersError } =
        await sb.from("profiles")
            .select("username,email,created_at")
            .order("created_at", { ascending: false });

    if (usersError) {
        return message(usersError.message);
    }

    const { data: logs, error: logsError } =
        await sb.from("login_events")
            .select("created_at,user_id,profiles(email)")
            .order("created_at", { ascending: false })
            .limit(30);

    if (logsError) {
        return message(logsError.message);
    }

    $("memberCount").textContent = users.length;
    $("loginCount").textContent = logs.length;

    $("usersBody").innerHTML = users.map(user => `
        <tr>
            <td>${escapeHTML(user.username || "-")}</td>
            <td>${escapeHTML(user.email || "-")}</td>
            <td>${user.created_at
                ? new Date(user.created_at).toLocaleDateString()
                : "-"}</td>
        </tr>
    `).join("");

    $("activityBody").innerHTML = logs.map(log => `
        <tr>
            <td>${escapeHTML(log.profiles?.email || "Member")}</td>
            <td>${log.created_at
                ? new Date(log.created_at).toLocaleString()
                : "-"}</td>
        </tr>
    `).join("");
}

// ==========================================
// 8. DEMO CATALOGUE
// ==========================================

document.querySelectorAll(".tiers button").forEach(button => {
    button.addEventListener("click", async () => {
        const card = button.closest(".catalog");
        const isVisa = card?.querySelector("h3")
            ?.textContent.includes("Visa");

        const output = $(isVisa ? "visaPrice" : "masterPrice");

        if (output) {
            output.textContent =
                button.dataset.tier + " - Demo selection";
        }

        if (!currentProfile) return;

        const next = Number(currentProfile.progress || 0) + 1;

        const { error } = await sb.from("profiles")
            .update({ progress: next })
            .eq("id", currentProfile.id);

        if (error) {
            return message(error.message);
        }

        currentProfile.progress = next;
        $("progress").textContent = next;
    });
});

// ==========================================
// 9. LOGOUT
// ==========================================

async function logout() {
    const { error } = await sb.auth.signOut();

    if (error) {
        return message(error.message);
    }

    currentProfile = null;
    show("welcome");
    message("Logged out successfully.");
}

$("logout")?.addEventListener("click", logout);
$("adminLogout")?.addEventListener("click", logout);

// ==========================================
// 10. SESSION RESTORE
// ==========================================

async function initialize() {
    const { data, error } = await sb.auth.getSession();

    if (error) {
        console.error(error.message);
        return;
    }

    if (data.session?.user) {
        await loadUser(data.session.user);
    }
}

initialize();

console.log("💜 Violet Portal loaded successfully!");
// ==========================================
// SHOW / HIDE PASSWORD
// ==========================================

["suPass", "liPass", "adPass"].forEach(id => {
    const input = document.getElementById(id);

    if (!input) return;

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = "Show password";

    button.style.cssText = `
        background: transparent;
        color: #b76aff;
        border: 1px solid #7040a0;
        border-radius: 8px;
        padding: 7px 14px;
        margin-top: 8px;
        cursor: pointer;
        font-size: 13px;
    `;

    button.addEventListener("click", () => {
        const visible = input.type === "text";

        input.type = visible ? "password" : "text";
        button.textContent = visible
            ? "Show password"
            : "Hide password";
    });

    input.insertAdjacentElement("afterend", button);
});

console.log("Violet password visibility enabled");
