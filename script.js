const storage = chrome.storage.local;
const drawerBackdrop = document.getElementById("drawer-backdrop");
const linksContainer = document.getElementById("links-container");
const linksSection = document.querySelector(".links-section");
const addBtn = document.getElementById("add-link-btn");
const searchForm = document.getElementById("search-form");
const settingsPanel = document.getElementById("settings-panel");
const toggleSettingsBtn = document.getElementById("toggle-settings-btn");
const closeSettingsBtn = document.getElementById("close-settings-btn");
const bgUploadInput = document.getElementById("bg-upload-input");
const clearBgBtn = document.getElementById("clear-bg-btn");
const showLinksToggle = document.getElementById("show-links-toggle");

const linkModal = document.getElementById("link-modal");
const modalBackdrop = linkModal.querySelector(".modal-backdrop");
const modalTitle = document.getElementById("modal-title");
const linkNameInput = document.getElementById("link-name-input");
const linkUrlInput = document.getElementById("link-url-input");
const modalCancelBtn = document.getElementById("modal-cancel-btn");
const modalSaveBtn = document.getElementById("modal-save-btn");

let currentlyEditingIndex = -1;

const defaultLinks = [];
let currentLinks = [];

initialize();

function initialize() {
    storage.get(["bgUrl", "links", "showLinks"], (res) => {
        if (res.bgUrl) {
            document.body.style.backgroundImage = `url(${res.bgUrl})`;
        }

        currentLinks = Array.isArray(res.links) && res.links.length > 0
            ? sanitizeLinks(res.links)
            : defaultLinks;

        const shouldShowLinks = res.showLinks !== false;
        showLinksToggle.checked = shouldShowLinks;
        setLinksVisibility(shouldShowLinks);
        renderLinks();
    });
}

function sanitizeLinks(links) {
    return links.filter((link) => {
        return (
            link &&
            typeof link.name === "string" &&
            link.name.trim() &&
            typeof link.url === "string" &&
            link.url.trim()
        );
    });
}

function renderLinks() {
    const addCard = addBtn.cloneNode(true);
    linksContainer.innerHTML = "";

    currentLinks.forEach((link, index) => {
        linksContainer.appendChild(createLinkCard(link, index));
    });

    linksContainer.appendChild(addCard);
    addCard.addEventListener("click", handleAddLink);
}

function createLinkCard(link, index) {
    const card = document.createElement("div");
    card.className = "item-card";

    const anchor = document.createElement("a");
    anchor.className = "item";
    anchor.href = link.url;
    anchor.title = `${link.name} (${link.url})`;

    const iconWrapper = document.createElement("div");
    iconWrapper.className = "icon-wrapper";

    const icon = document.createElement("img");
    icon.alt = `${link.name} 图标`;
    icon.loading = "lazy";
    setDynamicFavicon(icon, link.url);

    iconWrapper.appendChild(icon);

    const label = document.createElement("span");
    label.className = "item-label";
    label.textContent = link.name;

    const menuBtn = document.createElement("button");
    menuBtn.className = "menu-btn";
    menuBtn.type = "button";
    menuBtn.setAttribute("aria-label", `${link.name} 更多操作`);

    const menuIcon = document.createElement("img");
    menuIcon.src = "assets/more-vert.svg";
    menuIcon.alt = "";
    menuBtn.appendChild(menuIcon);

    const actionMenu = document.createElement("div");
    actionMenu.className = "item-actions";
    actionMenu.hidden = true;

    const editBtn = document.createElement("button");
    editBtn.className = "action-btn";
    editBtn.type = "button";
    editBtn.textContent = "编辑";
    editBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        editLink(index);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-btn";
    deleteBtn.type = "button";
    deleteBtn.textContent = "删除";
    deleteBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        removeLink(index);
    });

    menuBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleActionMenu(card, actionMenu);
    });

    actionMenu.addEventListener("click", (event) => {
        event.stopPropagation();
    });

    anchor.append(iconWrapper, label);
    actionMenu.append(editBtn, deleteBtn);
    card.append(anchor, menuBtn, actionMenu);

    return card;
}

function setDynamicFavicon(img, pageUrl) {
    const sources = getFaviconSources(pageUrl);
    let currentIndex = 0;

    const loadNextSource = () => {
        if (currentIndex >= sources.length) {
            img.onerror = null;
            generateLetterIcon(img, pageUrl);
            return;
        }

        img.src = sources[currentIndex];
        currentIndex += 1;
    };

    img.onerror = loadNextSource;
    loadNextSource();
}

function getFaviconSources(pageUrl) {
    try {
        const url = new URL(pageUrl);
        const origin = url.origin;

        return [
            // 1. 高清图标 (Touch Icon)
            `${origin}/apple-touch-icon.png`,
            `${origin}/apple-touch-icon-precomposed.png`,
            // 2. 根目录默认文件
            `${origin}/favicon.ico`,
            // 3. 借用 Google 缓存 (可能被墙，加上作为后备选项)
            `https://www.google.com/s2/favicons?sz=128&domain_url=${encodeURIComponent(pageUrl)}`
        ];
    } catch {
        return [];
    }
}

