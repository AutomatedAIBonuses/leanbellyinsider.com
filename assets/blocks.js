/**
 * pSEO Blocks - Shared Interactions
 * Event delegation for all block interactions
 * Note: TOC generation is handled by toc.js
 */

(function() {
  'use strict';

  /**
   * Initialize all block interactions via event delegation
   */
  function init() {
    // Single event listener for all click interactions
    document.addEventListener('click', handleClick);
    
    // Keyboard accessibility
    document.addEventListener('keydown', handleKeydown);
  }

  /**
   * Handle click events via delegation
   */
  function handleClick(e) {
    // Copy to clipboard (prompt cards + code blocks)
    const copyBtn = e.target.closest('[data-copy], .code-copy');
    if (copyBtn) {
      handleCopy(copyBtn);
      return;
    }

    // Image modal open
    const proseImg = e.target.closest('.prose-img[data-full]');
    if (proseImg) {
      openImageModal(proseImg);
      return;
    }

    // Modal close (backdrop or close button)
    const modalClose = e.target.closest('.modal__close');
    const modalBackdrop = e.target.closest('.modal__backdrop');
    if (modalClose || modalBackdrop) {
      closeImageModal();
      return;
    }

    // Mobile nav toggle
    const navToggle = e.target.closest('.nav__toggle');
    if (navToggle) {
      handleNavToggle(navToggle);
      return;
    }

    // Mobile TOC toggle
    const tocToggle = e.target.closest('.toc-toggle, .post-toc-mobile__toggle');
    if (tocToggle) {
      handleTocToggle(tocToggle);
      return;
    }

    // Accordion toggle (generic)
    const accordionToggle = e.target.closest('[data-accordion-toggle]');
    if (accordionToggle) {
      handleAccordionToggle(accordionToggle);
      return;
    }

    // Close mobile nav when clicking outside
    const mobileMenu = document.querySelector('.nav__mobile-menu.is-open');
    if (mobileMenu && !e.target.closest('.nav')) {
      mobileMenu.classList.remove('is-open');
      const toggle = document.querySelector('.nav__toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  }

  /**
   * Handle keyboard events
   */
  function handleKeydown(e) {
    // Escape key closes open menus and modals
    if (e.key === 'Escape') {
      // Close image modal
      closeImageModal();
      
      // Close mobile nav
      const mobileMenu = document.querySelector('.nav__mobile-menu.is-open');
      if (mobileMenu) {
        mobileMenu.classList.remove('is-open');
        const toggle = document.querySelector('.nav__toggle');
        if (toggle) {
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      }

      // Close TOC dropdown
      const tocContent = document.querySelector('.post-toc-mobile__content.is-open');
      if (tocContent) {
        tocContent.classList.remove('is-open');
        const toggle = document.querySelector('.post-toc-mobile__toggle');
        if (toggle) {
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      }
    }
  }

  /**
   * Copy text to clipboard
   */
  function handleCopy(btn) {
    let textToCopy = '';

    // Check for data-copy-target (code blocks)
    const targetId = btn.dataset.copyTarget;
    if (targetId) {
      const targetEl = document.getElementById(targetId) || document.querySelector(targetId);
      if (targetEl) {
        textToCopy = targetEl.textContent.trim();
      }
    }

    // Check for prompt card text
    if (!textToCopy) {
      const card = btn.closest('.prompt-card, .card, [data-copy-target]');
      if (card) {
        const textEl = card.querySelector('.prompt-card__text, [data-copy-text]');
        if (textEl) {
          textToCopy = textEl.textContent.trim();
        }
      }
    }

    // Fallback to data attribute
    if (!textToCopy && btn.dataset.copyText) {
      textToCopy = btn.dataset.copyText;
    }

    if (!textToCopy) return;

    // Copy to clipboard
    navigator.clipboard.writeText(textToCopy).then(() => {
      showCopySuccess(btn);
    }).catch(err => {
      console.error('Failed to copy:', err);
      fallbackCopy(textToCopy, btn);
    });
  }

  /**
   * Show copy success state
   */
  function showCopySuccess(btn) {
    const originalHTML = btn.innerHTML;
    const isCodeCopy = btn.classList.contains('code-copy');
    
    if (isCodeCopy) {
      btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Copied!</span>';
    } else {
      btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!';
    }
    btn.classList.add('is-copied');
    
    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.classList.remove('is-copied');
    }, 2000);
  }

  /**
   * Fallback copy method for browsers without clipboard API
   */
  function fallbackCopy(text, btn) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    
    try {
      document.execCommand('copy');
      showCopySuccess(btn);
    } catch (err) {
      console.error('Fallback copy failed:', err);
    }
    
    document.body.removeChild(textarea);
  }

  /**
   * Open image modal
   */
  function openImageModal(img) {
    const modal = document.getElementById('imgModal');
    if (!modal) return;

    const fullSrc = img.dataset.full || img.src;
    const modalImg = modal.querySelector('.modal__image');
    
    if (modalImg) {
      modalImg.src = fullSrc;
      modalImg.alt = img.alt || '';
    }

    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    
    // Focus trap
    modal.querySelector('.modal__close')?.focus();
  }

  /**
   * Close image modal
   */
  function closeImageModal() {
    const modal = document.getElementById('imgModal');
    if (!modal || modal.getAttribute('aria-hidden') === 'true') return;

    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    
    const modalImg = modal.querySelector('.modal__image');
    if (modalImg) {
      modalImg.src = '';
    }
  }

  /**
   * Toggle mobile navigation
   */
  function handleNavToggle(toggle) {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', !expanded);
    
    // Find or create mobile menu
    let mobileMenu = document.querySelector('.nav__mobile-menu');
    
    if (!mobileMenu) {
      // Clone desktop nav links for mobile
      const desktopLinks = document.querySelector('.nav__links');
      if (desktopLinks) {
        mobileMenu = document.createElement('div');
        mobileMenu.className = 'nav__mobile-menu';
        mobileMenu.innerHTML = desktopLinks.outerHTML;
        document.querySelector('.block--navbar').appendChild(mobileMenu);
      }
    }
    
    if (mobileMenu) {
      mobileMenu.classList.toggle('is-open', !expanded);
    }
  }

  /**
   * Toggle mobile TOC dropdown
   */
  function handleTocToggle(toggle) {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', !expanded);
    
    const contentId = toggle.getAttribute('aria-controls');
    const content = contentId 
      ? document.getElementById(contentId)
      : toggle.nextElementSibling;
    
    if (content) {
      content.classList.toggle('is-open', !expanded);
    }
  }

  /**
   * Generic accordion toggle
   */
  function handleAccordionToggle(toggle) {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', !expanded);
    
    const contentId = toggle.getAttribute('aria-controls');
    const content = contentId 
      ? document.getElementById(contentId)
      : toggle.nextElementSibling;
    
    if (content) {
      content.classList.toggle('is-open', !expanded);
      content.hidden = expanded;
    }
  }

  /**
   * Sync mobile TOC with desktop TOC
   * Called after TOC.js generates the table of contents
   */
  function syncMobileToc() {
    const desktopToc = document.querySelector('#toc');
    const mobileTocContent = document.querySelector('#toc-mobile, .post-toc-mobile__content');
    
    if (desktopToc && mobileTocContent) {
      mobileTocContent.innerHTML = desktopToc.innerHTML;
    }
  }

  // Expose sync function for TOC.js to call
  window.BlocksJS = {
    syncMobileToc: syncMobileToc
  };

  /**
   * Initialize ChatGPT links with encoded prompts
   */
  function initGptLinks() {
    document.querySelectorAll('.prompt-card').forEach(card => {
      const gptLink = card.querySelector('[data-gpt-link]');
      const promptText = card.querySelector('.prompt-card__text');
      
      if (gptLink && promptText) {
        const prompt = promptText.textContent.trim();
        // Truncate to ~500 chars to avoid URL length issues
        const truncated = prompt.length > 500 ? prompt.substring(0, 500) + '...' : prompt;
        const encoded = encodeURIComponent(truncated);
        gptLink.href = `https://chatgpt.com/?prompt=${encoded}`;
      }
    });
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      init();
      initGptLinks();
    });
  } else {
    init();
    initGptLinks();
  }

})();
