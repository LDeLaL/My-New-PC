
/* =====================================================
   RETRO DESKTOP
   Main System JavaScript
   Windows XP Luna Inspired
   ===================================================== */


/* =====================================================
   1. APPLICATION REGISTRY
   ===================================================== */

const APPLICATIONS = {

    "notepad": {
        name: "Notepad",
        icon: "📝",
        script: "./apps/notepad/notepad.js",
        style: "./apps/notepad/notepad.css",
        width: 600,
        height: 430
    },

    "paint": {
        name: "Paint",
        icon: "🎨",
        script: "./apps/paint/paint.js",
        style: "./apps/paint/paint.css",
        width: 750,
        height: 550
    },

    "minesweeper": {
        name: "Minesweeper",
        icon: "💣",
        script: "./apps/minesweeper/minesweeper.js",
        style: "./apps/minesweeper/minesweeper.css",
        width: 420,
        height: 480
    },

    "my-computer": {
        name: "My Computer",
        icon: "💻",
        script: "./apps/my-computer/my-computer.js",
        style: "./apps/my-computer/my-computer.css",
        width: 700,
        height: 480
    },

    "media-player": {
        name: "Media Player",
        icon: "🎵",
        script: "./apps/media-player/media-player.js",
        style: "./apps/media-player/media-player.css",
        width: 580,
        height: 440
    },

    "cmd": {
        name: "Command Prompt",
        icon: "⌨️",
        script: "./apps/cmd/cmd.js",
        style: "./apps/cmd/cmd.css",
        width: 650,
        height: 420
    }

};


/* =====================================================
   2. DOM ELEMENTS
   ===================================================== */

const desktop = document.getElementById("desktop");
const desktopIcons = document.getElementById("desktop-icons");

const windowContainer = document.getElementById("window-container");

const startButton = document.getElementById("start-button");
const startMenu = document.getElementById("start-menu");

const taskbarApps = document.getElementById("taskbar-apps");

const systemClock = document.getElementById("clock-time");

const systemOverlay = document.getElementById("system-overlay");

const contextMenu = document.getElementById("desktop-context-menu");


/* =====================================================
   3. SYSTEM VARIABLES
   ===================================================== */

const windows = new Map();

let windowCounter = 0;
let topZIndex = 100;
let activeWindowId = null;


/* =====================================================
   4. SYSTEM CLOCK
   ===================================================== */

function updateClock() {

    const now = new Date();

    systemClock.textContent =
        new Intl.DateTimeFormat(undefined, {
            hour: "numeric",
            minute: "2-digit"
        }).format(now);

}

updateClock();

setInterval(updateClock, 1000);


/* =====================================================
   5. START MENU
   ===================================================== */

function toggleStartMenu() {

    startMenu.classList.toggle("hidden");

    closeContextMenu();

}

function closeStartMenu() {

    startMenu.classList.add("hidden");

}

startButton.addEventListener("click", (event) => {

    event.stopPropagation();

    toggleStartMenu();

});


/* Start Menu Application Buttons */

startMenu.querySelectorAll("[data-app]").forEach(button => {

    button.addEventListener("click", () => {

        const appId = button.dataset.app;

        openApp(appId);

        closeStartMenu();

    });

});


/* Other Start Menu Items */

startMenu.querySelectorAll(".start-menu-item").forEach(item => {

    item.addEventListener("click", () => {

        const name = item.textContent.trim();

        alert(name + "\n\nThis feature is not available yet.");

        closeStartMenu();

    });

});


/* =====================================================
   6. DESKTOP APPLICATION ICONS
   ===================================================== */

// Double-click to launch applications

desktopIcons.addEventListener("dblclick", event => {

    const icon = event.target.closest(".desktop-icon");

    if (!icon) return;

    if (icon.dataset.folder === "true") {

        openVirtualFolder(icon.dataset.folderName);

        return;

    }

    const appId = icon.dataset.app;

    if (appId) {

        openApp(appId);

    }

});


