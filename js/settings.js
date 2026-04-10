export async function initSettings() {
    const settingsPanel = document.getElementById("settings-panel");
    const toggleSettingsBtn = document.getElementById("toggle-settings-btn");
    const closeSettingsBtn = document.getElementById("close-settings-btn");
    const drawerBackdrop = document.getElementById("drawer-backdrop");
    
    const bgUploadInput = document.getElementById("bg-upload-input");
    const clearBgBtn = document.getElementById("clear-bg-btn");
    const showLinksToggle = document.getElementById("show-links-toggle");

    const storage = chrome.storage.local;
    const res = await storage.get(["bgUrl", "showLinks"]);

    if (res.bgUrl) {
        document.body.style.backgroundImage = `url(${res.bgUrl})`;
    }

    showLinksToggle.checked = res.showLinks !== false;

    function setDrawerOpen(isOpen) {
        settingsPanel.classList.toggle("is-open", isOpen);
        drawerBackdrop.hidden = !isOpen;
        toggleSettingsBtn.setAttribute("aria-expanded", String(isOpen));
        toggleSettingsBtn.setAttribute("aria-label", isOpen ? "关闭设置" : "打开设置");
        settingsPanel.setAttribute("aria-hidden", String(!isOpen));
    }

    toggleSettingsBtn.addEventListener("click", () => {
        const isOpen = settingsPanel.classList.contains("is-open");
        setDrawerOpen(!isOpen);
    });

    closeSettingsBtn.addEventListener("click", () => setDrawerOpen(false));
    drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));

    bgUploadInput.addEventListener("change", (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async () => {
            const bgUrl = typeof reader.result === "string" ? reader.result : "";
            document.body.style.backgroundImage = bgUrl ? `url(${bgUrl})` : "";
            await storage.set({ bgUrl });
        };
        reader.readAsDataURL(file);
    });

    clearBgBtn.addEventListener("click", async () => {
        document.body.style.backgroundImage = "";
        bgUploadInput.value = "";
        await storage.remove("bgUrl");
    });

    showLinksToggle.addEventListener("change", async (event) => {
        const visible = event.target.checked;
        const linksSection = document.querySelector(".links-section");
        if (linksSection) linksSection.hidden = !visible;
        await storage.set({ showLinks: visible });
    });
}
