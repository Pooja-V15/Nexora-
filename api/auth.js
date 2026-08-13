const USERS_KEY = "nexora_users";
const CURRENT_USER_KEY = "nexora_current_user";

function readJson(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function normalizePhone(phone) {
  return phone.trim();
}

export function getUsers() {
  const users = readJson(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(Array.isArray(users) ? users : []));
}

export function getCurrentUser() {
  const user = readJson(CURRENT_USER_KEY, null);
  return user && typeof user === "object" ? user : null;
}

export function isLoggedIn() {
  return Boolean(getCurrentUser());
}

export function resetActiveAssessmentSessions() {
  const removablePrefixes = [
    "nexora-assessment-",
    "nexora-assessment-payload-",
    "nexora-future-profile-",
  ];

  Object.keys(localStorage).forEach((key) => {
    if (removablePrefixes.some((prefix) => key.startsWith(prefix))) {
      localStorage.removeItem(key);
    }
  });

  localStorage.removeItem("nexora-latest-future-profile");
  localStorage.removeItem("nexora-active-journey");
}

export function signup(payload) {
  const fullName = payload.fullName.trim();
  const email = normalizeEmail(payload.email);
  const phone = normalizePhone(payload.phone);
  const password = payload.password;
  const users = getUsers();

  if (users.some((user) => normalizeEmail(user.email || "") === email)) {
    return { ok: false, message: "An account with this email already exists." };
  }

  if (users.some((user) => normalizePhone(user.phone || "") === phone)) {
    return { ok: false, message: "An account with this phone number already exists." };
  }

  const user = { fullName, email, phone, password };
  saveUsers([...users, user]);
  return { ok: true, message: "Account created successfully.", user };
}

export function login(identifier, password) {
  const value = identifier.trim();
  const users = getUsers();
  const user = users.find(
    (item) => normalizeEmail(item.email || "") === normalizeEmail(value) || normalizePhone(item.phone || "") === value
  );

  if (!user) {
    return { ok: false, message: "User not found." };
  }

  if (user.password !== password) {
    return { ok: false, message: "Incorrect password." };
  }

  resetActiveAssessmentSessions();
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  return { ok: true, message: "Login successful.", user };
}

export function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function deleteCurrentAccount() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    logout();
    return;
  }

  const currentEmail = normalizeEmail(currentUser.email || "");
  const currentPhone = normalizePhone(currentUser.phone || "");
  const remainingUsers = getUsers().filter((user) => {
    const sameEmail = currentEmail && normalizeEmail(user.email || "") === currentEmail;
    const samePhone = currentPhone && normalizePhone(user.phone || "") === currentPhone;
    return !sameEmail && !samePhone;
  });

  saveUsers(remainingUsers);

  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith("nexora_") || key.startsWith("nexora-")) {
      localStorage.removeItem(key);
    }
  });
}
