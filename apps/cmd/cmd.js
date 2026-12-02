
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
COMMAND PROMPT - QUICK GUIDE
==============================================

HOW TO USE
1. Type a command in the input line after the > prompt.
2. Press ENTER to run it.
3. Commands are not case-sensitive.
4. Type HELP followed by a command for more details.

IMPORTANT
- This is a virtual command processor for Retro Desktop.
- Commands affect the virtual file system, not Windows itself.
- Put quotation marks around folder or file names containing spaces.
- Example: CD "My Documents"
- The simulated blue screen appears ONLY when you type BLUESCREEN or BSOD.

==============================================
BASIC COMMANDS
==============================================

HELP
Shows the command guide in the terminal.
Example: HELP

HELP [COMMAND]
Shows more detailed help for one command.
Examples: HELP DIR
          HELP BLUESCREEN

DIR [PATH]
Lists files and folders in the current folder or another path.
Examples: DIR
          DIR "C:\My Documents"

CD [PATH]
Changes the current folder. Without a path, shows the current folder.
Examples: CD "My Documents"
          CD ..
          CD \

PWD
Shows the full path of the current folder.
Example: PWD

CLS
Clears the terminal display. Does not delete files.
Example: CLS

VER
Shows the Retro Desktop version.

DATE
Shows today's date.

TIME
Shows the current time.

WHOAMI
Shows the current virtual username.

HOSTNAME
Shows the virtual computer name.

SYSTEMINFO
Shows basic information about the virtual computer.

==============================================
CREATE AND MANAGE FOLDERS / FILES
==============================================

MKDIR [FOLDER]
Creates a folder in the current folder. MD is an alias.
Example: MKDIR Projects

RMDIR [FOLDER]
Removes an empty folder. RD is an alias.
Example: RMDIR Projects

TREE [PATH]
Shows a folder tree.
Examples: TREE
          TREE "C:\My Documents"

TYPE [FILE]
Displays the text inside a file.
Example: TYPE "CMD Commands.txt"

ECHO [TEXT]
Displays text in the terminal.
Example: ECHO Hello world

ECHO [TEXT] > [FILE]
Creates a text file or replaces its text with the supplied text.
Example: ECHO Hello > note.txt

ECHO ON
Turns command echo on.

ECHO OFF
Turns command echo off.

REN [OLD] [NEW]
Renames a file or folder. RENAME is an alias.
Example: REN note.txt memo.txt

COPY [FILE] [DESTINATION FOLDER]
Copies a file to a folder.
Example: COPY memo.txt "C:\Downloads"

MOVE [ITEM] [DESTINATION FOLDER]
Moves a file or folder to another folder.
Example: MOVE memo.txt "C:\My Documents"

DEL [ITEM]
Moves a file or folder to the virtual Recycle Bin. ERASE is an alias.
Example: DEL memo.txt

==============================================
OPEN RETRO DESKTOP APPS
==============================================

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
APPEARANCE AND SPECIAL COMMANDS
==============================================

COLOR [COLOR]
Changes terminal text color.
Available colors: WHITE, GREEN, AMBER, CYAN, PURPLE.
Example: COLOR PURPLE

TITLE [TEXT]
Changes the Command Prompt window title.
Example: TITLE My Terminal

BLUESCREEN
Shows the simulated blue-screen effect.
This screen does not affect the real computer.
Example: BLUESCREEN

BSOD
Alias for BLUESCREEN.
Example: BSOD

RESTART
Clears the terminal and shows the CMD welcome message again.
This does not restart the real computer.

EXIT
Closes Command Prompt.

==============================================
PATH EXAMPLES
==============================================

C:\
C:\My Documents
C:\My Pictures
C:\My Music
C:\Downloads

Use quotes when a path contains spaces:
CD "My Documents"

==============================================
BEGINNER EXAMPLE
==============================================

1. DIR
   See the folders and files here.

2. MKDIR Projects
   Create a folder named Projects.

3. CD Projects
   Enter the new folder.

4. ECHO My first note > note.txt
   Create a text file.

5. DIR
   Check that note.txt exists.

6. TYPE note.txt
   Read the file.

7. CD ..
   Return to the previous folder.

