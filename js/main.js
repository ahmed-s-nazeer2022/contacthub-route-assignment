var contacts = [];
var currentAvatar = "";
var contactModal = null;

var nameRegex = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;
var phoneRegex = /^(\+20|0020|20)?0?1[0125][0-9]{8}$/;
var emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
var avatarColors = [
  "avatar-blue",
  "avatar-purple",
  "avatar-green",
  "avatar-rose",
  "avatar-orange",
  "avatar-cyan",
  "avatar-indigo",
  "avatar-pink"
];

function generateId() {
  return "contact_" + new Date().getTime() + "_" + Math.floor(Math.random() * 1000);
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getInitials(name) {
  var parts;
  var initials = "";

  if (!name) {
    return "?";
  }

  parts = name.trim().split(" ");

  if (parts.length >= 2) {
    initials = parts[0].charAt(0).toUpperCase() + parts[parts.length - 1].charAt(0).toUpperCase();
  } else {
    initials = parts[0].charAt(0).toUpperCase();
  }

  return initials;
}

function getAvatarColor(name) {
  return avatarColors[name.length % avatarColors.length];
}

function saveContacts() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function loadContacts() {
  var storedContacts = localStorage.getItem("contacts");

  if (storedContacts) {
    contacts = JSON.parse(storedContacts);
  } else {
    contacts = [];
  }
}

function findContact(id) {
  var i;

  for (i = 0; i < contacts.length; i = i + 1) {
    if (contacts[i].id === id) {
      return contacts[i];
    }
  }

  return null;
}

function getFavorites() {
  var favorites = [];
  var i;

  for (i = 0; i < contacts.length; i = i + 1) {
    if (contacts[i].isFavorite) {
      favorites.push(contacts[i]);
    }
  }

  return favorites;
}

function getEmergencyContacts() {
  var emergencyContacts = [];
  var i;

  for (i = 0; i < contacts.length; i = i + 1) {
    if (contacts[i].isEmergency) {
      emergencyContacts.push(contacts[i]);
    }
  }

  return emergencyContacts;
}

function searchContacts(query) {
  var results = [];
  var searchValue;
  var i;
  var contact;

  if (!query) {
    return contacts;
  }

  searchValue = query.toLowerCase();

  for (i = 0; i < contacts.length; i = i + 1) {
    contact = contacts[i];

    if (
      contact.name.toLowerCase().indexOf(searchValue) !== -1 ||
      contact.phone.indexOf(query) !== -1 ||
      contact.email.toLowerCase().indexOf(searchValue) !== -1
    ) {
      results.push(contact);
    }
  }

  return results;
}

function normalizePhone(phone) {
  return String(phone || "").replace(/[\s\-\(\)\+]/g, "");
}

function findDuplicatePhone(phone, currentId) {
  var i;
  var currentPhone = normalizePhone(phone);

  for (i = 0; i < contacts.length; i = i + 1) {
    if (currentId && contacts[i].id === currentId) {
      continue;
    }

    if (normalizePhone(contacts[i].phone) === currentPhone) {
      return contacts[i];
    }
  }

  return null;
}

function getAvatarHtml(contact, extraClass) {
  var classes = extraClass + " " + getAvatarColor(contact.name);

  if (contact.avatar) {
    return (
      '<div class="' + extraClass + '">' +
        '<img src="' + contact.avatar + '" alt="' + escapeHtml(contact.name) + '">' +
      "</div>"
    );
  }

  return '<div class="' + classes + '">' + getInitials(contact.name) + "</div>";
}

function createContactCard(contact) {
  var avatarClasses = "contact-avatar";
  var favoriteClass = contact.isFavorite ? " active" : "";
  var emergencyClass = contact.isEmergency ? " active" : "";
  var favoriteIcon = contact.isFavorite ? "fa-solid fa-star" : "fa-regular fa-star";
  var emergencyIcon = contact.isEmergency ? "fa-solid fa-heart-pulse" : "fa-regular fa-heart";
  var emailHtml = "";
  var addressHtml = "";
  var tagsHtml = "";
  var emailAction = "";

  if (contact.isFavorite) {
    avatarClasses += " favorite";
  }

  if (contact.isEmergency) {
    avatarClasses += " emergency";
  }

  if (contact.email) {
    emailHtml =
      '<div class="contact-detail email">' +
        '<i class="fa-solid fa-envelope"></i>' +
        "<span>" + escapeHtml(contact.email) + "</span>" +
      "</div>";

    emailAction =
      '<a href="mailto:' + escapeHtml(contact.email) + '" class="contact-action email" title="Email">' +
        '<i class="fa-solid fa-envelope"></i>' +
      "</a>";
  }

  if (contact.address) {
    addressHtml =
      '<div class="contact-detail address">' +
        '<i class="fa-solid fa-location-dot"></i>' +
        "<span>" + escapeHtml(contact.address) + "</span>" +
      "</div>";
  }

  if (contact.group || contact.isEmergency) {
    tagsHtml = '<div class="contact-tags">';

    if (contact.group) {
      tagsHtml += '<span class="tag ' + escapeHtml(contact.group) + '">' + escapeHtml(contact.group) + "</span>";
    }

    if (contact.isEmergency) {
      tagsHtml += '<span class="tag emergency"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>';
    }

    tagsHtml += "</div>";
  }

  return (
    '<article class="contact-card">' +
      '<div class="contact-header">' +
        getAvatarHtml(contact, avatarClasses) +
        '<div class="contact-info">' +
          "<h4>" + escapeHtml(contact.name) + "</h4>" +
        "</div>" +
      "</div>" +
      '<div class="contact-details">' +
        '<div class="contact-detail phone">' +
          '<i class="fa-solid fa-phone"></i>' +
          "<span>" + escapeHtml(contact.phone) + "</span>" +
        "</div>" +
        emailHtml +
        addressHtml +
      "</div>" +
      tagsHtml +
      '<div class="contact-actions">' +
        '<a href="tel:' + escapeHtml(contact.phone) + '" class="contact-action call" title="Call">' +
          '<i class="fa-solid fa-phone"></i>' +
        "</a>" +
        emailAction +
        '<div class="ms-auto">' +
          '<button type="button" class="contact-action favorite' + favoriteClass + '" data-action="favorite" data-id="' + contact.id + '" title="Favorite">' +
            '<i class="' + favoriteIcon + '"></i>' +
          "</button>" +
          '<button type="button" class="contact-action emergency' + emergencyClass + '" data-action="emergency" data-id="' + contact.id + '" title="Emergency">' +
            '<i class="' + emergencyIcon + '"></i>' +
          "</button>" +
          '<button type="button" class="contact-action edit" data-action="edit" data-id="' + contact.id + '" title="Edit">' +
            '<i class="fa-solid fa-pen"></i>' +
          "</button>" +
          '<button type="button" class="contact-action delete" data-action="delete" data-id="' + contact.id + '" title="Delete">' +
            '<i class="fa-solid fa-trash"></i>' +
          "</button>" +
        "</div>" +
      "</div>" +
    "</article>"
  );
}

function createSidebarCard(contact, type) {
  var callClass = type === "emergency" ? "emergency-call" : "favorites-call";

  return (
    '<div class="sidebar-contact-card">' +
      getAvatarHtml(contact, "sidebar-contact-avatar") +
      '<div class="sidebar-contact-info">' +
        "<h5>" + escapeHtml(contact.name) + "</h5>" +
        "<p>" + escapeHtml(contact.phone) + "</p>" +
      "</div>" +
      '<a href="tel:' + escapeHtml(contact.phone) + '" class="sidebar-call-btn ' + callClass + '" title="Call">' +
        '<i class="fa-solid fa-phone"></i>' +
      "</a>" +
    "</div>"
  );
}

function renderContacts(list) {
  var container = document.getElementById("contactsList");
  var html = "";
  var i;

  if (!list || list.length === 0) {
    container.innerHTML =
      '<div class="contacts-empty">' +
        '<i class="fa-solid fa-address-book d-block"></i>' +
        "<p>No contacts found</p>" +
        '<p>Click "Add Contact" to get started</p>' +
      "</div>";
    return;
  }

  for (i = 0; i < list.length; i = i + 1) {
    html += createContactCard(list[i]);
  }

  container.innerHTML = html;
}

function renderSidebarList(containerId, list, type, emptyText) {
  var container = document.getElementById(containerId);
  var html = "";
  var i;

  if (list.length === 0) {
    container.innerHTML = '<p class="empty-state">' + emptyText + "</p>";
    return;
  }

  for (i = 0; i < list.length; i = i + 1) {
    html += createSidebarCard(list[i], type);
  }

  container.innerHTML = html;
}

function renderStats() {
  var deleteAllBtn = document.getElementById("deleteAllBtn");

  document.getElementById("totalCount").textContent = contacts.length;
  document.getElementById("favoritesCount").textContent = getFavorites().length;
  document.getElementById("emergencyCount").textContent = getEmergencyContacts().length;
  document.getElementById("contactsSubtitle").textContent =
    "Manage and organize your " + contacts.length + " contacts";

  if (contacts.length > 0) {
    deleteAllBtn.classList.remove("d-none");
  } else {
    deleteAllBtn.classList.add("d-none");
  }
}

function renderApp() {
  var query = document.getElementById("searchInput").value.trim();

  renderContacts(searchContacts(query));
  renderSidebarList("favoritesList", getFavorites(), "favorites", "No favorites yet");
  renderSidebarList("emergencyList", getEmergencyContacts(), "emergency", "No emergency contacts");
  renderStats();
}

function setFieldError(inputId, errorId, hasError) {
  var input = document.getElementById(inputId);
  var error = document.getElementById(errorId);

  if (hasError) {
    input.classList.add("is-invalid");
    error.classList.remove("d-none");
  } else {
    input.classList.remove("is-invalid");
    error.classList.add("d-none");
  }
}

function validateNameField() {
  var value = document.getElementById("contactName").value.trim();
  var isInvalid = value.length > 0 && !nameRegex.test(value);
  setFieldError("contactName", "contactNameError", isInvalid);
}

function validatePhoneField() {
  var value = document.getElementById("contactPhone").value.trim();
  var isInvalid = value.length > 0 && !phoneRegex.test(value);
  setFieldError("contactPhone", "contactPhoneError", isInvalid);
}

function validateEmailField() {
  var value = document.getElementById("contactEmail").value.trim();
  var isInvalid = value.length > 0 && !emailRegex.test(value);
  setFieldError("contactEmail", "contactEmailError", isInvalid);
}

function resetAvatarPreview() {
  var preview = document.getElementById("avatarPreview");
  preview.innerHTML = '<i class="fa-solid fa-user"></i>';
}

function showAvatarPreview(src) {
  var preview = document.getElementById("avatarPreview");
  preview.innerHTML = '<img src="' + src + '" alt="Avatar">';
}

function resetForm() {
  document.getElementById("contactForm").reset();
  document.getElementById("contactId").value = "";
  document.getElementById("modalTitle").textContent = "Add New Contact";
  currentAvatar = "";
  resetAvatarPreview();
  setFieldError("contactName", "contactNameError", false);
  setFieldError("contactPhone", "contactPhoneError", false);
  setFieldError("contactEmail", "contactEmailError", false);
}

function openAddModal() {
  resetForm();
  contactModal.show();
}

function openEditModal(id) {
  var contact = findContact(id);

  if (!contact) {
    return;
  }

  resetForm();
  document.getElementById("modalTitle").textContent = "Edit Contact";
  document.getElementById("contactId").value = contact.id;
  document.getElementById("contactName").value = contact.name;
  document.getElementById("contactPhone").value = contact.phone;
  document.getElementById("contactEmail").value = contact.email;
  document.getElementById("contactAddress").value = contact.address;
  document.getElementById("contactNotes").value = contact.notes;
  document.getElementById("contactGroup").value = contact.group;
  document.getElementById("contactFavorite").checked = contact.isFavorite;
  document.getElementById("contactEmergency").checked = contact.isEmergency;
  currentAvatar = contact.avatar || "";

  if (currentAvatar) {
    showAvatarPreview(currentAvatar);
  } else {
    document.getElementById("avatarPreview").innerHTML = getInitials(contact.name);
  }

  contactModal.show();
}

function getFormData() {
  return {
    name: document.getElementById("contactName").value.trim(),
    phone: document.getElementById("contactPhone").value.trim(),
    email: document.getElementById("contactEmail").value.trim(),
    address: document.getElementById("contactAddress").value.trim(),
    notes: document.getElementById("contactNotes").value.trim(),
    group: document.getElementById("contactGroup").value,
    avatar: currentAvatar,
    isFavorite: document.getElementById("contactFavorite").checked,
    isEmergency: document.getElementById("contactEmergency").checked
  };
}

function handleSubmit(event) {
  var data;
  var currentId;
  var duplicate;

  event.preventDefault();
  data = getFormData();
  currentId = document.getElementById("contactId").value;

  if (!data.name) {
    Swal.fire({ icon: "error", title: "Missing Name", text: "Please enter a name for the contact!" });
    document.getElementById("contactName").focus();
    return;
  }

  if (!nameRegex.test(data.name)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Name",
      text: "Name should contain only letters and spaces (2-50 characters)"
    });
    document.getElementById("contactName").focus();
    return;
  }

  if (!data.phone) {
    Swal.fire({ icon: "error", title: "Missing Phone", text: "Please enter a phone number!" });
    document.getElementById("contactPhone").focus();
    return;
  }

  if (!phoneRegex.test(data.phone)) {
    Swal.fire({
      icon: "error",
      title: "Invalid Phone",
      text: "Please enter a valid Egyptian phone number (e.g., 01012345678 or +201012345678)"
    });
    document.getElementById("contactPhone").focus();
    return;
  }

  duplicate = findDuplicatePhone(data.phone, currentId);

  if (duplicate) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Phone Number",
      text: "A contact with this phone number already exists: " + duplicate.name
    });
    document.getElementById("contactPhone").focus();
    return;
  }

  if (data.email && !emailRegex.test(data.email)) {
    Swal.fire({ icon: "error", title: "Invalid Email", text: "Please enter a valid email address" });
    document.getElementById("contactEmail").focus();
    return;
  }

  if (currentId) {
    updateContact(currentId, data);
    Swal.fire({
      icon: "success",
      title: "Updated!",
      text: "Contact has been updated successfully.",
      timer: 1500,
      showConfirmButton: false
    });
  } else {
    addContact(data);
    Swal.fire({
      icon: "success",
      title: "Added!",
      text: "Contact has been added successfully.",
      timer: 1500,
      showConfirmButton: false
    });
  }

  contactModal.hide();
  resetForm();
  renderApp();
}

