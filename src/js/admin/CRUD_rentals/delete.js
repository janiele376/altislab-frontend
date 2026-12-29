
export function deleteRental(id, rentals, onSuccess) {
    const rentalIndex = rentals.findIndex(function (rental) {
        return rental.id === id
    })

    if (rentalIndex === -1) {
        return
    }

    const rental = rentals[rentalIndex]

    if (rental.status !== "Inativo") {
        alert("Somente aluguéis devolvidos podem ser excluídos!")
        return
    }

    const confirmed = confirm("Deseja realmente excluir este aluguel?")

    if (!confirmed) {
        return
    }

    rentals.splice(rentalIndex, 1)

    localStorage.setItem("rentals", JSON.stringify(rentals))

    onSuccess()
}
