// Add your Supabase project URL and anon/public key here. Never put a service-role key in browser code.
const SUPABASE_URL = "https://qnymujnnqwcjqjrzxbfx.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Lbrqkw0rcIPDZd-i2q8noA_MQujkOKS";
const configured = !SUPABASE_URL.startsWith("YOUR_") && !SUPABASE_ANON_KEY.startsWith("YOUR_");
const sb = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
const sections = ["welcome","signup","login","adminLogin","dashboard","adminPanel"];
let currentProfile = null;
function show(id){sections.forEach(x=>$(x).classList.toggle("hidden",x!==id));$("notice").classList.add("hidden")}
function note(msg){$("notice").textContent=msg;$("notice").classList.remove("hidden")}
function ready(){if(!configured){note("Setup required: add your Supabase URL and anon key in app.js, then run the SQL in supabase.sql.");return false}return true}
document.querySelectorAll("[data-show]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.show)));
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");["homeTab","profileTab"].forEach(x=>$(x).classList.toggle("hidden",x!==b.dataset.tab))}));
$("sendOtp").onclick=async()=>{if(!ready())return;const username=$("suName").value.trim(),email=$("suEmail").value.trim(),password=$("suPass").value;if(!username||!email||password.length<8)return note("Enter a username, valid email and password of at least 8 characters.");const {data,error}=await sb.auth.signUp({email,password,options: {
  data: { username },
  emailRedirectTo: "https://violetcc.netlify.app"
}});if(error)return note(error.message);$("otpArea").classList.remove("hidden");note("Verification code sent if email OTP is enabled in Supabase. Check your inbox.");};
$("verifyOtp").onclick=async()=>{if(!ready())return;const {data,error}=await sb.auth.verifyOtp({email:$("suEmail").value.trim(),token:$("suOtp").value.trim(),type:"signup"});if(error)return note(error.message);await loadUser(data.user);};
async function login(admin=false){if(!ready())return;const email=$(admin?"adEmail":"liEmail").value.trim(),password=$(admin?"adPass":"liPass").value;const {data,error}=await sb.auth.signInWithPassword({email,password});if(error)return note(error.message);await loadUser(data.user,admin)}
$("userLogin").onclick=()=>login(false);$("adminSignIn").onclick=()=>login(true);
async function loadUser(user,expectAdmin=false){const {data:profile,error}=await sb.from("profiles").select("*").eq("id",user.id).single();if(error)return note("Profile unavailable. Check the database setup and try again.");if(expectAdmin&&!profile.is_admin){await sb.auth.signOut();return note("This account does not have admin permission.");}currentProfile=profile;await sb.from("login_events").insert({user_id:user.id});if(profile.is_admin){await loadAdmin();show("adminPanel")}else{ $("hello").textContent=`Hello, ${profile.username||"member"}.`; $("profileName").textContent=profile.username||"Member";$("profileEmail").textContent=user.email||"";$("progress").textContent=profile.progress||0;show("dashboard")}}
async function loadAdmin(){const [users,logs]=await Promise.all([sb.from("profiles").select("username,email,created_at").order("created_at",{ascending:false}),sb.from("login_events").select("created_at,user_id,profiles(email)").order("created_at",{ascending:false}).limit(30)]);if(users.error||logs.error)return note("Could not load admin data. Check admin RLS policies.");$("memberCount").textContent=users.data.length;$("loginCount").textContent=logs.data.length;$("usersBody").innerHTML=users.data.map(u=>`<tr><td>${esc(u.username||"—")}</td><td>${esc(u.email||"—")}</td><td>${new Date(u.created_at).toLocaleDateString()}</td></tr>`).join("")||'<tr><td colspan="3">No members yet</td></tr>';$("activityBody").innerHTML=logs.data.map(l=>`<tr><td>${esc(l.profiles?.email||"Member")}</td><td>${new Date(l.created_at).toLocaleString()}</td></tr>`).join("")||'<tr><td colspan="2">No activity yet</td></tr>'}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function logout(){if(sb)await sb.auth.signOut();currentProfile=null;show("welcome");note("You have been logged out.")}
$("logout").onclick=logout;$("adminLogout").onclick=logout;
document.querySelectorAll(".tiers button").forEach(b=>b.onclick=async()=>{const card=b.closest(".catalog"),type=card.querySelector("h3").textContent.includes("Visa")?"Visa":"Mastercard";const out=$(type==="Visa"?"visaPrice":"masterPrice");out.textContent=`${b.dataset.tier} • Demo tier • DM @ [RATE]`;if(currentProfile){const next=(currentProfile.progress||0)+1;const {error}=await sb.from("profiles").update({progress:next}).eq("id",currentProfile.id);if(!error){currentProfile.progress=next;$("progress").textContent=next}}});
if(configured){sb.auth.getSession().then(async({data})=>{if(data.session)await loadUser(data.session.user)});sb.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT")show("welcome")})}
