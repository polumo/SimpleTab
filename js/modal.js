const linkModal = document.getElementById("link-modal");
const modalTitle = document.getElementById("modal-title");
const linkNameInput = document.getElementById("link-name-input");
const linkUrlInput = document.getElementById("link-url-input");
const modalCancelBtn = document.getElementById("modal-cancel-btn");
const modalSaveBtn = document.getElementById("modal-save-btn");
const modalBackdrop = linkModal.querySelector(".modal-backdrop");

let currentSaveCallback = null;

export function initModal() {
    modalCancelBtn.addEventListener("click", closeLinkModal);
    modalBackdrop.addEventListener("click", closeLinkModal);
    
    modalSaveBtn.addEventListener("click", handleSave);
    
    linkUrlInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") handleSave();
    });
    
    linkNameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") linkUrlInput.focus();
    });
}

function normalizeUrl(input) {
    const trimmed = input.trim();
    if (!trimmed) return null;
    const value = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
        return new URL(value).toString();
    } catch {
        return null;
    }
}

function handleSave() {
    const name = linkNameInput.value.trim();
    const rawUrl = linkUrlInput.value.trim();
    
    if (!name) {
        alert("请输入名称");
        return;
    }
    
    const url = rawUrl ? normalizeUrl(rawUrl) : null;
    if (!url) {
        alert("请输入有效的链接地址，例如 github.com 或 https://github.com");
        return;
    }
    
    if (currentSaveCallback) {
        currentSaveCallback({ name, url });
    }
    
    closeLinkModal();
}

export function openLinkModal(initialData, onSave) {
    currentSaveCallback = onSave;
    
    if (!initialData) {
        modalTitle.textContent = "添加快捷方式";
        linkNameInput.value = "";
        linkUrlInput.value = "";
    } else {
        modalTitle.textContent = "修改快捷方式";
        linkNameInput.value = initialData.name;
        linkUrlInput.value = initialData.url;
    }
    
    linkModal.classList.add("is-open");
    linkModal.setAttribute("aria-hidden", "false");
    setTimeout(() => linkNameInput.focus(), 100);
}

function closeLinkModal() {
    linkModal.classList.remove("is-open");
    linkModal.setAttribute("aria-hidden", "true");
    currentSaveCallback = null;
}
