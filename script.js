// ===========================================
// CONFIGURACIÓN GLOBAL
// ===========================================

const CONFIG = {
    whatsappNumber: '50672642968',
    totalImages: 24,
    imagesPerLoad: 6,
    swiperAutoplayDelay: 5000
};

// ===========================================
// 1. IMAGE MODAL (MEJORA 1 - Diseño limpio)
// ===========================================

class ImageModal {
    constructor() {
        this.modal = document.getElementById('imageModal');
        this.currentIndex = 0;
        this.images = [];
        this.init();
    }

    init() {
        this.loadImages();
        this.setupEventListeners();
    }

    loadImages() {
        // Cargar imágenes del portfolio
        const portfolioItems = document.querySelectorAll('.portfolio-item:not(.hidden)');
        
        portfolioItems.forEach((item, index) => {
            const imageDiv = item.querySelector('.portfolio-image');
            if (imageDiv && imageDiv.dataset.src) {
                const title = item.querySelector('.portfolio-overlay h3')?.textContent || `Imagen ${index + 1}`;
                
                this.images.push({
                    src: imageDiv.dataset.src,
                    title: title,
                    category: this.getCategory(index),
                    description: 'Fotografía profesional con luz natural en Costa Rica'
                });
            }
        });
    }

    getCategory(index) {
        const categories = ['Retrato', 'Lifestyle', 'Bodas', 'Hoteles', 'Naturaleza', 'Viajes'];
        return categories[index % categories.length];
    }

    setupEventListeners() {
        // Cerrar modal
        this.modal.querySelector('.modal-close').addEventListener('click', () => this.close());
        this.modal.querySelector('.modal-overlay').addEventListener('click', () => this.close());
        
        // Navegación
        this.modal.querySelector('.modal-prev').addEventListener('click', () => this.prev());
        this.modal.querySelector('.modal-next').addEventListener('click', () => this.next());
        
        // Teclado
        document.addEventListener('keydown', (e) => {
            if (!this.modal.classList.contains('active')) return;
            
            if (e.key === 'Escape') this.close();
            if (e.key === 'ArrowLeft') this.prev();
            if (e.key === 'ArrowRight') this.next();
        });
    }

    open(index) {
        if (this.images.length === 0) {
            this.loadImages();
        }
        
        this.currentIndex = index;
        this.updateModal();
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    close() {
        this.modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    prev() {
        this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
        this.updateModal();
    }

    next() {
        this.currentIndex = (this.currentIndex + 1) % this.images.length;
        this.updateModal();
    }

    updateModal() {
        const image = this.images[this.currentIndex];
        const modalImg = document.getElementById('modalImage');
        const loading = this.modal.querySelector('.image-loading');
        
        if (!image || !modalImg) return;
        
        // Mostrar loading
        modalImg.classList.remove('loaded');
        loading.style.display = 'block';
        
        // Cargar imagen
        const img = new Image();
        img.onload = () => {
            modalImg.src = image.src;
            modalImg.alt = image.title;
            modalImg.classList.add('loaded');
            loading.style.display = 'none';
        };
        img.onerror = () => {
            // Si la imagen falla, usar un placeholder
            modalImg.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60';
            modalImg.alt = 'Imagen no disponible';
            modalImg.classList.add('loaded');
            loading.style.display = 'none';
        };
        img.src = image.src;
        
        // Actualizar información
        document.getElementById('modalTitle').textContent = image.title;
        document.getElementById('modalDescription').textContent = `${image.category} - ${image.description}`;
    }
}

// ===========================================
// 2. LAZY LOADING (MEJORA 2 - Sutil)
// ===========================================

class LazyLoader {
    constructor() {
        this.observer = null;
        this.init();
    }

    init() {
        this.setupObserver();
        this.loadVisibleImages();
    }

    setupObserver() {
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadImage(entry.target);
                    this.observer.unobserve(entry.target);
                }
            });
        }, {
            rootMargin: '50px'
        });
    }

    loadImage(element) {
        if (element.dataset.src) {
            const img = new Image();
            img.onload = () => {
                element.style.backgroundImage = `url('${element.dataset.src}')`;
                element.removeAttribute('data-src');
            };
            img.onerror = () => {
                // Si la imagen falla, usar un placeholder
                element.style.backgroundImage = `url('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60')`;
                element.removeAttribute('data-src');
            };
            img.src = element.dataset.src;
        }
    }

    loadVisibleImages() {
        // Cargar imágenes visibles inmediatamente
        document.querySelectorAll('.portfolio-image[data-src]').forEach((img, index) => {
            if (index < 6) {
                this.loadImage(img);
            } else {
                this.observer.observe(img);
            }
        });
    }
}

