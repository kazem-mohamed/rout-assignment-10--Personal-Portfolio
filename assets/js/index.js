
// Navigation active state handler
function initActiveNavLinks() {
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const sections = document.querySelectorAll('section[id]');

  function updateActiveLink() {
    let currentSection = '';
    const scrollPosition = window.scrollY + 200;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        currentSection = sectionId;
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('text-primary');
      const href = link.getAttribute('href');
      if (href === `#${currentSection}`) {
        link.classList.add('text-primary');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink);
  updateActiveLink();
}

// Theme switcher with localStorage persistence
function initThemeToggle() {
  const themeToggleBtn = document.getElementById('theme-toggle-button');
  const html = document.documentElement;

  const currentTheme = localStorage.getItem('theme') || 'light';
  if (currentTheme === 'dark') {
    html.classList.add('dark');
    themeToggleBtn.setAttribute('aria-pressed', 'true');
  }

  themeToggleBtn.addEventListener('click', () => {
    html.classList.toggle('dark');
    const isDark = html.classList.contains('dark');
    
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  });
}

// Portfolio filtering system
function initPortfolioFilter() {
  const filterButtons = document.querySelectorAll('.portfolio-filter');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      const filterValue = button.getAttribute('data-filter');

      // Reset all buttons
      filterButtons.forEach(btn => {
        btn.classList.remove('active', 'bg-linear-to-r', 'from-primary', 'to-secondary', 'text-white');
        btn.classList.add('bg-white', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300');
        btn.setAttribute('aria-pressed', 'false');
      });
      
      // Activate clicked button
      button.classList.add('active', 'bg-linear-to-r', 'from-primary', 'to-secondary', 'text-white');
      button.classList.remove('bg-white', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300');
      button.setAttribute('aria-pressed', 'true');

      // Filter items with animation
      portfolioItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        
        if (filterValue === 'all' || itemCategory === filterValue) {
          item.style.display = 'block';
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 10);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.8)';
          setTimeout(() => {
            item.style.display = 'none';
          }, 300);
        }
      });
    });
  });

  portfolioItems.forEach(item => {
    item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
  });
}

