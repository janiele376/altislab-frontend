export function createBook(books, publishers, bookData) {

    const bookExists = books.find(function (book) {
        return book.cod === bookData.cod
    })

    if (bookExists) {
        return {
            success: false,
            message: "Já existe um livro com esse código!"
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

    const newId = books.length > 0
        ? Math.max(...books.map(book => Number(book.id) || 0)) + 1
        : 1

    const book = {
        id: newId,
        name: bookData.name,
        cod: bookData.cod,
        publisherId: publisher.id,
        publisherName: publisher.name,
        releaseDate: bookData.releaseDate,
        quantity: Number(bookData.quantity)
    }

    books.push(book)

    return {
        success: true,
        book: book
    }
}