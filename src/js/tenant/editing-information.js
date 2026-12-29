
const usuarios = JSON.parse(localStorage.getItem("usuarios")) || []
const userLoggedId = Number(localStorage.getItem("userLoggedId"))

let profileName = document.querySelector("#profile-name")

let inputEmail = document.querySelector("#input-email")
let inputPhone = document.querySelector("#input-telefone")
let inputBirth = document.querySelector("#input-data-nasc")
let inputCpf = document.querySelector("#input-cpf")

let inputCep = document.querySelector("#input-cep")
let inputStreet = document.querySelector("#input-street")
let inputNumber = document.querySelector("#input-number")
let inputComplement = document.querySelector("#input-complement")
let inputDistrict = document.querySelector("#input-district")
let inputCityState = document.querySelector("#input-city-state")

let profilePhoto = document.querySelector("#edit-profile-img")
let btnChangePhoto = document.querySelector("#btn-change-photo")
let inputPhoto = document.querySelector("#input-edit-photo")

let inputCurrentPassword = document.querySelector("#input-current-password")
let inputNewPassword = document.querySelector("#input-new-password")
let inputConfirmPassword = document.querySelector("#input-confirm-password")

let toggleCurrentPassword = document.querySelector("#toggle-current-password")
let toggleNewPassword = document.querySelector("#toggle-new-password")
let toggleConfirmPassword = document.querySelector("#toggle-confirm-password")

let btnSave = document.querySelector("#btn-save-changes")

let supportModal = document.querySelector("#supportModal")
let openModalBtn = document.querySelector("#openModalBtn")
let closeModalBtn = document.querySelector("#closeModalBtn")

let newPhoto = null

const userLogged = usuarios.find(function (user) {
    return Number(user.id) === userLoggedId
})

if (!userLogged) {
    window.location.href = "../index.html"
}
else {
    loadUser()
}

function loadUser() {

    profileName.textContent = userLogged.name

    inputEmail.value = userLogged.email || ""
    inputPhone.value = userLogged.phone || ""
    inputBirth.value = userLogged.dateBirth || ""
    inputCpf.value = userLogged.cpf || ""

    inputCep.value = userLogged.cep || ""
    inputStreet.value = userLogged.street || ""
    inputNumber.value = userLogged.number || ""
    inputComplement.value = userLogged.complement || ""
    inputDistrict.value = userLogged.district || ""
    inputCityState.value = userLogged.cityState || ""

    if (!userLogged.street && userLogged.local) {
        inputStreet.value = userLogged.local
    }

    if (userLogged.photoProfile) {
        profilePhoto.src = userLogged.photoProfile
    }
    else {
        profilePhoto.src = "../../imgs/user.svg"
    }
}

togglePassword(inputCurrentPassword, toggleCurrentPassword, "../../imgs/")
togglePassword(inputNewPassword, toggleNewPassword, "../../imgs/")
togglePassword(inputConfirmPassword, toggleConfirmPassword, "../../imgs/")

btnChangePhoto.addEventListener("click", function () {
    inputPhoto.click()
})

inputPhoto.addEventListener("change", function () {

    const photo = inputPhoto.files[0]

    if (!photo) {
        return
    }

    if (!photo.type.startsWith("image/")) {
        alert("Selecione um arquivo de imagem válido!")
        inputPhoto.value = ""
        return
    }

    const reader = new FileReader()

    reader.readAsDataURL(photo)

    reader.onload = function () {
        newPhoto = reader.result
        profilePhoto.src = reader.result
    }
})

inputCep.addEventListener("input", searchCep)

async function searchCep() {

    const cep = inputCep.value.replace(/\D/g, "")

    if (cep.length !== 8) {
        return
    }

    try {

        const response = await fetch(
            `https://viacep.com.br/ws/${cep}/json/`
        )

        const data = await response.json()

        if (cep !== inputCep.value.replace(/\D/g, "")) {
            return
        }

        if (data.erro) {
            alert("CEP não encontrado!")
            return
        }

        inputStreet.value = data.logradouro || ""
        inputDistrict.value = data.bairro || ""
        inputCityState.value = `${data.localidade || ""}-${data.uf || ""}`

        if (data.logradouro) {
            inputNumber.focus()
        }
        else {
            inputStreet.focus()
        }

    }
    catch (error) {
        alert("Não foi possível consultar o CEP. Preencha o endereço manualmente.")
    }
}