// Testimonials carousel with RTL support
function initTestimonialsCarousel() {
  const carousel = document.getElementById('testimonials-carousel');
  const prevBtn = document.getElementById('prev-testimonial');
  const nextBtn = document.getElementById('next-testimonial');
  const indicators = document.querySelectorAll('.carousel-indicator');
  const cards = document.querySelectorAll('.testimonial-card');
  
  if (!carousel || !prevBtn || !nextBtn || cards.length === 0) return;

  let currentIndex = 0;
  let cardsPerView = getCardsPerView();
  const totalCards = cards.length;
  const maxIndex = totalCards - cardsPerView;

  function getCardsPerView() {
    const width = window.innerWidth;
    if (width >= 1024) return 3;
    if (width >= 640) return 2;
    return 1;
  }

  function updateCarousel(animated = true) {
    const cardWidth = cards[0].offsetWidth;
    const gap = 32;
    const moveDistance = (cardWidth + gap) * currentIndex;
    
    carousel.style.transition = animated ? 'transform 0.5s ease-in-out' : 'none';
    carousel.style.transform = `translateX(${moveDistance}px)`;
    
    updateIndicators();
    updateButtons();
  }

  function updateIndicators() {
    const activeIndicator = Math.floor(currentIndex / cardsPerView);
    
    indicators.forEach((indicator, index) => {
      indicator.classList.remove('bg-accent', 'w-8');
      indicator.classList.add('bg-slate-400', 'dark:bg-slate-600', 'w-3');
      indicator.setAttribute('aria-selected', 'false');
      
      if (index === activeIndicator) {
        indicator.classList.remove('bg-slate-400', 'dark:bg-slate-600', 'w-3');
        indicator.classList.add('bg-accent', 'w-8');
        indicator.setAttribute('aria-selected', 'true');
      }
    });
  }

  function updateButtons() {
    if (currentIndex === 0) {
      prevBtn.classList.add('opacity-50', 'cursor-not-allowed');
      prevBtn.disabled = true;
    } else {
      prevBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      prevBtn.disabled = false;
    }
    
    if (currentIndex >= maxIndex) {
      nextBtn.classList.add('opacity-50', 'cursor-not-allowed');
      nextBtn.disabled = true;
    } else {
      nextBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      nextBtn.disabled = false;
    }
  }

  function nextSlide() {
    if (currentIndex < maxIndex) {
      currentIndex++;
      updateCarousel();
    }
  }

  function prevSlide() {
    if (currentIndex > 0) {
      currentIndex--;
      updateCarousel();
    }
  }

  function goToSlide(indicatorIndex) {
    const targetIndex = indicatorIndex * cardsPerView;
    if (targetIndex >= 0 && targetIndex <= maxIndex) {
      currentIndex = targetIndex;
      updateCarousel();
    }
  }

  nextBtn.addEventListener('click', nextSlide);
  prevBtn.addEventListener('click', prevSlide);

  indicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => goToSlide(index));
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') nextSlide();
    if (e.key === 'ArrowRight') prevSlide();
  });

  // Touch swipe support
  let touchStartX = 0;
  let touchEndX = 0;

  carousel.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  carousel.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  }

  // Handle window resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const newCardsPerView = getCardsPerView();
      if (newCardsPerView !== cardsPerView) {
        cardsPerView = newCardsPerView;
        const newMaxIndex = totalCards - cardsPerView;
        if (currentIndex > newMaxIndex) {
          currentIndex = newMaxIndex;
        }
        updateCarousel(false);
      }
    }, 250);
  });

  // Auto-rotation
  let autoplayInterval;
  const autoplayDelay = 5000;

  function startAutoplay() {
    autoplayInterval = setInterval(() => {
      if (currentIndex >= maxIndex) {
        currentIndex = 0;
      } else {
        currentIndex++;
      }
      updateCarousel();
    }, autoplayDelay);
  }

  function stopAutoplay() {
    clearInterval(autoplayInterval);
  }

  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);
  prevBtn.addEventListener('click', stopAutoplay);
  nextBtn.addEventListener('click', stopAutoplay);
  indicators.forEach(indicator => {
    indicator.addEventListener('click', stopAutoplay);
  });

  startAutoplay();
  updateCarousel(false);
}

