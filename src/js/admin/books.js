import { createBook } from "./CRUD_books/create.js"
import { showBooks } from "./CRUD_books/read.js"
import { openEditBook, editBook } from "./CRUD_books/update.js"
import { deleteBook } from "./CRUD_books/delete.js"

const books = JSON.parse(localStorage.getItem("books")) || []
const publishers = JSON.parse(localStorage.getItem("publishers")) || []

let booksList = document.querySelector("#books-list")

let btnOpenModal = document.querySelector("#open-modal-create")
let btnCloseModal = document.querySelector("#close-modal-create")
let btnSaveBook = document.querySelector("#btn-save-book")
let btnCancel = document.querySelector("#cancel-create")

let modalCreate = document.querySelector("#modal-create")
let modalTitle = document.querySelector("#modal-book-title")

let inputName = document.querySelector("#book-name")
let inputCod = document.querySelector("#book-cod")
let inputPublisher = document.querySelector("#book-publisher")
let inputPublisherSearch = document.querySelector("#book-publisher-search")
let publisherOptions = document.querySelector("#publisher-options")
let inputDate = document.querySelector("#book-date")
let inputQuantity = document.querySelector("#book-quantity")

let inputImage = document.querySelector("#book-image")
let coverPreview = document.querySelector("#cover-preview")
let btnRemoveImage = document.querySelector("#btn-remove-image")

let coverImage = ""

let inputSearch = document.querySelector("#input-search")
let btnSearch = document.querySelector("#btn-search")
let btnFilter = document.querySelector("#btn-filter")
let filterDropdown = document.querySelector("#filter-dropdown")
let filterPublisher = document.querySelector("#filter-publisher")
let filterStock = document.querySelector("#filter-stock")
let filterSort = document.querySelector("#filter-sort")
let btnClearFilter = document.querySelector("#btn-clear-filter")
let btnApplyFilter = document.querySelector("#btn-apply-filter")

let btnPrev = document.querySelector("#btn-prev")
let btnNext = document.querySelector("#btn-next")
let currentPageText = document.querySelector("#current-page")
let totalPagesText = document.querySelector("#total-pages")

let currentPage = 1
let itemsPerPage = 5
let editingBookId = null

searchBooks()

inputPublisherSearch.addEventListener("input", function () {
    selectTypedPublisher()
    showPublisherOptions()
})

inputPublisherSearch.addEventListener("focus", showPublisherOptions)

modalCreate.addEventListener("click", function (event) {
    if (!event.target.closest(".publisher-search-group")) {
        closePublisherOptions()
    }
})

publishers.forEach(function (publisher) {
    const option = document.createElement("option")
    option.value = publisher.id
    option.textContent = publisher.name
    filterPublisher.appendChild(option)
})

btnFilter.addEventListener("click", function () {
    filterDropdown.classList.toggle("active")
})

;[filterPublisher, filterStock, filterSort].forEach(function (select) {
    select.addEventListener("change", function () {
        currentPage = 1
        searchBooks()
    })
})

btnApplyFilter.addEventListener("click", function () {
    filterDropdown.classList.remove("active")
})

btnClearFilter.addEventListener("click", function () {
    inputSearch.value = ""
    filterPublisher.value = ""
    filterStock.value = "todos"
    filterSort.value = "cadastro"
    currentPage = 1
    searchBooks()
})

inputImage.addEventListener("change", async function () {
    const file = inputImage.files[0]

    if (!file) {
        return
    }

    try {
        showCover(await resizeImage(file))
    } catch (error) {
        alert("Não foi possível abrir essa imagem!")
        inputImage.value = ""
    }
})

btnRemoveImage.addEventListener("click", function () {
    showCover("")
})

btnOpenModal.addEventListener("click", function () {
    editingBookId = null
    modalTitle.textContent = "Criar Livro"
    clearInputs()
    modalCreate.showModal()
})

btnCloseModal.addEventListener("click", function () {
    modalCreate.close()
})

btnCancel.addEventListener("click", function () {
    clearInputs()
    editingBookId = null
    modalCreate.close()
})

btnSaveBook.addEventListener("click", function () {

    if (
        inputName.value === "" ||
        inputCod.value === "" ||
        inputPublisher.value === "" ||
        inputDate.value === "" ||
        inputQuantity.value === ""
    ) {
        alert("Preencha todos os campos!")
        return
    }

    if (Number(inputQuantity.value) < 1) {
        alert("A quantidade deve ser maior que zero!")
        return
    }

    const bookData = {
        name: inputName.value,
        cod: inputCod.value,
        publisherId: inputPublisher.value,
        releaseDate: inputDate.value,
        quantity: inputQuantity.value
    }

    if (editingBookId === null) {
        createNewBook(bookData)
    }
    else {
        updateBook(bookData)
    }
})

btnSearch.addEventListener("click", function () {
    currentPage = 1
    searchBooks()
})

inputSearch.addEventListener("input", function () {
    currentPage = 1
    searchBooks()
})

btnPrev.addEventListener("click", function () {

    if (currentPage > 1) {
        currentPage--
        searchBooks()
    }
})

btnNext.addEventListener("click", function () {

    const filteredBooks = filterBooks()
    const totalPages = Math.ceil(filteredBooks.length / itemsPerPage)

    if (currentPage < totalPages) {
        currentPage++
        searchBooks()
    }
})

