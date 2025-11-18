# Trello OAuth Implementation Plan

This plan describes how to add **Trello OAuth 1.0a** authentication to the existing NestJS backend without adding Jest tests. It assumes the frontend will handle the browser-side redirect flow and receive a JWT from this API after Trello login succeeds.

---

## 1. Clarify requirements and user flows

- Support two main flows:
  - **Sign in with Trello**: New or existing users authenticate via Trello and get a backend-issued JWT.
  - **Connect Trello account**: An already authenticated user links their Trello account for later Trello API access.
- Decide what user data is required from Trello (e.g. Trello `id`, `username`, `fullName`, `email` if available).
- Decide whether Trello is:
  - A **primary identity provider** (users may exist without local password), or
  - An **additional provider** on top of existing email/password auth.
- Use **Trello OAuth 1.0a** via `passport-trello` as the only Trello auth mechanism for this backend.
- Confirm frontend URLs:
  - Where to **start** the Trello login (`/auth/trello`).
  - Where the backend should **redirect** back to on success/failure (e.g. `https://app.example.com/auth/trello/callback`).

> Output: Short internal design decision doc (can be a section in this file) that pins down the points above.

---

## 2. Configuration and environment variables (OAuth 1.0a)

- Add new Trello-related environment variables to `.env`:
  - `TRELLO_KEY`
  - `TRELLO_SECRET`
  - `TRELLO_CALLBACK_URL` (backend URL: e.g. `https://api.example.com/auth/trello/callback`)
- Extend `src/configs/app.config.ts` or create a dedicated config (e.g. `trello.config.ts`) to expose these values via `ConfigService`.
- Export Trello config from `src/configs/index.ts` so it is easily imported into the auth module.
- Ensure `AppModule` (via `ConfigModule.forRoot`) loads the new Trello configuration.

> Output: Trello configuration values available via `ConfigService` in the auth module.

---

## 3. Install and wire dependencies (OAuth 1.0a)

- Add dependencies:
  - `passport-trello`
  - `passport` (already installed if current auth uses Passport; otherwise add it)
  - `@nestjs/passport`
- Confirm `AuthModule` already imports `PassportModule` and that JWT/local strategies are working; mirror that setup for Trello.

> Output: Package.json updated with Trello-related Passport strategy dependencies and NestJS Passport wiring confirmed.

---

## 4. Extend the User model for Trello identity

- Update `src/modules/user/entities/user.entity.ts` to support Trello data:
  - Add optional fields such as:
    - `trelloId: string`
    - `trelloUsername?: string`
    - `trelloFullName?: string`
    - `trelloAvatarUrl?: string`
    - `trelloAccessToken?: string` (consider encrypting or storing in a separate collection/service)
  - Mark them as `@Prop({ required: false, unique: true })` where appropriate (`trelloId`).
- Update `src/modules/user/interfaces/user.interface.ts` to reflect these new optional properties.
- Decide token storage strategy:
  - Simplest: store access tokens on the `User` document.
  - More secure: create a dedicated `TrelloAccount` document or a secrets storage service, and link to `User` by `userId`.
- Ensure that existing user flows (register/login with email/password) are unaffected by making Trello-related fields optional.

> Output: User model and interfaces extended to represent a Trello-linked account.

---

## 5. Implement Trello Passport strategy

- Create `src/modules/auth/strategies/trello.strategy.ts`:
  - Use `@Injectable()` and `PassportStrategy(Strategy, 'trello')`.
  - Inject `ConfigService` to read Trello keys and callback URL.
  - Configure the strategy for OAuth 1.0a:
    - `consumerKey`, `consumerSecret`, `callbackURL`, and desired `scope`.
  - Implement `validate(...)`:
    - Extract Trello profile fields (`id`, `username`, `displayName`, `emails`, etc.).
    - Return a normalized user payload (e.g. `{ trelloId, email, username, fullName }`) that the `AuthService` can consume.
- Register `TrelloStrategy` in `AuthModule` providers.

> Output: A working Passport strategy named `'trello'` that normalizes Trello profile data for NestJS.

---

## 6. Add Trello auth endpoints to AuthController

