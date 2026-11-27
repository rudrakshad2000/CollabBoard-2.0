import API from './api';

export const createBoard = async (boardData) => {
  const response = await API.post('/whiteboards', boardData);
  return response.data;
};

export const getMyBoards = async () => {
  const response = await API.get('/whiteboards');
  return response.data;
};

export const getBoardByRoomId = async (roomId) => {
  const response = await API.get(`/whiteboards/room/${roomId}`);
  return response.data;
};

export const updateBoard = async (id, updateData) => {
  const response = await API.put(`/whiteboards/${id}`, updateData);
  return response.data;
};

export const deleteBoard = async (id) => {
  const response = await API.delete(`/whiteboards/${id}`);
  return response.data;
};

export const saveBoardSnapshot = async (id, snapshotBase64) => {
  const response = await API.post(`/whiteboards/${id}/snapshot`, { snapshot: snapshotBase64 });
  return response.data;
};

export const getBoardElements = async (roomId) => {
  const response = await API.get(`/whiteboards/${roomId}/elements`);
  return response.data;
};

export const batchSyncElements = async (roomId, elements) => {
  const response = await API.post(`/whiteboards/${roomId}/elements/batch`, { elements });
  return response.data;
};

export const clearBoardElements = async (roomId) => {
  const response = await API.delete(`/whiteboards/${roomId}/elements`);
  return response.data;
};
