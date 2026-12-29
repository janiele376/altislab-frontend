function maskCpf(input) {

    input.addEventListener("input", function () {

        let value = input.value

        value = value.replace(/\D/g, "")

        value = value.slice(0, 11)

        value = value.replace(/(\d{3})(\d)/, "$1.$2")
        value = value.replace(/(\d{3})(\d)/, "$1.$2")
        value = value.replace(/(\d{3})(\d{1,2})$/, "$1-$2")

        input.value = value
    })
}

function maskPhone(input) {

    input.addEventListener("input", function () {

        let value = input.value

        value = value.replace(/\D/g, "")

        value = value.slice(0, 11)

        value = value.replace(/^(\d{2})(\d)/, "($1) $2")
        value = value.replace(/(\d{5})(\d)/, "$1-$2")

        input.value = value
    })
}

function maskCnpj(input) {

    input.addEventListener("input", function () {

        let value = input.value

        value = value.replace(/\D/g, "")

        value = value.slice(0, 14)

        value = value.replace(/^(\d{2})(\d)/, "$1.$2")
        value = value.replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
        value = value.replace(/\.(\d{3})(\d)/, ".$1/$2")
        value = value.replace(/(\d{4})(\d)/, "$1-$2")

        input.value = value
    })
}

function maskCep(input) {

    input.addEventListener("input", function () {

        let value = input.value

        value = value.replace(/\D/g, "")

        value = value.slice(0, 8)

        value = value.replace(/^(\d{5})(\d)/, "$1-$2")

        input.value = value
    })
}

let inputMaskcpf = document.querySelector("#input-cpf")
let inputMaskphone = document.querySelector("#input-phone")
let inputMaskcnpj = document.querySelector("#publisher-cnpj")
let inputMaskPublisherPhone = document.querySelector("#publisher-phone")
let inputMaskcep = document.querySelector("#publisher-cep")

if (inputMaskcpf) {
    maskCpf(inputMaskcpf)
}

if (inputMaskphone) {
    maskPhone(inputMaskphone)
}

if (inputMaskcnpj) {
    maskCnpj(inputMaskcnpj)
}

if (inputMaskPublisherPhone) {
    maskPhone(inputMaskPublisherPhone)
}

if (inputMaskcep) {
    maskCep(inputMaskcep)
}

let inputMaskUserCep = document.querySelector("#input-cep")

if (inputMaskUserCep) {
    maskCep(inputMaskUserCep)
}

function maskBookCode(input) {

    input.addEventListener("input", function () {
        input.value = input.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 10)
    })
}

function maskNumber(input) {

    input.addEventListener("input", function () {
        input.value = input.value.replace(/\D/g, "").slice(0, 4)
    })
}

let inputMaskBookCode = document.querySelector("#book-cod")
let inputMaskQuantity = document.querySelector("#book-quantity")

if (inputMaskBookCode) {
    maskBookCode(inputMaskBookCode)
}

if (inputMaskQuantity) {
    maskNumber(inputMaskQuantity)
}

let inputMaskEditCpf = document.querySelector("#edit-cpf")
let inputMaskEditPhone = document.querySelector("#edit-phone")
let inputMaskEditCep = document.querySelector("#edit-cep")

if (inputMaskEditCpf) {
    maskCpf(inputMaskEditCpf)
}

if (inputMaskEditPhone) {
    maskPhone(inputMaskEditPhone)
}

if (inputMaskEditCep) {
    maskCep(inputMaskEditCep)
}