- Update `src/modules/auth/controllers/auth.controller.ts`:
  - Add endpoint to start the Trello login:
    - `GET /auth/trello`
    - Use `@UseGuards(AuthGuard('trello'))`.
    - This should simply trigger the Passport redirect to Trello.
  - Add callback endpoint:
    - `GET /auth/trello/callback`
    - Use `@UseGuards(AuthGuard('trello'))`.
    - Once Passport validates the Trello user, this handler should:
      - Call a new method on `AuthService` (e.g. `validateOrCreateTrelloUser()`).
      - Issue a JWT using the existing JWT generation logic.
      - Redirect to the frontend with the JWT (e.g. as a query param or fragment) or respond with JSON if the frontend calls it via XHR.
- For the “connect Trello” flow:
  - Introduce endpoints like:
    - `GET /auth/trello/connect` (requires `JwtAuthGuard`, plus `AuthGuard('trello')` for redirect).
    - `GET /auth/trello/connect/callback` to link Trello account to the currently authenticated user.

> Output: New Trello OAuth endpoints integrated into `AuthController` to handle login and account linking.

---

## 7. Extend AuthService for Trello users

- Update `src/modules/auth/services/auth.service.ts`:
  - Add a method to handle Trello-authenticated users, e.g. `validateOrCreateTrelloUser(trelloProfile)`.
    - Check if a user already exists with `trelloId` or matching `email`.
    - If found:
      - Optionally update Trello profile fields (username, avatar, etc.).
      - Ensure `trelloId` is set if previously missing.
    - If not found:
      - Create a new user document with Trello data and minimal required local fields.
      - Decide whether such users have a password or remain Trello-only accounts.
  - Reuse existing JWT generation logic:
    - Ensure payload includes enough info to identify the user (user `_id`, email, roles if any).
  - Add a method to handle Trello connection for existing users:
    - Given a current user and Trello profile, link `trelloId` and tokens to that user.

> Output: AuthService logic that maps Trello profiles into internal users and issues JWTs.

---

## 8. Security and token handling

- Ensure proper CSRF protection in OAuth flow:
  - Use Passport's built-in `state` mechanism if available, or
  - Implement a custom `state` parameter (store in session/redis and verify on callback).
- Decide how to store Trello access tokens:
  - If stored in MongoDB, consider:
    - Encrypting tokens at rest.
    - Marking these fields as not selected by default (`select: false`).
  - If using a separate secrets service, document how the `AuthService` retrieves tokens when needed.
- Restrict the Trello scopes to the minimum required for the application.
- Validate redirect URLs:
  - Avoid open redirects by whitelisting allowed frontend callback URLs.

> Output: Documented token storage approach and safe OAuth redirection behaviour.

---

## 9. Trello API usage service (optional but recommended)

- Create a dedicated Trello integration service, e.g. `src/modules/auth/services/trello-api.service.ts` or a new `trello` module:
  - Responsible for calling Trello APIs using stored tokens.
  - Provides methods like `getBoardsForUser(userId)` or `createCard(...)`.
- This keeps Trello-specific HTTP logic out of `AuthService` and controllers.
- Use Nest's `HttpModule` or your existing HTTP client, handling Trello API base URL and authorization headers.

> Output: A focused service for all Trello API interactions, using the stored Trello credentials.

---

## 10. Configuration of guards and routes in AppModule

- Ensure `AuthModule` is properly registered in `src/app.module.ts`.
- If a global `JwtAuthGuard` is configured, explicitly mark Trello login routes as public:
  - Use an existing `@Public()` decorator or add metadata that the global guard respects.
- Verify that CORS settings in `main.ts` and any reverse proxy (e.g. Nginx) allow Trello callback URLs and frontend origins.

> Output: Trello auth routes reachable without interfering with existing JWT guards.

---

## 11. Manual verification (no Jest tests)

> Per requirements, we will **not** add or modify Jest tests. Verification will be done manually and via API tools.

- Local setup:
  - Configure `.env` with valid Trello keys and callback URL.
  - Run the app with `yarn start:dev`.
- Manual flow checks:
  - Hit `/auth/trello` in the browser:
    - Confirm redirect to Trello.
    - Log in and authorize the app.
    - Confirm the backend callback is invoked and that a JWT is issued or the frontend is redirected correctly.
  - If implementing the “connect Trello” flow:
    - Log in with existing credentials.
    - Hit `/auth/trello/connect` and go through the Trello authorization.
    - Confirm the user document now has `trelloId` and related fields set.
- Error scenarios to verify:
  - Trello denies authorization (user cancels).
  - Invalid or tampered `state` parameter (should safely reject and not log the user in).
  - Expired or invalid tokens when calling Trello APIs (Trelo API service should handle and surface these errors).

> Output: Manually verified Trello OAuth login and (optionally) account linking flows, without adding Jest-based tests.
