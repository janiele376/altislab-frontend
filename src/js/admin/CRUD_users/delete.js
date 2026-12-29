export function deleteUser(id, usuarios, saveUsers) {
    const userIndex = usuarios.findIndex(function (user) {
        return user.id === id
    })

    if (userIndex === -1) return

    const user = usuarios[userIndex]

    const alugueis = JSON.parse(localStorage.getItem("alugueis")) || []

    const possuiAluguel = alugueis.some(function (aluguel) {
        return (
            aluguel.usersId === user.id ||
            aluguel.userId === user.id ||
            aluguel.idUsuario === user.id
        )
    })

    if (possuiAluguel) {
        alert("Não é possível excluir este usuário, pois ele possui registros de aluguel.")
        return
    }

    const confirmDelete = confirm("Deseja realmente excluir este usuário?")

    if (!confirmDelete) return

    usuarios.splice(userIndex, 1)

    saveUsers()

    alert("Usuário excluído com sucesso!")
}