function createNewBook(bookData) {

    const result = createBook(books, publishers, bookData)

    if (!result.success) {
        alert(result.message)
        return
    }

    result.book.image = coverImage

    saveBooks()

    clearInputs()

    modalCreate.close()

    currentPage = 1

    searchBooks()
}

function updateBook(bookData) {

    const result = editBook(books, publishers, editingBookId, bookData)

    if (!result.success) {
        alert(result.message)
        return
    }

    books.find(book => Number(book.id) === Number(editingBookId)).image = coverImage

    saveBooks()

    editingBookId = null

    clearInputs()

    modalCreate.close()

    searchBooks()
}

function handleOpenEditBook(id) {

    editingBookId = openEditBook(
        id,
        books,
        inputName,
        inputCod,
        inputPublisher,
        inputDate,
        inputQuantity,
        modalTitle,
        modalCreate
    )

    const publisher = publishers.find(function (publisher) {
        return publisher.id === Number(inputPublisher.value)
    })

    inputPublisherSearch.value = publisher ? publisher.name : ""

    const book = books.find(book => Number(book.id) === Number(id))
    inputImage.value = ""
    showCover((book && book.image) || "")
    closePublisherOptions()
}

function handleDeleteBook(id) {

    const deleted = deleteBook(id, books)

    if (deleted) {
        searchBooks()
    }
}

function normalize(text) {
    return String(text).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim()
}

function showPublisherOptions() {
    const search = normalize(inputPublisherSearch.value)

    const found = publishers.filter(function (publisher) {
        return normalize(publisher.name).includes(search)
    })

    publisherOptions.innerHTML = ""

    if (found.length === 0) {
        const empty = document.createElement("p")
        empty.classList.add("publisher-empty")
        empty.textContent = "Nenhuma editora encontrada"
        publisherOptions.appendChild(empty)
    }

    found.forEach(function (publisher) {
        const option = document.createElement("button")
        option.type = "button"
        option.classList.add("publisher-option")
        option.textContent = publisher.name

        option.addEventListener("click", function () {
            inputPublisher.value = publisher.id
            inputPublisherSearch.value = publisher.name
            closePublisherOptions()
        })

        publisherOptions.appendChild(option)
    })

    publisherOptions.classList.add("active")
}

function closePublisherOptions() {
    publisherOptions.classList.remove("active")
}

function selectTypedPublisher() {
    const publisher = publishers.find(function (publisher) {
        return normalize(publisher.name) === normalize(inputPublisherSearch.value)
    })

    inputPublisher.value = publisher ? publisher.id : ""
}

function filterBooks() {
    const words = normalize(inputSearch.value).split(/\s+/).filter(Boolean)

    const result = books.filter(function (book) {
        const date = String(book.releaseDate || "")

        const text = normalize([
            book.id,
            book.cod,
            book.name,
            book.publisherName,
            date,
            date.split("-").reverse().join("/"),
            book.quantity
        ].join(" "))

        const quantity = Number(book.quantity)

        const matchesStock =
            filterStock.value === "todos" ||
            (filterStock.value === "disponivel" && quantity > 0) ||
            (filterStock.value === "baixo" && quantity > 0 && quantity <= 2) ||
            (filterStock.value === "esgotado" && quantity <= 0)

        return words.every(word => text.includes(word)) &&
            matchesStock &&
            (filterPublisher.value === "" || Number(book.publisherId) === Number(filterPublisher.value))
    })

    const sorters = {
        nome: (a, b) => String(a.name).localeCompare(String(b.name), "pt-BR"),
        lancamento: (a, b) => String(b.releaseDate).localeCompare(String(a.releaseDate)),
        quantidade: (a, b) => Number(a.quantity) - Number(b.quantity)
    }

    return sorters[filterSort.value] ? result.sort(sorters[filterSort.value]) : result
}

function searchBooks() {

    const filteredBooks = filterBooks()

    currentPage = showBooks(
        filteredBooks,
        booksList,
        currentPage,
        itemsPerPage,
        currentPageText,
        totalPagesText,
        handleOpenEditBook,
        handleDeleteBook
    )
}

function clearInputs() {
    inputName.value = ""
    inputCod.value = ""
    inputPublisher.value = ""
    inputPublisherSearch.value = ""
    closePublisherOptions()
    inputDate.value = ""
    inputQuantity.value = "1"
    inputImage.value = ""
    showCover("")
}

function showCover(image) {
    coverImage = image
    coverPreview.hidden = !image
    btnRemoveImage.hidden = !image

    if (image) {
        coverPreview.src = image
    }
    else {
        coverPreview.removeAttribute("src")
        inputImage.value = ""
    }
}

async function resizeImage(file) {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 300 / bitmap.width, 420 / bitmap.height)
    const canvas = document.createElement("canvas")

    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)

    const context = canvas.getContext("2d")

    context.fillStyle = "white"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

    return canvas.toDataURL("image/jpeg", 0.8)
}

function saveBooks() {
    try {
        localStorage.setItem("books", JSON.stringify(books))
    } catch (error) {
        alert("Sem espaço para salvar! Remova algumas capas e tente novamente.")
    }
}