function getAddressData() {

    const address = {
        cep: inputCep.value.trim(),
        street: inputStreet.value.trim(),
        number: inputNumber.value.trim(),
        complement: inputComplement.value.trim(),
        district: inputDistrict.value.trim(),
        cityState: inputCityState.value.trim()
    }

    const streetComplete = [
        address.street,
        address.number,
        address.complement
    ].filter(Boolean).join(", ")

    address.local = [
        streetComplete,
        address.district,
        address.cityState,
        address.cep
    ].filter(Boolean).join(", ")

    return address
}

btnSave.addEventListener("click", function () {

    if (
        inputEmail.value.trim() === "" ||
        inputPhone.value.trim() === "" ||
        inputCep.value.trim() === "" ||
        inputStreet.value.trim() === "" ||
        inputNumber.value.trim() === "" ||
        inputDistrict.value.trim() === "" ||
        inputCityState.value.trim() === ""
    ) {
        alert("Preencha todos os campos obrigatórios!")
        return
    }

    if (inputCep.value.replace(/\D/g, "").length !== 8) {
        alert("Informe um CEP válido!")
        return
    }

    if (inputCurrentPassword.value === "") {
        alert("Digite sua senha atual para confirmar as alterações!")
        return
    }

    if (inputCurrentPassword.value !== userLogged.password) {
        alert("Senha atual incorreta!")
        return
    }

    if (!inputEmail.checkValidity()) {
        alert("Informe um e-mail válido!")
        return
    }

    const emailExists = usuarios.find(function (user) {
        return user.email.toLowerCase() === inputEmail.value.trim().toLowerCase() &&
            Number(user.id) !== userLoggedId
    })

    if (emailExists) {
        alert("Este e-mail já está sendo utilizado!")
        return
    }

    const wantsChangePassword =
        inputNewPassword.value !== "" ||
        inputConfirmPassword.value !== ""

    if (wantsChangePassword) {

        if (
            inputNewPassword.value === "" ||
            inputConfirmPassword.value === ""
        ) {
            alert("Preencha a nova senha e a confirmação!")
            return
        }

        if (inputNewPassword.value !== inputConfirmPassword.value) {
            alert("As novas senhas estão diferentes!")
            return
        }

        if (inputNewPassword.value === userLogged.password) {
            alert("A nova senha não pode ser igual à senha atual!")
            return
        }

        const passwordRules = {
            length: inputNewPassword.value.length >= 8,
            upper: /\p{Lu}/u.test(inputNewPassword.value),
            lower: /\p{Ll}/u.test(inputNewPassword.value),
            number: /\d/.test(inputNewPassword.value),
            special: /[^\p{L}\d\s]/u.test(inputNewPassword.value)
        }

        if (!Object.values(passwordRules).every(Boolean)) {
            alert("A senha precisa ter pelo menos 8 caracteres, uma letra maiúscula, uma minúscula, um número e um caractere especial!")
            return
        }

        userLogged.password = inputNewPassword.value
    }

    userLogged.email = inputEmail.value.trim()
    userLogged.phone = inputPhone.value.trim()

    Object.assign(userLogged, getAddressData())

    if (newPhoto !== null) {
        userLogged.photoProfile = newPhoto
    }

    saveUsers()

    alert("Informações atualizadas com sucesso!")

    window.location.href = "./settings-profile.html"
})

function saveUsers() {
    localStorage.setItem("usuarios", JSON.stringify(usuarios))
}

openModalBtn.addEventListener("click", function () {
    supportModal.showModal()
})

closeModalBtn.addEventListener("click", function () {
    supportModal.close()
})