function addContact(data) {
  contacts.push({
    id: generateId(),
    name: data.name,
    phone: data.phone,
    email: data.email,
    address: data.address,
    notes: data.notes,
    group: data.group,
    avatar: data.avatar,
    isFavorite: data.isFavorite,
    isEmergency: data.isEmergency,
    createdAt: new Date().toISOString()
  });
  saveContacts();
}

function updateContact(id, data) {
  var contact = findContact(id);

  if (!contact) {
    return;
  }

  contact.name = data.name;
  contact.phone = data.phone;
  contact.email = data.email;
  contact.address = data.address;
  contact.notes = data.notes;
  contact.group = data.group;
  contact.avatar = data.avatar;
  contact.isFavorite = data.isFavorite;
  contact.isEmergency = data.isEmergency;
  saveContacts();
}

function toggleFavorite(id) {
  var contact = findContact(id);

  if (!contact) {
    return;
  }

  contact.isFavorite = !contact.isFavorite;
  saveContacts();
  renderApp();
}

function toggleEmergency(id) {
  var contact = findContact(id);

  if (!contact) {
    return;
  }

  contact.isEmergency = !contact.isEmergency;
  saveContacts();
  renderApp();
}

function deleteContact(id) {
  var contact = findContact(id);
  var updatedContacts = [];
  var i;

  if (!contact) {
    return;
  }

  Swal.fire({
    title: "Delete Contact?",
    text: "Are you sure you want to delete " + contact.name + "? This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel"
  }).then(function (result) {
    if (!result.isConfirmed) {
      return;
    }

    for (i = 0; i < contacts.length; i = i + 1) {
      if (contacts[i].id !== id) {
        updatedContacts.push(contacts[i]);
      }
    }

    contacts = updatedContacts;
    saveContacts();
    renderApp();

    Swal.fire({
      icon: "success",
      title: "Deleted!",
      text: "Contact has been deleted.",
      timer: 1500,
      showConfirmButton: false
    });
  });
}

