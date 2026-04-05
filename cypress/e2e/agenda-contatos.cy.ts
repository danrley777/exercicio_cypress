type Contato = {
  nome: string
  email: string
  telefone: string
}

const criarContatoUnico = (sufixo: string): Contato => {
  const id = `${Date.now()}-${Cypress._.random(1000, 9999)}`

  return {
    nome: `Contato Cypress ${sufixo} ${id}`,
    email: `cypress.${sufixo.toLowerCase()}.${id}@teste.com`,
    telefone: `119${Cypress._.random(10000000, 99999999)}`
  }
}

const preencherFormulario = (contato: Contato) => {
  cy.get('input[placeholder="Nome"]').clear().type(contato.nome)
  cy.get('input[placeholder="E-mail"]').clear().type(contato.email)
  cy.get('input[placeholder="Telefone"]').clear().type(contato.telefone)
}

const adicionarContato = (contato: Contato) => {
  preencherFormulario(contato)
  cy.contains('button', 'Adicionar').click()
}

const cardDoContato = (nome: string) =>
  cy.contains('.contato li:first-child', nome).closest('.contato')

describe('Agenda de contatos', () => {
  beforeEach(() => {
    cy.visit('/')
    cy.contains('h1', 'Agenda de').should('be.visible')
  })

  it('deve incluir um novo contato', () => {
    const contato = criarContatoUnico('Inclusao')

    adicionarContato(contato)

    cardDoContato(contato.nome).within(() => {
      cy.contains('li', contato.telefone).should('be.visible')
      cy.contains('li', contato.email).should('be.visible')
      cy.contains('button', 'Editar').should('be.visible')
      cy.contains('button', 'Deletar').should('be.visible')
    })
  })

  it('deve alterar um contato existente', () => {
    const contatoOriginal = criarContatoUnico('EdicaoOriginal')
    const contatoAtualizado = criarContatoUnico('EdicaoAtualizada')

    adicionarContato(contatoOriginal)

    cardDoContato(contatoOriginal.nome).within(() => {
      cy.contains('button', 'Editar').click()
    })

    preencherFormulario(contatoAtualizado)
    cy.contains('button', 'Salvar').click()

    cardDoContato(contatoAtualizado.nome).within(() => {
      cy.contains('li', contatoAtualizado.telefone).should('be.visible')
      cy.contains('li', contatoAtualizado.email).should('be.visible')
    })

    cy.contains('.contato li:first-child', contatoOriginal.nome).should('not.exist')
  })

  it('deve remover um contato', () => {
    const contato = criarContatoUnico('Exclusao')

    adicionarContato(contato)

    cardDoContato(contato.nome).within(() => {
      cy.contains('button', 'Deletar').click()
    })

    cy.contains('.contato li:first-child', contato.nome).should('not.exist')
  })
})
