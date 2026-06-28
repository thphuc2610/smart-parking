import apiClient from "./client";
import { API_ENDPOINTS } from "../../shared/constants/api";

export const deviceApi = {
  getDevices: (params = {}) => apiClient.get(API_ENDPOINTS.device.list, { params }),
  getStreamStatus: () => apiClient.get(`${API_ENDPOINTS.device.list}/stream-status`),
  createDevice: (data) => apiClient.post(API_ENDPOINTS.device.create, data),
  updateDevice: (deviceId, data) => apiClient.put(API_ENDPOINTS.device.update(deviceId), data),
  sendCommand: (deviceId, command, payload = {}) =>
    apiClient.post(API_ENDPOINTS.device.command(deviceId), { command, payload }),
};
