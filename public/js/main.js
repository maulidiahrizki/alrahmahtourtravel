// ======================
// MOBILE MENU TOGGLE
// ======================
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const dropdowns = document.querySelectorAll('.dropdown');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.innerHTML = navMenu.classList.contains('active') 
        ? '<i class="fas fa-times"></i>' 
        : '<i class="fas fa-bars"></i>';
});

document.querySelectorAll('.nav-menu > li > a:not(.dropdown > a)').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.innerHTML = '<i class="fas fa-bars"></i>';
    });
});

dropdowns.forEach(dropdown => {
    const link = dropdown.querySelector('a');
    link.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            e.preventDefault();
            dropdown.classList.toggle('active');
        }
    });
});

window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
        navbar.style.top = '15px';
    } else {
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
        navbar.style.top = '30px';
    }
});

// ======================
// SLIDER FUNCTIONALITY
// ======================
function createDots(slider, dotsContainer, itemsPerSlide = 3) {
    if (!slider || !dotsContainer) return;

    const items = slider.querySelectorAll('.paket-item');
    const itemCount = items.length;

    const visibleItems = Math.min(itemsPerSlide, itemCount);
    const dotCount = Math.ceil(itemCount / visibleItems);

    dotsContainer.innerHTML = '';

    if (dotCount <= 1) {
        dotsContainer.style.display = 'none';
        return;
    }

    dotsContainer.style.display = 'flex';

    for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('div');
        dot.classList.add('slider-dot');
        if (i === 0) dot.classList.add('active');

        dot.addEventListener('click', () => {
            const itemWidth = items[0].offsetWidth + 20;
            slider.scrollTo({
                left: i * itemWidth * visibleItems,
                behavior: 'smooth'
            });
        });

        dotsContainer.appendChild(dot);
    }
}

function initSliderWithDrag(tabId = null) {
    const selector = tabId ? `${tabId} .paket-slider` : '.paket-slider';
    const dotsContainer = tabId ? document.querySelector(`${tabId} .slider-dots`) : document.querySelector('.slider-dots');

    const slider = document.querySelector(selector);
    if (!slider) return;

    const items = slider.querySelectorAll('.paket-item');
    if (items.length === 0) return;

    let itemsPerSlide = 3;
    if (window.innerWidth < 1200) itemsPerSlide = 3;
    if (window.innerWidth < 992) itemsPerSlide = 2;
    if (window.innerWidth < 768) itemsPerSlide = 1;

    createDots(slider, dotsContainer, itemsPerSlide);

    function updateDots() {
        if (!dotsContainer || dotsContainer.style.display === 'none') return;

        const scrollPos = slider.scrollLeft;
        const scrollWidth = slider.scrollWidth - slider.clientWidth;
        const dotCount = dotsContainer.querySelectorAll('.slider-dot').length;

        if (dotCount <= 1) return;

        const activeDot = Math.round((scrollPos / scrollWidth) * (dotCount - 1));

        dotsContainer.querySelectorAll('.slider-dot').forEach((dot, index) => {
            dot.classList.toggle('active', index === activeDot);
        });
    }

    let isDown = false;
    let startX, scrollLeft;

    slider.addEventListener('mousedown', (e) => {
        isDown = true;
        slider.style.cursor = 'grabbing';
        startX = e.pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
    });

    slider.addEventListener('mouseleave', () => {
        isDown = false;
        slider.style.cursor = 'grab';
    });

    slider.addEventListener('mouseup', () => {
        isDown = false;
        slider.style.cursor = 'grab';
        updateDots();
    });

    slider.addEventListener('mousemove', (e) => {
        if(!isDown) return;
        e.preventDefault();
        const x = e.pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
    });

    slider.addEventListener('touchstart', (e) => {
        isDown = true;
        startX = e.touches[0].pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
    });

    slider.addEventListener('touchend', () => {
        isDown = false;
        updateDots();
    });

    slider.addEventListener('touchmove', (e) => {
        if(!isDown) return;
        const x = e.touches[0].pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
    });

    slider.style.cursor = 'grab';
    createDots(slider, dotsContainer, itemsPerSlide);
    slider.addEventListener('scroll', updateDots);
    updateDots();

    window.addEventListener('resize', () => {
        let newItemsPerSlide = 4;
        if (window.innerWidth < 1200) newItemsPerSlide = 3;
        if (window.innerWidth < 992) newItemsPerSlide = 2;
        if (window.innerWidth < 768) newItemsPerSlide = 1;

        createDots(slider, dotsContainer, newItemsPerSlide);
        updateDots();
    });
}

