/* app.js - updated: clears register form and removes any displayed initials after successful registration */
const apiBase = "/api"; // keep unless your controllers use a different base

// UI helpers
function showPanel(id) {
  document.querySelectorAll(".panel").forEach(p => p.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}
function showMessage(text, kind="success") {
  const el = document.getElementById("msg");
  el.textContent = text;
  el.className = "";
  el.classList.add(kind==="success" ? "success" : "error");
  el.classList.remove("hidden");
  setTimeout(()=> el.classList.add("hidden"), 5000);
}
function clearMessage(){ document.getElementById("msg").classList.add("hidden"); }

// Safe parse helper: returns parsed JSON if possible, otherwise raw text, or null for empty
async function parseJsonSafe(response) {
  const txt = await response.text();
  if (!txt) return null;
  try { return JSON.parse(txt); }
  catch { return txt; }
}

// Nav bindings
document.getElementById("nav-login").onclick = () => { clearMessage(); showPanel("login-section"); };
document.getElementById("nav-register").onclick = () => { clearMessage(); showPanel("register-section"); };
document.getElementById("nav-contestant").onclick = () => { clearMessage(); showPanel("contestant-section"); };
document.getElementById("nav-quiz").onclick = () => { clearMessage(); showPanel("quiz-section"); };

// Persist minimal user info after login
function setLoggedUser(obj) {
  if (!obj) return localStorage.removeItem("user");
  localStorage.setItem("user", JSON.stringify(obj));
  document.getElementById("user-info").textContent = `Logged in: ${obj.username || obj.email || obj.id || ""}`;
}
function getLoggedUser() {
  const s = localStorage.getItem("user");
  return s ? JSON.parse(s) : null;
}

// LOGIN
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const body = { username: fd.get("username"), password: fd.get("password") };
  try {
    const res = await fetch(`${apiBase}/users/login`, {
      method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body)
    });
    const parsed = await parseJsonSafe(res);
    if (!res.ok) throw parsed || `HTTP ${res.status}`;
    // store user (backend returns a User entity per your controllers)
    setLoggedUser(parsed);
    showMessage("Login successful");
    // Redirect to quiz create page automatically and pre-fill createdBy if possible
    const userId = parsed && (parsed.id || parsed.userId || parsed.user_id);
    if (userId) {
      const createdByInput = document.querySelector("#create-quiz-form [name='createdBy']");
      if (createdByInput) createdByInput.value = userId;
    }
    showPanel("quiz-section");
  } catch (err) {
    showMessage("Login failed: " + err, "error");
  }
});

// REGISTER USER
document.getElementById("register-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const body = { username: fd.get("username"), password: fd.get("password") };
  try {
    const res = await fetch(`${apiBase}/users/register`, {
      method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body)
    });
    const parsed = await parseJsonSafe(res);
    if (!res.ok) throw parsed || `HTTP ${res.status}`;
    showMessage("User registered: " + (parsed && (parsed.id || parsed.username) ? (parsed.id || parsed.username) : "success"));

    // --- NEW: Clear register form fields and remove any displayed initials
    const registerForm = document.getElementById("register-form");
    if (registerForm) registerForm.reset();

    // Clear any header user-info text (initials)
    const ui = document.getElementById("user-info");
    if (ui) ui.textContent = "";

    // Redirect to login panel (login fields will be blank)
    showPanel("login-section");
    const loginUsername = document.querySelector("#login-form [name='username']");
    if (loginUsername) loginUsername.value = ""; // ensure it's NOT pre-filled
    const loginPass = document.querySelector("#login-form [name='password']");
    if (loginPass) loginPass.focus();
  } catch (err) {
    showMessage("Registration failed: " + err, "error");
  }
});

