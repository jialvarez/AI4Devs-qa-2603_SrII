const POSITION_ID = 1;
const BACKEND_URL = 'http://localhost:3010';

const interviewFlowFixture = {
  interviewFlow: {
    positionName: 'Senior Backend Engineer',
    interviewFlow: {
      interviewSteps: [
        { id: 1, name: 'Screening' },
        { id: 2, name: 'Technical Interview' },
        { id: 3, name: 'Offer' }
      ]
    }
  }
};

const candidatesFixture = [
  {
    candidateId: 1,
    fullName: 'Ada Lovelace',
    averageScore: 4,
    applicationId: 100,
    currentInterviewStep: 'Screening'
  },
  {
    candidateId: 2,
    fullName: 'Alan Turing',
    averageScore: 3,
    applicationId: 101,
    currentInterviewStep: 'Technical Interview'
  }
];

describe('Página de detalle de una posición', () => {
  beforeEach(() => {
    cy.intercept('GET', `${BACKEND_URL}/positions/${POSITION_ID}/interviewFlow`, interviewFlowFixture).as('getInterviewFlow');
    cy.intercept('GET', `${BACKEND_URL}/positions/${POSITION_ID}/candidates`, candidatesFixture).as('getCandidates');

    cy.visit(`/positions/${POSITION_ID}`);
    cy.wait(['@getInterviewFlow', '@getCandidates']);
  });

  it('muestra el título de la posición, las columnas de fase y las tarjetas en su columna correcta', () => {
    cy.get('[data-testid="position-title"]').should('have.text', 'Senior Backend Engineer');

    interviewFlowFixture.interviewFlow.interviewFlow.interviewSteps.forEach((step, index) => {
      cy.get(`[data-testid="stage-column-${index}"]`)
        .find('[data-testid="stage-title"]')
        .should('have.text', step.name);
    });

    cy.get('[data-testid="stage-column-0"]').within(() => {
      cy.contains('[data-testid^="candidate-card-"]', 'Ada Lovelace').should('exist');
    });

    cy.get('[data-testid="stage-column-1"]').within(() => {
      cy.contains('[data-testid^="candidate-card-"]', 'Alan Turing').should('exist');
    });

    cy.get('[data-testid="stage-column-2"]').within(() => {
      cy.get('[data-testid^="candidate-card-"]').should('not.exist');
    });
  });

  it('mueve una tarjeta de candidato a otra columna y persiste el cambio de fase vía PUT /candidates/:id', () => {
    cy.intercept('PUT', `${BACKEND_URL}/candidates/1`, { statusCode: 200, body: {} }).as('updateCandidate');

    // react-beautiful-dnd no reacciona a eventos de arrastre nativos/sintéticos de Cypress;
    // su propio sensor de teclado (space para levantar/soltar, flechas para mover) es la forma
    // fiable de simular un drag & drop en pruebas automatizadas.
    cy.get('[data-testid="candidate-card-1"]')
      .as('candidateCard')
      .focus()
      .trigger('keydown', { keyCode: 32, code: 'Space', force: true }); // lift

    cy.wait(300);
    cy.get('@candidateCard').trigger('keydown', { keyCode: 39, code: 'ArrowRight', force: true }); // move to next column
    cy.wait(300);
    cy.get('@candidateCard').trigger('keydown', { keyCode: 32, code: 'Space', force: true }); // drop

    cy.get('[data-testid="stage-column-1"]').within(() => {
      cy.contains('[data-testid^="candidate-card-"]', 'Ada Lovelace').should('exist');
    });
    cy.get('[data-testid="stage-column-0"]').within(() => {
      cy.contains('[data-testid^="candidate-card-"]', 'Ada Lovelace').should('not.exist');
    });

    cy.wait('@updateCandidate').its('request.body').should('deep.equal', {
      applicationId: 100,
      currentInterviewStep: 2
    });
  });
});
