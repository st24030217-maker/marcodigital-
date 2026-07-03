/* ==========================================================================
   MARCO DIGITAL - INTERACTIVE ENGINE & SYNTHESIZER
   ========================================================================== */

// --- Photo Database ---
const PHOTOS = [
    {
        path: "images/photo1.jpg",
        caption: "Tú y yo, compartiendo momentos que se quedan grabados para siempre. ❤️"
    },
    {
        path: "images/photo2.jpg",
        caption: "Encontré mi lugar favorito en el mundo entero: justo a tu lado. ✨"
    },
    {
        path: "images/photo3.jpg",
        caption: "Nuestras risas, complicidad y esa magia única que solo nosotros tenemos. 🌟"
    },
    {
        path: "images/photo4.jpg",
        caption: "Tu sonrisa ilumina cada uno de mis días. Eres mi felicidad. 🕊️"
    },
    {
        path: "images/photo5.jpg",
        caption: "Cada instante contigo es un regalo del que nunca me cansaré. Te amo. 🌹"
    },
    {
        path: "images/photo6.png",
        caption: "Tú y yo haciendo muecas divertidas... ¡incluso con gestos graciosos eres mi persona favorita! 🤪🖤"
    },
    {
        path: "images/photo7.jpg",
        caption: "Te amo ❤️"
    },
    {
        path: "images/photo8.jpg",
        caption: "Nuestras sonrisas viéndonos desde arriba. Cada momento a tu lado es simplemente perfecto. 💕"
    }
];

// --- Default Secret Letter Message ---
const DEFAULT_LETTER_TEXT = `Hola mi amor,

Quería darte una sorpresa especial con este marco digital. Cada una de estas fotos guarda un pedacito de mi corazón y un recuerdo que atesoro con toda mi alma.

Gracias por ser mi paz, mi alegría y mi cómplice en este camino. Espero que este detalle te recuerde lo mucho que significas para mí y lo feliz que me haces día con día.

Eres mi persona favorita. Siempre. ❤️`;

// --- Global App State ---
const state = {
    currentIndex: 0,
    isPlaying: true,
    transitionInterval: 6000, // Default 6 seconds
    volume: 0.5,
    particlesEnabled: true,
    activeFrameStyle: "frame-glass",
    letterText: DEFAULT_LETTER_TEXT,
    controlsTimeout: null,
    isLetterOpen: false,
    isSettingsOpen: false
};

// --- DOM Elements ---
const DOM = {
    startScreen: document.getElementById("start-screen"),
    startBtn: document.getElementById("start-btn"),
    appContainer: document.getElementById("app-container"),
    
    ambientBg1: document.getElementById("ambient-bg-1"),
    ambientBg2: document.getElementById("ambient-bg-2"),
    
    slide1: document.getElementById("slide-1"),
    slide2: document.getElementById("slide-2"),
    captionOverlay: document.getElementById("caption-overlay"),
    captionText: document.getElementById("caption-text"),
    frameWrapper: document.getElementById("frame-wrapper"),
    
    canvas: document.getElementById("particles-canvas"),
    bgAudio: document.getElementById("bg-audio"),
    
    controlPanel: document.getElementById("control-panel"),
    prevBtn: document.getElementById("prev-btn"),
    playBtn: document.getElementById("play-btn"),
    nextBtn: document.getElementById("next-btn"),
    playIcon: document.getElementById("play-icon"),
    pauseIcon: document.getElementById("pause-icon"),
    musicBtn: document.getElementById("music-btn"),
    musicOnIcon: document.getElementById("music-on-icon"),
    musicOffIcon: document.getElementById("music-off-icon"),
    settingsBtn: document.getElementById("settings-btn"),
    fullscreenBtn: document.getElementById("fullscreen-btn"),
    
    settingsModal: document.getElementById("settings-modal"),
    closeSettingsBtn: document.getElementById("close-settings-btn"),
    settingsCloseBg: document.getElementById("settings-close-bg"),
    frameStyleSelect: document.getElementById("frame-style-select"),
    speedSlider: document.getElementById("speed-slider"),
    speedValue: document.getElementById("speed-value"),
    volumeSlider: document.getElementById("volume-slider"),
    volumeValue: document.getElementById("volume-value"),
    particlesToggle: document.getElementById("particles-toggle"),
    letterEditArea: document.getElementById("letter-edit-area"),
    saveSettingsBtn: document.getElementById("save-settings-btn"),
    
    envelopeBtn: document.getElementById("secret-envelope-btn"),
    letterModal: document.getElementById("letter-modal"),
    letterCloseBg: document.getElementById("letter-close-bg"),
    envelopeContainer: document.querySelector(".envelope-container"),
    letterPaper: document.getElementById("letter-paper"),
    letterTextContent: document.getElementById("letter-text-content"),
    closeLetterBtn: document.getElementById("close-letter-btn")
};

