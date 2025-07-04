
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

// Close menu when clicking a link
document.querySelectorAll('.nav-menu > li > a:not(.dropdown > a)').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.innerHTML = '<i class="fas fa-bars"></i>';
    });
});

// Mobile dropdown functionality
dropdowns.forEach(dropdown => {
    const link = dropdown.querySelector('a');
    
    link.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            e.preventDefault();
            dropdown.classList.toggle('active');
        }
    });
});

// Navbar scroll effect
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

// Fungsi untuk membuat dots
function createDots(slider, dotsContainer, itemsPerSlide = 3) {
    if (!slider || !dotsContainer) return;
    
    const items = slider.querySelectorAll('.paket-item');
    const itemCount = items.length;
    
    // Hitung jumlah dots berdasarkan item yang bisa ditampilkan sekaligus
    const visibleItems = Math.min(itemsPerSlide, itemCount);
    const dotCount = Math.ceil(itemCount / visibleItems);
    
    dotsContainer.innerHTML = '';
    
    // Jika hanya ada 1 dot, sembunyikan dots container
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
            const itemWidth = items[0].offsetWidth + 20; // Include gap
            slider.scrollTo({
                left: i * itemWidth * visibleItems,
                behavior: 'smooth'
            });
        });
        
        dotsContainer.appendChild(dot);
    }
}

// Fungsi universal untuk slider
function initSliderWithDrag(tabId = null) {
    const selector = tabId ? `${tabId} .paket-slider` : '.paket-slider';
    const dotsContainer = tabId ? document.querySelector(`${tabId} .slider-dots`) : document.querySelector('.slider-dots');
    
    const slider = document.querySelector(selector);
    if (!slider) return;
    
    const items = slider.querySelectorAll('.paket-item');
    if (items.length === 0) return;
    
    // Hitung item per slide (responsive)
    let itemsPerSlide = 3;
    if (window.innerWidth < 1200) itemsPerSlide = 3;
    if (window.innerWidth < 992) itemsPerSlide = 2;
    if (window.innerWidth < 768) itemsPerSlide = 1;
    
    // Buat dots
    createDots(slider, dotsContainer, itemsPerSlide);
    
    // Update dots position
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
    
    // Mouse events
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
    
    // Touch events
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
    
    // Initialize
    slider.style.cursor = 'grab';
    createDots(slider, dotsContainer, itemsPerSlide);
    slider.addEventListener('scroll', updateDots);
    updateDots();
    
    window.addEventListener('resize', () => {
        // Hitung ulang items per slide saat resize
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
                // Inisialisasi ulang slider untuk tab informasi
                initSliderWithDrag('#tab-informasi');
            }
        });
    });
}







// ======================
// GALLERY FUNCTIONALITY
// ======================

// Kategori mapping untuk filter
const categoryMapping = {
    'masjid_nabawi': 'Masjid Nabawi',
    'masjid_quba': 'Masjid Quba',
    'kebun_kurma': 'Kebun Kurma',
    'jabal_uhud': 'Jabal Uhud',
    'percetakan_alquran': 'Percetakan Al-Quran',
    'jabal_magnet': 'Jabal Magnet',
    'masjid_qiblatain': 'Masjid Qiblatain',
    'masjidil_haram': 'Masjidil Haram',
    'jabal_tsur': 'Jabal Tsur',
    'jabal_rahmah': 'Jabal Rahmah',
    'kota_thoif': 'Kota Thoif'
};

// Fetch gallery data
async function fetchGalleryData() {
    try {
        const response = await fetch('/gallery/api/gallery');
        if (!response.ok) throw new Error('Gagal mengambil data gallery');
        return await response.json();
    } catch (error) {
        console.error('Error fetching gallery:', error);
        return [];
    }
}

// Render gallery items
function renderGalleryItems(items) {
    // Reset current gallery items
    currentGalleryItems = [];
    
    const landscapeContainer = document.querySelector('.landscape-items');
    const portraitContainer = document.querySelector('.portrait-items');
    
    // Clear existing items
    landscapeContainer.innerHTML = '';
    portraitContainer.innerHTML = '';
    
    if (items.length === 0) {
        const noItemsMsg = document.createElement('div');
        noItemsMsg.className = 'no-gallery-message';
        noItemsMsg.innerHTML = `
            <i class="fas fa-images"></i>
            <p>Belum ada galeri yang tersedia</p>
        `;
        landscapeContainer.appendChild(noItemsMsg);
        return;
    }
    
    // Render semua item ke currentGalleryItems dengan urutan yang benar
    items.forEach((item, index) => {
        currentGalleryItems.push(item);
        const categoryName = categoryMapping[item.kategori] || item.kategori;
        const container = item.orientasi === 'landscape' ? landscapeContainer : portraitContainer;
        const itemElement = createGalleryItem(item, categoryName, item.orientasi, index);
        container.appendChild(itemElement);
    });
    
    // Initialize sliders and dots
    initSlider('.landscape-items', '.landscape-dots', landscapeContainer.children.length);
    initSlider('.portrait-items', '.portrait-dots', portraitContainer.children.length);
}