/* =====================================================
   7. APPLICATION STYLE LOADER
   ===================================================== */

const loadedStyles = new Set();

function loadAppStylesheet(appId, path) {

    if (loadedStyles.has(appId)) {

        return Promise.resolve(true);

    }

    return new Promise(resolve => {

        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = path;

        link.dataset.appStyle = appId;

        link.onload = () => {

            loadedStyles.add(appId);

            resolve(true);

        };

        link.onerror = () => {

            console.warn("Could not load application CSS:", path);

            resolve(false);

        };

        document.head.appendChild(link);

    });

}


/* =====================================================
   8. WINDOW CREATION
   ===================================================== */

function createWindowShell(config) {

    const {

        appId,
        title,
        icon,
        width = 600,
        height = 420

    } = config;


    windowCounter++;

    const id = "window-" + windowCounter;

    const containerWidth = windowContainer.clientWidth;
    const containerHeight = windowContainer.clientHeight;


    const windowWidth = Math.min(width, containerWidth);
    const windowHeight = Math.min(height, containerHeight);


    // Cascading window position

    const offset = ((windowCounter - 1) % 8) * 25;

    const left = Math.max(
        0,
        (containerWidth - windowWidth) / 2 + offset - 70
    );

    const top = Math.max(
        0,
        (containerHeight - windowHeight) / 2 + offset - 50
    );


    /* Create Main Window */

    const windowElement = document.createElement("div");

    windowElement.className = "app-window";

    windowElement.dataset.windowId = id;
    windowElement.dataset.appId = appId;

    windowElement.style.width = windowWidth + "px";
    windowElement.style.height = windowHeight + "px";

    windowElement.style.left = left + "px";
    windowElement.style.top = top + "px";

    windowElement.style.zIndex = ++topZIndex;

    windowElement.style.resize = "both";


    /* Title Bar */

    const titlebar = document.createElement("div");

    titlebar.className = "window-titlebar";


    /* Window Title */

    const titleElement = document.createElement("div");

    titleElement.className = "window-title";


    const iconElement = document.createElement("span");

    iconElement.textContent = icon;

    const titleText = document.createElement("span");

    titleText.textContent = title;


    titleElement.append(iconElement, titleText);


    /* Window Controls */

    const controls = document.createElement("div");

    controls.className = "window-controls";


    const minimizeButton = document.createElement("button");

    minimizeButton.className = "minimize-button";

    minimizeButton.textContent = "—";

    minimizeButton.title = "Minimize";


    const maximizeButton = document.createElement("button");

    maximizeButton.className = "maximize-button";

    maximizeButton.textContent = "□";

    maximizeButton.title = "Maximize";


    const closeButton = document.createElement("button");

    closeButton.className = "close-button";

    closeButton.textContent = "×";

    closeButton.title = "Close";


    controls.append(
        minimizeButton,
        maximizeButton,
        closeButton
    );


    titlebar.append(
        titleElement,
        controls
    );


    /* Window Content */

    const content = document.createElement("div");

    content.className = "window-content";

    content.dataset.appId = appId;


    /* Assemble Window */

    windowElement.append(
        titlebar,
        content
    );

    windowContainer.appendChild(windowElement);


    /* Taskbar Button */

    const taskbarButton = document.createElement("button");

    taskbarButton.className = "taskbar-app-button";

    taskbarButton.title = title;

    taskbarButton.dataset.windowId = id;


    const taskbarIcon = document.createElement("span");

    taskbarIcon.textContent = icon;


    const taskbarTitle = document.createElement("span");

    taskbarTitle.textContent = title;


    taskbarButton.append(
        taskbarIcon,
        taskbarTitle
    );

    taskbarApps.appendChild(taskbarButton);


    /* Window Record */

    const record = {

        id,
        appId,

        title,
        icon,

        windowElement,
        titlebar,
        titleText,

        content,

        taskbarButton,
        taskbarTitle,

        minimized: false,
        maximized: false,

        previousBounds: null,

        cleanup: null

    };

    windows.set(id, record);


    /* =================================================
       WINDOW EVENTS
       ================================================= */


    // Focus window

    windowElement.addEventListener("pointerdown", () => {

        focusWindow(id);

    });


    // Minimize

    minimizeButton.addEventListener("click", event => {

        event.stopPropagation();

        minimizeWindow(id);

    });


    // Maximize / Restore

    maximizeButton.addEventListener("click", event => {

        event.stopPropagation();

        toggleMaximizeWindow(id);

    });


    // Close

    closeButton.addEventListener("click", event => {

        event.stopPropagation();

        closeWindow(id);

    });


    // Taskbar Click

    taskbarButton.addEventListener("click", () => {

        if (record.minimized) {

            restoreWindow(id);

        } else if (activeWindowId === id) {

            minimizeWindow(id);

        } else {

            restoreWindow(id);

        }

    });


    // Drag Window

    enableWindowDragging(record);


    focusWindow(id);

    return record;

}


