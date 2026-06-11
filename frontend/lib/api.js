const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const loginUser = async (phoneNumber) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber })
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

export const registerUser = async (username, phoneNumber, realName) => {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, phoneNumber, realName })
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};