// Fungsi pembuat item gallery
function createGalleryItem(item, categoryName, orientation, index) {
    const itemElement = document.createElement('div');
    itemElement.className = `gallery-item ${orientation}`;
    itemElement.setAttribute('data-category', item.kategori);
    itemElement.setAttribute('data-index', index);
    
    if (!item.gambar || item.gambar === '') {
        itemElement.classList.add('empty');
        itemElement.innerHTML = `
            <div class="empty-message">
                <i class="fas fa-image"></i>
                Gambar Tidak Tersedia
            </div>
        `;
    } else {
        itemElement.innerHTML = `
            <img src="${item.gambar}" alt="${categoryName}" loading="lazy">
            <div class="gallery-item-overlay">
                <h3 class="gallery-item-title">${categoryName}</h3>
            </div>
        `;
        
        // Pasang event listener ke seluruh div gallery-item
        itemElement.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openLightbox(index);
        });
    }
    
    return itemElement;
}


// Filter gallery items
function filterGallery(items, filter) {
    if (filter === 'all') return [...items]; // Return copy baru
    if (filter === 'lainnya') {
        return items.filter(item => !Object.keys(categoryMapping).includes(item.kategori));
    }
    return items.filter(item => item.kategori === filter);
}

async function initGallery() {
    setupLightbox();
    const filterButtons = document.querySelectorAll('.filter-btn');
    const items = await fetchGalleryData();
    
    // Initial render
    renderGalleryItems(items);
    
    // Filter functionality
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const filter = button.dataset.filter;
            const filteredItems = filterGallery(items, filter);
            renderGalleryItems(filteredItems);
        });
    });
}


// Fungsi untuk membuat dots
function createDots(slider, dotsContainer, itemsPerSlide = 3) {
    if (!slider || !dotsContainer) return;
    
    const items = slider.querySelectorAll('.paket-item');
    const itemCount = items.length;
    
    // Jika tidak ada item atau hanya 1 item, sembunyikan dots
    if (itemCount <= itemsPerSlide) {
        dotsContainer.style.display = 'none';
        return;
    }
    
    // Hitung jumlah dots yang dibutuhkan
    const dotCount = Math.ceil(itemCount / itemsPerSlide);
    
    dotsContainer.innerHTML = '';
    dotsContainer.style.display = 'flex';
    
    for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('div');
        dot.classList.add('slider-dot');
        if (i === 0) dot.classList.add('active');
        
        dot.addEventListener('click', () => {
            const itemWidth = items[0].offsetWidth + 20; // Include gap
            slider.scrollTo({
                left: i * itemWidth * itemsPerSlide,
                behavior: 'smooth'
            });
        });
        
        dotsContainer.appendChild(dot);
    }
}


// Lightbox functionality
let currentLightboxIndex = 0;
let currentGalleryItems = [];

function setupLightbox() {
    const lightbox = document.getElementById('gallery-lightbox');
    const closeBtn = document.querySelector('.close-btn');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    
    closeBtn.addEventListener('click', () => {
        lightbox.style.display = 'none';
    });
    
    prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        currentLightboxIndex = (currentLightboxIndex - 1 + currentGalleryItems.length) % currentGalleryItems.length;
        updateLightboxImage();
    });
    
    nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        currentLightboxIndex = (currentLightboxIndex + 1) % currentGalleryItems.length;
        updateLightboxImage();
    });
    
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.style.display = 'none';
        }
    });
    
    // Tambahkan event listener untuk keyboard
    document.addEventListener('keydown', (e) => {
        if (lightbox.style.display === 'flex') {
            if (e.key === 'Escape') {
                lightbox.style.display = 'none';
            } else if (e.key === 'ArrowLeft') {
                currentLightboxIndex = (currentLightboxIndex - 1 + currentGalleryItems.length) % currentGalleryItems.length;
                updateLightboxImage();
            } else if (e.key === 'ArrowRight') {
                currentLightboxIndex = (currentLightboxIndex + 1) % currentGalleryItems.length;
                updateLightboxImage();
            }
        }
    });
}