/* =====================================================
   9. OPEN APPLICATION
   ===================================================== */

async function openApp(appId) {

    const app = APPLICATIONS[appId];

    if (!app) {

        console.error("Unknown application:", appId);

        return;

    }


    closeStartMenu();
    closeContextMenu();


    // Create application window

    const record = createWindowShell({

        appId,

        title: app.name,

        icon: app.icon,

        width: app.width,

        height: app.height

    });


    // Loading Message

    const loading = document.createElement("div");

    loading.style.padding = "20px";

    loading.textContent = "Loading " + app.name + "...";

    record.content.appendChild(loading);


    try {

        // Load application CSS

        await loadAppStylesheet(appId, app.style);


        // Check if window still exists

        if (!windows.has(record.id)) return;


        // Dynamically import application JS

        const appModule = await import(app.script);


        // Check if window still exists

        if (!windows.has(record.id)) return;


        // Find application entry point

        const mountApp =
            appModule.mountApp ??
            appModule.default?.mountApp ??
            appModule.default;


        if (typeof mountApp !== "function") {

            throw new Error(
                "Application must export a mountApp function."
            );

        }


        // Prepare application container

        record.content.replaceChildren();


        /* Application API */

        const appAPI = {

            appId: appId,

            windowId: record.id,

            windowElement: record.windowElement,

            close: () => closeWindow(record.id),

            minimize: () => minimizeWindow(record.id),

            maximize: () => toggleMaximizeWindow(record.id),

            focus: () => focusWindow(record.id),

            openApp: openApp,

            setTitle: newTitle => {

                record.title = newTitle;

                record.titleText.textContent = newTitle;

                record.taskbarTitle.textContent = newTitle;

                record.taskbarButton.title = newTitle;

            }

        };


        // Initialize Application

        const cleanup = await mountApp(
            record.content,
            appAPI
        );


        // Save cleanup function

        if (typeof cleanup === "function") {

            record.cleanup = cleanup;

        } else if (
            cleanup &&
            typeof cleanup.destroy === "function"
        ) {

            record.cleanup = () => cleanup.destroy();

        }

    }

    catch (error) {

        console.error("Application Error:", error);


        if (!windows.has(record.id)) return;


        record.content.replaceChildren();


        const errorContainer = document.createElement("div");

        errorContainer.style.padding = "20px";
        errorContainer.style.fontFamily = "Tahoma, sans-serif";


        const errorTitle = document.createElement("h3");

        errorTitle.textContent = "Application Error";


        const errorMessage = document.createElement("p");

        errorMessage.style.marginTop = "12px";
        errorMessage.style.lineHeight = "1.6";

        errorMessage.textContent =
            "Unable to start " + app.name + ". " +
            "Please check whether its JavaScript file exists.";


        const filePath = document.createElement("p");

        filePath.style.marginTop = "12px";
        filePath.style.color = "#666";

        filePath.textContent = app.script;


        errorContainer.append(
            errorTitle,
            errorMessage,
            filePath
        );

        record.content.appendChild(errorContainer);

    }

}


