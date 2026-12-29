const usuarios = JSON.parse(localStorage.getItem("usuarios")) || []

let btnVerify = document.querySelector("#btn-verify")
let btnSend = document.querySelector("#btn-send")
let btnCancel = document.querySelector(".btn-cancel")

let stepUser = document.querySelector("#step-user")
let stepPassword = document.querySelector("#step-password")

let inputEmail = document.querySelector("#input-email")
let inputCpf = document.querySelector("#input-cpf")
let inputNovaSenha = document.querySelector("#input-password")
let inputConfirmarNovaSenha = document.querySelector("#input-new-password")

let toggleNovaSenha = document.querySelector("#toggle-password")
let toggleConfirmarNovaSenha = document.querySelector("#toggle-new-password")

let verifiedUser = null

togglePassword(inputNovaSenha, toggleNovaSenha, "../imgs/")
togglePassword(inputConfirmarNovaSenha, toggleConfirmarNovaSenha, "../imgs/")

inputNovaSenha.addEventListener("input", updateStrength)

btnVerify.addEventListener("click", function () {

    if (inputEmail.value.trim() === "" || inputCpf.value.trim() === "") {
        alert("Preencha o e-mail e o CPF!")
        return
    }

    const user = findUser(usuarios, inputEmail.value.trim(), inputCpf.value)

    if (!user) {
        alert("E-mail e CPF não correspondem a nenhum usuário!")
        return
    }

    verifiedUser = user
    showPasswordStep(true)
    inputNovaSenha.focus()
})

btnSend.addEventListener("click", function () {

    if (!verifiedUser) {
        return
    }

    if (inputNovaSenha.value === "" || inputConfirmarNovaSenha.value === "") {
        alert("Todos os campos devem estar preenchidos!")
        return
    }

    const isStrong = Object.values(checkPassword(inputNovaSenha.value)).every(Boolean)

    if (!isStrong) {
        alert("A senha precisa estar forte!")
        return
    }

    if (inputNovaSenha.value === verifiedUser.password) {
        alert("A senha nova não pode ser igual à atual!")
        return
    }

    if (inputNovaSenha.value !== inputConfirmarNovaSenha.value) {
        alert("As senhas estão diferentes!")
        return
    }

    newPassword(verifiedUser)

    alert("Nova senha cadastrada com sucesso!")

    window.location.href = "../pages/index.html"
})

btnCancel.addEventListener("click", function () {
    inputEmail.value = ""
    inputCpf.value = ""
    inputNovaSenha.value = ""
    inputConfirmarNovaSenha.value = ""

    verifiedUser = null
    updateStrength()
    showPasswordStep(false)
})

function showPasswordStep(show) {
    stepUser.hidden = show
    btnVerify.hidden = show

    stepPassword.hidden = !show
    btnSend.hidden = !show
}

function findUser(users, email, cpf) {

    return users.find(function (user) {
        return user.email === email && user.cpf === cpf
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
    const rules = checkPassword(inputNovaSenha.value)

    Object.keys(rules).forEach(function (rule) {
        document.querySelector("#rule-" + rule).classList.toggle("valid", rules[rule])
    })

    const score = Object.values(rules).filter(Boolean).length

    let level = ""
    let label = "-"

    if (inputNovaSenha.value !== "") {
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
    fill.style.width = inputNovaSenha.value === "" ? "0" : `${score * 20}%`

    document.querySelector("#strength-text").textContent = "Força da senha: " + label
}

function newPassword(user) {
    user.password = inputNovaSenha.value
    saveUser()
}

function saveUser() {
    localStorage.setItem("usuarios", JSON.stringify(usuarios))
}