function updateLightboxImage() {
    const item = currentGalleryItems[currentLightboxIndex];
    const lightboxImg = document.getElementById('lightbox-image');
    const caption = document.querySelector('.lightbox-caption');
    
    if (item && item.gambar) {
        lightboxImg.src = item.gambar;
        caption.textContent = categoryMapping[item.kategori] || item.kategori;
    }
}

function openLightbox(index) {
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-image');
    const caption = document.querySelector('.lightbox-caption');
    
    if (index >= 0 && index < currentGalleryItems.length) {
        const item = currentGalleryItems[index];
        lightboxImg.src = item.gambar;
        lightboxImg.onload = function() {
            // Setelah gambar selesai dimuat, pastikan posisi tengah
            centerImageInLightbox();
        };
        caption.textContent = categoryMapping[item.kategori] || item.kategori;
        currentLightboxIndex = index;
        lightbox.style.display = 'flex';
    }
}

function centerImageInLightbox() {
    const lightboxImg = document.getElementById('lightbox-image');
    const container = document.querySelector('.lightbox-content-container');
    
    // Reset style sebelumnya
    lightboxImg.style.margin = 'auto';
    container.style.justifyContent = 'center';
    container.style.alignItems = 'center';
}

// Tambahkan event listener untuk resize window
window.addEventListener('resize', function() {
    if (document.getElementById('gallery-lightbox').style.display === 'flex') {
        centerImageInLightbox();
    }
});

// Fungsi untuk preload gambar sebelahnya
function preloadAdjacentImages(currentIndex) {
    const preloadIndices = [
        (currentIndex - 1 + currentGalleryItems.length) % currentGalleryItems.length,
        (currentIndex + 1) % currentGalleryItems.length
    ];
    
    preloadIndices.forEach(index => {
        if (currentGalleryItems[index]?.gambar) {
            const img = new Image();
            img.src = currentGalleryItems[index].gambar;
        }
    });
}


// Initialize slider with dots
function initSlider(sliderSelector, dotsSelector, itemCount) {
    const slider = document.querySelector(sliderSelector);
    const dotsContainer = document.querySelector(dotsSelector);
    
    if (!slider || !dotsContainer) return;
    
    // Hitung jumlah dots berdasarkan item yang terlihat
    const sliderWidth = slider.offsetWidth;
    const itemWidth = slider.querySelector('.gallery-item')?.offsetWidth || 300;
    const itemsPerPage = Math.max(1, Math.floor(sliderWidth / itemWidth));
    const dotCount = Math.ceil(itemCount / itemsPerPage);
    
    // Bersihkan dots yang ada
    dotsContainer.innerHTML = '';
    
    // Buat dots baru
    for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('div');
        dot.className = 'slider-dot';
        if (i === 0) dot.classList.add('active');
        
        dot.addEventListener('click', () => {
            const scrollPos = i * (itemWidth + 20) * itemsPerPage;
            slider.scrollTo({
                left: scrollPos,
                behavior: 'smooth'
            });
        });
        
        dotsContainer.appendChild(dot);
    }
    
    // Update dots saat scroll
    slider.addEventListener('scroll', () => {
        const scrollPos = slider.scrollLeft;
        const scrollWidth = slider.scrollWidth - slider.clientWidth;
        const activeDot = Math.round((scrollPos / scrollWidth) * (dotCount - 1));
        
        dotsContainer.querySelectorAll('.slider-dot').forEach((dot, index) => {
            dot.classList.toggle('active', index === activeDot);
        });
    });
    
    // Fungsi drag untuk slider
    let isDown = false;
    let startX;
    let scrollLeft;
    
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
    });
    
    slider.addEventListener('mousemove', (e) => {
        if(!isDown) return;
        e.preventDefault();
        const x = e.pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
    });
    
    // Touch events untuk mobile
    slider.addEventListener('touchstart', (e) => {
        isDown = true;
        startX = e.touches[0].pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
    });
    
    slider.addEventListener('touchend', () => {
        isDown = false;
    });
    
    slider.addEventListener('touchmove', (e) => {
        if(!isDown) return;
        const x = e.touches[0].pageX - slider.offsetLeft;
        const walk = (x - startX) * 2;
        slider.scrollLeft = scrollLeft - walk;
    });
}







// ======================
// FOOTER FUNCTIONALITIES
// ======================
// Scroll to top button
const scrollTopBtn = document.querySelector('.scroll-top-btn');

window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('active', window.pageYOffset > 300);
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Set current year in footer
document.getElementById('current-year').textContent = new Date().getFullYear();

