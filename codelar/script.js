const STORAGE_KEY_MEMBERS = "oilam_gallery_members_v1";
const STORAGE_KEY_MEMORIES = "oilam_gallery_memories_v1";

const DEFAULT_MEMBERS = [
  { name: "Bobom", group: "Kattalar", photo: "../rasm/opqim.png", role: "Oila tayanchi va duogo'yi" },
  { name: "Buvim", group: "Kattalar", photo: "../rasm/buvam.png", role: "Mehribon buvijonm" },

  { name: "Dadam", group: "Oilam", photo: "../rasm/image.png", role: "Oila boshlig'i" },
  { name: "Onam", group: "Oilam", photo: "../rasm/ayam.png", role: "Mehribon onajon" },
  { name: "Yoqutxon", group: "Oilam", photo: "../rasm/opam.png", role: "Opa" },
  { name: "Muhammadqodir", group: "Oilam", photo: "../rasm/ozim.png", role: "Oila a'zosi" },
  { name: "Muhammadyusuf", "group": "Oilam", "photo": "../rasm/muhamadyusuf.png", "role": "Uka" },

  { name: "1-ammam", group: "1-ammam", photo: "../rasm/fotima ammam.png", role: "1-amma" },
  { name: "Shaxriyor", group: "1-ammam", photo: "../rasm/shaxriyor.png", role: "Jiyan" },
  { name: "Behruzbek", group: "1-ammam", photo: "../rasm/behruzbek.png", role: "Jiyan" },

  { name: "2-ammam", group: "2-ammam", photo: "../rasm/malika ammam.png", role: "2-amma" },
  { name: "Dilxushbek", group: "2-ammam", photo: "../rasm/dilxushbek.png", role: "Jiyan" },
  { name: "Elshodbek", group: "2-ammam", photo: "../rasm/elshodbek.png", role: "Jiyan" },

  { name: "3-ammam", group: "3-ammam", photo: "../rasm/manzura ammam.png", role: "3-amma" },
  { name: "Zilolaxon", group: "3-ammam", photo: "../rasm/zilolaxon.png", role: "Jiyan" },
  { name: "Muhammadjon", group: "3-ammam", photo: "../rasm/muhammadjon.png", role: "Jiyan" },
  { name: "Fotima-Zuxra", group: "3-ammam", photo: "../rasm/fotima-zuxra.png", role: "Jiyan" },
  { name: "Muhammadiso", group: "3-ammam", photo: "../rasm/muhammadiso.png", role: "Jiyan" },

  { name: "Amakim", group: "Amakim", photo: "../rasm/amakim.png", role: "Amaki" },
  { name: "Kelnoyim", group: "Amakim", photo: "../rasm/kelnoyim.png", role: "Kelnoyi" },
  { name: "Muhammadaziz", group: "Amakim", photo: "../rasm/muhammadaziz.png", role: "Amakivachcha" },
  { name: "Sumayya", group: "Amakim", photo: "../rasm/sumayya.png", role: "Amakivachcha" },
  { name: "Samiyya", group: "Amakim", photo: "../rasm/samiyya.png", role: "Amakivachcha" }
];

const DEFAULT_MEMORIES = [
  {
    id: "m-1",
    title: "Oilaviy jamlanma",
    date: "2026-12-01",
    tag: "Xotira",
    note: "Barcha yaqinlarimiz bir sahifada jamlangan esdalik bo'limi."
  },
  {
    id: "m-2",
    title: "Katta dasturxon",
    date: "2026-09-01",
    tag: "Yig'ilish",
    note: "Oila a'zolari bilan samimiy uchrashuv va iliq suhbatlar."
  }
];

let familyData = loadMembers();
let memoriesData = loadMemories();
let currentGroup = "Barchasi";
let activeMemberIndex = null;

// DOM elementlar
const grid = document.getElementById("familyGrid");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");
const totalMembersCount = document.getElementById("totalMembersCount");
const memoriesCount = document.getElementById("memoriesCount");

const modal = document.getElementById("modal");
const closeModalBtn = document.getElementById("closeModal");
const modalName = document.getElementById("modalName");
const modalGroup = document.getElementById("modalGroup");
const modalAvatar = document.getElementById("modalAvatar");
const modalRoleInput = document.getElementById("modalRoleInput");
const modalPhotoInput = document.getElementById("modalPhotoInput");
const modalFileInput = document.getElementById("modalFileInput");
const saveMemberBtn = document.getElementById("saveMemberBtn");
const modalJson = document.getElementById("modalJson");

