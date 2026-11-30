
/* =====================================================
   RETRO DESKTOP - NOTEPAD
   Windows XP Inspired Notepad
   ===================================================== */


/* =====================================================
   1. APPLICATION ENTRY
   ===================================================== */

export function mountApp(container, api) {

    /* ================================================
       APPLICATION VARIABLES
       ================================================ */

    let fileName = "Untitled";

    let isDirty = false;

    let wordWrap = true;

    let showStatusBar = true;

    let activeMenu = null;


    /* ================================================
       2. MAIN ELEMENT
       ================================================ */

    const app = document.createElement("div");

    app.className = "notepad-app";


    /* ================================================
       3. MENU BAR
       ================================================ */

    const menuBar = document.createElement("div");

    menuBar.className = "notepad-menubar";


    const menuDefinitions = {

        File: [
            { label: "New", shortcut: "Ctrl+N", action: "new" },
            { label: "Open...", shortcut: "Ctrl+O", action: "open" },
            { label: "Save", shortcut: "Ctrl+S", action: "save" },
            { label: "Save As...", action: "save-as" },
            { separator: true },
            { label: "Exit", action: "exit" }
        ],

        Edit: [
            { label: "Undo", shortcut: "Ctrl+Z", action: "undo" },
            { separator: true },
            { label: "Cut", shortcut: "Ctrl+X", action: "cut" },
            { label: "Copy", shortcut: "Ctrl+C", action: "copy" },
            { label: "Paste", shortcut: "Ctrl+V", action: "paste" },
            { label: "Delete", action: "delete" },
            { separator: true },
            { label: "Find...", shortcut: "Ctrl+F", action: "find" },
            { label: "Find Next", shortcut: "F3", action: "find-next" },
            { separator: true },
            { label: "Select All", shortcut: "Ctrl+A", action: "select-all" },
            { label: "Time/Date", shortcut: "F5", action: "time-date" }
        ],

        Format: [
            { label: "Word Wrap", action: "word-wrap", checkable: true }
        ],

        View: [
            { label: "Status Bar", action: "status-bar", checkable: true }
        ],

        Help: [
            { label: "About Notepad", action: "about" }
        ]

    };


    /* ================================================
       4. TEXT EDITOR
       ================================================ */

    const editorContainer = document.createElement("div");

    editorContainer.className = "notepad-editor-container";


    const textarea = document.createElement("textarea");

    textarea.className = "notepad-textarea";

    textarea.placeholder = "";

    textarea.spellcheck = false;

    textarea.autocapitalize = "off";

    textarea.autocomplete = "off";

    textarea.wrap = "soft";


    editorContainer.appendChild(textarea);


    /* ================================================
       5. STATUS BAR
       ================================================ */

    const statusBar = document.createElement("div");

    statusBar.className = "notepad-statusbar";


    const statusLeft = document.createElement("span");

    statusLeft.className = "notepad-status-left";

    statusLeft.textContent = "Ready";


    const statusRight = document.createElement("span");

    statusRight.className = "notepad-status-right";


    const lineStatus = document.createElement("span");

    lineStatus.className = "notepad-line-status";


    const columnStatus = document.createElement("span");

    columnStatus.className = "notepad-column-status";


    statusRight.append(
        lineStatus,
        columnStatus
    );


    statusBar.append(
        statusLeft,
        statusRight
    );


    /* ================================================
       6. FIND BAR
       ================================================ */

    const findBar = document.createElement("div");

    findBar.className = "notepad-findbar is-hidden";


    const findLabel = document.createElement("label");

    findLabel.textContent = "Find:";


    const findInput = document.createElement("input");

    findInput.className = "notepad-find-input";

    findInput.type = "search";

    findInput.placeholder = "Search text...";


    const findNextButton = document.createElement("button");

    findNextButton.textContent = "Find Next";


    const findPreviousButton = document.createElement("button");

    findPreviousButton.textContent = "Previous";


    const findCloseButton = document.createElement("button");

    findCloseButton.textContent = "×";

    findCloseButton.title = "Close";


    findBar.append(
        findLabel,
        findInput,
        findNextButton,
        findPreviousButton,
        findCloseButton
    );


    /* ================================================
       7. FILE INPUT
       ================================================ */

    const fileInput = document.createElement("input");

    fileInput.type = "file";

    fileInput.accept = ".txt,.text,.log,.md,.csv";

    fileInput.style.display = "none";


    /* ================================================
       8. BUILD APPLICATION
       ================================================ */

    app.append(
        menuBar,
        findBar,
        editorContainer,
        statusBar,
        fileInput
    );

    container.appendChild(app);


    /* ================================================
       9. MENU CREATION
       ================================================ */

    const menuButtons = new Map();

    const menuPopups = new Map();


    Object.entries(menuDefinitions).forEach(([menuName, items]) => {

        const menu = document.createElement("div");

        menu.className = "notepad-menu";


        const menuButton = document.createElement("button");

        menuButton.className = "notepad-menu-button";

        menuButton.textContent = menuName;

        menuButton.type = "button";


        const popup = document.createElement("div");

        popup.className = "notepad-menu-popup is-hidden";


        items.forEach(item => {

            if (item.separator) {

                const separator = document.createElement("div");

                separator.className = "notepad-menu-separator";

                popup.appendChild(separator);

                return;

            }


            const menuItem = document.createElement("button");

            menuItem.className = "notepad-menu-item";

            menuItem.type = "button";

            menuItem.dataset.action = item.action;


            const label = document.createElement("span");

            label.className = "notepad-menu-label";

            label.textContent = item.label;


            const shortcut = document.createElement("span");

            shortcut.className = "notepad-menu-shortcut";

            shortcut.textContent = item.shortcut || "";


            if (item.checkable) {

                menuItem.classList.add("checkable");

                menuItem.dataset.checkable = "true";

                const checkmark = document.createElement("span");

                checkmark.className = "notepad-menu-check";

                menuItem.appendChild(checkmark);

                menuItem.append(label, shortcut);

            } else {

                menuItem.append(label, shortcut);

            }


            menuItem.addEventListener("click", () => {

                closeAllMenus();

                executeAction(item.action);

            });


            popup.appendChild(menuItem);

        });


        menuButton.addEventListener("click", event => {

            event.stopPropagation();

            toggleMenu(menuName);

        });


        menuButton.addEventListener("mouseenter", () => {

            if (activeMenu && activeMenu !== menuName) {

                openMenu(menuName);

            }

        });


        menu.append(
            menuButton,
            popup
        );

        menuBar.appendChild(menu);

        menuButtons.set(menuName, menuButton);

        menuPopups.set(menuName, popup);

    });


    /* ================================================
       10. MENU MANAGEMENT
       ================================================ */

    function closeAllMenus() {

        menuPopups.forEach(popup => {

            popup.classList.add("is-hidden");

        });

        menuButtons.forEach(button => {

            button.classList.remove("is-active");

        });

        activeMenu = null;

    }


    function openMenu(menuName) {

        closeAllMenus();

        const popup = menuPopups.get(menuName);

        const button = menuButtons.get(menuName);

        if (!popup || !button) return;


        popup.classList.remove("is-hidden");

        button.classList.add("is-active");

        activeMenu = menuName;

    }


    function toggleMenu(menuName) {

        if (activeMenu === menuName) {

            closeAllMenus();

        } else {

            openMenu(menuName);

        }

    }


    document.addEventListener("click", handleOutsideClick);


    function handleOutsideClick(event) {

        if (!app.contains(event.target)) {

            closeAllMenus();

        }

    }


    /* ================================================
       11. DOCUMENT STATE
       ================================================ */

    function updateTitle() {

        const prefix = isDirty ? "*" : "";

        api.setTitle(
            prefix + fileName + " - Notepad"
        );

    }


    function markDirty() {

        if (!isDirty) {

            isDirty = true;

            updateTitle();

        }

        statusLeft.textContent = "Modified";

    }


    function markSaved() {

        isDirty = false;

        updateTitle();

        statusLeft.textContent = "Saved";

    }


    function resetDocument() {

        textarea.value = "";

        fileName = "Untitled";

        isDirty = false;

        markSaved();

        updateStatistics();

        textarea.focus();

    }


    /* ================================================
       12. UNSAVED DOCUMENT CHECK
       ================================================ */

    function confirmDiscard() {

        if (!isDirty) return true;


        return window.confirm(
            "You have unsaved changes.\n\n" +
            "Do you want to discard them?"
        );

    }


    /* ================================================
       13. NEW DOCUMENT
       ================================================ */

    function newDocument() {

        if (!confirmDiscard()) return;

        resetDocument();

    }


    /* ================================================
       14. OPEN FILE
       ================================================ */

    function openFile() {

        if (!confirmDiscard()) return;

        fileInput.value = "";

        fileInput.click();

    }


    fileInput.addEventListener("change", async () => {

        const file = fileInput.files?.[0];

        if (!file) return;


        try {

            const text = await file.text();

            textarea.value = text;

            fileName = file.name;

            markSaved();

            updateStatistics();

            textarea.focus();

        }

        catch (error) {

            console.error("File open error:", error);

            alert("Unable to open this file.");

        }

    });


    /* ================================================
       15. SAVE FILE
       ================================================ */

    function saveFile() {

        const blob = new Blob(
            [textarea.value],
            {
                type: "text/plain;charset=utf-8"
            }
        );


        const url = URL.createObjectURL(blob);

        const downloadLink = document.createElement("a");


        downloadLink.href = url;

        downloadLink.download =
            fileName === "Untitled"
                ? "Untitled.txt"
                : fileName;


        document.body.appendChild(downloadLink);

        downloadLink.click();

        downloadLink.remove();


        setTimeout(() => {

            URL.revokeObjectURL(url);

        }, 1000);


        markSaved();

    }


    /* ================================================
       16. SAVE AS
       ================================================ */

    function saveAs() {

        const suggestedName =
            fileName === "Untitled"
                ? "Untitled.txt"
                : fileName;


        let newName = window.prompt(
            "Enter the file name:",
            suggestedName
        );


        if (newName === null) return;


        newName = newName.trim();


        if (!newName) {

            alert("Please enter a file name.");

            return;

        }


        // Prevent invalid filename characters

        newName = newName.replace(/[\\/:*?"<>|]/g, "_");


        if (!/\.[a-z0-9]+$/i.test(newName)) {

            newName += ".txt";

        }


        fileName = newName;

        saveFile();

    }


    /* ================================================
       17. EDIT FUNCTIONS
       ================================================ */

    function undo() {

        textarea.focus();

        document.execCommand("undo");

    }


    function redo() {

        textarea.focus();

        document.execCommand("redo");

    }


    async function copyText() {

        const selectedText = textarea.value.slice(
            textarea.selectionStart,
            textarea.selectionEnd
        );

        if (!selectedText) return;


        try {

            await navigator.clipboard.writeText(selectedText);

        }

        catch {

            textarea.focus();

            document.execCommand("copy");

        }

    }


    async function cutText() {

        const start = textarea.selectionStart;

        const end = textarea.selectionEnd;

        if (start === end) return;


        const selectedText = textarea.value.slice(start, end);


        try {

            await navigator.clipboard.writeText(selectedText);

            textarea.setRangeText("", start, end, "start");

            markDirty();

            updateStatistics();

        }

        catch {

            textarea.focus();

            document.execCommand("cut");

        }

    }


    async function pasteText() {

        try {

            const text = await navigator.clipboard.readText();

            textarea.setRangeText(
                text,
                textarea.selectionStart,
                textarea.selectionEnd,
                "end"
            );

            markDirty();

            updateStatistics();

            textarea.focus();

        }

        catch {

            alert(
                "Clipboard access is unavailable.\n" +
                "Please use Ctrl + V instead."
            );

        }

    }


    function deleteSelection() {

        const start = textarea.selectionStart;

        const end = textarea.selectionEnd;


        if (start === end) return;


        textarea.setRangeText(
            "",
            start,
            end,
            "start"
        );

        textarea.focus();

        markDirty();

        updateStatistics();

    }


    function selectAll() {

        textarea.focus();

        textarea.select();

    }


    function insertDateTime() {

        const now = new Date();

        const formatted = new Intl.DateTimeFormat(
            undefined,
            {
                dateStyle: "short",
                timeStyle: "short"
            }
        ).format(now);


        textarea.setRangeText(
            formatted,
            textarea.selectionStart,
            textarea.selectionEnd,
            "end"
        );


        markDirty();

        updateStatistics();

        textarea.focus();

    }


    /* ================================================
       18. FIND FUNCTION
       ================================================ */

    function openFind() {

        findBar.classList.remove("is-hidden");

        findInput.focus();

        findInput.select();

    }


    function closeFind() {

        findBar.classList.add("is-hidden");

        textarea.focus();

    }


    function findText(direction = 1) {

        const query = findInput.value;

        if (!query) return;


        const content = textarea.value;

        const start = direction > 0
            ? textarea.selectionEnd
            : Math.max(0, textarea.selectionStart - 1);


        let index;


        if (direction > 0) {

            index = content.toLowerCase().indexOf(
                query.toLowerCase(),
                start
            );


            // Wrap around

            if (index === -1) {

                index = content.toLowerCase().indexOf(
                    query.toLowerCase(),
                    0
                );

            }

        } else {

            index = content.toLowerCase().lastIndexOf(
                query.toLowerCase(),
                start
            );


            // Wrap around

            if (index === -1) {

                index = content.toLowerCase().lastIndexOf(
                    query.toLowerCase()
                );

            }

        }


        if (index === -1) {

            statusLeft.textContent = "Text not found";

            return;

        }


        textarea.focus();

        textarea.setSelectionRange(
            index,
            index + query.length
        );


        statusLeft.textContent = "Match found";

    }


    findNextButton.addEventListener("click", () => {

        findText(1);

    });


    findPreviousButton.addEventListener("click", () => {

        findText(-1);

    });


    findCloseButton.addEventListener("click", closeFind);


    findInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {

            event.preventDefault();

            findText(event.shiftKey ? -1 : 1);

        }

        if (event.key === "Escape") {

            closeFind();

        }

    });


    /* ================================================
       19. FORMAT OPTIONS
       ================================================ */

    function toggleWordWrap() {

        wordWrap = !wordWrap;


        textarea.wrap = wordWrap ? "soft" : "off";


        app.classList.toggle(
            "word-wrap-off",
            !wordWrap
        );


        updateMenuChecks();

    }


    function toggleStatusBar() {

        showStatusBar = !showStatusBar;


        statusBar.classList.toggle(
            "is-hidden",
            !showStatusBar
        );


        updateMenuChecks();

    }


    function updateMenuChecks() {

        const wordWrapItem =
            menuPopups.get("Format")
                .querySelector('[data-action="word-wrap"]');


        const statusBarItem =
            menuPopups.get("View")
                .querySelector('[data-action="status-bar"]');


        wordWrapItem.classList.toggle(
            "is-checked",
            wordWrap
        );


        statusBarItem.classList.toggle(
            "is-checked",
            showStatusBar
        );

    }


    /* ================================================
       20. ABOUT NOTEPAD
       ================================================ */

    function showAbout() {

        window.alert(
            "Notepad\n\n" +
            "Retro Desktop Edition\n\n" +
            "A simple text editor inspired by\n" +
            "Microsoft Windows XP.\n\n" +
            "Version 1.0"
        );

    }


    /* ================================================
       21. MENU ACTION HANDLER
       ================================================ */

    function executeAction(action) {

        switch (action) {

            /* FILE */

            case "new":

                newDocument();

                break;


            case "open":

                openFile();

                break;


            case "save":

                saveFile();

                break;


            case "save-as":

                saveAs();

                break;


            case "exit":

                requestClose();

                break;


            /* EDIT */

            case "undo":

                undo();

                break;


            case "redo":

                redo();

                break;


            case "cut":

                cutText();

                break;


            case "copy":

                copyText();

                break;


            case "paste":

                pasteText();

                break;


            case "delete":

                deleteSelection();

                break;


            case "find":

                openFind();

                break;


            case "find-next":

                findText(1);

                break;


            case "select-all":

                selectAll();

                break;


            case "time-date":

                insertDateTime();

                break;


            /* FORMAT */

            case "word-wrap":

                toggleWordWrap();

                break;


            /* VIEW */

            case "status-bar":

                toggleStatusBar();

                break;


            /* HELP */

            case "about":

                showAbout();

                break;

        }

    }


    /* ================================================
       22. STATUS INFORMATION
       ================================================ */

    function updateStatistics() {

        const cursorPosition = textarea.selectionStart;

        const textBeforeCursor = textarea.value.slice(
            0,
            cursorPosition
        );


        const lines = textBeforeCursor.split("\n");


        const currentLine = lines.length;

        const currentColumn =
            lines[lines.length - 1].length + 1;


        lineStatus.textContent =
            "Ln " + currentLine;


        columnStatus.textContent =
            "Col " + currentColumn;

    }


    textarea.addEventListener("input", () => {

        markDirty();

        updateStatistics();

    });


    textarea.addEventListener("keyup", updateStatistics);

    textarea.addEventListener("click", updateStatistics);

    textarea.addEventListener("select", updateStatistics);


    /* ================================================
       23. KEYBOARD SHORTCUTS
       ================================================ */

    function handleKeyboard(event) {

        const key = event.key.toLowerCase();

        const ctrl = event.ctrlKey || event.metaKey;


        // File shortcuts

        if (ctrl && key === "n") {

            event.preventDefault();

            newDocument();

        }

        else if (ctrl && key === "o") {

            event.preventDefault();

            openFile();

        }

        else if (ctrl && key === "s") {

            event.preventDefault();

            if (event.shiftKey) {

                saveAs();

            } else {

                saveFile();

            }

        }


        // Edit shortcuts

        else if (ctrl && key === "z") {

            event.preventDefault();

            undo();

        }

        else if (ctrl && key === "y") {

            event.preventDefault();

            redo();

        }

        else if (ctrl && key === "f") {

            event.preventDefault();

            openFind();

        }

        else if (ctrl && key === "a") {

            event.preventDefault();

            selectAll();

        }


        // Find next

        else if (key === "f3") {

            event.preventDefault();

            findText(event.shiftKey ? -1 : 1);

        }


        // Time and date

        else if (key === "f5") {

            event.preventDefault();

            insertDateTime();

        }

    }


    document.addEventListener(
        "keydown",
        handleKeyboard,
        true
    );


    /* ================================================
       24. CLOSE PROTECTION
       ================================================ */

    function requestClose() {

        if (!confirmDiscard()) return;

        api.close();

    }


    // Intercept the main window's X button

    const windowCloseButton =
        api.windowElement.querySelector(".close-button");


    function handleWindowClose(event) {

        if (isDirty) {

            const discard = window.confirm(
                "You have unsaved changes.\n\n" +
                "Close Notepad and discard them?"
            );


            if (!discard) {

                event.preventDefault();

                event.stopImmediatePropagation();

            }

        }

    }


    windowCloseButton?.addEventListener(
        "click",
        handleWindowClose,
        true
    );


    // Intercept Alt + F4

    function handleAltF4(event) {

        if (
            event.altKey &&
            event.key === "F4" &&
            isDirty
        ) {

            const discard = window.confirm(
                "You have unsaved changes.\n\n" +
                "Close Notepad and discard them?"
            );


            if (!discard) {

                event.preventDefault();

                event.stopImmediatePropagation();

            }

        }

    }


    document.addEventListener(
        "keydown",
        handleAltF4,
        true
    );


    /* ================================================
       25. INITIALIZATION
       ================================================ */

    updateTitle();

    updateStatistics();

    updateMenuChecks();

    textarea.focus();


    console.log("Notepad initialized.");


    /* ================================================
       26. CLEANUP
       ================================================ */

    return function cleanup() {

        document.removeEventListener(
            "click",
            handleOutsideClick
        );


        document.removeEventListener(
            "keydown",
            handleKeyboard,
            true
        );


        document.removeEventListener(
            "keydown",
            handleAltF4,
            true
        );


        windowCloseButton?.removeEventListener(
            "click",
            handleWindowClose,
            true
        );


        console.log("Notepad closed.");

    };

}