// ======================
// PAKET INFORMASI
// ======================
async function fetchPaketInformasi() {
    try {
        const response = await fetch('/api/paket-informasi');
        if (!response.ok) throw new Error('Gagal mengambil data');
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

async function renderPaketSlider() {
    const paketData = await fetchPaketInformasi();
    const slider = document.querySelector('#tab-informasi .paket-slider');
    const dotsContainer = document.querySelector('#tab-informasi .slider-dots');

    if (paketData.length === 0) {
        slider.innerHTML = '<p class="no-data">Tidak ada paket informasi tersedia saat ini</p>';
        return;
    }

    slider.innerHTML = paketData.map(paket => `
        <div class="paket-item">
            <div class="paket-item-image-container">
                <img src="${paket.gambar_banner}" alt="${paket.judul_program}" class="paket-item-image">
            </div>
            <div class="paket-item-overlay">
                <h3 class="paket-item-title">${paket.judul_program}</h3>
            </div>
            <a href="/paket/informasi/detail/${paket.id_informasi}" class="paket-item-link"></a>
        </div>
    `).join('');

    createDots(slider, dotsContainer, 3);
    initSliderWithDrag('#tab-informasi');
}

// ======================
// PAKET REGULAR
// ======================
async function fetchPaketRegular() {
    try {
        const response = await fetch('/api/paket-regular');
        if (!response.ok) throw new Error('Gagal mengambil data');
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        return [];
    }
}

function renderPaketRegularSlider(paketData) {
    const slider = document.querySelector('#tab-regular .paket-slider');
    const dotsContainer = document.querySelector('#tab-regular .slider-dots');

    if (!paketData || paketData.length === 0) {
        slider.innerHTML = '<p class="no-data">Tidak ada paket tersedia</p>';
        return;
    }

    slider.innerHTML = paketData.map(paket => {
        const isAktif = paket.is_aktif;
        const statusClass = isAktif ? '' : 'non-aktif';
        const badge = isAktif ? '' : '<div class="status-badge"><i class="fas fa-times"></i> Tidak Tersedia</div>';

        return `
        <div class="paket-item ${statusClass}">
            ${badge}
            <div class="paket-item-image-container">
                <img src="${paket.gambar_banner || '/images/default-paket.jpg'}" 
                     alt="${paket.nama_paket}" class="paket-item-image">
            </div>
            <div class="paket-item-overlay">
                <h3 class="paket-item-title">${paket.nama_paket}</h3>
            </div>
            <a href="/paket/detail/${paket.id_paket}" class="paket-item-link"></a>
        </div>
        `;
    }).join('');

    createDots(slider, dotsContainer, 4);
    initSliderWithDrag('#tab-regular');
}

async function fetchAndRenderPaketRegular() {
    const data = await fetchPaketRegular();
    renderPaketRegularSlider(data);
}

// ======================
// TABS FUNCTIONALITY
// ======================
function setupPaketTabs() {
    const tabs = document.querySelectorAll('.paket-tab');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.paket-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

            tab.classList.add('active');
            const tabId = tab.getAttribute('data-tab');
            document.getElementById(`tab-${tabId}`).classList.add('active');

            if (tabId === 'regular') {
                fetchAndRenderPaketRegular();
            } else if (tabId === 'informasi') {
                initSliderWithDrag('#tab-informasi');
            }
        });
    });
}

// ======================
// FOOTER FUNCTIONALITIES
// ======================
const scrollTopBtn = document.querySelector('.scroll-top-btn');

window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('active', window.pageYOffset > 300);
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('current-year').textContent = new Date().getFullYear();

