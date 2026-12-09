


const today = new Date();

document.getElementById("today").textContent =
    today.toDateString();

const PIN_SALT = "journalPinSalt";
const PIN_HASH = "journalPinHash";

// Create a secure hash of the PIN
async function hashPin(pin, salt) {

    const data = new TextEncoder().encode(salt + pin);

    const hash = await crypto.subtle.digest(
        "SHA-256", data
    );

    return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
}

function validPin(pin) {
    return /^[0-9]{6}$/.test(pin);
}

// Initial screen
function initializeLock() {

    if (localStorage.getItem(PIN_HASH)) {
        document.getElementById("unlockPanel").hidden = false;
    } else {
        document.getElementById("setupPanel").hidden = false;
    }
}

// Create your own PIN
async function createPin() {

    let pin = document.getElementById("newPin").value;
    let confirm = document.getElementById("confirmPin").value;

    if (!validPin(pin)) {
        showLockMessage("Enter exactly 6 numbers.");
        return;
    }

    if (pin !== confirm) {
        showLockMessage("PINs do not match!");
        return;
    }

    let saltArray = crypto.getRandomValues(new Uint8Array(16));

    let salt = Array.from(saltArray)
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");

    let hash = await hashPin(pin, salt);

    localStorage.setItem(PIN_SALT, salt);
    localStorage.setItem(PIN_HASH, hash);

    openJournal();
}

// Unlock journal
async function unlockJournal() {

    let pin = document.getElementById("loginPin").value;

    if (!validPin(pin)) {
        showLockMessage("Enter your 6-digit PIN.");
        return;
    }

    let salt = localStorage.getItem(PIN_SALT);
    let savedHash = localStorage.getItem(PIN_HASH);

    let enteredHash = await hashPin(pin, salt);

    if (enteredHash === savedHash) {
        openJournal();
    } else {
        showLockMessage("Incorrect PIN. Try again!");
        document.getElementById("loginPin").value = "";
    }
}

// Show journal
function openJournal() {

    document.getElementById("lockScreen").hidden = true;
    document.getElementById("appContent").hidden = false;

    displayEntries();
}

// Lock journal
function lockJournal() {

    document.getElementById("appContent").hidden = true;
    document.getElementById("lockScreen").hidden = false;

    document.getElementById("unlockPanel").hidden = false;
    document.getElementById("setupPanel").hidden = true;

    document.getElementById("loginPin").value = "";
    document.getElementById("changePinPanel").hidden = true;
}

// Lock message
function showLockMessage(message) {
    document.getElementById("lockMessage").textContent = message;
}

// Save journal entry
function saveEntry() {

    let text = document.getElementById("journalText").value;
    let mood = document.getElementById("mood").value;

    if (text.trim() === "") {
        alert("Please write something first!");
        return;
    }

    let entry = {
        text: text,
        mood: mood,
        date: new Date().toLocaleString()
    };

    let entries = JSON.parse(
        localStorage.getItem("myEntries")
    ) || [];

    entries.unshift(entry);

    localStorage.setItem(
        "myEntries",
        JSON.stringify(entries)
    );

    document.getElementById("journalText").value = "";

    displayEntries();

    alert("Your entry is saved! 💜");
}

// Display saved entries
function displayEntries() {

    let entries = JSON.parse(
        localStorage.getItem("myEntries")
    ) || [];

    let list = document.getElementById("entryList");

    list.innerHTML = "";

    if (entries.length === 0) {
        list.textContent = "No entries yet. Start writing today!";
        return;
    }

    entries.forEach(function(entry) {

        let card = document.createElement("div");
        card.className = "entry";

        let date = document.createElement("h4");
        date.textContent = entry.date;

        let mood = document.createElement("p");
        mood.textContent = "Mood: " + entry.mood;

        let content = document.createElement("p");
        content.textContent = entry.text;

        card.appendChild(date);
        card.appendChild(mood);
        card.appendChild(content);

        list.appendChild(card);
    });
}

// Change PIN
function showChangePin() {

    let panel = document.getElementById("changePinPanel");

    panel.hidden = !panel.hidden;
}

async function changePin() {

    let oldPin = document.getElementById("oldPin").value;
    let newPin = document.getElementById("updatedPin").value;
    let confirm = document.getElementById("confirmUpdatedPin").value;

    let salt = localStorage.getItem(PIN_SALT);

    let oldHash = await hashPin(oldPin, salt);
    let savedHash = localStorage.getItem(PIN_HASH);

    if (oldHash !== savedHash) {
        document.getElementById("pinMessage").textContent =
            "Current PIN is incorrect!";
        return;
    }

    if (!validPin(newPin)) {
        document.getElementById("pinMessage").textContent =
            "New PIN must contain 6 numbers.";
        return;
    }

    if (newPin !== confirm) {
        document.getElementById("pinMessage").textContent =
            "New PINs do not match!";
        return;
    }

    let newSaltArray = crypto.getRandomValues(new Uint8Array(16));

    let newSalt = Array.from(newSaltArray)
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");

    let newHash = await hashPin(newPin, newSalt);

    localStorage.setItem(PIN_SALT, newSalt);
    localStorage.setItem(PIN_HASH, newHash);

    document.getElementById("pinMessage").textContent =
        "Your PIN has been updated! 💜";

    document.getElementById("oldPin").value = "";
    document.getElementById("updatedPin").value = "";
    document.getElementById("confirmUpdatedPin").value = "";
}

initializeLock();
