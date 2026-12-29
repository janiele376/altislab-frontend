const usuarios = JSON.parse(localStorage.getItem("usuarios")) || []
const userLoggedId = Number(localStorage.getItem("userLoggedId"))

const profilePhoto = document.querySelector(".img-user")
const profileName = document.querySelector("#profile-name")
const profileEmail = document.querySelector("#profile-email")
const profilePhone = document.querySelector("#profile-phone")
const profileBirth = document.querySelector("#profile-birth")
const profileCpf = document.querySelector("#profile-cpf")
const profileAddress = document.querySelector("#profile-address")

const userLogged = usuarios.find(function (user) {
    return Number(user.id) === userLoggedId
})

if (!userLogged) {
    window.location.href = "../index.html"
} else {
    showProfile()
}

function formatAddress(user) {

    if (user.street) {

        const street = [
            user.street,
            user.number,
            user.complement
        ].filter(Boolean).join(", ")

        return [
            street,
            user.district,
            user.cityState,
            user.cep
        ].filter(Boolean).join(", ")
    }

    return user.local || ""
}

function showProfile() {

    profileName.textContent = userLogged.name || ""

    profileEmail.append(
        document.createTextNode(" " + (userLogged.email || ""))
    )

    profilePhone.append(
        document.createTextNode(" " + (userLogged.phone || ""))
    )

    const birthDate = userLogged.dateBirth
        ? new Date(userLogged.dateBirth + "T00:00:00").toLocaleDateString("pt-BR")
        : ""

    profileBirth.append(
        document.createTextNode(" " + birthDate)
    )

    profileCpf.append(
        document.createTextNode(" " + (userLogged.cpf || ""))
    )

    profileAddress.append(
        document.createTextNode(" " + formatAddress(userLogged))
    )

    profilePhoto.src = userLogged.photoProfile || "../../imgs/user.svg"
}
