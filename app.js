/**
 * JULIUS TRAVELLA Official Website - Application Scripts
 * Manages the interactive components: Music Player, Tour Filters, Modals, Forms and Scroll Effects.
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. NAVIGATION & MOBILE MENU
       ========================================================================== */
    const header = document.getElementById('main-header');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('#nav-menu a');

    // Sticky Header on Scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        highlightActiveSection();
    });

    // Mobile Menu Toggle
    mobileMenuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        const icon = mobileMenuToggle.querySelector('i');
        if (navMenu.classList.contains('active')) {
            icon.className = 'fas fa-xmark';
        } else {
            icon.className = 'fas fa-bars';
        }
    });

    // Close Mobile Menu on Link Click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            mobileMenuToggle.querySelector('i').className = 'fas fa-bars';
        });
    });

    // Active Section Highlight
    const sections = document.querySelectorAll('section');
    function highlightActiveSection() {
        let scrollPosition = window.scrollY + 120; // offset

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }


    /* ==========================================================================
       2. SOUNDCLOUD INTEGRATED AUDIO PLAYER
       ========================================================================== */
    const playerContainer = document.querySelector('.player-container');
    const iframeElement = document.querySelector('.soundcloud-iframe');
    
    // Inizializza l'API del widget SoundCloud se presente
    if (iframeElement && typeof SC !== 'undefined') {
        const widget = SC.Widget(iframeElement);
        
        // Quando la musica parte, avvia l'animazione di rotazione del vinile
        widget.bind(SC.Widget.Events.PLAY, () => {
            playerContainer.classList.add('playing');
        });
        
        // Quando la musica viene messa in pausa, ferma l'animazione
        widget.bind(SC.Widget.Events.PAUSE, () => {
            playerContainer.classList.remove('playing');
        });
        
        // Quando la traccia finisce, ferma l'animazione
        widget.bind(SC.Widget.Events.FINISH, () => {
            playerContainer.classList.remove('playing');
        });
    }


    /* ==========================================================================
       3. TOUR DATE FILTERS
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const tourItems = document.querySelectorAll('.tour-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active filter button
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            // Filter items
            tourItems.forEach(item => {
                const location = item.getAttribute('data-location');
                if (filterValue === 'all' || location === filterValue) {
                    item.style.display = 'flex';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });


    /* ==========================================================================
       4. TICKET BOOKING MODAL
       ========================================================================== */
    const ticketModal = document.getElementById('ticket-modal');
    const closeTicketModal = document.getElementById('close-ticket-modal');
    const buyTicketButtons = document.querySelectorAll('.buy-ticket-btn');
    const ticketForm = document.getElementById('ticket-form');
    const ticketSuccessScreen = document.getElementById('ticket-success');
    const closeSuccessBtn = document.getElementById('btn-close-success');
    
    const modalEventDetails = document.getElementById('modal-event-details');
    const ticketQuantity = document.getElementById('ticket-quantity');
    const ticketUnitPriceEl = document.getElementById('ticket-unit-price');
    const ticketTotalPriceEl = document.getElementById('ticket-total-price');

    let currentUnitPrice = 0;

    // Open Modal
    buyTicketButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const city = btn.getAttribute('data-city');
            const venue = btn.getAttribute('data-venue');
            currentUnitPrice = parseFloat(btn.getAttribute('data-price'));

            modalEventDetails.textContent = `${city} - ${venue}`;
            ticketUnitPriceEl.textContent = `${currentUnitPrice.toFixed(2)} €`;
            updateTotalPrice();

            ticketSuccessScreen.classList.remove('show');
            ticketForm.reset();
            ticketQuantity.value = 2; // default 2
            updateTotalPrice();

            ticketModal.classList.add('show');
        });
    });

    // Close Modal
    function closeModal() {
        ticketModal.classList.remove('show');
    }

    closeTicketModal.addEventListener('click', closeModal);
    closeSuccessBtn.addEventListener('click', closeModal);

    // Click outside to close
    window.addEventListener('click', (e) => {
        if (e.target === ticketModal) {
            closeModal();
        }
    });

    // Update Price on Quantity Change
    ticketQuantity.addEventListener('change', updateTotalPrice);

    function updateTotalPrice() {
        const qty = parseInt(ticketQuantity.value);
        const total = qty * currentUnitPrice;
        ticketTotalPriceEl.textContent = `${total.toFixed(2)} €`;
    }

    // Submit Booking (Mock Action)
    ticketForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const buyerName = document.getElementById('buyer-name').value;
        const buyerEmail = document.getElementById('buyer-email').value;
        const quantity = ticketQuantity.value;

        // Save order to Local Storage
        const order = {
            event: modalEventDetails.textContent,
            quantity: quantity,
            buyerName: buyerName,
            buyerEmail: buyerEmail,
            date: new Date().toISOString()
        };

        const existingOrders = JSON.parse(localStorage.getItem('julius_travella_tickets') || '[]');
        existingOrders.push(order);
        localStorage.setItem('julius_travella_tickets', JSON.stringify(existingOrders));

        // Show Success Screen
        ticketSuccessScreen.classList.add('show');
    });


    /* ==========================================================================
       5. GALLERY LIGHTBOX MODAL
       ========================================================================== */
    const lightbox = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeLightboxBtn = document.getElementById('close-lightbox');
    const prevLightboxBtn = document.getElementById('lightbox-prev');
    const nextLightboxBtn = document.getElementById('lightbox-next');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    let activePhotoIndex = 0;
    const photos = [];

    // Populate photo array
    galleryItems.forEach((item, index) => {
        const img = item.querySelector('img');
        const caption = item.querySelector('.gallery-overlay span').textContent;
        photos.push({
            src: img.getAttribute('src'),
            alt: img.getAttribute('alt'),
            caption: caption
        });

        item.addEventListener('click', () => {
            openLightbox(index);
        });
    });

    function openLightbox(index) {
        activePhotoIndex = index;
        updateLightboxContent();
        lightbox.classList.add('show');
    }

    function updateLightboxContent() {
        const photo = photos[activePhotoIndex];
        lightboxImg.src = photo.src;
        lightboxImg.alt = photo.alt;
        lightboxCaption.textContent = photo.caption;
    }

    function closeLightbox() {
        lightbox.classList.remove('show');
    }

    function nextPhoto() {
        activePhotoIndex = (activePhotoIndex + 1) % photos.length;
        updateLightboxContent();
    }

    function prevPhoto() {
        activePhotoIndex = (activePhotoIndex - 1 + photos.length) % photos.length;
        updateLightboxContent();
    }

    closeLightboxBtn.addEventListener('click', closeLightbox);
    nextLightboxBtn.addEventListener('click', nextPhoto);
    prevLightboxBtn.addEventListener('click', prevPhoto);

    // Keyboard navigation in lightbox
    window.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('show')) return;
        
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') nextPhoto();
        if (e.key === 'ArrowLeft') prevPhoto();
    });

    // Close lightbox on backdrop click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });


    /* ==========================================================================
       6. FORM SUBMISSIONS WITH LOCALSTORAGE DUMP
       ========================================================================== */
    
    // Newsletter Form
    const newsletterForm = document.getElementById('newsletter-form');
    const newsletterSuccess = document.getElementById('newsletter-success');

    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('newsletter-email').value;

        // Save email
        const newsletterList = JSON.parse(localStorage.getItem('julius_travella_newsletter') || '[]');
        newsletterList.push({ email: email, date: new Date().toISOString() });
        localStorage.setItem('julius_travella_newsletter', JSON.stringify(newsletterList));

        // Feedback Animation
        newsletterForm.querySelector('.input-group').style.display = 'none';
        newsletterSuccess.style.display = 'flex';
    });

    // Contact Form
    const contactForm = document.getElementById('contact-form');
    const contactSuccess = document.getElementById('contact-success');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('contact-name').value;
        const email = document.getElementById('contact-email').value;
        const message = document.getElementById('contact-message').value;

        // Save contact message
        const messagesList = JSON.parse(localStorage.getItem('julius_travella_messages') || '[]');
        messagesList.push({
            name: name,
            email: email,
            message: message,
            date: new Date().toISOString()
        });
        localStorage.setItem('julius_travella_messages', JSON.stringify(messagesList));

        // Success display
        contactForm.querySelectorAll('.form-group, button').forEach(el => el.style.display = 'none');
        contactSuccess.style.display = 'flex';
    });


    /* ==========================================================================
       7. SMOOTH SCROLL ENTRANCE ANIMATION (INTERSECTION OBSERVER)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.tour-item, .gallery-item, .newsletter-box, .contact-box, .bio-image-wrapper, .bio-text, .event-image-wrapper, .event-card-content');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Prepare elements for fade-in CSS
    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.25, 0.8, 0.25, 1)';
        revealObserver.observe(el);
    });

    // Add styles to document dynamic animations
    const styleSheet = document.createElement("style");
    styleSheet.innerText = `
        .revealed {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    `;
    document.head.appendChild(styleSheet);
});


