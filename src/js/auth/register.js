const usuarios = JSON.parse(localStorage.getItem("usuarios")) || []

let nameCompleted = document.querySelector("#input-name")
let email = document.querySelector("#input-email")
let dateBirth = document.querySelector("#input-birth")
let cpf = document.querySelector("#input-cpf")
let phone = document.querySelector("#input-phone")
let password = document.querySelector("#input-password")
let confirmPassword = document.querySelector("#input-confirm-password")

let inputCep = document.querySelector("#input-cep")
let inputStreet = document.querySelector("#input-street")
let inputNumber = document.querySelector("#input-number")
let inputComplement = document.querySelector("#input-complement")
let inputDistrict = document.querySelector("#input-district")
let inputCityState = document.querySelector("#input-city-state")

let togglePasswordBtn = document.querySelector("#toggle-password")
let toggleConfirmPassword = document.querySelector("#toggle-confirm-password")

let confirmRegister = document.querySelector("#btn-register")
let cancel = document.querySelector("#btn-cancel")

let choosePhoto = document.querySelector("#btn-choose-gallery")
let removePhoto = document.querySelector("#btn-remove-photo")
let inputPhoto = document.querySelector("#input-file-photo")
let previewPhoto = document.querySelector("#preview-photo")

let stepCount = document.querySelector("#step-count")
let btnNextStep = document.querySelector("#btn-next-step")
let btnBackStep = document.querySelector("#btn-back-step")
let steps = document.querySelectorAll(".step")

let photoProfile = null
let currentStep = 1

togglePassword(password, togglePasswordBtn, "../imgs/")
togglePassword(confirmPassword, toggleConfirmPassword, "../imgs/")

inputCep.addEventListener("input", searchCep)
password.addEventListener("input", updateStrength)

confirmRegister.addEventListener("click", finishRegister)

btnNextStep.addEventListener("click", function () {
    if (validateStep(currentStep)) {
        showStep(currentStep + 1)
    }
})

btnBackStep.addEventListener("click", function () {
    showStep(currentStep - 1)
})

cancel.addEventListener("click", function () {
    const inputs = [
        nameCompleted, email, dateBirth, cpf, phone, password, confirmPassword,
        inputCep, inputStreet, inputNumber, inputComplement, inputDistrict, inputCityState
    ]

    inputs.forEach(function (input) {
        input.value = ""
    })

    showPhoto(null)
    updateStrength()
    showStep(1)
})

function showStep(step) {
    currentStep = step

    steps.forEach(function (element) {
        element.hidden = Number(element.dataset.step) !== step
    })

    stepCount.textContent = `Etapa ${step} de ${steps.length}`

    btnBackStep.hidden = step === 1
    btnNextStep.hidden = step === steps.length
    confirmRegister.hidden = step !== steps.length
}

function hasEmpty(inputs) {
    return inputs.some(function (input) {
        return input.value.trim() === ""
    })
}

function validateStep(step) {

    // o complemento é opcional e a foto também, por isso não estão nas listas
    const required = {
        1: [nameCompleted],
        2: [dateBirth, cpf, email, phone],
        3: [inputCep, inputCityState, inputStreet, inputNumber, inputDistrict],
        4: [password, confirmPassword]
    }

    if (hasEmpty(required[step])) {
        alert("Preencha todos os campos obrigatórios!")
        return false
    }

    if (step === 1 && !isFullName(nameCompleted.value)) {
        alert("Digite seu nome e sobrenome!")
        return false
    }

    if (step === 2) {
        if (!email.checkValidity()) {
            alert("Informe um e-mail válido!")
            return false
        }

        if (findUser(usuarios, email.value, cpf.value)) {
            alert("Usuário já cadastrado com o CPF ou e-mail informado!")
            return false
        }
    }

    if (step === 4) {
        const isStrong = Object.values(checkPassword(password.value)).every(Boolean)

        if (!isStrong) {
            alert("A senha precisa estar forte para concluir o cadastro!")
            return false
        }

        if (password.value !== confirmPassword.value) {
            alert("Senhas diferentes!")
            return false
        }
    }

    return true
}

