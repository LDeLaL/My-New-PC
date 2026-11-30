
/* =====================================================
   RETRO DESKTOP - PAINT
   Windows XP Inspired Microsoft Paint
   ===================================================== */

export function mountApp(container, api) {

    /* ================================================
       1. APPLICATION STATE
       ================================================ */

    const state = {
        tool: "pencil",
        color: "#000000",
        background: "#ffffff",
        brushSize: 3,
        filled: false,
        drawing: false,
        startX: 0,
        startY: 0,
        lastX: 0,
        lastY: 0,
        history: [],
        historyIndex: -1,
        maxHistory: 30
    };


    /* ================================================
       2. MAIN ELEMENT
       ================================================ */

    const app = document.createElement("div");
    app.className = "paint-app";


    /* ================================================
       3. MENU BAR
       ================================================ */

    const menuBar = document.createElement("div");
    menuBar.className = "paint-menubar";

    const menus = {
        File: [
            ["New", "new"],
            ["Open...", "open"],
            ["Save", "save"],
            ["Save As...", "save-as"],
            ["", "separator"],
            ["Exit", "exit"]
        ],
        Edit: [
            ["Undo", "undo"],
            ["Redo", "redo"],
            ["", "separator"],
            ["Clear Image", "clear"]
        ],
        Image: [
            ["Flip Horizontal", "flip"],
            ["Rotate 90°", "rotate"],
            ["Resize Canvas", "resize"]
        ],
        Colors: [
            ["Edit Colors...", "color-dialog"]
        ],
        Help: [
            ["About Paint", "about"]
        ]
    };

    const menuPopups = new Map();
    const menuButtons = new Map();

    Object.entries(menus).forEach(([name, items]) => {

        const wrapper = document.createElement("div");
        wrapper.className = "paint-menu";

        const button = document.createElement("button");
        button.className = "paint-menu-button";
        button.textContent = name;

        const popup = document.createElement("div");
        popup.className = "paint-menu-popup is-hidden";

        items.forEach(([label, action]) => {

            if (action === "separator") {
                const separator = document.createElement("div");
                separator.className = "paint-menu-separator";
                popup.appendChild(separator);
                return;
            }

            const item = document.createElement("button");
            item.className = "paint-menu-item";
            item.textContent = label;

            item.addEventListener("click", () => {
                closeMenus();
                executeAction(action);
            });

            popup.appendChild(item);
        });

        button.addEventListener("click", event => {
            event.stopPropagation();

            if (popup.classList.contains("is-hidden")) {
                closeMenus();
                popup.classList.remove("is-hidden");
                button.classList.add("is-active");
            } else {
                closeMenus();
            }
        });

        wrapper.append(button, popup);
        menuBar.appendChild(wrapper);

        menuPopups.set(name, popup);
        menuButtons.set(name, button);
    });


    function closeMenus() {
        menuPopups.forEach(popup =>
            popup.classList.add("is-hidden")
        );

        menuButtons.forEach(button =>
            button.classList.remove("is-active")
        );
    }


    /* ================================================
       4. TOOLBAR
       ================================================ */

    const toolbar = document.createElement("div");
    toolbar.className = "paint-toolbar";

    const tools = [
        ["pencil", "✎", "Pencil"],
        ["eraser", "▰", "Eraser"],
        ["line", "╱", "Line"],
        ["rectangle", "□", "Rectangle"],
        ["ellipse", "○", "Ellipse"],
        ["picker", "◉", "Color Picker"]
    ];

    const toolButtons = new Map();

    tools.forEach(([id, symbol, title]) => {

        const button = document.createElement("button");

        button.className = "paint-tool-button";
        button.title = title;
        button.textContent = symbol;
        button.dataset.tool = id;

        button.addEventListener("click", () => {
            selectTool(id);
        });

        toolbar.appendChild(button);
        toolButtons.set(id, button);
    });


    function selectTool(tool) {

        state.tool = tool;

        toolButtons.forEach((button, id) => {
            button.classList.toggle("active", id === tool);
        });

        canvas.style.cursor =
            tool === "picker" ? "crosshair" : "crosshair";

    }


    /* ================================================
       5. OPTIONS PANEL
       ================================================ */

    const options = document.createElement("div");
    options.className = "paint-options";

    const brushLabel = document.createElement("label");
    brushLabel.textContent = "Size:";

    const brushSize = document.createElement("input");
    brushSize.type = "range";
    brushSize.min = "1";
    brushSize.max = "50";
    brushSize.value = state.brushSize;

    const brushValue = document.createElement("span");
    brushValue.textContent = state.brushSize + " px";

    brushSize.addEventListener("input", () => {
        state.brushSize = Number(brushSize.value);
        brushValue.textContent = state.brushSize + " px";
    });

    const fillButton = document.createElement("button");
    fillButton.className = "paint-fill-button";
    fillButton.textContent = "Outline";

    fillButton.addEventListener("click", () => {
        state.filled = !state.filled;
        fillButton.textContent =
            state.filled ? "Filled" : "Outline";

        fillButton.classList.toggle("active", state.filled);
    });

    options.append(
        brushLabel,
        brushSize,
        brushValue,
        fillButton
    );


    /* ================================================
       6. CANVAS WORKSPACE
       ================================================ */

    const workspace = document.createElement("div");
    workspace.className = "paint-workspace";

    const canvasWrapper = document.createElement("div");
    canvasWrapper.className = "paint-canvas-wrapper";

    const canvas = document.createElement("canvas");

    canvas.className = "paint-canvas";
    canvas.width = 1000;
    canvas.height = 650;

    const ctx = canvas.getContext("2d", {
        willReadFrequently: true
    });

    canvasWrapper.appendChild(canvas);
    workspace.appendChild(canvasWrapper);


    /* ================================================
       7. CANVAS INITIALIZATION
       ================================================ */

    function clearCanvas() {
        ctx.save();

        ctx.setTransform(1, 0, 0, 1, 0, 0);

        ctx.fillStyle = state.background;

        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.restore();
    }

    clearCanvas();


    /* ================================================
       8. COLOR PALETTE
       ================================================ */

    const colorPanel = document.createElement("div");
    colorPanel.className = "paint-color-panel";

    const colors = [
        "#000000", "#ffffff", "#808080", "#c0c0c0",
        "#800000", "#ff0000", "#808000", "#ffff00",
        "#008000", "#00ff00", "#008080", "#00ffff",
        "#000080", "#0000ff", "#800080", "#ff00ff",
        "#804000", "#ff8040", "#804080", "#ff80c0",
        "#404040", "#8080ff", "#80ffff", "#80ff80",
        "#c08000", "#ffc000", "#4080c0", "#c0c0ff"
    ];

    const colorGrid = document.createElement("div");
    colorGrid.className = "paint-color-grid";

    const foreground = document.createElement("div");
    foreground.className = "paint-foreground";
    foreground.style.background = state.color;

    const colorPreview = document.createElement("div");
    colorPreview.className = "paint-color-preview";

    const colorInput = document.createElement("input");
    colorInput.type = "color";
    colorInput.value = state.color;
    colorInput.title = "Custom Color";

    colorInput.addEventListener("input", () => {
        setColor(colorInput.value);
    });

    colors.forEach(color => {

        const swatch = document.createElement("button");

        swatch.className = "paint-color-swatch";
        swatch.style.background = color;
        swatch.title = color;

        swatch.addEventListener("click", () => {
            setColor(color);
        });

        colorGrid.appendChild(swatch);
    });

    colorPreview.append(foreground, colorInput);

    const colorLabel = document.createElement("span");
    colorLabel.className = "paint-color-label";
    colorLabel.textContent = "Colors";

    colorPanel.append(
        colorPreview,
        colorGrid,
        colorLabel
    );


    function setColor(color) {
        state.color = color;
        foreground.style.background = color;
        colorInput.value = color;
    }


    /* ================================================
       9. STATUS BAR
       ================================================ */

    const statusBar = document.createElement("div");
    statusBar.className = "paint-statusbar";

    const statusText = document.createElement("span");
    statusText.textContent = "Ready";

    const canvasInfo = document.createElement("span");
    canvasInfo.textContent = "1000 × 650 px";

    statusBar.append(statusText, canvasInfo);


    /* ================================================
       10. FILE INPUT
       ================================================ */

    const fileInput = document.createElement("input");

    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.className = "paint-file-input";


    /* ================================================
       11. BUILD APPLICATION
       ================================================ */

    app.append(
        menuBar,
        toolbar,
        options,
        workspace,
        colorPanel,
        statusBar,
        fileInput
    );

    container.appendChild(app);


    /* ================================================
       12. CANVAS COORDINATES
       ================================================ */

    function getPosition(event) {

        const rect = canvas.getBoundingClientRect();

        return {
            x: (event.clientX - rect.left) *
                (canvas.width / rect.width),

            y: (event.clientY - rect.top) *
                (canvas.height / rect.height)
        };

    }


    /* ================================================
       13. DRAWING SETTINGS
       ================================================ */

    function applyBrush() {

        ctx.lineWidth = state.brushSize;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = state.color;
        ctx.fillStyle = state.color;

    }


    /* ================================================
       14. HISTORY SYSTEM
       ================================================ */

    function saveHistory() {

        if (state.historyIndex < state.history.length - 1) {
            state.history = state.history.slice(
                0,
                state.historyIndex + 1
            );
        }

        const image = ctx.getImageData(
            0, 0, canvas.width, canvas.height
        );

        state.history.push(image);

        if (state.history.length > state.maxHistory) {
            state.history.shift();
        }

        state.historyIndex = state.history.length - 1;

        updateHistoryButtons();

    }

    function restoreHistory() {

        if (state.historyIndex < 0) return;

        ctx.putImageData(
            state.history[state.historyIndex],
            0,
            0
        );

        updateHistoryButtons();

    }

    function undo() {

        if (state.historyIndex <= 0) return;

        state.historyIndex--;

        restoreHistory();

        statusText.textContent = "Undo";

    }

    function redo() {

        if (state.historyIndex >= state.history.length - 1) return;

        state.historyIndex++;

        restoreHistory();

        statusText.textContent = "Redo";

    }

    function updateHistoryButtons() {
        // History state is managed by the undo/redo commands.
    }

    saveHistory();


    /* ================================================
       15. DRAWING FUNCTIONS
       ================================================ */

    function drawPencil(x, y) {

        applyBrush();

        ctx.beginPath();

        ctx.moveTo(state.lastX, state.lastY);
        ctx.lineTo(x, y);

        ctx.stroke();

        state.lastX = x;
        state.lastY = y;

    }


    function drawEraser(x, y) {

        ctx.save();

        ctx.globalCompositeOperation = "destination-out";

        ctx.lineWidth = state.brushSize * 4;
        ctx.lineCap = "round";

        ctx.beginPath();

        ctx.moveTo(state.lastX, state.lastY);
        ctx.lineTo(x, y);

        ctx.stroke();

        ctx.restore();

        state.lastX = x;
        state.lastY = y;

    }


    function drawShape(x, y) {

        const width = x - state.startX;
        const height = y - state.startY;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (state.previewImage) {
            ctx.putImageData(state.previewImage, 0, 0);
        }

        applyBrush();

        ctx.beginPath();

        if (state.tool === "line") {

            ctx.moveTo(state.startX, state.startY);
            ctx.lineTo(x, y);

            ctx.stroke();

        }

        else if (state.tool === "rectangle") {

            if (state.filled) {
                ctx.fillRect(
                    state.startX,
                    state.startY,
                    width,
                    height
                );
            } else {
                ctx.strokeRect(
                    state.startX,
                    state.startY,
                    width,
                    height
                );
            }

        }

        else if (state.tool === "ellipse") {

            const centerX = state.startX + width / 2;
            const centerY = state.startY + height / 2;

            ctx.ellipse(
                centerX,
                centerY,
                Math.abs(width / 2),
                Math.abs(height / 2),
                0,
                0,
                Math.PI * 2
            );

            if (state.filled) {
                ctx.fill();
            } else {
                ctx.stroke();
            }

        }

    }


    /* ================================================
       16. POINTER EVENTS
       ================================================ */

    canvas.addEventListener("pointerdown", event => {

        if (event.button !== 0) return;

        event.preventDefault();

        const pos = getPosition(event);

        state.drawing = true;

        state.startX = pos.x;
        state.startY = pos.y;

        state.lastX = pos.x;
        state.lastY = pos.y;

        if (state.tool === "picker") {

            const pixel = ctx.getImageData(
                Math.floor(pos.x),
                Math.floor(pos.y),
                1,
                1
            ).data;

            const hex = "#" + [pixel[0], pixel[1], pixel[2]]
                .map(value => value.toString(16).padStart(2, "0"))
                .join("");

            setColor(hex);

            state.drawing = false;

            return;

        }

        if (["line", "rectangle", "ellipse"].includes(state.tool)) {

            state.previewImage = ctx.getImageData(
                0, 0, canvas.width, canvas.height
            );

        }

        else if (state.tool === "pencil") {

            applyBrush();

            ctx.beginPath();
            ctx.arc(
                pos.x,
                pos.y,
                state.brushSize / 2,
                0,
                Math.PI * 2
            );

            ctx.fill();

        }

        else if (state.tool === "eraser") {

            ctx.save();

            ctx.globalCompositeOperation = "destination-out";

            ctx.beginPath();

            ctx.arc(
                pos.x,
                pos.y,
                state.brushSize * 2,
                0,
                Math.PI * 2
            );

            ctx.fill();

            ctx.restore();

        }

        canvas.setPointerCapture(event.pointerId);

        statusText.textContent = "Drawing";

    });


    canvas.addEventListener("pointermove", event => {

        const pos = getPosition(event);

        statusText.textContent =
            Math.round(pos.x) + ", " + Math.round(pos.y);

        if (!state.drawing) return;

        if (state.tool === "pencil") {
            drawPencil(pos.x, pos.y);
        }

        else if (state.tool === "eraser") {
            drawEraser(pos.x, pos.y);
        }

        else if (
            ["line", "rectangle", "ellipse"].includes(state.tool)
        ) {
            drawShape(pos.x, pos.y);
        }

    });


    function finishDrawing(event) {

        if (!state.drawing) return;

        state.drawing = false;

        if (
            ["line", "rectangle", "ellipse"].includes(state.tool)
        ) {
            const pos = getPosition(event);

            drawShape(pos.x, pos.y);

            state.previewImage = null;
        }

        saveHistory();

        statusText.textContent = "Ready";

    }


    canvas.addEventListener("pointerup", finishDrawing);

    canvas.addEventListener("pointercancel", finishDrawing);


    /* ================================================
       17. CLEAR CANVAS
       ================================================ */

    function clearImage() {

        if (!confirm("Clear the entire image?")) return;

        clearCanvas();

        saveHistory();

        statusText.textContent = "Image cleared";

    }


    /* ================================================
       18. NEW IMAGE
       ================================================ */

    function newImage() {

        if (!confirm("Create a new image? Unsaved changes will be lost.")) {
            return;
        }

        clearCanvas();

        state.history = [];
        state.historyIndex = -1;

        saveHistory();

        statusText.textContent = "New image";

    }


    /* ================================================
       19. OPEN IMAGE
       ================================================ */

    function openImage() {

        fileInput.value = "";
        fileInput.click();

    }


    fileInput.addEventListener("change", () => {

        const file = fileInput.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image file.");
            return;
        }

        const url = URL.createObjectURL(file);

        const image = new Image();

        image.onload = () => {

            clearCanvas();

            const scale = Math.min(
                canvas.width / image.width,
                canvas.height / image.height,
                1
            );

            const width = image.width * scale;
            const height = image.height * scale;

            ctx.drawImage(
                image,
                (canvas.width - width) / 2,
                (canvas.height - height) / 2,
                width,
                height
            );

            state.history = [];
            state.historyIndex = -1;

            saveHistory();

            statusText.textContent = "Image opened";

            URL.revokeObjectURL(url);

        };

        image.onerror = () => {

            alert("Unable to load image.");

            URL.revokeObjectURL(url);

        };

        image.src = url;

    });


    /* ================================================
       20. SAVE IMAGE
       ================================================ */

    function saveImage() {

        canvas.toBlob(blob => {

            if (!blob) {
                alert("Unable to save image.");
                return;
            }

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;
            link.download = "Retro-Paint.png";

            document.body.appendChild(link);

            link.click();

            link.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

            statusText.textContent = "Image saved";

        }, "image/png");

    }


    /* ================================================
       21. IMAGE TRANSFORMATIONS
       ================================================ */

    function flipHorizontal() {

        const image = ctx.getImageData(
            0, 0, canvas.width, canvas.height
        );

        ctx.save();

        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);

        ctx.putImageData(image, 0, 0);

        ctx.restore();

        saveHistory();

    }


    function rotateImage() {

        const oldWidth = canvas.width;
        const oldHeight = canvas.height;

        const image = ctx.getImageData(
            0, 0, oldWidth, oldHeight
        );

        const temporary = document.createElement("canvas");

        temporary.width = oldWidth;
        temporary.height = oldHeight;

        temporary.getContext("2d").putImageData(image, 0, 0);

        canvas.width = oldHeight;
        canvas.height = oldWidth;

        ctx.translate(canvas.width, 0);
        ctx.rotate(Math.PI / 2);

        ctx.drawImage(temporary, 0, 0);

        state.history = [];
        state.historyIndex = -1;

        saveHistory();

        canvasInfo.textContent =
            canvas.width + " × " + canvas.height + " px";

    }


    function resizeCanvas() {

        const width = Number(prompt(
            "Enter canvas width:",
            canvas.width
        ));

        if (!Number.isInteger(width) || width < 1 || width > 3000) {
            return;
        }

        const height = Number(prompt(
            "Enter canvas height:",
            canvas.height
        ));

        if (!Number.isInteger(height) || height < 1 || height > 3000) {
            return;
        }

        const oldCanvas = document.createElement("canvas");

        oldCanvas.width = canvas.width;
        oldCanvas.height = canvas.height;

        oldCanvas.getContext("2d").drawImage(canvas, 0, 0);

        canvas.width = width;
        canvas.height = height;

        clearCanvas();

        ctx.drawImage(oldCanvas, 0, 0);

        state.history = [];
        state.historyIndex = -1;

        saveHistory();

        canvasInfo.textContent =
            width + " × " + height + " px";

    }


    /* ================================================
       22. ACTION HANDLER
       ================================================ */

    function executeAction(action) {

        switch (action) {

            case "new":
                newImage();
                break;

            case "open":
                openImage();
                break;

            case "save":
            case "save-as":
                saveImage();
                break;

            case "exit":
                api.close();
                break;

            case "undo":
                undo();
                break;

            case "redo":
                redo();
                break;

            case "clear":
                clearImage();
                break;

            case "flip":
                flipHorizontal();
                break;

            case "rotate":
                rotateImage();
                break;

            case "resize":
                resizeCanvas();
                break;

            case "color-dialog":
                colorInput.click();
                break;

            case "about":
                alert(
                    "Paint\n\n" +
                    "Retro Desktop Edition\n" +
                    "Windows XP Inspired Drawing Program\n\n" +
                    "Version 1.0"
                );
                break;

        }

    }


    /* ================================================
       23. KEYBOARD SHORTCUTS
       ================================================ */

    function handleKeyboard(event) {

        const key = event.key.toLowerCase();

        const ctrl = event.ctrlKey || event.metaKey;

        if (ctrl && key === "z") {
            event.preventDefault();
            undo();
        }

        else if (ctrl && key === "y") {
            event.preventDefault();
            redo();
        }

        else if (ctrl && key === "s") {
            event.preventDefault();
            saveImage();
        }

        else if (ctrl && key === "o") {
            event.preventDefault();
            openImage();
        }

        else if (key === "escape") {
            state.drawing = false;
        }

    }

    document.addEventListener("keydown", handleKeyboard, true);


    /* ================================================
       24. INITIALIZATION
       ================================================ */

    selectTool("pencil");

    api.setTitle("Untitled - Paint");

    console.log("Paint initialized.");


    /* ================================================
       25. CLEANUP
       ================================================ */

    return function cleanup() {

        document.removeEventListener(
            "keydown",
            handleKeyboard,
            true
        );

        state.drawing = false;

        console.log("Paint closed.");

    };

}
