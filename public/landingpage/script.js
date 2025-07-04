document.addEventListener('DOMContentLoaded', function() {
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const dropdownToggles = document.querySelectorAll('.mobile-menu .dropdown > a');
const navLinksAll = document.querySelectorAll('.mobile-menu .nav-links a');
const desktopNavLinks = document.querySelectorAll('.floating-navbar .nav-links a'); // Target untuk active section di desktop

hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

dropdownToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const parentLi = toggle.parentElement;
        parentLi.classList.toggle('active');
    });
});

navLinksAll.forEach(link => {
    link.addEventListener('click', (e) => {
        if (window.innerWidth <= 960 && mobileMenu.classList.contains('active')) {
            // Periksa apakah elemen yang diklik BUKAN berada di dalam elemen dengan class 'dropdown'
            if (!e.target.closest('.dropdown')) {
                mobileMenu.classList.remove('active');
                hamburger.classList.remove('active');
            }
        }
    });
});

// Fungsi untuk menandai link aktif berdasarkan bagian yang sedang dilihat
function setActiveSection() {
    const sections = document.querySelectorAll('section');
    const floatingHeaderHeight = document.querySelector('.floating-header').offsetHeight;
    const currentScroll = window.scrollY;
    let activeFound = false; // Tambahkan flag untuk menandai apakah ada section aktif

    sections.forEach(section => {
        const sectionTop = section.offsetTop - floatingHeaderHeight;
        const sectionBottom = sectionTop + section.offsetHeight;
        const sectionId = section.getAttribute('id');
        let correspondingLink;

        if (window.innerWidth <= 960) {
            correspondingLink = document.querySelector(`.mobile-menu .nav-links a[href="#${sectionId}"]`);
        } else {
            correspondingLink = document.querySelector(`.floating-navbar .nav-links a[href="#${sectionId}"]`);
        }

        if (currentScroll >= sectionTop && currentScroll < sectionBottom) {
            if (correspondingLink) {
                // Hapus class 'active' dari semua link terlebih dahulu
                if (window.innerWidth <= 960) {
                    navLinksAll.forEach(link => link.classList.remove('active'));
                } else {
                    desktopNavLinks.forEach(link => link.classList.remove('active'));
                }
                correspondingLink.classList.add('active');
                activeFound = true; // Set flag bahwa ada section aktif
            }
        }
    });

    // Tambahkan class 'active' pada link Beranda HANYA jika tidak ada section aktif yang ditemukan
    if (!activeFound && currentScroll === 0) {
        if (window.innerWidth <= 960) {
            const berandaLinkMobile = document.querySelector('.mobile-menu .nav-links a[href="#beranda"]');
            if (berandaLinkMobile) {
                berandaLinkMobile.classList.add('active');
            }
        } else {
            const berandaLinkDesktop = document.querySelector('.floating-navbar .nav-links a[href="#beranda"]');
            if (berandaLinkDesktop) {
                berandaLinkDesktop.classList.add('active');
            }
        }
    }
}

// Panggil fungsi saat scroll
window.addEventListener('scroll', setActiveSection);

// Panggil fungsi saat halaman dimuat untuk set active di awal
window.addEventListener('load', setActiveSection);

// Smooth scrolling untuk link internal
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();

        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });

        if (window.innerWidth <= 960 && mobileMenu.classList.contains('active')) {
            mobileMenu.classList.remove('active');
            hamburger.classList.remove('active');
        }
    });
});
});
