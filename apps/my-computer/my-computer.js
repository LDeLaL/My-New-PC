
/* =====================================================
   RETRO DESKTOP - MY COMPUTER
   Windows XP Inspired File Explorer
   ===================================================== */

export function mountApp(container, api) {

    /* ================================================
       1. CONFIGURATION
       ================================================ */

    const STORAGE_KEY = "retro-desktop-filesystem-v1";
    const MAX_IMPORT_SIZE = 1024 * 1024;

    let currentId = "root";
    let selectedId = null;

    let viewMode = "details";
    let sortMode = "name";
    let searchQuery = "";

    let history = ["root"];
    let historyIndex = 0;

    let activeMenu = null;

    const listeners = [];


    /* ================================================
       2. HELPERS
       ================================================ */

    function element(tag, className, text) {

        const el = document.createElement(tag);

        if (className) el.className = className;

        if (text !== undefined) el.textContent = text;

        return el;

    }


    function listen(target, event, callback, options) {

        target.addEventListener(event, callback, options);

        listeners.push(() => {
            target.removeEventListener(
                event,
                callback,
                options
            );
        });

    }


    function makeId() {

        if (crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return "file-" +
            Date.now().toString(36) +
            "-" +
            Math.random().toString(36).slice(2);

    }


    function fileExtension(name) {

        const index = name.lastIndexOf(".");

        return index > 0
            ? name.slice(index + 1).toLowerCase()
            : "";

    }


    function formatSize(bytes) {

        if (!bytes) return "0 KB";

        if (bytes < 1024) {
            return bytes + " bytes";
        }

        if (bytes < 1024 * 1024) {
            return (bytes / 1024).toFixed(1) + " KB";
        }

        return (bytes / (1024 * 1024)).toFixed(2) + " MB";

    }


    function formatDate(timestamp) {

        return new Intl.DateTimeFormat(undefined, {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        }).format(new Date(timestamp || Date.now()));

    }


    function getIcon(node) {

        if (node.type === "drive") return "💽";
        if (node.type === "recycle") return "🗑️";
        if (node.type === "folder") return "📁";

        const extension = fileExtension(node.name);

        const icons = {
            txt: "📄",
            md: "📄",
            log: "📄",
            csv: "📊",
            jpg: "🖼️",
            jpeg: "🖼️",
            png: "🖼️",
            gif: "🖼️",
            bmp: "🖼️",
            mp3: "🎵",
            wav: "🎵",
            ogg: "🎵",
            mp4: "🎬",
            webm: "🎬",
            pdf: "📕",
            zip: "📦",
            html: "🌐",
            css: "🎨",
            js: "📜"
        };

        return icons[extension] || "📄";

    }


    /* ================================================
       3. DEFAULT FILE SYSTEM
       ================================================ */

    function createDefaultFileSystem() {

        const now = Date.now();

        return {
            id: "root",
            name: "My Computer",
            type: "folder",
            children: [

                {
                    id: "drive-c",
                    name: "Local Disk (C:)",
                    type: "drive",
                    children: [

                        {
                            id: "documents",
                            name: "My Documents",
                            type: "folder",
                            children: [
                                {
                                    id: "welcome-file",
                                    name: "Welcome.txt",
                                    type: "file",
                                    content:
                                        "Welcome to Retro Desktop!\n\n" +
                                        "This is your virtual computer.\n\n" +
                                        "You can create folders, write files, " +
                                        "and organize your documents here.",
                                    modified: now - 86400000
                                }
                            ]
                        },

                        {
                            id: "pictures",
                            name: "My Pictures",
                            type: "folder",
                            children: []
                        },

                        {
                            id: "music",
                            name: "My Music",
                            type: "folder",
                            children: []
                        },

                        {
                            id: "downloads",
                            name: "Downloads",
                            type: "folder",
                            children: []
                        },

                        {
                            id: "program-files",
                            name: "Program Files",
                            type: "folder",
                            children: []
                        },

                        {
                            id: "windows-folder",
                            name: "WINDOWS",
                            type: "folder",
                            children: []
                        }

                    ]
                },

                {
                    id: "drive-d",
                    name: "CD Drive (D:)",
                    type: "drive",
                    children: []
                },

                {
                    id: "recycle-bin",
                    name: "Recycle Bin",
                    type: "recycle",
                    children: []
                }

            ]
        };

    }


    function loadFileSystem() {

        try {

            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved) {

                const parsed = JSON.parse(saved);

                if (
                    parsed &&
                    parsed.id === "root" &&
                    Array.isArray(parsed.children)
                ) {
                    return parsed;
                }

            }

        } catch (error) {

            console.warn(
                "Could not load virtual filesystem:",
                error
            );

        }

        return createDefaultFileSystem();

    }


    let fileSystem = loadFileSystem();


    function saveFileSystem() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(fileSystem)
            );

            return true;

        } catch (error) {

            console.error("Filesystem save error:", error);

            alert(
                "Unable to save your changes.\n\n" +
                "Browser storage may be full."
            );

            return false;

        }

    }


    /* ================================================
       4. FILE SYSTEM HELPERS
       ================================================ */

    function findNode(id, parent = null, current = fileSystem) {

        if (current.id === id) {

            return {
                node: current,
                parent
            };

        }

        if (!Array.isArray(current.children)) return null;

        for (const child of current.children) {

            const result = findNode(
                id,
                current,
                child
            );

            if (result) return result;

        }

        return null;

    }


    function getNode(id) {

        return findNode(id)?.node || null;

    }


    function getCurrentFolder() {

        const node = getNode(currentId);

        if (
            node &&
            ["folder", "drive", "recycle"].includes(node.type)
        ) {
            return node;
        }

        return fileSystem;

    }


    function getPath(id) {

        const parts = [];

        let current = findNode(id)?.node;

        while (current) {

            parts.unshift(current.name);

            if (current.id === fileSystem.id) break;

            const result = findNode(current.id);

            current = result?.parent || null;

        }

        return parts.join("\\");

    }


    function getAllFiles(folder) {

        if (!folder || !Array.isArray(folder.children)) return [];

        return folder.children;

    }


    function getNodeSize(node) {

        if (node.type !== "file") {

            return "";

        }

        if (typeof node.content === "string") {

            return new Blob([node.content]).size;

        }

        return 0;

    }


    function createNode(name, type, extra = {}) {

        return {

            id: makeId(),

            name: name,

            type: type,

            modified: Date.now(),

            ...(
                type === "folder" || type === "drive" || type === "recycle"
                    ? { children: [] }
                    : {}
            ),

            ...extra

        };

    }


    /* ================================================
       5. MAIN APPLICATION
       ================================================ */

    const app = element("div", "my-computer-app");

    const menuBar = element("div", "explorer-menubar");

    const toolbar = element("div", "explorer-toolbar");

    const addressBar = element("div", "explorer-addressbar");

    const mainArea = element("div", "explorer-main");

    const sidebar = element("aside", "explorer-sidebar");

    const contentArea = element("section", "explorer-content");

    const contentHeader = element("div", "explorer-content-header");

    const fileList = element("div", "explorer-file-list");

    const statusBar = element("div", "explorer-statusbar");

    const statusLeft = element("span", "explorer-status-left");

    const statusRight = element("span", "explorer-status-right");


    app.append(
        menuBar,
        toolbar,
        addressBar,
        mainArea,
        statusBar
    );

    mainArea.append(
        sidebar,
        contentArea
    );

    contentArea.append(
        contentHeader,
        fileList
    );

    statusBar.append(
        statusLeft,
        statusRight
    );

    container.appendChild(app);


    /* ================================================
       6. MENU BAR
       ================================================ */

    const menuDefinitions = {

        File: [
            ["New Folder", "new-folder"],
            ["New Text Document", "new-text"],
            ["Import File...", "import"],
            ["", "separator"],
            ["Rename", "rename"],
            ["Delete", "delete"],
            ["", "separator"],
            ["Properties", "properties"],
            ["", "separator"],
            ["Close", "close"]
        ],

        Edit: [
            ["Select All", "select-all"],
            ["Restore", "restore"],
            ["Delete", "delete"],
            ["", "separator"],
            ["Empty Recycle Bin", "empty-bin"]
        ],

        View: [
            ["Icons", "icons"],
            ["Details", "details"],
            ["", "separator"],
            ["Refresh", "refresh"]
        ],

        Favorites: [
            ["My Documents", "go-documents"],
            ["My Pictures", "go-pictures"],
            ["My Music", "go-music"]
        ],

        Tools: [
            ["Folder Options...", "folder-options"]
        ],

        Help: [
            ["About My Computer", "about"]
        ]

    };


    const menuPopups = new Map();


    function closeMenus() {

        menuPopups.forEach(popup => {
            popup.classList.add("is-hidden");
        });

        activeMenu = null;

    }


    Object.entries(menuDefinitions).forEach(([name, items]) => {

        const wrapper = element("div", "explorer-menu");

        const button = element(
            "button",
            "explorer-menu-button",
            name
        );

        const popup = element(
            "div",
            "explorer-menu-popup is-hidden"
        );

        items.forEach(([label, action]) => {

            if (action === "separator") {

                popup.appendChild(
                    element("div", "explorer-menu-separator")
                );

                return;

            }

            const item = element(
                "button",
                "explorer-menu-item",
                label
            );

            item.addEventListener("click", () => {

                closeMenus();

                executeAction(action);

            });

            popup.appendChild(item);

        });


        listen(button, "click", event => {

            event.stopPropagation();

            if (activeMenu === name) {

                closeMenus();

            } else {

                closeMenus();

                popup.classList.remove("is-hidden");

                activeMenu = name;

            }

        });


        wrapper.append(button, popup);

        menuBar.appendChild(wrapper);

        menuPopups.set(name, popup);

    });


    /* ================================================
       7. TOOLBAR
       ================================================ */

    function makeToolButton(label, title, action) {

        const button = element(
            "button",
            "explorer-tool-button",
            label
        );

        button.type = "button";
        button.title = title;

        listen(button, "click", () => {

            action();

        });

        return button;

    }


    const backButton = makeToolButton(
        "◀",
        "Back",
        goBack
    );

    const forwardButton = makeToolButton(
        "▶",
        "Forward",
        goForward
    );

    const upButton = makeToolButton(
        "↑",
        "Up",
        goUp
    );

    const searchButton = makeToolButton(
        "🔍 Search",
        "Search",
        toggleSearch
    );

    const foldersButton = makeToolButton(
        "📁 Folders",
        "Toggle folders panel",
        toggleSidebar
    );

    const newFolderButton = makeToolButton(
        "📂 New Folder",
        "Create New Folder",
        createFolder
    );

    const importButton = makeToolButton(
        "📥 Import",
        "Import a file",
        importFile
    );

    const viewButton = makeToolButton(
        "▤ Views",
        "Switch View",
        toggleView
    );


    toolbar.append(
        backButton,
        forwardButton,
        upButton,
        makeSeparator(),
        searchButton,
        foldersButton,
        makeSeparator(),
        newFolderButton,
        importButton,
        viewButton
    );


    function makeSeparator() {

        return element("div", "explorer-toolbar-separator");

    }


    /* ================================================
       8. ADDRESS BAR
       ================================================ */

    const addressLabel = element(
        "span",
        "explorer-address-label",
        "Address"
    );

    const addressIcon = element(
        "span",
        "explorer-address-icon",
        "💻"
    );

    const addressInput = element(
        "input",
        "explorer-address-input"
    );

    addressInput.type = "text";

    addressInput.spellcheck = false;


    const goButton = element(
        "button",
        "explorer-go-button",
        "Go"
    );


    addressBar.append(
        addressLabel,
        addressIcon,
        addressInput,
        goButton
    );


    function goToAddress() {

        const input = addressInput.value.trim();

        if (!input) return;

        const parts = input
            .split(/[\\/]+/)
            .filter(Boolean);

        let current = fileSystem;

        if (
            parts[0]?.toLowerCase() ===
            fileSystem.name.toLowerCase()
        ) {
            parts.shift();
        }

        for (const part of parts) {

            if (!current.children) break;

            const next = current.children.find(
                node => node.name.toLowerCase() === part.toLowerCase()
            );

            if (!next) {

                alert("The location could not be found.");

                updateAddressBar();

                return;

            }

            current = next;

        }


        if (current.children) {

            navigateTo(current.id);

        } else {

            openNode(current);

        }

    }


    listen(goButton, "click", goToAddress);

    listen(addressInput, "keydown", event => {

        if (event.key === "Enter") {

            goToAddress();

        }

        if (event.key === "Escape") {

            updateAddressBar();

            addressInput.blur();

        }

    });


    /* ================================================
       9. SEARCH PANEL
       ================================================ */

    const searchPanel = element(
        "div",
        "explorer-search-panel is-hidden"
    );

    const searchInput = element(
        "input",
        "explorer-search-input"
    );

    searchInput.type = "search";
    searchInput.placeholder = "Search this folder...";

    const clearSearchButton = element(
        "button",
        "explorer-search-clear",
        "×"
    );

    const searchRow = element(
        "div",
        "explorer-search-row"
    );

    searchRow.append(
        searchInput,
        clearSearchButton
    );

    searchPanel.append(
        element("strong", "", "Search Files"),
        searchRow
    );

    contentArea.insertBefore(
        searchPanel,
        contentHeader
    );


    function toggleSearch() {

        searchPanel.classList.toggle("is-hidden");

        if (!searchPanel.classList.contains("is-hidden")) {

            searchInput.focus();

        } else {

            searchInput.value = "";

            searchQuery = "";

            renderFiles();

        }

    }


    listen(searchInput, "input", () => {

        searchQuery = searchInput.value.trim().toLowerCase();

        renderFiles();

    });


    listen(clearSearchButton, "click", () => {

        searchInput.value = "";

        searchQuery = "";

        renderFiles();

    });


    /* ================================================
       10. SIDEBAR
       ================================================ */

    function createSidebarSection(title, links) {

        const section = element(
            "div",
            "explorer-sidebar-section"
        );

        const heading = element(
            "div",
            "explorer-sidebar-heading",
            title
        );

        const list = element(
            "div",
            "explorer-sidebar-links"
        );

        links.forEach(([icon, label, id]) => {

            const button = element(
                "button",
                "explorer-sidebar-link"
            );

            const iconSpan = element(
                "span",
                "explorer-sidebar-icon",
                icon
            );

            const text = element(
                "span",
                "explorer-sidebar-text",
                label
            );

            button.append(iconSpan, text);

            listen(button, "click", () => {

                if (getNode(id)) {
                    navigateTo(id);
                }

            });

            list.appendChild(button);

        });

        section.append(heading, list);

        return section;

    }


    sidebar.append(

        createSidebarSection(
            "System Tasks",
            [
                ["📁", "View System Information", "root"],
                ["📂", "Create New Folder", "__new-folder"],
                ["🗑️", "Empty Recycle Bin", "__empty-bin"]
            ]
        ),

        createSidebarSection(
            "Other Places",
            [
                ["💻", "My Computer", "root"],
                ["📄", "My Documents", "documents"],
                ["🖼️", "My Pictures", "pictures"],
                ["🎵", "My Music", "music"]
            ]
        ),

        createSidebarSection(
            "Details",
            []
        )

    );


    function updateSidebarDetails() {

        const detailsSection =
            sidebar.querySelectorAll(".explorer-sidebar-section")[2];

        const content = detailsSection.querySelector(
            ".explorer-sidebar-links"
        );

        content.replaceChildren();

        const selected = getNode(selectedId);

        if (!selected) {

            content.textContent =
                "Select an item to view its details.";

            return;

        }

        const info = [
            ["Name", selected.name],
            ["Type", selected.type],
            ["Location", getPath(selected.id)]
        ];

        if (selected.type === "file") {

            info.push([
                "Size",
                formatSize(getNodeSize(selected))
            ]);

        }

        info.forEach(([label, value]) => {

            const line = element(
                "div",
                "explorer-sidebar-detail"
            );

            const strong = element(
                "strong",
                "",
                label + ": "
            );

            const span = element(
                "span",
                "",
                value
            );

            line.append(strong, span);

            content.appendChild(line);

        });

    }


    /* ================================================
       11. NAVIGATION
       ================================================ */

    function navigateTo(id, addHistory = true) {

        const node = getNode(id);

        if (!node || !node.children) return;


        currentId = id;

        selectedId = null;

        if (addHistory) {

            history = history.slice(0, historyIndex + 1);

            history.push(id);

            historyIndex = history.length - 1;

        }


        closeMenus();

        closeContextMenu();

        updateAddressBar();

        renderFiles();

        updateNavigationButtons();

        updateSidebarDetails();

    }


    function goBack() {

        if (historyIndex <= 0) return;

        historyIndex--;

        navigateTo(history[historyIndex], false);

    }


    function goForward() {

        if (historyIndex >= history.length - 1) return;

        historyIndex++;

        navigateTo(history[historyIndex], false);

    }


    function goUp() {

        if (currentId === "root") return;

        const result = findNode(currentId);

        if (result?.parent) {

            navigateTo(result.parent.id);

        }

    }


    function updateNavigationButtons() {

        backButton.disabled = historyIndex <= 0;

        forwardButton.disabled =
            historyIndex >= history.length - 1;

        upButton.disabled = currentId === "root";

        backButton.classList.toggle(
            "disabled",
            backButton.disabled
        );

        forwardButton.classList.toggle(
            "disabled",
            forwardButton.disabled
        );

        upButton.classList.toggle(
            "disabled",
            upButton.disabled
        );

    }


    function updateAddressBar() {

        addressInput.value = getPath(currentId);

        const current = getNode(currentId);

        addressIcon.textContent =
            current?.type === "drive" ? "💽" :
            current?.type === "recycle" ? "🗑️" :
            currentId === "root" ? "💻" : "📁";

    }


    /* ================================================
       12. CONTENT HEADER
       ================================================ */

    function updateContentHeader() {

        const current = getNode(currentId);

        contentHeader.replaceChildren();

        const icon = element(
            "span",
            "explorer-header-icon",
            getIcon(current)
        );

        const title = element(
            "span",
            "explorer-header-title",
            current?.name || "My Computer"
        );

        contentHeader.append(icon, title);

    }


    /* ================================================
       13. FILE SORTING
       ================================================ */

    function sortFiles(files) {

        const result = [...files];

        result.sort((a, b) => {

            if (a.type !== "file" && b.type === "file") return -1;

            if (a.type === "file" && b.type !== "file") return 1;

            if (sortMode === "type") {

                return fileExtension(a.name).localeCompare(
                    fileExtension(b.name)
                );

            }

            if (sortMode === "date") {

                return (b.modified || 0) - (a.modified || 0);

            }

            if (sortMode === "size") {

                return getNodeSize(b) - getNodeSize(a);

            }

            return a.name.localeCompare(
                b.name,
                undefined,
                { sensitivity: "base" }
            );

        });

        return result;

    }


    /* ================================================
       14. FILE LIST RENDERING
       ================================================ */

    function getVisibleFiles() {

        let files = getAllFiles(getCurrentFolder());

        if (searchQuery) {

            files = files.filter(node =>
                node.name.toLowerCase().includes(searchQuery)
            );

        }

        return sortFiles(files);

    }


    function renderFiles() {

        const files = getVisibleFiles();

        fileList.replaceChildren();

        updateContentHeader();


        if (viewMode === "details") {

            renderDetailsView(files);

        } else {

            renderIconView(files);

        }


        statusLeft.textContent =
            files.length + " object(s)";

        const selected = getNode(selectedId);

        statusRight.textContent = selected
            ? selected.name
            : "Ready";

        updateSidebarDetails();

    }


    /* ================================================
       15. FILE ITEM
       ================================================ */

    function createFileItem(node) {

        const item = element(
            "button",
            "explorer-file-item"
        );

        item.type = "button";

        item.dataset.id = node.id;

        const icon = element(
            "span",
            "explorer-file-icon",
            getIcon(node)
        );

        const name = element(
            "span",
            "explorer-file-name",
            node.name
        );

        item.append(icon, name);

        if (node.id === selectedId) {

            item.classList.add("selected");

        }


        listen(item, "click", event => {

            if (event.button !== 0) return;

            selectedId = node.id;

            renderFiles();

        });


        listen(item, "dblclick", event => {

            event.preventDefault();

            openNode(node);

        });


        listen(item, "contextmenu", event => {

            event.preventDefault();

            selectedId = node.id;

            renderFiles();

            showContextMenu(
                event.clientX,
                event.clientY
            );

        });


        return item;

    }


    /* ================================================
       16. DETAILS VIEW
       ================================================ */

    function renderDetailsView(files) {

        fileList.className =
            "explorer-file-list details-view";


        const table = element(
            "table",
            "explorer-details-table"
        );

        const thead = element("thead");

        const headerRow = element("tr");

        const columns = [
            ["Name", "name"],
            ["Type", "type"],
            ["Size", "size"],
            ["Date Modified", "date"]
        ];

        columns.forEach(([label, sort]) => {

            const th = element("th");

            const button = element(
                "button",
                "explorer-sort-button",
                label
            );

            listen(button, "click", () => {

                sortMode = sort;

                renderFiles();

            });

            th.appendChild(button);

            headerRow.appendChild(th);

        });


        thead.appendChild(headerRow);

        const tbody = element("tbody");


        files.forEach(node => {

            const item = createFileItem(node);

            const row = element("tr");

            row.dataset.id = node.id;

            row.className = "explorer-details-row";


            const nameCell = element("td");

            nameCell.appendChild(item);


            const typeCell = element(
                "td",
                "",
                node.type === "file"
                    ? fileExtension(node.name).toUpperCase() + " File"
                    : node.type === "drive"
                        ? "Local Disk"
                        : node.type === "recycle"
                            ? "Recycle Bin"
                            : "File Folder"
            );


            const sizeCell = element(
                "td",
                "",
                node.type === "file"
                    ? formatSize(getNodeSize(node))
                    : ""
            );


            const dateCell = element(
                "td",
                "",
                formatDate(node.modified)
            );


            row.append(
                nameCell,
                typeCell,
                sizeCell,
                dateCell
            );


            if (node.id === selectedId) {
                row.classList.add("selected-row");
            }


            tbody.appendChild(row);

            listen(row, "click", event => {

                if (event.target.closest(".explorer-file-item")) return;

                selectedId = node.id;

                renderFiles();

            });

        });


        table.append(thead, tbody);

        fileList.appendChild(table);

        if (files.length === 0) {

            renderEmptyMessage();

        }

    }


    /* ================================================
       17. ICON VIEW
       ================================================ */

    function renderIconView(files) {

        fileList.className =
            "explorer-file-list icon-view";


        const grid = element(
            "div",
            "explorer-icon-grid"
        );

        files.forEach(node => {

            const item = createFileItem(node);

            item.classList.add("icon-view-item");

            grid.appendChild(item);

        });


        fileList.appendChild(grid);

        if (files.length === 0) {

            renderEmptyMessage();

        }

    }


    function renderEmptyMessage() {

        const empty = element(
            "div",
            "explorer-empty"
        );

        empty.textContent = searchQuery
            ? "No items match your search."
            : "This folder is empty.";

        fileList.appendChild(empty);

    }


    /* ================================================
       18. VIEW MODE
       ================================================ */

    function toggleView() {

        viewMode = viewMode === "details"
            ? "icons"
            : "details";

        renderFiles();

    }


    /* ================================================
       19. OPEN NODE
       ================================================ */

    function openNode(node) {

        if (!node) return;


        if (
            node.type === "folder" ||
            node.type === "drive" ||
            node.type === "recycle"
        ) {

            navigateTo(node.id);

            return;

        }


        openFilePreview(node);

    }


    /* ================================================
       20. FILE PREVIEW
       ================================================ */

    const previewOverlay = element(
        "div",
        "explorer-preview-overlay is-hidden"
    );

    const previewWindow = element(
        "div",
        "explorer-preview-window"
    );

    const previewHeader = element(
        "div",
        "explorer-preview-header"
    );

    const previewTitle = element(
        "span",
        "",
        "File Preview"
    );

    const previewClose = element(
        "button",
        "explorer-preview-close",
        "×"
    );

    const previewBody = element(
        "div",
        "explorer-preview-body"
    );

    const previewFooter = element(
        "div",
        "explorer-preview-footer"
    );

    const previewSave = element(
        "button",
        "explorer-preview-button",
        "Save"
    );

    const previewDownload = element(
        "button",
        "explorer-preview-button",
        "Download"
    );

    const previewCancel = element(
        "button",
        "explorer-preview-button",
        "Close"
    );

    previewHeader.append(
        previewTitle,
        previewClose
    );

    previewFooter.append(
        previewSave,
        previewDownload,
        previewCancel
    );

    previewWindow.append(
        previewHeader,
        previewBody,
        previewFooter
    );

    previewOverlay.appendChild(previewWindow);

    app.appendChild(previewOverlay);


    let previewNodeId = null;
    let previewTextArea = null;


    function closePreview() {

        previewOverlay.classList.add("is-hidden");

        previewBody.replaceChildren();

        previewNodeId = null;

        previewTextArea = null;

    }


    function openFilePreview(node) {

        previewNodeId = node.id;

        previewBody.replaceChildren();

        previewTitle.textContent = node.name;


        const extension = fileExtension(node.name);

        const textExtensions = [
            "txt", "md", "log", "csv", "html", "css", "js"
        ];


        if (textExtensions.includes(extension)) {

            previewTextArea = element(
                "textarea",
                "explorer-preview-text"
            );

            previewTextArea.value = node.content || "";

            previewBody.appendChild(previewTextArea);

            previewSave.classList.remove("is-hidden");

        }

        else if (
            node.dataUrl &&
            node.dataUrl.startsWith("data:image/")
        ) {

            const image = element(
                "img",
                "explorer-preview-image"
            );

            image.src = node.dataUrl;

            image.alt = node.name;

            previewBody.appendChild(image);

            previewSave.classList.add("is-hidden");

        }

        else {

            const message = element(
                "div",
                "explorer-preview-message"
            );

            message.textContent =
                "This file cannot be previewed.\n\n" +
                "You can download it to your computer.";

            previewBody.appendChild(message);

            previewSave.classList.add("is-hidden");

        }


        previewOverlay.classList.remove("is-hidden");

    }


    function savePreview() {

        const node = getNode(previewNodeId);

        if (!node || !previewTextArea) return;


        node.content = previewTextArea.value;

        node.modified = Date.now();

        if (!saveFileSystem()) return;


        renderFiles();

        statusLeft.textContent = "File saved";

    }


    function downloadPreview() {

        const node = getNode(previewNodeId);

        if (node) downloadFile(node);

    }


    listen(previewClose, "click", closePreview);

    listen(previewCancel, "click", closePreview);

    listen(previewSave, "click", savePreview);

    listen(previewDownload, "click", downloadPreview);


    /* ================================================
       21. DOWNLOAD FILE
       ================================================ */

    function downloadFile(node) {

        let blob;

        if (node.dataUrl) {

            const parts = node.dataUrl.split(",");

            const mime = parts[0].match(/:(.*?);/)?.[1]
                || "application/octet-stream";

            const binary = atob(parts[1]);

            const bytes = new Uint8Array(binary.length);

            for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
            }

            blob = new Blob([bytes], { type: mime });

        } else {

            blob = new Blob(
                [node.content || ""],
                { type: "text/plain;charset=utf-8" }
            );

        }


        const url = URL.createObjectURL(blob);

        const link = element("a");

        link.href = url;

        link.download = node.name;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

    }


    /* ================================================
       22. NEW FOLDER
       ================================================ */

    function createFolder() {

        const folderName = prompt(
            "Enter the folder name:",
            "New Folder"
        );

        if (folderName === null) return;

        const name = folderName.trim();

        if (!name) return;


        const current = getCurrentFolder();

        if (current.children.some(
            node => node.name.toLowerCase() === name.toLowerCase()
        )) {

            alert("An item with this name already exists.");

            return;

        }


        current.children.push(
            createNode(name, "folder")
        );


        if (saveFileSystem()) {

            renderFiles();

        }

    }


    /* ================================================
       23. NEW TEXT DOCUMENT
       ================================================ */

    function createTextDocument() {

        const fileName = prompt(
            "Enter the file name:",
            "New Text Document.txt"
        );

        if (fileName === null) return;

        let name = fileName.trim();

        if (!name) return;

        if (!fileExtension(name)) {
            name += ".txt";
        }


        const current = getCurrentFolder();

        if (current.children.some(
            node => node.name.toLowerCase() === name.toLowerCase()
        )) {

            alert("An item with this name already exists.");

            return;

        }


        const file = createNode(
            name,
            "file",
            {
                content: ""
            }
        );


        current.children.push(file);

        if (saveFileSystem()) {

            renderFiles();

            selectedId = file.id;

            renderFiles();

            openFilePreview(file);

        }

    }


    /* ================================================
       24. IMPORT FILE
       ================================================ */

    const importInput = element(
        "input",
        "explorer-import-input"
    );

    importInput.type = "file";

    importInput.multiple = true;

    importInput.accept = "*/*";

    app.appendChild(importInput);


    function importFile() {

        importInput.value = "";

        importInput.click();

    }


    listen(importInput, "change", async () => {

        const files = Array.from(importInput.files || []);

        if (!files.length) return;


        const current = getCurrentFolder();

        let imported = 0;


        for (const file of files) {

            if (file.size > MAX_IMPORT_SIZE) {

                alert(
                    file.name +
                    " is too large to import.\n" +
                    "Maximum size: 1 MB."
                );

                continue;

            }


            try {

                let extra = {};

                const extension = fileExtension(file.name);

                if (
                    file.type.startsWith("text/") ||
                    ["txt", "md", "log", "csv", "js", "css", "html"].includes(extension)
                ) {

                    extra.content = await file.text();

                }

                else {

                    extra.dataUrl = await new Promise((resolve, reject) => {

                        const reader = new FileReader();

                        reader.onload = () => resolve(reader.result);

                        reader.onerror = reject;

                        reader.readAsDataURL(file);

                    });

                }


                const existing = current.children.find(
                    node => node.name.toLowerCase() === file.name.toLowerCase()
                );


                if (existing) {

                    if (!confirm(
                        file.name +
                        " already exists.\nReplace it?"
                    )) {
                        continue;
                    }

                    Object.assign(existing, extra);

                    existing.modified = Date.now();

                } else {

                    current.children.push(
                        createNode(file.name, "file", extra)
                    );

                }

                imported++;

            }

            catch (error) {

                console.error("Import error:", error);

                alert("Could not import " + file.name);

            }

        }


        if (imported > 0) {

            saveFileSystem();

            renderFiles();

            statusLeft.textContent =
                imported + " file(s) imported";

        }

    });


    /* ================================================
       25. RENAME
       ================================================ */

    function renameSelected() {

        const node = getNode(selectedId);

        if (!node || node.id === "root") return;


        const newName = prompt(
            "Enter the new name:",
            node.name
        );

        if (newName === null) return;

        const name = newName.trim();

        if (!name) return;


        const result = findNode(node.id);

        const parent = result?.parent;

        if (!parent) return;


        if (parent.children.some(
            other =>
                other.id !== node.id &&
                other.name.toLowerCase() === name.toLowerCase()
        )) {

            alert("An item with this name already exists.");

            return;

        }


        node.name = name;

        node.modified = Date.now();


        if (saveFileSystem()) {

            renderFiles();

        }

    }


    /* ================================================
       26. DELETE / RECYCLE BIN
       ================================================ */

    function deleteSelected() {

        const node = getNode(selectedId);

        if (!node || node.id === "root") return;


        if (currentId === "recycle-bin") {

            if (!confirm(
                "Permanently delete this item?"
            )) return;

            const result = findNode(node.id);

            result?.parent.children.splice(
                result.parent.children.indexOf(node),
                1
            );

        } else {

            if (!confirm(
                "Move '" + node.name + "' to the Recycle Bin?"
            )) return;


            const result = findNode(node.id);

            const parent = result?.parent;

            const recycleBin = getNode("recycle-bin");

            if (!parent || !recycleBin) return;


            parent.children.splice(
                parent.children.indexOf(node),
                1
            );

            node.originalParentId = parent.id;

            recycleBin.children.push(node);

        }


        selectedId = null;

        if (saveFileSystem()) {
            renderFiles();
        }

    }


    function restoreSelected() {

        const node = getNode(selectedId);

        if (!node || currentId !== "recycle-bin") return;


        const result = findNode(node.id);

        const recycleBin = getNode("recycle-bin");

        const destination =
            getNode(node.originalParentId) || fileSystem;


        if (!result || !recycleBin) return;


        recycleBin.children.splice(
            recycleBin.children.indexOf(node),
            1
        );


        delete node.originalParentId;

        destination.children.push(node);

        selectedId = null;

        saveFileSystem();

        renderFiles();

    }


    function emptyRecycleBin() {

        const recycleBin = getNode("recycle-bin");

        if (!recycleBin || !recycleBin.children.length) {

            alert("The Recycle Bin is already empty.");

            return;

        }


        if (!confirm(
            "Are you sure you want to permanently delete all items?"
        )) return;


        recycleBin.children = [];

        selectedId = null;

        saveFileSystem();

        renderFiles();

    }


    /* ================================================
       27. PROPERTIES
       ================================================ */

    function showProperties() {

        const node = getNode(selectedId);

        if (!node) {

            alert(
                "My Computer\n\n" +
                "Virtual Windows XP Environment\n" +
                "Retro Desktop Edition"
            );

            return;

        }


        const lines = [
            "Name: " + node.name,
            "Type: " + node.type,
            "Location: " + getPath(node.id),
            "Modified: " + formatDate(node.modified)
        ];


        if (node.type === "file") {

            lines.push(
                "Size: " + formatSize(getNodeSize(node))
            );

        }

        else {

            lines.push(
                "Items: " + (node.children?.length || 0)
            );

        }


        alert(lines.join("\n"));

    }


    /* ================================================
       28. CONTEXT MENU
       ================================================ */

    const contextMenu = element(
        "div",
        "explorer-context-menu is-hidden"
    );

    app.appendChild(contextMenu);


    function closeContextMenu() {

        contextMenu.classList.add("is-hidden");

    }


    function showContextMenu(x, y) {

        contextMenu.replaceChildren();

        const current = getNode(selectedId);

        const entries = current
            ? [
                ["Open", "open"],
                ["", "separator"],
                ["Rename", "rename"],
                ["Delete", "delete"],
                ["Restore", "restore"],
                ["", "separator"],
                ["Properties", "properties"]
            ]
            : [
                ["New Folder", "new-folder"],
                ["New Text Document", "new-text"],
                ["Refresh", "refresh"],
                ["", "separator"],
                ["Properties", "properties"]
            ];


        entries.forEach(([label, action]) => {

            if (action === "separator") {

                contextMenu.appendChild(
                    element("div", "explorer-context-separator")
                );

                return;

            }


            const button = element(
                "button",
                "explorer-context-item",
                label
            );


            listen(button, "click", () => {

                closeContextMenu();

                executeAction(action);

            });


            contextMenu.appendChild(button);

        });


        const rect = app.getBoundingClientRect();

        contextMenu.classList.remove("is-hidden");


        const menuWidth = contextMenu.offsetWidth;

        const menuHeight = contextMenu.offsetHeight;


        const left = Math.max(
            0,
            Math.min(x - rect.left, rect.width - menuWidth)
        );

        const top = Math.max(
            0,
            Math.min(y - rect.top, rect.height - menuHeight)
        );


        contextMenu.style.left = left + "px";

        contextMenu.style.top = top + "px";

    }


    /* ================================================
       29. SIDEBAR ACTIONS
       ================================================ */

    listen(sidebar, "click", event => {

        const button = event.target.closest(
            ".explorer-sidebar-link"
        );

        if (!button) return;

        const text = button.querySelector(
            ".explorer-sidebar-text"
        )?.textContent;


        if (text === "Create New Folder") {

            createFolder();

        }

        else if (text === "Empty Recycle Bin") {

            emptyRecycleBin();

        }

    });


    /* ================================================
       30. VIEW / SIDEBAR ACTIONS
       ================================================ */

    function toggleSidebar() {

        sidebar.classList.toggle("sidebar-hidden");

    }


    /* ================================================
       31. ACTION HANDLER
       ================================================ */

    function executeAction(action) {

        switch (action) {

            case "new-folder":
                createFolder();
                break;

            case "new-text":
                createTextDocument();
                break;

            case "import":
                importFile();
                break;

            case "rename":
                renameSelected();
                break;

            case "delete":
                deleteSelected();
                break;

            case "restore":
                restoreSelected();
                break;

            case "empty-bin":
                emptyRecycleBin();
                break;

            case "properties":
                showProperties();
                break;

            case "select-all":

                getVisibleFiles().forEach(node => {
                    selectedId = node.id;
                });

                renderFiles();

                break;

            case "icons":

                viewMode = "icons";
                renderFiles();

                break;

            case "details":

                viewMode = "details";
                renderFiles();

                break;

            case "refresh":

                fileSystem = loadFileSystem();

                if (!getNode(currentId)) {
                    currentId = "root";
                }

                renderFiles();

                break;

            case "go-documents":
                navigateTo("documents");
                break;

            case "go-pictures":
                navigateTo("pictures");
                break;

            case "go-music":
                navigateTo("music");
                break;

            case "folder-options":

                alert(
                    "Folder Options\n\n" +
                    "More settings will be available in a future version."
                );

                break;

            case "about":

                alert(
                    "My Computer\n\n" +
                    "Retro Desktop Edition\n" +
                    "Windows XP Inspired File Explorer\n\n" +
                    "Version 1.0"
                );

                break;

            case "open":

                openNode(getNode(selectedId));

                break;

            case "close":

                api.close();

                break;

        }

    }


    /* ================================================
       32. KEYBOARD SHORTCUTS
       ================================================ */

    function handleKeyboard(event) {

        const key = event.key.toLowerCase();

        const ctrl = event.ctrlKey || event.metaKey;


        if (event.key === "Backspace") {

            if (
                event.target === addressInput ||
                event.target === searchInput ||
                event.target === previewTextArea
            ) return;

            event.preventDefault();

            goUp();

        }


        else if (event.key === "Delete") {

            if (
                event.target === addressInput ||
                event.target === searchInput ||
                event.target === previewTextArea
            ) return;

            event.preventDefault();

            deleteSelected();

        }


        else if (event.key === "F2") {

            event.preventDefault();

            renameSelected();

        }


        else if (event.key === "Enter") {

            if (event.target === addressInput) return;

            const node = getNode(selectedId);

            if (node) openNode(node);

        }


        else if (ctrl && key === "a") {

            if (
                event.target === addressInput ||
                event.target === searchInput ||
                event.target === previewTextArea
            ) return;

            event.preventDefault();

            getVisibleFiles().forEach(node => {
                selectedId = node.id;
            });

            renderFiles();

        }


        else if (event.key === "Escape") {

            closeMenus();

            closeContextMenu();

            closePreview();

        }

    }


    listen(app, "keydown", handleKeyboard);


    /* ================================================
       33. GLOBAL CLICK
       ================================================ */

    function handleGlobalClick(event) {

        if (!app.contains(event.target)) {

            closeMenus();

            closeContextMenu();

        }

    }

    listen(document, "click", handleGlobalClick);


    /* ================================================
       34. INITIALIZATION
       ================================================ */

    api.setTitle("My Computer");

    updateAddressBar();

    updateNavigationButtons();

    renderFiles();

    console.log("My Computer initialized.");


    /* ================================================
       35. CLEANUP
       ================================================ */

    return function cleanup() {

        closeMenus();

        closeContextMenu();

        closePreview();

        listeners.forEach(remove => remove());

        console.log("My Computer closed.");

    };

}
