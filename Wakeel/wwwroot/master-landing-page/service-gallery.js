const gallery = document.querySelector('.service-gallery');
if (gallery) {
  for (const card of gallery.querySelectorAll('.service-gallery-item')) {
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') card.open = true;
    });
  }
}
