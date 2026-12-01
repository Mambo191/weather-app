const themeToggle = document.querySelector("#theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');

themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.dataset.theme !== "dark";
    const theme = isDark ? "dark" : "light";

    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.querySelector("span").textContent = isDark ? "☀" : "☾";
    themeColor.setAttribute("content", isDark ? "#101927" : "#f6f8fb");
});