function deleteAllContacts() {
  if (contacts.length === 0) {
    return;
  }

  Swal.fire({
    title: "Delete All Contacts?",
    text: "Are you sure you want to delete all contacts? This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, delete all!",
    cancelButtonText: "Cancel"
  }).then(function (result) {
    if (!result.isConfirmed) {
      return;
    }

    contacts = [];
    saveContacts();
    document.getElementById("searchInput").value = "";
    renderApp();

    Swal.fire({
      icon: "success",
      title: "Deleted!",
      text: "All contacts have been deleted.",
      timer: 1500,
      showConfirmButton: false
    });
  });
}

function handleAvatarChange(event) {
  var file = event.target.files[0];
  var reader;

  if (!file) {
    return;
  }

  reader = new FileReader();
  reader.onload = function (loadEvent) {
    currentAvatar = loadEvent.target.result;
    showAvatarPreview(currentAvatar);
  };
  reader.readAsDataURL(file);
}

function handleContactsClick(event) {
  var button = event.target.closest("[data-action]");
  var action;
  var id;

  if (!button) {
    return;
  }

  action = button.getAttribute("data-action");
  id = button.getAttribute("data-id");

  if (action === "favorite") {
    toggleFavorite(id);
  } else if (action === "emergency") {
    toggleEmergency(id);
  } else if (action === "edit") {
    openEditModal(id);
  } else if (action === "delete") {
    deleteContact(id);
  }
}

function initApp() {
  contactModal = new bootstrap.Modal(document.getElementById("contactModal"));
  loadContacts();
  renderApp();

  document.getElementById("addContactBtn").addEventListener("click", openAddModal);
  document.getElementById("contactForm").addEventListener("submit", handleSubmit);
  document.getElementById("avatarInput").addEventListener("change", handleAvatarChange);
  document.getElementById("searchInput").addEventListener("input", renderApp);
  document.getElementById("contactsList").addEventListener("click", handleContactsClick);
  document.getElementById("deleteAllBtn").addEventListener("click", deleteAllContacts);
  document.getElementById("contactName").addEventListener("input", validateNameField);
  document.getElementById("contactPhone").addEventListener("input", validatePhoneField);
  document.getElementById("contactEmail").addEventListener("input", validateEmailField);
  document.getElementById("contactModal").addEventListener("hidden.bs.modal", resetForm);
}

document.addEventListener("DOMContentLoaded", initApp);
