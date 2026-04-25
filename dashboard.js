// dashboard.js — connects to your Express + MongoDB backend

// Your backend runs on port 5000
var BASE_URL = "http://localhost:5000";

// This variable stores the ID of the stage currently being edited
// We need it when we call PUT /update-stage/:id
var currentEditId = null;

// -----------------------------------------------
// Runs automatically when the page loads
// -----------------------------------------------
window.onload = function () {
  // Show the user's name from localStorage (saved during login)
  var name = localStorage.getItem("userName");
  if (name) {
    document.getElementById("welcomeUser").textContent = "Hello, " + name + "!";
  }

  // Fetch all stages from backend and display them
  loadStages();
};

// -----------------------------------------------
// GET /stages — fetch all stages from MongoDB
// -----------------------------------------------
function loadStages() {
  var loadingMsg = document.getElementById("loadingMsg");
  loadingMsg.textContent = "Loading stages...";

  fetch(BASE_URL + "/stages")
    .then(function (response) {
      return response.json(); // parse the JSON response from backend
    })
    .then(function (data) {
      loadingMsg.textContent = ""; // hide loading message
      showStages(data);            // build and display the stage cards
    })
    .catch(function (error) {
      loadingMsg.textContent = "Could not connect to server. Is your backend running on port 5000?";
      console.log("Fetch error:", error);
    });
}

// -----------------------------------------------
// Build and display stage cards in the timeline
// -----------------------------------------------
function showStages(stages) {
  var timelineList = document.getElementById("timelineList");

  // Clear whatever was shown before refreshing
  timelineList.innerHTML = "";

  // No stages yet — show a friendly empty state
  if (stages.length === 0) {
    timelineList.innerHTML = '<p class="empty-msg">No stages yet. Add your first one!</p>';
    return;
  }

  // Loop through each stage object returned by MongoDB
  for (var i = 0; i < stages.length; i++) {
    var stage = stages[i];

    // Format the date into a readable string like "Mon Jan 01 2024"
    var dateText = stage.date ? new Date(stage.date).toDateString() : "No date";

    // Your backend stores just the filename in stage.file
    // The file is publicly served at: BASE_URL/uploads/filename
    var fileHTML = "";
    if (stage.file) {
      var fileURL = BASE_URL + "/uploads/" + stage.file;
      fileHTML = '<div class="stage-file">📎 <a href="' + fileURL + '" target="_blank">View File</a></div>';
    }

    // Create a div element for this stage
    var card = document.createElement("div");
    card.className = "stage-card";

    // stage._id is the MongoDB document ID — we pass it to edit/delete functions
    card.innerHTML =
      '<div class="stage-date">📅 ' + dateText + '</div>' +
      '<div class="stage-desc">' + stage.description + '</div>' +
      fileHTML +
      '<div class="stage-actions">' +
        '<button class="btn-edit" onclick="openEditModal(\'' + stage._id + '\', \'' + escapeQuotes(stage.description) + '\', \'' + stage.date + '\')">✏️ Edit</button>' +
        '<button class="btn-delete" onclick="deleteStage(\'' + stage._id + '\')">🗑️ Delete</button>' +
      '</div>';

    timelineList.appendChild(card);
  }
}