document.querySelectorAll('.layanan-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
        const img = card.querySelector('img');
        img.style.transform = 'scale(1.05)';
        img.style.transition = 'transform 0.5s ease';
    });

    card.addEventListener('mouseleave', () => {
        const img = card.querySelector('img');
        img.style.transform = 'scale(1)';
    });
});

// ======================
// INITIALIZATION
// ======================
document.addEventListener('DOMContentLoaded', () => {
    renderPaketSlider();
    setupPaketTabs();
    fetchTestimonials();

    if (document.querySelector('#tab-regular').classList.contains('active')) {
        fetchAndRenderPaketRegular();
    }
});

function loadSweetAlert() {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
    document.body.appendChild(script);
}

if (typeof Swal === 'undefined') {
    const swalScript = document.createElement('script');
    swalScript.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
    document.head.appendChild(swalScript);

    const swalCSS = document.createElement('link');
    swalCSS.rel = 'stylesheet';
    swalCSS.href = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css';
    document.head.appendChild(swalCSS);
}

// ======================
// TESTIMONI FUNCTIONALITY
// ======================
function initTestimoniSlider() {
    const slider = document.querySelector('.testimoni-slider');
    const prevBtn = document.querySelector('.testimoni-prev');
    const nextBtn = document.querySelector('.testimoni-next');

    if (!slider || !prevBtn || !nextBtn) return;

    let currentPosition = 0;
    const cardWidth = slider.querySelector('.testimoni-card')?.offsetWidth + 20 || 320;

    nextBtn.addEventListener('click', () => {
        const maxScroll = slider.scrollWidth - slider.clientWidth;
        currentPosition = Math.min(currentPosition + cardWidth, maxScroll);
        slider.scrollTo({
            left: currentPosition,
            behavior: 'smooth'
        });
    });

    prevBtn.addEventListener('click', () => {
        currentPosition = Math.max(currentPosition - cardWidth, 0);
        slider.scrollTo({
            left: currentPosition,
            behavior: 'smooth'
        });
    });

    let isDragging = false;
    let startX, scrollLeft;

    slider.addEventListener('mousedown', (e) => {
        isDragging = true;
        slider.style.cursor = 'grabbing';
        startX = e.pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
    });

    slider.addEventListener('mouseleave', () => {
        isDragging = false;
        slider.style.cursor = 'grab';
    });

    slider.addEventListener('mouseup', () => {
        isDragging = false;
        slider.style.cursor = 'grab';
        currentPosition = slider.scrollLeft;
    });

    slider.addEventListener('mousemove', (e) => {
        if(!isDragging) return;
        e.preventDefault();
        const x = e.pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
    });

    slider.addEventListener('touchstart', (e) => {
        isDragging = true;
        startX = e.touches[0].pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
    });

    slider.addEventListener('touchend', () => {
        isDragging = false;
        currentPosition = slider.scrollLeft;
    });

    slider.addEventListener('touchmove', (e) => {
        if(!isDragging) return;
        const x = e.touches[0].pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
    });
}

async function fetchTestimonials() {
    try {
        const response = await fetch('/testimoni-data');
        if (!response.ok) throw new Error('Gagal mengambil data');

        const resJson = await response.json();
        if (resJson.success && Array.isArray(resJson.data)) {
            renderTestimonials(resJson.data);
        } else {
            renderTestimonials([]);
        }
    } catch (error) {
        console.error('Error:', error);
        renderTestimonials([]);
    }
}

