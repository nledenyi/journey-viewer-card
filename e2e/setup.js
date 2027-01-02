/** Confirms the address in configuration.yaml. Home Assistant would otherwise
 *  cover the page with a question, and go back to its default port after 5 minutes. */
import { readFileSync } from "node:fs";

export default async function setup({ projects }) {
  const url = projects[0].use.baseURL.replace("http", "ws");
  const access_token = readFileSync(`${process.env.E2E_DIR}/token`, "utf8");
  await new Promise((resolve, reject) => {
    const ws = new WebSocket(`${url}/api/websocket`);
    ws.onerror = reject;
    ws.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (message.type === "auth_required") ws.send(JSON.stringify({ type: "auth", access_token }));
      else if (message.type === "auth_ok") ws.send(JSON.stringify({ id: 1, type: "http/config/promote" }));
      else {
        ws.close(); // also when there was nothing to confirm
        resolve();
      }
    };
  });
}
