import { showUsers } from "./CRUD_users/read.js"
import { openEditUser, editUser } from "./CRUD_users/update.js"
import { deleteUser } from "./CRUD_users/delete.js"

const usuarios = JSON.parse(localStorage.getItem("usuarios")) || []
const rentals = JSON.parse(localStorage.getItem("rentals")) || []

let usersList = document.querySelector("#users-list")

let inputSearch = document.querySelector("#input-search")
let btnSearch = document.querySelector("#btn-search")

let btnFilter = document.querySelector("#btn-filter")
let filterDropdown = document.querySelector("#filter-dropdown")
let filterRental = document.querySelector("#filter-rental")
let filterCity = document.querySelector("#filter-city")
let filterSort = document.querySelector("#filter-sort")
let btnClearFilter = document.querySelector("#btn-clear-filter")
let btnApplyFilter = document.querySelector("#btn-apply-filter")

let btnPrev = document.querySelector("#btn-prev")
let btnNext = document.querySelector("#btn-next")
let currentPageText = document.querySelector("#current-page")
let totalPagesText = document.querySelector("#total-pages")

let modalEditUser = document.querySelector("#modal-edit-user")
let btnCloseEdit = document.querySelector("#close-edit-user")
let btnCancelEdit = document.querySelector("#cancel-edit-user")
let btnSaveEdit = document.querySelector("#save-edit-user")
let currentAddressText = document.querySelector("#current-address")

const fields = {
    name: document.querySelector("#edit-name"),
    email: document.querySelector("#edit-email"),
    phone: document.querySelector("#edit-phone"),
    cpf: document.querySelector("#edit-cpf"),
    birth: document.querySelector("#edit-birth"),
    address: document.querySelector("#edit-address") // campo oculto com o endereço completo
}

const addressFields = {
    cep: document.querySelector("#edit-cep"),
    cityState: document.querySelector("#edit-city-state"),
    street: document.querySelector("#edit-street"),
    number: document.querySelector("#edit-number"),
    district: document.querySelector("#edit-district"),
    complement: document.querySelector("#edit-complement")
}

let currentPage = 1
let itemsPerPage = 5
let editingUserId = null

function saveUsers() {
    localStorage.setItem("usuarios", JSON.stringify(usuarios))
}

function normalize(text) {
    return String(text).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
}

function onlyNumbers(text) {
    return String(text || "").replace(/\D/g, "")
}

function matchesRental(user) {
    if (filterRental.value === "todos") {
        return true
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const active = rentals.filter(function (rental) {
        return Number(rental.userId) === Number(user.id) && rental.status !== "Inativo"
    })

    if (filterRental.value === "sem") {
        return active.length === 0
    }

    if (filterRental.value === "atrasado") {
        return active.some(rental => new Date(rental.dueDate + "T00:00:00") < today)
    }

    return active.length > 0
}

function getFilteredUsers() {
    const words = normalize(inputSearch.value).split(/\s+/).filter(Boolean)

    const result = usuarios.filter(function (user) {
        const birth = String(user.dateBirth || "")

        const text = normalize([
            user.id,
            user.name,
            user.email,
            user.cpf,
            onlyNumbers(user.cpf),
            user.phone,
            onlyNumbers(user.phone),
            user.local,
            user.cityState,
            onlyNumbers(user.cep),
            birth,
            birth.split("-").reverse().join("/")
        ].join(" "))

        return words.every(word => text.includes(word)) &&
            matchesRental(user) &&
            (filterCity.value === "" || user.cityState === filterCity.value)
    })

    const sorters = {
        "recentes": (a, b) => Number(b.id) - Number(a.id),
        "nome": (a, b) => String(a.name).localeCompare(String(b.name), "pt-BR"),
        "nome-desc": (a, b) => String(b.name).localeCompare(String(a.name), "pt-BR")
    }

    return sorters[filterSort.value] ? result.sort(sorters[filterSort.value]) : result
}

function fillCities() {
    const selected = filterCity.value
    const cities = [...new Set(usuarios.map(user => user.cityState).filter(Boolean))].sort()

    filterCity.innerHTML = '<option value="">Todas</option>'

    cities.forEach(function (city) {
        const option = document.createElement("option")
        option.value = city
        option.textContent = city
        filterCity.appendChild(option)
    })

    filterCity.value = cities.includes(selected) ? selected : ""
}

function renderUsers() {
    currentPage = showUsers(
        getFilteredUsers(),
        usersList,
        currentPage,
        itemsPerPage,
        currentPageText,
        totalPagesText,
        openUser,
        function (id) {
            deleteUser(id, usuarios, saveUsers)
            fillCities()
            renderUsers()
        }
    )
}

function openUser(id) {
    openEditUser(
        id,
        usuarios,
        fields,
        modalEditUser,
        function (userId) {
            editingUserId = userId
        }
    )

    const user = usuarios.find(user => user.id === id)

    if (!user) {
        return
    }

    Object.entries(addressFields).forEach(function ([key, input]) {
        input.value = user[key] || ""
    })

    currentAddressText.textContent = !user.cep && user.local
        ? `Endereço atual: ${user.local}. Preencha os campos abaixo para atualizar.`
        : ""
}

function searchUsers() {
    currentPage = 1
    renderUsers()
}

async function searchCep() {
    const cep = onlyNumbers(addressFields.cep.value)

    if (cep.length !== 8) {
        return
    }

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
        const data = await response.json()

        if (cep !== onlyNumbers(addressFields.cep.value)) {
            return
        }

        if (data.erro) {
            alert("CEP não encontrado!")
            return
        }

        addressFields.street.value = data.logradouro
        addressFields.district.value = data.bairro
        addressFields.cityState.value = `${data.localidade}-${data.uf}`

        if (data.logradouro) {
            addressFields.number.focus()
        }
        else {
            addressFields.street.focus()
        }
    } catch (error) {
        alert("Não foi possível buscar o CEP. Preencha o endereço manualmente.")
    }
}

