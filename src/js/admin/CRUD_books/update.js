export function openEditBook(id, books, inputName, inputCod, inputPublisher, inputDate, inputQuantity, modalTitle, modalCreate) {

    const book = books.find(function (book) {
        return Number(book.id) === Number(id)
    })

    if (!book) {
        return null
    }

    inputName.value = book.name
    inputCod.value = book.cod
    inputPublisher.value = book.publisherId
    inputDate.value = book.releaseDate
    inputQuantity.value = book.quantity

    modalTitle.textContent = "Editar Livro"

    modalCreate.showModal()

    return book.id
}

export function editBook(books, publishers, editingBookId, bookData) {

    const book = books.find(function (book) {
        return Number(book.id) === Number(editingBookId)
    })

    if (!book) {
        return {
            success: false,
            message: "Livro não encontrado!"
        }
    }

    const codExists = books.find(function (otherBook) {
        return otherBook.cod === bookData.cod &&
            Number(otherBook.id) !== Number(editingBookId)
    })

    if (codExists) {
        return {
            success: false,
            message: "Já existe outro livro com esse código!"
        }
    }

    const publisher = publishers.find(function (publisher) {
        return publisher.id === Number(bookData.publisherId)
    })

    if (!publisher) {
        return {
            success: false,
            message: "Editora não encontrada!"
        }
    }

    book.name = bookData.name
    book.cod = bookData.cod
    book.publisherId = publisher.id
    book.publisherName = publisher.name
    book.releaseDate = bookData.releaseDate
    book.quantity = Number(bookData.quantity)

    return {
        success: true
    }
}