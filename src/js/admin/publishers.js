
import { createPublisher } from "./CRUD_publishers/create.js"
import { showPublishers, filterPublishers } from "./CRUD_publishers/read.js"
import { openEditPublisher, editPublisher } from "./CRUD_publishers/update.js"
import { deletePublisher as removePublisher } from "./CRUD_publishers/delete.js"

const publishers = JSON.parse(localStorage.getItem("publishers")) || []

const publishersList = document.querySelector("#publishers-list")

const btnOpenModal = document.querySelector("#open-modal-create")
const btnCloseModal = document.querySelector("#close-modal-create")
const btnSavePublisher = document.querySelector("#btn-save-publisher")
const btnCancel = document.querySelector("#cancel-create")

const modalCreate = document.querySelector("#modal-create")
const modalTitle = document.querySelector("#modal-publisher-title")

const inputName = document.querySelector("#publisher-name")
const inputCnpj = document.querySelector("#publisher-cnpj")
const inputEmail = document.querySelector("#publisher-email")
const inputPhone = document.querySelector("#publisher-phone")
const inputCep = document.querySelector("#publisher-cep")
const inputStreet = document.querySelector("#publisher-street")
const inputNumber = document.querySelector("#publisher-number")
const inputComplement = document.querySelector("#publisher-complement")
const inputDistrict = document.querySelector("#publisher-district")
const inputCityState = document.querySelector("#publisher-city-state")

const inputSearch = document.querySelector("#input-search")
const btnSearch = document.querySelector("#btn-search")

const btnFilter = document.querySelector("#btn-filter")
const filtersPanel = document.querySelector("#filters-panel")
const btnClearFilters = document.querySelector("#btn-clear-filters")

const filterName = document.querySelector("#filter-name")
const filterCity = document.querySelector("#filter-city")
const filterDistrict = document.querySelector("#filter-district")
const filterEmail = document.querySelector("#filter-email")
const filterPhone = document.querySelector("#filter-phone")
const filterOrder = document.querySelector("#filter-order")

const btnPrev = document.querySelector("#btn-prev")
const btnNext = document.querySelector("#btn-next")
const currentPageText = document.querySelector("#current-page")
const totalPagesText = document.querySelector("#total-pages")

let currentPage = 1
const itemsPerPage = 5

let editingPublisherId = null

searchPublishers()

btnOpenModal.addEventListener("click", function () {
    editingPublisherId = null
    modalTitle.textContent = "Criar Editora"

    clearInputs()

    modalCreate.showModal()
})

btnCloseModal.addEventListener("click", function () {
    modalCreate.close()
})

btnCancel.addEventListener("click", function () {
    clearInputs()
    editingPublisherId = null
    modalCreate.close()
})

inputCep.addEventListener("input", searchCep)

btnSavePublisher.addEventListener("click", function () {
    if (
        inputName.value.trim() === "" ||
        inputCnpj.value.trim() === "" ||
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

    const publisherData = {
        name: inputName.value.trim(),
        cnpj: inputCnpj.value.trim(),
        email: inputEmail.value.trim(),
        phone: inputPhone.value.trim(),
        ...getAddressData()
    }

    let success

    if (editingPublisherId === null) {
        success = createPublisher(publishers, publisherData)

        if (success) {
            currentPage = 1
        }
    } else {
        success = editPublisher(publishers, editingPublisherId, publisherData)
    }

    if (!success) {
        return
    }

    saveAddressFields(publisherData)

    editingPublisherId = null

    clearInputs()
    modalCreate.close()

    searchPublishers()
})

btnSearch.addEventListener("click", function () {
    currentPage = 1
    searchPublishers()
})

inputSearch.addEventListener("input", function () {
    currentPage = 1
    searchPublishers()
})

btnFilter.addEventListener("click", function () {
    filtersPanel.hidden = !filtersPanel.hidden
})

const filterInputs = [
    filterName,
    filterCity,
    filterDistrict,
    filterEmail,
    filterPhone,
    filterOrder
]

filterInputs.forEach(function (input) {
    input.addEventListener("input", function () {
        currentPage = 1
        searchPublishers()
    })

    input.addEventListener("change", function () {
        currentPage = 1
        searchPublishers()
    })
})

btnClearFilters.addEventListener("click", function () {
    filterName.value = ""
    filterCity.value = ""
    filterDistrict.value = ""
    filterEmail.value = ""
    filterPhone.value = ""
    filterOrder.value = ""

    inputSearch.value = ""

    currentPage = 1

    searchPublishers()
})

btnPrev.addEventListener("click", function () {
    if (currentPage > 1) {
        currentPage--
        searchPublishers()
    }
})

btnNext.addEventListener("click", function () {
    const filteredPublishers = getFilteredPublishers()
    const totalPages = Math.ceil(filteredPublishers.length / itemsPerPage)

    if (currentPage < totalPages) {
        currentPage++
        searchPublishers()
    }
})

function getFilters() {
    return {
        name: filterName.value,
        cityState: filterCity.value,
        district: filterDistrict.value,
        email: filterEmail.value,
        phone: filterPhone.value,
        order: filterOrder.value
    }
}

function getFilteredPublishers() {
    return filterPublishers(
        publishers,
        inputSearch.value,
        getFilters()
    )
}

function searchPublishers() {
    const filteredPublishers = getFilteredPublishers()

    currentPage = showPublishers(
        filteredPublishers,
        publishersList,
        currentPage,
        itemsPerPage,
        currentPageText,
        totalPagesText,
        openPublisher,
        removePublisherFromList
    )
}

function openPublisher(id) {
    editingPublisherId = openEditPublisher(
        id,
        publishers,
        inputName,
        inputCnpj,
        inputEmail,
        inputPhone,
        {},
        modalTitle,
        modalCreate
    )

    fillAddressInputs(
        publishers.find(function (publisher) {
            return publisher.id === editingPublisherId
        })
    )
}

function removePublisherFromList(id) {
    const success = removePublisher(id, publishers)

    if (success) {
        const filteredPublishers = getFilteredPublishers()
        const totalPages = Math.ceil(filteredPublishers.length / itemsPerPage)

        if (currentPage > totalPages && currentPage > 1) {
            currentPage--
        }

        searchPublishers()
    }
}

function clearInputs() {
    inputName.value = ""
    inputCnpj.value = ""
    inputEmail.value = ""
    inputPhone.value = ""

    fillAddressInputs()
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

    const street = [
        data.street,
        data.number,
        data.complement
    ].filter(Boolean).join(", ")

    data.address = `${street} - ${data.district}, ${data.cityState}, ${data.cep}`

    return data
}

function fillAddressInputs(publisher = {}) {
    inputCep.value = publisher.cep || ""
    inputStreet.value = publisher.street || ""
    inputNumber.value = publisher.number || ""
    inputComplement.value = publisher.complement || ""
    inputDistrict.value = publisher.district || ""
    inputCityState.value = publisher.cityState || ""
}

function saveAddressFields(publisherData) {
    const saved = publishers.find(function (publisher) {
        return publisher.cnpj === publisherData.cnpj
    })

    if (saved) {
        Object.assign(saved, publisherData)

        localStorage.setItem(
            "publishers",
            JSON.stringify(publishers)
        )
    }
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

        inputStreet.value = data.logradouro || ""
        inputDistrict.value = data.bairro || ""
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
