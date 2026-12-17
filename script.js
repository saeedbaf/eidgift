// Assignments live in data.js, each one encrypted with that person's code.
// The codes themselves are not stored anywhere on the site.

let currentGender = "";

function selectGender(gender) {
  currentGender = gender;

  document.getElementById("genderSection").classList.add("hidden");
  document.getElementById("nameSection").classList.remove("hidden");

  const dropdown = document.getElementById("nameDropdown");
  dropdown.innerHTML = "";
  document.getElementById("error").textContent = "";
  document.getElementById("codeInput").value = "";

  GIFT_DATA.groups[gender].forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    dropdown.appendChild(option);
  });
}

function fromB64(s) {
  return Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
}

async function decryptRecipient(entry, code) {
  const base = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: fromB64(entry.s), iterations: GIFT_DATA.iterations, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromB64(entry.i) }, key, fromB64(entry.c));
  return new TextDecoder().decode(plain).replace(/\0+$/, "");
}

async function revealAssignment(event) {
  if (event) event.preventDefault();

  const name = document.getElementById("nameDropdown").value;
  const code = document.getElementById("codeInput").value.trim();
  const error = document.getElementById("error");
  const button = document.getElementById("continueBtn");

  if (!/^\d{6}$/.test(code)) {
    error.textContent = "الرمز يجب أن يكون 6 أرقام";
    return;
  }

  error.textContent = "جارٍ التحقق...";
  button.disabled = true;

  let recipient;
  try {
    recipient = await decryptRecipient(GIFT_DATA.entries[name], code);
  } catch (e) {
    error.textContent = "الرمز غير صحيح ❌";
    button.disabled = false;
    return;
  }

  button.disabled = false;
  error.textContent = "";

  document.getElementById("nameSection").classList.add("hidden");
  document.getElementById("resultSection").classList.remove("hidden");

  const result = document.getElementById("resultText");
  result.textContent = `${name} حتهدي `;
  const strong = document.createElement("strong");
  strong.textContent = recipient;
  result.appendChild(strong);
}

function startOver() {
  document.getElementById("resultSection").classList.add("hidden");
  document.getElementById("nameSection").classList.add("hidden");
  document.getElementById("genderSection").classList.remove("hidden");
  document.getElementById("codeInput").value = "";
  document.getElementById("error").textContent = "";
}
