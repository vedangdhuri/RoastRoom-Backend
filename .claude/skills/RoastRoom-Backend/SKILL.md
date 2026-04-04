```markdown
# RoastRoom-Backend Development Patterns

> Auto-generated skill from repository analysis

## Overview
This skill teaches you the core development patterns, coding conventions, and workflows used in the RoastRoom-Backend repository. The backend is built with JavaScript using the Express framework and follows structured, conventional commit messages. You'll learn how to extend features, update models, and maintain code consistency across controllers, sockets, routes, and configuration files.

## Coding Conventions

**File Naming**
- Use camelCase for all file names.
  - Example: `matchHistoryController.js`, `roomSocket.js`

**Import Style**
- Use relative imports for all modules.
  - Example:
    ```js
    const roomController = require('../controllers/roomController');
    ```

**Export Style**
- Use named exports in modules.
  - Example:
    ```js
    // controllers/roomController.js
    function createRoom(req, res) { /* ... */ }
    function getRoom(req, res) { /* ... */ }

    module.exports = { createRoom, getRoom };
    ```

**Commit Messages**
- Follow the Conventional Commits standard.
- Prefixes: `feat`, `fix`, `chore`
- Example:
  ```
  feat: add spectator support to room controller
  fix: correct vote counting logic in matchHistoryController
  chore: update dependencies for socket.io
  ```

## Workflows

### Feature Development Across Multiple Files
**Trigger:** When adding a significant backend feature that affects controllers, sockets, routes, configuration, or seeding scripts (e.g., spectator support, voting, reactions).  
**Command:** `/new-feature`

1. Update or create relevant controller logic in `controllers/*.js`.
    ```js
    // controllers/spectatorController.js
    function addSpectator(req, res) { /* ... */ }
    module.exports = { addSpectator };
    ```
2. Modify or add socket event handling in `sockets/*.js`.
    ```js
    // sockets/roomSocket.js
    socket.on('spectate', handleSpectate);
    ```
3. Update database configuration or models in `config/db.js` or `models/*.js` if needed.
    ```js
    // models/room.js
    roomSchema.add({ spectators: [String] });
    ```
4. Add or update routes in `routes/*.js` to expose new endpoints.
    ```js
    // routes/roomRoutes.js
    router.post('/rooms/:id/spectate', addSpectator);
    ```
5. Update seeding scripts in `scripts/seed.js` to support new data requirements.
    ```js
    // scripts/seed.js
    await Room.create({ name: 'Demo', spectators: [] });
    ```
6. Update `package.json` if new dependencies are required.
    ```json
    {
      "dependencies": {
        "socket.io": "^4.0.0"
      }
    }
    ```

### Model Update
**Trigger:** When extending or modifying the structure of existing data models (e.g., Room, MatchHistory) to support new features.  
**Command:** `/update-model`

1. Update model files in `models/*.js` to add or change fields.
    ```js
    // models/matchHistory.js
    matchHistorySchema.add({ reactions: [String] });
    ```
2. Optionally update related controllers or sockets to use new fields.
    ```js
    // controllers/matchHistoryController.js
    function addReaction(req, res) { /* ... */ }
    ```

## Testing Patterns

- Test files follow the pattern `*.test.*`.
  - Example: `roomController.test.js`
- The specific testing framework is not specified, but test files are colocated with the codebase and named accordingly.

## Commands

| Command        | Purpose                                                               |
|----------------|-----------------------------------------------------------------------|
| /new-feature   | Start a new feature that spans controllers, sockets, routes, etc.     |
| /update-model  | Update or extend existing database models and related logic.           |
```