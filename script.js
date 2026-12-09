

let today = new Date();

document.getElementById("today").innerHTML =
    today.toDateString();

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

    alert("Your journal entry is saved! 💜");
}

function displayEntries() {

    let entries = JSON.parse(
        localStorage.getItem("myEntries")
    ) || [];

    let entryList = document.getElementById("entryList");

    entryList.innerHTML = "";

    if (entries.length === 0) {

        entryList.textContent =
            "No entries yet. Start writing today!";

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

        entryList.appendChild(card);

    });
}

displayEntries();