// Fungsi untuk update jadwal sholat berdasarkan lokasi
function updatePrayerTimes() {
    // Default times (akan diupdate oleh API)
    const defaultTimes = {
        subuh: '04:30',
        dzuhur: '12:00',
        ashar: '15:15',
        maghrib: '18:00',
        isya: '19:15'
    };
    
    // Coba dapatkan lokasi pengguna
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                fetchPrayerTimes(latitude, longitude);
            },
            error => {
                console.error("Error getting location:", error);
                renderPrayerTimes(defaultTimes);
            }
        );
    } else {
        console.log("Geolocation not supported");
        renderPrayerTimes(defaultTimes);
    }
}

// Fungsi untuk fetch jadwal sholat dari API
function fetchPrayerTimes(lat, lng) {
    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    // Gunakan API Aladhan atau yang lainnya
    fetch(`https://api.aladhan.com/v1/timings/${day}-${month}-${year}?latitude=${lat}&longitude=${lng}&method=2`)
        .then(response => response.json())
        .then(data => {
            if (data.code === 200 && data.data) {
                const timings = data.data.timings;
                const formattedTimes = {
                    subuh: timings.Fajr,
                    dzuhur: timings.Dhuhr,
                    ashar: timings.Asr,
                    maghrib: timings.Maghrib,
                    isya: timings.Isha
                };
                renderPrayerTimes(formattedTimes);
            } else {
                throw new Error("Invalid prayer times data");
            }
        })
        .catch(error => {
            console.error("Error fetching prayer times:", error);
            // Fallback ke default times jika API gagal
            renderPrayerTimes({
                subuh: '04:30',
                dzuhur: '12:00',
                ashar: '15:15',
                maghrib: '18:00',
                isya: '19:15'
            });
        });
}

// Fungsi untuk render jadwal sholat
function renderPrayerTimes(times) {
    const container = document.querySelector('.prayer-times-grid');
    if (!container) return;
    
    container.innerHTML = `
        <div class="prayer-time">
            <span class="prayer-name">Subuh</span>
            <span class="prayer-hour">${times.subuh}</span>
        </div>
        <div class="prayer-time">
            <span class="prayer-name">Dzuhur</span>
            <span class="prayer-hour">${times.dzuhur}</span>
        </div>
        <div class="prayer-time">
            <span class="prayer-name">Ashar</span>
            <span class="prayer-hour">${times.ashar}</span>
        </div>
        <div class="prayer-time">
            <span class="prayer-name">Maghrib</span>
            <span class="prayer-hour">${times.maghrib}</span>
        </div>
        <div class="prayer-time">
            <span class="prayer-name">Isya</span>
            <span class="prayer-hour">${times.isya}</span>
        </div>
    `;
}

// Panggil fungsi update jadwal sholat saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    updatePrayerTimes();
    
    // Update jadwal sholat setiap 1 jam
    setInterval(updatePrayerTimes, 3600000);
    
    // Set tahun saat ini
    document.getElementById('current-year').textContent = new Date().getFullYear();
});

// Hover effect for layanan cards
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
    updatePrayerTimes();
    initGallery();
    fetchTestimonials();
    
    if (document.querySelector('#tab-regular').classList.contains('active')) {
        fetchAndRenderPaketRegular();
    }
});













// Fungsi untuk format tanggal dd-mm-yy
function formatDate(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}-${month}-${year}`;
}
























function loadSweetAlert() {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
    document.body.appendChild(script);
}


// Pastikan SweetAlert2 sudah dimuat
if (typeof Swal === 'undefined') {
    const swalScript = document.createElement('script');
    swalScript.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
    document.head.appendChild(swalScript);
    
    const swalCSS = document.createElement('link');
    swalCSS.rel = 'stylesheet';
    swalCSS.href = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css';
    document.head.appendChild(swalCSS);
}


// ====================== //
// TESTIMONI FUNCTIONALITY - FIXED VERSION
// ====================== //

// Fungsi utama untuk inisialisasi slider testimoni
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
    
    // Enable drag functionality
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
    
    // Touch events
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

// Fungsi untuk mengambil dan menampilkan testimoni
async function fetchTestimonials() {
    try {
        const response = await fetch('/testimoni-data');
        if (!response.ok) throw new Error('Gagal mengambil data');
        
        const resJson = await response.json();
        if (resJson.success && Array.isArray(resJson.data)) {
            console.log('Testimoni data diterima:', resJson.data);
            renderTestimonials(resJson.data);
        } else {
            console.log('Tidak ada data testimoni atau format salah', resJson);
            renderTestimonials([]);
        }
    } catch (error) {
        console.error('Error:', error);
        renderTestimonials([]);
    }
}

// Fungsi untuk merender testimoni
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
    
    // Inisialisasi slider setelah render
    initTestimoniSlider();
}
