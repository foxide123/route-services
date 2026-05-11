import { fromHono } from "chanfana";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { TaskCreate } from "./endpoints/taskCreate";
import { TaskDelete } from "./endpoints/taskDelete";
import { TaskFetch } from "./endpoints/taskFetch";
import { TaskList } from "./endpoints/taskList";
import { routeService } from "./RouteService";
import { RouteGet } from "./endpoints/routeGet";
import { RouteWaypointsFetch } from "./endpoints/routeWaypointsFetch";

// Start a Hono app
const app = new Hono<{ Bindings: Env }>();

app.use('/api/*', cors({
	origin: 'http://localhost:4321',
	allowHeaders: ['X-Custom-Header'],
	allowMethods: ['POST', 'GET', 'OPTIONS'],
	exposeHeaders: ['Content-Length'],
	maxAge: 600,
	credentials: true
}))

// Setup OpenAPI registry
const openapi = fromHono(app, {
	docs_url: "/",
});

// Register OpenAPI endpoints
openapi.get("/api/route", RouteGet);
openapi.get("/api/route/waypoints", RouteWaypointsFetch)
openapi.get("/api/tasks", TaskList);
openapi.post("/api/tasks", TaskCreate);
openapi.get("/api/tasks/:taskSlug", TaskFetch);
openapi.delete("/api/tasks/:taskSlug", TaskDelete);

// You may also register routes for non OpenAPI directly on Hono
// app.get('/test', (c) => c.text('Hono!'))


// Export the Hono app
export default app;