// ==========================================================================
// A. BACKGROUND MUSIC PLAYER
// ==========================================================================
class BackgroundMusicPlayer {
    constructor() {
        this.audio = null;
        this.isSoundPlaying = false;
    }

    init() {
        this.audio = DOM.bgAudio;
        if (this.audio) {
            this.audio.src = "music/Virlan_Garcia_MMXX.mp3";
            this.audio.volume = state.volume;
        }
    }

    start() {
        if (!this.audio) this.init();
        
        if (this.audio) {
            this.audio.play()
                .then(() => {
                    this.isSoundPlaying = true;
                })
                .catch(err => {
                    console.error("No se pudo reproducir la música:", err);
                    this.isSoundPlaying = false;
                });
        }
    }

    stop() {
        if (this.audio) {
            this.audio.pause();
            this.isSoundPlaying = false;
        }
    }

    setVolume(value) {
        state.volume = value;
        if (this.audio) {
            this.audio.volume = value;
        }
    }
}

const AudioSynth = new BackgroundMusicPlayer();

// ==========================================================================
// B. INTERACTIVE SPARKLE PARTICLES (HTML5 CANVAS)
// ==========================================================================
const canvas = DOM.canvas;
const ctx = canvas.getContext("2d");
let particlesArray = [];

// Track mouse positioning
const mouse = {
    x: null,
    y: null
};

// Set canvas dimensions
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Listen for mousemove to spawn sparkles
window.addEventListener("mousemove", (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
    
    // Spawn sparkles on move if particles are enabled
    if (state.particlesEnabled && Math.random() < 0.25) {
        for (let i = 0; i < 2; i++) {
            particlesArray.push(new Particle(mouse.x, mouse.y));
        }
    }
});

class Particle {
    constructor(x, y) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || canvas.height + 20; // Spawn from bottom if ambient
        this.size = Math.random() * 4 + 1;
        this.speedX = (Math.random() - 0.5) * 1.5;
        this.speedY = x ? (Math.random() - 0.5) * 1.5 : -(Math.random() * 0.8 + 0.3); // float up if ambient
        this.alpha = Math.random() * 0.6 + 0.4;
        this.decay = Math.random() * 0.008 + 0.003;
        
        // Random golden or rose color glow
        const hue = Math.random() > 0.4 ? 45 : 340; // 45 Gold, 340 Romantic Pink
        const sat = Math.random() * 20 + 80;
        this.color = `hsla(${hue}, ${sat}%, 70%, ${this.alpha})`;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= this.decay;
        
        const hue = Math.random() > 0.4 ? 45 : 340;
        const sat = Math.random() * 20 + 80;
        this.color = `hsla(${hue}, ${sat}%, 70%, ${this.alpha})`;
    }

    draw() {
        ctx.save();
        ctx.beginPath();
        // Star sparkle shape
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        
        // Shadow glow effect
        ctx.shadowBlur = this.size * 3;
        ctx.shadowColor = this.color.replace(/hsla/, 'hsl').replace(/, [0-9.]+\)$/, ')');
        ctx.fill();
        ctx.restore();
    }
}

// Spawn occasional ambient sparkles from bottom
function spawnAmbientSparkles() {
    if (state.particlesEnabled && particlesArray.length < 50 && Math.random() < 0.08) {
        particlesArray.push(new Particle());
    }
}

// Particle rendering loop
function handleParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    spawnAmbientSparkles();
    
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
        
        // Remove dead particles
        if (particlesArray[i].alpha <= 0) {
            particlesArray.splice(i, 1);
            i--;
        }
    }
    
    requestAnimationFrame(handleParticles);
}
handleParticles();


// ==========================================================================
// C. DIGITAL PHOTO FRAME SLIDESHOW
// ==========================================================================
let activeSlideNode = DOM.slide1;
let inactiveSlideNode = DOM.slide2;
let activeBgNode = DOM.ambientBg1;
let inactiveBgNode = DOM.ambientBg2;

function loadPhoto(index, direction = "next") {
    const photo = PHOTOS[index];
    
    // 1. Prepare inactive image slides
    inactiveSlideNode.style.backgroundImage = `url('${photo.path}')`;
    inactiveBgNode.style.backgroundImage = `url('${photo.path}')`;
    
    // Remove existing transition animation triggers
    inactiveSlideNode.classList.remove("kenburns-active");
    
    // Toggle active classes to perform smooth crossfade
    activeSlideNode.classList.remove("active");
    inactiveSlideNode.classList.add("active");
    
    activeBgNode.classList.remove("active");
    inactiveBgNode.classList.add("active");
    
    // Re-trigger Ken Burns pan/zoom on the new active slide
    inactiveSlideNode.classList.add("kenburns-active");
    
    // Swap node reference pointers for the next turn
    let tempSlide = activeSlideNode;
    activeSlideNode = inactiveSlideNode;
    inactiveSlideNode = tempSlide;
    
    let tempBg = activeBgNode;
    activeBgNode = inactiveBgNode;
    inactiveBgNode = tempBg;
    
    // 2. Load Captions smoothly
    DOM.captionOverlay.classList.remove("caption-visible");
    
    // Delay caption typing update to align with cross-fade
    setTimeout(() => {
        DOM.captionText.textContent = photo.caption;
        DOM.captionOverlay.classList.add("caption-visible");
    }, 600);
}

