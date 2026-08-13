# Nexora

React + Vite experience for Nexora with splash, welcome, login, signup, guest entry, dashboard, assessments, and career roadmap flows.

## Frontend

```bash
npm install
npm run dev
```

Authentication is handled entirely in browser localStorage.

## Local Auth Storage

- Registered users are stored under `nexora_users`.
- The active logged-in user is stored under `nexora_current_user`.
- Logout removes only `nexora_current_user`.
