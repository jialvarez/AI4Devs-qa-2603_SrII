Eres un experto en QA y testing y estás trabajando en el proyecto LTI (sistema de seguimiento de talento), un monorepo con:

* `backend/`: Express + TypeScript + Prisma, corre en `http://localhost:3010`.
* `frontend/`: React (Create React App) + TypeScript/JS, corre en `http://localhost:3000`.

Quiero que crees pruebas E2E con Cypress para la interfaz de detalle de una posición (componente [frontend/src/components/PositionDetails.js](vscode-webview://1ai145tp2chih7jerph7h1m7detn60grb2lqkcml09l4i7l00027/frontend/src/components/PositionDetails.js), montado en la ruta `/positions/:id`).

**Contexto técnico relevante que ya verifiqué:**

* Al cargar, el componente hace `GET http://localhost:3010/positions/:id/interviewflow` (trae el nombre de la posición y las fases/columnas) y `GET http://localhost:3010/positions/:id/candidates` (trae los candidatos con su fase actual).
* Cada fase se renderiza como una columna (`StageColumn`) y cada candidato como una tarjeta arrastrable (`react-beautiful-dnd`).
* Al soltar una tarjeta en otra columna, se llama a `PUT http://localhost:3010/candidates/:id` con body `{ applicationId, currentInterviewStep }` para persistir el cambio de fase.
* Cypress ya está instalado en el `package.json` raíz como devDependency (v15.x), pero **no existe todavía carpeta ​`cypress/` ​ni ​`cypress.config.js`** en el repo.

**Lo que necesito que hagas:**

1. Configura Cypress si hace falta (`cypress.config.js` con `baseUrl: 'http://localhost:3000'`, carpeta de specs, etc.). Ten en cuenta que Cypress 10+ usa `cypress/e2e/` en vez de `cypress/integration/`; si la convención antigua no es compatible con la versión instalada, usa la ubicación correcta para esta versión y explícamelo brevemente.
2. Crea el archivo de test `position.spec.js` con dos bloques de pruebas E2E:
   * ​**Carga de la página de posición**​: visita `/positions/:id` (usa un id de prueba, mockeando las respuestas de `interviewflow` y `candidates` con `cy.intercept` para no depender de datos reales en BD), y verifica que:
     * El título de la posición se muestra correctamente.
     * Se muestran las columnas correspondientes a cada fase del proceso.
     * Las tarjetas de los candidatos aparecen en la columna correcta según su fase actual.
   * ​**Cambio de fase de un candidato**​: simula el arrastre (drag & drop) de una tarjeta de una columna a otra (usa un helper o plugin compatible con `react-beautiful-dnd`, ya que el drag nativo de Cypress no dispara los eventos HTML5 que esta librería necesita), y verifica que:
     * La tarjeta se mueve visualmente a la nueva columna.
     * Se dispara una petición `PUT` a `/candidates/:id` con el `currentInterviewStep` correcto (interceptada con `cy.intercept` y verificada con `cy.wait`).
3. No modifiques la lógica de negocio del frontend/backend salvo que sea estrictamente necesario para hacer el componente testeable (por ejemplo, añadir `data-testid` a elementos clave si no existen selectores fiables). Si añades `data-testid`, dime cuáles y por qué.
4. Documenta en un archivo `prompts-iniciales.md` en la raíz del repo los prompts que usaste para generar estas pruebas (este archivo es un entregable obligatorio del ejercicio).
5. Al final, dime cómo ejecutar las pruebas (`npx cypress open` o `npx cypress run`) y qué debo tener corriendo (backend y frontend) antes de lanzarlas.

No hace falta que crees el Pull Request tú; yo me encargo de eso una vez revise los cambios.