/* =====================================================
   10. WINDOW FOCUS
   ===================================================== */

function focusWindow(id) {

    const record = windows.get(id);

    if (!record || record.minimized) return;


    topZIndex++;

    record.windowElement.style.zIndex = topZIndex;

    activeWindowId = id;


    // Update taskbar buttons

    windows.forEach(windowRecord => {

        windowRecord.taskbarButton.classList.toggle(
            "active",
            windowRecord.id === id
        );

    });

}


function focusTopWindow() {

    let highestWindow = null;

    windows.forEach(record => {

        if (record.minimized) return;

        if (
            !highestWindow ||
            Number(record.windowElement.style.zIndex) >
            Number(highestWindow.windowElement.style.zIndex)
        ) {

            highestWindow = record;

        }

    });


    if (highestWindow) {

        focusWindow(highestWindow.id);

    } else {

        activeWindowId = null;

    }

}


/* =====================================================
   11. MINIMIZE WINDOW
   ===================================================== */

function minimizeWindow(id) {

    const record = windows.get(id);

    if (!record) return;


    record.minimized = true;

    record.windowElement.style.display = "none";

    record.taskbarButton.classList.remove("active");


    if (activeWindowId === id) {

        activeWindowId = null;

        focusTopWindow();

    }

}


/* =====================================================
   12. RESTORE WINDOW
   ===================================================== */

function restoreWindow(id) {

    const record = windows.get(id);

    if (!record) return;


    record.minimized = false;

    record.windowElement.style.display = "flex";

    focusWindow(id);

}


/* =====================================================
   13. MAXIMIZE / RESTORE WINDOW
   ===================================================== */

function toggleMaximizeWindow(id) {

    const record = windows.get(id);

    if (!record) return;


    const element = record.windowElement;


    if (!record.maximized) {

        // Save previous position and size

        record.previousBounds = {

            left: element.style.left,

            top: element.style.top,

            width: element.style.width,

            height: element.style.height

        };


        // Maximize

        element.style.left = "0px";
        element.style.top = "0px";

        element.style.width =
            windowContainer.clientWidth + "px";

        element.style.height =
            windowContainer.clientHeight + "px";


        record.maximized = true;

    } else {

        // Restore previous position and size

        const bounds = record.previousBounds;

        if (bounds) {

            element.style.left = bounds.left;
            element.style.top = bounds.top;

            element.style.width = bounds.width;
            element.style.height = bounds.height;

        }

        record.maximized = false;

    }


    // Update maximize button

    const button = element.querySelector(".maximize-button");

    button.textContent = record.maximized ? "❐" : "□";

    button.title = record.maximized ? "Restore" : "Maximize";


    focusWindow(id);

}


/* =====================================================
   14. CLOSE WINDOW
   ===================================================== */

function closeWindow(id) {

    const record = windows.get(id);

    if (!record) return;


    // Run application cleanup

    if (typeof record.cleanup === "function") {

        try {

            record.cleanup();

        } catch (error) {

            console.error("Application cleanup error:", error);

        }

    }


    // Remove elements

    record.windowElement.remove();

    record.taskbarButton.remove();


    // Remove window record

    windows.delete(id);


    if (activeWindowId === id) {

        activeWindowId = null;

        focusTopWindow();

    }

}


/* =====================================================
   15. WINDOW DRAGGING
   ===================================================== */

