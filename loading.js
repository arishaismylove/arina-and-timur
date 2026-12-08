
document.documentElement.classList.add("loading-active");

document.addEventListener("DOMContentLoaded", () => {
    document.body.classList.add("loading-active");

    const welcomeScreen = document.getElementById("welcome-screen");

    if (!welcomeScreen) {
        document.documentElement.classList.remove("loading-active");
        document.body.classList.remove("loading-active");
        return;
    }

    const unlockScroll = () => {
        document.documentElement.classList.remove("loading-active");
        document.body.classList.remove("loading-active");
    };

    const observer = new MutationObserver(() => {
        if (welcomeScreen.classList.contains("leaving")) {
            observer.disconnect();

            setTimeout(() => {
                unlockScroll();
            }, 1000);
        }
    });

    observer.observe(welcomeScreen, {
        attributes: true,
        attributeFilter: ["class"]
    });
});
