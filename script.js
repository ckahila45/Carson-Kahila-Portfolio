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


        // Stop if the current page does not contain a carousel.

        if (!carousel || !track || !previousButton || !nextButton) {
            return;
        }


        // Collect all project cards.

        const cards = Array.from(
            track.querySelectorAll('.project-card')
        );

        if (cards.length === 0) {
            return;
        }


        // Check the user's motion preferences.

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        );


        let activeIndex = 0;
        let scrollFrame = 0;
        let previousWidth = 0;


        // Enable the carousel controls.

        carousel.classList.add('is-enhanced');

        previousButton.hidden = false;
        nextButton.hidden = false;


        // ========================================
        // CENTER A PROJECT CARD
        // ========================================

        function centerCard(index, animate = true) {

            const targetIndex = Math.max(
                0,
                Math.min(index, cards.length - 1)
            );

            const card = cards[targetIndex];

            const trackRect = track.getBoundingClientRect();
            const cardRect = card.getBoundingClientRect();


            // Find the center of the carousel viewport.

            const trackCenter =
                trackRect.left + track.clientWidth / 2;


            // Find the center of the target card.

            const cardCenter =
                cardRect.left + cardRect.width / 2;


            // Calculate how far the carousel needs to move.

            const targetPosition =
                track.scrollLeft + cardCenter - trackCenter;


            // Keep the target position within the carousel.

            const maximumScroll =
                track.scrollWidth - track.clientWidth;

            const scrollPosition = Math.max(
                0,
                Math.min(targetPosition, maximumScroll)
            );


            // Scroll to the selected project.

            track.scrollTo({

                left: scrollPosition,

                behavior:
                    animate && !reducedMotion.matches
                        ? 'smooth'
                        : 'auto'

            });

        }


        // ========================================
        // UPDATE CARD SIZES AND NAVIGATION
        // ========================================

        function updateCarousel() {

            const trackRect = track.getBoundingClientRect();

            const trackCenter =
                trackRect.left + track.clientWidth / 2;

            let closestIndex = 0;
            let closestDistance = Infinity;


            // Find the project card closest to the center.

            cards.forEach((card, index) => {

                const rect = card.getBoundingClientRect();

                const cardCenter =
                    rect.left + rect.width / 2;

                const distance = Math.abs(
                    trackCenter - cardCenter
                );

                if (distance < closestDistance) {

                    closestDistance = distance;
                    closestIndex = index;

                }

            });


            activeIndex = closestIndex;


            // Apply a different size depending on how far
            // each card is from the centered project.

            cards.forEach((card, index) => {

                const distance = Math.abs(
                    index - activeIndex
                );

                card.dataset.distance = String(
                    Math.min(distance, 2)
                );


                // Identify the current project.

                if (index === activeIndex) {

                    card.setAttribute('aria-current', 'true');

                } else {

                    card.removeAttribute('aria-current');

                }

            });


            // Disable navigation at either end.

            previousButton.disabled = activeIndex === 0;

            nextButton.disabled =
                activeIndex === cards.length - 1;

        }


        // ========================================
        // PREVIOUS AND NEXT BUTTONS
        // ========================================

        previousButton.addEventListener('click', () => {

            centerCard(activeIndex - 1);

        });


        nextButton.addEventListener('click', () => {

            centerCard(activeIndex + 1);

        });


        // ========================================
        // SCROLL EVENT
        // ========================================

        track.addEventListener('scroll', () => {

            if (scrollFrame) {
                return;
            }

            scrollFrame = requestAnimationFrame(() => {

                scrollFrame = 0;

                updateCarousel();

            });

        }, { passive: true });


        // ========================================
        // KEYBOARD NAVIGATION
        // ========================================

        track.addEventListener('keydown', (event) => {

            if (event.target !== track) {
                return;
            }

            switch (event.key) {

                case 'ArrowLeft':

                    event.preventDefault();

                    centerCard(activeIndex - 1);

                    break;


                case 'ArrowRight':

                    event.preventDefault();

                    centerCard(activeIndex + 1);

                    break;


                case 'Home':

                    event.preventDefault();

                    centerCard(0);

                    break;


                case 'End':

                    event.preventDefault();

                    centerCard(cards.length - 1);

                    break;

            }

        });


        // ========================================
        // RESPONSIVE CAROUSEL
        // ========================================

        function handleResize() {

            const currentWidth = track.clientWidth;

            if (currentWidth === previousWidth) {
                return;
            }

            previousWidth = currentWidth;


            // Keep the current project centered
            // when the browser window changes size.

            centerCard(activeIndex, false);

            updateCarousel();

        }


        // Observe changes to the carousel's width.

        if ('ResizeObserver' in window) {

            const resizeObserver = new ResizeObserver(
                handleResize
            );

            resizeObserver.observe(track);

        } else {

            window.addEventListener('resize', handleResize);

        }


        // ========================================
        // INITIAL CAROUSEL POSITION
        // ========================================

        // Start with the middle project on desktop.
        // Start with the first project on smaller screens.

        const startingIndex = window.matchMedia(
            '(min-width: 64rem)'
        ).matches
            ? Math.floor(cards.length / 2)
            : 0;


        activeIndex = startingIndex;

        previousWidth = track.clientWidth;

        centerCard(startingIndex, false);

        updateCarousel();

        requestAnimationFrame(updateCarousel);

    }

    /*
    AI Prompt:
    Create a scrolling carousel style display for the projects
    */


    // Initialize the project carousel.

    initializeCarousel();

})();