// CONTESTANT register
document.getElementById("contestant-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const body = { name: fd.get("name"), email: fd.get("email") };
  try {
    const res = await fetch(`${apiBase}/contestants/register`, {
      method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body)
    });
    const parsed = await parseJsonSafe(res);
    if (!res.ok) throw parsed || `HTTP ${res.status}`;
    showMessage("Contestant registered: " + (parsed && (parsed.id || parsed.name) ? (parsed.id || parsed.name) : "success"));
    // clear contestant form after successful register
    const cform = document.getElementById("contestant-form");
    if (cform) cform.reset();
  } catch (err) {
    showMessage("Contestant registration failed: " + err, "error");
  }
});

// GET contestant
document.getElementById("btn-get-contestant").addEventListener("click", async () => {
  const id = document.getElementById("get-contestant-id").value;
  if(!id) return showMessage("Enter contestant id", "error");
  try {
    const res = await fetch(`${apiBase}/contestants/${id}`);
    const parsed = await parseJsonSafe(res);
    if (!res.ok) throw parsed || `HTTP ${res.status}`;
    document.getElementById("contestant-result").textContent = JSON.stringify(parsed, null, 2);
  } catch (err) {
    showMessage("Failed to get contestant: " + err, "error");
  }
});

/* ----------------------------
   QUIZ: create builder + submit
   ---------------------------- */
const qBuilder = document.getElementById("questions-builder");
const addQuestionButton = document.getElementById("btn-add-question");

function createQuestionBuilder(index, data = {}) {
  const wrapper = document.createElement("div");
  wrapper.className = "question-builder";
  wrapper.dataset.index = index;
  wrapper.innerHTML = `
    <strong>Question ${index+1}</strong>
    <label>Text <input name="text" value="${data.text ?? ''}" required></label>
    <label>Option A <input name="optionA" value="${data.optionA ?? ''}" required></label>
    <label>Option B <input name="optionB" value="${data.optionB ?? ''}" required></label>
    <label>Option C <input name="optionC" value="${data.optionC ?? ''}"></label>
    <label>Option D <input name="optionD" value="${data.optionD ?? ''}"></label>
    <label class="small">Correct answer index (0=A,1=B,2=C,3=D) <input name="correctAnswerIndex" type="number" min="0" max="3" value="${data.correctAnswerIndex ?? 0}" required></label>
    <button type="button" class="remove-question">Remove</button>
  `;
  wrapper.querySelector(".remove-question").onclick = () => wrapper.remove();
  return wrapper;
}

addQuestionButton.addEventListener("click", () => {
  const idx = qBuilder.children.length;
  qBuilder.appendChild(createQuestionBuilder(idx));
});

// create quiz submit
document.getElementById("create-quiz-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const title = fd.get("title");
  const description = fd.get("description");
  let createdBy = fd.get("createdBy");
  if (!createdBy) {
    const user = getLoggedUser();
    createdBy = user && (user.id || user.userId) ? (user.id || user.userId) : null;
  }
  if (!createdBy) {
    return showMessage("CreatedBy is required (enter user id or login).", "error");
  }

  // build questions
  const questions = Array.from(qBuilder.children).map((node) => {
    const get = (name) => (node.querySelector(`[name="${name}"]`)?.value ?? null);
    return {
      text: get("text"),
      optionA: get("optionA"),
      optionB: get("optionB"),
      optionC: get("optionC"),
      optionD: get("optionD"),
      correctAnswerIndex: parseInt(get("correctAnswerIndex"), 10)
    };
  });

  const body = { title, description, createdBy: Number(createdBy), questions };

  try {
    const res = await fetch(`${apiBase}/quizzes`, {
      method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body)
    });
    const parsed = await parseJsonSafe(res);
    if (!res.ok) throw parsed || `HTTP ${res.status}`;
    showMessage("Quiz created: " + (parsed && (parsed.id || parsed.title) ? (parsed.id || parsed.title) : "success"));
    qBuilder.innerHTML = "";
    // reset create form to clear inputs (keep createdBy maybe)
    const cform = document.getElementById("create-quiz-form");
    if (cform) cform.reset();
  } catch (err) {
    showMessage("Create quiz failed: " + err, "error");
  }
});