function enableWindowDragging(record) {

    const titlebar = record.titlebar;

    const element = record.windowElement;


    let dragging = false;

    let startX = 0;
    let startY = 0;

    let initialLeft = 0;
    let initialTop = 0;

    let pointerId = null;


    titlebar.addEventListener("pointerdown", event => {

        // Ignore window control buttons

        if (event.target.closest(".window-controls")) return;

        // Do not drag maximized windows

        if (record.maximized) return;

        if (event.button !== 0) return;


        dragging = true;

        pointerId = event.pointerId;

        startX = event.clientX;
        startY = event.clientY;

        initialLeft = element.offsetLeft;
        initialTop = element.offsetTop;


        titlebar.setPointerCapture(pointerId);

        event.preventDefault();

        focusWindow(record.id);

    });


    titlebar.addEventListener("pointermove", event => {

        if (!dragging || event.pointerId !== pointerId) return;


        const dx = event.clientX - startX;
        const dy = event.clientY - startY;


        const maxLeft = Math.max(
            0,
            windowContainer.clientWidth - 60
        );

        const maxTop = Math.max(
            0,
            windowContainer.clientHeight - 25
        );


        const newLeft = Math.max(
            0,
            Math.min(maxLeft, initialLeft + dx)
        );

        const newTop = Math.max(
            0,
            Math.min(maxTop, initialTop + dy)
        );


        element.style.left = newLeft + "px";
        element.style.top = newTop + "px";

    });


    function stopDragging(event) {

        if (!dragging) return;

        if (event.pointerId !== pointerId) return;

        dragging = false;

        pointerId = null;

    }


    titlebar.addEventListener("pointerup", stopDragging);

    titlebar.addEventListener("pointercancel", stopDragging);

}


/* =====================================================
   16. WINDOW RESIZE HANDLING
   ===================================================== */

window.addEventListener("resize", () => {

    windows.forEach(record => {

        if (!record.maximized) return;


        record.windowElement.style.width =
            windowContainer.clientWidth + "px";

        record.windowElement.style.height =
            windowContainer.clientHeight + "px";

    });

});


/* =====================================================
   17. DESKTOP CONTEXT MENU
   ===================================================== */

desktop.addEventListener("contextmenu", event => {

    if (event.target.closest(".app-window")) return;

    if (event.target.closest("#taskbar")) return;

    if (event.target.closest("#start-menu")) return;


    event.preventDefault();


    const desktopRect = desktop.getBoundingClientRect();

    const x = event.clientX - desktopRect.left;
    const y = event.clientY - desktopRect.top;


    contextMenu.classList.remove("hidden");


    const menuWidth = contextMenu.offsetWidth;
    const menuHeight = contextMenu.offsetHeight;

    contextMenu.style.left =
        Math.min(x, desktop.clientWidth - menuWidth) + "px";

    contextMenu.style.top =
        Math.min(y, desktop.clientHeight - menuHeight) + "px";

});


function closeContextMenu() {

    contextMenu.classList.add("hidden");

}


/* Context Menu Actions */

contextMenu.querySelectorAll("[data-action]").forEach(button => {

    button.addEventListener("click", () => {

        const action = button.dataset.action;

        closeContextMenu();


        switch (action) {

            case "refresh":

                document.querySelectorAll(".desktop-icon").forEach(icon => {

                    icon.blur();

                });

                break;


            case "new-folder":

                createDesktopFolder();

                break;


            case "properties":

                alert(
                    "Retro Desktop\n" +
                    "Windows XP Inspired Environment\n\n" +
                    "Version 1.0"
                );

                break;

        }

    });

});


/* =====================================================
   18. DESKTOP FOLDER CREATION
   ===================================================== */

function createDesktopFolder() {

    const folderName = prompt(
        "Enter the folder name:",
        "New Folder"
    );


    if (!folderName || !folderName.trim()) return;


    const folder = document.createElement("button");

    folder.className = "desktop-icon";

    folder.dataset.folder = "true";

    folder.dataset.folderName = folderName.trim();


    const icon = document.createElement("span");

    icon.className = "icon-image";

    icon.textContent = "📁";


    const name = document.createElement("span");

    name.className = "icon-name";

    name.textContent = folderName.trim();


    folder.append(icon, name);

    desktopIcons.appendChild(folder);

}