function generateLetterIcon(img, pageUrl) {
    try {
        const url = new URL(pageUrl);
        const hostParts = url.hostname.replace(/^www\./, '').split('.');
        const domain = hostParts[0] || 'Unknown';
        const letter = domain.charAt(0).toUpperCase();

        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
        
        // 生成基于域名的背景颜色
        const colors = ['#e53935', '#d81b60', '#8e24aa', '#5e35b1', '#3949ab', '#1e88e5', '#039be5', '#00acc1', '#00897b', '#43a047', '#7cb342', '#fbc02d', '#fb8c00', '#f4511e'];
        let hash = 0;
        for (let i = 0; i < domain.length; i++) {
            hash = domain.charCodeAt(i) + ((hash << 5) - hash);
        }
        const color = colors[Math.abs(hash) % colors.length];

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(24, 24, 24, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = '22px "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(letter, 24, 25);

        img.src = canvas.toDataURL();
        img.style.borderRadius = '50%';
    } catch {
        img.src = "assets/more-vert.svg"; // 终极回退
    }
}

function removeLink(index) {
    currentLinks = currentLinks.filter((_, itemIndex) => itemIndex !== index);
    persistLinks();
}

function persistLinks() {
    storage.set({ links: currentLinks }, () => {
        renderLinks();
    });
}

function openLinkModal(index = -1) {
    currentlyEditingIndex = index;
    if (index === -1) {
        modalTitle.textContent = "添加快捷方式";
        linkNameInput.value = "";
        linkUrlInput.value = "";
    } else {
        modalTitle.textContent = "修改快捷方式";
        const link = currentLinks[index];
        linkNameInput.value = link.name;
        linkUrlInput.value = link.url;
    }
    
    linkModal.classList.add("is-open");
    linkModal.setAttribute("aria-hidden", "false");
    setTimeout(() => linkNameInput.focus(), 100);
}

function closeLinkModal() {
    linkModal.classList.remove("is-open");
    linkModal.setAttribute("aria-hidden", "true");
}

function editLink(index) {
    openLinkModal(index);
}

function closeAllActionMenus() {
    document.querySelectorAll(".item-actions").forEach((menu) => {
        menu.hidden = true;
    });

    document.querySelectorAll(".item-card").forEach((card) => {
        card.classList.remove("menu-open");
    });
}

function toggleActionMenu(card, actionMenu) {
    const isOpen = !actionMenu.hidden;
    closeAllActionMenus();
    actionMenu.hidden = isOpen;
    card.classList.toggle("menu-open", !isOpen);
}

function setLinksVisibility(visible) {
    linksSection.hidden = !visible;
}

function setDrawerOpen(isOpen) {
    settingsPanel.classList.toggle("is-open", isOpen);
    drawerBackdrop.hidden = !isOpen;
    toggleSettingsBtn.setAttribute("aria-expanded", String(isOpen));
    toggleSettingsBtn.setAttribute("aria-label", isOpen ? "关闭设置" : "打开设置");
    settingsPanel.setAttribute("aria-hidden", String(!isOpen));
}

function normalizeUrl(input) {
    const trimmed = input.trim();

    if (!trimmed) {
        return null;
    }

    const value = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;

    try {
        return new URL(value).toString();
    } catch {
        return null;
    }
}

function handleAddLink() {
    openLinkModal(-1);
}

modalCancelBtn.addEventListener("click", closeLinkModal);
modalBackdrop.addEventListener("click", closeLinkModal);

modalSaveBtn.addEventListener("click", () => {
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
    
    if (currentlyEditingIndex === -1) {
        currentLinks = [...currentLinks, { name, url }];
    } else {
        currentLinks = currentLinks.map((item, itemIndex) => {
            if (itemIndex !== currentlyEditingIndex) return item;
            return { name, url };
        });
    }
    
    persistLinks();
    closeLinkModal();
});

linkUrlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        modalSaveBtn.click();
    }
});

linkNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        linkUrlInput.focus();
    }
});

addBtn.addEventListener("click", handleAddLink);

toggleSettingsBtn.addEventListener("click", () => {
    const isOpen = settingsPanel.classList.contains("is-open");
    setDrawerOpen(!isOpen);
});

closeSettingsBtn.addEventListener("click", () => {
    setDrawerOpen(false);
});

drawerBackdrop.addEventListener("click", () => {
    setDrawerOpen(false);
});

bgUploadInput.addEventListener("change", (event) => {
    const [file] = event.target.files || [];

    if (!file) {
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        const bgUrl = typeof reader.result === "string" ? reader.result : "";
        document.body.style.backgroundImage = bgUrl ? `url(${bgUrl})` : "";
        storage.set({ bgUrl });
    };
    reader.readAsDataURL(file);
});

clearBgBtn.addEventListener("click", () => {
    document.body.style.backgroundImage = "";
    bgUploadInput.value = "";
    storage.remove("bgUrl");
});

showLinksToggle.addEventListener("change", (event) => {
    const visible = event.target.checked;
    setLinksVisibility(visible);
    storage.set({ showLinks: visible });
});

document.addEventListener("click", () => {
    closeAllActionMenus();
    document.querySelectorAll(".item-card").forEach((card) => {
        card.classList.remove("menu-open");
    });
});
