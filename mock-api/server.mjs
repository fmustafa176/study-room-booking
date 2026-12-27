import { createServer } from "node:http";
import handler from "./app.mjs";

const PORT = Number(process.env.PORT ?? 4000);
createServer(handler).listen(PORT, () => console.log(`Mock booking API on http://localhost:${PORT}`));