const memoryForm = document.getElementById("memoryForm");
const memoryTitle = document.getElementById("memoryTitle");
const memoryDate = document.getElementById("memoryDate");
const memoryTag = document.getElementById("memoryTag");
const memoryNote = document.getElementById("memoryNote");
const memoriesList = document.getElementById("memoriesList");

function loadMembers() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_MEMBERS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn("Members localStorage o'qilmadi:", err);
  }
  return structuredClone(DEFAULT_MEMBERS);
}

function saveMembers() {
  try {
    localStorage.setItem(STORAGE_KEY_MEMBERS, JSON.stringify(familyData));
  } catch (err) {
    console.warn("Members localStorage ga yozilmadi:", err);
  }
}

function loadMemories() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_MEMORIES);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn("Memories localStorage o'qilmadi:", err);
  }
  return structuredClone(DEFAULT_MEMORIES);
}

function saveMemories() {
  try {
    localStorage.setItem(STORAGE_KEY_MEMORIES, JSON.stringify(memoriesData));
  } catch (err) {
    console.warn("Memories localStorage ga yozilmadi:", err);
  }
}

// family.json mavjud bo'lsa, localStorage bo'sh holatda undan yuklab olishga urinadi
async function trySyncFromJson() {
  const hasSavedMembers = localStorage.getItem(STORAGE_KEY_MEMBERS);
  const hasSavedMemories = localStorage.getItem(STORAGE_KEY_MEMORIES);
  if (hasSavedMembers && hasSavedMemories) return;

  try {
    const res = await fetch("family.json");
    if (!res.ok) return;
    const data = await res.json();

    if (!hasSavedMembers && Array.isArray(data.members) && data.members.length > 0) {
      familyData = data.members;
      saveMembers();
    }
    if (!hasSavedMemories && Array.isArray(data.memories)) {
      memoriesData = data.memories;
      saveMemories();
    }
    updateStats();
    renderCards();
    renderMemories();
  } catch {
    // file:// protokolda fetch bloklanishi normal holat, default ma'lumotlar ishlayveradi
  }
}

function getInitials(name) {
  return name.replace(/[^a-zA-Z0-9\u0400-\u04FF]/g, "").slice(0, 2).toUpperCase() || "O";
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

function updateStats() {
  if (totalMembersCount) totalMembersCount.textContent = String(familyData.length);
  if (memoriesCount) memoriesCount.textContent = String(memoriesData.length);
}

function renderAvatarMarkup(photoSrc, name) {
  const safeSrc = escapeHtml(photoSrc || "");
  const safeName = escapeHtml(name);
  return `
    <img src="${safeSrc}" alt="${safeName}"
         onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-block';" />
    <span class="initials" style="display:none;">${getInitials(name)}</span>
  `;
}

function renderCards() {
  const query = searchInput.value.toLowerCase().trim();
  grid.innerHTML = "";

  const filtered = familyData
    .map((person, index) => ({ person, index }))
    .filter(({ person }) => {
      const matchesGroup = currentGroup === "Barchasi" || person.group === currentGroup;
      const matchesSearch =
        person.name.toLowerCase().includes(query) ||
        (person.role && person.role.toLowerCase().includes(query));
      return matchesGroup && matchesSearch;
    });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="color: var(--text-muted); grid-column: 1 / -1; text-align: center; padding: 24px;">Mos keladigan oila a'zosi topilmadi.</p>`;
    return;
  }

  filtered.forEach(({ person, index }) => {
    const card = document.createElement("div");
    card.className = "card";
    const shortPath = person.photo && person.photo.startsWith("data:")
      ? "Yuklangan rasm"
      : (person.photo || "Rasm ko'rsatilmagan");

    card.innerHTML = `
      <div class="avatar-wrap">
        ${renderAvatarMarkup(person.photo, person.name)}
      </div>
      <div class="name">${escapeHtml(person.name)}</div>
      <div class="group-badge">${escapeHtml(person.group)}</div>
      <div class="card-note">${escapeHtml(person.role || "")}</div>
      <div class="path" title="${escapeHtml(shortPath)}">${escapeHtml(shortPath)}</div>
    `;

    card.addEventListener("click", () => openModal(index));
    grid.appendChild(card);
  });
}

