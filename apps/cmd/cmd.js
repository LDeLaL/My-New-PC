
/* =====================================================
   RETRO DESKTOP - COMMAND PROMPT
   Windows XP Inspired CMD
   ===================================================== */

export function mountApp(container, api) {

    /* ================================================
       1. CONFIGURATION
       ================================================ */

    const STORAGE_KEY = "retro-desktop-filesystem-v1";

    const COMMAND_FILE = "CMD Commands.txt";

    const listeners = [];

    const commandHistory = [];

    let historyIndex = 0;

    let currentDirectoryId = "documents";

    let echoEnabled = true;

    let commandCount = 0;

    const COMPUTER_NAME = "RETRO-PC";

    const USER_NAME = "User";


    /* ================================================
       2. COMMAND REFERENCE FILE
       ================================================ */

    let commandHelpText = `RETRO DESKTOP
COMMAND PROMPT HELP
==============================================

SYSTEM COMMANDS
----------------------------------------------

HELP
Displays available commands and descriptions.

VER
Displays the system version.

DATE
Displays the current date.

TIME
Displays the current time.

CLS
Clears the terminal screen.

ECHO [TEXT]
Displays text on the screen.

ECHO ON
Enables command echo.

ECHO OFF
Disables command echo.

WHOAMI
Displays the current username.

HOSTNAME
Displays the computer name.

SYSTEMINFO
Displays information about this virtual system.

TITLE [TEXT]
Changes the CMD window title.

COLOR [COLOR]
Changes the terminal text color.

Available colors:
WHITE, GREEN, AMBER, CYAN, PURPLE

==============================================

FILE AND DIRECTORY COMMANDS
----------------------------------------------

DIR [PATH]
Lists files and folders.

CD [PATH]
Changes the current directory.

CD ..
Moves to the parent directory.

CD \\
Moves to the C drive root.

MKDIR [NAME]
Creates a new folder.

MD [NAME]
Alias for MKDIR.

RMDIR [NAME]
Removes an empty folder.

RD [NAME]
Alias for RMDIR.

TREE [PATH]
Displays a directory tree.

TYPE [FILE]
Displays the contents of a text file.

DEL [FILE]
Moves an item to the Recycle Bin.

ERASE [FILE]
Alias for DEL.

REN [OLD] [NEW]
Renames a file or folder.

COPY [FILE] [DESTINATION]
Copies a file to a folder.

MOVE [FILE] [DESTINATION]
Moves an item to another folder.

==============================================

APPLICATION COMMANDS
----------------------------------------------

START NOTEPAD
Opens Notepad.

START PAINT
Opens Paint.

START MINESWEEPER
Opens Minesweeper.

START EXPLORER
Opens My Computer.

START MEDIA
Opens Media Player.

START CMD
Opens another Command Prompt window.

==============================================

SPECIAL COMMANDS
----------------------------------------------

BLUESCREEN
Displays a simulated Windows XP style
blue screen inside this application.

BSOD
Alias for BLUESCREEN.

RESTART
Clears the terminal and displays the startup
message again.

EXIT
Closes Command Prompt.

==============================================

PATH EXAMPLES
----------------------------------------------

C:\\
C:\\My Documents
C:\\My Pictures
C:\\My Music
C:\\Downloads

Use quotation marks for paths containing spaces.

Example:
CD "My Documents"

==============================================

EXAMPLES
----------------------------------------------

DIR

CD "My Documents"

MKDIR Projects

CD Projects

ECHO Hello World

ECHO This is a test > Example.txt

TYPE Example.txt

REN Example.txt Hello.txt

COPY Hello.txt "C:\\Downloads"

TREE

==============================================

IMPORTANT
----------------------------------------------

This is a virtual command processor.

Commands affect only the Retro Desktop
virtual filesystem.

BLUESCREEN only displays a simulated screen.
It does not affect the real operating system.

==============================================
END OF DOCUMENT
==============================================`;


    /* ================================================
       3. HELPERS
       ================================================ */

    function formatDate(timestamp) {

        const date = new Date(timestamp || Date.now());

        if (!Number.isFinite(date.getTime())) {
            return "";
        }

        return new Intl.DateTimeFormat(undefined, {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        }).format(date);

    }


    function element(tag, className, text) {

        const el = document.createElement(tag);

        if (className) {
            el.className = className;
        }

        if (text !== undefined) {
            el.textContent = text;
        }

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


    function createId() {

        return crypto.randomUUID
            ? crypto.randomUUID()
            : "cmd-" + Date.now() + "-" +
              Math.random().toString(36).slice(2);

    }


    function saveFileSystem(fs) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(fs)
            );

            return true;

        } catch (error) {

            console.error("Filesystem save error:", error);

            print("ERROR: Unable to save virtual filesystem.");

            return false;

        }

    }


    /* ================================================
       4. DEFAULT FILESYSTEM
       ================================================ */

    function createDefaultFileSystem() {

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

                            children: []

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

            const data = localStorage.getItem(STORAGE_KEY);

            if (data) {

                const parsed = JSON.parse(data);

                if (
                    parsed &&
                    parsed.id === "root" &&
                    Array.isArray(parsed.children)
                ) {

                    return parsed;

                }

            }

        } catch (error) {

            console.warn("Could not read filesystem:", error);

        }


        return createDefaultFileSystem();

    }


    let fileSystem = loadFileSystem();


    /* ================================================
       5. FILESYSTEM SEARCH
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


    function getParent(id) {

        return findNode(id)?.parent || null;

    }


    function findNodeByName(name, current = fileSystem) {

        if (
            current.name.toLowerCase() ===
            name.toLowerCase()
        ) {

            return current;

        }

        for (const child of current.children || []) {

            const result = findNodeByName(name, child);

            if (result) return result;

        }

        return null;

    }


    /* ================================================
       6. INITIALIZE CMD HELP FILE
       ================================================ */

    function ensureHelpFile() {

        let documents =
            getNode("documents") ||
            findNodeByName("My Documents");


        if (!documents) {

            const drive = getNode("drive-c");

            if (!drive) return;

            documents = {

                id: "documents",

                name: "My Documents",

                type: "folder",

                modified: Date.now(),

                children: []

            };

            drive.children.push(documents);

        }


        let helpFile = documents.children.find(
            node => node.name === COMMAND_FILE
        );


        if (!helpFile) {

            helpFile = {

                id: createId(),

                name: COMMAND_FILE,

                type: "file",

                content: commandHelpText,

                modified: Date.now()

            };

            documents.children.push(helpFile);

        }

        else if (
            typeof helpFile.content !== "string" &&
            !helpFile.dataUrl
        ) {

            helpFile.content = commandHelpText;

            helpFile.modified = Date.now();

        }


        saveFileSystem(fileSystem);

    }


    ensureHelpFile();


    async function loadCommandReference() {

        try {

            const response = await fetch(
                new URL("./commands.txt", import.meta.url),
                { cache: "no-cache" }
            );

            if (!response.ok) {
                throw new Error("HTTP " + response.status);
            }

            const referenceText = await response.text();

            if (!referenceText.trim()) {
                throw new Error("The command reference file is empty.");
            }

            commandHelpText = referenceText.replace(/\r\n/g, "\n");

            const documents =
                getNode("documents") ||
                findNodeByName("My Documents");

            const helpFile = documents?.children?.find(
                node => node.name === COMMAND_FILE
            );

            if (helpFile && helpFile.content !== commandHelpText) {
                helpFile.content = commandHelpText;
                helpFile.modified = Date.now();
                saveChanges();
            }

        } catch (error) {

            // The embedded help text remains available if the TXT file cannot be loaded.
            console.warn(
                "Could not load CMD command reference file; using built-in help.",
                error
            );

        }

    }


    loadCommandReference();


    /* ================================================
       7. DIRECTORY PATHS
       ================================================ */

    function getDirectoryPath(id) {

        const result = findNode(id);

        if (!result) return "C:\\";


        const parts = [];

        let current = result.node;

        while (current && current.id !== "root") {

            if (current.id === "drive-c") break;

            if (current.type === "recycle") {

                parts.unshift("$Recycle.Bin");

            } else {

                parts.unshift(current.name);

            }

            current = getParent(current.id);

        }


        const path = parts.join("\\");

        return path
            ? "C:\\" + path
            : "C:\\";

    }


    function resolvePath(input) {

        if (!input || !input.trim()) {

            return getNode(currentDirectoryId);

        }


        let path = input.trim().replaceAll("/", "\\");

        let current = getNode(currentDirectoryId);


        const driveMatch = path.match(/^([a-z]):(?:\\)?(.*)$/i);


        if (driveMatch) {

            if (driveMatch[1].toLowerCase() !== "c") {

                return null;

            }

            current = getNode("drive-c");

            path = driveMatch[2];

        }

        else if (path.startsWith("\\")) {

            current = getNode("drive-c");

            path = path.replace(/^\\+/, "");

        }


        const parts = path.split("\\").filter(Boolean);


        for (let part of parts) {

            if (part === ".") continue;


            if (part === "..") {

                const parent = getParent(current.id);

                if (parent && parent.type !== "root") {

                    current = parent;

                }

                continue;

            }


            if (part.toLowerCase() === "my computer") {

                current = fileSystem;

                continue;

            }


            if (part.toLowerCase() === "c:") {

                current = getNode("drive-c");

                continue;

            }


            if (part.toLowerCase() === "$recycle.bin") {

                current = getNode("recycle-bin");

                continue;

            }


            const children = current.children || [];

            const next = children.find(
                node =>
                    node.name.toLowerCase() ===
                    part.toLowerCase()
            );


            if (!next) return null;

            current = next;

        }


        return current;

    }


    function isDirectory(node) {

        return node &&
            ["folder", "drive", "recycle"].includes(node.type);

    }


    function saveChanges() {

        if (saveFileSystem(fileSystem)) {

            return true;

        }

        return false;

    }


    /* ================================================
       8. MAIN APPLICATION
       ================================================ */

    const app = element("div", "cmd-app");


    /* ================================================
       9. TERMINAL HEADER
       ================================================ */

    const terminalHeader = element(
        "div",
        "cmd-terminal-header"
    );

    const terminalHeaderLeft = element(
        "div",
        "cmd-header-left"
    );

    const terminalIcon = element(
        "span",
        "cmd-terminal-icon",
        ">"
    );

    const terminalHeaderTitle = element(
        "span",
        "cmd-terminal-title",
        "RETRO COMMAND PROCESSOR"
    );

    terminalHeaderLeft.append(
        terminalIcon,
        terminalHeaderTitle
    );


    const terminalIndicator = element(
        "span",
        "cmd-terminal-indicator"
    );

    terminalHeader.append(
        terminalHeaderLeft,
        terminalIndicator
    );


    /* ================================================
       10. TERMINAL OUTPUT
       ================================================ */

    const terminal = element(
        "div",
        "cmd-terminal"
    );

    const output = element(
        "div",
        "cmd-output"
    );


    /* ================================================
       11. INPUT LINE
       ================================================ */

    const inputRow = element(
        "div",
        "cmd-input-row"
    );

    const promptLabel = element(
        "span",
        "cmd-prompt-label"
    );


    const commandInput = element(
        "input",
        "cmd-input"
    );

    commandInput.type = "text";

    commandInput.autocomplete = "off";

    commandInput.spellcheck = false;

    commandInput.autocapitalize = "off";

    commandInput.setAttribute(
        "aria-label",
        "Enter command"
    );


    inputRow.append(
        promptLabel,
        commandInput
    );


    terminal.append(
        output,
        inputRow
    );


    /* ================================================
       12. STATUS BAR
       ================================================ */

    const statusBar = element(
        "div",
        "cmd-statusbar"
    );

    const statusLeft = element(
        "span",
        "cmd-status-left",
        "READY"
    );

    const statusRight = element(
        "span",
        "cmd-status-right",
        "RETRO-PC"
    );

    statusBar.append(
        statusLeft,
        statusRight
    );


    /* ================================================
       13. BLUE SCREEN
       ================================================ */

    const blueScreen = element(
        "div",
        "cmd-bluescreen is-hidden"
    );

    const blueScreenContent = element(
        "div",
        "cmd-bluescreen-content"
    );


    const bsodTitle = element(
        "div",
        "cmd-bsod-title",
        "A problem has been detected."
    );


    const bsodText = element(
        "div",
        "cmd-bsod-text"
    );

    bsodText.textContent =
        "A simulated system error has occurred in Retro Desktop.\n\n" +
        "This screen is part of the virtual environment.\n" +
        "Your actual operating system is not affected.\n\n" +
        "Technical information:\n\n" +
        "*** STOP: 0x00000000 (0x00000000, 0x00000000)\n\n" +
        "RETRO_DESKTOP_SIMULATED_ERROR";


    const bsodFooter = element(
        "div",
        "cmd-bsod-footer",
        "Press any key or click to return to Command Prompt..."
    );


    const bsodButton = element(
        "button",
        "cmd-bsod-button",
        "RETURN"
    );


    blueScreenContent.append(
        bsodTitle,
        bsodText,
        bsodFooter,
        bsodButton
    );

    blueScreen.appendChild(blueScreenContent);


    /* ================================================
       14. BUILD APPLICATION
       ================================================ */

    app.append(
        terminalHeader,
        terminal,
        statusBar,
        blueScreen
    );

    container.appendChild(app);


    /* ================================================
       15. OUTPUT FUNCTIONS
       ================================================ */

    function print(text = "", className = "") {

        const lines = String(text).split("\n");

        lines.forEach(line => {

            const row = element(
                "div",
                "cmd-output-line " + className,
                line || "\u00a0"
            );

            output.appendChild(row);

        });


        // Keep the terminal responsive.

        while (output.children.length > 800) {

            output.firstElementChild.remove();

        }


        output.scrollTop = output.scrollHeight;

    }


    function printCommand(command) {

        const row = element(
            "div",
            "cmd-command-line"
        );


        const prompt = element(
            "span",
            "cmd-command-prompt",
            getPrompt()
        );


        const text = element(
            "span",
            "cmd-command-text",
            command
        );


        row.append(prompt, text);

        output.appendChild(row);

        output.scrollTop = output.scrollHeight;

    }


    function clearScreen() {

        output.replaceChildren();

    }


    /* ================================================
       16. PROMPT
       ================================================ */

    function getPrompt() {

        return getDirectoryPath(currentDirectoryId) + ">";

    }


    function updatePrompt() {

        promptLabel.textContent = getPrompt();

    }


    /* ================================================
       17. TERMINAL COLORS
       ================================================ */

    const terminalColors = {

        white: "#e5e5e5",

        green: "#40df73",

        amber: "#ffbd59",

        cyan: "#56d9e9",

        purple: "#c88bff"

    };


    function changeColor(color) {

        const selected = terminalColors[color.toLowerCase()];

        if (!selected) {

            print("Invalid color. Available: WHITE, GREEN, AMBER, CYAN, PURPLE");

            return;

        }


        app.style.setProperty(
            "--cmd-text-color",
            selected
        );


        print("Text color changed to " + color.toUpperCase());

    }


    /* ================================================
       18. COMMAND PARSER
       ================================================ */

    function parseCommand(line) {

        const tokens = [];

        const regex = /"([^"]*)"|'([^']*)'|(\S+)/g;

        let match;


        while ((match = regex.exec(line)) !== null) {

            tokens.push(
                match[1] !== undefined
                    ? match[1]
                    : match[2] !== undefined
                        ? match[2]
                        : match[3]
            );

        }


        return tokens;

    }


    /* ================================================
       19. COMMAND ARGUMENT HELPERS
       ================================================ */

    function getArguments(tokens) {

        return tokens.slice(1);

    }


    function getRawArguments(line) {

        const match = line.match(/^\S+\s*([\s\S]*)$/);

        return match ? match[1] : "";

    }


    function requireDirectory(node) {

        if (!node || !isDirectory(node)) {

            print("ERROR: The specified directory does not exist.");

            return false;

        }

        return true;

    }


    function requireFile(node) {

        if (!node || node.type !== "file") {

            print("ERROR: The specified file does not exist.");

            return false;

        }

        return true;

    }


    /* ================================================
       20. DIRECTORY LISTING
       ================================================ */

    function commandDir(path) {

        const target = path
            ? resolvePath(path)
            : getNode(currentDirectoryId);


        if (!requireDirectory(target)) return;


        const children = [...(target.children || [])].sort((a, b) => {

            if (a.type === "file" && b.type !== "file") return 1;

            if (a.type !== "file" && b.type === "file") return -1;

            return a.name.localeCompare(
                b.name,
                undefined,
                { sensitivity: "base" }
            );

        });


        print("");

        print(" Directory of " + getDirectoryPath(target.id));

        print("");


        let fileCount = 0;

        let folderCount = 0;

        let totalBytes = 0;


        if (children.length === 0) {

            print("    <EMPTY>");

        }


        children.forEach(node => {

            const type = isDirectory(node)
                ? "<DIR> "
                : "      ";

            const size = isDirectory(node)
                ? ""
                : String(
                    new Blob([node.content || ""]).size
                ).padStart(12, " ");


            print(
                formatDate(node.modified).padEnd(22, " ") +
                type +
                size +
                "  " +
                node.name
            );


            if (isDirectory(node)) {

                folderCount++;

            } else {

                fileCount++;

                totalBytes += new Blob(
                    [node.content || ""]
                ).size;

            }

        });


        print("");

        print(
            fileCount + " File(s)    " +
            totalBytes + " bytes"
        );

        print(
            folderCount + " Dir(s)"
        );

        print("");

    }


    /* ================================================
       21. CHANGE DIRECTORY
       ================================================ */

    function commandCd(path) {

        if (!path) {

            print(getDirectoryPath(currentDirectoryId));

            return;

        }


        const target = resolvePath(path);


        if (!requireDirectory(target)) return;


        currentDirectoryId = target.id;

        updatePrompt();

        print("Current directory: " + getDirectoryPath(target.id));

    }


    /* ================================================
       22. CREATE DIRECTORY
       ================================================ */

    function commandMkdir(name) {

        if (!name) {

            print("Usage: mkdir <folder name>");

            return;

        }


        const parent = getNode(currentDirectoryId);

        if (!requireDirectory(parent)) return;


        if (parent.children.some(
            node => node.name.toLowerCase() === name.toLowerCase()
        )) {

            print("ERROR: A folder or file with this name already exists.");

            return;

        }


        parent.children.push({

            id: createId(),

            name: name,

            type: "folder",

            modified: Date.now(),

            children: []

        });


        if (saveChanges()) {

            print("Directory created: " + name);

        }

    }


    /* ================================================
       23. REMOVE EMPTY DIRECTORY
       ================================================ */

    function commandRmdir(path) {

        if (!path) {

            print("Usage: rmdir <folder name>");

            return;

        }


        const target = resolvePath(path);

        if (!requireDirectory(target)) return;


        if (target.id === "root" || target.type === "drive") {

            print("ERROR: This directory cannot be removed.");

            return;

        }


        if ((target.children || []).length > 0) {

            print("ERROR: Directory is not empty.");

            print("Remove its contents first.");

            return;

        }


        const parent = getParent(target.id);

        if (!parent) return;


        parent.children.splice(
            parent.children.indexOf(target),
            1
        );


        if (saveChanges()) {

            print("Directory removed: " + target.name);

            if (currentDirectoryId === target.id) {

                currentDirectoryId = parent.id;

                updatePrompt();

            }

        }

    }


    /* ================================================
       24. READ TEXT FILE
       ================================================ */

    function commandType(path) {

        if (!path) {

            print("Usage: type <file name>");

            return;

        }


        const target = resolvePath(path);

        if (!requireFile(target)) return;


        if (typeof target.content !== "string") {

            print("ERROR: This file is binary or cannot be displayed.");

            return;

        }


        print("");

        print("----- " + target.name + " -----");

        print(target.content);

        print("----- END OF FILE -----");

        print("");

    }


    /* ================================================
       25. MOVE TO RECYCLE BIN
       ================================================ */

    function commandDelete(path) {

        if (!path) {

            print("Usage: del <file or folder>");

            return;

        }


        const target = resolvePath(path);

        if (!target) {

            print("ERROR: File or directory not found.");

            return;

        }


        if (
            target.id === "root" ||
            target.type === "drive" ||
            target.type === "recycle"
        ) {

            print("ERROR: This item cannot be deleted.");

            return;

        }


        const parent = getParent(target.id);

        const recycleBin = getNode("recycle-bin");

        if (!parent || !recycleBin) return;


        if (target.id === currentDirectoryId) {

            print("ERROR: You cannot delete the active directory.");

            return;

        }


        parent.children.splice(
            parent.children.indexOf(target),
            1
        );


        target.originalParentId = parent.id;

        recycleBin.children.push(target);


        if (saveChanges()) {

            print("Moved to Recycle Bin: " + target.name);

        }

    }


    /* ================================================
       26. RENAME
       ================================================ */

    function commandRename(oldName, newName) {

        if (!oldName || !newName) {

            print("Usage: ren <old name> <new name>");

            return;

        }


        const target = resolvePath(oldName);

        if (!target || target.id === "root") {

            print("ERROR: Item not found.");

            return;

        }


        const parent = getParent(target.id);

        if (!parent) return;


        if (parent.children.some(
            node =>
                node.id !== target.id &&
                node.name.toLowerCase() === newName.toLowerCase()
        )) {

            print("ERROR: An item with that name already exists.");

            return;

        }


        const old = target.name;

        target.name = newName;

        target.modified = Date.now();


        if (saveChanges()) {

            print(old + " renamed to " + newName);

        }

    }


    /* ================================================
       27. COPY FILE
       ================================================ */

    function commandCopy(sourcePath, destinationPath) {

        if (!sourcePath || !destinationPath) {

            print("Usage: copy <file> <destination folder>");

            return;

        }


        const source = resolvePath(sourcePath);

        const destination = resolvePath(destinationPath);


        if (!requireFile(source)) return;

        if (!requireDirectory(destination)) return;


        if (destination.children.some(
            node => node.name.toLowerCase() === source.name.toLowerCase()
        )) {

            print("ERROR: The destination already contains an item with this name.");

            return;

        }


        const copy = JSON.parse(JSON.stringify(source));

        copy.id = createId();

        copy.modified = Date.now();


        destination.children.push(copy);


        if (saveChanges()) {

            print("Copied: " + source.name);

        }

    }


    /* ================================================
       28. MOVE FILE / FOLDER
       ================================================ */

    function commandMove(sourcePath, destinationPath) {

        if (!sourcePath || !destinationPath) {

            print("Usage: move <item> <destination folder>");

            return;

        }


        const source = resolvePath(sourcePath);

        const destination = resolvePath(destinationPath);


        if (!source || source.id === "root" || source.type === "drive") {

            print("ERROR: Source item not found or cannot be moved.");

            return;

        }


        if (!requireDirectory(destination)) return;


        if (source.id === currentDirectoryId) {

            print("ERROR: Cannot move the active directory.");

            return;

        }


        let parent = destination;

        while (parent) {

            if (parent.id === source.id) {

                print("ERROR: Cannot move a folder into itself.");

                return;

            }

            parent = getParent(parent.id);

        }


        const oldParent = getParent(source.id);

        if (!oldParent) return;


        if (destination.children.some(
            node => node.name.toLowerCase() === source.name.toLowerCase()
        )) {

            print("ERROR: Destination already contains an item with this name.");

            return;

        }


        oldParent.children.splice(
            oldParent.children.indexOf(source),
            1
        );


        destination.children.push(source);

        source.modified = Date.now();


        if (saveChanges()) {

            print("Moved: " + source.name);

        }

    }


    /* ================================================
       29. DIRECTORY TREE
       ================================================ */

    function commandTree(path) {

        const target = path
            ? resolvePath(path)
            : getNode(currentDirectoryId);


        if (!requireDirectory(target)) return;


        print("");

        print(
            "Directory PATH listing for " +
            getDirectoryPath(target.id)
        );

        print("");


        let count = 0;


        function walk(node, prefix = "", depth = 0) {

            if (depth > 8 || count > 250) return;


            const children = [...(node.children || [])].sort(
                (a, b) => {

                    if (a.type === "file" && b.type !== "file") return 1;

                    if (a.type !== "file" && b.type === "file") return -1;

                    return a.name.localeCompare(b.name);

                }
            );


            children.forEach((child, index) => {

                count++;

                const last = index === children.length - 1;

                const connector = last ? "└── " : "├── ";

                print(
                    prefix + connector +
                    (isDirectory(child) ? "📁 " : "") +
                    child.name
                );


                if (isDirectory(child)) {

                    walk(
                        child,
                        prefix + (last ? "    " : "│   "),
                        depth + 1
                    );

                }

            });

        }


        print(target.name);

        walk(target);

        if (count > 250) {

            print("... Tree truncated.");

        }

        print("");

    }


    /* ================================================
       30. ECHO AND TEXT FILE CREATION
       ================================================ */

    function commandEcho(raw) {

        if (!raw) {

            print("");

            return;

        }


        if (raw.toLowerCase() === "on") {

            echoEnabled = true;

            print("ECHO is on.");

            return;

        }


        if (raw.toLowerCase() === "off") {

            echoEnabled = false;

            print("ECHO is off.");

            return;

        }


        const redirectMatch = raw.match(
            /^([\s\S]*?)\s*>\s*(?:"([^"]+)"|'([^']+)'|(.+))$/
        );


        if (redirectMatch) {

            const text = redirectMatch[1].trim();

            const name = (
                redirectMatch[2] ||
                redirectMatch[3] ||
                redirectMatch[4] ||
                ""
            ).trim();


            if (!name) {

                print("ERROR: A file name is required.");

                return;

            }


            const parent = getNode(currentDirectoryId);

            const existing = parent.children.find(
                node =>
                    node.name.toLowerCase() === name.toLowerCase()
            );


            if (existing && existing.type !== "file") {

                print("ERROR: A folder with that name already exists.");

                return;

            }


            if (existing) {

                existing.content = text;

                existing.modified = Date.now();

            } else {

                parent.children.push({

                    id: createId(),

                    name: name,

                    type: "file",

                    content: text,

                    modified: Date.now()

                });

            }


            if (saveChanges()) {

                print("File written: " + name);

            }

            return;

        }


        print(raw);

    }


    /* ================================================
       31. APPLICATION LAUNCHER
       ================================================ */

    function commandStart(appName) {

        if (!appName) {

            print("Usage: start <application>");

            return;

        }


        const name = appName.toLowerCase();

        const aliases = {

            notepad: "notepad",

            paint: "paint",

            mspaint: "paint",

            minesweeper: "minesweeper",

            explorer: "my-computer",

            mycomputer: "my-computer",

            computer: "my-computer",

            media: "media-player",

            mediaplayer: "media-player",

            wmplayer: "media-player",

            cmd: "cmd",

            terminal: "cmd"

        };


        const appId = aliases[name];


        if (!appId) {

            print("ERROR: Application not found.");

            print("Try: NOTEPAD, PAINT, MINESWEEPER, EXPLORER, MEDIA, CMD");

            return;

        }


        print("Starting " + appName + "...");

        api.openApp(appId);

    }


    /* ================================================
       32. BLUE SCREEN SIMULATION
       ================================================ */

    function showBlueScreen() {

        blueScreen.classList.remove("is-hidden");

        blueScreen.tabIndex = 0;

        blueScreen.focus();

        statusLeft.textContent = "SIMULATED ERROR";

    }


    function hideBlueScreen() {

        if (blueScreen.classList.contains("is-hidden")) return;

        blueScreen.classList.add("is-hidden");

        statusLeft.textContent = "READY";

        commandInput.focus();

        print("");

        print("Retro Desktop virtual session resumed.");

        print("");

    }


    listen(bsodButton, "click", hideBlueScreen);

    listen(blueScreen, "click", hideBlueScreen);


    /* ================================================
       33. SPECIAL COMMANDS
       ================================================ */

    function commandSystemInfo() {

        const drive = getNode("drive-c");

        const documents = getNode("documents");


        print("");

        print("HOST NAME: " + COMPUTER_NAME);

        print("USER NAME: " + USER_NAME);

        print("OPERATING SYSTEM: Retro Desktop");

        print("VERSION: 1.0");

        print("SYSTEM TYPE: Virtual Browser Environment");

        print("CURRENT DIRECTORY: " + getDirectoryPath(currentDirectoryId));

        print("LOCAL DISK: C:");

        print(
            "DOCUMENTS: " +
            (documents?.children?.length || 0) +
            " items"
        );

        print(
            "SYSTEM FOLDERS: " +
            (drive?.children?.length || 0)
        );

        print("COMMANDS EXECUTED: " + commandCount);

        print("");

    }


    function commandHelp() {

        print("");

        print("RETRO DESKTOP COMMAND PROMPT");

        print("-------------------------------------------");

        print("Available commands:");

        print(
            "HELP, DIR, CD, CLS, VER, DATE, TIME, ECHO"
        );

        print(
            "MKDIR, RMDIR, TYPE, DEL, REN, COPY, MOVE"
        );

        print(
            "TREE, START, COLOR, TITLE, WHOAMI, HOSTNAME"
        );

        print(
            "SYSTEMINFO, BLUESCREEN, RESTART, EXIT"
        );

        print("-------------------------------------------");

        print("Full command reference:");

        print("C:\\My Documents\\" + COMMAND_FILE);

        print("");

        print(
            'Open it in My Computer or enter: TYPE "' +
            COMMAND_FILE +
            '"'
        );

        print("");

    }


    /* ================================================
       34. MAIN COMMAND EXECUTOR
       ================================================ */

    function executeCommand(line) {

        const trimmed = line.trim();

        if (!trimmed) return;


        commandCount++;


        const tokens = parseCommand(trimmed);

        const command = tokens[0].toLowerCase();

        const args = getArguments(tokens);

        const firstArg = args[0];

        const secondArg = args[1];


        switch (command) {

            /* SYSTEM */

            case "help":

            case "/?":

                commandHelp();

                break;


            case "cls":

            case "clear":

                clearScreen();

                break;


            case "ver":

                print("");

                print("Retro Desktop [Version 1.0]");

                print("Windows XP Inspired Virtual Environment");

                print("");

                break;


            case "date":

                print(
                    new Intl.DateTimeFormat(undefined, {
                        dateStyle: "full"
                    }).format(new Date())
                );

                break;


            case "time":

                print(
                    new Intl.DateTimeFormat(undefined, {
                        timeStyle: "medium"
                    }).format(new Date())
                );

                break;


            case "echo":

                commandEcho(getRawArguments(trimmed));

                break;


            case "whoami":

                print(USER_NAME);

                break;


            case "hostname":

                print(COMPUTER_NAME);

                break;


            case "systeminfo":

                commandSystemInfo();

                break;


            case "title":

                if (!firstArg) {

                    print("Usage: title <window name>");

                    break;

                }

                api.setTitle(args.join(" ") + " - Command Prompt");

                print("Window title changed.");

                break;


            case "color":

                if (!firstArg) {

                    print("Available colors:");

                    print("WHITE GREEN AMBER CYAN PURPLE");

                } else {

                    changeColor(firstArg);

                }

                break;


            /* DIRECTORIES */

            case "dir":

            case "ls":

                commandDir(firstArg);

                break;


            case "cd":

            case "chdir":

                commandCd(firstArg);

                break;


            case "pwd":

                print(getDirectoryPath(currentDirectoryId));

                break;


            case "mkdir":

            case "md":

                commandMkdir(args.join(" "));

                break;


            case "rmdir":

            case "rd":

                commandRmdir(args.join(" "));

                break;


            case "tree":

                commandTree(firstArg);

                break;


            /* FILES */

            case "type":

                commandType(args.join(" "));

                break;


            case "del":

            case "erase":

                commandDelete(args.join(" "));

                break;


            case "ren":

            case "rename":

                commandRename(firstArg, args.slice(1).join(" "));

                break;


            case "copy":

                commandCopy(
                    firstArg,
                    args.slice(1).join(" ")
                );

                break;


            case "move":

                commandMove(
                    firstArg,
                    args.slice(1).join(" ")
                );

                break;


            /* APPLICATIONS */

            case "start":

                commandStart(args.join(" "));

                break;


            /* SPECIAL */

            case "bluescreen":

            case "bsod":

                showBlueScreen();

                break;


            case "restart":

                clearScreen();

                showWelcome();

                break;


            case "exit":

                api.close();

                break;


            default:

                print(
                    "'" + tokens[0] +
                    "' is not recognized as an internal or external command."
                );

                print(
                    "Type HELP to see available commands."
                );

                break;

        }

        updatePrompt();

    }


    /* ================================================
       35. COMMAND INPUT
       ================================================ */

    function submitCommand() {

        const command = commandInput.value;

        commandInput.value = "";


        if (!command.trim()) return;


        printCommand(command);


        commandHistory.push(command);

        historyIndex = commandHistory.length;


        try {

            executeCommand(command);

        } catch (error) {

            console.error("Command execution error:", error);

            print("ERROR: The command could not be completed.");

            if (error instanceof Error && error.message) {
                print(error.message);
            }

            updatePrompt();

        }


        terminal.scrollTop = terminal.scrollHeight;

        commandInput.focus();

    }


    listen(commandInput, "keydown", event => {

        if (event.key === "Enter") {

            event.preventDefault();

            submitCommand();

        }


        else if (event.key === "ArrowUp") {

            event.preventDefault();

            if (historyIndex > 0) {

                historyIndex--;

                commandInput.value =
                    commandHistory[historyIndex];

            }

        }


        else if (event.key === "ArrowDown") {

            event.preventDefault();

            if (historyIndex < commandHistory.length - 1) {

                historyIndex++;

                commandInput.value =
                    commandHistory[historyIndex];

            } else {

                historyIndex = commandHistory.length;

                commandInput.value = "";

            }

        }

    });


    /* ================================================
       36. GLOBAL TERMINAL INTERACTION
       ================================================ */

    listen(terminal, "click", event => {

        if (!event.target.closest("input")) {

            commandInput.focus();

        }

    });


    listen(app, "keydown", event => {

        if (
            !blueScreen.classList.contains("is-hidden") &&
            event.target !== bsodButton
        ) {

            event.preventDefault();

            hideBlueScreen();

        }

    });


    /* ================================================
       37. WELCOME SCREEN
       ================================================ */

    function showWelcome() {

        print("Microsoft Windows XP [Version 5.1.2600]", "cmd-system-text");

        print("(C) Copyright Microsoft Corp.", "cmd-system-text");

        print("");

        print("RETRO DESKTOP COMMAND PROMPT", "cmd-highlight");

        print("Virtual Environment - Version 1.0");

        print("");

        print("Type HELP to see a list of available commands.");

        print("");

    }


    /* ================================================
       38. INITIALIZATION
       ================================================ */

    updatePrompt();

    showWelcome();

    api.setTitle("Command Prompt");

    commandInput.focus();

    console.log("Command Prompt initialized.");


    /* ================================================
       39. CLEANUP
       ================================================ */

    return function cleanup() {

        listeners.forEach(remove => remove());

        console.log("Command Prompt closed.");

    };

}
