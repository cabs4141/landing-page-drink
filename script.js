/**
 * Frontend Interaction Script
 * Menghandle Swiper setup, Dynamic Background, dan GSAP Animations
 */

document.addEventListener("DOMContentLoaded", () => {
    const body = document.getElementById('app-body');

    // Inisialisasi Swiper
    const swiper = new Swiper('.mySwiper', {
        direction: 'vertical', // Scroll vertical layaknya halaman web pada umumnya 
        slidesPerView: 1,
        spaceBetween: 0,
        mousewheel: true,     // Mendukung scroll wheel mouse
        grabCursor: true,     // Kursor drag untuk feel swipe touch
        speed: 800,           // Kecepatan transisi perpindahan slide
        keyboard: {
            enabled: true,
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        on: {
            // Event saat inisialisasi awal
            init: function () {
                const initialSlide = this.slides[this.activeIndex];
                // Eksekusi animasi untuk slide pertama
                requestAnimationFrame(() => animateSlideIn(initialSlide));
            },
            
            // Event saat slide di-swipe/di-scroll dan berpindah
            slideChange: function () {
                const activeSlide = this.slides[this.activeIndex];
                const previousSlide = this.slides[this.previousIndex];
                
                // Ubah warna background sesuai data-bg dari slide yang aktif
                const bgColor = activeSlide.getAttribute('data-bg');
                body.style.backgroundColor = bgColor;

                // Membersihkan animasi slide sebelumnya agar saat kembali, animasinya bersih
                if(previousSlide) {
                    const prevElements = previousSlide.querySelectorAll('.product-img, .slide-title, .slide-desc, .slide-btn, .slide-subtitle, .blob, .slide-bg');
                    gsap.killTweensOf(prevElements); // Hentikan animasi yang mungkin masih berjalan (floating anim)
                    gsap.set(prevElements, { autoAlpha: 0 }); // Sembunyikan ulang
                }

                // Berikan delay sedikit sebelum animasi di-play untuk memberi efek natural saat transisi geser slide selesai
                setTimeout(() => {
                    animateSlideIn(activeSlide);
                }, 300); 
            }
        }
    });

    /**
     * Fungsi untuk Mengawal Animasi Masuk per Slide menggunakan GSAP.
     * Dibuat dinamis agar terasa hidup dan fisikal.
     */
    function animateSlideIn(slide) {
        // Seleksi elemen yang ada di dalam slide ini saja
        const subtitle = slide.querySelector('.slide-subtitle');
        const title = slide.querySelector('.slide-title');
        const desc = slide.querySelector('.slide-desc');
        const btn = slide.querySelector('.slide-btn');
        const img = slide.querySelector('.product-img');
        const blob = slide.querySelector('.blob');
        const bgImg = slide.querySelector('.slide-bg');

        // Pastikan membunuh tween (animasi) lama yang menempel di img agar tidak konflik saat user nge-scroll cepat
        gsap.killTweensOf([img, bgImg]);

        const tl = gsap.timeline();

        // 0. Animasi Ken Burns & Blur untuk Background Gambar
        if (bgImg) {
            gsap.fromTo(bgImg,
                { scale: 1.15, filter: "blur(15px)", autoAlpha: 0 },
                { scale: 1, filter: "blur(0px)", autoAlpha: 1, duration: 2, ease: "power2.out" }
            );
        }

        // 1. Animasi Blob Glow di belakang (Memudar & Membesar perlahan)
        tl.fromTo(blob, 
            { scale: 0, autoAlpha: 0 }, 
            { scale: 1, autoAlpha: 1, duration: 1.5, ease: "sine.out" }
        )
        
        // 2. Animasi Teks & UI (Masuk dari kiri secara berurutan/Staggered)
        .fromTo([subtitle, title, desc, btn],
            { x: -50, autoAlpha: 0 },
            { 
                x: 0, 
                autoAlpha: 1, 
                duration: 0.8, 
                stagger: 0.15, 
                ease: "power3.out" 
            },
            "-=1.2" // Overlap dengan animasi blob
        )
        
        // 3. ANIMASI UTAMA PRODUK JATUH & BERPUTAR (Sesuai Permintaan)
        // Set point jatuh dari -100vh agar turun dari luar layar ke tengah layar
        .fromTo(img,
            { y: "-100vh", rotation: -180, scale: 0.8, autoAlpha: 1 }, // Note: autoAlpha dinilai 1 sejak awal turun agar kerasa fisiknya
            { 
                y: "0%", 
                rotation: 0, 
                scale: 1, 
                duration: 1.5, 
                ease: "bounce.out" // "bounce.out" memberikan efek pantulan fisik layaknya barang jatuh
            },
            "-=1.1" // Mulai jatuh bersamaan ketika teks mulai muncul
        );

        // 4. Floating Idle Animation (Looping animasi melayang)
        // Dieksekusi setelah timeline jatuhnya selesai
        tl.call(() => {
            gsap.to(img, {
                y: "-=20px",        // Bergerak sedikit ke atas
                rotation: "+=2",    // Berputar sangat sedikit
                duration: 2.5, 
                repeat: -1,         // Terulang terus menerus (Infinite Loop)
                yoyo: true,         // Bergerak bolak balik (naik turun)
                ease: "sine.inOut" 
            });
        });
    }
});