function showNextPhoto() {
    state.currentIndex = (state.currentIndex + 1) % PHOTOS.length;
    loadPhoto(state.currentIndex, "next");
}

function showPrevPhoto() {
    state.currentIndex = (state.currentIndex - 1 + PHOTOS.length) % PHOTOS.length;
    loadPhoto(state.currentIndex, "prev");
}

function startAutoplay() {
    stopAutoplay();
    if (state.isPlaying) {
        state.timerId = setInterval(showNextPhoto, state.transitionInterval);
    }
}

function stopAutoplay() {
    if (state.timerId) {
        clearInterval(state.timerId);
        state.timerId = null;
    }
}

// Toggle play/pause state
function togglePlayPause() {
    state.isPlaying = !state.isPlaying;
    if (state.isPlaying) {
        DOM.playIcon.classList.add("hidden");
        DOM.pauseIcon.classList.remove("hidden");
        startAutoplay();
    } else {
        DOM.playIcon.classList.remove("hidden");
        DOM.pauseIcon.classList.add("hidden");
        stopAutoplay();
    }
}

// ==========================================================================
// D. AUTO-HIDING CONTROLS PANEL
// ==========================================================================
function resetControlsTimer() {
    // If settings or letters are open, do not fade out controls
    if (state.isLetterOpen || state.isSettingsOpen) {
        showControls();
        return;
    }
    
    showControls();
    
    clearTimeout(state.controlsTimeout);
    state.controlsTimeout = setTimeout(hideControls, 3000); // 3 seconds timeout
}

function showControls() {
    DOM.controlPanel.classList.remove("controls-hidden");
    document.body.style.cursor = "default";
}

function hideControls() {
    if (!state.isLetterOpen && !state.isSettingsOpen) {
        DOM.controlPanel.classList.add("controls-hidden");
        // Hide mouse cursor for absolute immersion
        document.body.style.cursor = "none";
    }
}

// Wire up controls trigger events
window.addEventListener("mousemove", resetControlsTimer);
window.addEventListener("touchstart", resetControlsTimer);
window.addEventListener("click", resetControlsTimer);


// ==========================================================================
// E. CUSTOM SECRET LETTER ANIMATIONS (3D ENVELOPE)
// ==========================================================================
let typewriterTimeout = null;

function triggerTypewriter(text, container, speed = 40) {
    container.innerHTML = "";
    clearTimeout(typewriterTimeout);
    
    let index = 0;
    
    function type() {
        if (index < text.length) {
            const char = text.charAt(index);
            // Handle linebreaks nicely
            if (char === "\n") {
                container.innerHTML += "<br>";
            } else {
                container.innerHTML += char;
            }
            index++;
            typewriterTimeout = setTimeout(type, speed);
            // Auto scroll sheet paper as we type
            container.scrollTop = container.scrollHeight;
        }
    }
    
    type();
}

function openLetter() {
    state.isLetterOpen = true;
    stopAutoplay(); // Pause photo slide rotation during reading
    
    DOM.letterModal.classList.remove("letter-hidden");
    resetControlsTimer();
    
    // Trigger envelope fold animations step by step
    setTimeout(() => {
        DOM.envelopeContainer.classList.add("envelope-open");
        
        // Start romantic typewriter letter text drawing
        setTimeout(() => {
            triggerTypewriter(state.letterText, DOM.letterTextContent, 45);
        }, 1200);
        
    }, 150);
}

function closeLetter() {
    state.isLetterOpen = false;
    clearTimeout(typewriterTimeout);
    
    DOM.envelopeContainer.classList.remove("envelope-open");
    
    // Smooth fold back animations
    setTimeout(() => {
        DOM.letterModal.classList.add("letter-hidden");
        // Clear text to reset typewriter
        DOM.letterTextContent.innerHTML = "";
        
        // Resume autoplay if slideshow was playing
        if (state.isPlaying) {
            startAutoplay();
        }
        resetControlsTimer();
    }, 800);
}


