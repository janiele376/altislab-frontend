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

let modalPhoto = document.querySelector("#modal-photo")
let saveRegister = document.querySelector("#btn-confirm-photo")
let skipPhoto = document.querySelector("#btn-skip-photo")
let choosePhoto = document.querySelector("#btn-choose-gallery")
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

confirmRegister.addEventListener("click", openModal)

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

    const required = {
        1: [nameCompleted, dateBirth, cpf, email, phone],
        2: [inputCep, inputCityState, inputStreet, inputNumber, inputDistrict],
        3: [password, confirmPassword]
    }

    if (hasEmpty(required[step])) {
        alert("Preencha todos os campos obrigatórios!")
        return false
    }

    if (step === 1) {
        if (!email.checkValidity()) {
            alert("Informe um e-mail válido!")
            return false
        }

        if (findUser(usuarios, email.value, cpf.value)) {
            alert("Usuário já cadastrado com o CPF ou e-mail informado!")
            return false
        }
    }

    if (step === 3) {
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

function openModal() {

    for (let step = 1; step <= steps.length; step++) {
        if (!validateStep(step)) {
            showStep(step)
            return
        }
    }

    modalPhoto.showModal()
}

function findUser(users, email, cpf) {

    return users.find(function (user) {
        return user.email === email || user.cpf === cpf
    })
}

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

async function searchCep() {
    const cep = inputCep.value.replace(/\D/g, "")

    if (cep.length !== 8) {
        return
    }

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
        const data = await response.json()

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

    data.local = `${street} - ${data.district}, ${data.cityState}, ${data.cep}`

    return data
}

choosePhoto.addEventListener("click", function () {
    inputPhoto.click()
})

inputPhoto.addEventListener("change", function () {

    const photo = inputPhoto.files[0]

    if (!photo) {
        return
    }

    const reader = new FileReader()

    reader.readAsDataURL(photo)

    reader.onload = function () {
        photoProfile = reader.result
        previewPhoto.src = reader.result
    }
})

saveRegister.addEventListener("click", function () {

    if (photoProfile === null) {
        alert("Escolha uma foto ou clique em PULAR.")
        return
    }

    createUser()
})

skipPhoto.addEventListener("click", function () {
    photoProfile = null
    createUser()
})

function createUser() {

    const novoId = usuarios.length > 0
        ? Math.max(...usuarios.map(user => Number(user.id) || 0)) + 1
        : 1

    const user = {
        id: novoId,
        name: nameCompleted.value,
        email: email.value,
        dateBirth: dateBirth.value,
        cpf: cpf.value,
        phone: phone.value,
        ...getAddressData(),
        password: password.value,
        photoProfile: photoProfile
    }

    usuarios.push(user)

    saveUser()

    localStorage.setItem("userLoggedId", user.id)

    modalPhoto.close()

    window.location.href = "./tenant/dashboard-tenant.html"
}

function saveUser() {
    localStorage.setItem("usuarios", JSON.stringify(usuarios))
}