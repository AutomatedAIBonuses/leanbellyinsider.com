/**
 * pSEO Blocks - Table of Contents Script
 * Builds TOC from h2/h3 headings in .prose
 * Highlights current section on scroll
 * Supports smooth scrolling
 */

(function() {
  'use strict';

  // Configuration
  const CONFIG = {
    tocSelector: '#toc',
    contentSelector: '.prose',
    headingSelector: 'h2, h3',
    activeClass: 'toc__link--active',
    scrollOffset: 100,
    throttleDelay: 100
  };

  // DOM elements
  let tocContainer;
  let contentContainer;
  let headings = [];
  let tocLinks = [];

  /**
   * Initialize TOC
   */
  function init() {
    tocContainer = document.querySelector(CONFIG.tocSelector);
    contentContainer = document.querySelector(CONFIG.contentSelector);

    if (!tocContainer || !contentContainer) {
      return;
    }

    headings = Array.from(contentContainer.querySelectorAll(CONFIG.headingSelector));

    if (headings.length === 0) {
      tocContainer.innerHTML = '<p class="toc__empty">No sections found</p>';
      return;
    }

    // Generate IDs for headings without them
    headings.forEach((heading, index) => {
      if (!heading.id) {
        heading.id = generateId(heading.textContent, index);
      }
    });

    // Build TOC HTML
    buildTOC();

    // Set up scroll spy
    setupScrollSpy();

    // Set up smooth scroll
    setupSmoothScroll();

    // Sync mobile TOC if BlocksJS is available
    if (window.BlocksJS && typeof window.BlocksJS.syncMobileToc === 'function') {
      window.BlocksJS.syncMobileToc();
    }
  }

  /**
   * Generate a URL-friendly ID from heading text
   */
  function generateId(text, index) {
    const base = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 50);
    
    return base || `section-${index + 1}`;
  }

  /**
   * Build the TOC HTML structure
   */
  function buildTOC() {
    const list = document.createElement('ul');
    list.className = 'toc__list';

    let currentH2Item = null;
    let currentH2List = null;

    headings.forEach(heading => {
      const li = document.createElement('li');
      li.className = 'toc__item';

      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.className = 'toc__link';
      link.textContent = heading.textContent;
      link.setAttribute('data-target', heading.id);

      if (heading.tagName === 'H2') {
        li.appendChild(link);
        list.appendChild(li);
        currentH2Item = li;
        
        // Create nested list for potential h3s
        currentH2List = document.createElement('ul');
        currentH2List.className = 'toc__sublist';
        li.appendChild(currentH2List);
      } else if (heading.tagName === 'H3' && currentH2List) {
        li.className = 'toc__item toc__item--nested';
        li.appendChild(link);
        currentH2List.appendChild(li);
      } else {
        // H3 without parent H2
        li.appendChild(link);
        list.appendChild(li);
      }
    });

    // Remove empty sublists
    list.querySelectorAll('.toc__sublist').forEach(sublist => {
      if (sublist.children.length === 0) {
        sublist.remove();
      }
    });

    tocContainer.innerHTML = '';
    tocContainer.appendChild(list);

    // Store reference to all links
    tocLinks = Array.from(tocContainer.querySelectorAll('.toc__link'));
  }

  /**
   * Set up scroll spy to highlight current section
   */
  function setupScrollSpy() {
    let ticking = false;

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveLink();
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    
    // Initial check
    updateActiveLink();
  }

  /**
   * Update active link based on scroll position
   */
  function updateActiveLink() {
    const scrollPos = window.scrollY + CONFIG.scrollOffset + 20;
    let activeHeading = null;

    // Find the heading currently in view
    for (let i = headings.length - 1; i >= 0; i--) {
      const heading = headings[i];
      const rect = heading.getBoundingClientRect();
      const top = rect.top + window.scrollY;

      if (scrollPos >= top) {
        activeHeading = heading;
        break;
      }
    }

    // Update active states
    tocLinks.forEach(link => {
      link.classList.remove(CONFIG.activeClass);
      
      if (activeHeading && link.getAttribute('data-target') === activeHeading.id) {
        link.classList.add(CONFIG.activeClass);
      }
    });

    // Also update mobile TOC if it exists
    const mobileTocLinks = document.querySelectorAll('.toc-mobile__content .toc__link');
    mobileTocLinks.forEach(link => {
      link.classList.remove(CONFIG.activeClass);
      
      if (activeHeading && link.getAttribute('data-target') === activeHeading.id) {
        link.classList.add(CONFIG.activeClass);
      }
    });
  }

  /**
   * Set up smooth scrolling for TOC links
   */
  function setupSmoothScroll() {
    // Use event delegation for both desktop and mobile TOC
    document.addEventListener('click', (e) => {
      const link = e.target.closest('.toc__link');
      if (!link) return;
      
      e.preventDefault();
      
      const targetId = link.getAttribute('data-target') || link.getAttribute('href')?.slice(1);
      const target = document.getElementById(targetId);
      
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - CONFIG.scrollOffset;
        
        window.scrollTo({
          top: top,
          behavior: 'smooth'
        });

        // Update URL hash without jumping
        history.pushState(null, null, `#${targetId}`);

        // Close mobile TOC if open
        const mobileTocContent = document.querySelector('.toc-mobile__content.is-open');
        if (mobileTocContent) {
          mobileTocContent.classList.remove('is-open');
          const toggle = document.querySelector('.toc-toggle');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Export for potential external use
  window.TOC = {
    init: init,
    refresh: init
  };

})();