/* =====================================================
   19. VIRTUAL FOLDER WINDOW
   ===================================================== */

function openVirtualFolder(folderName) {

    const record = createWindowShell({

        appId: "virtual-folder",

        title: folderName,

        icon: "📁",

        width: 520,

        height: 360

    });


    const message = document.createElement("div");

    message.style.padding = "20px";

    message.style.fontFamily = "Tahoma, sans-serif";

    message.textContent = "This folder is currently empty.";


    record.content.appendChild(message);

}


/* =====================================================
   20. SYSTEM OVERLAY
   ===================================================== */

function showSystemScreen(title, message, buttonText, callback) {

    systemOverlay.replaceChildren();


    const container = document.createElement("div");

    container.style.width = "min(500px, 90%)";
    container.style.textAlign = "center";
    container.style.fontFamily = "Tahoma, sans-serif";


    const heading = document.createElement("h1");

    heading.textContent = title;

    heading.style.fontSize = "32px";
    heading.style.marginBottom = "25px";


    const description = document.createElement("p");

    description.textContent = message;

    description.style.fontSize = "15px";
    description.style.lineHeight = "1.8";


    const button = document.createElement("button");

    button.textContent = buttonText;

    button.style.marginTop = "35px";
    button.style.padding = "10px 25px";

    button.style.background = "#245edb";
    button.style.color = "white";

    button.style.border = "1px solid #ffffff";
    button.style.borderRadius = "3px";


    button.addEventListener("click", () => {

        systemOverlay.classList.remove("active");

        systemOverlay.replaceChildren();

        if (callback) callback();

    });


    container.append(
        heading,
        description,
        button
    );


    systemOverlay.appendChild(container);

    systemOverlay.classList.add("active");

}


/* =====================================================
   21. LOG OFF
   ===================================================== */

document.getElementById("log-off-button").addEventListener("click", () => {

    closeStartMenu();

    showSystemScreen(

        "Windows XP",

        "You have been logged off.",

        "Log On",

        () => {

            openApp("my-computer");

        }

    );

});


/* =====================================================
   22. SHUTDOWN
   ===================================================== */

document.getElementById("shutdown-button").addEventListener("click", () => {

    closeStartMenu();

    showSystemScreen(

        "Windows XP",

        "It is now safe to turn off your computer.",

        "Return to Desktop"

    );

});


/* =====================================================
   23. GLOBAL CLICK EVENTS
   ===================================================== */

document.addEventListener("click", event => {

    // Close Start Menu when clicking outside

    if (
        !startMenu.contains(event.target) &&
        !startButton.contains(event.target)
    ) {

        closeStartMenu();

    }


    // Close Context Menu when clicking outside

    if (!contextMenu.contains(event.target)) {

        closeContextMenu();

    }

});


/* =====================================================
   24. KEYBOARD SHORTCUTS
   ===================================================== */

document.addEventListener("keydown", event => {

    // ESC: Close menus

    if (event.key === "Escape") {

        closeStartMenu();

        closeContextMenu();

    }


    // ALT + F4: Close active application

    if (
        event.altKey &&
        event.key === "F4" &&
        activeWindowId
    ) {

        event.preventDefault();

        closeWindow(activeWindowId);

    }

});


/* =====================================================
   25. INITIALIZATION
   ===================================================== */

function initializeDesktop() {

    console.log("----------------------------------");

    console.log("Retro Desktop");

    console.log("System Initialized");

    console.log("Windows XP Inspired Environment");

    console.log("----------------------------------");


    console.log("Registered Applications:");

    Object.keys(APPLICATIONS).forEach(appId => {

        console.log("- " + APPLICATIONS[appId].name);

    });

    console.log("----------------------------------");

}


// Start Desktop

initializeDesktop();