/* ----------------------------
   LOAD QUIZ
   ---------------------------- */
document.getElementById("btn-load-quiz").addEventListener("click", async () => {
  const id = document.getElementById("quiz-id-input").value;
  if (!id) return showMessage("Enter quiz id", "error");
  try {
    const res = await fetch(`${apiBase}/quizzes/${id}`);
    const quiz = await parseJsonSafe(res);
    if (!res.ok) throw quiz || `HTTP ${res.status}`;
    renderLoadedQuiz(quiz);
  } catch (err) {
    showMessage("Failed to load quiz: " + err, "error");
  }
});

function renderLoadedQuiz(quiz) {
  document.getElementById("quiz-title").textContent = quiz.title || "";
  document.getElementById("quiz-desc").textContent = quiz.description || "";
  const qcontainer = document.getElementById("questions");
  qcontainer.innerHTML = "";
  const questions = quiz.questions || [];
  questions.forEach((q, idx) => {
    const options = [
      q.optionA ?? null,
      q.optionB ?? null,
      q.optionC ?? null,
      q.optionD ?? null
    ].filter(opt => opt !== null);
    const div = document.createElement("div");
    div.className = "question";
    div.dataset.qIndex = idx;
    div.innerHTML = `<strong>Q${idx+1}:</strong> <div>${q.text}</div>`;
    const opts = document.createElement("div");
    opts.className = "options";
    options.forEach((opt, oi) => {
      const label = document.createElement("label");
      label.innerHTML = `<input type="radio" name="q${idx}" value="${oi}"> ${opt}`;
      opts.appendChild(label);
    });
    div.appendChild(opts);
    qcontainer.appendChild(div);
  });

  document.getElementById("quiz-display").classList.remove("hidden");
  document.getElementById("attempt-result").classList.add("hidden");
}

/* ----------------------------
   SUBMIT ATTEMPT (matches QuizAttemptDto)
   ---------------------------- */
document.getElementById("btn-submit-attempt").addEventListener("click", async () => {
  const contestId = document.getElementById("attempt-contestant-id").value;
  if (!contestId) return showMessage("Enter contestant ID to submit attempt", "error");
  const qDivs = document.querySelectorAll("#questions .question");
  const answers = [];
  qDivs.forEach(div => {
    const checked = div.querySelector('input[type="radio"]:checked');
    if (checked) answers.push(Number(checked.value));
    else answers.push(null);
  });
  const body = { contestantId: Number(contestId), answers };
  const quizId = document.getElementById("quiz-id-input").value;
  if (!quizId) return showMessage("Enter quiz id in the quiz loader field", "error");
  try {
    const res = await fetch(`${apiBase}/attempts/${quizId}`, {
      method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(body)
    });
    const json = await parseJsonSafe(res);
    if (!res.ok) throw json || `HTTP ${res.status}`;
    document.getElementById("attempt-result-pre").textContent = JSON.stringify(json, null, 2);
    document.getElementById("attempt-result").classList.remove("hidden");
    showMessage(`Attempt submitted. Score: ${json.score}/${json.totalQuestions} (${json.percentage}%)`);
  } catch (err) {
    showMessage("Failed to submit attempt: " + err, "error");
  }
});

/* ----------------------------
   GET attempts by contestant
   ---------------------------- */
document.getElementById("btn-get-attempts").addEventListener("click", async () => {
  const id = document.getElementById("attempts-contestant-id").value;
  if (!id) return showMessage("Enter contestant id", "error");
  try {
    const res = await fetch(`${apiBase}/attempts/${id}`);
    const json = await parseJsonSafe(res);
    if (!res.ok) throw json || `HTTP ${res.status}`;
    document.getElementById("attempts-result").textContent = JSON.stringify(json, null, 2);
  } catch (err) {
    showMessage("Failed to get attempts: " + err, "error");
  }
});

// Initial view: if logged in, go to quiz create panel; otherwise login panel
if (getLoggedUser()) showPanel("quiz-section");
else showPanel("login-section");
