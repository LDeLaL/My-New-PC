
/* =====================================================
   RETRO DESKTOP - MEDIA PLAYER
   Windows Media Player 9 Inspired
   ===================================================== */

export function mountApp(container, api) {

    /* ================================================
       1. APPLICATION STATE
       ================================================ */

    const state = {
        tracks: [],
        currentIndex: -1,

        playing: false,
        shuffle: false,
        repeat: "off",

        muted: false,
        volume: 0.7,

        playlistVisible: true
    };


    /* ================================================
       2. HELPERS
       ================================================ */

    function element(tag, className, text) {

        const el = document.createElement(tag);

        if (className) el.className = className;

        if (text !== undefined) {
            el.textContent = text;
        }

        return el;

    }


    function listen(target, event, callback, options) {

        target.addEventListener(event, callback, options);

        listeners.push(() => {
            target.removeEventListener(event, callback, options);
        });

    }


    function formatTime(seconds) {

        if (!Number.isFinite(seconds)) return "0:00";

        const minutes = Math.floor(seconds / 60);

        const remaining = Math.floor(seconds % 60);

        return (
            minutes +
            ":" +
            String(remaining).padStart(2, "0")
        );

    }


    function getExtension(name) {

        return name.split(".").pop().toLowerCase();

    }


    function getTrackIcon(track) {

        const extension = getExtension(track.name);

        if (extension === "wav") return "🔊";

        if (extension === "ogg") return "🎶";

        if (extension === "flac") return "💿";

        return "🎵";

    }


    function getCurrentTrack() {

        return state.tracks[state.currentIndex] || null;

    }


    function setStatus(message) {

        statusText.textContent = message;

    }


    const listeners = [];


    /* ================================================
       3. MAIN APPLICATION
       ================================================ */

    const app = element("div", "media-player-app");

    app.tabIndex = 0;


    /* ================================================
       4. TOP HEADER
       ================================================ */

    const header = element(
        "div",
        "media-player-header"
    );

    const brand = element(
        "div",
        "media-player-brand"
    );

    const brandIcon = element(
        "span",
        "media-player-brand-icon",
        "▶"
    );

    const brandText = element(
        "span",
        "media-player-brand-text",
        "Windows Media Player"
    );

    const brandVersion = element(
        "span",
        "media-player-version",
        "9 Series"
    );

    brand.append(
        brandIcon,
        brandText,
        brandVersion
    );

    header.appendChild(brand);


    /* ================================================
       5. MENU BAR
       ================================================ */

    const menuBar = element(
        "div",
        "media-player-menubar"
    );

    const menuDefinitions = {

        File: [
            ["Open File...", "open"],
            ["", "separator"],
            ["Add Files to Library...", "add"],
            ["", "separator"],
            ["Exit", "exit"]
        ],

        View: [
            ["Show Playlist", "playlist"],
            ["Now Playing", "now-playing"]
        ],

        Play: [
            ["Play / Pause", "play"],
            ["Stop", "stop"],
            ["Previous", "previous"],
            ["Next", "next"],
            ["", "separator"],
            ["Shuffle", "shuffle"],
            ["Repeat", "repeat"]
        ],

        Help: [
            ["About Media Player", "about"]
        ]

    };


    const menuPopups = new Map();

    let activeMenu = null;


    function closeMenus() {

        menuPopups.forEach(popup => {

            popup.classList.add("is-hidden");

        });

        menuBar.querySelectorAll(
            ".media-menu-button"
        ).forEach(button => {

            button.classList.remove("active");

        });

        activeMenu = null;

    }


    Object.entries(menuDefinitions).forEach(([name, items]) => {

        const wrapper = element(
            "div",
            "media-menu"
        );

        const button = element(
            "button",
            "media-menu-button",
            name
        );

        const popup = element(
            "div",
            "media-menu-popup is-hidden"
        );


        items.forEach(([label, action]) => {

            if (action === "separator") {

                popup.appendChild(
                    element(
                        "div",
                        "media-menu-separator"
                    )
                );

                return;

            }


            const item = element(
                "button",
                "media-menu-item",
                label
            );

            item.addEventListener("click", () => {

                closeMenus();

                executeAction(action);

            });

            popup.appendChild(item);

        });


        button.addEventListener("click", event => {

            event.stopPropagation();

            if (activeMenu === name) {

                closeMenus();

            } else {

                closeMenus();

                popup.classList.remove("is-hidden");

                button.classList.add("active");

                activeMenu = name;

            }

        });


        button.addEventListener("mouseenter", () => {

            if (activeMenu && activeMenu !== name) {

                closeMenus();

                popup.classList.remove("is-hidden");

                button.classList.add("active");

                activeMenu = name;

            }

        });


        wrapper.append(button, popup);

        menuBar.appendChild(wrapper);

        menuPopups.set(name, popup);

    });


    /* ================================================
       6. AUDIO ELEMENT
       ================================================ */

    const audio = document.createElement("audio");

    audio.preload = "metadata";

    audio.volume = state.volume;

    audio.className = "media-player-audio";

    audio.controls = false;


    /* ================================================
       7. NOW PLAYING DISPLAY
       ================================================ */

    const display = element(
        "div",
        "media-player-display"
    );


    const displayLeft = element(
        "div",
        "media-display-left"
    );


    const albumArt = element(
        "div",
        "media-album-art"
    );

    const albumIcon = element(
        "div",
        "media-album-icon",
        "♫"
    );

    const albumCaption = element(
        "div",
        "media-album-caption",
        "NOW PLAYING"
    );

    albumArt.append(
        albumIcon,
        albumCaption
    );


    const trackInfo = element(
        "div",
        "media-track-info"
    );

    const trackTitle = element(
        "div",
        "media-track-title",
        "No track selected"
    );

    const trackArtist = element(
        "div",
        "media-track-artist",
        "Open an audio file to begin"
    );

    const trackAlbum = element(
        "div",
        "media-track-album",
        "Retro Desktop Media Player"
    );

    trackInfo.append(
        trackTitle,
        trackArtist,
        trackAlbum
    );


    displayLeft.append(
        albumArt,
        trackInfo
    );


    /* Visualizer */

    const visualizer = element(
        "div",
        "media-visualizer"
    );

    const visualizerBars = [];

    for (let i = 0; i < 26; i++) {

        const bar = element(
            "span",
            "media-visualizer-bar"
        );

        bar.style.setProperty(
            "--bar-index",
            i
        );

        visualizer.appendChild(bar);

        visualizerBars.push(bar);

    }


    display.append(
        displayLeft,
        visualizer
    );


    /* ================================================
       8. PROGRESS BAR
       ================================================ */

    const progressPanel = element(
        "div",
        "media-progress-panel"
    );

    const timeCurrent = element(
        "span",
        "media-time-current",
        "0:00"
    );

    const progressBar = element(
        "input",
        "media-progress-range"
    );

    progressBar.type = "range";
    progressBar.min = 0;
    progressBar.max = 100;
    progressBar.value = 0;
    progressBar.step = 0.1;

    progressBar.setAttribute(
        "aria-label",
        "Playback position"
    );


    const timeDuration = element(
        "span",
        "media-time-duration",
        "0:00"
    );


    progressPanel.append(
        timeCurrent,
        progressBar,
        timeDuration
    );


    /* ================================================
       9. PLAYBACK CONTROLS
       ================================================ */

    const controls = element(
        "div",
        "media-controls"
    );


    function createControl(symbol, title, action, className = "") {

        const button = element(
            "button",
            "media-control-button " + className,
            symbol
        );

        button.type = "button";

        button.title = title;

        button.addEventListener("click", action);

        return button;

    }


    const previousButton = createControl(
        "◀◀",
        "Previous",
        previousTrack
    );


    const playButton = createControl(
        "▶",
        "Play",
        togglePlay,
        "main-play-button"
    );


    const stopButton = createControl(
        "■",
        "Stop",
        stopPlayback
    );


    const nextButton = createControl(
        "▶▶",
        "Next",
        nextTrack
    );


    const repeatButton = createControl(
        "🔁",
        "Repeat",
        toggleRepeat,
        "mode-control-button"
    );


    const shuffleButton = createControl(
        "🔀",
        "Shuffle",
        toggleShuffle,
        "mode-control-button"
    );


    controls.append(
        previousButton,
        playButton,
        stopButton,
        nextButton,
        shuffleButton,
        repeatButton
    );


    /* ================================================
       10. VOLUME CONTROL
       ================================================ */

    const volumePanel = element(
        "div",
        "media-volume-panel"
    );

    const volumeButton = createControl(
        "🔊",
        "Mute",
        toggleMute,
        "volume-button"
    );


    const volumeRange = element(
        "input",
        "media-volume-range"
    );

    volumeRange.type = "range";

    volumeRange.min = 0;
    volumeRange.max = 100;

    volumeRange.value = state.volume * 100;

    volumeRange.setAttribute(
        "aria-label",
        "Volume"
    );


    const volumeLabel = element(
        "span",
        "media-volume-label",
        "70%"
    );


    volumePanel.append(
        volumeButton,
        volumeRange,
        volumeLabel
    );


    /* ================================================
       11. PLAYLIST HEADER
       ================================================ */

    const playlistSection = element(
        "div",
        "media-playlist-section"
    );


    const playlistHeader = element(
        "div",
        "media-playlist-header"
    );

    const playlistTitle = element(
        "span",
        "media-playlist-title",
        "Now Playing"
    );


    const playlistCount = element(
        "span",
        "media-playlist-count",
        "0 items"
    );


    const playlistActions = element(
        "div",
        "media-playlist-actions"
    );


    const addButton = element(
        "button",
        "media-small-button",
        "+"
    );

    addButton.title = "Add files";


    const removeButton = element(
        "button",
        "media-small-button",
        "−"
    );

    removeButton.title = "Remove selected track";


    const clearButton = element(
        "button",
        "media-small-button",
        "×"
    );

    clearButton.title = "Clear playlist";


    playlistActions.append(
        addButton,
        removeButton,
        clearButton
    );


    playlistHeader.append(
        playlistTitle,
        playlistCount,
        playlistActions
    );


    /* ================================================
       12. PLAYLIST
       ================================================ */

    const playlist = element(
        "div",
        "media-playlist"
    );


    const playlistEmpty = element(
        "div",
        "media-playlist-empty"
    );

    playlistEmpty.textContent =
        "Your playlist is empty.\n\n" +
        "Click the + button or drag audio files here.";


    playlist.appendChild(playlistEmpty);


    playlistSection.append(
        playlistHeader,
        playlist
    );


    /* ================================================
       13. STATUS BAR
       ================================================ */

    const statusBar = element(
        "div",
        "media-player-statusbar"
    );

    const statusText = element(
        "span",
        "media-player-status-text",
        "Ready"
    );

    const statusFormat = element(
        "span",
        "media-player-status-format",
        "Audio Player"
    );

    statusBar.append(
        statusText,
        statusFormat
    );


    /* ================================================
       14. FILE INPUT
       ================================================ */

    const fileInput = element(
        "input",
        "media-file-input"
    );

    fileInput.type = "file";

    fileInput.multiple = true;

    fileInput.accept = "audio/*";


    /* ================================================
       15. BUILD APPLICATION
       ================================================ */

    app.append(
        header,
        menuBar,
        display,
        progressPanel,
        controls,
        volumePanel,
        playlistSection,
        statusBar,
        fileInput,
        audio
    );

    container.appendChild(app);


    /* ================================================
       16. TRACK INFORMATION
       ================================================ */

    function updateTrackInfo() {

        const track = getCurrentTrack();

        if (!track) {

            trackTitle.textContent = "No track selected";

            trackArtist.textContent =
                "Open an audio file to begin";

            trackAlbum.textContent =
                "Retro Desktop Media Player";

            return;

        }


        trackTitle.textContent = track.name;

        trackArtist.textContent = "Local Audio File";

        trackAlbum.textContent =
            track.duration
                ? formatTime(track.duration)
                : "Loading track information";


        api.setTitle(
            track.name + " - Media Player"
        );

    }


    /* ================================================
       17. PLAYLIST RENDERING
       ================================================ */

    function renderPlaylist() {

        playlist.replaceChildren();

        playlistCount.textContent =
            state.tracks.length +
            (state.tracks.length === 1 ? " item" : " items");


        if (state.tracks.length === 0) {

            playlist.appendChild(playlistEmpty);

            return;

        }


        state.tracks.forEach((track, index) => {

            const row = element(
                "div",
                "media-track-row"
            );

            row.dataset.index = index;


            const number = element(
                "span",
                "media-track-number",
                String(index + 1).padStart(2, "0")
            );


            const icon = element(
                "span",
                "media-track-icon",
                getTrackIcon(track)
            );


            const name = element(
                "span",
                "media-track-name",
                track.name
            );


            const duration = element(
                "span",
                "media-track-duration",
                track.duration
                    ? formatTime(track.duration)
                    : "--:--"
            );


            row.append(
                number,
                icon,
                name,
                duration
            );


            if (index === state.currentIndex) {

                row.classList.add("current");

            }

            if (index === selectedIndex) {

                row.classList.add("selected");

            }


            row.addEventListener("click", () => {

                selectedIndex = index;

                renderPlaylist();

            });


            row.addEventListener("dblclick", () => {

                selectedIndex = index;

                playTrack(index);

            });


            playlist.appendChild(row);

        });

    }


    let selectedIndex = -1;


    /* ================================================
       18. ADD AUDIO FILES
       ================================================ */

    function addFiles(files) {

        const validFiles = Array.from(files).filter(file =>
            file.type.startsWith("audio/")
        );


        if (validFiles.length === 0) {

            setStatus("No supported audio files selected");

            return;

        }


        validFiles.forEach(file => {

            const url = URL.createObjectURL(file);

            state.tracks.push({

                id:
                    "track-" +
                    Date.now() +
                    "-" +
                    Math.random().toString(36).slice(2),

                name: file.name,

                url: url,

                size: file.size,

                duration: 0,

                type: file.type

            });

        });


        if (state.currentIndex === -1) {

            selectedIndex = 0;

        }


        renderPlaylist();

        setStatus(
            validFiles.length +
            " audio file(s) added"
        );

    }


    function openFiles() {

        fileInput.value = "";

        fileInput.click();

    }


    fileInput.addEventListener("change", () => {

        addFiles(fileInput.files || []);

    });


    listen(addButton, "click", openFiles);


    /* ================================================
       19. PLAY TRACK
       ================================================ */

    async function playTrack(index) {

        if (!state.tracks[index]) return;


        const track = state.tracks[index];

        state.currentIndex = index;

        selectedIndex = index;


        audio.pause();

        audio.src = track.url;

        audio.load();


        updateTrackInfo();

        renderPlaylist();

        setStatus("Loading: " + track.name);


        audio.currentTime = 0;


        try {

            await audio.play();

        }

        catch (error) {

            if (error.name !== "AbortError") {

                setStatus(
                    "Unable to play this audio file"
                );

                console.error("Playback error:", error);

            }

        }

    }


    /* ================================================
       20. PLAY / PAUSE
       ================================================ */

    async function togglePlay() {

        if (state.tracks.length === 0) {

            openFiles();

            return;

        }


        if (audio.paused) {

            if (!audio.src || state.currentIndex < 0) {

                await playTrack(
                    selectedIndex >= 0 ? selectedIndex : 0
                );

                return;

            }


            try {

                await audio.play();

            }

            catch (error) {

                setStatus("Unable to resume playback");

                console.error(error);

            }

        } else {

            audio.pause();

        }

    }


    /* ================================================
       21. STOP PLAYBACK
       ================================================ */

    function stopPlayback() {

        audio.pause();

        audio.currentTime = 0;

        updateProgress();

        setStatus("Stopped");

    }


    /* ================================================
       22. NEXT TRACK
       ================================================ */

    function getNextIndex() {

        const total = state.tracks.length;

        if (total === 0) return -1;


        if (state.shuffle && total > 1) {

            const choices = state.tracks
                .map((track, index) => index)
                .filter(index => index !== state.currentIndex);

            return choices[
                Math.floor(Math.random() * choices.length)
            ];

        }


        if (state.currentIndex + 1 < total) {

            return state.currentIndex + 1;

        }

        if (state.repeat === "all") {

            return 0;

        }

        return -1;

    }


    function nextTrack(manual = true) {

        const next = getNextIndex();

        if (next === -1) {

            if (manual && state.tracks.length > 0) {

                playTrack(0);

            } else {

                stopPlayback();

                setStatus("Playlist finished");

            }

            return;

        }


        playTrack(next);

    }


    /* ================================================
       23. PREVIOUS TRACK
       ================================================ */

    function previousTrack() {

        if (state.tracks.length === 0) return;


        if (audio.currentTime > 3) {

            audio.currentTime = 0;

            return;

        }


        let previous = state.currentIndex - 1;

        if (previous < 0) {

            previous = state.tracks.length - 1;

        }


        playTrack(previous);

    }


    /* ================================================
       24. REPEAT
       ================================================ */

    function toggleRepeat() {

        const modes = ["off", "all", "one"];

        const current = modes.indexOf(state.repeat);

        state.repeat = modes[
            (current + 1) % modes.length
        ];


        repeatButton.classList.toggle(
            "active",
            state.repeat !== "off"
        );


        repeatButton.textContent =
            state.repeat === "one" ? "🔂" : "🔁";


        repeatButton.title =
            "Repeat: " + state.repeat;


        setStatus(
            "Repeat " + state.repeat
        );

    }


    /* ================================================
       25. SHUFFLE
       ================================================ */

    function toggleShuffle() {

        state.shuffle = !state.shuffle;


        shuffleButton.classList.toggle(
            "active",
            state.shuffle
        );


        setStatus(
            state.shuffle
                ? "Shuffle enabled"
                : "Shuffle disabled"
        );

    }


    /* ================================================
       26. TRACK END
       ================================================ */

    audio.addEventListener("ended", () => {

        if (state.repeat === "one") {

            audio.currentTime = 0;

            audio.play().catch(console.error);

            return;

        }


        nextTrack(false);

    });


    /* ================================================
       27. AUDIO EVENTS
       ================================================ */

    audio.addEventListener("loadedmetadata", () => {

        const track = getCurrentTrack();

        if (track) {

            track.duration = audio.duration || 0;

        }


        timeDuration.textContent =
            formatTime(audio.duration);

        renderPlaylist();

        setStatus("Ready");

    });


    audio.addEventListener("play", () => {

        state.playing = true;

        playButton.textContent = "Ⅱ";

        playButton.title = "Pause";

        visualizer.classList.add("playing");

        setStatus("Playing");

    });


    audio.addEventListener("pause", () => {

        state.playing = false;

        playButton.textContent = "▶";

        playButton.title = "Play";

        visualizer.classList.remove("playing");

        if (!audio.ended && audio.src) {

            setStatus("Paused");

        }

    });


    audio.addEventListener("error", () => {

        if (audio.error) {

            setStatus("Audio playback error");

        }

    });


    /* ================================================
       28. PROGRESS BAR
       ================================================ */

    function updateProgress() {

        const duration = audio.duration || 0;

        const current = audio.currentTime || 0;


        progressBar.max = duration || 100;

        progressBar.value = current;

        timeCurrent.textContent = formatTime(current);

        timeDuration.textContent = formatTime(duration);

        progressBar.style.setProperty(
            "--progress",
            duration > 0
                ? (current / duration * 100) + "%"
                : "0%"
        );

    }


    audio.addEventListener("timeupdate", updateProgress);

    audio.addEventListener("durationchange", updateProgress);


    progressBar.addEventListener("input", () => {

        if (Number.isFinite(audio.duration)) {

            audio.currentTime = Number(progressBar.value);

        }

    });


    /* ================================================
       29. VOLUME
       ================================================ */

    function updateVolume() {

        audio.volume = state.volume;

        audio.muted = state.muted;


        volumeRange.value = state.volume * 100;

        volumeLabel.textContent =
            Math.round(state.volume * 100) + "%";


        volumeButton.textContent =
            state.muted || state.volume === 0
                ? "🔇"
                : state.volume < 0.5
                    ? "🔉"
                    : "🔊";

    }


    volumeRange.addEventListener("input", () => {

        state.volume = Number(volumeRange.value) / 100;

        state.muted = false;

        updateVolume();

    });


    function toggleMute() {

        state.muted = !state.muted;

        updateVolume();

        setStatus(
            state.muted ? "Muted" : "Sound enabled"
        );

    }


    /* ================================================
       30. REMOVE SELECTED TRACK
       ================================================ */

    function removeSelected() {

        if (
            selectedIndex < 0 ||
            !state.tracks[selectedIndex]
        ) {

            return;

        }


        const removed = state.tracks[selectedIndex];

        const wasCurrent = selectedIndex === state.currentIndex;


        URL.revokeObjectURL(removed.url);

        state.tracks.splice(selectedIndex, 1);


        if (wasCurrent) {

            audio.pause();

            audio.removeAttribute("src");

            audio.load();

            state.currentIndex = -1;

            state.playing = false;

        } else if (selectedIndex < state.currentIndex) {

            state.currentIndex--;

        }


        selectedIndex = Math.min(
            selectedIndex,
            state.tracks.length - 1
        );


        if (state.tracks.length === 0) {

            selectedIndex = -1;

            state.currentIndex = -1;

            updateTrackInfo();

            progressBar.value = 0;

            timeCurrent.textContent = "0:00";

            timeDuration.textContent = "0:00";

            setStatus("Playlist is empty");

            api.setTitle("Media Player");

        } else {

            setStatus("Track removed");

        }


        renderPlaylist();

    }


    /* ================================================
       31. CLEAR PLAYLIST
       ================================================ */

    function clearPlaylist() {

        if (state.tracks.length === 0) return;


        if (!confirm("Clear the entire playlist?")) return;


        audio.pause();

        audio.removeAttribute("src");

        audio.load();


        state.tracks.forEach(track => {

            URL.revokeObjectURL(track.url);

        });


        state.tracks = [];

        state.currentIndex = -1;

        selectedIndex = -1;

        state.playing = false;


        updateTrackInfo();

        updateProgress();

        renderPlaylist();

        setStatus("Playlist cleared");

        api.setTitle("Media Player");

    }


    listen(removeButton, "click", removeSelected);

    listen(clearButton, "click", clearPlaylist);


    /* ================================================
       32. PLAYLIST VISIBILITY
       ================================================ */

    function togglePlaylist() {

        state.playlistVisible =
            !state.playlistVisible;


        playlistSection.classList.toggle(
            "is-hidden",
            !state.playlistVisible
        );

    }


    /* ================================================
       33. DRAG AND DROP
       ================================================ */

    function handleDragOver(event) {

        event.preventDefault();

        playlist.classList.add("drag-over");

    }


    function handleDragLeave(event) {

        if (!playlist.contains(event.relatedTarget)) {

            playlist.classList.remove("drag-over");

        }

    }


    function handleDrop(event) {

        event.preventDefault();

        playlist.classList.remove("drag-over");

        addFiles(event.dataTransfer.files);

    }


    listen(playlist, "dragover", handleDragOver);

    listen(playlist, "dragleave", handleDragLeave);

    listen(playlist, "drop", handleDrop);


    /* ================================================
       34. MENU ACTIONS
       ================================================ */

    function executeAction(action) {

        switch (action) {

            case "open":
            case "add":

                openFiles();

                break;


            case "exit":

                api.close();

                break;


            case "playlist":

                togglePlaylist();

                break;


            case "now-playing":

                display.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

                break;


            case "play":

                togglePlay();

                break;


            case "stop":

                stopPlayback();

                break;


            case "previous":

                previousTrack();

                break;


            case "next":

                nextTrack();

                break;


            case "shuffle":

                toggleShuffle();

                break;


            case "repeat":

                toggleRepeat();

                break;


            case "about":

                alert(
                    "Windows Media Player\n\n" +
                    "Retro Desktop Edition\n" +
                    "Inspired by Windows Media Player 9 Series\n\n" +
                    "Version 1.0"
                );

                break;

        }

    }


    /* ================================================
       35. KEYBOARD SHORTCUTS
       ================================================ */

    function handleKeyboard(event) {

        const key = event.key.toLowerCase();

        if (
            event.target instanceof HTMLInputElement
        ) {
            return;
        }


        if (key === " " || key === "spacebar") {

            event.preventDefault();

            togglePlay();

        }

        else if (key === "arrowright") {

            if (audio.duration) {

                audio.currentTime = Math.min(
                    audio.duration,
                    audio.currentTime + 5
                );

            }

        }

        else if (key === "arrowleft") {

            audio.currentTime = Math.max(
                0,
                audio.currentTime - 5
            );

        }

        else if (key === "arrowup") {

            state.volume = Math.min(
                1,
                state.volume + 0.05
            );

            state.muted = false;

            updateVolume();

        }

        else if (key === "arrowdown") {

            state.volume = Math.max(
                0,
                state.volume - 0.05
            );

            updateVolume();

        }

        else if (event.ctrlKey && key === "o") {

            event.preventDefault();

            openFiles();

        }

    }


    listen(app, "keydown", handleKeyboard);


    /* ================================================
       36. INITIALIZATION
       ================================================ */

    updateVolume();

    updateProgress();

    renderPlaylist();

    updateTrackInfo();

    api.setTitle("Media Player");

    console.log("Media Player initialized.");


    /* ================================================
       37. CLEANUP
       ================================================ */

    return function cleanup() {

        audio.pause();

        audio.removeAttribute("src");

        audio.load();

        state.tracks.forEach(track => {

            URL.revokeObjectURL(track.url);

        });

        listeners.forEach(remove => remove());

        console.log("Media Player closed.");

    };

}
