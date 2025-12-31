// XGBoost Risk Prediction - Space/Galaxy Theme JavaScript
// Starfield Animation, Shooting Stars, and UI Interactions

(function() {
    'use strict';
    
    // ============================================
    // STARFIELD CANVAS ANIMATION
    // ============================================
    
    const Starfield = (function() {
        const canvas = document.getElementById('starfield');
        if (!canvas) return null;
        
        const ctx = canvas.getContext('2d');
        let stars = [];
        let animationId = null;
        const starCount = 200; // Optimized: 150-250 stars
        
        // Check for reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return null;
        }
        
        // Resize canvas
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        
        // Initialize stars
        function initStars() {
            stars = [];
            for (let i = 0; i < starCount; i++) {
                stars.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: Math.random() * 2 + 0.5,
                    speed: Math.random() * 0.5 + 0.2,
                    opacity: Math.random() * 0.8 + 0.2
                });
            }
        }
        
        // Draw stars
        function drawStars() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#4DEEEA';
            
            stars.forEach(star => {
                ctx.globalAlpha = star.opacity;
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fill();
                
                // Move star diagonally (parallax effect)
                star.x += star.speed;
                star.y += star.speed * 0.5;
                
                // Reset star position when it goes off screen
                if (star.x > canvas.width) {
                    star.x = 0;
                    star.y = Math.random() * canvas.height;
                }
                if (star.y > canvas.height) {
                    star.y = 0;
                    star.x = Math.random() * canvas.width;
                }
            });
            
            ctx.globalAlpha = 1;
        }
        
        // Animation loop
        function animate() {
            drawStars();
            animationId = requestAnimationFrame(animate);
        }
        
        // Initialize
        resizeCanvas();
        initStars();
        animate();
        
        // Handle resize
        let resizeTimeout;
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(function() {
                resizeCanvas();
                initStars();
            }, 250);
        });
        
        return {
            destroy: function() {
                if (animationId) {
                    cancelAnimationFrame(animationId);
                }
            }
        };
    })();
    
    // ============================================
    // SHOOTING STARS
    // ============================================
    
    const ShootingStars = (function() {
        const container = document.querySelector('.shooting-stars');
        if (!container) return null;
        
        // Check for reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return null;
        }
        
        let shootingInterval;
        
        function createShootingStar() {
            const star = document.createElement('div');
            star.className = 'shooting-star';
            
            // Random start position (top-left area)
            const startX = Math.random() * 20;
            const startY = Math.random() * 20;
            
            star.style.left = startX + '%';
            star.style.top = startY + '%';
            star.style.animationDuration = (Math.random() * 2 + 1) + 's';
            
            container.appendChild(star);
            
            // Remove after animation
            setTimeout(() => {
                if (star.parentNode) {
                    star.parentNode.removeChild(star);
                }
            }, 3000);
        }
        
        function startShootingStars() {
            // Create 1-2 shooting stars every 6-12 seconds
            shootingInterval = setInterval(function() {
                const count = Math.floor(Math.random() * 2) + 1;
                for (let i = 0; i < count; i++) {
                    setTimeout(createShootingStar, i * 500);
                }
            }, Math.random() * 6000 + 6000);
        }
        
        startShootingStars();
        
        return {
            destroy: function() {
                if (shootingInterval) {
                    clearInterval(shootingInterval);
                }
            }
        };
    })();
    
    // ============================================
    // NAVBAR & NAVIGATION
    // ============================================
    
    document.addEventListener('DOMContentLoaded', function() {
        // Mobile Navigation Toggle
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', function() {
                navToggle.classList.toggle('active');
                navMenu.classList.toggle('active');
            });
            
            // Close menu when clicking outside
            document.addEventListener('click', function(e) {
                if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                    navToggle.classList.remove('active');
                    navMenu.classList.remove('active');
                }
            });
            
            // Close menu when clicking on a link
            const navLinks = document.querySelectorAll('.nav-link');
            navLinks.forEach(link => {
                link.addEventListener('click', function() {
                    navToggle.classList.remove('active');
                    navMenu.classList.remove('active');
                });
            });
        }
        
        // Navbar Scroll Effect
        const navbar = document.getElementById('navbar');
        if (navbar) {
            let lastScroll = 0;
            window.addEventListener('scroll', function() {
                const currentScroll = window.pageYOffset;
                
                if (currentScroll > 50) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
                
                lastScroll = currentScroll;
            });
        }
        
        // Smooth Scroll for Anchor Links
        const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
        smoothScrollLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href !== '#' && href !== '') {
                    const target = document.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        const offsetTop = target.offsetTop - 80;
                        window.scrollTo({
                            top: offsetTop,
                            behavior: 'smooth'
                        });
                    }
                }
            });
        });
        
        // ============================================
        // FLASH MESSAGES AUTO-DISMISS
        // ============================================
        
        const flashMessages = document.querySelectorAll('.flash-message');
        flashMessages.forEach(message => {
            const closeBtn = message.querySelector('.flash-close');
            if (closeBtn) {
                closeBtn.addEventListener('click', function() {
                    message.style.opacity = '0';
                    message.style.transform = 'translateX(100%)';
                    setTimeout(() => {
                        message.remove();
                    }, 300);
                });
            }
            
            // Auto-hide after 6 seconds
            setTimeout(() => {
                if (message.parentElement) {
                    message.style.opacity = '0';
                    message.style.transform = 'translateX(100%)';
                    setTimeout(() => {
                        message.remove();
                    }, 300);
                }
            }, 6000);
        });
        
        // ============================================
        // INTERSECTION OBSERVER FOR FADE-IN
        // ============================================
        
        const animateOnScroll = (entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        };
        
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver(animateOnScroll, observerOptions);
        
        const elementsToAnimate = document.querySelectorAll(
            '.glass-card, .metric-card, .dataset-card, .feature-box, .why-card, .eda-image-item, .viz-section, .insight-item'
        );
        
        elementsToAnimate.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
        
        // ============================================
        // PROGRESS BAR ANIMATION
        // ============================================
        
        const progressFills = document.querySelectorAll('.progress-fill, .metric-fill');
        const progressObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const fill = entry.target;
                    const width = fill.style.width || fill.getAttribute('data-width');
                    if (width) {
                        fill.style.width = '0';
                        setTimeout(() => {
                            fill.style.width = width;
                        }, 100);
                    }
                    progressObserver.unobserve(fill);
                }
            });
        }, { threshold: 0.1 });
        
        progressFills.forEach(fill => {
            const width = fill.style.width;
            if (width) {
                fill.setAttribute('data-width', width);
            }
            progressObserver.observe(fill);
        });
        
        // ============================================
        // BUTTON RIPPLE EFFECT
        // ============================================
        
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', function(e) {
                if (this.disabled) return;
                
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const ripple = document.createElement('span');
                ripple.style.position = 'absolute';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                ripple.style.width = '0';
                ripple.style.height = '0';
                ripple.style.borderRadius = '50%';
                ripple.style.background = 'rgba(255, 255, 255, 0.6)';
                ripple.style.transform = 'translate(-50%, -50%)';
                ripple.style.pointerEvents = 'none';
                ripple.style.zIndex = '1';
                ripple.style.animation = 'ripple-animation 0.6s ease-out';
                
                if (getComputedStyle(this).position === 'static') {
                    this.style.position = 'relative';
                }
                this.style.overflow = 'hidden';
                this.appendChild(ripple);
                
                setTimeout(() => {
                    if (ripple.parentNode) {
                        ripple.remove();
                    }
                }, 600);
            });
        });
        
        // Add CSS animation for ripple
        if (!document.querySelector('style[data-ripple]')) {
            const style = document.createElement('style');
            style.setAttribute('data-ripple', 'true');
            style.textContent = `
                @keyframes ripple-animation {
                    to {
                        width: 300px;
                        height: 300px;
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        // ============================================
        // FORM VALIDATION (for predict page)
        // ============================================
        
        const predictForm = document.getElementById('predictForm');
        if (predictForm) {
            // Real-time validation for on_time_payment_ratio
            const ratioInput = document.getElementById('on_time_payment_ratio');
            if (ratioInput) {
                ratioInput.addEventListener('blur', function() {
                    const value = parseFloat(this.value);
                    const errorEl = document.getElementById('error-on_time_payment_ratio');
                    if (errorEl) {
                        if (isNaN(value) || value < 0 || value > 1) {
                            errorEl.textContent = 'On-Time Payment Ratio harus antara 0 dan 1!';
                            this.classList.add('error');
                        } else {
                            errorEl.textContent = '';
                            this.classList.remove('error');
                        }
                    }
                });
            }
            
            // Add error class styling
            if (!document.querySelector('style[data-form-error]')) {
                const style = document.createElement('style');
                style.setAttribute('data-form-error', 'true');
                style.textContent = `
                    .form-input.error,
                    .form-select.error,
                    .form-textarea.error {
                        border-color: var(--neon-pink);
                        box-shadow: 0 0 0 4px rgba(251, 113, 133, 0.1), 0 0 20px rgba(251, 113, 133, 0.5);
                    }
                `;
                document.head.appendChild(style);
            }
        }
        
        // ============================================
        // SCROLL TO RESULT (for predict page)
        // ============================================
        
        const resultCard = document.getElementById('resultCard');
        if (resultCard) {
            setTimeout(function() {
                const offsetTop = resultCard.offsetTop - 100;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }, 300);
        }
        
        // ============================================
        // KEYBOARD NAVIGATION
        // ============================================
        
        const interactiveElements = document.querySelectorAll('.btn, .nav-link, .nav-toggle');
        interactiveElements.forEach(el => {
            if (!el.hasAttribute('tabindex') && !el.hasAttribute('href')) {
                el.setAttribute('tabindex', '0');
            }
        });
        
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                const target = e.target;
                if (target.classList.contains('btn') || target.classList.contains('nav-link')) {
                    if (e.key === ' ') {
                        e.preventDefault();
                    }
                    target.click();
                }
            }
        });
        
        // ============================================
        // CONSOLE WELCOME MESSAGE
        // ============================================
        
        console.log('%c🚀 XGBoost Risk Prediction', 'font-size: 24px; font-weight: bold; color: #4DEEEA;');
        console.log('%cModul 14 - Pembelajaran Mesin', 'font-size: 14px; color: #8B5CF6; margin-top: 10px;');
        console.log('%cPowered by XGBoost with Threshold Optimization', 'font-size: 12px; color: #FB7185;');
    });
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', function() {
        if (Starfield && Starfield.destroy) {
            Starfield.destroy();
        }
        if (ShootingStars && ShootingStars.destroy) {
            ShootingStars.destroy();
        }
    });
    
})();
