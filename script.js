// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

document.addEventListener("DOMContentLoaded", () => {
    initHeroAnimations();
    initScrollAnimations();
    initColorPicker();
    initVideoFrameSequence();
    initCreatorCard();
});

function initHeroAnimations() {
    const tl = gsap.timeline();
    
    tl.from(".hero-content h1", {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power4.out",
        delay: 0.2
    })
    .from(".hero-content p", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out"
    }, "-=0.5")
    .from(".hero-content button", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "back.out(1.7)"
    }, "-=0.4");
}

function initScrollAnimations() {
    // Stats Section
    gsap.from(".stat-item", {
        scrollTrigger: {
            trigger: "#stats-section",
            start: "top 80%",
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power2.out"
    });

    // Bento Box Features
    const bentoBoxes = document.querySelectorAll(".bento-box");
    bentoBoxes.forEach((box, i) => {
        gsap.from(box, {
            scrollTrigger: {
                trigger: box,
                start: "top 85%",
            },
            y: 50,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            delay: i * 0.1
        });
    });

    // Weissach Text
    gsap.from(".weissach-text > *", {
        scrollTrigger: {
            trigger: "#weissach",
            start: "top 75%",
        },
        x: -50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out"
    });

    // Weissach Image
    gsap.from(".weissach-image", {
        scrollTrigger: {
            trigger: "#weissach",
            start: "top 75%",
        },
        x: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    });
}

function initColorPicker() {
    const buttons = document.querySelectorAll(".color-btn");
    const colorNameDisplay = document.getElementById("current-color-name");
    
    // Initial color setup
    let currentColorHex = "#005B8C"; // Shark Blue

    buttons.forEach(btn => {
        btn.addEventListener("mouseenter", function() {
            const hexColor = this.getAttribute("data-color");
            const colorName = this.getAttribute("data-name");
            
            if (currentColorHex === hexColor) return; // Prevent animating if clicking the same color
            
            // Remove active state from all
            buttons.forEach(b => {
                b.querySelector('.color-swatch').classList.remove('border-white', 'scale-110', 'active-swatch');
                b.querySelector('.color-swatch').classList.add('border-transparent');
                b.querySelector('span:last-child').classList.remove('text-white', 'active-text');
                b.querySelector('span:last-child').classList.add('text-gray-400');
            });

            // Add active state to clicked
            const swatch = this.querySelector('.color-swatch');
            swatch.classList.remove('border-transparent');
            swatch.classList.add('border-white', 'scale-110', 'active-swatch');
            
            const textSpan = this.querySelector('span:last-child');
            textSpan.classList.remove('text-gray-400');
            textSpan.classList.add('text-white', 'active-text');

            // Find old and new images
            const images = document.querySelectorAll('.color-car-img');
            let oldImg, newImg;
            images.forEach(img => {
                if (img.getAttribute('data-color') === currentColorHex) oldImg = img;
                if (img.getAttribute('data-color') === hexColor) newImg = img;
            });
            
            if (oldImg && newImg) {
                // Play acceleration/glitch sound
                const engineSound = new Audio('acceleration.mp3');
                engineSound.volume = 0.6; // Adjust volume here (0.0 to 1.0)
                engineSound.play().catch(err => console.log("Audio failed to play (file might be missing):", err));

                // Remove Tailwind opacity classes so GSAP takes full control
                oldImg.classList.remove('opacity-100');
                newImg.classList.remove('opacity-0');
                
                const tl = gsap.timeline();
                const flash = document.getElementById('glitch-flash');
                
                // Prepare the new image
                tl.set(newImg, { opacity: 0, scale: 1.04 });
                
                // 1. Soft, elegant light flare peaks as the cars swap
                tl.to(flash, { opacity: 0.3, duration: 0.4, ease: "power2.inOut" }, 0);
                
                // 2. Old car gracefully fades out and slightly scales up (moving towards camera)
                tl.to(oldImg, { opacity: 0, scale: 1.02, duration: 0.5, ease: "power2.in" }, 0);
                
                // 3. New car fades in and settles back into perfect focus/position
                tl.to(newImg, { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }, 0.3);
                
                // 4. Light flare gracefully fades away, revealing the new color
                tl.to(flash, { opacity: 0, duration: 0.6, ease: "power2.out" }, 0.3);
                
                // Cleanup
                tl.set(oldImg, { scale: 1 });
                
                currentColorHex = hexColor;
            }
            
            // Animate text change
            gsap.to(colorNameDisplay, {
                opacity: 0,
                y: -10,
                duration: 0.2,
                onComplete: () => {
                    colorNameDisplay.textContent = colorName;
                    gsap.to(colorNameDisplay, {
                        opacity: 1,
                        y: 0,
                        duration: 0.3
                    });
                }
            });
        });
    });
}

function initVideoFrameSequence() {
    const canvas = document.getElementById("hero-canvas");
    const context = canvas.getContext("2d");
    
    // Set canvas resolution to match typical 16:9 1080p for crisp images
    canvas.width = 1920;
    canvas.height = 1080;
    
    const frameCount = 240; // Total number of frames you uploaded
    const currentFrame = index => `images/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.png`;
    
    const images = [];
    const sequence = { frame: 0 };
    
    // Preload all images
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        images.push(img);
    }
    
    // Render the first frame when it loads
    images[0].onload = render;
    
    // GSAP ScrollTrigger to pin the hero section and animate frames
    gsap.to(sequence, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "+=4000", // Increased scroll distance for more granular control over 240 frames
            scrub: 1.5, // Increased scrub smoothing (takes 1.5 seconds to "catch up" to the scroll bar)
            pin: true,
            anticipatePin: 1 // Helps prevent jitter when pinning starts
        },
        onUpdate: render
    });
    
    // Fade out the hero text and buttons as the user starts scrolling
    gsap.to(".hero-content, .absolute.bottom-10", {
        opacity: 0,
        y: -50,
        ease: "power2.inOut",
        scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "+=500", // Fades out quickly in the first 500px of scroll
            scrub: true
        }
    });
    
    function render() {
        context.clearRect(0, 0, canvas.width, canvas.height);
        
        const img = images[sequence.frame];
        if (img && img.complete) {
            // Draw image covering the entire canvas
            // Calculate scale to "object-fit: cover" behavior on canvas
            const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
            const x = (canvas.width / 2) - (img.width / 2) * scale;
            const y = (canvas.height / 2) - (img.height / 2) * scale;
            context.drawImage(img, x, y, img.width * scale, img.height * scale);
        }
    }
}

function initCreatorCard() {
    const container = document.getElementById('creator-hover-container');
    const creatorCard = document.getElementById('creator-card');
    
    let hideTimeout;

    if (container && creatorCard) {
        container.addEventListener('mouseenter', () => {
            clearTimeout(hideTimeout);
            
            const isHidden = creatorCard.classList.contains('hidden');
            if (isHidden) {
                creatorCard.classList.remove('hidden');
                gsap.fromTo(creatorCard, 
                    { opacity: 0, y: 10 }, 
                    { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", overwrite: true }
                );
            } else {
                gsap.to(creatorCard, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", overwrite: true });
            }
        });

        container.addEventListener('mouseleave', () => {
            hideTimeout = setTimeout(() => {
                gsap.to(creatorCard, {
                    opacity: 0,
                    y: 10,
                    duration: 0.2,
                    ease: "power2.in",
                    overwrite: true,
                    onComplete: () => {
                        creatorCard.classList.add('hidden');
                    }
                });
            }, 150); // Small delay to prevent accidental closing when moving mouse slightly off
        });
    }
}