// Helper: escape single quotes in description so it doesn't break onclick=""
function escapeQuotes(text) {
  return text.replace(/'/g, "\\'");
}

// -----------------------------------------------
// POST /add-stage — send new stage to backend
// -----------------------------------------------
function addStage() {
  var desc = document.getElementById("stageDesc").value;
  var date = document.getElementById("stageDate").value;
  var fileInput = document.getElementById("stageFile");
  var statusMsg = document.getElementById("formStatus");

  // Don't submit if required fields are empty
  if (desc === "" || date === "") {
    statusMsg.style.color = "red";
    statusMsg.textContent = "Please fill in description and date.";
    return;
  }

  // FormData is required when uploading files
  // multer on the backend reads multipart/form-data
  var formData = new FormData();
  formData.append("description", desc);
  formData.append("date", date);

  // Only attach file if the user actually selected one
  // NOTE: Your current backend does req.file.filename which crashes if no file
  // To fix that in your server.js, change:
  //   file: req.file.filename
  // to:
  //   file: req.file ? req.file.filename : ""
  if (fileInput.files.length > 0) {
    formData.append("file", fileInput.files[0]);
  }

  statusMsg.style.color = "#888";
  statusMsg.textContent = "Saving...";

  fetch(BASE_URL + "/add-stage", {
    method: "POST",
    body: formData
    // Do NOT set Content-Type manually — browser sets it automatically for FormData
    // It adds the boundary string that multer needs to parse the body
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (result) {
      statusMsg.style.color = "green";
      statusMsg.textContent = "Stage added successfully!";

      // Clear form fields after successful submit
      document.getElementById("stageDesc").value = "";
      document.getElementById("stageDate").value = "";
      document.getElementById("stageFile").value = "";

      // Refresh the timeline to show the new stage
      loadStages();
    })
    .catch(function (error) {
      statusMsg.style.color = "red";
      statusMsg.textContent = "Failed to add stage. Check if backend is running.";
      console.log("POST error:", error);
    });
}

// -----------------------------------------------
// DELETE /delete-stage/:id — remove one stage
// -----------------------------------------------
function deleteStage(id) {
  // Ask user before deleting — good UX
  var confirmed = confirm("Are you sure you want to delete this stage?");
  if (!confirmed) return;

  // The :id part of the URL is the MongoDB _id of the stage
  fetch(BASE_URL + "/delete-stage/" + id, {
    method: "DELETE"
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (result) {
      loadStages(); // reload the list after deletion
    })
    .catch(function (error) {
      alert("Could not delete. Check backend.");
      console.log("DELETE error:", error);
    });
}

// -----------------------------------------------
// Open the Edit Modal with existing stage data
// -----------------------------------------------
function openEditModal(id, description, date) {
  // Store the ID so saveEdit() knows which stage to update
  currentEditId = id;

  // Pre-fill the modal inputs with the current stage values
  document.getElementById("editDesc").value = description;
  document.getElementById("editDate").value = date;
  document.getElementById("editStatus").textContent = "";

  // Show the modal (display:flex for centering)
  document.getElementById("editModal").style.display = "flex";
}

// Close modal without saving anything
function closeModal() {
  document.getElementById("editModal").style.display = "none";
  currentEditId = null;
}

// -----------------------------------------------
// PUT /update-stage/:id — save edited stage
// -----------------------------------------------
function saveEdit() {
  var newDesc = document.getElementById("editDesc").value;
  var newDate = document.getElementById("editDate").value;
  var editStatus = document.getElementById("editStatus");

  if (newDesc === "" || newDate === "") {
    editStatus.style.color = "red";
    editStatus.textContent = "Fields cannot be empty.";
    return;
  }

  editStatus.style.color = "#888";
  editStatus.textContent = "Saving...";

  // PUT request — your backend uses req.body (JSON), not multer, for updates
  // So we use JSON.stringify and set Content-Type to application/json
  fetch(BASE_URL + "/update-stage/" + currentEditId, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json" // required when sending raw JSON
    },
    body: JSON.stringify({
      description: newDesc,
      date: newDate
    })
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (result) {
      closeModal();   // hide modal
      loadStages();   // refresh timeline
    })
    .catch(function (error) {
      editStatus.style.color = "red";
      editStatus.textContent = "Update failed. Check backend.";
      console.log("PUT error:", error);
    });
}

// -----------------------------------------------
// Export timeline as a downloadable .txt file
// -----------------------------------------------
function exportTimeline() {
  fetch(BASE_URL + "/stages")
    .then(function (response) {
      return response.json();
    })
    .then(function (stages) {
      if (stages.length === 0) {
        alert("Nothing to export yet!");
        return;
      }

      // Build a plain-text string manually
      var text = "=== Growth Checker — Project Timeline ===\n";
      text += "Exported on: " + new Date().toDateString() + "\n\n";

      for (var i = 0; i < stages.length; i++) {
        var s = stages[i];
        var dateText = s.date ? new Date(s.date).toDateString() : "No date";

        text += "Stage " + (i + 1) + "\n";
        text += "Date        : " + dateText + "\n";
        text += "Description : " + s.description + "\n";
        if (s.file) {
          text += "File        : " + BASE_URL + "/uploads/" + s.file + "\n";
        }
        text += "--------------------------------\n\n";
      }

      // Blob = creates a file-like object in browser memory
      var blob = new Blob([text], { type: "text/plain" });

      // createObjectURL gives a temporary URL pointing to that blob
      var url = URL.createObjectURL(blob);

      // Create a fake <a> tag, set download attribute, and click it
      var a = document.createElement("a");
      a.href = url;
      a.download = "growth-checker-timeline.txt";
      a.click();

      // Release memory after download starts
      URL.revokeObjectURL(url);
    })
    .catch(function () {
      alert("Export failed. Is your backend running?");
    });
}

// -----------------------------------------------
// Logout — clear session and return to auth page
// -----------------------------------------------
function logout() {
  localStorage.removeItem("userName");
  window.location.href = "auth.html";
}