// Settings panel controller
function initCustomizationSidebar() {
  const settingsToggle = document.getElementById('settings-toggle');
  const settingsSidebar = document.getElementById('settings-sidebar');
  const closeSettings = document.getElementById('close-settings');
  const resetSettings = document.getElementById('reset-settings');
  const body = document.body;

  function toggleSidebar() {
    const isOpen = !settingsSidebar.classList.contains('translate-x-full');
    
    if (isOpen) {
      settingsSidebar.classList.add('translate-x-full');
      settingsToggle.setAttribute('aria-expanded', 'false');
      settingsSidebar.setAttribute('aria-hidden', 'true');
    } else {
      settingsSidebar.classList.remove('translate-x-full');
      settingsToggle.setAttribute('aria-expanded', 'true');
      settingsSidebar.setAttribute('aria-hidden', 'false');
    }
  }

  settingsToggle.addEventListener('click', toggleSidebar);
  closeSettings.addEventListener('click', toggleSidebar);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !settingsSidebar.classList.contains('translate-x-full')) {
      toggleSidebar();
    }
  });

  // Font switcher
  const fontOptions = document.querySelectorAll('.font-option');
  const currentFont = localStorage.getItem('font') || 'tajawal';
  
  body.classList.add(`font-${currentFont}`);
  fontOptions.forEach(option => {
    if (option.getAttribute('data-font') === currentFont) {
      option.classList.add('active', 'border-primary', 'bg-primary/10');
      option.setAttribute('aria-checked', 'true');
    }
  });

  fontOptions.forEach(option => {
    option.addEventListener('click', () => {
      const selectedFont = option.getAttribute('data-font');
      
      fontOptions.forEach(opt => {
        const font = opt.getAttribute('data-font');
        body.classList.remove(`font-${font}`);
        opt.classList.remove('active', 'border-primary', 'bg-primary/10');
        opt.setAttribute('aria-checked', 'false');
      });
      
      body.classList.add(`font-${selectedFont}`);
      option.classList.add('active', 'border-primary', 'bg-primary/10');
      option.setAttribute('aria-checked', 'true');
      
      localStorage.setItem('font', selectedFont);
    });
  });

  // Color theme picker
  const themeColorsGrid = document.getElementById('theme-colors-grid');
  const colorThemes = [
    { name: 'blue', primary: '#6366f1', secondary: '#8b5cf6', accent: '#ec4899' },
    { name: 'green', primary: '#10b981', secondary: '#14b8a6', accent: '#06b6d4' },
    { name: 'orange', primary: '#f97316', secondary: '#ef4444', accent: '#f59e0b' },
    { name: 'purple', primary: '#8b5cf6', secondary: '#a855f7', accent: '#d946ef' },
    { name: 'pink', primary: '#ec4899', secondary: '#f43f5e', accent: '#fb7185' },
    { name: 'red', primary: '#ef4444', secondary: '#dc2626', accent: '#f87171' },
    { name: 'cyan', primary: '#06b6d4', secondary: '#0891b2', accent: '#22d3ee' },
    { name: 'yellow', primary: '#f59e0b', secondary: '#eab308', accent: '#fbbf24' }
  ];

  const currentTheme = localStorage.getItem('colorTheme') || 'blue';

  colorThemes.forEach(theme => {
    const colorBtn = document.createElement('button');
    colorBtn.className = `color-option w-12 h-12 rounded-xl border-2 border-transparent hover:scale-110 transition-all relative group`;
    colorBtn.style.background = `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`;
    colorBtn.setAttribute('data-theme', theme.name);
    colorBtn.setAttribute('type', 'button');
    colorBtn.setAttribute('aria-label', `تطبيق ثيم ${theme.name}`);
    
    if (theme.name === currentTheme) {
      colorBtn.classList.add('border-white', 'shadow-lg', 'scale-110');
      const checkmark = document.createElement('i');
      checkmark.className = 'fa-solid fa-check absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-xl';
      colorBtn.appendChild(checkmark);
    }
    
    colorBtn.addEventListener('click', () => {
      document.documentElement.style.setProperty('--color-primary', theme.primary);
      document.documentElement.style.setProperty('--color-secondary', theme.secondary);
      document.documentElement.style.setProperty('--color-accent', theme.accent);
      
      document.querySelectorAll('.color-option').forEach(btn => {
        btn.classList.remove('border-white', 'shadow-lg', 'scale-110');
        btn.querySelector('i')?.remove();
      });
      
      colorBtn.classList.add('border-white', 'shadow-lg', 'scale-110');
      const checkmark = document.createElement('i');
      checkmark.className = 'fa-solid fa-check absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-xl';
      colorBtn.appendChild(checkmark);
      
      localStorage.setItem('colorTheme', theme.name);
      updateCSSVariables(theme);
    });
    
    themeColorsGrid.appendChild(colorBtn);
  });

  const savedTheme = colorThemes.find(t => t.name === currentTheme);
  if (savedTheme) {
    updateCSSVariables(savedTheme);
  }

  function updateCSSVariables(theme) {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', theme.primary);
    root.style.setProperty('--color-secondary', theme.secondary);
    root.style.setProperty('--color-accent', theme.accent);
  }

  resetSettings.addEventListener('click', () => {
    showConfirmModal(
      'إعادة الضبط',
      'هل أنت متأكد من إعادة ضبط جميع الإعدادات؟ سيتم إرجاع الخط واللون والثيم إلى الإعدادات الافتراضية.',
      () => {
        localStorage.removeItem('font');
        localStorage.removeItem('colorTheme');
        localStorage.removeItem('theme');
        
        showSuccessModal(
          'تم إعادة الضبط بنجاح!',
          'سيتم تحديث الصفحة لتطبيق الإعدادات الافتراضية.'
        );
        
        setTimeout(() => {
          location.reload();
        }, 2000);
      }
    );
  });
}