addressFields.cep.addEventListener("input", searchCep)

btnSearch.addEventListener("click", searchUsers)

inputSearch.addEventListener("input", searchUsers)

btnFilter.addEventListener("click", function () {
    filterDropdown.classList.toggle("active")
})

;[filterRental, filterCity, filterSort].forEach(function (select) {
    select.addEventListener("change", searchUsers)
})

btnApplyFilter.addEventListener("click", function () {
    filterDropdown.classList.remove("active")
})

btnClearFilter.addEventListener("click", function () {
    inputSearch.value = ""
    filterRental.value = "todos"
    filterCity.value = ""
    filterSort.value = "cadastro"
    searchUsers()
})

btnPrev.addEventListener("click", function () {
    if (currentPage > 1) {
        currentPage--
        renderUsers()
    }
})

btnNext.addEventListener("click", function () {
    const totalPages = Math.ceil(getFilteredUsers().length / itemsPerPage)

    if (currentPage < totalPages) {
        currentPage++
        renderUsers()
    }
})

btnCloseEdit.addEventListener("click", function () {
    modalEditUser.close()
})

btnCancelEdit.addEventListener("click", function () {
    modalEditUser.close()
})

btnSaveEdit.addEventListener("click", function () {
    const address = {}

    Object.entries(addressFields).forEach(function ([key, input]) {
        address[key] = input.value.trim()
    })

    const changedAddress = Object.values(address).some(Boolean)

    if (changedAddress) {
        const missing = !address.cep || !address.cityState || !address.street ||
            !address.number || !address.district

        if (missing) {
            alert("Preencha o endereço completo! Só o complemento é opcional.")
            return
        }

        const street = [address.street, address.number, address.complement].filter(Boolean).join(", ")
        fields.address.value = `${street} - ${address.district}, ${address.cityState}, ${address.cep}`
    }

    const emptyField = Object.values(fields).some(function (field) {
        return field.value.trim() === ""
    })

    if (emptyField) {
        alert("Preencha todos os campos!")
        return
    }

    const updated = editUser(
        usuarios,
        editingUserId,
        fields,
        saveUsers
    )

    if (updated) {
        if (changedAddress) {
            Object.assign(usuarios.find(user => user.id === editingUserId), address)
            saveUsers()
        }

        editingUserId = null
        modalEditUser.close()
        fillCities()
        renderUsers()
    }
})

fillCities()
renderUsers()