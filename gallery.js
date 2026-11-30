/**
 * Interactive Image Gallery Script
 * Handles category filtering, lightbox open/close, smooth next/prev navigation & keyboard support.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
  const emptyState = document.getElementById('emptyState');
  
  // Lightbox elements
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTag = document.getElementById('lightboxTag');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxLoader = document.getElementById('lightboxLoader');
  const btnClose = document.getElementById('btnClose');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');

  // State
  let currentFilteredList = [...galleryCards];
  let activeIndex = 0;
  let isNavigating = false;

  /* ──────────────────────────────────────────────
     CATEGORY FILTERING
  ─────────────────────────────────────────────── */
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active button style
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.dataset.filter;

      // Filter cards
      let visibleCount = 0;
      currentFilteredList = [];

      galleryCards.forEach(card => {
        const category = card.dataset.category;
        const matches = filterValue === 'all' || category === filterValue;

        if (matches) {
          card.classList.remove('hide');
          card.classList.add('show');
          currentFilteredList.push(card);
          visibleCount++;
        } else {
          card.classList.remove('show');
          card.classList.add('hide');
        }
      });

      // Handle empty state if no images match
      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    });
  });

  /* ──────────────────────────────────────────────
     LIGHTBOX OPEN & CLOSE
  ─────────────────────────────────────────────── */
  // Click on gallery card to open lightbox
  galleryCards.forEach(card => {
    card.addEventListener('click', () => {
      const indexInFiltered = currentFilteredList.indexOf(card);
      if (indexInFiltered !== -1) {
        openLightbox(indexInFiltered);
      }
    });
  });

  function openLightbox(index) {
    activeIndex = index;
    updateLightboxContent(activeIndex);
    lightboxModal.classList.add('active');
    lightboxModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }

  function closeLightbox() {
    lightboxModal.classList.remove('active');
    lightboxModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Restore scrolling
  }

  /* ──────────────────────────────────────────────
     LIGHTBOX NAVIGATION & RENDER
  ─────────────────────────────────────────────── */
  function updateLightboxContent(index) {
    if (!currentFilteredList.length) return;

    const card = currentFilteredList[index];
    const imgEl = card.querySelector('.card-inner img');
    const tagEl = card.querySelector('.card-tag');
    const titleEl = card.querySelector('.card-title');
    const descEl = card.querySelector('.card-desc');

    // Trigger smooth fade-out
    lightboxImg.classList.add('fade-out');
    lightboxLoader.classList.add('active');

    const highResUrl = imgEl.getAttribute('src');

    // Preload image to ensure smooth loading transition
    const tempImage = new Image();
    tempImage.src = highResUrl;

    tempImage.onload = () => {
      lightboxImg.src = highResUrl;
      lightboxImg.alt = imgEl.getAttribute('alt') || 'Gallery Photo';
      lightboxTag.textContent = tagEl ? tagEl.textContent : '';
      lightboxTitle.textContent = titleEl ? titleEl.textContent : '';
      lightboxDesc.textContent = descEl ? descEl.textContent : '';
      lightboxCounter.textContent = `${index + 1} / ${currentFilteredList.length}`;

      lightboxLoader.classList.remove('active');
      lightboxImg.classList.remove('fade-out');
      lightboxImg.classList.add('fade-in');
      isNavigating = false;
    };
  }

  function showNextImage() {
    if (isNavigating || !currentFilteredList.length) return;
    isNavigating = true;
    activeIndex = (activeIndex + 1) % currentFilteredList.length;
    updateLightboxContent(activeIndex);
  }

  function showPrevImage() {
    if (isNavigating || !currentFilteredList.length) return;
    isNavigating = true;
    activeIndex = (activeIndex - 1 + currentFilteredList.length) % currentFilteredList.length;
    updateLightboxContent(activeIndex);
  }

  /* ──────────────────────────────────────────────
     EVENT LISTENERS (Click & Keyboard)
  ─────────────────────────────────────────────── */
  btnNext.addEventListener('click', (e) => {
    e.stopPropagation();
    showNextImage();
  });

  btnPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    showPrevImage();
  });

  btnClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  lightboxBackdrop.addEventListener('click', closeLightbox);

  // Full keyboard navigation support
  document.addEventListener('keydown', (e) => {
    if (!lightboxModal.classList.contains('active')) return;

    switch (e.key) {
      case 'ArrowRight':
        showNextImage();
        break;
      case 'ArrowLeft':
        showPrevImage();
        break;
      case 'Escape':
        closeLightbox();
        break;
    }
  });

  // Touch Swipe Support for Mobile/Tablet users
  let touchStartX = 0;
  let touchEndX = 0;

  lightboxModal.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightboxModal.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipeGesture();
  }, { passive: true });

  function handleSwipeGesture() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) {
      // Swiped Left -> Next
      showNextImage();
    }
    if (touchEndX > touchStartX + swipeThreshold) {
      // Swiped Right -> Prev
      showPrevImage();
    }
  }
});
