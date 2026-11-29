import { setupServer } from "msw/node";

/** Server MSW untuk test. Tiap test memasang handler-nya sendiri lewat `server.use(...)`. */
export const server = setupServer();
