export function showBooks(bookList, booksList, currentPage, itemsPerPage, currentPageText, totalPagesText, openEditBook, deleteBook) {

    booksList.innerHTML = ""

    let totalPages = Math.ceil(bookList.length / itemsPerPage)

    if (totalPages === 0) {
        totalPages = 1
    }

    if (currentPage > totalPages) {
        currentPage = totalPages
    }

    let start = (currentPage - 1) * itemsPerPage
    let end = start + itemsPerPage

    const booksPage = bookList.slice(start, end)

    booksPage.forEach(function (book) {

        let bookRow = document.createElement("div")
        bookRow.classList.add("container-table")

        let cod = document.createElement("p")
        cod.textContent = book.cod
        cod.classList.add("cod-p")

        let name = document.createElement("p")
        name.textContent = book.name

        let publisher = document.createElement("p")
        publisher.textContent = book.publisherName

        let releaseDate = document.createElement("p")
        releaseDate.textContent = formatDate(book.releaseDate)

        let quantity = document.createElement("p")
        quantity.textContent = book.quantity
        quantity.classList.add("quantity-p")

        let actions = document.createElement("div")
        actions.classList.add("container-btns")

        let btnEdit = createIconButton("btn-edit-user", "../../imgs/edit.svg", "Editar livro")

        btnEdit.addEventListener("click", function () {
            openEditBook(book.id)
        })

        let btnDelete = createIconButton("btn-delete-user", "../../imgs/delete.svg", "Excluir livro")

        btnDelete.addEventListener("click", function () {
            deleteBook(book.id)
        })

        actions.appendChild(btnEdit)
        actions.appendChild(btnDelete)

        bookRow.appendChild(cod)
        bookRow.appendChild(name)
        bookRow.appendChild(publisher)
        bookRow.appendChild(releaseDate)
        bookRow.appendChild(quantity)
        bookRow.appendChild(actions)

        booksList.appendChild(bookRow)
    })

    currentPageText.textContent = currentPage
    totalPagesText.textContent = totalPages

    return currentPage
}

export function filterBooks(books, search) {

    const words = normalize(search).split(/\s+/).filter(Boolean)

    return books.filter(function (book) {
        const text = normalize([
            book.cod,
            book.name,
            book.publisherName,
            book.releaseDate,
            formatDate(book.releaseDate),
            book.quantity
        ].join(" "))

        return words.every(function (word) {
            return text.includes(word)
        })
    })
}

function createIconButton(className, src, label) {
    const button = document.createElement("button")
    button.type = "button"
    button.classList.add(className)

    const img = document.createElement("img")
    img.src = src
    img.alt = label

    button.appendChild(img)

    return button
}

function formatDate(date) {
    return String(date || "").split("-").reverse().join("/")
}

function normalize(text) {
    return String(text).normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
}