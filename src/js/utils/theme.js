const themeDark = document.querySelector(".btn-dark")
const themeLight = document.querySelector(".btn-light")
const body = document.body

const saveTheme = localStorage.getItem("theme") || "light"

function changeTheme(theme) {
    if (theme === "dark") {
        body.classList.add("dark-mode")
        document.documentElement.classList.add("dark-mode")

        if (themeDark) {
            themeDark.classList.add("active")
        }

        if (themeLight) {
            themeLight.classList.remove("active")
        }

    } else {
        body.classList.remove("dark-mode")
        document.documentElement.classList.remove("dark-mode")

        if (themeDark) {
            themeDark.classList.remove("active")
        }

        if (themeLight) {
            themeLight.classList.add("active")
        }
    }
}

changeTheme(saveTheme)

if (themeLight) {
    themeLight.addEventListener("click", function() {
        localStorage.setItem("theme", "light")
        changeTheme("light")
    })
}

if (themeDark) {
    themeDark.addEventListener("click", function() {
        localStorage.setItem("theme", "dark")
        changeTheme("dark")
    })
}