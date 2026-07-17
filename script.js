// =====================================================================
// 要素を取得する / SELECT ELEMENTS
// (このページ全体で使う要素をまとめて取得しておく)
// (grab all the elements we'll need, once, at the top)
// =====================================================================

const logoBtn = document.getElementById("logoBtn");
const logoInfo = document.getElementById("logoInfo");

const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");

const closeBtn = document.getElementById("closeBtn");
const overlay = document.getElementById("overlay");


// =====================================================================
// HMDSロゴ：クリックで名前カードの表示/非表示を切り替える
// HMDS LOGO -> click to show/hide the name card
// =====================================================================
logoBtn.addEventListener("click", () => {
    logoInfo.classList.toggle("active");
});


// =====================================================================
// サイドバーを開く / OPEN SIDEBAR
// =====================================================================
menuBtn.addEventListener("click", () => {
    sidebar.classList.add("active");
    overlay.classList.add("active");
});


// =====================================================================
// サイドバーを閉じる（閉じるボタン、または暗い背景をクリック）
// CLOSE SIDEBAR (close button or overlay click)
// =====================================================================
closeBtn.addEventListener("click", () => {
    sidebar.classList.remove("active");
    overlay.classList.remove("active");
});

overlay.addEventListener("click", () => {
    sidebar.classList.remove("active");
    overlay.classList.remove("active");
});


// =====================================================================
// メニューのリンクをクリックしたらサイドバーを閉じる
// 今は1ページの中の「#home」のようなアンカーリンクなので、
// クリックした瞬間にスクロールが始まる。サイドバーはその前に閉じておく。
//
// CLOSE MENU WHEN A LINK IS CLICKED
// Every link is now an anchor ("#home", "#about", ...) inside this
// single page. We close the sidebar right away so the scroll animation
// isn't blocked by the open menu.
// =====================================================================
const navLinks = document.querySelectorAll(".sidebar a");
navLinks.forEach(link => {
    link.addEventListener("click", () => {
        sidebar.classList.remove("active");
        overlay.classList.remove("active");
    });
});


// =====================================================================
// HMDSロゴのカードの外側をクリックしたら閉じる
// CLOSE HMDS NAME CARD WHEN CLICKING OUTSIDE OF IT
// =====================================================================
document.addEventListener("click", (e) => {
    if (!logoBtn.contains(e.target) && !logoInfo.contains(e.target)) {
        logoInfo.classList.remove("active");
    }
});


// =====================================================================
// スクロールに合わせてメニューをハイライトする（スクロールスパイ）
// 今画面に映っているセクションに対応するメニュー項目に
// "active" クラスをつけて、色を変える。
//
// SCROLL-SPY: HIGHLIGHT THE CURRENT SECTION IN THE MENU
// Watches which <section> is currently visible on screen, and adds
// the "active" class to the matching sidebar link so the person
// always sees where they are on the page.
// =====================================================================
const allSections = document.querySelectorAll("section[id]");

const scrollSpyObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const currentId = entry.target.getAttribute("id");

                // 全部のリンクからactiveを外して、今のセクションのリンクだけ付け直す
                // Remove "active" from every link, then add it back only
                // to the link that matches the section now on screen
                navLinks.forEach(link => {
                    const isCurrent = link.getAttribute("href") === `#${currentId}`;
                    link.classList.toggle("active", isCurrent);
                });
            }
        });
    },
    {
        // 画面の真ん中あたりに来たセクションを「今見ている」と判定する
        // Treat a section as "in view" once it crosses the middle of the screen
        rootMargin: "-45% 0px -45% 0px",
        threshold: 0,
    }
);

allSections.forEach(section => scrollSpyObserver.observe(section));


// =====================================================================
// 「日本探訪」の写真スライダー / EXPLORE JAPAN PHOTO SLIDER
// (このセクションにしか無い要素なので、無かったら何もしない)
// (these elements only exist inside the Explore Japan section, so we
// check for them first before doing anything)
// =====================================================================
document.addEventListener("DOMContentLoaded", function () {

    const wrapper = document.getElementById("slider-wrapper");
    const prevBtn = document.getElementById("prev-btn");
    const nextBtn = document.getElementById("next-btn");
    const frameText = document.getElementById("frame-text");
    const dotsContainer = document.getElementById("dots-container");

    // スライダーの要素が無ければここで終了（エラーを防ぐため）
    // If the slider elements aren't found, stop here (prevents errors)
    if (!wrapper || !prevBtn || !nextBtn || !frameText || !dotsContainer) {
        return;
    }

    const cards = document.querySelectorAll(".slider-card");
    const totalCards = cards.length;
    let currentIndex = 0;

    // 写真の枚数分だけ、下に小さいドットを作る
    // Create one small dot per photo
    for (let i = 0; i < totalCards; i++) {
        const dot = document.createElement("span");
        dot.classList.add("g-dot");
        if (i === 0) dot.classList.add("active");
        dotsContainer.appendChild(dot);
    }

    const dots = document.querySelectorAll(".g-dot");

    // 指定した番号の写真までスクロールして、ドットと「FRAME 0X」の文字を更新する
    // Scrolls to the given photo and updates the dots + "FRAME 0X" text
    function updateSlider(index) {
        const cardWidth = cards[0].offsetWidth + 20; // カードの幅 + 隙間 / card width + gap
        wrapper.scrollTo({ left: cardWidth * index, behavior: "smooth" });

        dots.forEach(dot => dot.classList.remove("active"));
        dots[index].classList.add("active");

        frameText.textContent = `FRAME ${String(index + 1).padStart(2, "0")}`;
        currentIndex = index;
    }

    // 「次へ」「前へ」ボタン（端まで行ったら反対側に戻る）
    // Next / Previous buttons (loop back around at the ends)
    nextBtn.addEventListener("click", () => {
        let nextIndex = currentIndex + 1;
        if (nextIndex >= totalCards) nextIndex = 0;
        updateSlider(nextIndex);
    });

    prevBtn.addEventListener("click", () => {
        let prevIndex = currentIndex - 1;
        if (prevIndex < 0) prevIndex = totalCards - 1;
        updateSlider(prevIndex);
    });

    // 手でスワイプした時も、ドットとフレーム番号がズレないように合わせる
    // Keep dots + frame text in sync if the user swipes/scrolls manually
    let scrollTimeout;
    wrapper.addEventListener("scroll", () => {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const cardWidth = cards[0].offsetWidth + 20;
            const newIndex = Math.round(wrapper.scrollLeft / cardWidth);
            if (newIndex !== currentIndex && newIndex >= 0 && newIndex < totalCards) {
                dots.forEach(dot => dot.classList.remove("active"));
                dots[newIndex].classList.add("active");
                frameText.textContent = `FRAME ${String(newIndex + 1).padStart(2, "0")}`;
                currentIndex = newIndex;
            }
        }, 100);
    });
});
