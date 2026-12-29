
export function createPublisher(publishers, publisherData) {
    const publisherExists = publishers.find(function (publisher) {
        return publisher.cnpj === publisherData.cnpj ||
            publisher.email === publisherData.email
    })

    if (publisherExists) {
        alert("Já existe uma editora com esse CNPJ ou e-mail!")
        return false
    }

    const novoId = publishers.length > 0
        ? Math.max(...publishers.map(publisher => Number(publisher.id) || 0)) + 1
        : 1

    const publisher = {
        id: novoId,
        name: publisherData.name,
        cnpj: publisherData.cnpj,
        email: publisherData.email,
        phone: publisherData.phone,
        address: publisherData.address
    }

    publishers.push(publisher)

    localStorage.setItem("publishers", JSON.stringify(publishers))

    return true
}
