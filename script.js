(() => {
    'use strict';


    // ========================================
    // LIGHT AND DARK MODE
    // ========================================

    // Keep the visitor's theme preference across pages
    // when local storage is available.

    const root = document.documentElement;
    const themeButton = document.querySelector('.theme-toggle');

    let theme = 'dark';

    try {
        if (localStorage.getItem('theme') === 'light') {
            theme = 'light';
        }
    } catch {
        // The default theme still works if storage is blocked.
    }


    // Apply the current theme.

    function applyTheme(value) {
        theme = value;
        root.dataset.theme = value;

        if (themeButton) {
            themeButton.setAttribute(
                'aria-pressed',
                String(value === 'light')
            );

            themeButton.hidden = false;
        }
    }

    applyTheme(theme);


    // Switch between light and dark mode.

    if (themeButton) {
        themeButton.addEventListener('click', () => {

            applyTheme(theme === 'dark' ? 'light' : 'dark');

            try {
                localStorage.setItem('theme', theme);
            } catch {
                // Local storage is optional.
            }

        });
    }


    // ========================================
    // PROJECT CAROUSEL
    // ========================================

    // The carousel is a horizontally scrollable list
    // without JavaScript.
    //
    // Buttons supplement native touch, trackpad,
    // scrollbar, and keyboard scrolling.

    const track = document.querySelector('#project-track');
    const controls = document.querySelector('.carousel-controls');
    const previous = document.querySelector('[data-prev]');
    const next = document.querySelector('[data-next]');
    const status = document.querySelector('.carousel-status');


    // Stop if the current page does not contain a carousel.

    if (!track || !controls || !previous || !next || !status) {
        return;
    }


    // Collect all project cards.

    const cards = Array.from(
        track.querySelectorAll('.project-card')
    );


    // Check the visitor's reduced-motion preference.

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    const tolerance = 3;

    let frame = 0;


    // ========================================
    // UPDATE CAROUSEL CONTROLS
    // ========================================

    function updateControls() {

        const maxScroll = Math.max(
            0,
            track.scrollWidth - track.clientWidth
        );


        // Disable the previous button at the beginning.

        previous.disabled = track.scrollLeft <= tolerance;


        // Disable the next button at the end.

        next.disabled = track.scrollLeft >= maxScroll - tolerance;


        // Determine which cards are fully visible.

        const viewport = track.getBoundingClientRect();

        const fullyVisible = cards.map((card, index) => {

            const rect = card.getBoundingClientRect();

            return rect.left >= viewport.left - tolerance &&
                rect.right <= viewport.right + tolerance
                ? index + 1
                : 0;

        }).filter(Boolean);


        // Update the visible project counter.

        const label = fullyVisible.length > 1
            ? `Projects ${fullyVisible[0]}–${fullyVisible[fullyVisible.length - 1]} of ${cards.length}`
            : fullyVisible.length === 1
                ? `Project ${fullyVisible[0]} of ${cards.length}`
                : '';


        // Only update the status when it changes.

        if (label && status.textContent !== label) {
            status.textContent = label;
        }

    }


    // ========================================
    // CAROUSEL MOVEMENT
    // ========================================

    function move(direction) {

        const maxScroll = Math.max(
            0,
            track.scrollWidth - track.clientWidth
        );

        const origin = cards[0].offsetLeft;


        // Calculate the scroll position of each card.

        const stops = [
            ...new Set(
                cards.map(card =>
                    Math.min(
                        maxScroll,
                        card.offsetLeft - origin
                    )
                )
            )
        ];

        const current = track.scrollLeft;


        // Find the next or previous card position.

        const target = direction > 0
            ? stops.find(stop => stop > current + tolerance)
            : [...stops].reverse().find(
                stop => stop < current - tolerance
            );


        // Scroll to the target position.
        // Disable animated scrolling when reduced motion
        // is enabled.

        track.scrollTo({
            left: target ?? (direction > 0 ? maxScroll : 0),
            behavior: reducedMotion.matches ? 'instant' : 'smooth'
        });

    }


    // ========================================
    // EVENT LISTENERS
    // ========================================

    // Previous project button.

    previous.addEventListener('click', () => move(-1));


    // Next project button.

    next.addEventListener('click', () => move(1));


    

    track.addEventListener('scroll', () => {

        if (frame) {
            return;
        }

        frame = requestAnimationFrame(() => {

            frame = 0;
            updateControls();

        });

    }, { passive: true });


    

    if ('ResizeObserver' in window) {

        new ResizeObserver(updateControls).observe(track);

    } else {

        window.addEventListener('resize', updateControls);

    }


    // ========================================
    // INITIALIZE CAROUSEL
    // ========================================

    controls.hidden = false;
    status.hidden = false;

    updateControls();

})();