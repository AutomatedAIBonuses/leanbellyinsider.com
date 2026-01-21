/**
 * pSEO Blocks - Animations Script
 * Scroll reveal animations & count-up for trust bar
 * Respects prefers-reduced-motion
 */

(function() {
  'use strict';

  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Scroll Reveal Animation
   * Elements with class .reveal will fade in when scrolled into view
   */
  function initScrollReveal() {
    if (prefersReducedMotion) {
      // If reduced motion, just show everything
      document.querySelectorAll('.reveal').forEach(el => {
        el.classList.add('revealed');
      });
      return;
    }

    const revealElements = document.querySelectorAll('.reveal');
    
    if (revealElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          // Optionally unobserve after revealing
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  }

  /**
   * Count-up Animation for Trust Bar
   * Elements with data-count-to attribute will animate from 0 to target value
   */
  function initCountUp() {
    const countElements = document.querySelectorAll('[data-count-to]');
    
    if (countElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.5
    });

    countElements.forEach(el => observer.observe(el));
  }

  /**
   * Animate count from 0 to target value
   */
  function animateCount(element) {
    const target = parseFloat(element.getAttribute('data-count-to'));
    const prefix = element.getAttribute('data-count-prefix') || '';
    const suffix = element.getAttribute('data-count-suffix') || '';
    const decimals = parseInt(element.getAttribute('data-count-decimals')) || 0;
    const duration = prefersReducedMotion ? 0 : 2000; // 2 seconds, or instant if reduced motion

    if (prefersReducedMotion) {
      element.textContent = prefix + formatNumber(target, decimals) + suffix;
      return;
    }

    const startTime = performance.now();
    const startValue = 0;

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function formatNumber(num, dec) {
      if (dec > 0) {
        return num.toFixed(dec);
      }
      return Math.round(num).toLocaleString();
    }

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuart(progress);
      const currentValue = startValue + (target - startValue) * easedProgress;

      element.textContent = prefix + formatNumber(currentValue, decimals) + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  /**
   * Staggered reveal for child elements
   * Parent with .reveal-children will have children animate in sequence
   */
  function initStaggeredReveal() {
    if (prefersReducedMotion) return;

    const staggerContainers = document.querySelectorAll('.reveal-children');
    
    if (staggerContainers.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const children = entry.target.children;
          Array.from(children).forEach((child, index) => {
            child.style.transitionDelay = `${index * 0.1}s`;
            child.classList.add('revealed');
          });
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    staggerContainers.forEach(el => observer.observe(el));
  }

  /**
   * Timeline Animation
   * Animates timeline items sequentially as they come into view
   */
  function initTimelineAnimation() {
    if (prefersReducedMotion) {
      document.querySelectorAll('.timeline__item').forEach(el => {
        el.classList.add('revealed');
      });
      return;
    }

    const timelineItems = document.querySelectorAll('.timeline__item');
    
    if (timelineItems.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    }, {
      threshold: 0.2,
      rootMargin: '0px 0px -100px 0px'
    });

    timelineItems.forEach(el => observer.observe(el));
  }

  /**
   * Initialize all animations
   */
  function init() {
    initScrollReveal();
    initCountUp();
    initStaggeredReveal();
    initTimelineAnimation();
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Export for potential external use
  window.Animations = {
    init: init,
    initScrollReveal: initScrollReveal,
    initCountUp: initCountUp
  };

})();
