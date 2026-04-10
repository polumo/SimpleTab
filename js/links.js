import { setDynamicFavicon } from './favicon.js';
import { openLinkModal } from './modal.js';

let currentLinks = [];
let linksContainer, addBtn, linksSection;

export async function initLinks() {
    linksContainer = document.getElementById("links-container");
    addBtn = document.getElementById("add-link-btn");
    linksSection = document.querySelector(".links-section");

    const storage = chrome.storage.local;
    const res = await storage.get(["links", "showLinks"]);
    
    currentLinks = Array.isArray(res.links) && res.links.length > 0
        ? sanitizeLinks(res.links)
        : [];

    const shouldShowLinks = res.showLinks !== false;
    linksSection.hidden = !shouldShowLinks;
    
    renderLinks();

    document.addEventListener("click", () => {
        closeAllActionMenus();
        document.querySelectorAll(".item-card").forEach(card => card.classList.remove("menu-open"));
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

function handleAddLink() {
    openLinkModal(null, (newData) => {
        currentLinks.push(newData);
        persistLinks();
    });
}

function handleEditLink(index) {
    openLinkModal(currentLinks[index], (newData) => {
        currentLinks[index] = newData;
        persistLinks();
    });
}

function handleRemoveLink(index) {
    currentLinks.splice(index, 1);
    persistLinks();
}

async function persistLinks() {
    await chrome.storage.local.set({ links: currentLinks });
    renderLinks();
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
        handleEditLink(index);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-btn";
    deleteBtn.type = "button";
    deleteBtn.textContent = "删除";
    deleteBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        handleRemoveLink(index);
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

function closeAllActionMenus() {
    document.querySelectorAll(".item-actions").forEach(menu => {
        menu.hidden = true;
    });
}

function toggleActionMenu(card, actionMenu) {
    const isOpen = !actionMenu.hidden;
    closeAllActionMenus();
    actionMenu.hidden = isOpen;
    card.classList.toggle("menu-open", !isOpen);
}
