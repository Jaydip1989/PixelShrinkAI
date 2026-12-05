(function (){
    const storageKey = "theme";
    const savedTheme = localStorage.getItem(storageKey);

    const isValidTheme = ["system", "light", "dark"].includes(savedTheme);

    const theme = isValidTheme ? savedTheme : "system";

    const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).matches;

    const isDark = theme === "dark" || (theme === "system" && prefersDark);

    document.documentElement.classList.toggle("dark", isDark);
})();