// exige nome e sobrenome, apenas com letras
function isFullName(value) {
    const words = value.trim().split(/\s+/)

    const onlyLetters = words.every(function (word) {
        return /^\p{L}+(['’-]\p{L}+)*\.?$/u.test(word.normalize("NFC"))
    })

    return words.length >= 2 &&
        onlyLetters &&
        words[0].length >= 2 &&
        words[words.length - 1].length >= 2
}

function finishRegister() {

    // confere todas as etapas e volta para a que estiver com problema
    for (let step = 1; step <= steps.length; step++) {
        if (!validateStep(step)) {
            showStep(step)
            return
        }
    }

    createUser()
}

function findUser(users, email, cpf) {

    return users.find(function (user) {
        return user.email === email || user.cpf === cpf
    })
}

// cada item indica se o requisito da senha foi cumprido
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
    const rules = checkPassword(password.value)

    Object.keys(rules).forEach(function (rule) {
        document.querySelector("#rule-" + rule).classList.toggle("valid", rules[rule])
    })

    const score = Object.values(rules).filter(Boolean).length

    let level = ""
    let label = "-"

    if (password.value !== "") {
        if (score <= 2) {
            level = "weak"
            label = "Fraca"
        } else if (score <= 4) {
            level = "medium"
            label = "Média"
        } else {
            level = "strong"
            label = "Forte"
        }
    }

    const fill = document.querySelector("#strength-fill")

    fill.className = level
    fill.style.width = password.value === "" ? "0" : `${score * 20}%`

    document.querySelector("#strength-text").textContent = "Força da senha: " + label
}

// preenche o endereço automaticamente usando a API ViaCEP
async function searchCep() {
    const cep = inputCep.value.replace(/\D/g, "")

    if (cep.length !== 8) {
        return
    }

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
        const data = await response.json()

        // ignora a resposta se o CEP foi alterado durante a busca
        if (cep !== inputCep.value.replace(/\D/g, "")) {
            return
        }

        if (data.erro) {
            alert("CEP não encontrado!")
            return
        }

        inputStreet.value = data.logradouro
        inputDistrict.value = data.bairro
        inputCityState.value = `${data.localidade}-${data.uf}`

        if (data.logradouro) {
            inputNumber.focus()
        } else {
            inputStreet.focus()
        }
    } catch (error) {
        alert("Não foi possível buscar o CEP. Preencha o endereço manualmente.")
    }
}

function getAddressData() {
    const data = {
        cep: inputCep.value.trim(),
        street: inputStreet.value.trim(),
        number: inputNumber.value.trim(),
        complement: inputComplement.value.trim(),
        district: inputDistrict.value.trim(),
        cityState: inputCityState.value.trim()
    }

    const street = [data.street, data.number, data.complement].filter(Boolean).join(", ")

    // "local" continua sendo usado na tabela e na busca de usuários
    data.local = `${street} - ${data.district}, ${data.cityState}, ${data.cep}`

    return data
}

choosePhoto.addEventListener("click", function () {
    inputPhoto.click()
})

removePhoto.addEventListener("click", function () {
    showPhoto(null)
})

inputPhoto.addEventListener("change", async function () {

    const photo = inputPhoto.files[0]

    if (!photo) {
        return
    }

    try {
        showPhoto(await resizeImage(photo))
    } catch (error) {
        alert("Não foi possível abrir essa imagem!")
        inputPhoto.value = ""
    }
})

function showPhoto(photo) {
    photoProfile = photo
    previewPhoto.src = photo || "../imgs/user.svg"
    removePhoto.hidden = !photo

    if (!photo) {
        inputPhoto.value = ""
    }
}

// reduz a foto para não lotar o localStorage
async function resizeImage(file) {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 300 / bitmap.width, 300 / bitmap.height)
    const canvas = document.createElement("canvas")

    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)

    const context = canvas.getContext("2d")

    context.fillStyle = "white"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

    return canvas.toDataURL("image/jpeg", 0.8)
}

function createUser() {

    const novoId = usuarios.length > 0
        ? Math.max(...usuarios.map(user => Number(user.id) || 0)) + 1
        : 1

    const user = {
        id: novoId,
        name: nameCompleted.value.trim().replace(/\s+/g, " "),
        email: email.value,
        dateBirth: dateBirth.value,
        cpf: cpf.value,
        phone: phone.value,
        ...getAddressData(),
        password: password.value,
        photoProfile: photoProfile
    }

    usuarios.push(user)

    try {
        saveUser()
    } catch (error) {
        usuarios.pop()
        alert("Não há espaço para salvar. Remova a foto e tente novamente.")
        return
    }

    localStorage.setItem("userLoggedId", user.id)

    window.location.href = "./tenant/dashboard-tenant.html"
}

function saveUser() {
    localStorage.setItem("usuarios", JSON.stringify(usuarios))
}