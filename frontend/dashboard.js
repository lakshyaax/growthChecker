const API = "http://localhost:5000";

const timelineList = document.getElementById("timelineList");
const emptyState = document.getElementById("emptyState");
const fileInput = document.getElementById("stageFile");
const fileNameDisplay = document.getElementById("fileNameDisplay");

// show file name
fileInput.addEventListener("change", () => {
    fileNameDisplay.innerText = fileInput.files[0]?.name || "";
});

// LOAD DATA
async function loadStages() {
    const res = await fetch(`${API}/stages`);
    const data = await res.json();

    timelineList.innerHTML = "";

    if (data.length === 0) {
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";

    data.forEach(stage => {
        const div = document.createElement("div");
        div.className = "stage-card";

        div.innerHTML = `
            <div class="card-top">
                <span class="date-badge">${stage.date}</span>
            </div>

            <p class="card-description">${stage.description}</p>

            ${
                stage.file
                ? `<div class="file-attachment">
                    <a href="${API}/uploads/${stage.file}" target="_blank">
                        📎 View File
                    </a>
                   </div>`
                : ""
            }
        `;

        timelineList.appendChild(div);
    });
}

// ADD STAGE
async function handleSubmit() {
    const description = document.getElementById("stageDescription").value;
    const date = document.getElementById("stageDate").value;
    const file = fileInput.files[0];

    const formData = new FormData();
    formData.append("description", description);
    formData.append("date", date);
    if (file) formData.append("file", file);

    await fetch(`${API}/add-stage`, {
        method: "POST",
        body: formData
    });

    loadStages();
}

// INITIAL LOAD
loadStages();