// ===========================================
// 3. SMOOTH SCROLL (MEJORA 3 - Mejorado)
// ===========================================

class SmoothScroll {
    constructor() {
        this.init();
    }

    init() {
        this.setupSmoothLinks();
        this.setupScrollAnimations();
    }

    setupSmoothLinks() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (href === '#') return;
                
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const headerHeight = document.querySelector('.header').offsetHeight;
                    const targetPosition = target.offsetTop - headerHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                    
                    // Cerrar menú móvil si está abierto
                    this.closeMobileMenu();
                }
            });
        });
    }

    setupScrollAnimations() {
        const header = document.querySelector('.header');
        
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
            
            // Activar enlaces del menú según sección
            this.updateActiveLink();
        });
    }

    updateActiveLink() {
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let current = '';
        const scrollPos = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    closeMobileMenu() {
        const nav = document.querySelector('.nav');
        const menuToggle = document.querySelector('.menu-toggle');
        
        if (nav && nav.classList.contains('active')) {
            nav.classList.remove('active');
            menuToggle.classList.remove('active');
            
            const lines = document.querySelectorAll('.menu-line');
            lines[0].style.transform = 'none';
            lines[1].style.opacity = '1';
            lines[2].style.transform = 'none';
        }
    }
}

// ===========================================
// 4. ANIMACIONES SUTILES (MEJORA 4)
// ===========================================

class SubtleAnimations {
    constructor() {
        this.init();
    }

    init() {
        this.setupHeroAnimations();
        this.setupScrollAnimations();
        this.setupHoverEffects();
    }

    setupHeroAnimations() {
        // Animación de entrada del hero
        const heroTitle = document.querySelector('.hero-title');
        const heroSubtitle = document.querySelector('.hero-subtitle');
        const heroBtn = document.querySelector('.hero .btn');
        
        if (heroTitle) {
            setTimeout(() => {
                heroTitle.style.opacity = '1';
                heroTitle.style.transform = 'translateY(0)';
            }, 300);
        }
        
        if (heroSubtitle) {
            setTimeout(() => {
                heroSubtitle.style.opacity = '0.9';
                heroSubtitle.style.transform = 'translateY(0)';
            }, 500);
        }
        
        if (heroBtn) {
            setTimeout(() => {
                heroBtn.style.opacity = '1';
                heroBtn.style.transform = 'translateY(0)';
            }, 700);
        }
    }

    setupScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // Observar elementos para animaciones
        document.querySelectorAll('.portfolio-item, .service-card, .package-card, .about-grid, .contact-grid').forEach(el => {
            observer.observe(el);
        });
    }

    setupHoverEffects() {
        // Efectos hover suaves
        document.querySelectorAll('.service-card, .package-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
            });
        });
    }
}

// ===========================================
// 5. WHATSAPP MEJORADO (MEJORA 5)
// ===========================================

class WhatsAppManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupFloatButton();
        this.setupContactForm();
    }

    setupFloatButton() {
        const floatBtn = document.querySelector('.whatsapp-float');
        
        if (floatBtn) {
            // Animación de entrada
            setTimeout(() => {
                floatBtn.classList.add('loaded');
            }, 1500);
            
            // Pulsar cada 20 segundos
            setInterval(() => {
                if (document.visibilityState === 'visible') {
                    floatBtn.style.animation = 'pulse 1s';
                    setTimeout(() => {
                        floatBtn.style.animation = '';
                    }, 1000);
                }
            }, 20000);
        }
    }

    setupContactForm() {
        const form = document.getElementById('contactForm');
        
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const name = document.getElementById('name').value.trim();
                const email = document.getElementById('email').value.trim();
                const message = document.getElementById('message').value.trim();
                
                // Validación básica
                if (!name || !email || !message) {
                    this.showMessage('Por favor, completa todos los campos', 'error');
                    return;
                }
                
                if (!this.isValidEmail(email)) {
                    this.showMessage('Por favor, ingresa un email válido', 'error');
                    return;
                }
                
                const formattedMessage = this.formatMessage(name, email, message);
                const whatsappUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(formattedMessage)}`;
                
                // Abrir WhatsApp en una nueva pestaña
                window.open(whatsappUrl, '_blank');
                
                // Limpiar formulario
                form.reset();
                
                // Mostrar mensaje de éxito
                this.showMessage('¡Redirigiendo a WhatsApp...', 'success');
            });
        }
    }

    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    formatMessage(name, email, message) {
        const lang = localStorage.getItem('preferredLang') || 'es';
        const date = new Date().toLocaleDateString();
        
        if (lang === 'es') {
            return `¡Hola Johan! 👋\n\n*Nuevo mensaje del sitio web:*\n📅 Fecha: ${date}\n\n👤 *Nombre:* ${name}\n📧 *Email:* ${email}\n\n💬 *Mensaje:*\n${message}\n\n_Enviado desde johanpicado.com_`;
        } else {
            return `Hello Johan! 👋\n\n*New message from website:*\n📅 Date: ${date}\n\n👤 *Name:* ${name}\n📧 *Email:* ${email}\n\n💬 *Message:*\n${message}\n\n_Sent from johanpicado.com_`;
        }
    }

    showMessage(text, type) {
        // Remover mensajes anteriores
        const existingMessage = document.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const messageEl = document.createElement('div');
        messageEl.className = `form-message ${type}`;
        messageEl.textContent = text;
        
        const form = document.getElementById('contactForm');
        if (form) {
            form.parentNode.insertBefore(messageEl, form.nextSibling);
            
            setTimeout(() => {
                messageEl.style.opacity = '0';
                setTimeout(() => messageEl.remove(), 300);
            }, 3000);
        }
    }
}

// ===========================================
// 6. BOOKING CALENDAR (MEJORA 6 - Minimalista)
// ===========================================

class BookingCalendar {
    constructor() {
        this.overlay = document.getElementById('bookingOverlay');
        this.selectedDate = null;
        this.selectedTime = null;
        this.selectedPackage = null;
        this.currentMonth = new Date().getMonth();
        this.currentYear = new Date().getFullYear();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.generateCalendar();
    }

    setupEventListeners() {
        // Abrir calendario
        document.querySelectorAll('.open-calendar').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.selectedPackage = e.target.dataset.package;
                this.open();
            });
        });
        
        // Cerrar calendario
        this.overlay.querySelector('.booking-close').addEventListener('click', () => this.close());
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) this.close();
        });
        
        // Confirmar reserva
        document.getElementById('confirmBooking').addEventListener('click', () => this.confirmBooking());
    }

    open() {
        this.overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        this.generateCalendar();
    }

    close() {
        this.overlay.classList.remove('active');
        document.body.style.overflow = '';
        this.selectedDate = null;
        this.selectedTime = null;
    }

    generateCalendar() {
        const today = new Date();
        const year = this.currentYear;
        const month = this.currentMonth;
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        
        let html = `
            <div class="calendar-header">
                <button class="calendar-prev">←</button>
                <h4>${this.getMonthName(month)} ${year}</h4>
                <button class="calendar-next">→</button>
            </div>
            <div class="calendar-grid">
                <div class="calendar-day">Do</div>
                <div class="calendar-day">Lu</div>
                <div class="calendar-day">Ma</div>
                <div class="calendar-day">Mi</div>
                <div class="calendar-day">Ju</div>
                <div class="calendar-day">Vi</div>
                <div class="calendar-day">Sa</div>
        `;
        
        // Días vacíos al inicio
        for (let i = 0; i < firstDay.getDay(); i++) {
            html += '<div class="calendar-date"></div>';
        }
        
        // Días del mes
        for (let day = 1; day <= daysInMonth; day++) {
            const currentDate = new Date(year, month, day);
            const isPast = currentDate < today;
            const isToday = currentDate.toDateString() === today.toDateString();
            const isSelected = this.selectedDate && 
                currentDate.toDateString() === this.selectedDate.toDateString();
            
            let classes = 'calendar-date';
            if (isPast) classes += ' disabled';
            if (isToday) classes += ' today';
            if (isSelected) classes += ' selected';
            
            html += `<div class="${classes}" data-date="${currentDate.toISOString()}">${day}</div>`;
        }
        
        html += '</div>';
        
        const calendarEl = document.getElementById('bookingCalendar');
        if (calendarEl) {
            calendarEl.innerHTML = html;
            
            // Event listeners para navegación
            calendarEl.querySelector('.calendar-prev').addEventListener('click', () => {
                this.currentMonth--;
                if (this.currentMonth < 0) {
                    this.currentMonth = 11;
                    this.currentYear--;
                }
                this.generateCalendar();
            });
            
            calendarEl.querySelector('.calendar-next').addEventListener('click', () => {
                this.currentMonth++;
                if (this.currentMonth > 11) {
                    this.currentMonth = 0;
                    this.currentYear++;
                }
                this.generateCalendar();
            });
            
            // Event listeners para selección de fecha
            calendarEl.querySelectorAll('.calendar-date:not(.disabled)').forEach(dateEl => {
                dateEl.addEventListener('click', () => {
                    const date = new Date(dateEl.dataset.date);
                    this.selectDate(date);
                });
            });
        }
    }

    selectDate(date) {
        this.selectedDate = date;
        this.generateTimeSlots();
        
        // Actualizar UI
        document.querySelectorAll('.calendar-date').forEach(el => {
            el.classList.remove('selected');
        });
        
        const dateString = date.toISOString();
        const selectedEl = document.querySelector(`[data-date="${dateString}"]`);
        if (selectedEl) {
            selectedEl.classList.add('selected');
        }
    }

    generateTimeSlots() {
        const slots = [];
        const startHour = 9;
        const endHour = 18;
        
        for (let hour = startHour; hour < endHour; hour++) {
            slots.push(`${hour}:00`);
            slots.push(`${hour}:30`);
        }
        
        let html = '';
        slots.forEach(slot => {
            // Simular disponibilidad (70% disponible)
            const isBooked = Math.random() < 0.3;
            const classes = isBooked ? 'time-slot booked' : 'time-slot';
            const isSelected = this.selectedTime === slot;
            
            html += `<div class="${classes}${isSelected ? ' selected' : ''}" data-time="${slot}">${slot}</div>`;
        });
        
        const timeSlotsEl = document.getElementById('timeSlots');
        if (timeSlotsEl) {
            timeSlotsEl.innerHTML = html;
            
            // Event listeners para selección de hora
            timeSlotsEl.querySelectorAll('.time-slot:not(.booked)').forEach(slotEl => {
                slotEl.addEventListener('click', () => {
                    this.selectTime(slotEl.dataset.time);
                });
            });
        }
    }

    selectTime(time) {
        this.selectedTime = time;
        
        // Actualizar UI
        document.querySelectorAll('.time-slot').forEach(el => {
            el.classList.remove('selected');
        });
        
        const selectedEl = document.querySelector(`[data-time="${time}"]`);
        if (selectedEl) {
            selectedEl.classList.add('selected');
        }
    }

    confirmBooking() {
        const lang = localStorage.getItem('preferredLang') || 'es';
        
        if (!this.selectedDate || !this.selectedTime || !this.selectedPackage) {
            const message = lang === 'es' 
                ? 'Por favor selecciona una fecha, hora y paquete'
                : 'Please select a date, time and package';
            alert(message);
            return;
        }
        
        const packageNames = {
            'basic': lang === 'es' ? 'Básico' : 'Basic',
            'standard': lang === 'es' ? 'Estándar' : 'Standard',
            'premium': lang === 'es' ? 'Premium' : 'Premium'
        };
        
        const formattedDate = this.selectedDate.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US');
        const message = lang === 'es' 
            ? `¡Hola Johan! Me gustaría reservar el paquete ${packageNames[this.selectedPackage]} para el ${formattedDate} a las ${this.selectedTime}. ¿Está disponible?`
            : `Hello Johan! I would like to book the ${packageNames[this.selectedPackage]} package for ${formattedDate} at ${this.selectedTime}. Is it available?`;
        
        const whatsappUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
        
        this.close();
    }

    getMonthName(month) {
        const lang = localStorage.getItem('preferredLang') || 'es';
        
        if (lang === 'es') {
            const months = [
                'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
            ];
            return months[month];
        } else {
            const months = [
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
            ];
            return months[month];
        }
    }
}

// ===========================================
// 7. IMAGE ZOOM ON HOVER (MEJORA 7 - Sutil)
// ===========================================

class ImageZoom {
    constructor() {
        this.init();
    }

    init() {
        this.setupZoomEffects();
    }

    setupZoomEffects() {
        document.querySelectorAll('.portfolio-item').forEach((item, index) => {
            const image = item.querySelector('.portfolio-image');
            
            item.addEventListener('mouseenter', () => {
                if (image) {
                    image.style.transform = 'scale(1.05)';
                    image.style.transition = 'transform 0.6s ease';
                }
            });
            
            item.addEventListener('mouseleave', () => {
                if (image) {
                    image.style.transform = 'scale(1)';
                }
            });
            
            // Abrir modal al hacer clic
            item.addEventListener('click', () => {
                window.imageModal.open(index);
            });
        });
    }
}

// ===========================================
// SISTEMA DE IDIOMAS
// ===========================================

class LanguageManager {
    constructor() {
        this.currentLang = localStorage.getItem('preferredLang') || 'es';
        this.init();
    }

    init() {
        this.setLanguage(this.currentLang);
        this.setupEventListeners();
        this.updateYear();
    }

    setLanguage(lang) {
        this.currentLang = lang;
        localStorage.setItem('preferredLang', lang);
        
        // Actualizar botones de idioma
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.lang === lang) {
                btn.classList.add('active');
            }
        });
        
        // Actualizar textos
        this.updateTexts(lang);
        this.updatePlaceholders(lang);
    }

    updateTexts(lang) {
        document.querySelectorAll('[data-es], [data-en]').forEach(element => {
            const text = element.dataset[lang];
            if (text) {
                element.textContent = text;
            }
        });
    }

    updatePlaceholders(lang) {
        document.querySelectorAll('[data-es-placeholder], [data-en-placeholder]').forEach(input => {
            const placeholder = input.dataset[`${lang}Placeholder`];
            if (placeholder) {
                input.placeholder = placeholder;
            }
        });
    }

    setupEventListeners() {
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setLanguage(btn.dataset.lang);
            });
        });
    }

    updateYear() {
        document.getElementById('currentYear').textContent = new Date().getFullYear();
    }
}

// ===========================================
// NAVEGACIÓN Y MENÚ MÓVIL
// ===========================================

class NavigationManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupMobileMenu();
        this.setupActiveLinks();
    }

    setupMobileMenu() {
        const menuToggle = document.querySelector('.menu-toggle');
        const nav = document.querySelector('.nav');
        
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                nav.classList.toggle('active');
                menuToggle.classList.toggle('active');
                
                // Animación de hamburguesa
                const lines = menuToggle.querySelectorAll('.menu-line');
                if (nav.classList.contains('active')) {
                    lines[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                    lines[1].style.opacity = '0';
                    lines[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
                } else {
                    lines[0].style.transform = 'none';
                    lines[1].style.opacity = '1';
                    lines[2].style.transform = 'none';
                }
            });
        }
        
        // Cerrar menú al hacer clic fuera
        document.addEventListener('click', (e) => {
            const nav = document.querySelector('.nav');
            const menuToggle = document.querySelector('.menu-toggle');
            
            if (nav && nav.classList.contains('active') && 
                !nav.contains(e.target) && 
                menuToggle && !menuToggle.contains(e.target)) {
                nav.classList.remove('active');
                menuToggle.classList.remove('active');
                
                const lines = document.querySelectorAll('.menu-line');
                lines[0].style.transform = 'none';
                lines[1].style.opacity = '1';
                lines[2].style.transform = 'none';
            }
        });
    }

    setupActiveLinks() {
        // Se maneja en SmoothScroll
    }
}

// ===========================================
// LOAD MORE IMAGES
// ===========================================

class LoadMoreImages {
    constructor() {
        this.currentCount = 6;
        this.init();
    }

    init() {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => this.loadMore());
        }
    }

    loadMore() {
        const hiddenItems = document.querySelectorAll('.portfolio-item.hidden');
        const itemsToShow = Math.min(CONFIG.imagesPerLoad, hiddenItems.length);
        
        for (let i = 0; i < itemsToShow; i++) {
            if (hiddenItems[i]) {
                hiddenItems[i].classList.remove('hidden');
                this.currentCount++;
                
                // Lazy load la imagen
                const imageDiv = hiddenItems[i].querySelector('.portfolio-image');
                if (imageDiv && imageDiv.dataset.src) {
                    const img = new Image();
                    img.onload = () => {
                        imageDiv.style.backgroundImage = `url('${imageDiv.dataset.src}')`;
                    };
                    img.src = imageDiv.dataset.src;
                }
            }
        }
        
        // Ocultar botón si no hay más imágenes
        const remaining = document.querySelectorAll('.portfolio-item.hidden').length;
        if (remaining === 0) {
            document.getElementById('loadMoreBtn').style.display = 'none';
        }
    }
}

// ===========================================
// SWIPER MANAGER
// ===========================================

class SwiperManager {
    constructor() {
        this.swiper = null;
        this.init();
    }

    init() {
        this.initSwiper();
    }

    initSwiper() {
        if (document.querySelector('.hero-swiper')) {
            this.swiper = new Swiper('.hero-swiper', {
                direction: 'horizontal',
                loop: true,
                speed: 800,
                autoplay: {
                    delay: CONFIG.swiperAutoplayDelay,
                    disableOnInteraction: false,
                },
                effect: 'fade',
                fadeEffect: {
                    crossFade: true
                },
                pagination: {
                    el: '.hero-pagination',
                    clickable: true,
                },
                navigation: {
                    nextEl: '.hero-next',
                    prevEl: '.hero-prev',
                },
                on: {
                    init: () => {
                        this.setupVideoControls();
                        this.setupAutoplayControl();
                    },
                    slideChange: () => {
                        this.handleSlideChange();
                    }
                }
            });
        }
    }

    setupVideoControls() {
        document.querySelectorAll('.hero-video').forEach(video => {
            const slide = video.closest('.swiper-slide');
            const playBtn = slide?.querySelector('.play-pause-btn');
            const muteBtn = slide?.querySelector('.mute-btn');
            
            if (playBtn) {
                playBtn.addEventListener('click', () => {
                    if (video.paused) {
                        video.play();
                        playBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>';
                    } else {
                        video.pause();
                        playBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
                    }
                });
            }
            
            if (muteBtn) {
                muteBtn.addEventListener('click', () => {
                    video.muted = !video.muted;
                    muteBtn.innerHTML = video.muted ? 
                        '<svg viewBox="0 0 24 24"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>' :
                        '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
                });
            }
        });
    }

    setupAutoplayControl() {
        const autoplayBtn = document.querySelector('.autoplay-btn');
        if (autoplayBtn && this.swiper) {
            const playIcon = autoplayBtn.querySelector('.play-icon');
            const pauseIcon = autoplayBtn.querySelector('.pause-icon');
            
            autoplayBtn.addEventListener('click', () => {
                if (this.swiper.autoplay.running) {
                    this.swiper.autoplay.stop();
                    if (playIcon) playIcon.style.display = 'block';
                    if (pauseIcon) pauseIcon.style.display = 'none';
                } else {
                    this.swiper.autoplay.start();
                    if (playIcon) playIcon.style.display = 'none';
                    if (pauseIcon) pauseIcon.style.display = 'block';
                }
            });
            
            // Estado inicial
            if (this.swiper.autoplay.running) {
                if (playIcon) playIcon.style.display = 'none';
                if (pauseIcon) pauseIcon.style.display = 'block';
            }
        }
    }

    handleSlideChange() {
        // Pausar videos en slides no activos
        document.querySelectorAll('.hero-video').forEach(video => {
            const slide = video.closest('.swiper-slide');
            if (!slide.classList.contains('swiper-slide-active') && !video.paused) {
                video.pause();
                const playBtn = slide.querySelector('.play-pause-btn');
                if (playBtn) {
                    playBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
                }
            }
        });
    }
}

// ===========================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ===========================================

class App {
    constructor() {
        this.swiperManager = null;
        this.init();
    }

    init() {
        // Preloader
        this.setupPreloader();
        
        // Inicializar componentes
        window.languageManager = new LanguageManager();
        window.navigationManager = new NavigationManager();
        window.smoothScroll = new SmoothScroll();
        window.swiperManager = new SwiperManager();
        
        // Inicializar las 7 mejoras
        window.imageModal = new ImageModal();
        window.lazyLoader = new LazyLoader();
        window.subtleAnimations = new SubtleAnimations();
        window.whatsappManager = new WhatsAppManager();
        window.bookingCalendar = new BookingCalendar();
        window.imageZoom = new ImageZoom();
        window.loadMoreImages = new LoadMoreImages();
        
        // Setup adicional
        this.setupScrollIndicator();
        
        // Evento de carga completa
        window.addEventListener('load', () => {
            this.onLoadComplete();
        });
    }

    setupPreloader() {
        const preloader = document.getElementById('pageLoader');
        
        if (preloader) {
            // Ocultar preloader después de 1 segundo
            setTimeout(() => {
                preloader.style.opacity = '0';
                setTimeout(() => {
                    preloader.style.display = 'none';
                }, 500);
            }, 1000);
        }
    }

    setupScrollIndicator() {
        const scrollIndicator = document.querySelector('.scroll-indicator');
        if (scrollIndicator) {
            scrollIndicator.addEventListener('click', () => {
                window.scrollTo({
                    top: window.innerHeight,
                    behavior: 'smooth'
                });
            });
        }
    }

    onLoadComplete() {
        console.log('✅ Sitio web cargado correctamente');
        
        // Añadir estilos dinámicos
        this.addDynamicStyles();
    }

    addDynamicStyles() {
        const styles = `
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.05); }
                100% { transform: scale(1); }
            }
            
            .portfolio-item.fade-in {
                animation: fadeIn 0.5s ease forwards;
            }
            
            .service-card.fade-in {
                animation: fadeIn 0.5s ease forwards 0.2s;
            }
            
            .package-card.fade-in {
                animation: fadeIn 0.5s ease forwards 0.4s;
            }
        `;
        
        const styleSheet = document.createElement('style');
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);
    }
}

// ===========================================
// INICIAR APLICACIÓN
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    // Inicializar aplicación
    window.app = new App();
});

// Manejar errores globales
window.addEventListener('error', (e) => {
    console.error('Error en la aplicación:', e.error);
});