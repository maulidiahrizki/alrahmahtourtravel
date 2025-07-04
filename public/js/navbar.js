// public/js/navbar.js
document.addEventListener('DOMContentLoaded', function() {
    // Tangani klik menu navigasi
    document.querySelectorAll('.nav-menu a').forEach(menuLink => {
        // Hanya tambahkan event listener jika link bukan dropdown dan bukan login
        if (!menuLink.closest('.dropdown') && !menuLink.getAttribute('href').startsWith('/')) {
            menuLink.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                scrollToSection(targetId);

                // Tutup mobile menu jika terbuka
                const navbarMenu = document.querySelector('.nav-menu');
                if (navbarMenu) navbarMenu.classList.remove('active');
                const hamburger = document.querySelector('.hamburger');
                if (hamburger) hamburger.classList.remove('active');
            });
        }
    });

    // Fungsi scroll ke section
    function scrollToSection(targetId) {
        // Jika di halaman utama
        if (document.querySelector(targetId)) {
            const targetElement = document.querySelector(targetId);
            const navbarHeight = document.querySelector('.navbar').offsetHeight;
            const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });

            // Update URL tanpa reload
            history.pushState(null, null, targetId);
        } 
        // Jika di halaman lain, redirect ke halaman utama dengan hash
        else {
            window.location.href = `/${targetId}`;
        }
    }

    // Highlight menu aktif saat scroll (hanya di halaman utama)
    if (document.querySelector('#beranda')) {
        window.addEventListener('scroll', function() {
            const scrollPosition = window.scrollY;
            const navbarHeight = document.querySelector('.navbar').offsetHeight;

            document.querySelectorAll('section').forEach(section => {
                const sectionTop = section.offsetTop - navbarHeight - 100;
                const sectionBottom = sectionTop + section.offsetHeight;

                if(scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                    const id = section.getAttribute('id');
                    document.querySelectorAll('.nav-menu a').forEach(link => {
                        link.classList.remove('active');
                        if(link.getAttribute('href') === `#${id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        });
    }
});