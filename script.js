/* ==========================================================================
   INTERACTION LOGIC - PURPOSE EXCHANGE (LES HARAS DE RASIGNANI)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initScrollHeader();
  initMobileNavigation();
  initDonationCalculator();
  initContactForm();
  initScrollAnimations();
  initGalleryFilter();
});

/* --- Scroll Header Behavior --- */
function initScrollHeader() {
  const header = document.querySelector('header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scroll-scrolled');
    } else {
      header.classList.remove('scroll-scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Run once in case user refreshes scrolled down
}

/* --- Mobile Navigation --- */
function initMobileNavigation() {
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileOverlay = document.querySelector('.mobile-overlay');

  if (!hamburger || !mobileMenu || !mobileOverlay) return;

  const toggleMenu = () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    mobileOverlay.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  };

  hamburger.addEventListener('click', toggleMenu);
  mobileOverlay.addEventListener('click', toggleMenu);

  // Close mobile menu when clicking a link
  const mobileLinks = mobileMenu.querySelectorAll('a');
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (mobileMenu.classList.contains('open')) {
        toggleMenu();
      }
    });
  });
}

/* --- Donation Calculator (soutenir.html) --- */
function initDonationCalculator() {
  const donationButtons = document.querySelectorAll('.donation-btn');
  const customInput = document.getElementById('custom-donation');
  const impactTitle = document.getElementById('impact-title');
  const impactDesc = document.getElementById('impact-desc');
  const taxInfo = document.getElementById('tax-reduction');

  if (!donationButtons.length || !impactTitle || !impactDesc) return;

  const donationImpacts = {
    20: {
      title: "Alimentation d'un animal",
      desc: "Grâce à votre don de 20€, nous pouvons fournir une journée complète de foin et d'aliments spécialisés pour un cheval ou un âne du refuge.",
      deduction: 6.80
    },
    50: {
      title: "Soins et Bains d'Oiseaux",
      desc: "Un don de 50€ permet de financer les médicaments de base, le nettoyage des volières et les soins d'urgence pour trois oiseaux blessés accueillis au refuge.",
      deduction: 17.00
    },
    100: {
      title: "Visite Vétérinaire Complète",
      desc: "Avec 100€, vous financez l'intervention d'un vétérinaire équin pour le suivi de santé complet (vaccination, dentisterie ou traitement ostéopathique) d'un animal sauvé.",
      deduction: 34.00
    },
    250: {
      title: "Parrainage Hebdomadaire",
      desc: "Un soutien exceptionnel de 250€ couvre l'intégralité de l'hébergement, des soins quotidiens et de la nourriture pour un cheval âgé ou handicapé pendant deux semaines.",
      deduction: 85.00
    }
  };

  const updateImpact = (amount) => {
    const numericAmount = parseFloat(amount) || 0;
    
    // Calculate 66% tax reduction for French associations (Loi 1901)
    const reductionAmount = (numericAmount * 0.66).toFixed(2);
    const netCost = (numericAmount - parseFloat(reductionAmount)).toFixed(2);

    if (taxInfo) {
      taxInfo.innerHTML = `<strong>Déduction Fiscale de 66% :</strong> Après déduction, votre don ne vous coûte réellement que <strong>${netCost}€</strong> (réduction d'impôt de ${reductionAmount}€).`;
    }

    // Determine descriptive impact
    let title = "Soutien Général du Refuge";
    let desc = `Votre don de ${numericAmount}€ sera entièrement alloué aux soins d'urgence, à l'hébergement des animaux abandonnés et à l'entretien de nos installations à Borgo.`;

    // Find closest matched range or direct tier
    if (numericAmount >= 250) {
      title = donationImpacts[250].title;
      desc = donationImpacts[250].desc + ` (Montant supplémentaire de ${numericAmount - 250}€ alloué aux fonds généraux du refuge).`;
    } else if (numericAmount >= 100) {
      title = donationImpacts[100].title;
      desc = donationImpacts[100].desc + ` (Soutien additionnel pour les soins quotidiens).`;
    } else if (numericAmount >= 50) {
      title = donationImpacts[50].title;
      desc = donationImpacts[50].desc;
    } else if (numericAmount >= 20) {
      title = donationImpacts[20].title;
      desc = donationImpacts[20].desc;
    } else if (numericAmount > 0) {
      title = "Nourriture quotidienne";
      desc = `Votre don de ${numericAmount}€ permet d'acheter de la nourriture de base pour les petits pensionnaires et oiseaux du refuge.`;
    }

    impactTitle.textContent = title;
    impactDesc.textContent = desc;
  };

  // Button clicks
  donationButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      donationButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const val = btn.dataset.amount;
      if (customInput) customInput.value = val;
      updateImpact(val);
    });
  });

  // Custom input changes
  if (customInput) {
    customInput.addEventListener('input', (e) => {
      const val = e.target.value;
      
      // Remove active class from buttons unless it matches exactly
      donationButtons.forEach(btn => {
        if (btn.dataset.amount === val) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      updateImpact(val);
    });
  }

  // Set default initial state (50€)
  updateImpact(50);
}

/* --- Contact Form Interaction --- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const alertSuccess = document.getElementById('alert-success');

  if (!form || !alertSuccess) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Perform minimal check
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !message) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    // Showcase success message
    alertSuccess.style.display = 'block';
    form.reset();

    // Scroll to success message
    alertSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Hide alert after 8 seconds
    setTimeout(() => {
      alertSuccess.style.display = 'none';
    }, 8000);
  });
}

/* --- Scroll Animations (Intersection Observer) --- */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('.fade-in-up');
  
  if (!animatedElements.length) return;

  const observerOptions = {
    root: null, // viewport
    rootMargin: '0px',
    threshold: 0.15 // trigger when 15% of element is visible
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('appear');
        observer.unobserve(entry.target); // only animate once
      }
    });
  }, observerOptions);

  animatedElements.forEach(el => {
    observer.observe(el);
  });
}

/* --- Gallery Category Filtering --- */
function initGalleryFilter() {
  const filterButtons = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (!filterButtons.length || !galleryItems.length) return;

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active class on buttons
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      // Filter gallery items
      galleryItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        if (filterValue === 'all' || itemCategory === filterValue) {
          item.classList.remove('hide');
        } else {
          item.classList.add('hide');
        }
      });
    });
  });
}