// Confirmation dialog
function showConfirmModal(title, message, onConfirm) {
  const modalOverlay = document.createElement('div');
  modalOverlay.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in';
  modalOverlay.style.cssText = 'z-index: 9999; animation: fadeIn 0.3s ease-in-out;';
  
  const modalContent = document.createElement('div');
  modalContent.className = 'bg-slate-800 dark:bg-slate-900 rounded-3xl p-8 md:p-12 max-w-md w-full text-center transform scale-95 animate-scale-up shadow-2xl border border-slate-700';
  modalContent.style.animation = 'scaleUp 0.3s ease-in-out';
  
  modalContent.innerHTML = `
    <div class="mb-6">
      <div class="w-20 h-20 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/50">
        <i class="fa-solid fa-exclamation text-4xl text-white"></i>
      </div>
      <h3 class="text-2xl md:text-3xl font-bold text-white mb-3">${title}</h3>
      <p class="text-slate-400 text-lg">${message}</p>
    </div>
    <div class="flex gap-3">
      <button class="modal-cancel-btn bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 hover:scale-105 flex-1">
        إلغاء
      </button>
      <button class="modal-confirm-btn bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-red-500/50 hover:scale-105 flex-1">
        تأكيد
      </button>
    </div>
  `;
  
  modalOverlay.appendChild(modalContent);
  document.body.appendChild(modalOverlay);
  
  function closeModal() {
    modalOverlay.style.animation = 'fadeOut 0.3s ease-in-out';
    modalContent.style.animation = 'scaleDown 0.3s ease-in-out';
    setTimeout(() => modalOverlay.remove(), 300);
  }
  
  modalContent.querySelector('.modal-cancel-btn').addEventListener('click', closeModal);
  modalContent.querySelector('.modal-confirm-btn').addEventListener('click', () => {
    closeModal();
    if (onConfirm) onConfirm();
  });
  
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  
  const escapeHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', escapeHandler);
    }
  };
  document.addEventListener('keydown', escapeHandler);
}

// Success notification
function showSuccessModal(title, message) {
  const modalOverlay = document.createElement('div');
  modalOverlay.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in';
  modalOverlay.style.cssText = 'z-index: 9999; animation: fadeIn 0.3s ease-in-out;';
  
  const modalContent = document.createElement('div');
  modalContent.className = 'bg-slate-800 dark:bg-slate-900 rounded-3xl p-8 md:p-12 max-w-md w-full text-center transform scale-95 animate-scale-up shadow-2xl border border-slate-700';
  modalContent.style.animation = 'scaleUp 0.3s ease-in-out';
  
  modalContent.innerHTML = `
    <div class="mb-6">
      <div class="w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-slow shadow-lg shadow-emerald-500/50">
        <i class="fa-solid fa-check text-4xl text-white"></i>
      </div>
      <h3 class="text-2xl md:text-3xl font-bold text-white mb-3">${title}</h3>
      <p class="text-slate-400 text-lg">${message}</p>
    </div>
    <button class="modal-close-btn bg-gradient-to-r from-primary to-secondary hover:from-secondary hover:to-accent text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-primary/50 hover:scale-105 w-full">
      حسناً
    </button>
  `;
  
  modalOverlay.appendChild(modalContent);
  document.body.appendChild(modalOverlay);
  
  if (!document.getElementById('modal-animations')) {
    const style = document.createElement('style');
    style.id = 'modal-animations';
    style.textContent = `
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes scaleUp { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }
      @keyframes scaleDown { from { transform: scale(1); opacity: 1; } to { transform: scale(0.9); opacity: 0; } }
      @keyframes bounceGently { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
      .animate-bounce-slow { animation: bounceGently 2s ease-in-out infinite; }
    `;
    document.head.appendChild(style);
  }
  
  function closeModal() {
    modalOverlay.style.animation = 'fadeOut 0.3s ease-in-out';
    modalContent.style.animation = 'scaleDown 0.3s ease-in-out';
    setTimeout(() => modalOverlay.remove(), 300);
  }
  
  modalContent.querySelector('.modal-close-btn').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
  
  const escapeHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', escapeHandler);
    }
  };
  document.addEventListener('keydown', escapeHandler);
}

