const initializeVibeSlider = () => {
  const slider = document.querySelector('.vibe-slider');
  if (!slider) {
    return;
  }
  const track = slider.querySelector('.vibe-slider__track');
  const items = Array.from(track.querySelectorAll('.vibe-slider__item'));
  const prevBtn = slider.querySelector('.vibe-slider__btn--prev');
  const nextBtn = slider.querySelector('.vibe-slider__btn--next');
  const progressBar = slider.querySelector('.vibe-slider__progress-bar');
  const ITEMS_PER_PAGE = 4;
  const ROWS_PER_PAGE = 2;
  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
  let currentPage = 0;
  let isDragging = false;
  let startY = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;
  const getRowHeight = () => {
    if (items.length === 0) {
      return 0;
    }
    const firstItem = items[0];
    const itemHeight = firstItem.offsetHeight;
    const computedStyle = getComputedStyle(track);
    const gap = parseInt(computedStyle.gap, 10) || 20;
    return itemHeight + gap;
  };
  const updateSlider = () => {
    const rowHeight = getRowHeight();
    const translateY = -currentPage * ROWS_PER_PAGE * rowHeight;
    track.style.transform = `translateY(${translateY}px)`;
    currentTranslate = translateY;
    prevTranslate = translateY;
    prevBtn.disabled = currentPage === 0;
    nextBtn.disabled = currentPage >= totalPages - 1;
    const progress = totalPages > 1 ? (currentPage / (totalPages - 1)) * 100 : 0;
    progressBar.style.width = `${progress}%`;
    items.forEach((item, index) => {
      const pageIndex = Math.floor(index / ITEMS_PER_PAGE);
      const positionInPage = index % ITEMS_PER_PAGE;
      const isLastPage = pageIndex === totalPages - 1;
      const itemsOnLastPage = items.length - (totalPages - 1) * ITEMS_PER_PAGE;
      const isOddItem = isLastPage && itemsOnLastPage === 3 && positionInPage === 2;

      if (isOddItem) {
        item.classList.add('vibe-slider__item--centered');
      } else {
        item.classList.remove('vibe-slider__item--centered');
      }
    });
  };
  const goToPage = (page) => {
    currentPage = Math.max(0, Math.min(page, totalPages - 1));
    updateSlider();
  };
  prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
  nextBtn.addEventListener('click', () => goToPage(currentPage + 1));
  const getPositionY = (event) => {
    const isTouch = event.type.includes('touch');
    return isTouch ? event.touches[0].clientY : event.pageY;
  };
  const dragStart = (event) => {
    if (event.target.closest('.vibe-card')) {
      isDragging = true;
      startY = getPositionY(event);
      track.style.cursor = 'grabbing';
      track.style.transition = 'none';
    }
  };
  const drag = (event) => {
    if (!isDragging) {
      return;
    }
    event.preventDefault();
    const currentY = getPositionY(event);
    const diff = currentY - startY;
    currentTranslate = prevTranslate + diff;
    const maxTranslate = 0;
    const minTranslate = -(totalPages - 1) * ROWS_PER_PAGE * getRowHeight();
    currentTranslate = Math.max(minTranslate, Math.min(maxTranslate, currentTranslate));
    track.style.transform = `translateY(${currentTranslate}px)`;
  };
  const dragEnd = () => {
    if (!isDragging) {
      return;
    }
    isDragging = false;
    track.style.cursor = 'grab';
    track.style.transition = 'transform 0.4s cubic-bezier(0.65, 0, 0.35, 1)';
    const movedBy = currentTranslate - prevTranslate;
    const rowHeight = getRowHeight();
    const threshold = rowHeight * 0.5;
    if (movedBy < -threshold && currentPage < totalPages - 1) {
      goToPage(currentPage + 1);
    } else if (movedBy > threshold && currentPage > 0) {
      goToPage(currentPage - 1);
    } else {
      updateSlider();
    }
  };
  track.addEventListener('mousedown', dragStart);
  track.addEventListener('mousemove', drag);
  track.addEventListener('mouseup', dragEnd);
  track.addEventListener('mouseleave', dragEnd);
  track.addEventListener('touchstart', dragStart, { passive: true });
  track.addEventListener('touchmove', drag, { passive: false });
  track.addEventListener('touchend', dragEnd);
  track.addEventListener('click', (event) => {
    if (Math.abs(currentTranslate - prevTranslate) > 5) {
      event.preventDefault();
    }
  }, { capture: true });
  slider.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      goToPage(currentPage - 1);
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      goToPage(currentPage + 1);
    }
  });
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      updateSlider();
    }, 100);
  });
  track.style.cursor = 'grab';
  setTimeout(() => {
    updateSlider();
  }, 100);
};

export { initializeVibeSlider };