function refreshModalPreview(person) {
  modalName.textContent = person.name;
  modalGroup.textContent = person.group;
  modalAvatar.innerHTML = renderAvatarMarkup(person.photo, person.name);

  const previewObj = {
    name: person.name,
    group: person.group,
    role: person.role || "",
    photo: person.photo && person.photo.startsWith("data:")
      ? "data:image/... (tanlangan fayl)"
      : person.photo
  };
  modalJson.textContent = JSON.stringify(previewObj, null, 2);
}

function openModal(index) {
  activeMemberIndex = index;
  const person = familyData[index];
  if (!person) return;

  modalRoleInput.value = person.role || "";
  modalPhotoInput.value = person.photo && person.photo.startsWith("data:")
    ? ""
    : (person.photo || "");
  modalFileInput.value = "";

  refreshModalPreview(person);
  modal.classList.add("open");
}

function closeModal() {
  modal.classList.remove("open");
  activeMemberIndex = null;
}

modalPhotoInput.addEventListener("input", () => {
  if (activeMemberIndex === null) return;
  const temp = {
    ...familyData[activeMemberIndex],
    role: modalRoleInput.value.trim(),
    photo: modalPhotoInput.value.trim()
  };
  refreshModalPreview(temp);
});

modalRoleInput.addEventListener("input", () => {
  if (activeMemberIndex === null) return;
  const temp = {
    ...familyData[activeMemberIndex],
    role: modalRoleInput.value.trim(),
    photo: modalPhotoInput.value.trim() || familyData[activeMemberIndex].photo
  };
  refreshModalPreview(temp);
});

modalFileInput.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file || activeMemberIndex === null) return;

  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || "");
    modalPhotoInput.value = file.name;
    const temp = {
      ...familyData[activeMemberIndex],
      role: modalRoleInput.value.trim(),
      photo: dataUrl
    };
    familyData[activeMemberIndex]._pendingDataUrl = dataUrl;
    refreshModalPreview(temp);
  };
  reader.readAsDataURL(file);
});

saveMemberBtn.addEventListener("click", () => {
  if (activeMemberIndex === null) return;
  const current = familyData[activeMemberIndex];

  const updatedPhoto = current._pendingDataUrl
    ? current._pendingDataUrl
    : (modalPhotoInput.value.trim() || current.photo);

  familyData[activeMemberIndex] = {
    name: current.name,
    group: current.group,
    role: modalRoleInput.value.trim(),
    photo: updatedPhoto
  };

  saveMembers();
  renderCards();
  closeModal();
});

closeModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentGroup = btn.dataset.group;
    renderCards();
  });
});

searchInput.addEventListener("input", renderCards);

// Xotiralar va muhim sanalar
function renderMemories() {
  memoriesList.innerHTML = "";
  updateStats();

  if (memoriesData.length === 0) {
    memoriesList.innerHTML = `<p style="color: var(--text-muted);">Hozircha xotira yoki muhim sana qo'shilmagan.</p>`;
    return;
  }

  memoriesData.forEach((item) => {
    const card = document.createElement("div");
    card.className = "memory-card";
    card.innerHTML = `
      <div>
        <div class="memory-top">
          <span class="memory-tag">${escapeHtml(item.tag || "Xotira")}</span>
          <span class="memory-date">${escapeHtml(item.date || "Sana belgilanmagan")}</span>
        </div>
        <h3 style="margin-top: 8px;">${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.note)}</p>
      </div>
      <button type="button" class="delete-btn" data-id="${escapeHtml(item.id)}">O'chirish</button>
    `;

    card.querySelector(".delete-btn").addEventListener("click", () => {
      memoriesData = memoriesData.filter((m) => m.id !== item.id);
      saveMemories();
      renderMemories();
    });

    memoriesList.appendChild(card);
  });
}

memoryForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = memoryTitle.value.trim();
  const note = memoryNote.value.trim();
  if (!title || !note) return;

  const newMemory = {
    id: "m-" + Date.now(),
    title,
    date: memoryDate.value || new Date().toISOString().slice(0, 10),
    tag: memoryTag.value,
    note
  };

  memoriesData.unshift(newMemory);
  saveMemories();
  renderMemories();
  memoryForm.reset();
});

// Boshlang'ich ishga tushirish
updateStats();
renderCards();
renderMemories();
trySyncFromJson();