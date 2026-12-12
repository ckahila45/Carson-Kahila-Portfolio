(() => {

    'use strict';


    // ========================================
    // LIGHT AND DARK MODE
    // ========================================

    const root = document.documentElement;
    const themeButton = document.querySelector('.theme-toggle');

    let theme = 'dark';


    // Retrieve the user's previously selected theme.

    try {

        if (localStorage.getItem('theme') === 'light') {
            theme = 'light';
        }

    } catch {

        // Use dark mode if local storage is unavailable.

    }


    // Apply the current theme and update the button text.

    function applyTheme(value) {

        theme = value;

        root.dataset.theme = value;

        if (themeButton) {

            themeButton.textContent =
                value === 'light' ? 'Dark mode' : 'Light mode';

            themeButton.removeAttribute('aria-pressed');

            themeButton.hidden = false;

        }

    }


    // Apply the saved or default theme.

    applyTheme(theme);


    // Switch between light and dark mode.

    if (themeButton) {

        themeButton.addEventListener('click', () => {

            const newTheme =
                theme === 'dark' ? 'light' : 'dark';

            applyTheme(newTheme);


            // Save the selected theme.

            try {

                localStorage.setItem('theme', newTheme);

            } catch {

                // The theme still works without local storage.

            }

        });

    }


    // ========================================
    // PROJECT CAROUSEL
    // ========================================

    function initializeCarousel() {

        const carousel = document.querySelector('.project-carousel');
        const track = document.querySelector('#project-track');

        const previousButton = document.querySelector('[data-prev]');
        const nextButton = document.querySelector('[data-next]');

        const status = document.querySelector('.carousel-status');


        // Stop if the current page has no carousel.

        if (!carousel || !track || !previousButton || !nextButton) {
            return;
        }


        // Collect the individual project cards.

        const cards = Array.from(
            track.querySelectorAll('.project-card')
        );

        const totalCards = cards.length;

        if (totalCards < 5) {
            return;
        }


        // Check the user's motion preferences.

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        );


        // Carousel state.

        let activeIndex = 0;

        let lastMove = -Infinity;

        let touchStartX = 0;
        let touchStartY = 0;

        let lastSwipe = -Infinity;

        let wheelDistance = 0;
        let lastWheelTime = -Infinity;
        let wheelHandled = false;


        // ========================================
        // CALCULATE CARD POSITIONS
        // ========================================

        function getSlot(index) {

            const half = Math.floor(totalCards / 2);

            return (
                (index - activeIndex + half + totalCards)
                % totalCards
            ) - half;

        }


        // ========================================
        // UPDATE THE CAROUSEL
        // ========================================

        function updateCarousel(announce = true) {

            cards.forEach((card, index) => {

                const newSlot = getSlot(index);

                const oldSlot = card.hasAttribute('data-slot')
                    ? Number(card.dataset.slot)
                    : newSlot;


                // Determine whether the card is wrapping
                // around to the opposite side.

                const isWrapping =
                    Math.abs(newSlot - oldSlot) > 2;


                // Temporarily remove transitions from a
                // wrapping card to prevent it from moving
                // visibly across the entire carousel.

                card.classList.toggle(
                    'is-jumping',
                    isWrapping
                );


                // Assign the card's new position.

                card.dataset.slot = String(newSlot);


                // Identify the centered project.

                if (newSlot === 0) {

                    card.setAttribute('aria-current', 'true');

                } else {

                    card.removeAttribute('aria-current');

                }


                // Hide offscreen cards from screen readers.

                if (Math.abs(newSlot) > 1) {

                    card.setAttribute('aria-hidden', 'true');

                } else {

                    card.removeAttribute('aria-hidden');

                }

            });


            // Announce the active project to screen readers.
            // Nothing is displayed beneath the carousel.

            if (status && announce) {

                const heading = cards[activeIndex].querySelector('h3');

                if (heading) {

                    status.textContent =
                        `Project ${activeIndex + 1} of ${totalCards}: ` +
                        heading.textContent.trim();

                }

            }

        }


        // ========================================
        // ROTATE THE CAROUSEL
        // ========================================

        function moveCarousel(direction) {

            const now = performance.now();

            const transitionTime =
                reducedMotion.matches ? 0 : 450;


            // Prevent overlapping animations when
            // navigation buttons are pressed rapidly.

            if (now - lastMove < transitionTime) {
                return;
            }

            lastMove = now;


            // Wrap the index around continuously.

            activeIndex = (
                activeIndex + direction + totalCards
            ) % totalCards;


            // Update every card's position.

            updateCarousel();

        }


        // ========================================
        // NAVIGATION BUTTONS
        // ========================================

        previousButton.addEventListener('click', () => {

            moveCarousel(-1);

        });


        nextButton.addEventListener('click', () => {

            moveCarousel(1);

        });


        // ========================================
        // CLICKABLE NEIGHBORING CARDS
        // ========================================

        track.addEventListener('click', (event) => {

            if (performance.now() - lastSwipe < 500) {
                return;
            }

            const card = event.target.closest('.project-card');

            if (!card) {
                return;
            }

            const slot = Number(card.dataset.slot);


            // Clicking a neighboring card moves it
            // into the central position.

            if (slot === -1) {

                moveCarousel(-1);

            } else if (slot === 1) {

                moveCarousel(1);

            }

        });


        // ========================================
        // KEYBOARD NAVIGATION
        // ========================================

        track.addEventListener('keydown', (event) => {

            switch (event.key) {

                case 'ArrowLeft':

                    event.preventDefault();

                    moveCarousel(-1);

                    break;


                case 'ArrowRight':

                    event.preventDefault();

                    moveCarousel(1);

                    break;

            }

        });


        // ========================================
        // MOBILE SWIPE NAVIGATION
        // ========================================

        track.addEventListener('touchstart', (event) => {

            if (event.touches.length !== 1) {
                return;
            }

            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;

        }, { passive: true });


        track.addEventListener('touchend', (event) => {

            if (event.touches.length !== 0) {
                return;
            }

            const touchEndX = event.changedTouches[0].clientX;
            const touchEndY = event.changedTouches[0].clientY;

            const horizontalDistance =
                touchStartX - touchEndX;

            const verticalDistance =
                touchStartY - touchEndY;


            // Ignore small movements and vertical scrolling.

            if (
                Math.abs(horizontalDistance) < 45 ||
                Math.abs(horizontalDistance) <=
                Math.abs(verticalDistance) * 1.25
            ) {
                return;
            }

            lastSwipe = performance.now();


            // Swipe left for the next project.
            // Swipe right for the previous project.

            if (horizontalDistance > 0) {

                moveCarousel(1);

            } else {

                moveCarousel(-1);

            }

        }, { passive: true });


        // ========================================
        // TRACKPAD AND HORIZONTAL SCROLLING
        // ========================================

        track.addEventListener('wheel', (event) => {

            // Allow browser zoom gestures.

            if (event.ctrlKey) {
                return;
            }

            let horizontalMovement = event.deltaX;


            // Also support Shift + mouse wheel.

            if (event.shiftKey && horizontalMovement === 0) {

                horizontalMovement = event.deltaY;

            }


            // Allow normal vertical page scrolling.

            if (
                horizontalMovement === 0 ||
                (
                    !event.shiftKey &&
                    Math.abs(horizontalMovement) <=
                    Math.abs(event.deltaY)
                )
            ) {
                return;
            }

            event.preventDefault();

            const now = performance.now();


            // Start a new gesture after a short pause.

            if (now - lastWheelTime > 200) {

                wheelDistance = 0;
                wheelHandled = false;

            }

            lastWheelTime = now;


            // Prevent a single gesture from skipping
            // several project cards.

            if (wheelHandled) {
                return;
            }


            // Normalize scroll wheel movement.

            if (event.deltaMode === 1) {

                horizontalMovement *= 16;

            } else if (event.deltaMode === 2) {

                horizontalMovement *= track.clientWidth;

            }

            wheelDistance += horizontalMovement;


            // Rotate once the gesture passes the threshold.

            if (Math.abs(wheelDistance) >= 35) {

                moveCarousel(wheelDistance > 0 ? 1 : -1);

                wheelHandled = true;
                wheelDistance = 0;

            }

        }, { passive: false });


        // ========================================
        // INITIALIZE THE CAROUSEL
        // ========================================

        // Assign the initial card positions before
        // displaying the enhanced carousel.

        updateCarousel(false);

        carousel.classList.add('is-enhanced');

        previousButton.hidden = false;
        nextButton.hidden = false;

    }

    /*
    AI Prompt:
    Create a scrolling carousel style display for the projects
    */


    // Initialize the project carousel.

    initializeCarousel();

})();