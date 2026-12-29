
export function showPublishers(
    publisherList,
    publishersList,
    currentPage,
    itemsPerPage,
    currentPageText,
    totalPagesText,
    openEditPublisher,
    deletePublisher
) {
    publishersList.innerHTML = ""

    let totalPages = Math.ceil(publisherList.length / itemsPerPage)

    if (totalPages === 0) {
        totalPages = 1
    }

    if (currentPage > totalPages) {
        currentPage = totalPages
    }

    const start = (currentPage - 1) * itemsPerPage
    const end = start + itemsPerPage

    const publishersPage = publisherList.slice(start, end)

    publishersPage.forEach(function (publisher) {
        const publisherRow = document.createElement("div")
        publisherRow.classList.add("container-table")

        const id = document.createElement("p")
        id.textContent = publisher.id ?? ""

        const name = document.createElement("p")
        name.textContent = publisher.name ?? ""

        const contact = document.createElement("div")

        const email = document.createElement("p")
        email.textContent = publisher.email ?? ""

        const phone = document.createElement("p")
        phone.textContent = publisher.phone ?? ""

        contact.appendChild(email)
        contact.appendChild(phone)

        const address = document.createElement("p")
        address.textContent = publisher.address ?? ""

        const actions = document.createElement("div")
        actions.classList.add("container-btns")

        const btnEdit = document.createElement("button")
        btnEdit.type = "button"
        btnEdit.classList.add("btn-edit-user")

        const imgEdit = document.createElement("img")
        imgEdit.src = "../../imgs/edit.svg"
        imgEdit.alt = "Editar editora"

        btnEdit.appendChild(imgEdit)

        btnEdit.addEventListener("click", function () {
            openEditPublisher(publisher.id)
        })

        const btnDelete = document.createElement("button")
        btnDelete.type = "button"
        btnDelete.classList.add("btn-delete-user")

        const imgDelete = document.createElement("img")
        imgDelete.src = "../../imgs/delete.svg"
        imgDelete.alt = "Excluir editora"

        btnDelete.appendChild(imgDelete)

        btnDelete.addEventListener("click", function () {
            deletePublisher(publisher.id)
        })

        actions.appendChild(btnEdit)
        actions.appendChild(btnDelete)

        publisherRow.appendChild(id)
        publisherRow.appendChild(name)
        publisherRow.appendChild(contact)
        publisherRow.appendChild(address)
        publisherRow.appendChild(actions)

        publishersList.appendChild(publisherRow)
    })

    currentPageText.textContent = currentPage
    totalPagesText.textContent = totalPages

    return currentPage
}

function normalizeText(value) {
    return String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
}

function getPublisherValues(publisher) {
    const values = []

    function extractValues(value) {
        if (value === null || value === undefined) {
            return
        }

        if (Array.isArray(value)) {
            value.forEach(extractValues)
            return
        }

        if (typeof value === "object") {
            Object.values(value).forEach(extractValues)
            return
        }

        values.push(String(value))
    }

    extractValues(publisher)

    return values
}

export function filterPublishers(publishers, search, filters = {}) {
    const normalizedSearch = normalizeText(search)

    const searchDigits = normalizedSearch.replace(/\D/g, "")

    const normalizedName = normalizeText(filters.name)
    const normalizedCity = normalizeText(filters.cityState)
    const normalizedDistrict = normalizeText(filters.district)
    const normalizedEmail = normalizeText(filters.email)
    const normalizedPhone = normalizeText(filters.phone)

    const filteredPublishers = publishers.filter(function (publisher) {
        // Pesquisa geral em todos os campos.
        const values = getPublisherValues(publisher)

        const matchesSearch = !normalizedSearch || values.some(function (value) {
            const normalizedValue = normalizeText(value)

            const matchesText = normalizedValue.includes(normalizedSearch)

            const valueDigits = normalizedValue.replace(/\D/g, "")

            const matchesNumbers = searchDigits.length > 0 &&
                valueDigits.includes(searchDigits)

            return matchesText || matchesNumbers
        })

        const matchesName = !normalizedName ||
            normalizeText(publisher.name).includes(normalizedName)

        const matchesCity = !normalizedCity ||
            normalizeText(publisher.cityState).includes(normalizedCity)

        const matchesDistrict = !normalizedDistrict ||
            normalizeText(publisher.district).includes(normalizedDistrict)

        const matchesEmail = !normalizedEmail ||
            normalizeText(publisher.email).includes(normalizedEmail)

        const matchesPhone = !normalizedPhone ||
            normalizeText(publisher.phone).replace(/\D/g, "")
                .includes(normalizedPhone.replace(/\D/g, ""))

        return matchesSearch &&
            matchesName &&
            matchesCity &&
            matchesDistrict &&
            matchesEmail &&
            matchesPhone
    })

    if (filters.order === "asc") {
        filteredPublishers.sort(function (a, b) {
            return normalizeText(a.name).localeCompare(normalizeText(b.name))
        })
    }

    if (filters.order === "desc") {
        filteredPublishers.sort(function (a, b) {
            return normalizeText(b.name).localeCompare(normalizeText(a.name))
        })
    }

    return filteredPublishers
}
