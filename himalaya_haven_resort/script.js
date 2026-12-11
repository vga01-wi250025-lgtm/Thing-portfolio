// MOBILE MENU

function toggleMenu() {

    const menu = document.getElementById("navMenu");

    if (menu) {
        menu.classList.toggle("active");
        return;
    }

    const nav = document.querySelector(".nav");
    const button = document.querySelector(".menu-toggle");
    if (nav && button) {
        const open = nav.classList.toggle("open");
        button.setAttribute("aria-expanded", open);
    }

}


// LANGUAGE TRANSLATION

const languageSelect = document.getElementById("language");

if (languageSelect) languageSelect.addEventListener("change", function() {

    const language = this.value;

    document.querySelectorAll("[data-en]").forEach(element => {

        element.innerText = element.getAttribute("data-" + language);

    });

});


// BOOKING FORM

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) bookingForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const language = document.getElementById("language").value;

    const messages = {

        en: "Thank you! Your demo booking enquiry has been received. No real reservation was made.",

        ne: "धन्यवाद! तपाईंको डेमो बुकिङ अनुरोध प्राप्त भयो। वास्तविक बुकिङ गरिएको छैन।",

        ja: "ありがとうございます。デモ予約のお問い合わせを受け付けました。実際の予約は行われていません。"

    };

    document.getElementById("bookingMessage").innerText =
        messages[language];

    bookingForm.reset();

});


// SMOOTH SCROLL

document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", function() {

        const menu = document.getElementById("navMenu");
        if (menu) menu.classList.remove("active");

        const nav = document.querySelector(".nav");
        const button = document.querySelector(".menu-toggle");
        if (nav) nav.classList.remove("open");
        if (button) button.setAttribute("aria-expanded", "false");

    });

});

const resortNav = document.querySelector(".nav");
const resortMenuButton = document.querySelector(".menu-toggle");
if (resortNav && resortMenuButton) {
    resortMenuButton.addEventListener("click", () => {
        const open = resortNav.classList.toggle("open");
        resortMenuButton.setAttribute("aria-expanded", open);
    });
}