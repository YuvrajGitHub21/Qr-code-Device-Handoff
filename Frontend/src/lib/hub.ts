import * as signalR from "@microsoft/signalr";
import { API_BASE } from "./config";

export function createFormHub() {
  const hub = new signalR.HubConnectionBuilder()
    .withUrl(`${API_BASE}/hubs/form`, { withCredentials: true })
    .withAutomaticReconnect()
    .build();
  return hub;
}