==============================================
END OF GUIDE
==============================================
`;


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
    blueScreen.setAttribute("aria-hidden", "true");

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

        // This overlay is shown only when BLUESCREEN or BSOD is entered.
        blueScreen.classList.remove("is-hidden");
        blueScreen.setAttribute("aria-hidden", "false");

        blueScreen.tabIndex = 0;

        blueScreen.focus();

        statusLeft.textContent = "SIMULATED ERROR";

    }


    function hideBlueScreen() {

        if (blueScreen.classList.contains("is-hidden")) return;

        blueScreen.classList.add("is-hidden");
        blueScreen.setAttribute("aria-hidden", "true");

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


    function commandHelp(topic = "") {

        const help = {
            help: ["HELP [command]", "Shows the command guide. Add a command name for detailed instructions.", "Example: HELP DIR"],
            dir: ["DIR [path]", "Lists the files and folders in the current folder or the path you provide.", "Examples: DIR", '         DIR "C:\\My Documents"'],
            cd: ["CD [path]", "Changes the current folder. Without a path, it shows the current folder.", 'Examples: CD "My Documents"', "         CD ..", "         CD C drive root"],
            pwd: ["PWD", "Shows the full path of the current folder.", "Example: PWD"],
            cls: ["CLS", "Clears the terminal output. It does not delete files.", "Example: CLS"],
            echo: ["ECHO text", "Prints text. Use > to save text into a file in the current folder.", "Examples: ECHO Hello world", "         ECHO A note > note.txt", "         ECHO ON", "         ECHO OFF"],
            mkdir: ["MKDIR foldername", "Creates a new folder inside the current folder. MD is an alias.", "Example: MKDIR Projects"],
            rmdir: ["RMDIR foldername", "Removes an empty folder. RD is an alias.", "Example: RMDIR Projects"],
            tree: ["TREE [path]", "Shows folders and files as a tree.", "Examples: TREE", '         TREE "C:\\My Documents"'],
            type: ["TYPE filename", "Displays the text inside a file.", 'Example: TYPE "CMD Commands.txt"'],
            del: ["DEL filename", "Moves a file or folder to the virtual Recycle Bin. It does not permanently erase it.", "Example: DEL note.txt"],
            ren: ["REN oldname newname", "Renames a file or folder in the current virtual file system.", "Example: REN note.txt memo.txt"],
            copy: ["COPY file destination-folder", "Copies a file into another folder.", 'Example: COPY note.txt "C:\\Downloads"'],
            move: ["MOVE item destination-folder", "Moves a file or folder into another folder.", 'Example: MOVE note.txt "C:\\My Documents\\Projects"'],
            start: ["START application", "Opens another Retro Desktop application.", "Examples: START NOTEPAD", "         START PAINT", "         START MINESWEEPER", "         START EXPLORER", "         START MEDIA"],
            color: ["COLOR colorname", "Changes terminal text color. Available colors: WHITE, GREEN, AMBER, CYAN, PURPLE.", "Example: COLOR PURPLE"],
            title: ["TITLE windowname", "Changes the Command Prompt window title.", "Example: TITLE My Terminal"],
            bluescreen: ["BLUESCREEN", "Shows the simulated blue-screen effect. This command is the only way to open it.", "Alias: BSOD", "Example: BLUESCREEN"],
            bsod: ["BSOD", "Alias for BLUESCREEN. Shows the simulated blue-screen effect.", "Example: BSOD"],
            restart: ["RESTART", "Clears the terminal and shows the welcome message again. It does not restart your real computer.", "Example: RESTART"],
            exit: ["EXIT", "Closes the Command Prompt window.", "Example: EXIT"],
            ver: ["VER", "Shows the Retro Desktop version.", "Example: VER"],
            date: ["DATE", "Shows today's date.", "Example: DATE"],
            time: ["TIME", "Shows the current time.", "Example: TIME"],
            whoami: ["WHOAMI", "Shows the current virtual username.", "Example: WHOAMI"],
            hostname: ["HOSTNAME", "Shows the virtual computer name.", "Example: HOSTNAME"],
            systeminfo: ["SYSTEMINFO", "Shows basic information about this virtual computer.", "Example: SYSTEMINFO"]
        };

        const requestedKey = String(topic || "").trim().toLowerCase();
        const aliases = {
            ls: "dir",
            chdir: "cd",
            clear: "cls",
            md: "mkdir",
            rd: "rmdir",
            erase: "del",
            rename: "ren"
        };
        const key = aliases[requestedKey] || requestedKey;
        const detail = help[key];

        print("");
        print("RETRO DESKTOP - COMMAND PROMPT HELP", "cmd-highlight");
        print("==============================================");

        if (key) {
            if (!detail) {
                print("No detailed help found for: " + topic);
                print("Type HELP to see the command list.");
                print("");
                return;
            }

            detail.forEach(line => print(line));
            print("");
            return;
        }

        print("HOW TO USE");
        print("1. Type a command after the > prompt.");
        print("2. Press ENTER to run it.");
        print("3. Use HELP followed by a command for more details.");
        print("");
        print("MOST-USED COMMANDS");
        print("DIR                      Show files and folders");
        print('CD "folder name"         Enter a folder');
        print("CD ..                    Go up one folder");
        print("CD \\\\                    Go to C drive root");
        print("PWD                      Show current folder path");
        print("CLS                      Clear the screen");
        print("HELP DIR                 Show detailed help for DIR");
        print("");
        print("CREATE AND MANAGE FILES");
        print("MKDIR Projects           Create a folder named Projects");
        print("ECHO Hello > note.txt    Create note.txt containing Hello");
        print("TYPE note.txt            Read a text file");
        print("REN note.txt memo.txt    Rename a file");
        print('COPY memo.txt "C:\\Downloads"  Copy a file to Downloads');
        print("DEL memo.txt             Move an item to Recycle Bin");
        print("");
        print("OPEN APPS");
        print("START NOTEPAD");
        print("START PAINT");
        print("START MINESWEEPER");
        print("START EXPLORER");
        print("START MEDIA");
        print("");
        print("SPECIAL COMMANDS");
        print("BLUESCREEN or BSOD      Show the simulated blue screen");
        print("RESTART                 Show the CMD welcome message again");
        print("EXIT                    Close Command Prompt");
        print("");
        print("TIPS");
        print('- Put quotation marks around paths or names containing spaces.');
        print('  Example: CD "My Documents"');
        print("- Commands are not case-sensitive.");
        print("- These commands affect only the virtual Retro Desktop.");
        print("- The blue screen appears only when you enter BLUESCREEN or BSOD.");
        print("");
        print("Full guide: C:\\My Documents\\" + COMMAND_FILE);
        print('Read it with: TYPE "' + COMMAND_FILE + '"');
        print("==============================================");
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

                commandHelp(firstArg);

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

            // Prevent this same Enter event from bubbling to the app-level
            // key handler. Otherwise BLUESCREEN opens and is immediately
            // dismissed by the global "press any key to return" handler.
            event.stopPropagation();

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

        print("Type HELP to see the command guide.");

        print("Tip: Type HELP DIR or HELP BLUESCREEN for details.");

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
