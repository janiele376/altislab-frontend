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

let passwordModal = document.querySelector("#passwordModal")
let passwordForm = document.querySelector("#password-form")
let btnEditPassword = document.querySelector("#btn-edit-password")
let btnClosePassword = document.querySelector("#btn-close-password")
let btnForgotCurrent = document.querySelector("#btn-forgot-current")
let passwordError = document.querySelector("#password-error")
let strengthFill = document.querySelector("#strength-fill")
let strengthText = document.querySelector("#strength-text")

let supportEmail = document.querySelector("#supportEmail")
let supportMessage = document.querySelector("#supportMessage")
let btnSendSupport = document.querySelector("#btn-send-support")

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

inputCep.addEventListener("input", function () {
    const digits = inputCep.value.replace(/\D/g, "").slice(0, 8)
    inputCep.value = digits.replace(/^(\d{5})(\d)/, "$1-$2")
    searchCep()
})

inputPhone.addEventListener("input", function () {
    const digits = inputPhone.value.replace(/\D/g, "").slice(0, 11)
    inputPhone.value = digits
        .replace(/^(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2")
})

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

// ---------- MODAL DE SENHA ----------

function checkPassword(value) {
    return {
        length: value.length >= 8,
        upper: /\p{Lu}/u.test(value),
        lower: /\p{Ll}/u.test(value),
        number: /\d/.test(value),
        special: /[^\p{L}\d\s]/u.test(value)
    }
}

function updateStrength() {

    const value = inputNewPassword.value
    const rules = checkPassword(value)
    const score = Object.values(rules).filter(Boolean).length

    Object.keys(rules).forEach(function (rule) {
        document.querySelector("#rule-" + rule).classList.toggle("valid", rules[rule])
    })

    strengthFill.className = ""
    strengthFill.style.width = `${score * 20}%`
    strengthText.textContent = ""

    if (value === "") {
        return
    }

    if (score === 5) {
        strengthFill.className = "strong"
        strengthText.textContent = "Forte"
    }
    else if (score >= 3) {
        strengthFill.className = "medium"
        strengthText.textContent = "Média"
    }
    else {
        strengthFill.className = "weak"
        strengthText.textContent = "Fraca"
    }
}

function resetPasswordModal() {

    passwordForm.reset()
    passwordError.textContent = ""

    const fields = [inputCurrentPassword, inputNewPassword, inputConfirmPassword]
    const toggles = [toggleCurrentPassword, toggleNewPassword, toggleConfirmPassword]

    fields.forEach(function (field) {
        field.type = "password"
    })

    toggles.forEach(function (toggle) {
        toggle.src = "../../imgs/visibility_off.svg"
    })

    updateStrength()
}

btnEditPassword.addEventListener("click", function () {
    resetPasswordModal()
    passwordModal.showModal()
})

btnClosePassword.addEventListener("click", function () {
    passwordModal.close()
})

passwordModal.addEventListener("close", resetPasswordModal)

inputNewPassword.addEventListener("input", updateStrength)

passwordForm.addEventListener("input", function () {
    passwordError.textContent = ""
})

passwordForm.addEventListener("submit", function (event) {

    event.preventDefault()

    const current = inputCurrentPassword.value
    const password = inputNewPassword.value
    const confirmation = inputConfirmPassword.value
    let error = ""

    if (!current || !password || !confirmation) {
        error = "Preencha os três campos."
    }
    else if (current !== userLogged.password) {
        error = "Senha atual incorreta."
    }
    else if (!Object.values(checkPassword(password)).every(Boolean)) {
        error = "A nova senha precisa ser forte (veja os requisitos)."
    }
    else if (password === current) {
        error = "A nova senha não pode ser igual à atual."
    }
    else if (password !== confirmation) {
        error = "A confirmação não confere com a nova senha."
    }

    passwordError.textContent = error

    if (error) {
        return
    }

    userLogged.password = password
    saveUsers()
    passwordModal.close()
    alert("Senha alterada com sucesso!")
})

// ---------- MODAL DE AJUDA ----------

function openSupport(message) {
    supportEmail.value = userLogged.email || ""
    supportMessage.value = message
    supportModal.showModal()
}

openModalBtn.addEventListener("click", function () {
    openSupport("")
})

btnForgotCurrent.addEventListener("click", function () {
    passwordModal.close()
    openSupport("Não lembro minha senha atual e preciso de ajuda para trocá-la.")
})

closeModalBtn.addEventListener("click", function () {
    supportModal.close()
})

btnSendSupport.addEventListener("click", function () {

    if (!supportEmail.value.trim() || !supportEmail.checkValidity()) {
        alert("Informe um e-mail válido!")
        return
    }

    if (!supportMessage.value.trim()) {
        alert("Descreva sua situação ou dúvida!")
        return
    }

    alert("Solicitação enviada! Nossa equipe vai entrar em contato.")
    supportModal.close()
})