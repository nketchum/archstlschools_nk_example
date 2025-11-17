import $ from "jquery";

(function (Drupal, $, once) {
  "use strict";

  let slideIndex = 1;

  // Next/previous controls
  window.plusSlides = function(n) {
    showSlides(slideIndex += n);
  }

  // Thumbnail image controls
  window.currentSlide = function(n) {
    showSlides(slideIndex = n);
  }

  function showSlides(n) {
    let i;
    let slides = document.getElementsByClassName("image-gallery-image");
    let dots = document.getElementsByClassName("demo");
    let captionText = document.getElementById("caption");
    if (n > slides.length) {slideIndex = 1}
    if (n < 1) {slideIndex = slides.length}
    for (i = 0; i < slides.length; i++) {
      slides[i].classList.remove("active");
    }
    for (i = 0; i < dots.length; i++) {
      dots[i].className = dots[i].className.replace(" active", "");
    }
    slides[slideIndex-1].classList.add("active");
    dots[slideIndex-1].className += " active";

    // Get alt text from the image inside the active slide
    let activeImg = slides[slideIndex-1].querySelector("img");
    if (captionText && activeImg) {
      captionText.innerHTML = activeImg.alt || "";
    }
  }

  Drupal.behaviors.imageGallery = {
    attach: function (context, settings) {
      once('image-gallery-init', '.image-gallery', context).forEach(function() {
        showSlides(slideIndex);
      });
    }
  };

})(Drupal, jQuery, once);