// Back to top button
function initScrollToTop() {
  const scrollToTopBtn = document.getElementById('scroll-to-top');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      scrollToTopBtn.classList.remove('opacity-0', 'invisible');
      scrollToTopBtn.classList.add('opacity-100', 'visible');
    } else {
      scrollToTopBtn.classList.add('opacity-0', 'invisible');
      scrollToTopBtn.classList.remove('opacity-100', 'visible');
    }
  });

  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Smooth anchor scrolling
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        const headerOffset = 100;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
      }
    });
  });
}

// Custom dropdown implementation
function initCustomSelect() {
  const customSelects = document.querySelectorAll('.custom-select');

  customSelects.forEach(select => {
    const selectedText = select.querySelector('.selected-text');
    const optionsContainer = select.nextElementSibling;
    const options = optionsContainer.querySelectorAll('.custom-option');
    const selectName = select.getAttribute('data-name');

    select.addEventListener('click', (e) => {
      e.stopPropagation();
      const isExpanded = select.getAttribute('aria-expanded') === 'true';
      
      // Close other dropdowns
      document.querySelectorAll('.custom-select').forEach(s => {
        if (s !== select) {
          s.setAttribute('aria-expanded', 'false');
          s.nextElementSibling.classList.add('hidden');
          s.querySelector('i').classList.remove('rotate-180');
        }
      });
      
      select.setAttribute('aria-expanded', !isExpanded);
      optionsContainer.classList.toggle('hidden');
      select.querySelector('i').classList.toggle('rotate-180');
    });

    options.forEach(option => {
      option.addEventListener('click', (e) => {
        e.stopPropagation();
        const value = option.getAttribute('data-value');
        
        selectedText.textContent = value;
        selectedText.classList.remove('text-slate-500', 'dark:text-slate-400');
        selectedText.classList.add('text-slate-800', 'dark:text-white');
        
        let hiddenInput = select.parentElement.querySelector(`input[name="${selectName}"]`);
        if (!hiddenInput) {
          hiddenInput = document.createElement('input');
          hiddenInput.type = 'hidden';
          hiddenInput.name = selectName;
          select.parentElement.appendChild(hiddenInput);
        }
        hiddenInput.value = value;
        
        optionsContainer.classList.add('hidden');
        select.setAttribute('aria-expanded', 'false');
        select.querySelector('i').classList.remove('rotate-180');
      });
    });
  });

  document.addEventListener('click', () => {
    document.querySelectorAll('.custom-select').forEach(select => {
      select.setAttribute('aria-expanded', 'false');
      select.nextElementSibling.classList.add('hidden');
      select.querySelector('i').classList.remove('rotate-180');
    });
  });

  customSelects.forEach(select => {
    select.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select.click();
      }
    });
  });
}

// Contact form handler
function initFormSubmission() {
  const contactForm = document.querySelector('#contact form');
  
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const formData = new FormData(contactForm);
      const data = Object.fromEntries(formData.entries());
      
      console.log('Form submitted:', data);
      
      showSuccessModal('تم إرسال رسالتك بنجاح!', 'شكراً لتواصلك. سأرد عليك في أقرب وقت ممكن.');
      
      contactForm.reset();
      
      document.querySelectorAll('.selected-text').forEach(text => {
        text.textContent = 'اختر...';
        text.classList.add('text-slate-500', 'dark:text-slate-400');
        text.classList.remove('text-slate-800', 'dark:text-white');
      });
    });
  }
}

// Header shadow on scroll
function initNavbarScroll() {
  const header = document.getElementById('header');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll <= 0) {
      header.classList.remove('shadow-lg');
      return;
    }

    header.classList.add('shadow-lg');
    lastScroll = currentScroll;
  });
}

// Bootstrap all modules
document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Portfolio initialized!');
  
  initActiveNavLinks();
  initThemeToggle();
  initPortfolioFilter();
  initTestimonialsCarousel();
  initCustomizationSidebar();
  initScrollToTop();
  initSmoothScroll();
  initCustomSelect();
  initFormSubmission();
  initNavbarScroll();
  
  console.log('✅ All features loaded!');
});