function renderTestimonials(testimonials) {
    const slider = document.querySelector('.testimoni-slider');
    if (!slider) return;

    if (!testimonials || testimonials.length === 0) {
        slider.innerHTML = `
            <div class="no-testimonials">
                <i class="fas fa-comment-slash"></i>
                <p>Belum ada testimoni yang tersedia</p>
            </div>
        `;
        return;
    }

    slider.innerHTML = testimonials.map(testimoni => `
        <div class="testimoni-card">
            <div class="testimoni-header-content">
                <div class="testimoni-avatar">
                    ${testimoni.nama_lengkap?.charAt(0).toUpperCase() || 'J'}
                </div>
                <div class="testimoni-meta">
                    <h4 class="testimoni-name">${testimoni.nama_lengkap || 'Jamaah'}</h4>
                    <div class="testimoni-rating">
                        ${[1,2,3,4,5].map(i => 
                            `<i class="fas fa-star ${i <= (testimoni.rating || 5) ? 'active' : ''}"></i>`
                        ).join('')}
                    </div>
                </div>
            </div>
            <div class="testimoni-content">
                <p class="testimoni-text">"${testimoni.pesan || 'Testimoni jamaah'}"</p>
            </div>
            <div class="testimoni-footer">
                <span class="testimoni-location">Asal kota : ${testimoni.asal_kota || '-'}</span>
                <span class="testimoni-date">
                    Tanggal input : ${testimoni.tanggal_kirim ? 
                      new Date(testimoni.tanggal_kirim).toLocaleDateString('id-ID', { 
                        day: 'numeric', 
                        month: 'long', 
                        year: 'numeric' 
                      }) : 
                      new Date().toLocaleDateString('id-ID')}
                </span>
            </div>
        </div>
    `).join('');

    initTestimoniSlider();
}







document.addEventListener('DOMContentLoaded', function() {
    // Ambil data gallery dari API
    fetch('/api/gallery/random')
        .then(response => response.json())
        .then(data => {
            init3dSlider(data.images);
        });
});

function init3dSlider(images) {
    const slider = document.getElementById('slider');
    const dotsContainer = document.getElementById('dots');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const positions = ["pos0", "pos1", "pos2", "pos3", "pos4"];
    let current = 0;

    // Buat slides dari data database
    function createSlides() {
        slider.innerHTML = '';
        
        images.forEach((img, index) => {
            const div = document.createElement('div');
            div.className = 'slide hide';
            div.style.backgroundImage = `url(${img.url})`;
            
            div.innerHTML = `
                <div class="slide-content">

                </div>
            `;
            
            slider.appendChild(div);
        });
    }

    // Buat dots navigation
    function createDots() {
        dotsContainer.innerHTML = '';
        images.forEach((_, idx) => {
            const dot = document.createElement('button');
            dot.className = 'dot';
            dot.addEventListener('click', () => goToSlide(idx));
            dotsContainer.appendChild(dot);
        });
    }

    // Update posisi slides
    function updateSlides() {
        const slides = slider.children;
        const baseWidth = slider.offsetWidth;
        const offsetX = baseWidth * 0.16;
        const depthZ = baseWidth * 0.2;

        for (let i = 0; i < slides.length; i++) {
            slides[i].classList.remove(...positions);
            let relativePos = i - current;

            // Handle infinite loop
            if (relativePos < -2) relativePos += images.length;
            if (relativePos > 2) relativePos -= images.length;

            if (relativePos >= -2 && relativePos <= 2) {
                slides[i].classList.remove('hide');
                
                let x = offsetX * relativePos;
                let z = depthZ * (2 - Math.abs(relativePos));
                let rotate = relativePos * -15;

                slides[i].style.transform = `
                    translateX(${x}px)
                    translateZ(${z}px)
                    rotateY(${rotate}deg)
                `;
                slides[i].style.opacity = 1 - Math.abs(relativePos) * 0.25;
                slides[i].style.zIndex = 3 - Math.abs(relativePos);
            } else {
                slides[i].classList.add('hide');
            }
        }
        updateDots();
    }

    function updateDots() {
        const dots = dotsContainer.children;
        for (let i = 0; i < dots.length; i++) {
            dots[i].classList.toggle('active', i === current);
        }
    }

    function prevSlide() {
        current = (current - 1 + images.length) % images.length;
        updateSlides();
    }

    function nextSlide() {
        current = (current + 1) % images.length;
        updateSlides();
    }

    function goToSlide(idx) {
        current = idx;
        updateSlides();
    }

    // Initialize
    createSlides();
    createDots();
    updateSlides();

    // Event listeners
    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prevSlide();
        if (e.key === 'ArrowRight') nextSlide();
    });

    // Responsive adjustments
    window.addEventListener('resize', updateSlides);
}