// ==========================================================================
// F. SETTINGS AND FRAME STYLING CONFIGURATION
// ==========================================================================
function openSettings() {
    state.isSettingsOpen = true;
    DOM.settingsModal.classList.remove("settings-hidden");
    
    // Sync slider controls values with existing state
    DOM.frameStyleSelect.value = state.activeFrameStyle;
    
    DOM.speedSlider.value = state.transitionInterval / 1000;
    DOM.speedValue.textContent = `${state.transitionInterval / 1000}s`;
    
    DOM.volumeSlider.value = state.volume * 100;
    DOM.volumeValue.textContent = `${Math.round(state.volume * 100)}%`;
    
    DOM.particlesToggle.checked = state.particlesEnabled;
    DOM.letterEditArea.value = state.letterText;
    
    resetControlsTimer();
}

function closeSettings() {
    state.isSettingsOpen = false;
    DOM.settingsModal.classList.add("settings-hidden");
    resetControlsTimer();
}

function applySettings() {
    // 1. Frame Style update
    DOM.frameWrapper.classList.remove("frame-glass", "frame-gallery-white", "frame-wood", "frame-gold", "frame-none");
    state.activeFrameStyle = DOM.frameStyleSelect.value;
    DOM.frameWrapper.classList.add(state.activeFrameStyle);
    
    // 2. Slideshow Speed update
    const speedSec = parseInt(DOM.speedSlider.value);
    state.transitionInterval = speedSec * 1000;
    
    // Refresh autoplay interval if playing
    if (state.isPlaying) {
        startAutoplay();
    }
    
    // 3. Audio Volume update
    const volPercent = parseInt(DOM.volumeSlider.value) / 100;
    AudioSynth.setVolume(volPercent);
    
    // 4. Sparkles Switch
    state.particlesEnabled = DOM.particlesToggle.checked;
    
    // 5. Custom Letter text
    state.letterText = DOM.letterEditArea.value;
    localStorage.setItem("marco_letter_text", state.letterText);
    
    closeSettings();
}

// Fullscreen Switch
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.error(`Error al activar pantalla completa: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
}


// ==========================================================================
// G. STARTUP INTERACTION SEQUENCE & STORAGE INITIALIZATION
// ==========================================================================

// Load letter text cache from storage
const cachedLetterText = localStorage.getItem("marco_letter_text");
if (cachedLetterText) {
    state.letterText = cachedLetterText;
} else {
    localStorage.setItem("marco_letter_text", state.letterText);
}

// Bind UI actions
DOM.startBtn.addEventListener("click", () => {
    // 1. Fadeout Landing Overlay
    DOM.startScreen.style.opacity = "0";
    
    // Wait for transition before removing
    setTimeout(() => {
        DOM.startScreen.classList.add("hidden");
        DOM.appContainer.classList.remove("hidden");
        
        // 2. Play Background synthesizer music (interaction allows audio play)
        AudioSynth.start();
        DOM.musicOnIcon.classList.remove("hidden");
        DOM.musicOffIcon.classList.add("hidden");
        
        // 3. Init slideshow
        loadPhoto(0, "next");
        startAutoplay();
        resetControlsTimer();
    }, 1000);
});

// Control bar binding
DOM.prevBtn.addEventListener("click", () => {
    showPrevPhoto();
    if (state.isPlaying) startAutoplay(); // Reset timer on click
});

DOM.nextBtn.addEventListener("click", () => {
    showNextPhoto();
    if (state.isPlaying) startAutoplay(); // Reset timer on click
});

DOM.playBtn.addEventListener("click", togglePlayPause);

DOM.musicBtn.addEventListener("click", () => {
    if (AudioSynth.isSoundPlaying) {
        AudioSynth.stop();
        DOM.musicOnIcon.classList.add("hidden");
        DOM.musicOffIcon.classList.remove("hidden");
    } else {
        AudioSynth.start();
        DOM.musicOnIcon.classList.remove("hidden");
        DOM.musicOffIcon.classList.add("hidden");
    }
});

DOM.settingsBtn.addEventListener("click", openSettings);
DOM.closeSettingsBtn.addEventListener("click", closeSettings);
DOM.settingsCloseBg.addEventListener("click", closeSettings);

// Settings range dynamic labeling update
DOM.speedSlider.addEventListener("input", () => {
    DOM.speedValue.textContent = `${DOM.speedSlider.value}s`;
});

DOM.volumeSlider.addEventListener("input", () => {
    DOM.volumeValue.textContent = `${DOM.volumeSlider.value}%`;
    AudioSynth.setVolume(DOM.volumeSlider.value / 100);
});

DOM.saveSettingsBtn.addEventListener("click", applySettings);

// Secret letter button click
DOM.envelopeBtn.addEventListener("click", openLetter);
DOM.closeLetterBtn.addEventListener("click", closeLetter);
DOM.letterCloseBg.addEventListener("click", closeLetter);

DOM.fullscreenBtn.addEventListener("click", toggleFullscreen);
